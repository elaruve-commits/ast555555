import type { Express, NextFunction, Request, Response } from 'express';
import type { Server as SocketIOServer } from 'socket.io';
import { z } from 'zod';
import {
  isSupportStaffUser,
  requireAdmin,
  requireSupportStaff,
  resolveBearerUser,
  type AuthRequest,
  type AuthenticatedContextUser,
} from '../../middleware/auth.ts';
import { getStore, isAdminRoleOrEmail } from '../store.ts';
import {
  assignConversationAgent,
  canAccessConversation,
  dismissUnansweredQuestion,
  eraseVisitorChatData,
  getAdminChatOverview,
  getConversationById,
  initOrRestoreVisitorSession,
  listConversationMessages,
  listSupportTeamWithWorkload,
  publishUnansweredToKnowledgeBase,
  releaseConversation,
  requestHumanHandover,
  sendAgentReplyOrNote,
  startFreshConversationForVisitor,
  submitLeadWithDetails,
  takeoverConversation,
  updateAgentAvailability,
  updateConversationStatusAdmin,
  updateLeadAdmin,
  verifyVisitorToken,
} from './chatDatabaseService.ts';
import {
  createCategory,
  createIntent,
  createKnowledgeEntry,
  deleteIntent,
  deleteKnowledgeEntry,
  getPublicChatSettings,
  listAllCategories,
  listAllIntents,
  listAllKnowledgeEntries,
  updateCategory,
  updateChatSettings,
  updateIntent,
  updateKnowledgeEntry,
} from './chatKnowledgeBaseService.ts';
import {
  LEAD_STATUS_OPTIONS,
  type ChatVisitorRecord,
} from './chatTypes.ts';
import { handleIncomingVisitorMessage } from './chatWorkflowEngine.ts';

const chatRateMap = new Map<string, { count: number; resetAt: number }>();

function supportChatRateLimit(req: Request, res: Response, next: NextFunction): void {
  const tokenHeader = String(req.headers['x-chat-visitor-token'] || '');
  const key = `${req.ip || 'ip'}:${tokenHeader.slice(0, 24)}`;
  const now = Date.now();
  const entry = chatRateMap.get(key);
  if (!entry || now > entry.resetAt) {
    chatRateMap.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (entry.count >= 45) {
    res.status(429).json({
      error: 'You are sending messages too quickly. Please wait a moment before trying again.',
    });
    return;
  }
  entry.count += 1;
  next();
}

async function resolveCallerContext(req: Request): Promise<{
  visitor: ChatVisitorRecord | null;
  user: AuthenticatedContextUser | null;
}> {
  const rawVisitorToken =
    typeof req.headers['x-chat-visitor-token'] === 'string'
      ? req.headers['x-chat-visitor-token'].trim()
      : undefined;
  const visitor = verifyVisitorToken(rawVisitorToken);

  let user: AuthenticatedContextUser | null = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      user = await resolveBearerUser(authHeader.slice('Bearer '.length).trim());
    } catch {
      user = null;
    }
  }
  return { visitor, user };
}

const sessionInitSchema = z.object({
  visitorToken: z.string().max(400).optional(),
});

const sendMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(1500, 'Message is too long'),
  clientMessageId: z.string().max(120).optional(),
});

const humanRequestSchema = z.object({
  reason: z.string().max(500).optional(),
});

const leadSubmitSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional(),
  city: z.string().trim().max(100).optional(),
  serviceInterest: z.string().trim().min(2).max(160),
  requirements: z.string().trim().max(1500).optional(),
  consultationMethod: z.string().trim().max(100).optional(),
  preferredContactTime: z.string().trim().max(100).optional(),
  preferredAstrologerId: z.string().trim().max(80).optional(),
  birthDate: z.string().trim().max(40).optional(),
  birthTime: z.string().trim().max(40).optional(),
  birthPlace: z.string().trim().max(160).optional(),
  gender: z.string().trim().max(30).optional(),
  consentAccepted: z.boolean().optional(),
});

const agentReplySchema = z.object({
  text: z.string().trim().min(1).max(3000),
  isInternalNote: z.boolean().optional(),
});

const assignAgentSchema = z.object({
  assignedAgentId: z.string().max(100).nullable(),
});

const convStatusPatchSchema = z.object({
  status: z.enum(['active', 'waiting_human', 'human_assigned', 'resolved', 'closed']).optional(),
  internalNotes: z.string().max(4000).optional(),
});

const leadPatchSchema = z.object({
  leadStatus: z.enum(LEAD_STATUS_OPTIONS as [string, ...string[]]).optional(),
  assignedAgentId: z.string().max(100).nullable().optional(),
  internalNotes: z.string().max(4000).optional(),
  consultationStatus: z
    .enum(['pending_review', 'scheduled', 'linked_booking', 'completed', 'cancelled'])
    .optional(),
});

const kbEntrySchema = z.object({
  categoryId: z.string().min(1),
  primaryQuestion: z.string().trim().min(3).max(400),
  alternativeQuestions: z.array(z.string().trim().max(400)).max(25).optional(),
  keywords: z.array(z.string().trim().max(80)).max(40).optional(),
  synonyms: z.array(z.string().trim().max(80)).max(40).optional(),
  approvedAnswer: z.string().trim().min(5).max(5000),
  relatedQuestionIds: z.array(z.string()).max(15).optional(),
  priority: z.number().int().min(1).max(100).optional(),
  confidenceThreshold: z.number().min(0.2).max(0.95).optional(),
  language: z.string().max(10).optional(),
  isActive: z.boolean().optional(),
});

const kbCategorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(500).optional(),
  sortOrder: z.number().int().min(1).max(500).optional(),
  isActive: z.boolean().optional(),
});

const intentSchema = z.object({
  intentName: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  keywords: z.array(z.string().trim().max(80)).min(1).max(40),
  synonyms: z.array(z.string().trim().max(80)).max(40).optional(),
  priority: z.number().int().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
});

const publishUnansweredSchema = z.object({
  categoryId: z.string().min(1),
  primaryQuestion: z.string().trim().min(3).max(400).optional(),
  alternativeQuestions: z.array(z.string().trim().max(400)).max(20).optional(),
  keywords: z.array(z.string().trim().max(80)).max(40).optional(),
  synonyms: z.array(z.string().trim().max(80)).max(40).optional(),
  approvedAnswer: z.string().trim().min(5).max(5000),
  confidenceThreshold: z.number().min(0.2).max(0.95).optional(),
});

export function registerSupportChatRoutes(app: Express, io: SocketIOServer): void {
  // =========================================================================
  // CUSTOMER / VISITOR SUPPORT CHAT API
  // =========================================================================

  app.post('/api/support-chat/session', supportChatRateLimit, async (req, res) => {
    try {
      const parsed = sessionInitSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid session request.' });
        return;
      }
      const { user } = await resolveCallerContext(req);
      const headerToken =
        typeof req.headers['x-chat-visitor-token'] === 'string'
          ? req.headers['x-chat-visitor-token'].trim()
          : undefined;
      const result = initOrRestoreVisitorSession({
        visitorToken: parsed.data.visitorToken || headerToken,
        existingUser: user
          ? { uid: user.uid, name: user.name, email: user.email, phone: user.phone }
          : null,
      });

      const settings = getPublicChatSettings();
      res.json({
        visitorToken: result.visitorToken,
        visitorId: result.visitor.id,
        restored: result.restored,
        conversation: {
          id: result.conversation.id,
          status: result.conversation.status,
          automationEnabled: result.conversation.automationEnabled,
          currentTopic: result.conversation.currentTopic,
          leadId: result.conversation.leadId,
          lastMessageAt: result.conversation.lastMessageAt,
        },
        messages: result.messages,
        settings: {
          assistantName: settings.assistantName,
          isSupportOnline: settings.isSupportOnline,
          businessHours: settings.businessHours,
          suggestedQuestions: settings.suggestedQuestions,
        },
      });
    } catch (err) {
      console.error('Support chat session init failed:', err);
      res.status(500).json({ error: 'Unable to initialize support chat.' });
    }
  });

  app.post('/api/support-chat/conversations', supportChatRateLimit, async (req, res) => {
    try {
      const { visitor, user } = await resolveCallerContext(req);
      if (!visitor) {
        res.status(401).json({ error: 'Valid visitor chat token required.' });
        return;
      }
      const result = startFreshConversationForVisitor({
        visitor,
        existingUser: user
          ? { uid: user.uid, name: user.name, email: user.email, phone: user.phone }
          : null,
      });
      res.status(201).json({
        conversation: {
          id: result.conversation.id,
          status: result.conversation.status,
          automationEnabled: result.conversation.automationEnabled,
          currentTopic: result.conversation.currentTopic,
          leadId: result.conversation.leadId,
          lastMessageAt: result.conversation.lastMessageAt,
        },
        messages: result.messages,
      });
    } catch (err) {
      console.error('Restart chat failed:', err);
      res.status(500).json({ error: 'Unable to start a new conversation.' });
    }
  });

  app.get('/api/support-chat/conversations/:id/messages', async (req, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const caller = await resolveCallerContext(req);
    if (!canAccessConversation(conv, caller)) {
      res.status(403).json({ error: 'You do not have permission to view this conversation.' });
      return;
    }

    const limit = Number(req.query.limit || 60);
    const before = typeof req.query.before === 'string' ? req.query.before : undefined;
    const isStaff = isSupportStaffUser(caller.user);
    const data = listConversationMessages(conv.id, {
      includeInternalNotes: isStaff,
      limit,
      before,
    });
    res.json({
      conversation: {
        id: conv.id,
        status: conv.status,
        automationEnabled: conv.automationEnabled,
        currentTopic: conv.currentTopic,
        leadId: conv.leadId,
        lastMessageAt: conv.lastMessageAt,
      },
      ...data,
    });
  });

  app.get('/api/support-chat/conversations/:id/status', async (req, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const caller = await resolveCallerContext(req);
    if (!canAccessConversation(conv, caller)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const settings = getPublicChatSettings();
    res.json({
      id: conv.id,
      status: conv.status,
      automationEnabled: conv.automationEnabled,
      assignedAgentId: conv.assignedAgentId,
      isSupportOnline: settings.isSupportOnline,
      businessHours: settings.businessHours,
    });
  });

  app.post('/api/support-chat/conversations/:id/messages', supportChatRateLimit, async (req, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const caller = await resolveCallerContext(req);
    if (!canAccessConversation(conv, caller)) {
      res.status(403).json({ error: 'Access denied for this conversation.' });
      return;
    }
    const parsed = sendMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid message.' });
      return;
    }

    try {
      const result = await handleIncomingVisitorMessage({
        conversation: conv,
        messageText: parsed.data.message,
        actorId: caller.user?.uid || caller.visitor?.id || 'visitor',
        clientMessageId: parsed.data.clientMessageId,
        io,
      });
      res.json({
        visitorMessage: result.visitorMessage,
        assistantMessages: result.assistantMessages,
        conversation: {
          id: result.conversation.id,
          status: result.conversation.status,
          automationEnabled: result.conversation.automationEnabled,
          currentTopic: result.conversation.currentTopic,
          leadId: result.conversation.leadId,
        },
        leadCreated: result.leadCreated
          ? { referenceNumber: result.leadCreated.referenceNumber }
          : undefined,
        handoverPaused: result.handoverPaused,
      });
    } catch (err) {
      console.error('Support chat message processing error:', err);
      res.status(500).json({ error: 'Unable to process message right now. Please try again.' });
    }
  });

  app.post('/api/support-chat/conversations/:id/human', supportChatRateLimit, async (req, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const caller = await resolveCallerContext(req);
    if (!canAccessConversation(conv, caller)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const parsed = humanRequestSchema.safeParse(req.body ?? {});
    const handover = requestHumanHandover({
      conversationId: conv.id,
      actorId: caller.user?.uid || caller.visitor?.id || 'visitor',
      reason: parsed.success ? parsed.data.reason : undefined,
      io,
    });
    if (!handover) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    io.to(`support:conv:${conv.id}`).emit('support:message', handover.noticeMessage);
    res.json({
      conversation: {
        id: handover.conversation.id,
        status: handover.conversation.status,
        automationEnabled: handover.conversation.automationEnabled,
      },
      noticeMessage: handover.noticeMessage,
    });
  });

  app.post('/api/support-chat/conversations/:id/lead', supportChatRateLimit, async (req, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const caller = await resolveCallerContext(req);
    if (!canAccessConversation(conv, caller)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const parsed = leadSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid enquiry form.' });
      return;
    }

    try {
      const submission = await submitLeadWithDetails({
        conversationId: conv.id,
        actorId: caller.user?.uid || caller.visitor?.id || 'visitor',
        details: {
          ...parsed.data,
          email: parsed.data.email || undefined,
          consentRecordedAt: parsed.data.consentAccepted ? new Date().toISOString() : undefined,
        },
        source: 'support_chat_form',
        io,
      });
      res.status(201).json({
        referenceNumber: submission.lead.referenceNumber,
        leadId: submission.lead.id,
        duplicatePrevented: submission.duplicatePrevented,
        message: `Thank you! Your enquiry has been received.\nReference Number: ${submission.lead.referenceNumber}\nOur team will contact you shortly.`,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Could not submit enquiry.',
      });
    }
  });

  app.delete('/api/support-chat/conversations/:id/data', async (req, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const caller = await resolveCallerContext(req);
    if (!caller.visitor || conv.visitorId !== caller.visitor.id) {
      res.status(403).json({ error: 'Only the originating visitor may erase this chat session.' });
      return;
    }
    const erased = eraseVisitorChatData({
      visitorId: caller.visitor.id,
      conversationId: conv.id,
    });
    res.json({ deleted: erased });
  });

  // =========================================================================
  // ADMIN & SUPPORT STAFF CHAT MANAGEMENT API
  // =========================================================================

  app.get('/api/admin/support-chat/overview', requireSupportStaff, (req: AuthRequest, res) => {
    const overview = getAdminChatOverview();
    const isAdmin = isAdminRoleOrEmail(req.user!.role, req.user!.email);
    const store = getStore();
    const notifications = isAdmin || req.user!.role === 'support'
      ? overview.recentNotifications
      : overview.recentNotifications.filter(
          (n) => !n.recipientId || n.recipientId === req.user!.uid,
        );
    res.json({
      ...overview,
      recentNotifications: notifications,
      unreadCount: notifications.length,
      totalMessagesCount: store.chatMessages.length,
    });
  });

  app.get('/api/admin/support-chat/conversations', requireSupportStaff, (req: AuthRequest, res) => {
    const store = getStore();
    const isAdmin = isAdminRoleOrEmail(req.user!.role, req.user!.email);
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const serviceFilter = typeof req.query.service === 'string' ? req.query.service.trim().toLowerCase() : '';
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo.trim() : '';
    const assignedToMe = req.query.assignedToMe === 'true';

    let items = [...store.chatConversations];

    // Astrologer non-admin support role sees unassigned waiting/active or assigned to themselves
    if (!isAdmin && req.user!.role === 'astrologer') {
      items = items.filter(
        (c) => !c.assignedAgentId || c.assignedAgentId === req.user!.uid,
      );
    }
    if (assignedToMe) {
      items = items.filter((c) => c.assignedAgentId === req.user!.uid);
    }
    if (statusFilter) {
      items = items.filter((c) => c.status === statusFilter);
    }
    if (serviceFilter) {
      items = items.filter((c) => (c.currentTopic || '').toLowerCase().includes(serviceFilter));
    }
    if (dateFrom) {
      items = items.filter((c) => c.createdAt.slice(0, 10) >= dateFrom);
    }
    if (dateTo) {
      items = items.filter((c) => c.createdAt.slice(0, 10) <= dateTo);
    }

    const leadMap = new Map(store.chatLeads.map((l) => [l.id, l]));
    const userMap = new Map(store.users.map((u) => [u.uid, u]));

    let enriched = items.map((c) => {
      const msgs = store.chatMessages.filter((m) => m.conversationId === c.id);
      const lastMsg = msgs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      const lead = c.leadId ? leadMap.get(c.leadId) : undefined;
      const assignedUser = c.assignedAgentId ? userMap.get(c.assignedAgentId) : undefined;
      return {
        ...c,
        messageCount: msgs.length,
        lastMessagePreview: lastMsg?.messageText.slice(0, 140) || '',
        leadSummary: lead
          ? {
              id: lead.id,
              referenceNumber: lead.referenceNumber,
              fullName: lead.fullName,
              phone: lead.phone,
              leadStatus: lead.leadStatus,
              serviceInterest: lead.serviceInterest,
            }
          : null,
        assignedAgentName: assignedUser?.displayName || null,
      };
    });

    if (search) {
      enriched = enriched.filter(
        (c) =>
          c.id.toLowerCase().includes(search) ||
          (c.currentTopic || '').toLowerCase().includes(search) ||
          c.lastMessagePreview.toLowerCase().includes(search) ||
          (c.leadSummary?.fullName || '').toLowerCase().includes(search) ||
          (c.leadSummary?.phone || '').includes(search) ||
          (c.leadSummary?.referenceNumber || '').toLowerCase().includes(search) ||
          (c.contextData.collectedDetails.fullName || '').toLowerCase().includes(search),
      );
    }

    enriched.sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
    res.json({ conversations: enriched.slice(0, 200) });
  });

  app.get('/api/admin/support-chat/conversations/:id', requireSupportStaff, (req: AuthRequest, res) => {
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    if (!canAccessConversation(conv, { user: req.user })) {
      res.status(403).json({ error: 'Not authorized to view this conversation.' });
      return;
    }
    const store = getStore();
    const { messages } = listConversationMessages(conv.id, { includeInternalNotes: true, limit: 200 });
    const lead = conv.leadId ? store.chatLeads.find((l) => l.id === conv.leadId) ?? null : null;
    const birthDetails = lead
      ? store.chatBirthDetails.find((b) => b.leadId === lead.id) ?? null
      : null;
    const consultationRequest = lead
      ? store.chatConsultationRequests.find((r) => r.leadId === lead.id) ?? null
      : null;

    res.json({
      conversation: conv,
      messages,
      lead,
      birthDetails,
      consultationRequest,
    });
  });

  app.post('/api/admin/support-chat/conversations/:id/takeover', requireSupportStaff, (req: AuthRequest, res) => {
    const result = takeoverConversation({
      conversationId: req.params.id,
      agentUid: req.user!.uid,
      agentName: req.user!.name,
      io,
    });
    if (!result) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json(result);
  });

  app.post('/api/admin/support-chat/conversations/:id/release', requireSupportStaff, (req: AuthRequest, res) => {
    const result = releaseConversation({
      conversationId: req.params.id,
      agentUid: req.user!.uid,
      agentName: req.user!.name,
      io,
    });
    if (!result) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json(result);
  });

  app.post('/api/admin/support-chat/conversations/:id/assign', requireSupportStaff, (req: AuthRequest, res) => {
    const parsed = assignAgentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid agent assignment payload.' });
      return;
    }
    const updated = assignConversationAgent({
      conversationId: req.params.id,
      actorUid: req.user!.uid,
      assignedAgentId: parsed.data.assignedAgentId,
      io,
    });
    if (!updated) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ conversation: updated });
  });

  app.post('/api/admin/support-chat/conversations/:id/reply', requireSupportStaff, (req: AuthRequest, res) => {
    const parsed = agentReplySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid reply.' });
      return;
    }
    const conv = getConversationById(req.params.id);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    if (!canAccessConversation(conv, { user: req.user })) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const msg = sendAgentReplyOrNote({
      conversationId: conv.id,
      agentUid: req.user!.uid,
      agentName: req.user!.name,
      text: parsed.data.text,
      isInternalNote: parsed.data.isInternalNote,
      io,
    });
    res.status(201).json({ message: msg, conversation: getConversationById(conv.id) });
  });

  app.patch('/api/admin/support-chat/conversations/:id/status', requireSupportStaff, (req: AuthRequest, res) => {
    const parsed = convStatusPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status update payload.' });
      return;
    }
    const updated = updateConversationStatusAdmin({
      conversationId: req.params.id,
      actorUid: req.user!.uid,
      status: parsed.data.status,
      internalNotes: parsed.data.internalNotes,
      io,
    });
    if (!updated) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ conversation: updated });
  });

  app.get('/api/admin/support-chat/leads', requireSupportStaff, (req: AuthRequest, res) => {
    const store = getStore();
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const serviceFilter = typeof req.query.service === 'string' ? req.query.service.trim().toLowerCase() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    let leads = [...store.chatLeads];
    if (!isAdminRoleOrEmail(req.user!.role, req.user!.email) && req.user!.role === 'astrologer') {
      leads = leads.filter((l) => !l.assignedAgentId || l.assignedAgentId === req.user!.uid);
    }
    if (statusFilter) {
      leads = leads.filter((l) => l.leadStatus === statusFilter);
    }
    if (serviceFilter) {
      leads = leads.filter((l) => l.serviceInterest.toLowerCase().includes(serviceFilter));
    }

    const birthMap = new Map(store.chatBirthDetails.map((b) => [b.leadId, b]));
    const consultMap = new Map(store.chatConsultationRequests.map((r) => [r.leadId, r]));
    const userMap = new Map(store.users.map((u) => [u.uid, u]));

    let enriched = leads.map((l) => ({
      ...l,
      birthDetails: birthMap.get(l.id) ?? null,
      consultationRequest: consultMap.get(l.id) ?? null,
      assignedAgentName: l.assignedAgentId ? userMap.get(l.assignedAgentId)?.displayName || null : null,
    }));

    if (search) {
      enriched = enriched.filter(
        (l) =>
          l.fullName.toLowerCase().includes(search) ||
          l.phone.includes(search) ||
          (l.email || '').toLowerCase().includes(search) ||
          l.referenceNumber.toLowerCase().includes(search) ||
          l.serviceInterest.toLowerCase().includes(search),
      );
    }

    enriched.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ leads: enriched });
  });

  app.patch('/api/admin/support-chat/leads/:id', requireSupportStaff, (req: AuthRequest, res) => {
    const parsed = leadPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid lead update payload.' });
      return;
    }
    const updated = updateLeadAdmin({
      leadId: req.params.id,
      actorUid: req.user!.uid,
      leadStatus: parsed.data.leadStatus as typeof LEAD_STATUS_OPTIONS[number] | undefined,
      assignedAgentId: parsed.data.assignedAgentId,
      internalNotes: parsed.data.internalNotes,
      consultationStatus: parsed.data.consultationStatus,
    });
    if (!updated) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ lead: updated });
  });

  // --- Knowledge Base, Categories & Intents (Admin Only) ---

  app.get('/api/admin/support-chat/knowledge', requireAdmin, (req, res) => {
    const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const entries = listAllKnowledgeEntries({ categoryId, search });
    res.json({
      entries,
      categories: listAllCategories(),
    });
  });

  app.post('/api/admin/support-chat/knowledge', requireAdmin, (req: AuthRequest, res) => {
    const parsed = kbEntrySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid KB entry.' });
      return;
    }
    const created = createKnowledgeEntry(req.user!.uid, parsed.data);
    res.status(201).json({ entry: created });
  });

  app.patch('/api/admin/support-chat/knowledge/:id', requireAdmin, (req: AuthRequest, res) => {
    const parsed = kbEntrySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update.' });
      return;
    }
    const updated = updateKnowledgeEntry(req.user!.uid, req.params.id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Knowledge entry not found.' });
      return;
    }
    res.json({ entry: updated });
  });

  app.delete('/api/admin/support-chat/knowledge/:id', requireAdmin, (req: AuthRequest, res) => {
    const ok = deleteKnowledgeEntry(req.user!.uid, req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Knowledge entry not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  app.get('/api/admin/support-chat/categories', requireAdmin, (_req, res) => {
    res.json({ categories: listAllCategories() });
  });

  app.post('/api/admin/support-chat/categories', requireAdmin, (req: AuthRequest, res) => {
    const parsed = kbCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid category payload.' });
      return;
    }
    const created = createCategory(req.user!.uid, parsed.data);
    res.status(201).json({ category: created });
  });

  app.patch('/api/admin/support-chat/categories/:id', requireAdmin, (req: AuthRequest, res) => {
    const parsed = kbCategorySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid category update.' });
      return;
    }
    const updated = updateCategory(req.user!.uid, req.params.id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ category: updated });
  });

  app.get('/api/admin/support-chat/intents', requireAdmin, (_req, res) => {
    res.json({ intents: listAllIntents() });
  });

  app.post('/api/admin/support-chat/intents', requireAdmin, (req: AuthRequest, res) => {
    const parsed = intentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid intent payload.' });
      return;
    }
    const created = createIntent(req.user!.uid, parsed.data);
    res.status(201).json({ intent: created });
  });

  app.patch('/api/admin/support-chat/intents/:id', requireAdmin, (req: AuthRequest, res) => {
    const parsed = intentSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid intent update.' });
      return;
    }
    const updated = updateIntent(req.user!.uid, req.params.id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Intent not found.' });
      return;
    }
    res.json({ intent: updated });
  });

  app.delete('/api/admin/support-chat/intents/:id', requireAdmin, (req: AuthRequest, res) => {
    const ok = deleteIntent(req.user!.uid, req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Intent not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // --- Unanswered Questions Queue (Admin Only) ---

  app.get('/api/admin/support-chat/unanswered', requireAdmin, (req, res) => {
    const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';
    let items = [...getStore().chatUnansweredQuestions];
    if (statusFilter) {
      items = items.filter((u) => u.reviewStatus === statusFilter);
    }
    res.json({ questions: items });
  });

  app.post('/api/admin/support-chat/unanswered/:id/publish', requireAdmin, (req: AuthRequest, res) => {
    const parsed = publishUnansweredSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid publish payload.' });
      return;
    }
    const result = publishUnansweredToKnowledgeBase({
      unansweredId: req.params.id,
      actorId: req.user!.uid,
      ...parsed.data,
    });
    if (!result) {
      res.status(404).json({ error: 'Unanswered question not found.' });
      return;
    }
    res.json(result);
  });

  app.patch('/api/admin/support-chat/unanswered/:id/dismiss', requireAdmin, (req: AuthRequest, res) => {
    const updated = dismissUnansweredQuestion(req.params.id, req.user!.uid);
    if (!updated) {
      res.status(404).json({ error: 'Unanswered question not found.' });
      return;
    }
    res.json({ question: updated });
  });

  // --- Chat Settings, Team Workload & Audit Logs ---

  app.get('/api/admin/support-chat/settings', requireAdmin, (_req, res) => {
    const row = getStore().chatSettings.find((s) => s.settingKey === 'chat_config');
    res.json({
      settings: row?.settingValue ?? getPublicChatSettings(),
      rawUpdatedAt: row?.updatedAt,
    });
  });

  app.patch('/api/admin/support-chat/settings', requireAdmin, (req: AuthRequest, res) => {
    const updated = updateChatSettings(req.user!.uid, req.body ?? {});
    io.emit('support:config_updated', {
      assistantName: updated.assistantName,
      isSupportOnline: updated.isSupportOnline,
      businessHours: updated.businessHours,
    });
    res.json({ settings: updated });
  });

  app.get('/api/admin/support-chat/team', requireSupportStaff, (_req, res) => {
    res.json({ team: listSupportTeamWithWorkload() });
  });

  app.patch('/api/admin/support-chat/team/:uid', requireAdmin, (req: AuthRequest, res) => {
    const updated = updateAgentAvailability({
      actorUid: req.user!.uid,
      targetUid: req.params.uid,
      isAvailableForChat:
        typeof req.body?.isAvailableForChat === 'boolean'
          ? req.body.isAvailableForChat
          : undefined,
      maxActiveChats:
        typeof req.body?.maxActiveChats === 'number'
          ? req.body.maxActiveChats
          : undefined,
    });
    res.json({ availability: updated });
  });

  app.get('/api/admin/support-chat/audit-logs', requireAdmin, (_req, res) => {
    res.json({ logs: getStore().chatAuditLogs.slice(0, 150) });
  });
}

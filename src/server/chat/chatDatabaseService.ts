import crypto from 'node:crypto';
import type { Server as SocketIOServer } from 'socket.io';
import { eq } from 'drizzle-orm';
import { getPgDb, isPostgresConfigured } from '../../db/index.ts';
import {
  chatAuditLogs,
  chatBirthDetails,
  chatConsultationRequests,
  chatConversations,
  chatLeads,
  chatNotifications,
} from '../../db/schema.ts';
import { getStore, isAdminRoleOrEmail, saveStore } from '../store.ts';
import {
  createKnowledgeEntry,
  getCachedKnowledgeSnapshot,
  getPublicChatSettings,
} from './chatKnowledgeBaseService.ts';
import type {
  ChatAgentAvailabilityRecord,
  ChatAuditLogRecord,
  ChatBirthDetailsRecord,
  ChatConsultationRequestRecord,
  ChatConversationContext,
  ChatConversationRecord,
  ChatConversationStatus,
  ChatKnowledgeEntryRecord,
  ChatLeadRecord,
  ChatMessageRecord,
  ChatMessageType,
  ChatNotificationRecord,
  ChatSenderType,
  ChatUnansweredQuestionRecord,
  ChatVisitorRecord,
  CollectedCustomerDetails,
  LeadStatusType,
} from './chatTypes.ts';

const EPHEMERAL_CHAT_SECRET = crypto.randomBytes(32).toString('hex');

function getChatTokenSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_CHAT_SECRET;
}

export function hashVisitorToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function issueVisitorToken(visitorId: string): string {
  const nonce = crypto.randomBytes(16).toString('base64url');
  const payload = `${visitorId}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getChatTokenSecret())
    .update(payload)
    .digest('base64url');
  return `dmv_${payload}.${sig}`;
}

export function verifyVisitorToken(rawToken?: string | null): ChatVisitorRecord | null {
  if (!rawToken || typeof rawToken !== 'string' || !rawToken.startsWith('dmv_')) {
    return null;
  }
  const rest = rawToken.slice(4);
  const lastDot = rest.lastIndexOf('.');
  if (lastDot <= 0) return null;
  const payload = rest.slice(0, lastDot);
  const sig = rest.slice(lastDot + 1);
  const firstDot = payload.indexOf('.');
  if (firstDot <= 0 || !sig) return null;
  const visitorId = payload.slice(0, firstDot);

  const expectedSig = crypto
    .createHmac('sha256', getChatTokenSecret())
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  const store = getStore();
  const tokenHash = hashVisitorToken(rawToken);
  const visitor = store.chatVisitors.find(
    (v) => v.id === visitorId && v.visitorTokenHash === tokenHash,
  );
  return visitor ?? null;
}

export function buildEmptyContext(): ChatConversationContext {
  return {
    workflow: 'none',
    collectedDetails: {},
    lastUpdatedAt: new Date().toISOString(),
  };
}

function appendAuditLog(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
): void {
  const store = getStore();
  const entry: ChatAuditLogRecord = {
    id: crypto.randomUUID(),
    actorId,
    action,
    entityType,
    entityId,
    metadata,
    createdAt: new Date().toISOString(),
  };
  store.chatAuditLogs.unshift(entry);
  if (store.chatAuditLogs.length > 500) {
    store.chatAuditLogs.length = 500;
  }
}

export function canAccessConversation(
  conversation: ChatConversationRecord,
  options: {
    visitor?: ChatVisitorRecord | null;
    user?: { uid: string; role: string; email: string } | null;
  },
): boolean {
  if (options.visitor && conversation.visitorId === options.visitor.id) {
    return true;
  }
  if (options.user) {
    if (conversation.existingUserId && conversation.existingUserId === options.user.uid) {
      return true;
    }
    if (isAdminRoleOrEmail(options.user.role, options.user.email)) {
      return true;
    }
    if (options.user.role === 'support') {
      return true;
    }
    if (options.user.role === 'astrologer') {
      return (
        !conversation.assignedAgentId ||
        conversation.assignedAgentId === options.user.uid
      );
    }
  }
  return false;
}

export function createInitialWelcomeMessage(conversationId: string): ChatMessageRecord {
  const publicSettings = getPublicChatSettings();
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    conversationId,
    senderType: 'assistant',
    senderId: null,
    messageText: publicSettings.welcomeMessage,
    messageType: 'quick_reply',
    detectedIntent: 'welcome_greeting',
    matchedKnowledgeId: null,
    confidenceScore: 1,
    metadata: {
      senderName: publicSettings.assistantName,
      quickReplies: publicSettings.suggestedQuestions.map((label) => ({
        label,
        value: label,
        action: 'send',
      })),
    },
    createdAt: now,
  };
}

export function initOrRestoreVisitorSession(params: {
  visitorToken?: string | null;
  existingUser?: { uid: string; name: string; email: string; phone: string } | null;
}): {
  visitorToken: string;
  visitor: ChatVisitorRecord;
  conversation: ChatConversationRecord;
  messages: ChatMessageRecord[];
  restored: boolean;
} {
  const store = getStore();
  const now = new Date().toISOString();
  let visitor = verifyVisitorToken(params.visitorToken);
  let visitorToken = params.visitorToken || '';
  let restored = false;

  if (!visitor) {
    const newId = crypto.randomUUID();
    visitorToken = issueVisitorToken(newId);
    visitor = {
      id: newId,
      existingUserId: params.existingUser?.uid ?? null,
      visitorTokenHash: hashVisitorToken(visitorToken),
      consentStatus: 'pending',
      createdAt: now,
      lastSeenAt: now,
    };
    store.chatVisitors.push(visitor);
  } else {
    visitor.lastSeenAt = now;
    if (params.existingUser?.uid && !visitor.existingUserId) {
      visitor.existingUserId = params.existingUser.uid;
    }
  }

  // Find latest non-closed conversation for this visitor (or user)
  let conversation = store.chatConversations
    .filter(
      (c) =>
        (c.visitorId === visitor!.id ||
          (params.existingUser?.uid && c.existingUserId === params.existingUser.uid)) &&
        c.status !== 'closed',
    )
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))[0];

  if (conversation) {
    restored = true;
    if (params.existingUser?.uid && !conversation.existingUserId) {
      conversation.existingUserId = params.existingUser.uid;
    }
  } else {
    const convId = crypto.randomUUID();
    const initialCollected: CollectedCustomerDetails = {};
    if (params.existingUser) {
      if (params.existingUser.name) initialCollected.fullName = params.existingUser.name;
      if (params.existingUser.email) initialCollected.email = params.existingUser.email;
      if (params.existingUser.phone) initialCollected.phone = params.existingUser.phone;
    }
    conversation = {
      id: convId,
      visitorId: visitor.id,
      existingUserId: params.existingUser?.uid ?? null,
      status: 'active',
      currentIntent: null,
      currentTopic: null,
      contextData: {
        ...buildEmptyContext(),
        collectedDetails: initialCollected,
      },
      leadId: null,
      assignedAgentId: null,
      automationEnabled: true,
      internalNotes: '',
      createdAt: now,
      updatedAt: now,
      lastMessageAt: now,
      closedAt: null,
    };
    store.chatConversations.unshift(conversation);
    const welcomeMsg = createInitialWelcomeMessage(convId);
    store.chatMessages.push(welcomeMsg);
  }

  saveStore(store);

  const messages = listConversationMessages(conversation.id, {
    includeInternalNotes: false,
    limit: 60,
  }).messages;

  return {
    visitorToken,
    visitor,
    conversation,
    messages,
    restored,
  };
}

export function startFreshConversationForVisitor(params: {
  visitor: ChatVisitorRecord;
  existingUser?: { uid: string; name: string; email: string; phone: string } | null;
}): {
  conversation: ChatConversationRecord;
  messages: ChatMessageRecord[];
} {
  const store = getStore();
  const now = new Date().toISOString();

  // Close any active existing conversation for this visitor if it wasn't taken over or requested
  for (const prev of store.chatConversations) {
    if (prev.visitorId === params.visitor.id && prev.status === 'active') {
      prev.status = 'closed';
      prev.closedAt = now;
      prev.updatedAt = now;
    }
  }

  const initialCollected: CollectedCustomerDetails = {};
  if (params.existingUser) {
    if (params.existingUser.name) initialCollected.fullName = params.existingUser.name;
    if (params.existingUser.email) initialCollected.email = params.existingUser.email;
    if (params.existingUser.phone) initialCollected.phone = params.existingUser.phone;
  }

  const convId = crypto.randomUUID();
  const conversation: ChatConversationRecord = {
    id: convId,
    visitorId: params.visitor.id,
    existingUserId: params.existingUser?.uid ?? params.visitor.existingUserId ?? null,
    status: 'active',
    currentIntent: null,
    currentTopic: null,
    contextData: {
      ...buildEmptyContext(),
      collectedDetails: initialCollected,
    },
    leadId: null,
    assignedAgentId: null,
    automationEnabled: true,
    internalNotes: '',
    createdAt: now,
    updatedAt: now,
    lastMessageAt: now,
    closedAt: null,
  };
  store.chatConversations.unshift(conversation);

  const welcomeMsg = createInitialWelcomeMessage(convId);
  store.chatMessages.push(welcomeMsg);
  saveStore(store);

  return {
    conversation,
    messages: [welcomeMsg],
  };
}

export function getConversationById(id: string): ChatConversationRecord | null {
  return getStore().chatConversations.find((c) => c.id === id) ?? null;
}

export function listConversationMessages(
  conversationId: string,
  options?: {
    includeInternalNotes?: boolean;
    limit?: number;
    before?: string;
  },
): { messages: ChatMessageRecord[]; hasMore: boolean } {
  const limit = Math.min(200, Math.max(1, options?.limit ?? 60));
  let filtered = getStore().chatMessages.filter(
    (m) =>
      m.conversationId === conversationId &&
      (options?.includeInternalNotes ? true : m.messageType !== 'internal_note'),
  );
  filtered.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  if (options?.before) {
    const idx = filtered.findIndex((m) => m.id === options.before || m.createdAt >= options.before!);
    if (idx > 0) {
      filtered = filtered.slice(0, idx);
    } else if (idx === 0) {
      filtered = [];
    }
  }

  const hasMore = filtered.length > limit;
  const slice = hasMore ? filtered.slice(filtered.length - limit) : filtered;
  return { messages: slice, hasMore };
}

export function appendChatMessage(params: {
  conversationId: string;
  senderType: ChatSenderType;
  senderId?: string | null;
  messageText: string;
  messageType?: ChatMessageType;
  detectedIntent?: string | null;
  matchedKnowledgeId?: string | null;
  confidenceScore?: number | null;
  metadata?: ChatMessageRecord['metadata'];
  clientMessageId?: string;
}): ChatMessageRecord {
  const store = getStore();
  if (params.clientMessageId) {
    const existing = store.chatMessages.find(
      (m) =>
        m.conversationId === params.conversationId &&
        m.metadata?.clientMessageId === params.clientMessageId,
    );
    if (existing) return existing;
  }

  const now = new Date().toISOString();
  const msg: ChatMessageRecord = {
    id: crypto.randomUUID(),
    conversationId: params.conversationId,
    senderType: params.senderType,
    senderId: params.senderId ?? null,
    messageText: params.messageText,
    messageType: params.messageType ?? 'text',
    detectedIntent: params.detectedIntent ?? null,
    matchedKnowledgeId: params.matchedKnowledgeId ?? null,
    confidenceScore: params.confidenceScore ?? null,
    metadata: {
      ...(params.metadata ?? {}),
      ...(params.clientMessageId ? { clientMessageId: params.clientMessageId } : {}),
    },
    createdAt: now,
  };
  store.chatMessages.push(msg);

  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (conv && msg.messageType !== 'internal_note') {
    conv.lastMessageAt = now;
    conv.updatedAt = now;
    if (params.detectedIntent) conv.currentIntent = params.detectedIntent;
  }
  saveStore(store);
  return msg;
}

export function updateConversationContext(
  conversationId: string,
  updater: (ctx: ChatConversationContext, conv: ChatConversationRecord) => void,
): ChatConversationRecord | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === conversationId);
  if (!conv) return null;
  updater(conv.contextData, conv);
  conv.contextData.lastUpdatedAt = new Date().toISOString();
  conv.updatedAt = new Date().toISOString();
  saveStore(store);
  return conv;
}

export async function submitLeadWithDetails(params: {
  conversationId: string;
  actorId: string;
  details: CollectedCustomerDetails;
  source?: string;
  io?: SocketIOServer;
}): Promise<{
  lead: ChatLeadRecord;
  birthDetails: ChatBirthDetailsRecord | null;
  consultationRequest: ChatConsultationRequestRecord | null;
  notifications: ChatNotificationRecord[];
  duplicatePrevented: boolean;
}> {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) {
    throw new Error('Conversation not found.');
  }

  const fullName = (params.details.fullName || '').trim();
  const rawPhone = (params.details.phone || '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');
  if (!fullName || fullName.length < 2) {
    throw new Error('Full name is required to submit an enquiry.');
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    throw new Error('A valid mobile/phone number is required.');
  }

  const serviceInterest = (
    params.details.serviceInterest ||
    conv.currentTopic ||
    'General Astrology Consultation'
  ).trim();
  const dedupeKey = crypto
    .createHash('sha256')
    .update(`${conv.id}|${phoneDigits}|${serviceInterest.toLowerCase()}`)
    .digest('hex');

  const existingLead = store.chatLeads.find((l) => l.dedupeKey === dedupeKey);
  if (existingLead) {
    return {
      lead: existingLead,
      birthDetails: store.chatBirthDetails.find((b) => b.leadId === existingLead.id) ?? null,
      consultationRequest:
        store.chatConsultationRequests.find((r) => r.leadId === existingLead.id) ?? null,
      notifications: [],
      duplicatePrevented: true,
    };
  }

  const now = new Date().toISOString();
  const randSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const referenceNumber = `DMQ-${Date.now().toString(36).toUpperCase().slice(-5)}-${randSuffix}`;

  const lead: ChatLeadRecord = {
    id: crypto.randomUUID(),
    referenceNumber,
    conversationId: conv.id,
    existingUserId: conv.existingUserId ?? null,
    fullName,
    phone: rawPhone,
    email: params.details.email?.trim() || null,
    country: (params.details.country || 'India').trim(),
    city: params.details.city?.trim() || null,
    serviceInterest,
    customerRequirements: (
      params.details.requirements ||
      params.details.specificQuestion ||
      `Enquiry submitted via Support Chat for ${serviceInterest}`
    ).trim(),
    preferredContactMethod: (
      params.details.consultationMethod || 'Online consultation'
    ).trim(),
    preferredContactTime: params.details.preferredContactTime?.trim() || null,
    leadSource: params.source || 'support_chat_widget',
    leadStatus: 'New',
    assignedAgentId: conv.assignedAgentId ?? null,
    internalNotes: '',
    dedupeKey,
    createdAt: now,
    updatedAt: now,
  };

  let birthRecord: ChatBirthDetailsRecord | null = null;
  const hasAnyBirthField = Boolean(
    params.details.birthDate || params.details.birthTime || params.details.birthPlace,
  );
  if (params.details.consentAccepted && hasAnyBirthField) {
    birthRecord = {
      id: crypto.randomUUID(),
      leadId: lead.id,
      dateOfBirth: params.details.birthDate ?? null,
      timeOfBirth: params.details.birthTime ?? null,
      placeOfBirth: params.details.birthPlace ?? null,
      gender: params.details.gender ?? null,
      timezone: params.details.birthTimezone ?? null,
      latitude: params.details.birthLatitude ?? null,
      longitude: params.details.birthLongitude ?? null,
      consentRecordedAt: params.details.consentRecordedAt || now,
      createdAt: now,
    };
  }

  let consultationReq: ChatConsultationRequestRecord | null = null;
  const wantsConsultation =
    Boolean(params.details.consultationMethod) ||
    Boolean(params.details.preferredAstrologerId) ||
    conv.contextData.workflow === 'consultation_intake' ||
    conv.contextData.workflow === 'birth_details';

  if (wantsConsultation) {
    const validAstrologer =
      params.details.preferredAstrologerId &&
      store.astrologers.some((a) => a.id === params.details.preferredAstrologerId)
        ? params.details.preferredAstrologerId
        : null;
    consultationReq = {
      id: crypto.randomUUID(),
      leadId: lead.id,
      existingAstrologerId: validAstrologer,
      serviceType: serviceInterest,
      consultationMethod: lead.preferredContactMethod,
      preferredDate: null,
      preferredTime: lead.preferredContactTime ?? null,
      requestStatus: 'pending_review',
      createdAt: now,
      updatedAt: now,
    };
  }

  const leadNotification: ChatNotificationRecord = {
    id: crypto.randomUUID(),
    conversationId: conv.id,
    leadId: lead.id,
    notificationType: consultationReq ? 'consultation_request' : 'new_lead',
    recipientId: conv.assignedAgentId ?? null,
    deliveryStatus: 'delivered',
    payload: {
      referenceNumber: lead.referenceNumber,
      fullName: lead.fullName,
      phone: lead.phone,
      serviceInterest: lead.serviceInterest,
      preferredContactMethod: lead.preferredContactMethod,
      hasBirthDetails: Boolean(birthRecord),
    },
    createdAt: now,
    deliveredAt: now,
  };

  // Update visitor consent if provided
  if (params.details.consentAccepted) {
    const visitor = store.chatVisitors.find((v) => v.id === conv.visitorId);
    if (visitor) {
      visitor.consentStatus = 'accepted';
    }
  }

  // If PostgreSQL is active, perform an atomic PG transaction first
  if (isPostgresConfigured()) {
    try {
      const db = getPgDb();
      await db.transaction(async (tx) => {
        await tx.insert(chatLeads).values({
          id: lead.id,
          referenceNumber: lead.referenceNumber,
          conversationId: lead.conversationId,
          existingUserId: lead.existingUserId,
          fullName: lead.fullName,
          phone: lead.phone,
          email: lead.email,
          country: lead.country,
          city: lead.city,
          serviceInterest: lead.serviceInterest,
          customerRequirements: lead.customerRequirements,
          preferredContactMethod: lead.preferredContactMethod,
          preferredContactTime: lead.preferredContactTime,
          leadSource: lead.leadSource,
          leadStatus: lead.leadStatus,
          assignedAgentId: lead.assignedAgentId,
          internalNotes: lead.internalNotes,
          dedupeKey: lead.dedupeKey,
          createdAt: lead.createdAt,
          updatedAt: lead.updatedAt,
        });

        if (birthRecord) {
          await tx.insert(chatBirthDetails).values({
            id: birthRecord.id,
            leadId: birthRecord.leadId,
            dateOfBirth: birthRecord.dateOfBirth,
            timeOfBirth: birthRecord.timeOfBirth,
            placeOfBirth: birthRecord.placeOfBirth,
            gender: birthRecord.gender,
            timezone: birthRecord.timezone,
            latitude: birthRecord.latitude,
            longitude: birthRecord.longitude,
            consentRecordedAt: birthRecord.consentRecordedAt,
            createdAt: birthRecord.createdAt,
          });
        }

        if (consultationReq) {
          await tx.insert(chatConsultationRequests).values({
            id: consultationReq.id,
            leadId: consultationReq.leadId,
            existingAstrologerId: consultationReq.existingAstrologerId,
            serviceType: consultationReq.serviceType,
            consultationMethod: consultationReq.consultationMethod,
            preferredDate: consultationReq.preferredDate,
            preferredTime: consultationReq.preferredTime,
            requestStatus: consultationReq.requestStatus,
            createdAt: consultationReq.createdAt,
            updatedAt: consultationReq.updatedAt,
          });
        }

        await tx.insert(chatNotifications).values({
          id: leadNotification.id,
          conversationId: leadNotification.conversationId,
          leadId: leadNotification.leadId,
          notificationType: leadNotification.notificationType,
          recipientId: leadNotification.recipientId,
          deliveryStatus: leadNotification.deliveryStatus,
          payload: leadNotification.payload,
          createdAt: leadNotification.createdAt,
          deliveredAt: leadNotification.deliveredAt,
        });

        await tx
          .update(chatConversations)
          .set({ leadId: lead.id, updatedAt: now })
          .where(eq(chatConversations.id, conv.id));

        await tx.insert(chatAuditLogs).values({
          id: crypto.randomUUID(),
          actorId: params.actorId,
          action: 'submit_chat_lead',
          entityType: 'chat_leads',
          entityId: lead.id,
          metadata: { referenceNumber: lead.referenceNumber, serviceInterest },
          createdAt: now,
        });
      });
    } catch (pgErr) {
      console.error('PostgreSQL transaction failed during lead submission:', pgErr);
      throw new Error('Could not persist lead enquiry safely. Please try again.');
    }
  }

  // Persist into store state
  store.chatLeads.unshift(lead);
  if (birthRecord) store.chatBirthDetails.unshift(birthRecord);
  if (consultationReq) store.chatConsultationRequests.unshift(consultationReq);
  store.chatNotifications.unshift(leadNotification);
  conv.leadId = lead.id;
  conv.updatedAt = now;
  appendAuditLog(params.actorId, 'submit_chat_lead', 'chat_leads', lead.id, {
    referenceNumber: lead.referenceNumber,
    serviceInterest,
  });
  saveStore(store);

  if (params.io) {
    params.io.to('support:staff').emit('support:notification', leadNotification);
    params.io.to('support:staff').emit('support:lead', lead);
  }

  return {
    lead,
    birthDetails: birthRecord,
    consultationRequest: consultationReq,
    notifications: [leadNotification],
    duplicatePrevented: false,
  };
}

export function recordUnansweredQuestion(params: {
  conversationId: string;
  messageId: string;
  questionText: string;
  contextData: Record<string, unknown>;
}): ChatUnansweredQuestionRecord {
  const store = getStore();
  const normalizedQ = params.questionText.trim().toLowerCase();
  const existing = store.chatUnansweredQuestions.find(
    (u) =>
      u.reviewStatus === 'pending' &&
      u.questionText.trim().toLowerCase() === normalizedQ,
  );
  if (existing) return existing;

  const now = new Date().toISOString();
  const record: ChatUnansweredQuestionRecord = {
    id: crypto.randomUUID(),
    conversationId: params.conversationId,
    messageId: params.messageId,
    questionText: params.questionText.trim(),
    contextData: params.contextData,
    reviewStatus: 'pending',
    approvedKnowledgeId: null,
    reviewedBy: null,
    createdAt: now,
    updatedAt: now,
  };
  store.chatUnansweredQuestions.unshift(record);
  saveStore(store);
  return record;
}

export function publishUnansweredToKnowledgeBase(params: {
  unansweredId: string;
  actorId: string;
  categoryId: string;
  primaryQuestion?: string;
  alternativeQuestions?: string[];
  keywords?: string[];
  synonyms?: string[];
  approvedAnswer: string;
  confidenceThreshold?: number;
}): {
  unanswered: ChatUnansweredQuestionRecord;
  knowledgeEntry: ChatKnowledgeEntryRecord;
} | null {
  const store = getStore();
  const item = store.chatUnansweredQuestions.find((u) => u.id === params.unansweredId);
  if (!item) return null;

  const entry = createKnowledgeEntry(params.actorId, {
    categoryId: params.categoryId,
    primaryQuestion: params.primaryQuestion?.trim() || item.questionText,
    alternativeQuestions: Array.from(
      new Set([item.questionText, ...(params.alternativeQuestions || [])]),
    ),
    keywords: params.keywords || [],
    synonyms: params.synonyms || [],
    approvedAnswer: params.approvedAnswer,
    confidenceThreshold: params.confidenceThreshold ?? 0.54,
    priority: 88,
    isActive: true,
  });

  item.reviewStatus = 'published';
  item.approvedKnowledgeId = entry.id;
  item.reviewedBy = params.actorId;
  item.updatedAt = new Date().toISOString();
  appendAuditLog(
    params.actorId,
    'publish_unanswered_to_kb',
    'chat_unanswered_questions',
    item.id,
    { knowledgeId: entry.id },
  );
  saveStore(store);
  return { unanswered: item, knowledgeEntry: entry };
}

export function dismissUnansweredQuestion(
  unansweredId: string,
  actorId: string,
): ChatUnansweredQuestionRecord | null {
  const store = getStore();
  const item = store.chatUnansweredQuestions.find((u) => u.id === unansweredId);
  if (!item) return null;
  item.reviewStatus = 'dismissed';
  item.reviewedBy = actorId;
  item.updatedAt = new Date().toISOString();
  appendAuditLog(actorId, 'dismiss_unanswered_question', 'chat_unanswered_questions', item.id);
  saveStore(store);
  return item;
}

export function requestHumanHandover(params: {
  conversationId: string;
  actorId: string;
  reason?: string;
  io?: SocketIOServer;
}): {
  conversation: ChatConversationRecord;
  noticeMessage: ChatMessageRecord;
  notification: ChatNotificationRecord;
} | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) return null;

  const settings = getCachedKnowledgeSnapshot().settings;
  const now = new Date().toISOString();

  conv.status = conv.assignedAgentId ? 'human_assigned' : 'waiting_human';
  conv.contextData.workflow = 'human_handover';
  conv.contextData.lastUpdatedAt = now;
  conv.updatedAt = now;

  const waitText = settings.isSupportOnline
    ? settings.handoverWaitMessage
    : `Our live support desk is currently offline (${settings.businessHours}). We have logged your human assistance request — please share your name and mobile number or submit a callback enquiry so our team reaches you first thing during business hours.`;

  const noticeMessage = appendChatMessage({
    conversationId: conv.id,
    senderType: 'assistant',
    messageText: waitText,
    messageType: 'handover_notice',
    detectedIntent: 'human_handover',
    confidenceScore: 1,
    metadata: {
      senderName: settings.assistantName,
      isSupportOnline: settings.isSupportOnline,
      quickReplies: [
        { label: 'Request a Callback', value: 'Request a callback', action: 'send' },
        { label: 'Submit Consultation Enquiry', value: 'I want to submit a consultation enquiry', action: 'send' },
      ],
    },
  });

  const notification: ChatNotificationRecord = {
    id: crypto.randomUUID(),
    conversationId: conv.id,
    leadId: conv.leadId ?? null,
    notificationType: 'human_handover',
    recipientId: conv.assignedAgentId ?? null,
    deliveryStatus: 'delivered',
    payload: {
      reason: params.reason || 'Visitor requested human support',
      status: conv.status,
      isSupportOnline: settings.isSupportOnline,
    },
    createdAt: now,
    deliveredAt: now,
  };
  store.chatNotifications.unshift(notification);
  appendAuditLog(params.actorId, 'request_human_handover', 'chat_conversations', conv.id, {
    reason: params.reason,
  });
  saveStore(store);

  if (params.io) {
    params.io.to('support:staff').emit('support:notification', notification);
    params.io.to('support:staff').emit('support:conversation_updated', conv);
    params.io.to(`support:conv:${conv.id}`).emit('support:status', {
      conversationId: conv.id,
      status: conv.status,
      automationEnabled: conv.automationEnabled,
      assignedAgentId: conv.assignedAgentId,
    });
  }

  return { conversation: conv, noticeMessage, notification };
}

export function takeoverConversation(params: {
  conversationId: string;
  agentUid: string;
  agentName: string;
  io?: SocketIOServer;
}): { conversation: ChatConversationRecord; systemMessage: ChatMessageRecord } | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) return null;

  const now = new Date().toISOString();
  conv.assignedAgentId = params.agentUid;
  conv.automationEnabled = false;
  conv.status = 'human_assigned';
  conv.contextData.workflow = 'human_handover';
  conv.contextData.lastUpdatedAt = now;
  conv.updatedAt = now;

  const systemMessage = appendChatMessage({
    conversationId: conv.id,
    senderType: 'system',
    senderId: params.agentUid,
    messageText: `${params.agentName} from our support team has joined the chat.`,
    messageType: 'handover_notice',
    metadata: { senderName: params.agentName },
  });

  appendAuditLog(params.agentUid, 'takeover_conversation', 'chat_conversations', conv.id, {
    agentName: params.agentName,
  });
  saveStore(store);

  if (params.io) {
    params.io.to(`support:conv:${conv.id}`).emit('support:message', systemMessage);
    params.io.to(`support:conv:${conv.id}`).emit('support:status', {
      conversationId: conv.id,
      status: conv.status,
      automationEnabled: conv.automationEnabled,
      assignedAgentId: conv.assignedAgentId,
    });
    params.io.to('support:staff').emit('support:conversation_updated', conv);
  }

  return { conversation: conv, systemMessage };
}

export function releaseConversation(params: {
  conversationId: string;
  agentUid: string;
  agentName: string;
  io?: SocketIOServer;
}): { conversation: ChatConversationRecord; systemMessage: ChatMessageRecord } | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) return null;

  const now = new Date().toISOString();
  conv.automationEnabled = true;
  if (conv.status === 'human_assigned' || conv.status === 'waiting_human') {
    conv.status = 'active';
  }
  conv.contextData.workflow = 'none';
  conv.contextData.pendingField = undefined;
  conv.contextData.lastUpdatedAt = now;
  conv.updatedAt = now;

  const systemMessage = appendChatMessage({
    conversationId: conv.id,
    senderType: 'system',
    senderId: params.agentUid,
    messageText: 'Automated assistant support has resumed. How else may we assist you?',
    messageType: 'handover_notice',
    metadata: { senderName: 'System' },
  });

  appendAuditLog(params.agentUid, 'release_conversation', 'chat_conversations', conv.id);
  saveStore(store);

  if (params.io) {
    params.io.to(`support:conv:${conv.id}`).emit('support:message', systemMessage);
    params.io.to(`support:conv:${conv.id}`).emit('support:status', {
      conversationId: conv.id,
      status: conv.status,
      automationEnabled: conv.automationEnabled,
      assignedAgentId: conv.assignedAgentId,
    });
    params.io.to('support:staff').emit('support:conversation_updated', conv);
  }

  return { conversation: conv, systemMessage };
}

export function assignConversationAgent(params: {
  conversationId: string;
  actorUid: string;
  assignedAgentId: string | null;
  io?: SocketIOServer;
}): ChatConversationRecord | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) return null;

  conv.assignedAgentId = params.assignedAgentId;
  if (params.assignedAgentId && conv.status === 'waiting_human') {
    conv.status = 'human_assigned';
  }
  conv.updatedAt = new Date().toISOString();

  if (params.assignedAgentId) {
    const notification: ChatNotificationRecord = {
      id: crypto.randomUUID(),
      conversationId: conv.id,
      leadId: conv.leadId ?? null,
      notificationType: 'human_handover',
      recipientId: params.assignedAgentId,
      deliveryStatus: 'delivered',
      payload: { assignedBy: params.actorUid },
      createdAt: conv.updatedAt,
      deliveredAt: conv.updatedAt,
    };
    store.chatNotifications.unshift(notification);
    if (params.io) {
      params.io.to('support:staff').emit('support:notification', notification);
    }
  }

  appendAuditLog(params.actorUid, 'assign_conversation', 'chat_conversations', conv.id, {
    assignedAgentId: params.assignedAgentId,
  });
  saveStore(store);

  if (params.io) {
    params.io.to('support:staff').emit('support:conversation_updated', conv);
  }
  return conv;
}

export function sendAgentReplyOrNote(params: {
  conversationId: string;
  agentUid: string;
  agentName: string;
  text: string;
  isInternalNote?: boolean;
  io?: SocketIOServer;
}): ChatMessageRecord | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) return null;

  if (!params.isInternalNote && conv.automationEnabled) {
    // Auto-pause automation when an agent sends a live customer reply
    conv.automationEnabled = false;
    conv.status = 'human_assigned';
    if (!conv.assignedAgentId) conv.assignedAgentId = params.agentUid;
  }

  const msg = appendChatMessage({
    conversationId: conv.id,
    senderType: 'agent',
    senderId: params.agentUid,
    messageText: params.text.trim(),
    messageType: params.isInternalNote ? 'internal_note' : 'text',
    metadata: { senderName: params.agentName },
  });

  if (params.io) {
    if (params.isInternalNote) {
      params.io.to('support:staff').emit('support:internal_note', msg);
    } else {
      params.io.to(`support:conv:${conv.id}`).emit('support:message', msg);
      params.io.to(`support:conv:${conv.id}`).emit('support:status', {
        conversationId: conv.id,
        status: conv.status,
        automationEnabled: conv.automationEnabled,
        assignedAgentId: conv.assignedAgentId,
      });
      params.io.to('support:staff').emit('support:conversation_updated', conv);
    }
  }

  return msg;
}

export function updateConversationStatusAdmin(params: {
  conversationId: string;
  actorUid: string;
  status?: ChatConversationStatus;
  internalNotes?: string;
  io?: SocketIOServer;
}): ChatConversationRecord | null {
  const store = getStore();
  const conv = store.chatConversations.find((c) => c.id === params.conversationId);
  if (!conv) return null;
  const now = new Date().toISOString();

  if (params.status) {
    conv.status = params.status;
    if (params.status === 'closed' || params.status === 'resolved') {
      conv.closedAt = now;
    } else {
      conv.closedAt = null;
    }
  }
  if (typeof params.internalNotes === 'string') {
    conv.internalNotes = params.internalNotes;
  }
  conv.updatedAt = now;
  appendAuditLog(params.actorUid, 'update_conversation_status', 'chat_conversations', conv.id, {
    status: conv.status,
  });
  saveStore(store);

  if (params.io) {
    params.io.to(`support:conv:${conv.id}`).emit('support:status', {
      conversationId: conv.id,
      status: conv.status,
      automationEnabled: conv.automationEnabled,
      assignedAgentId: conv.assignedAgentId,
    });
    params.io.to('support:staff').emit('support:conversation_updated', conv);
  }
  return conv;
}

export function updateLeadAdmin(params: {
  leadId: string;
  actorUid: string;
  leadStatus?: LeadStatusType;
  assignedAgentId?: string | null;
  internalNotes?: string;
  consultationStatus?: ChatConsultationRequestRecord['requestStatus'];
}): ChatLeadRecord | null {
  const store = getStore();
  const lead = store.chatLeads.find((l) => l.id === params.leadId);
  if (!lead) return null;
  const now = new Date().toISOString();

  if (params.leadStatus) lead.leadStatus = params.leadStatus;
  if (params.assignedAgentId !== undefined) lead.assignedAgentId = params.assignedAgentId;
  if (typeof params.internalNotes === 'string') lead.internalNotes = params.internalNotes;
  lead.updatedAt = now;

  if (params.consultationStatus) {
    const req = store.chatConsultationRequests.find((r) => r.leadId === lead.id);
    if (req) {
      req.requestStatus = params.consultationStatus;
      req.updatedAt = now;
    }
  }

  appendAuditLog(params.actorUid, 'update_lead', 'chat_leads', lead.id, {
    leadStatus: lead.leadStatus,
    assignedAgentId: lead.assignedAgentId,
  });
  saveStore(store);
  return lead;
}

export function listSupportTeamWithWorkload(): Array<{
  uid: string;
  name: string;
  email: string;
  role: string;
  isAvailableForChat: boolean;
  maxActiveChats: number;
  activeAssignedChats: number;
  openAssignedLeads: number;
}> {
  const store = getStore();
  const staffUsers = store.users.filter(
    (u) =>
      u.status === 'active' &&
      (isAdminRoleOrEmail(u.role, u.email) || u.role === 'support' || u.role === 'astrologer'),
  );
  const availMap = new Map(store.chatAgentAvailability.map((a) => [a.uid, a]));

  return staffUsers.map((u) => {
    const av = availMap.get(u.uid);
    const activeAssignedChats = store.chatConversations.filter(
      (c) => c.assignedAgentId === u.uid && c.status !== 'closed' && c.status !== 'resolved',
    ).length;
    const openAssignedLeads = store.chatLeads.filter(
      (l) => l.assignedAgentId === u.uid && l.leadStatus !== 'Closed' && l.leadStatus !== 'Converted',
    ).length;
    return {
      uid: u.uid,
      name: u.displayName,
      email: u.email,
      role: u.role,
      isAvailableForChat: av ? av.isAvailableForChat : true,
      maxActiveChats: av ? av.maxActiveChats : 8,
      activeAssignedChats,
      openAssignedLeads,
    };
  });
}

export function updateAgentAvailability(params: {
  actorUid: string;
  targetUid: string;
  isAvailableForChat?: boolean;
  maxActiveChats?: number;
}): ChatAgentAvailabilityRecord {
  const store = getStore();
  const now = new Date().toISOString();
  let row = store.chatAgentAvailability.find((a) => a.uid === params.targetUid);
  if (!row) {
    row = {
      uid: params.targetUid,
      isAvailableForChat: params.isAvailableForChat ?? true,
      maxActiveChats: params.maxActiveChats ?? 8,
      updatedAt: now,
    };
    store.chatAgentAvailability.push(row);
  } else {
    if (typeof params.isAvailableForChat === 'boolean') {
      row.isAvailableForChat = params.isAvailableForChat;
    }
    if (typeof params.maxActiveChats === 'number') {
      row.maxActiveChats = Math.max(1, Math.min(50, params.maxActiveChats));
    }
    row.updatedAt = now;
  }
  appendAuditLog(params.actorUid, 'update_agent_availability', 'chat_agent_availability', params.targetUid, {
    isAvailableForChat: row.isAvailableForChat,
    maxActiveChats: row.maxActiveChats,
  });
  saveStore(store);
  return row;
}

export function getAdminChatOverview(): {
  kpis: {
    totalConversations: number;
    activeConversations: number;
    waitingHumanCount: number;
    humanAssignedCount: number;
    totalLeads: number;
    newLeadsCount: number;
    consultationRequestsCount: number;
    pendingUnansweredCount: number;
    kbEntriesCount: number;
    kbCategoriesCount: number;
  };
  topTopics: Array<{ topic: string; count: number }>;
  recentNotifications: ChatNotificationRecord[];
} {
  const store = getStore();
  const topicCounts = new Map<string, number>();
  for (const c of store.chatConversations) {
    const t = c.currentTopic || c.currentIntent;
    if (t) topicCounts.set(t, (topicCounts.get(t) ?? 0) + 1);
  }
  const topTopics = Array.from(topicCounts.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    kpis: {
      totalConversations: store.chatConversations.length,
      activeConversations: store.chatConversations.filter((c) => c.status === 'active').length,
      waitingHumanCount: store.chatConversations.filter((c) => c.status === 'waiting_human').length,
      humanAssignedCount: store.chatConversations.filter((c) => c.status === 'human_assigned').length,
      totalLeads: store.chatLeads.length,
      newLeadsCount: store.chatLeads.filter((l) => l.leadStatus === 'New' || l.leadStatus === 'Pending').length,
      consultationRequestsCount: store.chatConsultationRequests.length,
      pendingUnansweredCount: store.chatUnansweredQuestions.filter((u) => u.reviewStatus === 'pending').length,
      kbEntriesCount: store.chatKnowledgeEntries.length,
      kbCategoriesCount: store.chatKnowledgeCategories.length,
    },
    topTopics,
    recentNotifications: store.chatNotifications.slice(0, 20),
  };
}

export function eraseVisitorChatData(params: {
  visitorId: string;
  conversationId: string;
}): boolean {
  const store = getStore();
  const conv = store.chatConversations.find(
    (c) => c.id === params.conversationId && c.visitorId === params.visitorId,
  );
  if (!conv) return false;

  const convLeadIds = new Set(
    store.chatLeads.filter((l) => l.conversationId === conv.id).map((l) => l.id),
  );
  store.chatMessages = store.chatMessages.filter((m) => m.conversationId !== conv.id);
  store.chatUnansweredQuestions = store.chatUnansweredQuestions.filter(
    (u) => u.conversationId !== conv.id,
  );
  store.chatBirthDetails = store.chatBirthDetails.filter((b) => !convLeadIds.has(b.leadId));
  store.chatConsultationRequests = store.chatConsultationRequests.filter(
    (r) => !convLeadIds.has(r.leadId),
  );
  store.chatNotifications = store.chatNotifications.filter(
    (n) => n.conversationId !== conv.id,
  );
  store.chatLeads = store.chatLeads.filter((l) => l.conversationId !== conv.id);
  store.chatConversations = store.chatConversations.filter((c) => c.id !== conv.id);

  appendAuditLog('visitor_privacy_erasure', 'erase_visitor_chat_data', 'chat_conversations', conv.id);
  saveStore(store);
  return true;
}

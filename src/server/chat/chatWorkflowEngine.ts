import type { Server as SocketIOServer } from 'socket.io';
import { getStore } from '../store.ts';
import {
  appendChatMessage,
  recordUnansweredQuestion,
  requestHumanHandover,
  submitLeadWithDetails,
  updateConversationContext,
} from './chatDatabaseService.ts';
import {
  analyzeCustomerQuery,
  extractCustomerFieldsFromMessage,
} from './chatIntentEngine.ts';
import {
  getCachedKnowledgeSnapshot,
  getPublicChatSettings,
  renderDynamicTemplates,
} from './chatKnowledgeBaseService.ts';
import type {
  ChatConversationRecord,
  ChatLeadRecord,
  ChatMessageRecord,
  ChatQuickReplyOption,
} from './chatTypes.ts';

const BIRTH_DETAIL_INTENTS = new Set([
  'kundli_analysis',
  'kundli_matching',
  'marriage_astrology',
  'career_astrology',
  'business_astrology',
  'financial_astrology',
  'dosha_analysis',
  'dasha_mahadasha',
  'gemstone_consultation',
  'horoscope_forecast',
]);

const SUGGESTED_TOPIC_SHORTCUTS: Record<
  string,
  { intent: string; topic: string; followUpReplies: ChatQuickReplyOption[] }
> = {
  'talk to an astrologer': {
    intent: 'astrologer_consultation',
    topic: 'Astrologer Consultation',
    followUpReplies: [
      { label: 'Submit Consultation Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
      { label: 'Check Pricing & Packages', value: 'Pricing & Packages', action: 'send' },
      { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
    ],
  },
  'love & relationship': {
    intent: 'love_relationship',
    topic: 'Love & Relationship Guidance',
    followUpReplies: [
      { label: 'Book Love Consultation', value: 'I want a consultation for Love & Relationship', action: 'send' },
      { label: 'Compatibility Matching', value: 'Kundli Matching', action: 'send' },
      { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
    ],
  },
  'marriage & compatibility': {
    intent: 'marriage_astrology',
    topic: 'Marriage & Compatibility',
    followUpReplies: [
      { label: 'Marriage Timing Guidance', value: 'Marriage timing analysis', action: 'send' },
      { label: 'Partner Kundli Compatibility', value: 'Partner Kundli compatibility matching', action: 'send' },
      { label: 'Submit Marriage Consultation', value: 'I want a consultation for Marriage & Compatibility', action: 'send' },
    ],
  },
  'career & business': {
    intent: 'career_astrology',
    topic: 'Career & Business Astrology',
    followUpReplies: [
      { label: 'Book Career/Business Consultation', value: 'I want a consultation for Career & Business', action: 'send' },
      { label: 'Check Pricing & Packages', value: 'Pricing & Packages', action: 'send' },
      { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
    ],
  },
  'kundli analysis': {
    intent: 'kundli_analysis',
    topic: 'Janam Kundli Analysis',
    followUpReplies: [
      { label: 'Request Personal Kundli Reading', value: 'I want a consultation for Janam Kundli Analysis', action: 'send' },
      { label: 'Dosha & Sade Sati Check', value: 'How can I check Mangal Dosha or Sade Sati?', action: 'send' },
      { label: 'Open Free Kundli Tool', value: '/kundli', action: 'navigate', path: '/kundli' },
    ],
  },
  horoscope: {
    intent: 'horoscope_forecast',
    topic: 'Horoscope & Rashifal',
    followUpReplies: [
      { label: 'Open Live Horoscopes', value: '/horoscope', action: 'navigate', path: '/horoscope' },
      { label: 'Request Personal Horoscope Reading', value: 'I want a personal horoscope consultation', action: 'send' },
    ],
  },
  numerology: {
    intent: 'numerology',
    topic: 'Numerology',
    followUpReplies: [
      { label: 'Open Free Numerology Calculators', value: '/calculators', action: 'navigate', path: '/calculators' },
      { label: 'Request Name/Business Numerology', value: 'I want a consultation for Numerology', action: 'send' },
    ],
  },
  'vastu consultation': {
    intent: 'vastu_consultation',
    topic: 'Vastu Consultation',
    followUpReplies: [
      { label: 'Submit Vastu Enquiry', value: 'I want a consultation for Vastu Consultation', action: 'send' },
      { label: 'Check Pricing & Packages', value: 'Pricing & Packages', action: 'send' },
    ],
  },
  'gemstone consultation': {
    intent: 'gemstone_consultation',
    topic: 'Gemstone Consultation',
    followUpReplies: [
      { label: 'Submit Gemstone Consultation', value: 'I want a consultation for Gemstone Consultation', action: 'send' },
      { label: 'Visit Sacred Store', value: '/shop', action: 'navigate', path: '/shop' },
    ],
  },
  'pricing & packages': {
    intent: 'pricing_packages',
    topic: 'Pricing & Packages',
    followUpReplies: [
      { label: 'Submit Consultation Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
      { label: 'View All Astrologers', value: '/astrologers', action: 'navigate', path: '/astrologers' },
      { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
    ],
  },
  'customer support': {
    intent: 'technical_support',
    topic: 'Customer Support',
    followUpReplies: [
      { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
      { label: 'Refund & Cancellation Policy', value: 'What is your refund and cancellation policy?', action: 'send' },
      { label: 'Submit Support Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
    ],
  },
};

const CONSULTATION_METHOD_OPTIONS: ChatQuickReplyOption[] = [
  { label: 'Online consultation', value: 'Online consultation', action: 'send' },
  { label: 'Phone consultation', value: 'Phone consultation', action: 'send' },
  { label: 'Request a callback', value: 'Request a callback', action: 'send' },
  { label: 'Need more information', value: 'Need more information', action: 'send' },
];

export interface WorkflowProcessResult {
  visitorMessage: ChatMessageRecord;
  assistantMessages: ChatMessageRecord[];
  conversation: ChatConversationRecord;
  leadCreated?: ChatLeadRecord;
  handoverPaused: boolean;
}

function getMissingNextPrompt(
  conv: ChatConversationRecord,
  requiresBirthDetails: boolean,
): {
  field: NonNullable<ChatConversationRecord['contextData']['pendingField']>;
  promptText: string;
  quickReplies?: ChatQuickReplyOption[];
} | null {
  const c = conv.contextData.collectedDetails;
  if (!c.fullName) {
    return {
      field: 'fullName',
      promptText: 'I would be glad to arrange that for you. May I know your full name?',
    };
  }
  if (!c.phone) {
    return {
      field: 'phone',
      promptText: `Thank you, ${c.fullName}. Please share your mobile/phone number (with country code if outside India) so our team can reach you.`,
    };
  }
  if (c.email === undefined) {
    return {
      field: 'email',
      promptText:
        'Would you also like to share your email address for consultation confirmation and notes? (You may type your email or click Skip.)',
      quickReplies: [{ label: 'Skip email', value: 'skip email', action: 'send' }],
    };
  }
  if (!c.city) {
    return {
      field: 'city',
      promptText: 'Which city and country are you connecting from?',
    };
  }
  if (requiresBirthDetails && c.consentAccepted === undefined) {
    return {
      field: 'wants_birth_details',
      promptText:
        'Since this service involves personalized chart reading, sharing optional birth details (Date, Time, and Place of Birth) helps our astrologer prepare better. Do you consent to share your birth details for this consultation enquiry?',
      quickReplies: [
        { label: 'Yes, I consent & share birth details', value: 'yes i consent', action: 'send' },
        { label: 'Skip birth details', value: 'skip birth details', action: 'send' },
      ],
    };
  }
  if (requiresBirthDetails && c.consentAccepted === true) {
    if (!c.birthDate) {
      return {
        field: 'birthDate',
        promptText: 'Please share your Date of Birth (for example, 1994-05-14 or 14/05/1994).',
      };
    }
    if (!c.birthTime) {
      return {
        field: 'birthTime',
        promptText: 'Please share your approximate Time of Birth (for example, 10:30 AM), or choose Skip if unknown.',
        quickReplies: [{ label: 'Unknown / Skip time', value: 'unknown time', action: 'send' }],
      };
    }
    if (!c.birthPlace) {
      return {
        field: 'birthPlace',
        promptText: 'Please enter your Place of Birth (City, State/Country).',
      };
    }
  }
  if (!c.consultationMethod) {
    return {
      field: 'consultationMethod',
      promptText: 'How would you prefer to proceed with this consultation?',
      quickReplies: CONSULTATION_METHOD_OPTIONS,
    };
  }
  if (!c.preferredContactTime) {
    return {
      field: 'preferredContactTime',
      promptText: 'What is your preferred time window for our team or astrologer to connect with you?',
      quickReplies: [
        { label: 'Morning (9 AM – 12 PM)', value: 'Morning (9 AM - 12 PM)', action: 'send' },
        { label: 'Afternoon (12 PM – 5 PM)', value: 'Afternoon (12 PM - 5 PM)', action: 'send' },
        { label: 'Evening (5 PM – 9 PM)', value: 'Evening (5 PM - 9 PM)', action: 'send' },
        { label: 'Anytime', value: 'Anytime', action: 'send' },
      ],
    };
  }
  return null;
}

export async function handleIncomingVisitorMessage(params: {
  conversation: ChatConversationRecord;
  messageText: string;
  actorId: string;
  clientMessageId?: string;
  io?: SocketIOServer;
}): Promise<WorkflowProcessResult> {
  const { conversation, messageText, actorId, clientMessageId, io } = params;
  const trimmed = messageText.trim();
  const settings = getPublicChatSettings();
  const snapshot = getCachedKnowledgeSnapshot();

  // Check explicit Human Support trigger before saving
  const isHumanButton = trimmed === '__HUMAN_SUPPORT__';
  const visitorDisplayText = isHumanButton ? 'Talk to Human Support' : trimmed;

  const visitorMessage = appendChatMessage({
    conversationId: conversation.id,
    senderType: 'visitor',
    senderId: actorId,
    messageText: visitorDisplayText,
    messageType: 'text',
    clientMessageId,
  });

  if (io) {
    io.to(`support:conv:${conversation.id}`).emit('support:message', visitorMessage);
    io.to('support:staff').emit('support:conversation_updated', conversation);
  }

  // If a human agent has taken over, pause automation cleanly
  if (!conversation.automationEnabled) {
    return {
      visitorMessage,
      assistantMessages: [],
      conversation,
      handoverPaused: true,
    };
  }

  const analysis = analyzeCustomerQuery(
    visitorDisplayText,
    conversation.contextData.previousIntent,
    conversation.contextData.currentTopic,
  );

  // 1. Explicit human assistance handover
  if (isHumanButton || analysis.isHumanRequest) {
    const handover = requestHumanHandover({
      conversationId: conversation.id,
      actorId,
      reason: visitorDisplayText,
      io,
    });
    const assistantMessages = handover ? [handover.noticeMessage] : [];
    if (handover && io) {
      io.to(`support:conv:${conversation.id}`).emit('support:message', handover.noticeMessage);
    }
    return {
      visitorMessage,
      assistantMessages,
      conversation: handover?.conversation ?? conversation,
      handoverPaused: false,
    };
  }

  // 2. Allow visitor to cancel an ongoing enquiry form cleanly if they ask a totally new topic
  const lower = visitorDisplayText.toLowerCase();
  const inLeadFlow =
    conversation.contextData.workflow === 'consultation_intake' ||
    conversation.contextData.workflow === 'lead_capture' ||
    conversation.contextData.workflow === 'birth_details';

  if (inLeadFlow && /^(cancel|stop|exit|nevermind|never mind)$/i.test(lower)) {
    const updatedConv = updateConversationContext(conversation.id, (ctx) => {
      ctx.workflow = 'none';
      ctx.pendingField = undefined;
      ctx.pendingQuestion = undefined;
    })!;
    const msg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText: 'No problem at all — I have paused the enquiry form. Let me know if you have any astrology questions or would like to explore another topic.',
      messageType: 'quick_reply',
      metadata: {
        senderName: settings.assistantName,
        quickReplies: settings.suggestedQuestions.slice(0, 6).map((q) => ({
          label: q,
          value: q,
          action: 'send',
        })),
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', msg);
    return {
      visitorMessage,
      assistantMessages: [msg],
      conversation: updatedConv,
      handoverPaused: false,
    };
  }

  // 3. Handle context follow-up questions during or right after a topic (e.g. "Is it available online?")
  if (
    conversation.contextData.currentTopic &&
    /\b(online|in[- ]person|offline|how long|duration|who (will|conducts)|astrologer)\b/i.test(lower) &&
    !inLeadFlow
  ) {
    const verified = getStore().astrologers.filter((a) => a.verificationStatus === 'verified');
    const names = verified.map((a) => a.displayName).join(' and ');
    const answerText = `Yes! Our ${conversation.contextData.currentTopic} consultations are available both **Online** (worldwide via Live Chat, Voice, or Video) and **In-Person** in Mohali & Chandigarh. Consultations are handled by our verified senior astrologers (${names || 'our senior team'}). Would you like to submit a consultation request?`;
    const msg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText: answerText,
      messageType: 'quick_reply',
      detectedIntent: conversation.contextData.previousIntent || 'astrologer_consultation',
      confidenceScore: 0.9,
      metadata: {
        senderName: settings.assistantName,
        quickReplies: [
          { label: 'Submit Consultation Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
          { label: 'Check Pricing & Packages', value: 'Pricing & Packages', action: 'send' },
          { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
        ],
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', msg);
    return {
      visitorMessage,
      assistantMessages: [msg],
      conversation,
      handoverPaused: false,
    };
  }

  // 4. Context-specific Marriage follow-up (e.g., Timing vs Compatibility)
  if (
    conversation.contextData.previousIntent === 'marriage_astrology' &&
    /\b(timing|when|compatibility|match|partner|guna)\b/i.test(lower) &&
    !inLeadFlow
  ) {
    const isCompatibility = /\b(compatibility|match|partner|guna)\b/i.test(lower);
    const updatedConv = updateConversationContext(conversation.id, (ctx, c) => {
      ctx.previousIntent = isCompatibility ? 'kundli_matching' : 'marriage_astrology';
      ctx.currentTopic = isCompatibility ? 'Partner Kundli Compatibility' : 'Marriage Timing Guidance';
      ctx.needsPersonalizedBirthDetails = true;
      c.currentTopic = ctx.currentTopic;
    })!;
    const kb = snapshot.entries.find((e) =>
      isCompatibility
        ? e.categoryId === '10000000-0000-4000-8000-000000000006'
        : e.categoryId === '10000000-0000-4000-8000-000000000007',
    );
    const rendered = kb
      ? renderDynamicTemplates(kb.approvedAnswer)
      : 'Our astrologers review your 7th house, Navamsa (D9), and Ashtakoota matching in detail. Would you like to submit a consultation request?';

    const msg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText: rendered,
      messageType: 'quick_reply',
      detectedIntent: updatedConv.contextData.previousIntent,
      matchedKnowledgeId: kb?.id ?? null,
      confidenceScore: 0.94,
      metadata: {
        senderName: settings.assistantName,
        quickReplies: [
          { label: 'Submit Consultation Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
          ...(isCompatibility ? [{ label: 'Open Kundli Matching Tool', value: '/kundli-matching', action: 'navigate' as const, path: '/kundli-matching' }] : []),
          { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
        ],
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', msg);
    return {
      visitorMessage,
      assistantMessages: [msg],
      conversation: updatedConv,
      handoverPaused: false,
    };
  }

  // 5. Handle active Lead / Consultation / Birth Details intake workflow OR fresh Consultation Enquiry start
  const startConsultationKeywords =
    /^(submit consultation enquiry|book consultation|i want a consultation|i want to submit a consultation enquiry|request callback|request a consultation|enquire now)/i.test(
      lower,
    ) || analysis.isConsultationEnquiry;

  if (inLeadFlow || startConsultationKeywords) {
    const pendingField = conversation.contextData.pendingField;
    const extracted = extractCustomerFieldsFromMessage(visitorDisplayText, pendingField);

    // Handle explicit skips inside progressive collection
    if (pendingField === 'email' && /^(skip|skip email|no|none)$/i.test(lower)) {
      extracted.email = '';
    }
    if (pendingField === 'birthTime' && /^(unknown|unknown time|skip|not sure)$/i.test(lower)) {
      extracted.birthTime = 'Approximate / Unknown';
    }
    if (pendingField === 'wants_birth_details' && /^(skip|skip birth details|no|later)$/i.test(lower)) {
      extracted.consentAccepted = false;
    }

    // Infer service interest if starting fresh or mentioned in message
    let serviceHint = conversation.contextData.collectedDetails.serviceInterest;
    if (!serviceHint) {
      if (lower.includes('marriage') || lower.includes('compatibility')) {
        serviceHint = 'Marriage & Compatibility';
      } else if (lower.includes('love') || lower.includes('relationship')) {
        serviceHint = 'Love & Relationship';
      } else if (lower.includes('career') || lower.includes('business')) {
        serviceHint = 'Career & Business';
      } else if (lower.includes('vastu')) {
        serviceHint = 'Vastu Consultation';
      } else if (lower.includes('gemstone')) {
        serviceHint = 'Gemstone Consultation';
      } else if (lower.includes('numerology')) {
        serviceHint = 'Numerology';
      } else if (lower.includes('kundli')) {
        serviceHint = 'Janam Kundli Analysis';
      } else if (lower.includes('horoscope')) {
        serviceHint = 'Personal Horoscope Reading';
      } else if (conversation.contextData.currentTopic) {
        serviceHint = conversation.contextData.currentTopic;
      } else {
        serviceHint = 'Astrologer Consultation';
      }
    }

    const updatedConv = updateConversationContext(conversation.id, (ctx, convRecord) => {
      ctx.collectedDetails = {
        ...ctx.collectedDetails,
        ...extracted,
        serviceInterest: ctx.collectedDetails.serviceInterest || serviceHint,
      };
      if (!ctx.collectedDetails.requirements && inLeadFlow && visitorDisplayText.length > 15 && !pendingField) {
        ctx.collectedDetails.requirements = visitorDisplayText;
      }
      const intentKey = ctx.previousIntent || analysis.primaryIntent || '';
      const needsBirth =
        Boolean(ctx.needsPersonalizedBirthDetails) ||
        BIRTH_DETAIL_INTENTS.has(intentKey) ||
        /kundli|marriage|career|dosha|horoscope|gemstone|birth/i.test(serviceHint);
      ctx.needsPersonalizedBirthDetails = needsBirth;
      ctx.workflow = needsBirth && ctx.collectedDetails.consentAccepted ? 'birth_details' : 'consultation_intake';
      ctx.currentTopic = serviceHint;
      convRecord.currentTopic = serviceHint;
    })!;

    const nextPrompt = getMissingNextPrompt(
      updatedConv,
      Boolean(updatedConv.contextData.needsPersonalizedBirthDetails),
    );

    if (nextPrompt) {
      updateConversationContext(updatedConv.id, (ctx) => {
        ctx.pendingField = nextPrompt.field;
        ctx.pendingQuestion = nextPrompt.promptText;
      });
      const promptMsg = appendChatMessage({
        conversationId: updatedConv.id,
        senderType: 'assistant',
        messageText: nextPrompt.promptText,
        messageType: 'workflow_prompt',
        detectedIntent: 'lead_collection',
        confidenceScore: 0.95,
        metadata: {
          senderName: settings.assistantName,
          quickReplies: nextPrompt.quickReplies,
        },
      });
      if (io) io.to(`support:conv:${updatedConv.id}`).emit('support:message', promptMsg);
      return {
        visitorMessage,
        assistantMessages: [promptMsg],
        conversation: updatedConv,
        handoverPaused: false,
      };
    }

    // All required fields gathered — commit atomically & send exact confirmation format
    const submission = await submitLeadWithDetails({
      conversationId: updatedConv.id,
      actorId,
      details: updatedConv.contextData.collectedDetails,
      source: 'support_chat_widget',
      io,
    });

    const finalConv = updateConversationContext(updatedConv.id, (ctx) => {
      ctx.workflow = 'none';
      ctx.pendingField = undefined;
      ctx.pendingQuestion = undefined;
    })!;

    const confirmationText = `Thank you! Your enquiry has been received.\nReference Number: ${submission.lead.referenceNumber}\nOur team will contact you shortly.`;
    const confirmMsg = appendChatMessage({
      conversationId: updatedConv.id,
      senderType: 'assistant',
      messageText: confirmationText,
      messageType: 'confirmation',
      detectedIntent: 'lead_submitted',
      confidenceScore: 1,
      metadata: {
        senderName: settings.assistantName,
        referenceNumber: submission.lead.referenceNumber,
        quickReplies: [
          { label: 'Explore Free Kundli', value: '/kundli', action: 'navigate', path: '/kundli' },
          { label: 'Browse Astrologers', value: '/astrologers', action: 'navigate', path: '/astrologers' },
          { label: 'Ask Another Question', value: 'What other services do you offer?', action: 'send' },
        ],
      },
    });
    if (io) {
      io.to(`support:conv:${updatedConv.id}`).emit('support:message', confirmMsg);
      io.to('support:staff').emit('support:conversation_updated', finalConv);
    }

    return {
      visitorMessage,
      assistantMessages: [confirmMsg],
      conversation: finalConv,
      leadCreated: submission.lead,
      handoverPaused: false,
    };
  }

  // 6. Greeting only
  if (analysis.isGreetingOnly) {
    const greetMsg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText: `Namaste! Welcome to ${getStore().cmsSettings.brandName}. How may I help you today? You can ask a question or pick one of the topics below:`,
      messageType: 'quick_reply',
      detectedIntent: 'welcome_greeting',
      confidenceScore: 1,
      metadata: {
        senderName: settings.assistantName,
        quickReplies: settings.suggestedQuestions.map((q) => ({
          label: q,
          value: q,
          action: 'send',
        })),
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', greetMsg);
    return {
      visitorMessage,
      assistantMessages: [greetMsg],
      conversation,
      handoverPaused: false,
    };
  }

  // 7. Suggested welcome shortcut click (clean, deterministic match + contextual follow-up)
  const shortcut = SUGGESTED_TOPIC_SHORTCUTS[lower];
  if (shortcut) {
    const kb = snapshot.entries.find((e) => {
      const cat = snapshot.categories.find((c) => c.id === e.categoryId);
      return (
        cat?.slug.includes(shortcut.intent.split('_')[0]) ||
        e.primaryQuestion.toLowerCase().includes(lower) ||
        e.alternativeQuestions.some((aq) => aq.toLowerCase() === lower)
      );
    }) || analysis.bestKnowledge?.entry;

    const updatedConv = updateConversationContext(conversation.id, (ctx, c) => {
      ctx.previousIntent = shortcut.intent;
      ctx.currentTopic = shortcut.topic;
      ctx.needsPersonalizedBirthDetails = BIRTH_DETAIL_INTENTS.has(shortcut.intent);
      ctx.workflow = 'none';
      c.currentIntent = shortcut.intent;
      c.currentTopic = shortcut.topic;
    })!;

    const renderedAnswer = kb
      ? renderDynamicTemplates(kb.approvedAnswer)
      : `I would be glad to help you with ${shortcut.topic}. Would you like to submit a consultation enquiry or talk to human support?`;

    const replyMsg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText: renderedAnswer,
      messageType: 'quick_reply',
      detectedIntent: shortcut.intent,
      matchedKnowledgeId: kb?.id ?? null,
      confidenceScore: 0.98,
      metadata: {
        senderName: settings.assistantName,
        confidenceLevel: 'high',
        quickReplies: shortcut.followUpReplies,
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', replyMsg);
    return {
      visitorMessage,
      assistantMessages: [replyMsg],
      conversation: updatedConv,
      handoverPaused: false,
    };
  }

  // 8. Medium-confidence clarification flow selection
  if (conversation.contextData.workflow === 'clarification' && conversation.contextData.clarificationCandidates?.length) {
    const chosen = conversation.contextData.clarificationCandidates.find(
      (cand) =>
        cand.label.toLowerCase() === lower ||
        (cand.categoryName && cand.categoryName.toLowerCase() === lower),
    );
    if (chosen?.knowledgeId) {
      const entry = snapshot.entries.find((e) => e.id === chosen.knowledgeId);
      if (entry) {
        const updatedConv = updateConversationContext(conversation.id, (ctx, c) => {
          ctx.workflow = 'none';
          ctx.clarificationCandidates = undefined;
          ctx.currentTopic = chosen.categoryName || entry.primaryQuestion;
          c.currentTopic = ctx.currentTopic;
        })!;
        const msg = appendChatMessage({
          conversationId: conversation.id,
          senderType: 'assistant',
          messageText: renderDynamicTemplates(entry.approvedAnswer),
          messageType: 'quick_reply',
          detectedIntent: analysis.primaryIntent || 'knowledge_match',
          matchedKnowledgeId: entry.id,
          confidenceScore: 0.92,
          metadata: {
            senderName: settings.assistantName,
            confidenceLevel: 'high',
            quickReplies: [
              { label: 'Submit Consultation Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
              { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
            ],
          },
        });
        if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', msg);
        return {
          visitorMessage,
          assistantMessages: [msg],
          conversation: updatedConv,
          handoverPaused: false,
        };
      }
    }
  }

  // 9. Confidence-based Knowledge Retrieval (HIGH / MEDIUM / LOW)
  if (analysis.confidenceLevel === 'high' && analysis.bestKnowledge) {
    const { entry, category, score } = analysis.bestKnowledge;
    const topicLabel = category?.name || entry.primaryQuestion;
    const updatedConv = updateConversationContext(conversation.id, (ctx, c) => {
      ctx.previousIntent = analysis.primaryIntent || ctx.previousIntent;
      ctx.currentTopic = topicLabel;
      ctx.workflow = 'none';
      ctx.clarificationCandidates = undefined;
      ctx.needsPersonalizedBirthDetails = analysis.primaryIntent
        ? BIRTH_DETAIL_INTENTS.has(analysis.primaryIntent)
        : false;
      c.currentIntent = analysis.primaryIntent;
      c.currentTopic = topicLabel;
    })!;

    // If multi-intent detected, gently mention related topic
    let answerBody = renderDynamicTemplates(entry.approvedAnswer);
    if (analysis.matchedIntents.length > 1) {
      const secondary = analysis.matchedIntents[1];
      if (secondary && secondary.score >= 0.55) {
        answerBody += `\n\nI also noticed you asked about ${secondary.intentName.replace(/_/g, ' ')}. Feel free to tap below or ask a follow-up!`;
      }
    }

    const msg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText: answerBody,
      messageType: 'quick_reply',
      detectedIntent: analysis.primaryIntent || 'knowledge_match',
      matchedKnowledgeId: entry.id,
      confidenceScore: score,
      metadata: {
        senderName: settings.assistantName,
        confidenceLevel: 'high',
        matchedIntents: analysis.matchedIntents.map((m) => ({
          intentName: m.intentName,
          score: m.score,
        })),
        quickReplies: [
          { label: 'Submit Consultation Enquiry', value: `I want a consultation for ${topicLabel}`, action: 'send' },
          { label: 'Check Pricing & Packages', value: 'Pricing & Packages', action: 'send' },
          { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
        ],
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', msg);
    return {
      visitorMessage,
      assistantMessages: [msg],
      conversation: updatedConv,
      handoverPaused: false,
    };
  }

  if (analysis.confidenceLevel === 'medium' && analysis.candidateKnowledge.length > 0) {
    const candidates = analysis.candidateKnowledge.slice(0, 3).map((c) => ({
      knowledgeId: c.entry.id,
      label: c.category?.name || c.entry.primaryQuestion,
      categoryName: c.category?.name,
    }));
    const updatedConv = updateConversationContext(conversation.id, (ctx) => {
      ctx.workflow = 'clarification';
      ctx.clarificationCandidates = candidates;
    })!;

    const msg = appendChatMessage({
      conversationId: conversation.id,
      senderType: 'assistant',
      messageText:
        'Could you clarify which area you would like help with so I can share the most accurate information?',
      messageType: 'quick_reply',
      detectedIntent: analysis.primaryIntent,
      confidenceScore: analysis.confidenceScore,
      metadata: {
        senderName: settings.assistantName,
        confidenceLevel: 'medium',
        quickReplies: [
          ...candidates.map((c) => ({ label: c.label, value: c.label, action: 'send' as const })),
          { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' as const },
        ],
      },
    });
    if (io) io.to(`support:conv:${conversation.id}`).emit('support:message', msg);
    return {
      visitorMessage,
      assistantMessages: [msg],
      conversation: updatedConv,
      handoverPaused: false,
    };
  }

  // LOW confidence -> log unanswered question & return safe fallback
  recordUnansweredQuestion({
    conversationId: conversation.id,
    messageId: visitorMessage.id,
    questionText: visitorDisplayText,
    contextData: {
      previousIntent: conversation.contextData.previousIntent,
      currentTopic: conversation.contextData.currentTopic,
      confidenceScore: analysis.confidenceScore,
      matchedIntents: analysis.matchedIntents,
    },
  });

  const fallbackMsg = appendChatMessage({
    conversationId: conversation.id,
    senderType: 'assistant',
    messageText: settings.fallbackResponse,
    messageType: 'quick_reply',
    detectedIntent: 'unanswered_fallback',
    matchedKnowledgeId: null,
    confidenceScore: analysis.confidenceScore,
    metadata: {
      senderName: settings.assistantName,
      confidenceLevel: 'low',
      quickReplies: [
        { label: 'Talk to Human Support', value: '__HUMAN_SUPPORT__', action: 'human' },
        { label: 'Submit Consultation Enquiry', value: 'Submit Consultation Enquiry', action: 'send' },
        { label: 'Explore Services', value: 'What astrology services do you provide?', action: 'send' },
      ],
    },
  });
  if (io) {
    io.to(`support:conv:${conversation.id}`).emit('support:message', fallbackMsg);
    io.to('support:staff').emit('support:unanswered', {
      conversationId: conversation.id,
      questionText: visitorDisplayText,
    });
  }

  return {
    visitorMessage,
    assistantMessages: [fallbackMsg],
    conversation,
    handoverPaused: false,
  };
}

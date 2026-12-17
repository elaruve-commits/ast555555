process.env.NODE_ENV = 'test';
import assert from 'node:assert/strict';
import test from 'node:test';
import { getStore } from '../src/server/store.ts';
import {
  canAccessConversation,
  eraseVisitorChatData,
  initOrRestoreVisitorSession,
  publishUnansweredToKnowledgeBase,
  releaseConversation,
  submitLeadWithDetails,
  takeoverConversation,
  verifyVisitorToken,
} from '../src/server/chat/chatDatabaseService.ts';
import {
  analyzeCustomerQuery,
  extractCustomerFieldsFromMessage,
} from '../src/server/chat/chatIntentEngine.ts';
import { handleIncomingVisitorMessage } from '../src/server/chat/chatWorkflowEngine.ts';

test('Support Chat: 23 KB categories and initial intents/entries seeded', () => {
  const store = getStore();
  assert.equal(store.chatKnowledgeCategories.length, 23);
  assert.ok(store.chatIntents.length >= 24);
  assert.ok(store.chatKnowledgeEntries.length >= 23);
});

test('NLP Intent Engine: handles synonyms, misspellings, and multi-intent queries', () => {
  const synResult = analyzeCustomerQuery('Need shaadi compatibility advice');
  assert.equal(synResult.confidenceLevel, 'high');
  assert.ok(synResult.matchedIntents.some((m) => m.intentName === 'marriage_astrology' || m.intentName === 'kundli_matching'));

  const typoResult = analyzeCustomerQuery('check my kundlii and numerolgy');
  assert.ok(typoResult.confidenceScore >= 0.45);
  assert.ok(typoResult.bestKnowledge !== null);
  assert.ok(typoResult.matchedIntents.length >= 2);

  const lowResult = analyzeCustomerQuery('quantum flux capacitor rocket fuel');
  assert.equal(lowResult.confidenceLevel, 'low');
});

test('Visitor Token HMAC Auth & Conversation Ownership Isolation', () => {
  const sessionA = initOrRestoreVisitorSession({});
  const sessionB = initOrRestoreVisitorSession({});

  assert.ok(sessionA.visitorToken.startsWith('dmv_'));
  assert.notEqual(sessionA.visitor.id, sessionB.visitor.id);
  assert.ok(verifyVisitorToken(sessionA.visitorToken));
  assert.equal(verifyVisitorToken('dmv_tampered.token.sig'), null);

  // Restoring session with visitorToken returns same conversation
  const restoredA = initOrRestoreVisitorSession({ visitorToken: sessionA.visitorToken });
  assert.equal(restoredA.restored, true);
  assert.equal(restoredA.conversation.id, sessionA.conversation.id);

  // Visitor B cannot access Visitor A's conversation
  assert.equal(
    canAccessConversation(sessionA.conversation, { visitor: sessionB.visitor, user: null }),
    false,
  );
  // Visitor A can access their own conversation
  assert.equal(
    canAccessConversation(sessionA.conversation, { visitor: sessionA.visitor, user: null }),
    true,
  );
  // Admin can access
  assert.equal(
    canAccessConversation(sessionA.conversation, {
      visitor: null,
      user: { uid: 'admin_1', role: 'super_admin', email: 'maswaeecom@gmail.com' },
    }),
    true,
  );
});

test('Multi-turn Context + Progressive Lead & Birth Details Collection + Atomic Reference ID + Dedupe', async () => {
  const session = initOrRestoreVisitorSession({});
  const conv = session.conversation;

  // Turn 1: Select topic
  const r1 = await handleIncomingVisitorMessage({
    conversation: conv,
    messageText: 'Marriage & Compatibility',
    actorId: session.visitor.id,
  });
  assert.equal(r1.assistantMessages.length, 1);
  assert.equal(r1.conversation.currentTopic, 'Marriage & Compatibility');

  // Turn 2: Context follow-up ("Is it available online or in-person?")
  const r2 = await handleIncomingVisitorMessage({
    conversation: r1.conversation,
    messageText: 'Is it available online or in-person?',
    actorId: session.visitor.id,
  });
  assert.ok(r2.assistantMessages[0].messageText.toLowerCase().includes('online'));

  // Turn 3: Start consultation enquiry -> progressive collection
  const r3 = await handleIncomingVisitorMessage({
    conversation: r2.conversation,
    messageText: 'Submit Consultation Enquiry',
    actorId: session.visitor.id,
  });
  assert.ok(r3.assistantMessages[0].messageText.toLowerCase().includes('full name'));

  // Multi-field extraction in one message!
  const multiExtract = extractCustomerFieldsFromMessage(
    'My name is Aarav Sharma, phone 9876543210, aarav@example.com, born 1994-05-14 at 10:30 AM',
  );
  assert.equal(multiExtract.fullName, 'Aarav Sharma');
  assert.equal(multiExtract.email, 'aarav@example.com');
  assert.equal(multiExtract.birthDate, '1994-05-14');
  assert.equal(multiExtract.birthTime, '10:30 AM');

  // Step through remaining prompts cleanly
  let currentConv = r3.conversation;
  const steps = [
    'Aarav Sharma',
    '9876543210',
    'aarav@example.com',
    'Chandigarh',
    'yes i consent',
    '1994-05-14',
    '10:30 AM',
    'Mohali',
    'Online consultation',
    'Evening',
  ];

  let finalLeadRef: string | undefined;
  for (const input of steps) {
    const res = await handleIncomingVisitorMessage({
      conversation: currentConv,
      messageText: input,
      actorId: session.visitor.id,
    });
    currentConv = res.conversation;
    if (res.leadCreated) {
      finalLeadRef = res.leadCreated.referenceNumber;
      assert.ok(res.assistantMessages[0].messageText.includes(`Reference Number: ${finalLeadRef}`));
    }
  }

  assert.ok(finalLeadRef && finalLeadRef.startsWith('DMQ-'));
  const store = getStore();
  const savedLead = store.chatLeads.find((l) => l.referenceNumber === finalLeadRef);
  assert.ok(savedLead);
  assert.ok(store.chatBirthDetails.some((b) => b.leadId === savedLead!.id));
  assert.ok(store.chatConsultationRequests.some((r) => r.leadId === savedLead!.id));
  assert.ok(store.chatNotifications.some((n) => n.leadId === savedLead!.id));

  // Duplicate submission with exact same details prevents duplicate row
  const dedupeAttempt = await submitLeadWithDetails({
    conversationId: currentConv.id,
    actorId: session.visitor.id,
    details: {
      fullName: 'Aarav Sharma',
      phone: '9876543210',
      serviceInterest: 'Marriage & Compatibility',
    },
  });
  assert.equal(dedupeAttempt.duplicatePrevented, true);
  assert.equal(dedupeAttempt.lead.referenceNumber, finalLeadRef);
});

test('Human Takeover pauses automation until released + Unanswered Publish updates live bot', async () => {
  const session = initOrRestoreVisitorSession({});
  const conv = session.conversation;

  // Low-confidence query logs to unanswered queue
  const lowRes = await handleIncomingVisitorMessage({
    conversation: conv,
    messageText: 'Do you provide helicopter temple tours across Antarctica?',
    actorId: session.visitor.id,
  });
  assert.equal(lowRes.assistantMessages[0].detectedIntent, 'unanswered_fallback');

  const store = getStore();
  const unanswered = store.chatUnansweredQuestions.find(
    (u) => u.conversationId === conv.id && u.reviewStatus === 'pending',
  );
  assert.ok(unanswered);

  // Publish unanswered question to KB -> immediately works on a fresh conversation
  const pub = publishUnansweredToKnowledgeBase({
    unansweredId: unanswered!.id,
    actorId: 'admin_test',
    categoryId: store.chatKnowledgeCategories[1].id,
    primaryQuestion: 'Do you provide helicopter temple tours across Antarctica?',
    keywords: ['helicopter', 'temple', 'tours', 'antarctica'],
    approvedAnswer: 'Currently our sacred ceremonies operate in Himachal Pradesh, Mohali, Chandigarh, and online worldwide.',
  });
  assert.ok(pub);

  const session2 = initOrRestoreVisitorSession({});
  const matchedAfterPublish = await handleIncomingVisitorMessage({
    conversation: session2.conversation,
    messageText: 'helicopter temple tours Antarctica',
    actorId: session2.visitor.id,
  });
  assert.ok(
    matchedAfterPublish.assistantMessages[0].messageText.includes('Himachal Pradesh'),
  );

  // Human takeover stops automated replies
  const take = takeoverConversation({
    conversationId: conv.id,
    agentUid: 'agent_1',
    agentName: 'Support Priya',
  });
  assert.ok(take);
  assert.equal(take!.conversation.automationEnabled, false);

  const pausedRes = await handleIncomingVisitorMessage({
    conversation: take!.conversation,
    messageText: 'What is Kundli?',
    actorId: session.visitor.id,
  });
  assert.equal(pausedRes.handoverPaused, true);
  assert.equal(pausedRes.assistantMessages.length, 0);

  // Release resumes automation
  const rel = releaseConversation({
    conversationId: conv.id,
    agentUid: 'agent_1',
    agentName: 'Support Priya',
  });
  assert.equal(rel!.conversation.automationEnabled, true);

  const resumedRes = await handleIncomingVisitorMessage({
    conversation: rel!.conversation,
    messageText: 'What is Kundli?',
    actorId: session.visitor.id,
  });
  assert.equal(resumedRes.handoverPaused, false);
  assert.equal(resumedRes.assistantMessages.length, 1);

  // Customer privacy erasure deletes conversation & messages
  const erased = eraseVisitorChatData({
    visitorId: session.visitor.id,
    conversationId: conv.id,
  });
  assert.equal(erased, true);
  assert.equal(
    getStore().chatConversations.some((c) => c.id === conv.id),
    false,
  );
});

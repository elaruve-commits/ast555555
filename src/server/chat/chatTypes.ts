export type ChatSenderType = 'visitor' | 'assistant' | 'agent' | 'system';

export type ChatMessageType =
  | 'text'
  | 'quick_reply'
  | 'workflow_prompt'
  | 'confirmation'
  | 'handover_notice'
  | 'internal_note';

export type ChatConversationStatus =
  | 'active'
  | 'waiting_human'
  | 'human_assigned'
  | 'resolved'
  | 'closed';

export type ChatWorkflowType =
  | 'none'
  | 'clarification'
  | 'consultation_intake'
  | 'lead_capture'
  | 'birth_details'
  | 'human_handover';

export type LeadStatusType =
  | 'New'
  | 'Pending'
  | 'Qualified'
  | 'Contacted'
  | 'Consultation Requested'
  | 'Consultation Scheduled'
  | 'Converted'
  | 'Not Interested'
  | 'Closed';

export const LEAD_STATUS_OPTIONS: LeadStatusType[] = [
  'New',
  'Pending',
  'Qualified',
  'Contacted',
  'Consultation Requested',
  'Consultation Scheduled',
  'Converted',
  'Not Interested',
  'Closed',
];

export interface CollectedCustomerDetails {
  fullName?: string;
  phone?: string;
  email?: string;
  country?: string;
  city?: string;
  preferredLanguage?: string;
  serviceInterest?: string;
  requirements?: string;
  consultationMethod?: string;
  preferredContactTime?: string;
  preferredAstrologerId?: string;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
  birthTimezone?: string;
  birthLatitude?: number;
  birthLongitude?: number;
  gender?: string;
  specificQuestion?: string;
  consentAccepted?: boolean;
  consentRecordedAt?: string;
}

export interface ChatConversationContext {
  previousIntent?: string;
  currentTopic?: string;
  selectedService?: string;
  pendingQuestion?: string;
  pendingField?: keyof CollectedCustomerDetails | 'wants_birth_details' | 'confirm_submit';
  workflow: ChatWorkflowType;
  needsPersonalizedBirthDetails?: boolean;
  collectedDetails: CollectedCustomerDetails;
  clarificationCandidates?: Array<{
    knowledgeId?: string;
    intentName?: string;
    label: string;
    categoryName?: string;
  }>;
  lastUpdatedAt: string;
}

export interface ChatVisitorRecord {
  id: string;
  existingUserId?: string | null;
  visitorTokenHash: string;
  consentStatus: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  lastSeenAt: string;
}

export interface ChatConversationRecord {
  id: string;
  visitorId: string;
  existingUserId?: string | null;
  status: ChatConversationStatus;
  currentIntent?: string | null;
  currentTopic?: string | null;
  contextData: ChatConversationContext;
  leadId?: string | null;
  assignedAgentId?: string | null;
  automationEnabled: boolean;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
  closedAt?: string | null;
}

export interface ChatQuickReplyOption {
  label: string;
  value: string;
  action?: 'send' | 'human' | 'navigate';
  path?: string;
}

export interface ChatMessageRecord {
  id: string;
  conversationId: string;
  senderType: ChatSenderType;
  senderId?: string | null;
  messageText: string;
  messageType: ChatMessageType;
  detectedIntent?: string | null;
  matchedKnowledgeId?: string | null;
  confidenceScore?: number | null;
  metadata: {
    quickReplies?: ChatQuickReplyOption[];
    confidenceLevel?: 'high' | 'medium' | 'low';
    matchedIntents?: Array<{ intentName: string; score: number }>;
    referenceNumber?: string;
    senderName?: string;
    [key: string]: unknown;
  };
  createdAt: string;
}

export interface ChatKnowledgeCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatKnowledgeEntryRecord {
  id: string;
  categoryId: string;
  primaryQuestion: string;
  alternativeQuestions: string[];
  keywords: string[];
  synonyms: string[];
  approvedAnswer: string;
  relatedQuestionIds: string[];
  priority: number;
  confidenceThreshold: number;
  language: string;
  isActive: boolean;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatIntentRecord {
  id: string;
  intentName: string;
  description: string;
  keywords: string[];
  synonyms: string[];
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatLeadRecord {
  id: string;
  referenceNumber: string;
  conversationId: string;
  existingUserId?: string | null;
  fullName: string;
  phone: string;
  email?: string | null;
  country: string;
  city?: string | null;
  serviceInterest: string;
  customerRequirements: string;
  preferredContactMethod: string;
  preferredContactTime?: string | null;
  leadSource: string;
  leadStatus: LeadStatusType;
  assignedAgentId?: string | null;
  internalNotes: string;
  dedupeKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatBirthDetailsRecord {
  id: string;
  leadId: string;
  dateOfBirth?: string | null;
  timeOfBirth?: string | null;
  placeOfBirth?: string | null;
  gender?: string | null;
  timezone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  consentRecordedAt: string;
  createdAt: string;
}

export interface ChatConsultationRequestRecord {
  id: string;
  leadId: string;
  existingAstrologerId?: string | null;
  serviceType: string;
  consultationMethod: string;
  preferredDate?: string | null;
  preferredTime?: string | null;
  requestStatus: 'pending_review' | 'scheduled' | 'linked_booking' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface ChatUnansweredQuestionRecord {
  id: string;
  conversationId: string;
  messageId: string;
  questionText: string;
  contextData: Record<string, unknown>;
  reviewStatus: 'pending' | 'published' | 'dismissed';
  approvedKnowledgeId?: string | null;
  reviewedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatNotificationRecord {
  id: string;
  conversationId: string;
  leadId?: string | null;
  notificationType: 'new_lead' | 'human_handover' | 'consultation_request';
  recipientId?: string | null;
  deliveryStatus: 'delivered' | 'queued' | 'failed';
  payload: Record<string, unknown>;
  createdAt: string;
  deliveredAt?: string | null;
}

export interface ChatSettingsConfig {
  assistantName: string;
  welcomeMessage: string;
  suggestedQuestions: string[];
  highConfidenceThreshold: number;
  mediumConfidenceThreshold: number;
  fallbackResponse: string;
  handoverWaitMessage: string;
  closingMessage: string;
  businessHours: string;
  isSupportOnline: boolean;
  leadCollectionFields: string[];
}

export interface ChatSettingRecord {
  id: string;
  settingKey: string;
  settingValue: Record<string, unknown>;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface ChatAuditLogRecord {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface ChatAgentAvailabilityRecord {
  uid: string;
  isAvailableForChat: boolean;
  maxActiveChats: number;
  updatedAt: string;
}

export interface ChatStoreSlice {
  chatVisitors: ChatVisitorRecord[];
  chatConversations: ChatConversationRecord[];
  chatMessages: ChatMessageRecord[];
  chatKnowledgeCategories: ChatKnowledgeCategoryRecord[];
  chatKnowledgeEntries: ChatKnowledgeEntryRecord[];
  chatIntents: ChatIntentRecord[];
  chatLeads: ChatLeadRecord[];
  chatBirthDetails: ChatBirthDetailsRecord[];
  chatConsultationRequests: ChatConsultationRequestRecord[];
  chatUnansweredQuestions: ChatUnansweredQuestionRecord[];
  chatNotifications: ChatNotificationRecord[];
  chatSettings: ChatSettingRecord[];
  chatAuditLogs: ChatAuditLogRecord[];
  chatAgentAvailability: ChatAgentAvailabilityRecord[];
}

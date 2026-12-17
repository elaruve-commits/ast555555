export interface WidgetQuickReply {
  label: string;
  value: string;
  action?: 'send' | 'human' | 'navigate';
  path?: string;
}

export interface WidgetChatMessage {
  id: string;
  conversationId: string;
  senderType: 'visitor' | 'assistant' | 'agent' | 'system';
  senderId?: string | null;
  messageText: string;
  messageType:
    | 'text'
    | 'quick_reply'
    | 'workflow_prompt'
    | 'confirmation'
    | 'handover_notice'
    | 'internal_note';
  detectedIntent?: string | null;
  confidenceScore?: number | null;
  metadata?: {
    quickReplies?: WidgetQuickReply[];
    referenceNumber?: string;
    senderName?: string;
    [key: string]: unknown;
  };
  createdAt: string;
}

export interface WidgetConversationSummary {
  id: string;
  status: 'active' | 'waiting_human' | 'human_assigned' | 'resolved' | 'closed';
  automationEnabled: boolean;
  currentTopic?: string | null;
  leadId?: string | null;
  assignedAgentId?: string | null;
  lastMessageAt?: string;
}

export interface WidgetPublicSettings {
  assistantName: string;
  isSupportOnline: boolean;
  businessHours: string;
  suggestedQuestions: string[];
}

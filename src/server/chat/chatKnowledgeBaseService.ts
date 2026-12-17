import crypto from 'node:crypto';
import { getStore, saveStore } from '../store.ts';
import { DEFAULT_CHAT_SETTINGS } from './chatSeed.ts';
import type {
  ChatAuditLogRecord,
  ChatIntentRecord,
  ChatKnowledgeCategoryRecord,
  ChatKnowledgeEntryRecord,
  ChatSettingsConfig,
} from './chatTypes.ts';

interface KnowledgeCache {
  categories: ChatKnowledgeCategoryRecord[];
  entries: ChatKnowledgeEntryRecord[];
  intents: ChatIntentRecord[];
  settings: ChatSettingsConfig;
  loadedAt: number;
}

let cachedKnowledge: KnowledgeCache | null = null;

export function invalidateChatKnowledgeCache(): void {
  cachedKnowledge = null;
}

function buildSettingsFromStore(): ChatSettingsConfig {
  const store = getStore();
  const row = store.chatSettings.find((s) => s.settingKey === 'chat_config');
  if (!row || !row.settingValue || typeof row.settingValue !== 'object') {
    return { ...DEFAULT_CHAT_SETTINGS };
  }
  const raw = row.settingValue as Partial<ChatSettingsConfig>;
  return {
    assistantName:
      typeof raw.assistantName === 'string' && raw.assistantName.trim()
        ? raw.assistantName.trim()
        : DEFAULT_CHAT_SETTINGS.assistantName,
    welcomeMessage:
      typeof raw.welcomeMessage === 'string' && raw.welcomeMessage.trim()
        ? raw.welcomeMessage
        : DEFAULT_CHAT_SETTINGS.welcomeMessage,
    suggestedQuestions:
      Array.isArray(raw.suggestedQuestions) && raw.suggestedQuestions.length > 0
        ? raw.suggestedQuestions.map((s) => String(s).trim()).filter(Boolean)
        : [...DEFAULT_CHAT_SETTINGS.suggestedQuestions],
    highConfidenceThreshold:
      typeof raw.highConfidenceThreshold === 'number' &&
      raw.highConfidenceThreshold >= 0.3 &&
      raw.highConfidenceThreshold <= 0.95
        ? raw.highConfidenceThreshold
        : DEFAULT_CHAT_SETTINGS.highConfidenceThreshold,
    mediumConfidenceThreshold:
      typeof raw.mediumConfidenceThreshold === 'number' &&
      raw.mediumConfidenceThreshold >= 0.15 &&
      raw.mediumConfidenceThreshold < 0.9
        ? raw.mediumConfidenceThreshold
        : DEFAULT_CHAT_SETTINGS.mediumConfidenceThreshold,
    fallbackResponse:
      typeof raw.fallbackResponse === 'string' && raw.fallbackResponse.trim()
        ? raw.fallbackResponse
        : DEFAULT_CHAT_SETTINGS.fallbackResponse,
    handoverWaitMessage:
      typeof raw.handoverWaitMessage === 'string' && raw.handoverWaitMessage.trim()
        ? raw.handoverWaitMessage
        : DEFAULT_CHAT_SETTINGS.handoverWaitMessage,
    closingMessage:
      typeof raw.closingMessage === 'string' && raw.closingMessage.trim()
        ? raw.closingMessage
        : DEFAULT_CHAT_SETTINGS.closingMessage,
    businessHours:
      typeof raw.businessHours === 'string' && raw.businessHours.trim()
        ? raw.businessHours.trim()
        : DEFAULT_CHAT_SETTINGS.businessHours,
    isSupportOnline:
      typeof raw.isSupportOnline === 'boolean'
        ? raw.isSupportOnline
        : DEFAULT_CHAT_SETTINGS.isSupportOnline,
    leadCollectionFields:
      Array.isArray(raw.leadCollectionFields) && raw.leadCollectionFields.length > 0
        ? raw.leadCollectionFields.map((s) => String(s).trim()).filter(Boolean)
        : [...DEFAULT_CHAT_SETTINGS.leadCollectionFields],
  };
}

export function getCachedKnowledgeSnapshot(): KnowledgeCache {
  if (!cachedKnowledge) {
    const store = getStore();
    cachedKnowledge = {
      categories: [...store.chatKnowledgeCategories]
        .filter((c) => c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      entries: [...store.chatKnowledgeEntries]
        .filter((e) => e.isActive)
        .sort((a, b) => b.priority - a.priority),
      intents: [...store.chatIntents]
        .filter((i) => i.isActive)
        .sort((a, b) => b.priority - a.priority),
      settings: buildSettingsFromStore(),
      loadedAt: Date.now(),
    };
  }
  return cachedKnowledge;
}

export function getPublicChatSettings(): ChatSettingsConfig {
  const settings = getCachedKnowledgeSnapshot().settings;
  return {
    ...settings,
    welcomeMessage: renderDynamicTemplates(settings.welcomeMessage),
    closingMessage: renderDynamicTemplates(settings.closingMessage),
  };
}

export function renderDynamicTemplates(template: string): string {
  const store = getStore();
  const cms = store.cmsSettings;

  const verifiedAstrologers = store.astrologers.filter(
    (a) => a.verificationStatus === 'verified',
  );
  const astrologerList =
    verifiedAstrologers.length > 0
      ? verifiedAstrologers
          .map(
            (a) =>
              `${a.displayName} (${a.experienceYears ?? 15}+ yrs, ${(a.specializations || []).slice(0, 2).join(' & ')})`,
          )
          .join(', ')
      : 'our verified Vedic astrologers';

  const activePackages = store.consultationPackages.slice(0, 4);
  const astrologerRates = verifiedAstrologers
    .map(
      (a) =>
        `• ${a.displayName}: Chat ₹${a.chatPricePerMin}/min · Call ₹${a.callPricePerMin}/min · Video ₹${a.videoPricePerMin}/min`,
    )
    .join('\n');
  const packageRates = activePackages
    .map((p) => `• ${p.title} (${p.durationMinutes} min): ₹${p.priceInr}`)
    .join('\n');
  const livePricingSummary = [astrologerRates, packageRates].filter(Boolean).join('\n');

  const today = new Date().toISOString().slice(0, 10);
  const activeCoupons = store.coupons
    .filter((c) => c.isActive && (!c.expiresAt || c.expiresAt >= today))
    .map((c) =>
      c.discountType === 'percent'
        ? `${c.code} (${c.discountValue}% off)`
        : `${c.code} (₹${c.discountValue} off)`,
    )
    .join(', ');

  return template
    .replaceAll('{{BRAND_NAME}}', cms.brandName || 'Dasha Marg')
    .replaceAll('{{DOMAIN}}', cms.domain || 'dashamarg.com')
    .replaceAll('{{CONTACT_PHONE}}', cms.contactPhone || '73801-23661')
    .replaceAll('{{SERVICE_AREA}}', cms.serviceArea || 'India & Worldwide')
    .replaceAll('{{FREE_INTRO_MINUTES}}', `${cms.freeIntroMinutes ?? 5} free`)
    .replaceAll('{{ASTROLOGER_LIST}}', astrologerList)
    .replaceAll(
      '{{LIVE_PRICING_SUMMARY}}',
      livePricingSummary || 'Please request a consultation enquiry for current package details.',
    )
    .replaceAll('{{ACTIVE_COUPONS}}', activeCoupons || 'seasonal store offers');
}

function appendAudit(actorId: string, action: string, entityType: string, entityId: string, metadata: Record<string, unknown> = {}): void {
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

export function listAllCategories(): ChatKnowledgeCategoryRecord[] {
  return [...getStore().chatKnowledgeCategories].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function createCategory(
  actorId: string,
  input: { name: string; slug?: string; description?: string; sortOrder?: number; isActive?: boolean },
): ChatKnowledgeCategoryRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const slug = (input.slug || input.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const record: ChatKnowledgeCategoryRecord = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    slug: slug || `cat-${Date.now()}`,
    description: (input.description || '').trim(),
    sortOrder: typeof input.sortOrder === 'number' ? input.sortOrder : store.chatKnowledgeCategories.length + 1,
    isActive: input.isActive !== false,
    createdAt: now,
    updatedAt: now,
  };
  store.chatKnowledgeCategories.push(record);
  appendAudit(actorId, 'create_kb_category', 'chat_knowledge_categories', record.id, { name: record.name });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return record;
}

export function updateCategory(
  actorId: string,
  id: string,
  patch: Partial<Pick<ChatKnowledgeCategoryRecord, 'name' | 'slug' | 'description' | 'sortOrder' | 'isActive'>>,
): ChatKnowledgeCategoryRecord | null {
  const store = getStore();
  const cat = store.chatKnowledgeCategories.find((c) => c.id === id);
  if (!cat) return null;
  if (typeof patch.name === 'string' && patch.name.trim()) cat.name = patch.name.trim();
  if (typeof patch.slug === 'string' && patch.slug.trim()) cat.slug = patch.slug.trim();
  if (typeof patch.description === 'string') cat.description = patch.description.trim();
  if (typeof patch.sortOrder === 'number') cat.sortOrder = patch.sortOrder;
  if (typeof patch.isActive === 'boolean') cat.isActive = patch.isActive;
  cat.updatedAt = new Date().toISOString();
  appendAudit(actorId, 'update_kb_category', 'chat_knowledge_categories', cat.id, { name: cat.name });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return cat;
}

export function listAllKnowledgeEntries(filters?: {
  categoryId?: string;
  search?: string;
  activeOnly?: boolean;
}): ChatKnowledgeEntryRecord[] {
  const store = getStore();
  let items = [...store.chatKnowledgeEntries];
  if (filters?.categoryId) {
    items = items.filter((e) => e.categoryId === filters.categoryId);
  }
  if (filters?.activeOnly) {
    items = items.filter((e) => e.isActive);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (e) =>
        e.primaryQuestion.toLowerCase().includes(q) ||
        e.approvedAnswer.toLowerCase().includes(q) ||
        e.alternativeQuestions.some((alt) => alt.toLowerCase().includes(q)) ||
        e.keywords.some((k) => k.toLowerCase().includes(q)) ||
        e.synonyms.some((s) => s.toLowerCase().includes(q)),
    );
  }
  return items.sort((a, b) => b.priority - a.priority || b.updatedAt.localeCompare(a.updatedAt));
}

export function createKnowledgeEntry(
  actorId: string,
  input: {
    categoryId: string;
    primaryQuestion: string;
    alternativeQuestions?: string[];
    keywords?: string[];
    synonyms?: string[];
    approvedAnswer: string;
    relatedQuestionIds?: string[];
    priority?: number;
    confidenceThreshold?: number;
    language?: string;
    isActive?: boolean;
  },
): ChatKnowledgeEntryRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const entry: ChatKnowledgeEntryRecord = {
    id: crypto.randomUUID(),
    categoryId: input.categoryId,
    primaryQuestion: input.primaryQuestion.trim(),
    alternativeQuestions: (input.alternativeQuestions || []).map((s) => s.trim()).filter(Boolean),
    keywords: (input.keywords || []).map((s) => s.trim().toLowerCase()).filter(Boolean),
    synonyms: (input.synonyms || []).map((s) => s.trim().toLowerCase()).filter(Boolean),
    approvedAnswer: input.approvedAnswer.trim(),
    relatedQuestionIds: (input.relatedQuestionIds || []).filter(Boolean),
    priority: typeof input.priority === 'number' ? input.priority : 80,
    confidenceThreshold:
      typeof input.confidenceThreshold === 'number' ? input.confidenceThreshold : 0.55,
    language: input.language || 'en',
    isActive: input.isActive !== false,
    createdBy: actorId,
    createdAt: now,
    updatedAt: now,
  };
  store.chatKnowledgeEntries.unshift(entry);
  appendAudit(actorId, 'create_kb_entry', 'chat_knowledge_entries', entry.id, {
    primaryQuestion: entry.primaryQuestion,
  });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return entry;
}

export function updateKnowledgeEntry(
  actorId: string,
  id: string,
  patch: Partial<
    Omit<ChatKnowledgeEntryRecord, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>
  >,
): ChatKnowledgeEntryRecord | null {
  const store = getStore();
  const entry = store.chatKnowledgeEntries.find((e) => e.id === id);
  if (!entry) return null;
  if (typeof patch.categoryId === 'string') entry.categoryId = patch.categoryId;
  if (typeof patch.primaryQuestion === 'string' && patch.primaryQuestion.trim()) {
    entry.primaryQuestion = patch.primaryQuestion.trim();
  }
  if (Array.isArray(patch.alternativeQuestions)) {
    entry.alternativeQuestions = patch.alternativeQuestions.map((s) => s.trim()).filter(Boolean);
  }
  if (Array.isArray(patch.keywords)) {
    entry.keywords = patch.keywords.map((s) => s.trim().toLowerCase()).filter(Boolean);
  }
  if (Array.isArray(patch.synonyms)) {
    entry.synonyms = patch.synonyms.map((s) => s.trim().toLowerCase()).filter(Boolean);
  }
  if (typeof patch.approvedAnswer === 'string' && patch.approvedAnswer.trim()) {
    entry.approvedAnswer = patch.approvedAnswer.trim();
  }
  if (Array.isArray(patch.relatedQuestionIds)) {
    entry.relatedQuestionIds = patch.relatedQuestionIds.filter(Boolean);
  }
  if (typeof patch.priority === 'number') entry.priority = patch.priority;
  if (typeof patch.confidenceThreshold === 'number') {
    entry.confidenceThreshold = patch.confidenceThreshold;
  }
  if (typeof patch.language === 'string') entry.language = patch.language;
  if (typeof patch.isActive === 'boolean') entry.isActive = patch.isActive;
  entry.updatedAt = new Date().toISOString();

  appendAudit(actorId, 'update_kb_entry', 'chat_knowledge_entries', entry.id, {
    primaryQuestion: entry.primaryQuestion,
  });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return entry;
}

export function deleteKnowledgeEntry(actorId: string, id: string): boolean {
  const store = getStore();
  const idx = store.chatKnowledgeEntries.findIndex((e) => e.id === id);
  if (idx === -1) return false;
  const [removed] = store.chatKnowledgeEntries.splice(idx, 1);
  appendAudit(actorId, 'delete_kb_entry', 'chat_knowledge_entries', id, {
    primaryQuestion: removed.primaryQuestion,
  });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return true;
}

export function listAllIntents(): ChatIntentRecord[] {
  return [...getStore().chatIntents].sort((a, b) => b.priority - a.priority);
}

export function createIntent(
  actorId: string,
  input: {
    intentName: string;
    description?: string;
    keywords: string[];
    synonyms?: string[];
    priority?: number;
    isActive?: boolean;
  },
): ChatIntentRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const record: ChatIntentRecord = {
    id: crypto.randomUUID(),
    intentName: input.intentName.trim().toLowerCase().replace(/\s+/g, '_'),
    description: (input.description || '').trim(),
    keywords: input.keywords.map((k) => k.trim().toLowerCase()).filter(Boolean),
    synonyms: (input.synonyms || []).map((s) => s.trim().toLowerCase()).filter(Boolean),
    priority: typeof input.priority === 'number' ? input.priority : 75,
    isActive: input.isActive !== false,
    createdAt: now,
    updatedAt: now,
  };
  store.chatIntents.push(record);
  appendAudit(actorId, 'create_intent', 'chat_intents', record.id, { intentName: record.intentName });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return record;
}

export function updateIntent(
  actorId: string,
  id: string,
  patch: Partial<Omit<ChatIntentRecord, 'id' | 'createdAt' | 'updatedAt'>>,
): ChatIntentRecord | null {
  const store = getStore();
  const record = store.chatIntents.find((i) => i.id === id);
  if (!record) return null;
  if (typeof patch.intentName === 'string' && patch.intentName.trim()) {
    record.intentName = patch.intentName.trim().toLowerCase().replace(/\s+/g, '_');
  }
  if (typeof patch.description === 'string') record.description = patch.description.trim();
  if (Array.isArray(patch.keywords)) {
    record.keywords = patch.keywords.map((k) => k.trim().toLowerCase()).filter(Boolean);
  }
  if (Array.isArray(patch.synonyms)) {
    record.synonyms = patch.synonyms.map((s) => s.trim().toLowerCase()).filter(Boolean);
  }
  if (typeof patch.priority === 'number') record.priority = patch.priority;
  if (typeof patch.isActive === 'boolean') record.isActive = patch.isActive;
  record.updatedAt = new Date().toISOString();
  appendAudit(actorId, 'update_intent', 'chat_intents', record.id, { intentName: record.intentName });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return record;
}

export function deleteIntent(actorId: string, id: string): boolean {
  const store = getStore();
  const idx = store.chatIntents.findIndex((i) => i.id === id);
  if (idx === -1) return false;
  const [removed] = store.chatIntents.splice(idx, 1);
  appendAudit(actorId, 'delete_intent', 'chat_intents', id, { intentName: removed.intentName });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return true;
}

export function updateChatSettings(
  actorId: string,
  patch: Partial<ChatSettingsConfig>,
): ChatSettingsConfig {
  const store = getStore();
  const current = buildSettingsFromStore();
  const merged: ChatSettingsConfig = {
    ...current,
    ...patch,
    suggestedQuestions: Array.isArray(patch.suggestedQuestions)
      ? patch.suggestedQuestions.map((s) => s.trim()).filter(Boolean)
      : current.suggestedQuestions,
    leadCollectionFields: Array.isArray(patch.leadCollectionFields)
      ? patch.leadCollectionFields.map((s) => s.trim()).filter(Boolean)
      : current.leadCollectionFields,
  };

  if (merged.mediumConfidenceThreshold >= merged.highConfidenceThreshold) {
    merged.mediumConfidenceThreshold = Math.max(0.2, merged.highConfidenceThreshold - 0.15);
  }

  const now = new Date().toISOString();
  let row = store.chatSettings.find((s) => s.settingKey === 'chat_config');
  if (!row) {
    row = {
      id: crypto.randomUUID(),
      settingKey: 'chat_config',
      settingValue: merged as unknown as Record<string, unknown>,
      updatedBy: actorId,
      updatedAt: now,
    };
    store.chatSettings.push(row);
  } else {
    row.settingValue = merged as unknown as Record<string, unknown>;
    row.updatedBy = actorId;
    row.updatedAt = now;
  }

  appendAudit(actorId, 'update_chat_settings', 'chat_settings', row.id, {
    isSupportOnline: merged.isSupportOnline,
    highConfidenceThreshold: merged.highConfidenceThreshold,
  });
  saveStore(store);
  invalidateChatKnowledgeCache();
  return merged;
}

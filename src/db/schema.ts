import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  uuid,
} from 'drizzle-orm/pg-core';
import type { ChatConversationContext } from '../server/chat/chatTypes.ts';

export const users = pgTable('users', {
  uid: text('uid').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  phone: text('phone').notNull().default(''),
  city: text('city').default(''),
  gotra: text('gotra').default(''),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider').notNull().default('email'),
  role: text('role').notNull().default('customer'),
  preferredLanguage: text('preferred_language').notNull().default('en'),
  status: text('status').notNull().default('active'),
  consentAccepted: boolean('consent_accepted').notNull().default(true),
  walletBalancePaise: integer('wallet_balance_paise').notNull().default(0),
  referralCode: text('referral_code').notNull(),
  referralPoints: integer('referral_points').default(0),
  referredBy: text('referred_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const astrologers = pgTable('astrologers', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  displayName: text('display_name').notNull(),
  bio: text('bio').notNull(),
  imageUrl: text('image_url').notNull(),
  specializations: jsonb('specializations').$type<string[]>().notNull(),
  languages: jsonb('languages').$type<string[]>().notNull(),
  consultationFormats: jsonb('consultation_formats').$type<string[]>().notNull(),
  chatPricePerMin: integer('chat_price_per_min').notNull(),
  callPricePerMin: integer('call_price_per_min').notNull(),
  videoPricePerMin: integer('video_price_per_min').notNull(),
  isOnline: boolean('is_online').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  completedConsultations: integer('completed_consultations').notNull().default(0),
  ratingAvg: doublePrecision('rating_avg'),
  ratingCount: integer('rating_count').notNull().default(0),
  commissionPercent: integer('commission_percent').notNull().default(70),
  scheduleNote: text('schedule_note').notNull().default(''),
  ownerUid: text('owner_uid'),
  verificationStatus: text('verification_status').notNull().default('verified'),
  verificationNotes: text('verification_notes'),
  credentials: text('credentials'),
  phone: text('phone'),
  city: text('city'),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  sku: text('sku').notNull(),
  description: text('description').notNull(),
  priceInr: integer('price_inr').notNull(),
  discountPriceInr: integer('discount_price_inr'),
  stock: integer('stock').notNull().default(0),
  imageUrl: text('image_url').notNull(),
  material: text('material').notNull(),
  origin: text('origin').notNull(),
  weight: text('weight').notNull(),
  dimensions: text('dimensions').notNull(),
  shippingInfo: text('shipping_info').notNull(),
  returnPolicy: text('return_policy').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const consultationPackages = pgTable('consultation_packages', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  durationMinutes: integer('duration_minutes').notNull(),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr'),
  deliveryMode: text('delivery_mode'),
  channels: jsonb('channels').$type<string[]>(),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>(),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const spiritualServices = pgTable('spiritual_services', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr'),
  duration: text('duration').notNull(),
  deliveryMode: text('delivery_mode'),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>(),
  ctaLabel: text('cta_label'),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const questionPackages = pgTable('question_packages', {
  code: text('code').primaryKey(),
  title: text('title').notNull(),
  sla: text('sla').notNull(),
  questionCount: integer('question_count'),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr'),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>(),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const hawanPackages = pgTable('hawan_packages', {
  id: text('id').primaryKey(),
  category: text('category').notNull(), // 'vedic_hawan' | 'baglamukhi_hawan'
  title: text('title').notNull(),
  duration: text('duration').notNull(),
  sanskritFocus: text('sanskrit_focus').notNull(),
  traditionalPurpose: text('traditional_purpose').notNull(),
  samidhaAndSamagri: jsonb('samidha_and_samagri').$type<string[]>().notNull(),
  onlinePriceInr: integer('online_price_inr').notNull(),
  offlinePriceInr: integer('offline_price_inr').notNull(),
  idealMuhurta: text('ideal_muhurta').notNull(),
  isFeatured: boolean('is_featured').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: text('created_at'),
  updatedAt: text('updated_at'),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull(),
  userId: text('user_id').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  items: jsonb('items')
    .$type<Array<{ productId: string; name: string; qty: number; unitPricePaise: number }>>()
    .notNull(),
  subtotalPaise: integer('subtotal_paise').notNull(),
  discountPaise: integer('discount_paise').notNull().default(0),
  taxPaise: integer('tax_paise').notNull().default(0),
  shippingPaise: integer('shipping_paise').notNull().default(0),
  totalPaise: integer('total_paise').notNull(),
  couponCode: text('coupon_code'),
  shippingAddress: text('shipping_address').notNull(),
  paymentMethod: text('payment_method').notNull(),
  paymentStatus: text('payment_status').notNull(),
  orderStatus: text('order_status').notNull(),
  courierName: text('courier_name'),
  trackingNumber: text('tracking_number'),
  deliveryNotes: text('delivery_notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const campaigns = pgTable('campaigns', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  badge: text('badge').notNull(),
  message: text('message').notNull(),
  discountPercent: integer('discount_percent').notNull().default(0),
  couponCode: text('coupon_code'),
  ctaLabel: text('cta_label').notNull(),
  ctaPath: text('cta_path').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: text('created_at').notNull(),
});

export const coupons = pgTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  discountType: text('discount_type').notNull(),
  discountValue: integer('discount_value').notNull(),
  minOrderInr: integer('min_order_inr').notNull().default(0),
  maxUses: integer('max_uses').notNull().default(1000),
  usedCount: integer('used_count').notNull().default(0),
  expiresAt: text('expires_at').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: text('created_at').notNull(),
});

export const referralEvents = pgTable('referral_events', {
  id: text('id').primaryKey(),
  referrerUid: text('referrer_uid').notNull(),
  referrerEmail: text('referrer_email').notNull(),
  refereeUid: text('referee_uid').notNull(),
  refereeEmail: text('referee_email').notNull(),
  referralCode: text('referral_code').notNull(),
  rewardInr: integer('reward_inr').notNull().default(0),
  status: text('status').notNull(),
  createdAt: text('created_at').notNull(),
});

export const consultationSessions = pgTable('consultation_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userEmail: text('user_email').notNull(),
  astrologerId: text('astrologer_id').notNull(),
  astrologerName: text('astrologer_name').notNull(),
  channel: text('channel').notNull(),
  status: text('status').notNull(),
  ratePerMinPaise: integer('rate_per_min_paise').notNull(),
  freeIntroSeconds: integer('free_intro_seconds').notNull(),
  billedSeconds: integer('billed_seconds').notNull().default(0),
  totalChargedPaise: integer('total_charged_paise').notNull().default(0),
  messages: jsonb('messages').$type<
    Array<{
      id: string;
      senderUid: string;
      senderRole: string;
      text: string;
      attachmentName?: string;
      createdAt: string;
    }>
  >(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const consultationBookings = pgTable('consultation_bookings', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  astrologerId: text('astrologer_id').notNull(),
  astrologerName: text('astrologer_name').notNull(),
  packageTitle: text('package_title').notNull(),
  channel: text('channel').notNull(),
  slotKey: text('slot_key').notNull(),
  scheduledDate: text('scheduled_date').notNull(),
  scheduledTime: text('scheduled_time').notNull(),
  durationMinutes: integer('duration_minutes').notNull(),
  amountPaise: integer('amount_paise').notNull(),
  status: text('status').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const paidQuestions = pgTable('paid_questions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  customerName: text('customer_name').notNull(),
  astrologerId: text('astrologer_id').notNull(),
  category: text('category').notNull(),
  packageCode: text('package_code').notNull(),
  questionText: text('question_text').notNull(),
  birthSummary: text('birth_summary'),
  amountPaise: integer('amount_paise').notNull(),
  status: text('status').notNull(),
  answerText: text('answer_text'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const hawanInquiries = pgTable('hawan_inquiries', {
  referenceId: text('reference_id').primaryKey(),
  category: text('category').notNull(),
  ritualId: text('ritual_id').notNull(),
  ritualTitle: text('ritual_title').notNull(),
  mode: text('mode').notNull(),
  yajamanaName: text('yajamana_name').notNull(),
  phone: text('phone').notNull(),
  gotra: text('gotra'),
  nakshatraOrRashi: text('nakshatra_or_rashi'),
  preferredDate: text('preferred_date').notNull(),
  cityOrLocation: text('city_or_location').notNull(),
  samagriByPandit: boolean('samagri_by_pandit').default(true),
  notes: text('notes'),
  status: text('status').notNull().default('new'),
  createdAt: text('created_at').notNull(),
});

export const walletLedger = pgTable('wallet_ledger', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  type: text('type').notNull(),
  amountPaise: integer('amount_paise').notNull(),
  balanceAfterPaise: integer('balance_after_paise').notNull(),
  referenceId: text('reference_id').notNull(),
  description: text('description').notNull(),
  createdAt: text('created_at').notNull(),
});

export const birthProfiles = pgTable('birth_profiles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  gender: text('gender').notNull().default('unspecified'),
  birthDate: text('birth_date').notNull(),
  birthTime: text('birth_time').notNull(),
  placeName: text('place_name').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  timezone: text('timezone').notNull(),
  ayanamsa: text('ayanamsa').notNull(),
  houseSystem: text('house_system').notNull(),
  nodeMode: text('node_mode').notNull(),
  lagnaSign: text('lagna_sign'),
  moonSign: text('moon_sign'),
  nakshatra: text('nakshatra'),
  createdAt: text('created_at').notNull(),
});

export const kundliReports = pgTable('kundli_reports', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  profileId: text('profile_id').notNull(),
  title: text('title').notNull(),
  lagnaSign: text('lagna_sign').notNull(),
  moonSign: text('moon_sign').notNull(),
  nakshatra: text('nakshatra').notNull(),
  ayanamsa: text('ayanamsa').notNull(),
  houseSystem: text('house_system').notNull(),
  nodeMode: text('node_mode').notNull(),
  summaryJson: text('summary_json').notNull(),
  createdAt: text('created_at').notNull(),
});

export const wishlists = pgTable('wishlists', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  productId: text('product_id').notNull(),
  createdAt: text('created_at').notNull(),
});

export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  authorName: text('author_name').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  isApproved: boolean('is_approved').notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const blogPosts = pgTable('blog_posts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  authorName: text('author_name').notNull(),
  seoTitle: text('seo_title'),
  metaDescription: text('meta_description'),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  published: boolean('published').notNull().default(true),
  publishedAt: text('published_at').notNull(),
});

export const appConfig = pgTable('app_config', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// ============================================================================
// ASTROLOGY CUSTOMER SUPPORT CHAT, KNOWLEDGE BASE & LEAD GENERATION TABLES
// ============================================================================

export const chatVisitors = pgTable(
  'chat_visitors',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    existingUserId: text('existing_user_id').references(() => users.uid, { onDelete: 'set null' }),
    visitorTokenHash: text('visitor_token_hash').notNull().unique(),
    consentStatus: text('consent_status').notNull().default('pending'),
    createdAt: text('created_at').notNull(),
    lastSeenAt: text('last_seen_at').notNull(),
  },
  (table) => [
    index('idx_chat_visitors_existing_user').on(table.existingUserId),
  ],
);

export const chatConversations = pgTable(
  'chat_conversations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    visitorId: uuid('visitor_id')
      .notNull()
      .references(() => chatVisitors.id, { onDelete: 'cascade' }),
    existingUserId: text('existing_user_id').references(() => users.uid, { onDelete: 'set null' }),
    status: text('status').notNull().default('active'),
    currentIntent: text('current_intent'),
    currentTopic: text('current_topic'),
    contextData: jsonb('context_data').$type<ChatConversationContext>().notNull(),
    leadId: uuid('lead_id'),
    assignedAgentId: text('assigned_agent_id').references(() => users.uid, { onDelete: 'set null' }),
    automationEnabled: boolean('automation_enabled').notNull().default(true),
    internalNotes: text('internal_notes').notNull().default(''),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    lastMessageAt: text('last_message_at').notNull(),
    closedAt: text('closed_at'),
  },
  (table) => [
    index('idx_chat_conversations_visitor_last').on(table.visitorId, table.lastMessageAt),
    index('idx_chat_conversations_status_updated').on(table.status, table.updatedAt),
    index('idx_chat_conversations_agent').on(table.assignedAgentId),
  ],
);

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => chatConversations.id, { onDelete: 'cascade' }),
    senderType: text('sender_type').notNull(),
    senderId: text('sender_id'),
    messageText: text('message_text').notNull(),
    messageType: text('message_type').notNull().default('text'),
    detectedIntent: text('detected_intent'),
    matchedKnowledgeId: uuid('matched_knowledge_id'),
    confidenceScore: doublePrecision('confidence_score'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('idx_chat_messages_conv_created').on(table.conversationId, table.createdAt),
  ],
);

export const chatKnowledgeCategories = pgTable(
  'chat_knowledge_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
);

export const chatKnowledgeEntries = pgTable(
  'chat_knowledge_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => chatKnowledgeCategories.id, { onDelete: 'cascade' }),
    primaryQuestion: text('primary_question').notNull(),
    alternativeQuestions: jsonb('alternative_questions').$type<string[]>().notNull(),
    keywords: jsonb('keywords').$type<string[]>().notNull(),
    synonyms: jsonb('synonyms').$type<string[]>().notNull(),
    approvedAnswer: text('approved_answer').notNull(),
    relatedQuestionIds: jsonb('related_question_ids').$type<string[]>().notNull(),
    priority: integer('priority').notNull().default(50),
    confidenceThreshold: doublePrecision('confidence_threshold').notNull().default(0.68),
    language: text('language').notNull().default('en'),
    isActive: boolean('is_active').notNull().default(true),
    createdBy: text('created_by'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_chat_kb_cat_active_prio').on(table.categoryId, table.isActive, table.priority),
  ],
);

export const chatIntents = pgTable('chat_intents', {
  id: uuid('id').primaryKey().defaultRandom(),
  intentName: text('intent_name').notNull().unique(),
  description: text('description').notNull().default(''),
  keywords: jsonb('keywords').$type<string[]>().notNull(),
  synonyms: jsonb('synonyms').$type<string[]>().notNull(),
  priority: integer('priority').notNull().default(50),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const chatLeads = pgTable(
  'chat_leads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    referenceNumber: text('reference_number').notNull().unique(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => chatConversations.id, { onDelete: 'cascade' }),
    existingUserId: text('existing_user_id').references(() => users.uid, { onDelete: 'set null' }),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    email: text('email'),
    country: text('country').notNull().default('India'),
    city: text('city'),
    serviceInterest: text('service_interest').notNull(),
    customerRequirements: text('customer_requirements').notNull().default(''),
    preferredContactMethod: text('preferred_contact_method').notNull().default('Online consultation'),
    preferredContactTime: text('preferred_contact_time'),
    leadSource: text('lead_source').notNull().default('support_chat'),
    leadStatus: text('lead_status').notNull().default('New'),
    assignedAgentId: text('assigned_agent_id').references(() => users.uid, { onDelete: 'set null' }),
    internalNotes: text('internal_notes').notNull().default(''),
    dedupeKey: text('dedupe_key').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_chat_leads_conv').on(table.conversationId),
    index('idx_chat_leads_status_created').on(table.leadStatus, table.createdAt),
    index('idx_chat_leads_dedupe').on(table.dedupeKey),
    index('idx_chat_leads_agent').on(table.assignedAgentId),
  ],
);

export const chatBirthDetails = pgTable('chat_birth_details', {
  id: uuid('id').primaryKey().defaultRandom(),
  leadId: uuid('lead_id')
    .notNull()
    .unique()
    .references(() => chatLeads.id, { onDelete: 'cascade' }),
  dateOfBirth: text('date_of_birth'),
  timeOfBirth: text('time_of_birth'),
  placeOfBirth: text('place_of_birth'),
  gender: text('gender'),
  timezone: text('timezone'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  consentRecordedAt: text('consent_recorded_at').notNull(),
  createdAt: text('created_at').notNull(),
});

export const chatConsultationRequests = pgTable(
  'chat_consultation_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    leadId: uuid('lead_id')
      .notNull()
      .references(() => chatLeads.id, { onDelete: 'cascade' }),
    existingAstrologerId: text('existing_astrologer_id').references(() => astrologers.id, { onDelete: 'set null' }),
    serviceType: text('service_type').notNull(),
    consultationMethod: text('consultation_method').notNull(),
    preferredDate: text('preferred_date'),
    preferredTime: text('preferred_time'),
    requestStatus: text('request_status').notNull().default('pending_review'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_chat_consult_req_lead').on(table.leadId),
  ],
);

export const chatUnansweredQuestions = pgTable(
  'chat_unanswered_questions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => chatConversations.id, { onDelete: 'cascade' }),
    messageId: uuid('message_id')
      .notNull()
      .references(() => chatMessages.id, { onDelete: 'cascade' }),
    questionText: text('question_text').notNull(),
    contextData: jsonb('context_data').$type<Record<string, unknown>>().notNull(),
    reviewStatus: text('review_status').notNull().default('pending'),
    approvedKnowledgeId: uuid('approved_knowledge_id').references(() => chatKnowledgeEntries.id, {
      onDelete: 'set null',
    }),
    reviewedBy: text('reviewed_by'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_chat_unanswered_status_created').on(table.reviewStatus, table.createdAt),
  ],
);

export const chatNotifications = pgTable(
  'chat_notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => chatConversations.id, { onDelete: 'cascade' }),
    leadId: uuid('lead_id').references(() => chatLeads.id, { onDelete: 'set null' }),
    notificationType: text('notification_type').notNull(),
    recipientId: text('recipient_id'),
    deliveryStatus: text('delivery_status').notNull().default('delivered'),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    createdAt: text('created_at').notNull(),
    deliveredAt: text('delivered_at'),
  },
  (table) => [
    index('idx_chat_notifications_status_created').on(table.deliveryStatus, table.createdAt),
  ],
);

export const chatSettings = pgTable('chat_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  settingKey: text('setting_key').notNull().unique(),
  settingValue: jsonb('setting_value').$type<Record<string, unknown>>().notNull(),
  updatedBy: text('updated_by'),
  updatedAt: text('updated_at').notNull(),
});

export const chatAuditLogs = pgTable(
  'chat_audit_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    actorId: text('actor_id').notNull(),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('idx_chat_audit_entity_created').on(table.entityType, table.entityId, table.createdAt),
  ],
);

// ============================================================================
// PROGRAMMATIC SEO (PSEO) OVERRIDES & REDIRECT MANAGEMENT TABLES
// ============================================================================

export const seoOverrides = pgTable(
  'seo_overrides',
  {
    id: text('id').primaryKey(),
    path: text('path').notNull().unique(),
    seoTitle: text('seo_title'),
    metaDescription: text('meta_description'),
    canonicalUrl: text('canonical_url'),
    robots: text('robots').notNull().default('index, follow'),
    h1Override: text('h1_override'),
    introOverride: text('intro_override'),
    ogImage: text('og_image'),
    status: text('status').notNull().default('published'), // 'published' | 'draft' | 'scheduled'
    publishAt: text('publish_at'),
    updatedBy: text('updated_by'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_seo_overrides_status').on(table.status),
  ],
);

export const seoRedirects = pgTable(
  'seo_redirects',
  {
    id: text('id').primaryKey(),
    fromPath: text('from_path').notNull().unique(),
    toPath: text('to_path').notNull(),
    statusCode: integer('status_code').notNull().default(301),
    isActive: boolean('is_active').notNull().default(true),
    hits: integer('hits').notNull().default(0),
    note: text('note'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_seo_redirects_active').on(table.isActive),
  ],
);



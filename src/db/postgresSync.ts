import { sql } from 'drizzle-orm';
import { closePgPool, getPgDb, getPgPool, isPostgresConfigured } from './index.ts';
import * as schema from './schema.ts';
import type { StoreDatabase } from '../server/store.ts';

export const POSTGRES_SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS "users" (
    "uid" text PRIMARY KEY NOT NULL,
    "email" text NOT NULL UNIQUE,
    "display_name" text NOT NULL,
    "phone" text NOT NULL DEFAULT '',
    "city" text DEFAULT '',
    "gotra" text DEFAULT '',
    "password_hash" text,
    "auth_provider" text NOT NULL DEFAULT 'email',
    "role" text NOT NULL DEFAULT 'customer',
    "preferred_language" text NOT NULL DEFAULT 'en',
    "status" text NOT NULL DEFAULT 'active',
    "consent_accepted" boolean NOT NULL DEFAULT true,
    "wallet_balance_paise" integer NOT NULL DEFAULT 0,
    "referral_code" text NOT NULL,
    "referral_points" integer DEFAULT 0,
    "referred_by" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "astrologers" (
    "id" text PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "display_name" text NOT NULL,
    "bio" text NOT NULL,
    "image_url" text NOT NULL,
    "specializations" jsonb NOT NULL,
    "languages" jsonb NOT NULL,
    "consultation_formats" jsonb NOT NULL,
    "chat_price_per_min" integer NOT NULL,
    "call_price_per_min" integer NOT NULL,
    "video_price_per_min" integer NOT NULL,
    "is_online" boolean NOT NULL DEFAULT true,
    "is_featured" boolean NOT NULL DEFAULT false,
    "is_active" boolean NOT NULL DEFAULT true,
    "completed_consultations" integer NOT NULL DEFAULT 0,
    "rating_avg" double precision,
    "rating_count" integer NOT NULL DEFAULT 0,
    "commission_percent" integer NOT NULL DEFAULT 70,
    "schedule_note" text NOT NULL DEFAULT '',
    "owner_uid" text,
    "verification_status" text NOT NULL DEFAULT 'verified',
    "verification_notes" text,
    "credentials" text,
    "phone" text,
    "city" text
  );`,
  `CREATE TABLE IF NOT EXISTS "products" (
    "id" text PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "name" text NOT NULL,
    "category" text NOT NULL,
    "sku" text NOT NULL,
    "description" text NOT NULL,
    "price_inr" integer NOT NULL,
    "discount_price_inr" integer,
    "stock" integer NOT NULL DEFAULT 0,
    "image_url" text NOT NULL,
    "material" text NOT NULL,
    "origin" text NOT NULL,
    "weight" text NOT NULL,
    "dimensions" text NOT NULL,
    "shipping_info" text NOT NULL,
    "return_policy" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true
  );`,
  `CREATE TABLE IF NOT EXISTS "consultation_packages" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "subtitle" text,
    "duration_minutes" integer NOT NULL,
    "price_inr" integer NOT NULL,
    "original_price_inr" integer,
    "delivery_mode" text,
    "channels" jsonb,
    "description" text NOT NULL,
    "highlights" jsonb,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );`,
  `CREATE TABLE IF NOT EXISTS "spiritual_services" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "category" text NOT NULL,
    "price_inr" integer NOT NULL,
    "original_price_inr" integer,
    "duration" text NOT NULL,
    "delivery_mode" text,
    "description" text NOT NULL,
    "highlights" jsonb,
    "cta_label" text,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );`,
  `CREATE TABLE IF NOT EXISTS "question_packages" (
    "code" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "sla" text NOT NULL,
    "question_count" integer,
    "price_inr" integer NOT NULL,
    "original_price_inr" integer,
    "description" text NOT NULL,
    "highlights" jsonb,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );`,
  `CREATE TABLE IF NOT EXISTS "hawan_packages" (
    "id" text PRIMARY KEY NOT NULL,
    "category" text NOT NULL,
    "title" text NOT NULL,
    "duration" text NOT NULL,
    "sanskrit_focus" text NOT NULL,
    "traditional_purpose" text NOT NULL,
    "samidha_and_samagri" jsonb NOT NULL,
    "online_price_inr" integer NOT NULL,
    "offline_price_inr" integer NOT NULL,
    "ideal_muhurta" text NOT NULL,
    "is_featured" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" text,
    "updated_at" text
  );`,
  `CREATE TABLE IF NOT EXISTS "orders" (
    "id" text PRIMARY KEY NOT NULL,
    "order_number" text NOT NULL,
    "user_id" text NOT NULL,
    "customer_name" text NOT NULL,
    "customer_email" text NOT NULL,
    "customer_phone" text NOT NULL,
    "items" jsonb NOT NULL,
    "subtotal_paise" integer NOT NULL,
    "discount_paise" integer NOT NULL DEFAULT 0,
    "tax_paise" integer NOT NULL DEFAULT 0,
    "shipping_paise" integer NOT NULL DEFAULT 0,
    "total_paise" integer NOT NULL,
    "coupon_code" text,
    "shipping_address" text NOT NULL,
    "payment_method" text NOT NULL,
    "payment_status" text NOT NULL,
    "order_status" text NOT NULL,
    "courier_name" text,
    "tracking_number" text,
    "delivery_notes" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "campaigns" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "badge" text NOT NULL,
    "message" text NOT NULL,
    "discount_percent" integer NOT NULL DEFAULT 0,
    "coupon_code" text,
    "cta_label" text NOT NULL,
    "cta_path" text NOT NULL,
    "start_date" text NOT NULL,
    "end_date" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "coupons" (
    "id" text PRIMARY KEY NOT NULL,
    "code" text NOT NULL UNIQUE,
    "description" text NOT NULL,
    "discount_type" text NOT NULL,
    "discount_value" integer NOT NULL,
    "min_order_inr" integer NOT NULL DEFAULT 0,
    "max_uses" integer NOT NULL DEFAULT 1000,
    "used_count" integer NOT NULL DEFAULT 0,
    "expires_at" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "referral_events" (
    "id" text PRIMARY KEY NOT NULL,
    "referrer_uid" text NOT NULL,
    "referrer_email" text NOT NULL,
    "referee_uid" text NOT NULL,
    "referee_email" text NOT NULL,
    "referral_code" text NOT NULL,
    "reward_inr" integer NOT NULL DEFAULT 0,
    "status" text NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "consultation_sessions" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "user_name" text NOT NULL,
    "user_email" text NOT NULL,
    "astrologer_id" text NOT NULL,
    "astrologer_name" text NOT NULL,
    "channel" text NOT NULL,
    "status" text NOT NULL,
    "rate_per_min_paise" integer NOT NULL,
    "free_intro_seconds" integer NOT NULL,
    "billed_seconds" integer NOT NULL DEFAULT 0,
    "total_charged_paise" integer NOT NULL DEFAULT 0,
    "messages" jsonb,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "consultation_bookings" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "customer_name" text NOT NULL,
    "customer_email" text NOT NULL,
    "astrologer_id" text NOT NULL,
    "astrologer_name" text NOT NULL,
    "package_title" text NOT NULL,
    "channel" text NOT NULL,
    "slot_key" text NOT NULL,
    "scheduled_date" text NOT NULL,
    "scheduled_time" text NOT NULL,
    "duration_minutes" integer NOT NULL,
    "amount_paise" integer NOT NULL,
    "status" text NOT NULL,
    "notes" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "paid_questions" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "customer_name" text NOT NULL,
    "astrologer_id" text NOT NULL,
    "category" text NOT NULL,
    "package_code" text NOT NULL,
    "question_text" text NOT NULL,
    "birth_summary" text,
    "amount_paise" integer NOT NULL,
    "status" text NOT NULL,
    "answer_text" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "hawan_inquiries" (
    "reference_id" text PRIMARY KEY NOT NULL,
    "category" text NOT NULL,
    "ritual_id" text NOT NULL,
    "ritual_title" text NOT NULL,
    "mode" text NOT NULL,
    "yajamana_name" text NOT NULL,
    "phone" text NOT NULL,
    "gotra" text,
    "nakshatra_or_rashi" text,
    "preferred_date" text NOT NULL,
    "city_or_location" text NOT NULL,
    "samagri_by_pandit" boolean DEFAULT true,
    "notes" text,
    "status" text NOT NULL DEFAULT 'new',
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "wallet_ledger" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "type" text NOT NULL,
    "amount_paise" integer NOT NULL,
    "balance_after_paise" integer NOT NULL,
    "reference_id" text NOT NULL,
    "description" text NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "birth_profiles" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "name" text NOT NULL,
    "gender" text NOT NULL DEFAULT 'unspecified',
    "birth_date" text NOT NULL,
    "birth_time" text NOT NULL,
    "place_name" text NOT NULL,
    "latitude" double precision NOT NULL,
    "longitude" double precision NOT NULL,
    "timezone" text NOT NULL,
    "ayanamsa" text NOT NULL,
    "house_system" text NOT NULL,
    "node_mode" text NOT NULL,
    "lagna_sign" text,
    "moon_sign" text,
    "nakshatra" text,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "kundli_reports" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "profile_id" text NOT NULL,
    "title" text NOT NULL,
    "lagna_sign" text NOT NULL,
    "moon_sign" text NOT NULL,
    "nakshatra" text NOT NULL,
    "ayanamsa" text NOT NULL,
    "house_system" text NOT NULL,
    "node_mode" text NOT NULL,
    "summary_json" text NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "wishlists" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "product_id" text NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "reviews" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "author_name" text NOT NULL,
    "target_type" text NOT NULL,
    "target_id" text NOT NULL,
    "rating" integer NOT NULL,
    "comment" text NOT NULL,
    "is_approved" boolean NOT NULL DEFAULT false,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "blog_posts" (
    "id" text PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "title" text NOT NULL,
    "category" text NOT NULL,
    "author_name" text NOT NULL,
    "seo_title" text,
    "meta_description" text,
    "excerpt" text NOT NULL,
    "content" text NOT NULL,
    "published" boolean NOT NULL DEFAULT true,
    "published_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "app_config" (
    "key" text PRIMARY KEY NOT NULL,
    "value" jsonb NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "seo_overrides" (
    "id" text PRIMARY KEY NOT NULL,
    "path" text NOT NULL UNIQUE,
    "seo_title" text,
    "meta_description" text,
    "canonical_url" text,
    "robots" text NOT NULL DEFAULT 'index, follow',
    "h1_override" text,
    "intro_override" text,
    "og_image" text,
    "status" text NOT NULL DEFAULT 'published',
    "publish_at" text,
    "updated_by" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "seo_redirects" (
    "id" text PRIMARY KEY NOT NULL,
    "from_path" text NOT NULL UNIQUE,
    "to_path" text NOT NULL,
    "status_code" integer NOT NULL DEFAULT 301,
    "is_active" boolean NOT NULL DEFAULT true,
    "hits" integer NOT NULL DEFAULT 0,
    "note" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_visitors" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "existing_user_id" text REFERENCES "users"("uid") ON DELETE SET NULL,
    "visitor_token_hash" text NOT NULL UNIQUE,
    "consent_status" text NOT NULL DEFAULT 'pending',
    "created_at" text NOT NULL,
    "last_seen_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_conversations" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "visitor_id" uuid NOT NULL REFERENCES "chat_visitors"("id") ON DELETE CASCADE,
    "existing_user_id" text REFERENCES "users"("uid") ON DELETE SET NULL,
    "status" text NOT NULL DEFAULT 'active',
    "current_intent" text,
    "current_topic" text,
    "context_data" jsonb NOT NULL,
    "lead_id" uuid,
    "assigned_agent_id" text REFERENCES "users"("uid") ON DELETE SET NULL,
    "automation_enabled" boolean NOT NULL DEFAULT true,
    "internal_notes" text NOT NULL DEFAULT '',
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL,
    "last_message_at" text NOT NULL,
    "closed_at" text
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_messages" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "conversation_id" uuid NOT NULL REFERENCES "chat_conversations"("id") ON DELETE CASCADE,
    "sender_type" text NOT NULL,
    "sender_id" text,
    "message_text" text NOT NULL,
    "message_type" text NOT NULL DEFAULT 'text',
    "detected_intent" text,
    "matched_knowledge_id" uuid,
    "confidence_score" double precision,
    "metadata" jsonb NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_knowledge_categories" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "slug" text NOT NULL UNIQUE,
    "description" text NOT NULL DEFAULT '',
    "sort_order" integer NOT NULL DEFAULT 0,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_knowledge_entries" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "category_id" uuid NOT NULL REFERENCES "chat_knowledge_categories"("id") ON DELETE CASCADE,
    "primary_question" text NOT NULL,
    "alternative_questions" jsonb NOT NULL,
    "keywords" jsonb NOT NULL,
    "synonyms" jsonb NOT NULL,
    "approved_answer" text NOT NULL,
    "related_question_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
    "priority" integer NOT NULL DEFAULT 50,
    "confidence_threshold" double precision NOT NULL DEFAULT 0.68,
    "language" text NOT NULL DEFAULT 'en',
    "is_active" boolean NOT NULL DEFAULT true,
    "created_by" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_intents" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "intent_name" text NOT NULL UNIQUE,
    "description" text NOT NULL DEFAULT '',
    "keywords" jsonb NOT NULL,
    "synonyms" jsonb NOT NULL,
    "priority" integer NOT NULL DEFAULT 50,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_leads" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "reference_number" text NOT NULL UNIQUE,
    "conversation_id" uuid NOT NULL REFERENCES "chat_conversations"("id") ON DELETE CASCADE,
    "existing_user_id" text REFERENCES "users"("uid") ON DELETE SET NULL,
    "full_name" text NOT NULL,
    "phone" text NOT NULL,
    "email" text,
    "country" text NOT NULL DEFAULT 'India',
    "city" text,
    "service_interest" text NOT NULL,
    "customer_requirements" text NOT NULL DEFAULT '',
    "preferred_contact_method" text NOT NULL DEFAULT 'Online consultation',
    "preferred_contact_time" text,
    "lead_source" text NOT NULL DEFAULT 'support_chat',
    "lead_status" text NOT NULL DEFAULT 'New',
    "assigned_agent_id" text REFERENCES "users"("uid") ON DELETE SET NULL,
    "internal_notes" text NOT NULL DEFAULT '',
    "dedupe_key" text NOT NULL,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_birth_details" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "lead_id" uuid NOT NULL UNIQUE REFERENCES "chat_leads"("id") ON DELETE CASCADE,
    "date_of_birth" text,
    "time_of_birth" text,
    "place_of_birth" text,
    "gender" text,
    "timezone" text,
    "latitude" double precision,
    "longitude" double precision,
    "consent_recorded_at" text NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_consultation_requests" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "lead_id" uuid NOT NULL REFERENCES "chat_leads"("id") ON DELETE CASCADE,
    "existing_astrologer_id" text REFERENCES "astrologers"("id") ON DELETE SET NULL,
    "service_type" text NOT NULL,
    "consultation_method" text NOT NULL,
    "preferred_date" text,
    "preferred_time" text,
    "request_status" text NOT NULL DEFAULT 'pending_review',
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_unanswered_questions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "conversation_id" uuid NOT NULL REFERENCES "chat_conversations"("id") ON DELETE CASCADE,
    "message_id" uuid NOT NULL REFERENCES "chat_messages"("id") ON DELETE CASCADE,
    "question_text" text NOT NULL,
    "context_data" jsonb NOT NULL,
    "review_status" text NOT NULL DEFAULT 'pending',
    "approved_knowledge_id" uuid REFERENCES "chat_knowledge_entries"("id") ON DELETE SET NULL,
    "reviewed_by" text,
    "created_at" text NOT NULL,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_notifications" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "conversation_id" uuid NOT NULL REFERENCES "chat_conversations"("id") ON DELETE CASCADE,
    "lead_id" uuid REFERENCES "chat_leads"("id") ON DELETE SET NULL,
    "notification_type" text NOT NULL,
    "recipient_id" text,
    "delivery_status" text NOT NULL DEFAULT 'delivered',
    "payload" jsonb NOT NULL,
    "created_at" text NOT NULL,
    "delivered_at" text
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_settings" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "setting_key" text NOT NULL UNIQUE,
    "setting_value" jsonb NOT NULL,
    "updated_by" text,
    "updated_at" text NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "chat_audit_logs" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "actor_id" text NOT NULL,
    "action" text NOT NULL,
    "entity_type" text NOT NULL,
    "entity_id" text NOT NULL,
    "metadata" jsonb NOT NULL,
    "created_at" text NOT NULL
  );`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_visitors_existing_user" ON "chat_visitors" ("existing_user_id");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_conversations_visitor_last" ON "chat_conversations" ("visitor_id", "last_message_at");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_conversations_status_updated" ON "chat_conversations" ("status", "updated_at");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_conversations_agent" ON "chat_conversations" ("assigned_agent_id");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_messages_conv_created" ON "chat_messages" ("conversation_id", "created_at");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_kb_cat_active_prio" ON "chat_knowledge_entries" ("category_id", "is_active", "priority");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_leads_conv" ON "chat_leads" ("conversation_id");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_leads_status_created" ON "chat_leads" ("lead_status", "created_at");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_leads_dedupe" ON "chat_leads" ("dedupe_key");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_leads_agent" ON "chat_leads" ("assigned_agent_id");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_consult_req_lead" ON "chat_consultation_requests" ("lead_id");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_unanswered_status_created" ON "chat_unanswered_questions" ("review_status", "created_at");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_notifications_status_created" ON "chat_notifications" ("delivery_status", "created_at");`,
  `CREATE INDEX IF NOT EXISTS "idx_chat_audit_entity_created" ON "chat_audit_logs" ("entity_type", "entity_id", "created_at");`,
];

export async function ensurePostgresSchema(): Promise<void> {
  const pool = getPgPool();
  for (const stmt of POSTGRES_SCHEMA_STATEMENTS) {
    await pool.query(stmt);
  }
}

export async function syncStoreToPostgres(store: StoreDatabase): Promise<void> {
  if (!isPostgresConfigured()) return;
  const db = getPgDb();
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    // Prune and sync catalog/mutable tables cleanly so deletions propagate to PostgreSQL
    await tx.delete(schema.users);
    if (store.users.length > 0) {
      await tx.insert(schema.users).values(
        store.users.map((u) => ({
          uid: u.uid,
          email: u.email.toLowerCase(),
          displayName: u.displayName,
          phone: u.phone || '',
          city: u.city || '',
          gotra: u.gotra || '',
          passwordHash: u.passwordHash ?? null,
          authProvider: u.authProvider || 'email',
          role: u.role || 'customer',
          preferredLanguage: u.preferredLanguage || 'en',
          status: u.status || 'active',
          consentAccepted: Boolean(u.consentAccepted),
          walletBalancePaise: u.walletBalancePaise ?? 0,
          referralCode: u.referralCode,
          referralPoints: u.referralPoints ?? 0,
          referredBy: u.referredBy ?? null,
          createdAt: u.createdAt,
          updatedAt: u.updatedAt,
        })),
      );
    }

    await tx.delete(schema.astrologers);
    if (store.astrologers.length > 0) {
      await tx.insert(schema.astrologers).values(
        store.astrologers.map((a) => ({
          id: a.id,
          slug: a.slug,
          displayName: a.displayName,
          bio: a.bio,
          imageUrl: a.imageUrl,
          specializations: a.specializations,
          languages: a.languages,
          consultationFormats: a.consultationFormats,
          chatPricePerMin: a.chatPricePerMin,
          callPricePerMin: a.callPricePerMin,
          videoPricePerMin: a.videoPricePerMin,
          isOnline: Boolean(a.isOnline),
          isFeatured: Boolean(a.isFeatured),
          isActive: Boolean(a.isActive),
          completedConsultations: a.completedConsultations ?? 0,
          ratingAvg: a.ratingAvg ?? null,
          ratingCount: a.ratingCount ?? 0,
          commissionPercent: a.commissionPercent ?? 70,
          scheduleNote: a.scheduleNote || '',
          ownerUid: a.ownerUid ?? null,
          verificationStatus: a.verificationStatus || 'verified',
          verificationNotes: a.verificationNotes ?? null,
          credentials: a.credentials ?? null,
          phone: a.phone ?? null,
          city: a.city ?? null,
        })),
      );
    }

    await tx.delete(schema.products);
    if (store.products.length > 0) {
      await tx.insert(schema.products).values(
        store.products.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          category: p.category,
          sku: p.sku,
          description: p.description,
          priceInr: p.priceInr,
          discountPriceInr: p.discountPriceInr ?? null,
          stock: p.stock,
          imageUrl: p.imageUrl,
          material: p.material,
          origin: p.origin,
          weight: p.weight,
          dimensions: p.dimensions,
          shippingInfo: p.shippingInfo,
          returnPolicy: p.returnPolicy,
          isActive: Boolean(p.isActive),
        })),
      );
    }

    await tx.delete(schema.consultationPackages);
    if (store.consultationPackages.length > 0) {
      await tx.insert(schema.consultationPackages).values(
        store.consultationPackages.map((c) => ({
          id: c.id,
          title: c.title,
          subtitle: c.subtitle ?? null,
          durationMinutes: c.durationMinutes,
          priceInr: c.priceInr,
          originalPriceInr: c.originalPriceInr ?? null,
          deliveryMode: c.deliveryMode ?? null,
          channels: c.channels ?? null,
          description: c.description,
          highlights: c.highlights ?? null,
          isFeatured: c.isFeatured ?? false,
          isActive: c.isActive ?? true,
          createdAt: c.createdAt ?? now,
          updatedAt: c.updatedAt ?? now,
        })),
      );
    }

    await tx.delete(schema.spiritualServices);
    if (store.spiritualServices.length > 0) {
      await tx.insert(schema.spiritualServices).values(
        store.spiritualServices.map((s) => ({
          id: s.id,
          title: s.title,
          category: s.category,
          priceInr: s.priceInr,
          originalPriceInr: s.originalPriceInr ?? null,
          duration: s.duration,
          deliveryMode: s.deliveryMode ?? null,
          description: s.description,
          highlights: s.highlights ?? null,
          ctaLabel: s.ctaLabel ?? null,
          isFeatured: s.isFeatured ?? false,
          isActive: s.isActive ?? true,
          createdAt: s.createdAt ?? now,
          updatedAt: s.updatedAt ?? now,
        })),
      );
    }

    await tx.delete(schema.questionPackages);
    if (store.questionPackages.length > 0) {
      await tx.insert(schema.questionPackages).values(
        store.questionPackages.map((q) => ({
          code: q.code,
          title: q.title,
          sla: q.sla,
          questionCount: q.questionCount ?? 1,
          priceInr: q.priceInr,
          originalPriceInr: q.originalPriceInr ?? null,
          description: q.description,
          highlights: q.highlights ?? null,
          isFeatured: q.isFeatured ?? false,
          isActive: q.isActive ?? true,
          createdAt: q.createdAt ?? now,
          updatedAt: q.updatedAt ?? now,
        })),
      );
    }

    await tx.delete(schema.hawanPackages);
    const allHawans = [
      ...store.vedicHawanPackages.map((h) => ({ ...h, category: 'vedic_hawan' })),
      ...store.baglamukhiHawanPackages.map((h) => ({ ...h, category: 'baglamukhi_hawan' })),
    ];
    if (allHawans.length > 0) {
      await tx.insert(schema.hawanPackages).values(
        allHawans.map((h) => ({
          id: h.id,
          category: h.category,
          title: h.title,
          duration: h.duration,
          sanskritFocus: h.sanskritFocus,
          traditionalPurpose: h.traditionalPurpose,
          samidhaAndSamagri: h.samidhaAndSamagri,
          onlinePriceInr: h.onlinePriceInr,
          offlinePriceInr: h.offlinePriceInr,
          idealMuhurta: h.idealMuhurta,
          isFeatured: h.isFeatured ?? false,
          isActive: h.isActive ?? true,
          createdAt: h.createdAt ?? now,
          updatedAt: h.updatedAt ?? now,
        })),
      );
    }

    await tx.delete(schema.orders);
    if (store.orders.length > 0) {
      await tx.insert(schema.orders).values(
        store.orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          userId: o.userId,
          customerName: o.customerName,
          customerEmail: o.customerEmail,
          customerPhone: o.customerPhone,
          items: o.items,
          subtotalPaise: o.subtotalPaise,
          discountPaise: o.discountPaise,
          taxPaise: o.taxPaise,
          shippingPaise: o.shippingPaise,
          totalPaise: o.totalPaise,
          couponCode: o.couponCode ?? null,
          shippingAddress: o.shippingAddress,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          orderStatus: o.orderStatus,
          courierName: o.courierName ?? null,
          trackingNumber: o.trackingNumber ?? null,
          deliveryNotes: o.deliveryNotes ?? null,
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
        })),
      );
    }

    await tx.delete(schema.campaigns);
    if (store.campaigns.length > 0) {
      await tx.insert(schema.campaigns).values(
        store.campaigns.map((c) => ({
          id: c.id,
          title: c.title,
          badge: c.badge,
          message: c.message,
          discountPercent: c.discountPercent,
          couponCode: c.couponCode ?? null,
          ctaLabel: c.ctaLabel,
          ctaPath: c.ctaPath,
          startDate: c.startDate,
          endDate: c.endDate,
          isActive: Boolean(c.isActive),
          createdAt: c.createdAt,
        })),
      );
    }

    await tx.delete(schema.coupons);
    if (store.coupons.length > 0) {
      await tx.insert(schema.coupons).values(
        store.coupons.map((c) => ({
          id: c.id,
          code: c.code,
          description: c.description,
          discountType: c.discountType,
          discountValue: c.discountValue,
          minOrderInr: c.minOrderInr,
          maxUses: c.maxUses,
          usedCount: c.usedCount,
          expiresAt: c.expiresAt,
          isActive: Boolean(c.isActive),
          createdAt: c.createdAt,
        })),
      );
    }

    await tx.delete(schema.referralEvents);
    if (store.referralEvents.length > 0) {
      await tx.insert(schema.referralEvents).values(store.referralEvents);
    }

    await tx.delete(schema.consultationSessions);
    if (store.sessions.length > 0) {
      await tx.insert(schema.consultationSessions).values(
        store.sessions.map((s) => ({
          id: s.id,
          userId: s.userId,
          userName: s.userName,
          userEmail: s.userEmail,
          astrologerId: s.astrologerId,
          astrologerName: s.astrologerName,
          channel: s.channel,
          status: s.status,
          ratePerMinPaise: s.ratePerMinPaise,
          freeIntroSeconds: s.freeIntroSeconds,
          billedSeconds: s.billedSeconds,
          totalChargedPaise: s.totalChargedPaise,
          messages: s.messages ?? [],
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
        })),
      );
    }

    await tx.delete(schema.consultationBookings);
    if (store.bookings.length > 0) {
      await tx.insert(schema.consultationBookings).values(
        store.bookings.map((b) => ({
          id: b.id,
          userId: b.userId,
          customerName: b.customerName,
          customerEmail: b.customerEmail,
          astrologerId: b.astrologerId,
          astrologerName: b.astrologerName,
          packageTitle: b.packageTitle,
          channel: b.channel,
          slotKey: b.slotKey,
          scheduledDate: b.scheduledDate,
          scheduledTime: b.scheduledTime,
          durationMinutes: b.durationMinutes,
          amountPaise: b.amountPaise,
          status: b.status,
          notes: b.notes ?? null,
          createdAt: b.createdAt,
          updatedAt: b.updatedAt,
        })),
      );
    }

    await tx.delete(schema.paidQuestions);
    if (store.paidQuestions.length > 0) {
      await tx.insert(schema.paidQuestions).values(
        store.paidQuestions.map((q) => ({
          id: q.id,
          userId: q.userId,
          customerName: q.customerName,
          astrologerId: q.astrologerId,
          category: q.category,
          packageCode: q.packageCode,
          questionText: q.questionText,
          birthSummary: q.birthSummary ?? null,
          amountPaise: q.amountPaise,
          status: q.status,
          answerText: q.answerText ?? null,
          createdAt: q.createdAt,
          updatedAt: q.updatedAt,
        })),
      );
    }

    await tx.delete(schema.hawanInquiries);
    if (store.hawanInquiries.length > 0) {
      await tx.insert(schema.hawanInquiries).values(
        store.hawanInquiries.map((h) => ({
          referenceId: h.referenceId,
          category: h.category,
          ritualId: h.ritualId,
          ritualTitle: h.ritualTitle,
          mode: h.mode,
          yajamanaName: h.yajamanaName,
          phone: h.phone,
          gotra: h.gotra ?? null,
          nakshatraOrRashi: h.nakshatraOrRashi ?? null,
          preferredDate: h.preferredDate,
          cityOrLocation: h.cityOrLocation,
          samagriByPandit: h.samagriByPandit ?? true,
          notes: h.notes ?? null,
          status: h.status,
          createdAt: h.createdAt,
        })),
      );
    }

    await tx.delete(schema.walletLedger);
    if (store.walletLedger.length > 0) {
      await tx.insert(schema.walletLedger).values(store.walletLedger);
    }

    await tx.delete(schema.birthProfiles);
    if (store.birthProfiles.length > 0) {
      await tx.insert(schema.birthProfiles).values(
        store.birthProfiles.map((bp) => ({
          id: bp.id,
          userId: bp.userId,
          name: bp.name,
          gender: bp.gender,
          birthDate: bp.birthDate,
          birthTime: bp.birthTime,
          placeName: bp.placeName,
          latitude: bp.latitude,
          longitude: bp.longitude,
          timezone: bp.timezone,
          ayanamsa: bp.ayanamsa,
          houseSystem: bp.houseSystem,
          nodeMode: bp.nodeMode,
          lagnaSign: bp.lagnaSign ?? null,
          moonSign: bp.moonSign ?? null,
          nakshatra: bp.nakshatra ?? null,
          createdAt: bp.createdAt,
        })),
      );
    }

    await tx.delete(schema.kundliReports);
    if (store.kundliReports.length > 0) {
      await tx.insert(schema.kundliReports).values(store.kundliReports);
    }

    await tx.delete(schema.wishlists);
    if (store.wishlists.length > 0) {
      await tx.insert(schema.wishlists).values(store.wishlists);
    }

    await tx.delete(schema.reviews);
    if (store.reviews.length > 0) {
      await tx.insert(schema.reviews).values(store.reviews);
    }

    await tx.delete(schema.blogPosts);
    if (store.blogPosts.length > 0) {
      await tx.insert(schema.blogPosts).values(
        store.blogPosts.map((b) => ({
          id: b.id,
          slug: b.slug,
          title: b.title,
          category: b.category,
          authorName: b.authorName,
          seoTitle: b.seoTitle ?? null,
          metaDescription: b.metaDescription ?? null,
          excerpt: b.excerpt,
          content: b.content,
          published: Boolean(b.published),
          publishedAt: b.publishedAt,
        })),
      );
    }

    await tx
      .insert(schema.appConfig)
      .values([
        { key: 'cms_settings', value: store.cmsSettings, updatedAt: now },
        { key: 'referral_config', value: store.referralConfig, updatedAt: now },
        { key: 'chat_agent_availability', value: store.chatAgentAvailability || [], updatedAt: now },
      ])
      .onConflictDoUpdate({
        target: schema.appConfig.key,
        set: {
          value: sql`excluded.value`,
          updatedAt: sql`excluded.updated_at`,
        },
      });

    await tx.delete(schema.seoOverrides);
    if ((store.seoOverrides || []).length > 0) {
      await tx.insert(schema.seoOverrides).values(
        store.seoOverrides.map((o) => ({
          id: o.id,
          path: o.path,
          seoTitle: o.seoTitle ?? null,
          metaDescription: o.metaDescription ?? null,
          canonicalUrl: o.canonicalUrl ?? null,
          robots: o.robots,
          h1Override: o.h1Override ?? null,
          introOverride: o.introOverride ?? null,
          ogImage: o.ogImage ?? null,
          status: o.status,
          publishAt: o.publishAt ?? null,
          updatedBy: o.updatedBy ?? null,
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
        })),
      );
    }

    await tx.delete(schema.seoRedirects);
    if ((store.seoRedirects || []).length > 0) {
      await tx.insert(schema.seoRedirects).values(
        store.seoRedirects.map((r) => ({
          id: r.id,
          fromPath: r.fromPath,
          toPath: r.toPath,
          statusCode: r.statusCode,
          isActive: Boolean(r.isActive),
          hits: r.hits ?? 0,
          note: r.note ?? null,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
      );
    }

    // Clear chat tables in reverse FK dependency order before inserting snapshot
    await tx.delete(schema.chatAuditLogs);
    await tx.delete(schema.chatNotifications);
    await tx.delete(schema.chatUnansweredQuestions);
    await tx.delete(schema.chatConsultationRequests);
    await tx.delete(schema.chatBirthDetails);
    await tx.delete(schema.chatLeads);
    await tx.delete(schema.chatMessages);
    await tx.delete(schema.chatConversations);
    await tx.delete(schema.chatVisitors);
    await tx.delete(schema.chatKnowledgeEntries);
    await tx.delete(schema.chatKnowledgeCategories);
    await tx.delete(schema.chatIntents);
    await tx.delete(schema.chatSettings);

    if (store.chatKnowledgeCategories.length > 0) {
      await tx.insert(schema.chatKnowledgeCategories).values(store.chatKnowledgeCategories);
    }
    if (store.chatKnowledgeEntries.length > 0) {
      await tx.insert(schema.chatKnowledgeEntries).values(
        store.chatKnowledgeEntries.map((e) => ({
          ...e,
          createdBy: e.createdBy ?? null,
        })),
      );
    }
    if (store.chatIntents.length > 0) {
      await tx.insert(schema.chatIntents).values(store.chatIntents);
    }
    if (store.chatSettings.length > 0) {
      await tx.insert(schema.chatSettings).values(
        store.chatSettings.map((s) => ({
          ...s,
          updatedBy: s.updatedBy ?? null,
        })),
      );
    }
    if (store.chatVisitors.length > 0) {
      await tx.insert(schema.chatVisitors).values(
        store.chatVisitors.map((v) => ({
          ...v,
          existingUserId: v.existingUserId ?? null,
        })),
      );
    }
    if (store.chatConversations.length > 0) {
      await tx.insert(schema.chatConversations).values(
        store.chatConversations.map((c) => ({
          id: c.id,
          visitorId: c.visitorId,
          existingUserId: c.existingUserId ?? null,
          status: c.status,
          currentIntent: c.currentIntent ?? null,
          currentTopic: c.currentTopic ?? null,
          contextData: c.contextData,
          leadId: c.leadId ?? null,
          assignedAgentId: c.assignedAgentId ?? null,
          automationEnabled: Boolean(c.automationEnabled),
          internalNotes: c.internalNotes ?? '',
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
          lastMessageAt: c.lastMessageAt,
          closedAt: c.closedAt ?? null,
        })),
      );
    }
    if (store.chatMessages.length > 0) {
      await tx.insert(schema.chatMessages).values(
        store.chatMessages.map((m) => ({
          id: m.id,
          conversationId: m.conversationId,
          senderType: m.senderType,
          senderId: m.senderId ?? null,
          messageText: m.messageText,
          messageType: m.messageType,
          detectedIntent: m.detectedIntent ?? null,
          matchedKnowledgeId: m.matchedKnowledgeId ?? null,
          confidenceScore: m.confidenceScore ?? null,
          metadata: m.metadata || {},
          createdAt: m.createdAt,
        })),
      );
    }
    if (store.chatLeads.length > 0) {
      await tx.insert(schema.chatLeads).values(
        store.chatLeads.map((l) => ({
          id: l.id,
          referenceNumber: l.referenceNumber,
          conversationId: l.conversationId,
          existingUserId: l.existingUserId ?? null,
          fullName: l.fullName,
          phone: l.phone,
          email: l.email ?? null,
          country: l.country,
          city: l.city ?? null,
          serviceInterest: l.serviceInterest,
          customerRequirements: l.customerRequirements,
          preferredContactMethod: l.preferredContactMethod,
          preferredContactTime: l.preferredContactTime ?? null,
          leadSource: l.leadSource,
          leadStatus: l.leadStatus,
          assignedAgentId: l.assignedAgentId ?? null,
          internalNotes: l.internalNotes,
          dedupeKey: l.dedupeKey,
          createdAt: l.createdAt,
          updatedAt: l.updatedAt,
        })),
      );
    }
    if (store.chatBirthDetails.length > 0) {
      await tx.insert(schema.chatBirthDetails).values(
        store.chatBirthDetails.map((b) => ({
          id: b.id,
          leadId: b.leadId,
          dateOfBirth: b.dateOfBirth ?? null,
          timeOfBirth: b.timeOfBirth ?? null,
          placeOfBirth: b.placeOfBirth ?? null,
          gender: b.gender ?? null,
          timezone: b.timezone ?? null,
          latitude: b.latitude ?? null,
          longitude: b.longitude ?? null,
          consentRecordedAt: b.consentRecordedAt,
          createdAt: b.createdAt,
        })),
      );
    }
    if (store.chatConsultationRequests.length > 0) {
      await tx.insert(schema.chatConsultationRequests).values(
        store.chatConsultationRequests.map((r) => ({
          id: r.id,
          leadId: r.leadId,
          existingAstrologerId: r.existingAstrologerId ?? null,
          serviceType: r.serviceType,
          consultationMethod: r.consultationMethod,
          preferredDate: r.preferredDate ?? null,
          preferredTime: r.preferredTime ?? null,
          requestStatus: r.requestStatus,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
      );
    }
    if (store.chatUnansweredQuestions.length > 0) {
      await tx.insert(schema.chatUnansweredQuestions).values(
        store.chatUnansweredQuestions.map((u) => ({
          id: u.id,
          conversationId: u.conversationId,
          messageId: u.messageId,
          questionText: u.questionText,
          contextData: u.contextData,
          reviewStatus: u.reviewStatus,
          approvedKnowledgeId: u.approvedKnowledgeId ?? null,
          reviewedBy: u.reviewedBy ?? null,
          createdAt: u.createdAt,
          updatedAt: u.updatedAt,
        })),
      );
    }
    if (store.chatNotifications.length > 0) {
      await tx.insert(schema.chatNotifications).values(
        store.chatNotifications.map((n) => ({
          id: n.id,
          conversationId: n.conversationId,
          leadId: n.leadId ?? null,
          notificationType: n.notificationType,
          recipientId: n.recipientId ?? null,
          deliveryStatus: n.deliveryStatus,
          payload: n.payload,
          createdAt: n.createdAt,
          deliveredAt: n.deliveredAt ?? null,
        })),
      );
    }
    if (store.chatAuditLogs.length > 0) {
      await tx.insert(schema.chatAuditLogs).values(store.chatAuditLogs);
    }
  });
}

export async function loadStoreFromPostgres(fallbackStore: StoreDatabase): Promise<StoreDatabase> {
  const db = getPgDb();

  const [
    userRows,
    astroRows,
    prodRows,
    consultPkgRows,
    spiritualRows,
    questionPkgRows,
    hawanRows,
    orderRows,
    campaignRows,
    couponRows,
    referralEventRows,
    sessionRows,
    bookingRows,
    questionRows,
    hawanInqRows,
    ledgerRows,
    birthProfileRows,
    kundliReportRows,
    wishlistRows,
    reviewRows,
    blogRows,
    configRows,
    chatVisitorRows,
    chatConvRows,
    chatMessageRows,
    chatCategoryRows,
    chatKbRows,
    chatIntentRows,
    chatLeadRows,
    chatBirthRows,
    chatConsultReqRows,
    chatUnansweredRows,
    chatNotificationRows,
    chatSettingRows,
    chatAuditRows,
    seoOverrideRows,
    seoRedirectRows,
  ] = await Promise.all([
    db.select().from(schema.users),
    db.select().from(schema.astrologers),
    db.select().from(schema.products),
    db.select().from(schema.consultationPackages),
    db.select().from(schema.spiritualServices),
    db.select().from(schema.questionPackages),
    db.select().from(schema.hawanPackages),
    db.select().from(schema.orders),
    db.select().from(schema.campaigns),
    db.select().from(schema.coupons),
    db.select().from(schema.referralEvents),
    db.select().from(schema.consultationSessions),
    db.select().from(schema.consultationBookings),
    db.select().from(schema.paidQuestions),
    db.select().from(schema.hawanInquiries),
    db.select().from(schema.walletLedger),
    db.select().from(schema.birthProfiles),
    db.select().from(schema.kundliReports),
    db.select().from(schema.wishlists),
    db.select().from(schema.reviews),
    db.select().from(schema.blogPosts),
    db.select().from(schema.appConfig),
    db.select().from(schema.chatVisitors),
    db.select().from(schema.chatConversations),
    db.select().from(schema.chatMessages),
    db.select().from(schema.chatKnowledgeCategories),
    db.select().from(schema.chatKnowledgeEntries),
    db.select().from(schema.chatIntents),
    db.select().from(schema.chatLeads),
    db.select().from(schema.chatBirthDetails),
    db.select().from(schema.chatConsultationRequests),
    db.select().from(schema.chatUnansweredQuestions),
    db.select().from(schema.chatNotifications),
    db.select().from(schema.chatSettings),
    db.select().from(schema.chatAuditLogs),
    db.select().from(schema.seoOverrides),
    db.select().from(schema.seoRedirects),
  ]);

  const cmsRow = configRows.find((r) => r.key === 'cms_settings');
  const refRow = configRows.find((r) => r.key === 'referral_config');
  const agentAvailRow = configRows.find((r) => r.key === 'chat_agent_availability');

  const vedicHawans = hawanRows
    .filter((h) => h.category === 'vedic_hawan')
    .map((h) => ({
      id: h.id,
      title: h.title,
      duration: h.duration,
      sanskritFocus: h.sanskritFocus,
      traditionalPurpose: h.traditionalPurpose,
      samidhaAndSamagri: h.samidhaAndSamagri,
      onlinePriceInr: h.onlinePriceInr,
      offlinePriceInr: h.offlinePriceInr,
      idealMuhurta: h.idealMuhurta,
      isFeatured: h.isFeatured ?? false,
      isActive: h.isActive ?? true,
      createdAt: h.createdAt ?? undefined,
      updatedAt: h.updatedAt ?? undefined,
    }));

  const baglaHawans = hawanRows
    .filter((h) => h.category === 'baglamukhi_hawan')
    .map((h) => ({
      id: h.id,
      title: h.title,
      duration: h.duration,
      sanskritFocus: h.sanskritFocus,
      traditionalPurpose: h.traditionalPurpose,
      samidhaAndSamagri: h.samidhaAndSamagri,
      onlinePriceInr: h.onlinePriceInr,
      offlinePriceInr: h.offlinePriceInr,
      idealMuhurta: h.idealMuhurta,
      isFeatured: h.isFeatured ?? false,
      isActive: h.isActive ?? true,
      createdAt: h.createdAt ?? undefined,
      updatedAt: h.updatedAt ?? undefined,
    }));

  return {
    ...fallbackStore,
    users:
      userRows.length > 0
        ? userRows.map((u) => ({
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            phone: u.phone,
            city: u.city ?? '',
            gotra: u.gotra ?? '',
            passwordHash: u.passwordHash ?? undefined,
            authProvider: (u.authProvider === 'google' ? 'google' : 'email') as 'email' | 'google',
            role: u.role as StoreDatabase['users'][number]['role'],
            preferredLanguage: (['en', 'hi'].includes(u.preferredLanguage)
              ? u.preferredLanguage
              : 'en') as 'en' | 'hi',
            status: (['active', 'suspended', 'deletion_requested'].includes(u.status)
              ? u.status
              : 'active') as 'active' | 'suspended' | 'deletion_requested',
            consentAccepted: u.consentAccepted,
            walletBalancePaise: u.walletBalancePaise,
            referralCode: u.referralCode,
            referralPoints: u.referralPoints ?? 0,
            referredBy: u.referredBy ?? undefined,
            createdAt: u.createdAt,
            updatedAt: u.updatedAt,
          }))
        : fallbackStore.users,
    astrologers:
      astroRows.length > 0
        ? astroRows.map((a) => ({
            id: a.id,
            slug: a.slug,
            displayName: a.displayName,
            bio: a.bio,
            imageUrl: a.imageUrl,
            specializations: a.specializations,
            languages: a.languages,
            consultationFormats: a.consultationFormats as StoreDatabase['astrologers'][number]['consultationFormats'],
            chatPricePerMin: a.chatPricePerMin,
            callPricePerMin: a.callPricePerMin,
            videoPricePerMin: a.videoPricePerMin,
            isOnline: a.isOnline,
            isFeatured: a.isFeatured,
            isActive: a.isActive,
            completedConsultations: a.completedConsultations,
            ratingAvg: a.ratingAvg ?? null,
            ratingCount: a.ratingCount,
            commissionPercent: a.commissionPercent,
            scheduleNote: a.scheduleNote,
            ownerUid: a.ownerUid ?? undefined,
            verificationStatus: a.verificationStatus as 'verified' | 'pending' | 'rejected',
            verificationNotes: a.verificationNotes ?? undefined,
            credentials: a.credentials ?? undefined,
            phone: a.phone ?? undefined,
            city: a.city ?? undefined,
          }))
        : fallbackStore.astrologers,
    products:
      prodRows.length > 0
        ? prodRows.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            category: p.category,
            sku: p.sku,
            description: p.description,
            priceInr: p.priceInr,
            discountPriceInr: p.discountPriceInr ?? undefined,
            stock: p.stock,
            imageUrl: p.imageUrl,
            material: p.material,
            origin: p.origin,
            weight: p.weight,
            dimensions: p.dimensions,
            shippingInfo: p.shippingInfo,
            returnPolicy: p.returnPolicy,
            isActive: p.isActive,
          }))
        : fallbackStore.products,
    consultationPackages:
      consultPkgRows.length > 0
        ? consultPkgRows.map((c) => ({
            id: c.id,
            title: c.title,
            subtitle: c.subtitle ?? undefined,
            durationMinutes: c.durationMinutes,
            priceInr: c.priceInr,
            originalPriceInr: c.originalPriceInr ?? undefined,
            deliveryMode: c.deliveryMode ?? undefined,
            channels: (c.channels ?? undefined) as StoreDatabase['consultationPackages'][number]['channels'],
            description: c.description,
            highlights: c.highlights ?? undefined,
            isFeatured: c.isFeatured ?? false,
            isActive: c.isActive ?? true,
            createdAt: c.createdAt ?? undefined,
            updatedAt: c.updatedAt ?? undefined,
          }))
        : fallbackStore.consultationPackages,
    spiritualServices:
      spiritualRows.length > 0
        ? spiritualRows.map((s) => ({
            id: s.id,
            title: s.title,
            category: s.category,
            priceInr: s.priceInr,
            originalPriceInr: s.originalPriceInr ?? undefined,
            duration: s.duration,
            deliveryMode: s.deliveryMode ?? undefined,
            description: s.description,
            highlights: s.highlights ?? undefined,
            ctaLabel: s.ctaLabel ?? undefined,
            isFeatured: s.isFeatured ?? false,
            isActive: s.isActive ?? true,
            createdAt: s.createdAt ?? undefined,
            updatedAt: s.updatedAt ?? undefined,
          }))
        : fallbackStore.spiritualServices,
    questionPackages:
      questionPkgRows.length > 0
        ? questionPkgRows.map((q) => ({
            code: q.code,
            title: q.title,
            sla: q.sla,
            questionCount: q.questionCount ?? undefined,
            priceInr: q.priceInr,
            originalPriceInr: q.originalPriceInr ?? undefined,
            description: q.description,
            highlights: q.highlights ?? undefined,
            isFeatured: q.isFeatured ?? false,
            isActive: q.isActive ?? true,
            createdAt: q.createdAt ?? undefined,
            updatedAt: q.updatedAt ?? undefined,
          }))
        : fallbackStore.questionPackages,
    vedicHawanPackages: vedicHawans.length > 0 ? vedicHawans : fallbackStore.vedicHawanPackages,
    baglamukhiHawanPackages: baglaHawans.length > 0 ? baglaHawans : fallbackStore.baglamukhiHawanPackages,
    orders: orderRows.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      userId: o.userId,
      customerName: o.customerName,
      customerEmail: o.customerEmail,
      customerPhone: o.customerPhone,
      items: o.items,
      subtotalPaise: o.subtotalPaise,
      discountPaise: o.discountPaise,
      taxPaise: o.taxPaise,
      shippingPaise: o.shippingPaise,
      totalPaise: o.totalPaise,
      couponCode: o.couponCode ?? undefined,
      shippingAddress: o.shippingAddress,
      paymentMethod: o.paymentMethod as 'wallet' | 'razorpay' | 'cod',
      paymentStatus: o.paymentStatus as 'pending' | 'paid' | 'failed' | 'refunded',
      orderStatus: o.orderStatus as StoreDatabase['orders'][number]['orderStatus'],
      courierName: o.courierName ?? undefined,
      trackingNumber: o.trackingNumber ?? undefined,
      deliveryNotes: o.deliveryNotes ?? undefined,
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    })),
    campaigns: campaignRows.map((c) => ({
      id: c.id,
      title: c.title,
      badge: c.badge,
      message: c.message,
      discountPercent: c.discountPercent,
      couponCode: c.couponCode ?? undefined,
      ctaLabel: c.ctaLabel,
      ctaPath: c.ctaPath,
      startDate: c.startDate,
      endDate: c.endDate,
      isActive: c.isActive,
      createdAt: c.createdAt,
    })),
    coupons: couponRows.map((c) => ({
      id: c.id,
      code: c.code,
      description: c.description,
      discountType: c.discountType as 'percent' | 'flat',
      discountValue: c.discountValue,
      minOrderInr: c.minOrderInr,
      maxUses: c.maxUses,
      usedCount: c.usedCount,
      expiresAt: c.expiresAt,
      isActive: c.isActive,
      createdAt: c.createdAt,
    })),
    referralEvents: referralEventRows.map((r) => ({
      id: r.id,
      referrerUid: r.referrerUid,
      referrerEmail: r.referrerEmail,
      refereeUid: r.refereeUid,
      refereeEmail: r.refereeEmail,
      referralCode: r.referralCode,
      rewardInr: r.rewardInr,
      status: r.status as 'credited' | 'pending',
      createdAt: r.createdAt,
    })),
    sessions: sessionRows.map((s) => ({
      id: s.id,
      userId: s.userId,
      userName: s.userName,
      userEmail: s.userEmail,
      astrologerId: s.astrologerId,
      astrologerName: s.astrologerName,
      channel: s.channel as 'chat' | 'voice' | 'video',
      status: s.status as StoreDatabase['sessions'][number]['status'],
      ratePerMinPaise: s.ratePerMinPaise,
      freeIntroSeconds: s.freeIntroSeconds,
      billedSeconds: s.billedSeconds,
      totalChargedPaise: s.totalChargedPaise,
      messages: s.messages ?? [],
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    })),
    bookings: bookingRows.map((b) => ({
      id: b.id,
      userId: b.userId,
      customerName: b.customerName,
      customerEmail: b.customerEmail,
      astrologerId: b.astrologerId,
      astrologerName: b.astrologerName,
      packageTitle: b.packageTitle,
      channel: b.channel as StoreDatabase['bookings'][number]['channel'],
      slotKey: b.slotKey,
      scheduledDate: b.scheduledDate,
      scheduledTime: b.scheduledTime,
      durationMinutes: b.durationMinutes,
      amountPaise: b.amountPaise,
      status: b.status as StoreDatabase['bookings'][number]['status'],
      notes: b.notes ?? undefined,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    })),
    paidQuestions: questionRows.map((q) => ({
      id: q.id,
      userId: q.userId,
      customerName: q.customerName,
      astrologerId: q.astrologerId,
      category: q.category,
      packageCode: q.packageCode,
      questionText: q.questionText,
      birthSummary: q.birthSummary ?? undefined,
      amountPaise: q.amountPaise,
      status: q.status as StoreDatabase['paidQuestions'][number]['status'],
      answerText: q.answerText ?? undefined,
      createdAt: q.createdAt,
      updatedAt: q.updatedAt,
    })),
    hawanInquiries: hawanInqRows.map((h) => ({
      referenceId: h.referenceId,
      category: h.category as 'vedic_hawan' | 'baglamukhi_hawan',
      ritualId: h.ritualId,
      ritualTitle: h.ritualTitle,
      mode: h.mode as 'online' | 'offline',
      yajamanaName: h.yajamanaName,
      phone: h.phone,
      gotra: h.gotra ?? undefined,
      nakshatraOrRashi: h.nakshatraOrRashi ?? undefined,
      preferredDate: h.preferredDate,
      cityOrLocation: h.cityOrLocation,
      samagriByPandit: h.samagriByPandit ?? true,
      notes: h.notes ?? undefined,
      status: h.status as StoreDatabase['hawanInquiries'][number]['status'],
      createdAt: h.createdAt,
    })),
    walletLedger: ledgerRows.map((l) => ({
      id: l.id,
      userId: l.userId,
      type: l.type as StoreDatabase['walletLedger'][number]['type'],
      amountPaise: l.amountPaise,
      balanceAfterPaise: l.balanceAfterPaise,
      referenceId: l.referenceId,
      description: l.description,
      createdAt: l.createdAt,
    })),
    birthProfiles: birthProfileRows.map((bp) => ({
      id: bp.id,
      userId: bp.userId,
      name: bp.name,
      gender: bp.gender as StoreDatabase['birthProfiles'][number]['gender'],
      birthDate: bp.birthDate,
      birthTime: bp.birthTime,
      placeName: bp.placeName,
      latitude: bp.latitude,
      longitude: bp.longitude,
      timezone: bp.timezone,
      ayanamsa: bp.ayanamsa,
      houseSystem: bp.houseSystem,
      nodeMode: bp.nodeMode,
      lagnaSign: bp.lagnaSign ?? undefined,
      moonSign: bp.moonSign ?? undefined,
      nakshatra: bp.nakshatra ?? undefined,
      createdAt: bp.createdAt,
    })),
    kundliReports: kundliReportRows,
    wishlists: wishlistRows,
    reviews: reviewRows.map((r) => ({
      id: r.id,
      userId: r.userId,
      authorName: r.authorName,
      targetType: r.targetType as StoreDatabase['reviews'][number]['targetType'],
      targetId: r.targetId,
      rating: r.rating,
      comment: r.comment,
      isApproved: r.isApproved,
      createdAt: r.createdAt,
    })),
    blogPosts:
      blogRows.length > 0
        ? blogRows.map((b) => ({
            id: b.id,
            slug: b.slug,
            title: b.title,
            category: b.category,
            authorName: b.authorName,
            ...(b.seoTitle ? { seoTitle: b.seoTitle } : {}),
            ...(b.metaDescription ? { metaDescription: b.metaDescription } : {}),
            excerpt: b.excerpt,
            content: b.content,
            published: b.published,
            publishedAt: b.publishedAt,
          }))
        : fallbackStore.blogPosts,
    cmsSettings: cmsRow
      ? { ...fallbackStore.cmsSettings, ...(cmsRow.value as Partial<StoreDatabase['cmsSettings']>) }
      : fallbackStore.cmsSettings,
    referralConfig: refRow
      ? { ...fallbackStore.referralConfig, ...(refRow.value as Partial<StoreDatabase['referralConfig']>) }
      : fallbackStore.referralConfig,
    chatVisitors: chatVisitorRows.map((v) => ({
      ...v,
      consentStatus: v.consentStatus as StoreDatabase['chatVisitors'][number]['consentStatus'],
    })),
    chatConversations: chatConvRows.map((c) => ({
      ...c,
      status: c.status as StoreDatabase['chatConversations'][number]['status'],
    })),
    chatMessages: chatMessageRows.map((m) => ({
      ...m,
      senderType: m.senderType as StoreDatabase['chatMessages'][number]['senderType'],
      messageType: m.messageType as StoreDatabase['chatMessages'][number]['messageType'],
    })),
    chatKnowledgeCategories:
      chatCategoryRows.length > 0 ? chatCategoryRows : fallbackStore.chatKnowledgeCategories,
    chatKnowledgeEntries:
      chatKbRows.length > 0 ? chatKbRows : fallbackStore.chatKnowledgeEntries,
    chatIntents: chatIntentRows.length > 0 ? chatIntentRows : fallbackStore.chatIntents,
    chatLeads: chatLeadRows.map((l) => ({
      ...l,
      leadStatus: l.leadStatus as StoreDatabase['chatLeads'][number]['leadStatus'],
    })),
    chatBirthDetails: chatBirthRows,
    chatConsultationRequests: chatConsultReqRows.map((r) => ({
      ...r,
      requestStatus: r.requestStatus as StoreDatabase['chatConsultationRequests'][number]['requestStatus'],
    })),
    chatUnansweredQuestions: chatUnansweredRows.map((u) => ({
      ...u,
      reviewStatus: u.reviewStatus as StoreDatabase['chatUnansweredQuestions'][number]['reviewStatus'],
    })),
    chatNotifications: chatNotificationRows.map((n) => ({
      ...n,
      notificationType: n.notificationType as StoreDatabase['chatNotifications'][number]['notificationType'],
      deliveryStatus: n.deliveryStatus as StoreDatabase['chatNotifications'][number]['deliveryStatus'],
    })),
    chatSettings: chatSettingRows.length > 0 ? chatSettingRows : fallbackStore.chatSettings,
    chatAuditLogs: chatAuditRows,
    chatAgentAvailability: Array.isArray(agentAvailRow?.value)
      ? (agentAvailRow.value as StoreDatabase['chatAgentAvailability'])
      : fallbackStore.chatAgentAvailability,
    seoOverrides: seoOverrideRows.map((o) => ({
      id: o.id,
      path: o.path,
      ...(o.seoTitle ? { seoTitle: o.seoTitle } : {}),
      ...(o.metaDescription ? { metaDescription: o.metaDescription } : {}),
      ...(o.canonicalUrl ? { canonicalUrl: o.canonicalUrl } : {}),
      robots: (o.robots === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow'),
      ...(o.h1Override ? { h1Override: o.h1Override } : {}),
      ...(o.introOverride ? { introOverride: o.introOverride } : {}),
      ...(o.ogImage ? { ogImage: o.ogImage } : {}),
      status: (['published', 'draft', 'scheduled'].includes(o.status)
        ? o.status
        : 'published') as StoreDatabase['seoOverrides'][number]['status'],
      ...(o.publishAt ? { publishAt: o.publishAt } : {}),
      ...(o.updatedBy ? { updatedBy: o.updatedBy } : {}),
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    })),
    seoRedirects: seoRedirectRows.map((r) => ({
      id: r.id,
      fromPath: r.fromPath,
      toPath: r.toPath,
      statusCode: (r.statusCode === 302 ? 302 : 301),
      isActive: Boolean(r.isActive),
      hits: r.hits ?? 0,
      ...(r.note ? { note: r.note } : {}),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
  };
}

let syncChain: Promise<void> = Promise.resolve();
let postgresActive = false;

export function isPostgresActive(): boolean {
  return postgresActive;
}

export function schedulePostgresSync(store: StoreDatabase): void {
  if (process.env.NODE_ENV === 'test' || !postgresActive || !isPostgresConfigured()) return;
  const snapshot = structuredClone(store);
  syncChain = syncChain
    .then(async () => {
      await syncStoreToPostgres(snapshot);
      postgresActive = true;
    })
    .catch((err) => {
      postgresActive = false;
      console.warn('PostgreSQL background sync unavailable, continuing with local JSON store:', err);
    });
}

export async function flushPostgresSync(): Promise<void> {
  await syncChain;
}

export async function initPostgresAndHydrateStore(
  getStoreFn: () => StoreDatabase,
  hydrateFn: (nextStore: StoreDatabase) => void,
): Promise<boolean> {
  if (!isPostgresConfigured()) {
    postgresActive = false;
    return false;
  }

  try {
    await ensurePostgresSchema();
    const db = getPgDb();
    const existingConfig = await db.select().from(schema.appConfig);
    const currentStore = getStoreFn();

    if (existingConfig.length === 0) {
      await syncStoreToPostgres(currentStore);
      console.log('PostgreSQL schema initialized and seeded from existing data store.');
    } else {
      const hydrated = await loadStoreFromPostgres(currentStore);
      hydrateFn(hydrated);
      console.log('Connected to PostgreSQL and hydrated runtime store.');
    }
    postgresActive = true;
    return true;
  } catch (err) {
    postgresActive = false;
    await closePgPool().catch(() => {});
    console.warn('PostgreSQL connection unavailable, using local JSON fallback:', err);
    return false;
  }
}

function sqlVal(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '0';
  if (typeof v === 'object') {
    const json = JSON.stringify(v).replace(/'/g, "''");
    return `'${json}'::jsonb`;
  }
  return `'${String(v).replace(/'/g, "''")}'`;
}

function buildUpsert(
  table: string,
  cols: string[],
  rows: Array<unknown[]>,
  pkCols: string[],
): string {
  if (rows.length === 0) return '';
  const colList = cols.map((c) => `"${c}"`).join(', ');
  const valuesSql = rows.map((r) => `  (${r.map(sqlVal).join(', ')})`).join(',\n');
  const pkSet = new Set(pkCols);
  const updateCols = cols.filter((c) => !pkSet.has(c));
  const conflictTarget = pkCols.map((c) => `"${c}"`).join(', ');
  const onConflict =
    updateCols.length > 0
      ? `ON CONFLICT (${conflictTarget}) DO UPDATE SET\n  ${updateCols
          .map((c) => `"${c}" = EXCLUDED."${c}"`)
          .join(',\n  ')}`
      : `ON CONFLICT (${conflictTarget}) DO NOTHING`;
  return `INSERT INTO "${table}" (${colList}) VALUES\n${valuesSql}\n${onConflict};\n`;
}

export function generatePostgresSqlDump(store: StoreDatabase): string {
  const now = new Date().toISOString();
  const sections: string[] = [
    `-- ============================================================================`,
    `-- Dasha Marg — Complete PostgreSQL Schema & Migrated Data Dump`,
    `-- Generated at: ${now}`,
    `-- Import on Ubuntu VPS: psql -U dashamarg_user -d dashamarg -f dashamarg_schema_and_seed.sql`,
    `-- ============================================================================`,
    ``,
    `BEGIN;`,
    ``,
    ...POSTGRES_SCHEMA_STATEMENTS,
    ``,
    `-- Seed & Migrated Application Data`,
    ``,
  ];

  sections.push(
    buildUpsert(
      'users',
      [
        'uid',
        'email',
        'display_name',
        'phone',
        'city',
        'gotra',
        'password_hash',
        'auth_provider',
        'role',
        'preferred_language',
        'status',
        'consent_accepted',
        'wallet_balance_paise',
        'referral_code',
        'referral_points',
        'referred_by',
        'created_at',
        'updated_at',
      ],
      store.users.map((u) => [
        u.uid,
        u.email.toLowerCase(),
        u.displayName,
        u.phone || '',
        u.city || '',
        u.gotra || '',
        u.passwordHash ?? null,
        u.authProvider || 'email',
        u.role || 'customer',
        u.preferredLanguage || 'en',
        u.status || 'active',
        Boolean(u.consentAccepted),
        u.walletBalancePaise ?? 0,
        u.referralCode,
        u.referralPoints ?? 0,
        u.referredBy ?? null,
        u.createdAt,
        u.updatedAt,
      ]),
      ['uid'],
    ),
  );

  sections.push(
    buildUpsert(
      'astrologers',
      [
        'id',
        'slug',
        'display_name',
        'bio',
        'image_url',
        'specializations',
        'languages',
        'consultation_formats',
        'chat_price_per_min',
        'call_price_per_min',
        'video_price_per_min',
        'is_online',
        'is_featured',
        'is_active',
        'completed_consultations',
        'rating_avg',
        'rating_count',
        'commission_percent',
        'schedule_note',
        'owner_uid',
        'verification_status',
        'verification_notes',
        'credentials',
        'phone',
        'city',
      ],
      store.astrologers.map((a) => [
        a.id,
        a.slug,
        a.displayName,
        a.bio,
        a.imageUrl,
        a.specializations,
        a.languages,
        a.consultationFormats,
        a.chatPricePerMin,
        a.callPricePerMin,
        a.videoPricePerMin,
        a.isOnline,
        a.isFeatured,
        a.isActive,
        a.completedConsultations,
        a.ratingAvg,
        a.ratingCount,
        a.commissionPercent,
        a.scheduleNote,
        a.ownerUid ?? null,
        a.verificationStatus,
        a.verificationNotes ?? null,
        a.credentials ?? null,
        a.phone ?? null,
        a.city ?? null,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'products',
      [
        'id',
        'slug',
        'name',
        'category',
        'sku',
        'description',
        'price_inr',
        'discount_price_inr',
        'stock',
        'image_url',
        'material',
        'origin',
        'weight',
        'dimensions',
        'shipping_info',
        'return_policy',
        'is_active',
      ],
      store.products.map((p) => [
        p.id,
        p.slug,
        p.name,
        p.category,
        p.sku,
        p.description,
        p.priceInr,
        p.discountPriceInr ?? null,
        p.stock,
        p.imageUrl,
        p.material,
        p.origin,
        p.weight,
        p.dimensions,
        p.shippingInfo,
        p.returnPolicy,
        p.isActive,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'consultation_packages',
      [
        'id',
        'title',
        'subtitle',
        'duration_minutes',
        'price_inr',
        'original_price_inr',
        'delivery_mode',
        'channels',
        'description',
        'highlights',
        'is_featured',
        'is_active',
        'created_at',
        'updated_at',
      ],
      store.consultationPackages.map((c) => [
        c.id,
        c.title,
        c.subtitle ?? null,
        c.durationMinutes,
        c.priceInr,
        c.originalPriceInr ?? null,
        c.deliveryMode ?? null,
        c.channels ?? null,
        c.description,
        c.highlights ?? null,
        c.isFeatured ?? false,
        c.isActive ?? true,
        c.createdAt ?? now,
        c.updatedAt ?? now,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'spiritual_services',
      [
        'id',
        'title',
        'category',
        'price_inr',
        'original_price_inr',
        'duration',
        'delivery_mode',
        'description',
        'highlights',
        'cta_label',
        'is_featured',
        'is_active',
        'created_at',
        'updated_at',
      ],
      store.spiritualServices.map((s) => [
        s.id,
        s.title,
        s.category,
        s.priceInr,
        s.originalPriceInr ?? null,
        s.duration,
        s.deliveryMode ?? null,
        s.description,
        s.highlights ?? null,
        s.ctaLabel ?? null,
        s.isFeatured ?? false,
        s.isActive ?? true,
        s.createdAt ?? now,
        s.updatedAt ?? now,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'question_packages',
      [
        'code',
        'title',
        'sla',
        'question_count',
        'price_inr',
        'original_price_inr',
        'description',
        'highlights',
        'is_featured',
        'is_active',
        'created_at',
        'updated_at',
      ],
      store.questionPackages.map((q) => [
        q.code,
        q.title,
        q.sla,
        q.questionCount ?? 1,
        q.priceInr,
        q.originalPriceInr ?? null,
        q.description,
        q.highlights ?? null,
        q.isFeatured ?? false,
        q.isActive ?? true,
        q.createdAt ?? now,
        q.updatedAt ?? now,
      ]),
      ['code'],
    ),
  );

  const allHawans = [
    ...store.vedicHawanPackages.map((h) => ({ ...h, category: 'vedic_hawan' })),
    ...store.baglamukhiHawanPackages.map((h) => ({ ...h, category: 'baglamukhi_hawan' })),
  ];
  sections.push(
    buildUpsert(
      'hawan_packages',
      [
        'id',
        'category',
        'title',
        'duration',
        'sanskrit_focus',
        'traditional_purpose',
        'samidha_and_samagri',
        'online_price_inr',
        'offline_price_inr',
        'ideal_muhurta',
        'is_featured',
        'is_active',
        'created_at',
        'updated_at',
      ],
      allHawans.map((h) => [
        h.id,
        h.category,
        h.title,
        h.duration,
        h.sanskritFocus,
        h.traditionalPurpose,
        h.samidhaAndSamagri,
        h.onlinePriceInr,
        h.offlinePriceInr,
        h.idealMuhurta,
        h.isFeatured ?? false,
        h.isActive ?? true,
        h.createdAt ?? now,
        h.updatedAt ?? now,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'campaigns',
      [
        'id',
        'title',
        'badge',
        'message',
        'discount_percent',
        'coupon_code',
        'cta_label',
        'cta_path',
        'start_date',
        'end_date',
        'is_active',
        'created_at',
      ],
      store.campaigns.map((c) => [
        c.id,
        c.title,
        c.badge,
        c.message,
        c.discountPercent,
        c.couponCode ?? null,
        c.ctaLabel,
        c.ctaPath,
        c.startDate,
        c.endDate,
        c.isActive,
        c.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'coupons',
      [
        'id',
        'code',
        'description',
        'discount_type',
        'discount_value',
        'min_order_inr',
        'max_uses',
        'used_count',
        'expires_at',
        'is_active',
        'created_at',
      ],
      store.coupons.map((c) => [
        c.id,
        c.code,
        c.description,
        c.discountType,
        c.discountValue,
        c.minOrderInr,
        c.maxUses,
        c.usedCount,
        c.expiresAt,
        c.isActive,
        c.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'orders',
      [
        'id',
        'order_number',
        'user_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'items',
        'subtotal_paise',
        'discount_paise',
        'tax_paise',
        'shipping_paise',
        'total_paise',
        'coupon_code',
        'shipping_address',
        'payment_method',
        'payment_status',
        'order_status',
        'courier_name',
        'tracking_number',
        'delivery_notes',
        'created_at',
        'updated_at',
      ],
      store.orders.map((o) => [
        o.id,
        o.orderNumber,
        o.userId,
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.items,
        o.subtotalPaise,
        o.discountPaise,
        o.taxPaise,
        o.shippingPaise,
        o.totalPaise,
        o.couponCode ?? null,
        o.shippingAddress,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        o.courierName ?? null,
        o.trackingNumber ?? null,
        o.deliveryNotes ?? null,
        o.createdAt,
        o.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'referral_events',
      ['id', 'referrer_uid', 'referrer_email', 'referee_uid', 'referee_email', 'referral_code', 'reward_inr', 'status', 'created_at'],
      store.referralEvents.map((r) => [
        r.id,
        r.referrerUid,
        r.referrerEmail,
        r.refereeUid,
        r.refereeEmail,
        r.referralCode,
        r.rewardInr,
        r.status,
        r.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'consultation_sessions',
      [
        'id',
        'user_id',
        'user_name',
        'user_email',
        'astrologer_id',
        'astrologer_name',
        'channel',
        'status',
        'rate_per_min_paise',
        'free_intro_seconds',
        'billed_seconds',
        'total_charged_paise',
        'messages',
        'created_at',
        'updated_at',
      ],
      store.sessions.map((s) => [
        s.id,
        s.userId,
        s.userName,
        s.userEmail,
        s.astrologerId,
        s.astrologerName,
        s.channel,
        s.status,
        s.ratePerMinPaise,
        s.freeIntroSeconds,
        s.billedSeconds,
        s.totalChargedPaise,
        s.messages ?? [],
        s.createdAt,
        s.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'consultation_bookings',
      [
        'id',
        'user_id',
        'customer_name',
        'customer_email',
        'astrologer_id',
        'astrologer_name',
        'package_title',
        'channel',
        'slot_key',
        'scheduled_date',
        'scheduled_time',
        'duration_minutes',
        'amount_paise',
        'status',
        'notes',
        'created_at',
        'updated_at',
      ],
      store.bookings.map((b) => [
        b.id,
        b.userId,
        b.customerName,
        b.customerEmail,
        b.astrologerId,
        b.astrologerName,
        b.packageTitle,
        b.channel,
        b.slotKey,
        b.scheduledDate,
        b.scheduledTime,
        b.durationMinutes,
        b.amountPaise,
        b.status,
        b.notes ?? null,
        b.createdAt,
        b.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'paid_questions',
      [
        'id',
        'user_id',
        'customer_name',
        'astrologer_id',
        'category',
        'package_code',
        'question_text',
        'birth_summary',
        'amount_paise',
        'status',
        'answer_text',
        'created_at',
        'updated_at',
      ],
      store.paidQuestions.map((q) => [
        q.id,
        q.userId,
        q.customerName,
        q.astrologerId,
        q.category,
        q.packageCode,
        q.questionText,
        q.birthSummary ?? null,
        q.amountPaise,
        q.status,
        q.answerText ?? null,
        q.createdAt,
        q.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'hawan_inquiries',
      [
        'reference_id',
        'category',
        'ritual_id',
        'ritual_title',
        'mode',
        'yajamana_name',
        'phone',
        'gotra',
        'nakshatra_or_rashi',
        'preferred_date',
        'city_or_location',
        'samagri_by_pandit',
        'notes',
        'status',
        'created_at',
      ],
      store.hawanInquiries.map((h) => [
        h.referenceId,
        h.category,
        h.ritualId,
        h.ritualTitle,
        h.mode,
        h.yajamanaName,
        h.phone,
        h.gotra ?? null,
        h.nakshatraOrRashi ?? null,
        h.preferredDate,
        h.cityOrLocation,
        h.samagriByPandit ?? true,
        h.notes ?? null,
        h.status,
        h.createdAt,
      ]),
      ['reference_id'],
    ),
  );

  sections.push(
    buildUpsert(
      'wallet_ledger',
      ['id', 'user_id', 'type', 'amount_paise', 'balance_after_paise', 'reference_id', 'description', 'created_at'],
      store.walletLedger.map((l) => [
        l.id,
        l.userId,
        l.type,
        l.amountPaise,
        l.balanceAfterPaise,
        l.referenceId,
        l.description,
        l.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'birth_profiles',
      [
        'id',
        'user_id',
        'name',
        'gender',
        'birth_date',
        'birth_time',
        'place_name',
        'latitude',
        'longitude',
        'timezone',
        'ayanamsa',
        'house_system',
        'node_mode',
        'lagna_sign',
        'moon_sign',
        'nakshatra',
        'created_at',
      ],
      store.birthProfiles.map((bp) => [
        bp.id,
        bp.userId,
        bp.name,
        bp.gender,
        bp.birthDate,
        bp.birthTime,
        bp.placeName,
        bp.latitude,
        bp.longitude,
        bp.timezone,
        bp.ayanamsa,
        bp.houseSystem,
        bp.nodeMode,
        bp.lagnaSign ?? null,
        bp.moonSign ?? null,
        bp.nakshatra ?? null,
        bp.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'kundli_reports',
      [
        'id',
        'user_id',
        'profile_id',
        'title',
        'lagna_sign',
        'moon_sign',
        'nakshatra',
        'ayanamsa',
        'house_system',
        'node_mode',
        'summary_json',
        'created_at',
      ],
      store.kundliReports.map((r) => [
        r.id,
        r.userId,
        r.profileId,
        r.title,
        r.lagnaSign,
        r.moonSign,
        r.nakshatra,
        r.ayanamsa,
        r.houseSystem,
        r.nodeMode,
        r.summaryJson,
        r.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'wishlists',
      ['id', 'user_id', 'product_id', 'created_at'],
      store.wishlists.map((w) => [w.id, w.userId, w.productId, w.createdAt]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'reviews',
      ['id', 'user_id', 'author_name', 'target_type', 'target_id', 'rating', 'comment', 'is_approved', 'created_at'],
      store.reviews.map((r) => [
        r.id,
        r.userId,
        r.authorName,
        r.targetType,
        r.targetId,
        r.rating,
        r.comment,
        r.isApproved,
        r.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'blog_posts',
      [
        'id',
        'slug',
        'title',
        'category',
        'author_name',
        'seo_title',
        'meta_description',
        'excerpt',
        'content',
        'published',
        'published_at',
      ],
      store.blogPosts.map((b) => [
        b.id,
        b.slug,
        b.title,
        b.category,
        b.authorName,
        b.seoTitle ?? null,
        b.metaDescription ?? null,
        b.excerpt,
        b.content,
        b.published,
        b.publishedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'app_config',
      ['key', 'value', 'updated_at'],
      [
        ['cms_settings', store.cmsSettings, now],
        ['referral_config', store.referralConfig, now],
        ['chat_agent_availability', store.chatAgentAvailability || [], now],
      ],
      ['key'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_knowledge_categories',
      ['id', 'name', 'slug', 'description', 'sort_order', 'is_active', 'created_at', 'updated_at'],
      store.chatKnowledgeCategories.map((c) => [
        c.id,
        c.name,
        c.slug,
        c.description,
        c.sortOrder,
        c.isActive,
        c.createdAt,
        c.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_knowledge_entries',
      [
        'id',
        'category_id',
        'primary_question',
        'alternative_questions',
        'keywords',
        'synonyms',
        'approved_answer',
        'related_question_ids',
        'priority',
        'confidence_threshold',
        'language',
        'is_active',
        'created_by',
        'created_at',
        'updated_at',
      ],
      store.chatKnowledgeEntries.map((e) => [
        e.id,
        e.categoryId,
        e.primaryQuestion,
        e.alternativeQuestions,
        e.keywords,
        e.synonyms,
        e.approvedAnswer,
        e.relatedQuestionIds,
        e.priority,
        e.confidenceThreshold,
        e.language,
        e.isActive,
        e.createdBy ?? null,
        e.createdAt,
        e.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_intents',
      ['id', 'intent_name', 'description', 'keywords', 'synonyms', 'priority', 'is_active', 'created_at', 'updated_at'],
      store.chatIntents.map((i) => [
        i.id,
        i.intentName,
        i.description,
        i.keywords,
        i.synonyms,
        i.priority,
        i.isActive,
        i.createdAt,
        i.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_settings',
      ['id', 'setting_key', 'setting_value', 'updated_by', 'updated_at'],
      store.chatSettings.map((s) => [s.id, s.settingKey, s.settingValue, s.updatedBy ?? null, s.updatedAt]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_visitors',
      ['id', 'existing_user_id', 'visitor_token_hash', 'consent_status', 'created_at', 'last_seen_at'],
      store.chatVisitors.map((v) => [
        v.id,
        v.existingUserId ?? null,
        v.visitorTokenHash,
        v.consentStatus,
        v.createdAt,
        v.lastSeenAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_conversations',
      [
        'id',
        'visitor_id',
        'existing_user_id',
        'status',
        'current_intent',
        'current_topic',
        'context_data',
        'lead_id',
        'assigned_agent_id',
        'automation_enabled',
        'internal_notes',
        'created_at',
        'updated_at',
        'last_message_at',
        'closed_at',
      ],
      store.chatConversations.map((c) => [
        c.id,
        c.visitorId,
        c.existingUserId ?? null,
        c.status,
        c.currentIntent ?? null,
        c.currentTopic ?? null,
        c.contextData,
        c.leadId ?? null,
        c.assignedAgentId ?? null,
        c.automationEnabled,
        c.internalNotes ?? '',
        c.createdAt,
        c.updatedAt,
        c.lastMessageAt,
        c.closedAt ?? null,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_messages',
      [
        'id',
        'conversation_id',
        'sender_type',
        'sender_id',
        'message_text',
        'message_type',
        'detected_intent',
        'matched_knowledge_id',
        'confidence_score',
        'metadata',
        'created_at',
      ],
      store.chatMessages.map((m) => [
        m.id,
        m.conversationId,
        m.senderType,
        m.senderId ?? null,
        m.messageText,
        m.messageType,
        m.detectedIntent ?? null,
        m.matchedKnowledgeId ?? null,
        m.confidenceScore ?? null,
        m.metadata,
        m.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_leads',
      [
        'id',
        'reference_number',
        'conversation_id',
        'existing_user_id',
        'full_name',
        'phone',
        'email',
        'country',
        'city',
        'service_interest',
        'customer_requirements',
        'preferred_contact_method',
        'preferred_contact_time',
        'lead_source',
        'lead_status',
        'assigned_agent_id',
        'internal_notes',
        'dedupe_key',
        'created_at',
        'updated_at',
      ],
      store.chatLeads.map((l) => [
        l.id,
        l.referenceNumber,
        l.conversationId,
        l.existingUserId ?? null,
        l.fullName,
        l.phone,
        l.email ?? null,
        l.country,
        l.city ?? null,
        l.serviceInterest,
        l.customerRequirements,
        l.preferredContactMethod,
        l.preferredContactTime ?? null,
        l.leadSource,
        l.leadStatus,
        l.assignedAgentId ?? null,
        l.internalNotes,
        l.dedupeKey,
        l.createdAt,
        l.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_birth_details',
      [
        'id',
        'lead_id',
        'date_of_birth',
        'time_of_birth',
        'place_of_birth',
        'gender',
        'timezone',
        'latitude',
        'longitude',
        'consent_recorded_at',
        'created_at',
      ],
      store.chatBirthDetails.map((b) => [
        b.id,
        b.leadId,
        b.dateOfBirth ?? null,
        b.timeOfBirth ?? null,
        b.placeOfBirth ?? null,
        b.gender ?? null,
        b.timezone ?? null,
        b.latitude ?? null,
        b.longitude ?? null,
        b.consentRecordedAt,
        b.createdAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'chat_consultation_requests',
      [
        'id',
        'lead_id',
        'existing_astrologer_id',
        'service_type',
        'consultation_method',
        'preferred_date',
        'preferred_time',
        'request_status',
        'created_at',
        'updated_at',
      ],
      store.chatConsultationRequests.map((r) => [
        r.id,
        r.leadId,
        r.existingAstrologerId ?? null,
        r.serviceType,
        r.consultationMethod,
        r.preferredDate ?? null,
        r.preferredTime ?? null,
        r.requestStatus,
        r.createdAt,
        r.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'seo_overrides',
      [
        'id',
        'path',
        'seo_title',
        'meta_description',
        'canonical_url',
        'robots',
        'h1_override',
        'intro_override',
        'og_image',
        'status',
        'publish_at',
        'updated_by',
        'created_at',
        'updated_at',
      ],
      (store.seoOverrides || []).map((o) => [
        o.id,
        o.path,
        o.seoTitle ?? null,
        o.metaDescription ?? null,
        o.canonicalUrl ?? null,
        o.robots,
        o.h1Override ?? null,
        o.introOverride ?? null,
        o.ogImage ?? null,
        o.status,
        o.publishAt ?? null,
        o.updatedBy ?? null,
        o.createdAt,
        o.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push(
    buildUpsert(
      'seo_redirects',
      ['id', 'from_path', 'to_path', 'status_code', 'is_active', 'hits', 'note', 'created_at', 'updated_at'],
      (store.seoRedirects || []).map((r) => [
        r.id,
        r.fromPath,
        r.toPath,
        r.statusCode,
        r.isActive,
        r.hits ?? 0,
        r.note ?? null,
        r.createdAt,
        r.updatedAt,
      ]),
      ['id'],
    ),
  );

  sections.push('COMMIT;\n');
  return sections.filter(Boolean).join('\n');
}

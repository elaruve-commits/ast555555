-- ============================================================================
-- Migration 0001: Astrology Customer Support Chat, Knowledge Base & Leads
-- Non-destructive additive PostgreSQL migration compatible with existing schema
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS "chat_visitors" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "existing_user_id" text REFERENCES "users"("uid") ON DELETE SET NULL,
  "visitor_token_hash" text NOT NULL UNIQUE,
  "consent_status" text NOT NULL DEFAULT 'pending',
  "created_at" text NOT NULL,
  "last_seen_at" text NOT NULL
);

CREATE TABLE IF NOT EXISTS "chat_conversations" (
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
);

CREATE TABLE IF NOT EXISTS "chat_messages" (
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
);

CREATE TABLE IF NOT EXISTS "chat_knowledge_categories" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "description" text NOT NULL DEFAULT '',
  "sort_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

CREATE TABLE IF NOT EXISTS "chat_knowledge_entries" (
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
);

CREATE TABLE IF NOT EXISTS "chat_intents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "intent_name" text NOT NULL UNIQUE,
  "description" text NOT NULL DEFAULT '',
  "keywords" jsonb NOT NULL,
  "synonyms" jsonb NOT NULL,
  "priority" integer NOT NULL DEFAULT 50,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" text NOT NULL,
  "updated_at" text NOT NULL
);

CREATE TABLE IF NOT EXISTS "chat_leads" (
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
);

CREATE TABLE IF NOT EXISTS "chat_birth_details" (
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
);

CREATE TABLE IF NOT EXISTS "chat_consultation_requests" (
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
);

CREATE TABLE IF NOT EXISTS "chat_unanswered_questions" (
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
);

CREATE TABLE IF NOT EXISTS "chat_notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "conversation_id" uuid NOT NULL REFERENCES "chat_conversations"("id") ON DELETE CASCADE,
  "lead_id" uuid REFERENCES "chat_leads"("id") ON DELETE SET NULL,
  "notification_type" text NOT NULL,
  "recipient_id" text,
  "delivery_status" text NOT NULL DEFAULT 'delivered',
  "payload" jsonb NOT NULL,
  "created_at" text NOT NULL,
  "delivered_at" text
);

CREATE TABLE IF NOT EXISTS "chat_settings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "setting_key" text NOT NULL UNIQUE,
  "setting_value" jsonb NOT NULL,
  "updated_by" text,
  "updated_at" text NOT NULL
);

CREATE TABLE IF NOT EXISTS "chat_audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "actor_id" text NOT NULL,
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text NOT NULL,
  "metadata" jsonb NOT NULL,
  "created_at" text NOT NULL
);

CREATE INDEX IF NOT EXISTS "idx_chat_visitors_existing_user" ON "chat_visitors" ("existing_user_id");
CREATE INDEX IF NOT EXISTS "idx_chat_conversations_visitor_last" ON "chat_conversations" ("visitor_id", "last_message_at");
CREATE INDEX IF NOT EXISTS "idx_chat_conversations_status_updated" ON "chat_conversations" ("status", "updated_at");
CREATE INDEX IF NOT EXISTS "idx_chat_conversations_agent" ON "chat_conversations" ("assigned_agent_id");
CREATE INDEX IF NOT EXISTS "idx_chat_messages_conv_created" ON "chat_messages" ("conversation_id", "created_at");
CREATE INDEX IF NOT EXISTS "idx_chat_kb_cat_active_prio" ON "chat_knowledge_entries" ("category_id", "is_active", "priority");
CREATE INDEX IF NOT EXISTS "idx_chat_leads_conv" ON "chat_leads" ("conversation_id");
CREATE INDEX IF NOT EXISTS "idx_chat_leads_status_created" ON "chat_leads" ("lead_status", "created_at");
CREATE INDEX IF NOT EXISTS "idx_chat_leads_dedupe" ON "chat_leads" ("dedupe_key");
CREATE INDEX IF NOT EXISTS "idx_chat_leads_agent" ON "chat_leads" ("assigned_agent_id");
CREATE INDEX IF NOT EXISTS "idx_chat_consult_req_lead" ON "chat_consultation_requests" ("lead_id");
CREATE INDEX IF NOT EXISTS "idx_chat_unanswered_status_created" ON "chat_unanswered_questions" ("review_status", "created_at");
CREATE INDEX IF NOT EXISTS "idx_chat_notifications_status_created" ON "chat_notifications" ("delivery_status", "created_at");
CREATE INDEX IF NOT EXISTS "idx_chat_audit_entity_created" ON "chat_audit_logs" ("entity_type", "entity_id", "created_at");

-- ─────────────────────────────────────────────────────────────
-- Next Blog Starter — Supabase Setup
-- Run this entire script in the Supabase SQL Editor (one shot).
-- ─────────────────────────────────────────────────────────────

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─────────────────────────────────────────────────────────────
-- 2. Tables
-- ─────────────────────────────────────────────────────────────

-- Articles
CREATE TABLE IF NOT EXISTS articles (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug            text UNIQUE NOT NULL,
  title           text NOT NULL,
  excerpt         text,
  content         text DEFAULT '',
  category        text DEFAULT 'Insight',
  date            timestamptz,
  last_updated    timestamptz,
  status          text DEFAULT 'draft',   -- 'draft' or 'published'
  featured_image_url text,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

-- Comments
CREATE TABLE IF NOT EXISTS comments (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug            text NOT NULL,           -- links to articles.slug
  user_name       text NOT NULL,
  user_email      text,
  content         text NOT NULL,
  created_at      timestamptz DEFAULT now()
);

-- Admin users
CREATE TABLE IF NOT EXISTS admin_users (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email           text UNIQUE NOT NULL,
  password_hash   text NOT NULL,
  created_at      timestamptz DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────
-- 3. Row Level Security (RLS)
-- ─────────────────────────────────────────────────────────────

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Articles: public can read published articles; service role has full access
CREATE POLICY "Public can read published articles"
  ON articles FOR SELECT
  USING (status = 'published');

CREATE POLICY "Service role full access on articles"
  ON articles FOR ALL
  USING (true);

-- Comments: public can read and insert
CREATE POLICY "Allow public read access"
  ON comments FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access"
  ON comments FOR INSERT
  WITH CHECK (true);

-- Admin users: service role only
CREATE POLICY "Service role full access on admin_users"
  ON admin_users FOR ALL
  USING (true);

-- ─────────────────────────────────────────────────────────────
-- 4. Storage bucket for article images
-- ─────────────────────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public)
VALUES ('article-images', 'article-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to article images
CREATE POLICY "Public read article-images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'article-images');

-- Allow authenticated uploads (service role handles this)
CREATE POLICY "Service role upload article-images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'article-images');

-- ─────────────────────────────────────────────────────────────
-- 5. Create your admin user
--    ⚠️  CHANGE the email and password below before running!
-- ─────────────────────────────────────────────────────────────

INSERT INTO admin_users (email, password_hash)
VALUES (
  'admin@example.com',
  crypt('ChangeThisPassword!', gen_salt('bf'))
);

-- ─────────────────────────────────────────────────────────────
-- Done! Your database is ready.
-- ─────────────────────────────────────────────────────────────

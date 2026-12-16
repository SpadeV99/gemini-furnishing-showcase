-- =========================================================
-- Gemini Furnishing — Dedicated Supabase Schema
-- Run this once in Supabase Dashboard > SQL Editor
-- =========================================================

CREATE TABLE IF NOT EXISTS public.gemini_projects (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            TEXT NOT NULL,
  description      TEXT,
  category         TEXT NOT NULL DEFAULT 'ceiling',
  branch           TEXT DEFAULT 'Abulug Branch',
  location         TEXT,
  area_sqm         TEXT,
  image_url        TEXT,
  before_image_url TEXT,
  is_pinned        BOOLEAN DEFAULT false,
  completed_date   DATE,
  sort_order       INT DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.gemini_projects
  ADD COLUMN IF NOT EXISTS before_image_url TEXT;

-- Enable Row Level Security (RLS)
ALTER TABLE public.gemini_projects ENABLE ROW LEVEL SECURITY;

-- Public Read Access (Showcase visitors can view published Gemini installations)
DROP POLICY IF EXISTS "Gemini Public Read" ON public.gemini_projects;
CREATE POLICY "Gemini Public Read"
  ON public.gemini_projects
  FOR SELECT
  USING (true);

-- Strict Authenticated-Only Write Access (Only logged-in staff can manage projects)
DROP POLICY IF EXISTS "Gemini Admin Insert" ON public.gemini_projects;
CREATE POLICY "Gemini Admin Insert"
  ON public.gemini_projects
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Gemini Admin Update" ON public.gemini_projects;
CREATE POLICY "Gemini Admin Update"
  ON public.gemini_projects
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Gemini Admin Delete" ON public.gemini_projects;
CREATE POLICY "Gemini Admin Delete"
  ON public.gemini_projects
  FOR DELETE
  TO authenticated
  USING (true);

-- Adds extended task fields introduced in the CreateTaskModal redesign.
-- Run this in Supabase SQL Editor (or via `supabase db push`) before
-- using due time, category, color, or reminder features.

ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS due_time        TEXT,
  ADD COLUMN IF NOT EXISTS category        TEXT,
  ADD COLUMN IF NOT EXISTS color           TEXT,
  ADD COLUMN IF NOT EXISTS reminder_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS reminder_time   TEXT;

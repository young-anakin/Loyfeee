-- ============================================
-- Life Dashboard v2 - Schema Update
-- Run this in Supabase SQL Editor
-- This DROPS the old tables and creates new ones
-- ============================================

-- Drop old tables
DROP TABLE IF EXISTS points_log CASCADE;
DROP TABLE IF EXISTS workouts CASCADE;
DROP TABLE IF EXISTS savings CASCADE;
DROP TABLE IF EXISTS reminders CASCADE;
DROP TABLE IF EXISTS daily_streaks CASCADE;

-- Expenses (main spending tracker)
CREATE TABLE expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  amount NUMERIC NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'Other',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Budget categories with monthly limits
CREATE TABLE budget_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  monthly_limit NUMERIC NOT NULL DEFAULT 0,
  color TEXT DEFAULT '#6b7280'
);

-- Habit tracking (one row per day)
CREATE TABLE habit_days (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  gym BOOLEAN DEFAULT FALSE,
  chess BOOLEAN DEFAULT FALSE,
  budget_tracked BOOLEAN DEFAULT FALSE,
  notes TEXT DEFAULT ''
);

-- RLS
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_days ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access" ON expenses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access" ON budget_categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access" ON habit_days FOR ALL USING (true) WITH CHECK (true);

-- Indexes
CREATE INDEX idx_expenses_created ON expenses (created_at DESC);
CREATE INDEX idx_habits_date ON habit_days (date DESC);

-- Seed default budget categories
INSERT INTO budget_categories (name, monthly_limit, color) VALUES
  ('Food', 500, '#f59e0b'),
  ('Transport', 200, '#3b82f6'),
  ('Entertainment', 150, '#8b5cf6'),
  ('Shopping', 200, '#ec4899'),
  ('Bills', 800, '#ef4444'),
  ('Health', 100, '#10b981'),
  ('Other', 100, '#6b7280');

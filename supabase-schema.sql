-- ============================================
-- Life Dashboard - Supabase Schema
-- Run this in Supabase SQL Editor (left sidebar → SQL Editor)
-- ============================================

-- Points/XP Log
CREATE TABLE points_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('gym', 'savings', 'habits', 'other')),
  points INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workouts
CREATE TABLE workouts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_type TEXT NOT NULL DEFAULT 'Gym',
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Savings
CREATE TABLE savings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  amount NUMERIC NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'General',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reminders / Goals
CREATE TABLE reminders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  text TEXT NOT NULL,
  is_done BOOLEAN DEFAULT FALSE,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily Streaks
CREATE TABLE daily_streaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  gym_done BOOLEAN DEFAULT FALSE,
  savings_done BOOLEAN DEFAULT FALSE,
  points_earned INTEGER DEFAULT 0
);

-- ============================================
-- Row Level Security (RLS) - disable for now since no auth
-- We'll enable this later when you add login
-- ============================================

ALTER TABLE points_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_streaks ENABLE ROW LEVEL SECURITY;

-- Allow anonymous access (since this is personal, no auth yet)
CREATE POLICY "Allow all access" ON points_log FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access" ON workouts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access" ON savings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access" ON reminders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access" ON daily_streaks FOR ALL USING (true) WITH CHECK (true);

-- Indexes for performance
CREATE INDEX idx_points_created ON points_log (created_at DESC);
CREATE INDEX idx_workouts_created ON workouts (created_at DESC);
CREATE INDEX idx_savings_created ON savings (created_at DESC);
CREATE INDEX idx_streaks_date ON daily_streaks (date DESC);

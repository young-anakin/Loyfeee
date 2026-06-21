import { supabase } from './supabase';
import { PointsLog, Workout, SavingsEntry, Reminder, DailyStreak } from './types';

// ─── Points ───────────────────────────────────────────────────────────────────

export async function fetchPoints(): Promise<PointsLog[]> {
  const { data, error } = await supabase
    .from('points_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function addPoints(entry: Omit<PointsLog, 'id' | 'created_at'>): Promise<PointsLog | null> {
  const { data, error } = await supabase
    .from('points_log')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Workouts ─────────────────────────────────────────────────────────────────

export async function fetchWorkouts(): Promise<Workout[]> {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data || [];
}

export async function addWorkout(entry: Omit<Workout, 'id' | 'created_at'>): Promise<Workout | null> {
  const { data, error } = await supabase
    .from('workouts')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Savings ──────────────────────────────────────────────────────────────────

export async function fetchSavings(): Promise<SavingsEntry[]> {
  const { data, error } = await supabase
    .from('savings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function addSaving(entry: Omit<SavingsEntry, 'id' | 'created_at'>): Promise<SavingsEntry | null> {
  const { data, error } = await supabase
    .from('savings')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Reminders ────────────────────────────────────────────────────────────────

export async function fetchReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addReminder(entry: Omit<Reminder, 'id' | 'created_at'>): Promise<Reminder | null> {
  const { data, error } = await supabase
    .from('reminders')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleReminder(id: string, is_done: boolean): Promise<void> {
  const { error } = await supabase
    .from('reminders')
    .update({ is_done })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteReminder(id: string): Promise<void> {
  const { error } = await supabase
    .from('reminders')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// ─── Streaks ──────────────────────────────────────────────────────────────────

export async function fetchStreaks(): Promise<DailyStreak[]> {
  const { data, error } = await supabase
    .from('daily_streaks')
    .select('*')
    .order('date', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data || [];
}

export async function logDay(entry: Omit<DailyStreak, 'id'>): Promise<DailyStreak | null> {
  const { data, error } = await supabase
    .from('daily_streaks')
    .upsert(entry, { onConflict: 'date' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Stats helpers ────────────────────────────────────────────────────────────

export function calculateLevel(totalPoints: number): number {
  // Every 100 points = 1 level, with increasing difficulty
  return Math.floor(Math.sqrt(totalPoints / 50)) + 1;
}

export function pointsForNextLevel(currentLevel: number): number {
  return (currentLevel * currentLevel) * 50;
}

export function calculateStreak(streaks: DailyStreak[]): { current: number; longest: number } {
  if (streaks.length === 0) return { current: 0, longest: 0 };

  let current = 0;
  let longest = 0;
  let tempStreak = 0;

  const sorted = [...streaks].sort((a, b) => b.date.localeCompare(a.date));

  for (let i = 0; i < sorted.length; i++) {
    const expectedDate = new Date();
    expectedDate.setDate(expectedDate.getDate() - i);
    const expected = expectedDate.toISOString().slice(0, 10);

    if (sorted[i]?.date === expected && (sorted[i].gym_done || sorted[i].savings_done)) {
      tempStreak++;
    } else {
      break;
    }
  }
  current = tempStreak;

  // Calculate longest
  tempStreak = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].gym_done || sorted[i].savings_done) {
      tempStreak++;
      longest = Math.max(longest, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  return { current, longest };
}

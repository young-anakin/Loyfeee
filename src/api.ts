import { supabase } from './supabase';
import { Expense, BudgetCategory, HabitDay, JournalEntry } from './types';

// ─── Expenses ─────────────────────────────────────────────────────────────────

export async function fetchExpenses(): Promise<Expense[]> {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return data || [];
}

export async function addExpense(entry: Omit<Expense, 'id' | 'created_at'>): Promise<Expense | null> {
  const { data, error } = await supabase
    .from('expenses')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase.from('expenses').delete().eq('id', id);
  if (error) throw error;
}

// ─── Budget Categories ────────────────────────────────────────────────────────

export async function fetchBudgets(): Promise<BudgetCategory[]> {
  const { data, error } = await supabase
    .from('budget_categories')
    .select('*')
    .order('name');
  if (error) throw error;
  return data || [];
}

export async function upsertBudget(entry: Omit<BudgetCategory, 'id'>): Promise<BudgetCategory | null> {
  const { data, error } = await supabase
    .from('budget_categories')
    .upsert(entry, { onConflict: 'name' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Habit Days ───────────────────────────────────────────────────────────────

export async function fetchHabits(days: number = 30): Promise<HabitDay[]> {
  const { data, error } = await supabase
    .from('habit_days')
    .select('*')
    .order('date', { ascending: false })
    .limit(days);
  if (error) throw error;
  return data || [];
}

export async function toggleHabit(date: string, field: 'gym' | 'chess' | 'budget_tracked', value: boolean): Promise<void> {
  // Try to update existing
  const { data: existing } = await supabase
    .from('habit_days')
    .select('id')
    .eq('date', date)
    .single();

  if (existing) {
    const { error } = await supabase
      .from('habit_days')
      .update({ [field]: value })
      .eq('date', date);
    if (error) throw error;
  } else {
    const newDay: Omit<HabitDay, 'id'> = {
      date,
      gym: field === 'gym' ? value : false,
      chess: field === 'chess' ? value : false,
      budget_tracked: field === 'budget_tracked' ? value : false,
      notes: '',
    };
    const { error } = await supabase
      .from('habit_days')
      .insert(newDay);
    if (error) throw error;
  }
}

// ─── Journal ──────────────────────────────────────────────────────────────────

export async function fetchJournalEntries(): Promise<JournalEntry[]> {
  const { data, error } = await supabase
    .from('journal')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(52);
  if (error) throw error;
  return data || [];
}

export async function addJournalEntry(entry: Omit<JournalEntry, 'id' | 'created_at'>): Promise<JournalEntry | null> {
  const { data, error } = await supabase
    .from('journal')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const { error } = await supabase.from('journal').delete().eq('id', id);
  if (error) throw error;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getStreakCount(habits: HabitDay[], field: 'gym' | 'chess' | 'budget_tracked'): number {
  const sorted = [...habits].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < sorted.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    const expectedStr = expected.toISOString().slice(0, 10);

    if (sorted[i]?.date === expectedStr && sorted[i][field]) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getMonthlySpending(expenses: Expense[]): number {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  return expenses
    .filter(e => new Date(e.created_at) >= startOfMonth)
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getSpendingByCategory(expenses: Expense[]): Record<string, number> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthly = expenses.filter(e => new Date(e.created_at) >= startOfMonth);

  const byCategory: Record<string, number> = {};
  for (const e of monthly) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  }
  return byCategory;
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  created_at: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  monthly_limit: number;
  color: string;
}

export interface HabitDay {
  id: string;
  date: string;
  gym: boolean;
  chess: boolean;
  budget_tracked: boolean;
  notes: string;
}

export interface JournalEntry {
  id: string;
  week_label: string;
  wins: string;
  vibes: 'great' | 'good' | 'mid' | 'rough';
  created_at: string;
}

export interface ChessFact {
  fact: string;
  category: 'opening' | 'tactic' | 'history' | 'tip';
}

export interface SavingTip {
  tip: string;
  category: 'mindset' | 'practical' | 'investing';
}

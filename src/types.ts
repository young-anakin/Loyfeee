export interface PointsLog {
  id: string;
  category: 'gym' | 'savings' | 'habits' | 'other';
  points: number;
  description: string;
  created_at: string;
}

export interface Workout {
  id: string;
  workout_type: string;
  duration_minutes: number;
  notes: string;
  created_at: string;
}

export interface SavingsEntry {
  id: string;
  amount: number;
  category: string;
  description: string;
  created_at: string;
}

export interface Reminder {
  id: string;
  text: string;
  is_done: boolean;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
}

export interface DailyStreak {
  id: string;
  date: string;
  gym_done: boolean;
  savings_done: boolean;
  points_earned: number;
}

export interface UserStats {
  total_points: number;
  current_streak: number;
  longest_streak: number;
  level: number;
  workouts_this_week: number;
  savings_this_month: number;
}

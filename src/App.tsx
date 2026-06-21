import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  fetchPoints, addPoints,
  fetchWorkouts, addWorkout,
  fetchSavings, addSaving,
  fetchReminders, addReminder, toggleReminder, deleteReminder,
  fetchStreaks,
  calculateLevel, pointsForNextLevel, calculateStreak
} from './api';
import { PointsLog, Workout, SavingsEntry, Reminder, DailyStreak } from './types';

const MOTIVATIONAL_QUOTES = [
  "The pain you feel today will be the strength you feel tomorrow.",
  "Small daily improvements over time lead to stunning results.",
  "Discipline is choosing between what you want now and what you want most.",
  "You don't have to be extreme, just consistent.",
  "The best investment you can make is in yourself.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Your future self will thank you.",
  "It's not about being the best. It's about being better than you were yesterday.",
  "Money looks better in the bank than on your feet.",
  "The gym is the cheapest therapy you'll ever find.",
];

export default function App() {
  const [points, setPoints] = useState<PointsLog[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [savings, setSavings] = useState<SavingsEntry[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [streaks, setStreaks] = useState<DailyStreak[]>([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('life-dashboard-theme');
    return (saved === 'light') ? 'light' : 'dark';
  });
  const [activeModal, setActiveModal] = useState<'workout' | 'saving' | 'reminder' | null>(null);
  const [quote] = useState(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('life-dashboard-theme', theme);
  }, [theme]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [p, w, s, r, st] = await Promise.all([
        fetchPoints(), fetchWorkouts(), fetchSavings(), fetchReminders(), fetchStreaks()
      ]);
      setPoints(p);
      setWorkouts(w);
      setSavings(s);
      setReminders(r);
      setStreaks(st);
    } catch (err) {
      console.error('Failed to load data:', err);
    }
    setLoading(false);
  }

  // Computed stats
  const totalPoints = points.reduce((sum, p) => sum + p.points, 0);
  const level = calculateLevel(totalPoints);
  const nextLevelPoints = pointsForNextLevel(level);
  const prevLevelPoints = pointsForNextLevel(level - 1);
  const levelProgress = ((totalPoints - prevLevelPoints) / (nextLevelPoints - prevLevelPoints)) * 100;
  const { current: currentStreak, longest: longestStreak } = calculateStreak(streaks);

  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const workoutsThisWeek = workouts.filter(w => new Date(w.created_at) >= startOfWeek).length;

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const savingsThisMonth = savings
    .filter(s => new Date(s.created_at) >= startOfMonth)
    .reduce((sum, s) => sum + s.amount, 0);

  // Points trend for chart (last 14 days)
  const pointsByDay = getPointsByDay(points, 14);

  async function handleLogWorkout(type: string, duration: number, notes: string) {
    const workout = await addWorkout({ workout_type: type, duration_minutes: duration, notes });
    if (workout) {
      setWorkouts(prev => [workout, ...prev]);
      const pts = await addPoints({ category: 'gym', points: 10, description: `Workout: ${type}` });
      if (pts) setPoints(prev => [pts, ...prev]);
    }
    setActiveModal(null);
  }

  async function handleLogSaving(amount: number, category: string, description: string) {
    const entry = await addSaving({ amount, category, description });
    if (entry) {
      setSavings(prev => [entry, ...prev]);
      const pts = await addPoints({ category: 'savings', points: Math.floor(amount / 10), description: `Saved $${amount}` });
      if (pts) setPoints(prev => [pts, ...prev]);
    }
    setActiveModal(null);
  }

  async function handleAddReminder(text: string, priority: 'low' | 'medium' | 'high') {
    const entry = await addReminder({ text, is_done: false, priority });
    if (entry) setReminders(prev => [entry, ...prev]);
    setActiveModal(null);
  }

  async function handleToggleReminder(id: string, done: boolean) {
    await toggleReminder(id, done);
    setReminders(prev => prev.map(r => r.id === id ? { ...r, is_done: done } : r));
    if (done) {
      const pts = await addPoints({ category: 'habits', points: 5, description: 'Completed a reminder' });
      if (pts) setPoints(prev => [pts, ...prev]);
    }
  }

  async function handleDeleteReminder(id: string) {
    await deleteReminder(id);
    setReminders(prev => prev.filter(r => r.id !== id));
  }

  if (loading) {
    return (
      <div className="container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <h1 className="header-title">Life Dashboard</h1>
          <span className="header-subtitle">Level up every day</span>
        </div>
        <div className="header-right">
          <button
            className="theme-toggle"
            onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      {/* Motivational Quote */}
      <div className="quote-banner">
        <span className="quote-icon">💭</span>
        <p className="quote-text">{quote}</p>
      </div>

      {/* Level & XP Bar */}
      <div className="level-card">
        <div className="level-info">
          <span className="level-badge">LVL {level}</span>
          <span className="level-xp">{totalPoints} XP</span>
          <span className="level-next">{nextLevelPoints - totalPoints} XP to next level</span>
        </div>
        <div className="xp-bar">
          <div className="xp-bar-fill" style={{ width: `${Math.min(100, levelProgress)}%` }}></div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card stat-streak">
          <span className="stat-emoji">🔥</span>
          <span className="stat-value">{currentStreak}</span>
          <span className="stat-label">Day Streak</span>
          <span className="stat-sub">Best: {longestStreak}</span>
        </div>
        <div className="stat-card stat-gym">
          <span className="stat-emoji">💪</span>
          <span className="stat-value">{workoutsThisWeek}</span>
          <span className="stat-label">Workouts This Week</span>
          <span className="stat-sub">{workouts.length} total</span>
        </div>
        <div className="stat-card stat-savings">
          <span className="stat-emoji">💰</span>
          <span className="stat-value">${savingsThisMonth.toLocaleString()}</span>
          <span className="stat-label">Saved This Month</span>
          <span className="stat-sub">${savings.reduce((s, e) => s + e.amount, 0).toLocaleString()} total</span>
        </div>
        <div className="stat-card stat-points">
          <span className="stat-emoji">⚡</span>
          <span className="stat-value">{totalPoints}</span>
          <span className="stat-label">Total XP</span>
          <span className="stat-sub">Level {level}</span>
        </div>
      </div>

      {/* Points Trend Chart */}
      {pointsByDay.length > 1 && (
        <div className="chart-card">
          <h3 className="card-title">XP Earned (Last 14 Days)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={pointsByDay}>
              <defs>
                <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="var(--color-text-secondary)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--color-text-secondary)" />
              <Tooltip
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Area
                type="monotone"
                dataKey="points"
                stroke="var(--color-primary)"
                strokeWidth={2}
                fill="url(#xpGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Action Buttons */}
      <div className="actions-row">
        <button className="action-btn action-gym" onClick={() => setActiveModal('workout')}>
          <span>💪</span> Log Workout
        </button>
        <button className="action-btn action-save" onClick={() => setActiveModal('saving')}>
          <span>💰</span> Log Savings
        </button>
        <button className="action-btn action-remind" onClick={() => setActiveModal('reminder')}>
          <span>📌</span> Add Reminder
        </button>
      </div>

      {/* Two Column Layout: Recent Activity + Reminders */}
      <div className="two-col">
        {/* Recent Activity */}
        <div className="card">
          <h3 className="card-title">Recent Activity</h3>
          <div className="activity-list">
            {points.slice(0, 10).map(p => (
              <div key={p.id} className="activity-item">
                <span className="activity-icon">
                  {p.category === 'gym' ? '💪' : p.category === 'savings' ? '💰' : p.category === 'habits' ? '✅' : '⚡'}
                </span>
                <div className="activity-info">
                  <span className="activity-desc">{p.description}</span>
                  <span className="activity-time">{timeAgo(p.created_at)}</span>
                </div>
                <span className="activity-points">+{p.points} XP</span>
              </div>
            ))}
            {points.length === 0 && (
              <p className="empty-state">No activity yet. Start logging!</p>
            )}
          </div>
        </div>

        {/* Reminders */}
        <div className="card">
          <h3 className="card-title">Reminders & Goals</h3>
          <div className="reminders-list">
            {reminders.map(r => (
              <div key={r.id} className={`reminder-item ${r.is_done ? 'reminder-done' : ''} priority-${r.priority}`}>
                <button
                  className="reminder-check"
                  onClick={() => handleToggleReminder(r.id, !r.is_done)}
                >
                  {r.is_done ? '✓' : '○'}
                </button>
                <span className="reminder-text">{r.text}</span>
                <button className="reminder-delete" onClick={() => handleDeleteReminder(r.id)}>✕</button>
              </div>
            ))}
            {reminders.length === 0 && (
              <p className="empty-state">No reminders yet. Add one!</p>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal === 'workout' && (
        <WorkoutModal onSave={handleLogWorkout} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'saving' && (
        <SavingModal onSave={handleLogSaving} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'reminder' && (
        <ReminderModal onSave={handleAddReminder} onClose={() => setActiveModal(null)} />
      )}
    </div>
  );
}

// ─── Modals ───────────────────────────────────────────────────────────────────

function WorkoutModal({ onSave, onClose }: { onSave: (type: string, duration: number, notes: string) => void; onClose: () => void }) {
  const [type, setType] = useState('Gym');
  const [duration, setDuration] = useState(60);
  const [notes, setNotes] = useState('');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Log Workout</h3>
        <div className="modal-field">
          <label>Type</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option>Gym</option>
            <option>Running</option>
            <option>Swimming</option>
            <option>Cycling</option>
            <option>Sports</option>
            <option>Other</option>
          </select>
        </div>
        <div className="modal-field">
          <label>Duration (minutes)</label>
          <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} min={1} />
        </div>
        <div className="modal-field">
          <label>Notes (optional)</label>
          <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="How'd it go?" />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(type, duration, notes)}>
            Log (+10 XP)
          </button>
        </div>
      </div>
    </div>
  );
}

function SavingModal({ onSave, onClose }: { onSave: (amount: number, category: string, description: string) => void; onClose: () => void }) {
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Log Savings</h3>
        <div className="modal-field">
          <label>Amount ($)</label>
          <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} min={1} />
        </div>
        <div className="modal-field">
          <label>Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option>General</option>
            <option>Emergency Fund</option>
            <option>Investment</option>
            <option>Vacation</option>
            <option>Big Purchase</option>
          </select>
        </div>
        <div className="modal-field">
          <label>Description (optional)</label>
          <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="What's this for?" />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(amount, category, description)}>
            Save (+{Math.floor(amount / 10)} XP)
          </button>
        </div>
      </div>
    </div>
  );
}

function ReminderModal({ onSave, onClose }: { onSave: (text: string, priority: 'low' | 'medium' | 'high') => void; onClose: () => void }) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Add Reminder</h3>
        <div className="modal-field">
          <label>What do you need to remember?</label>
          <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="e.g., Meal prep on Sunday" autoFocus />
        </div>
        <div className="modal-field">
          <label>Priority</label>
          <select value={priority} onChange={e => setPriority(e.target.value as 'low' | 'medium' | 'high')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => text && onSave(text, priority)}>Add</button>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getPointsByDay(points: PointsLog[], days: number): { date: string; points: number }[] {
  const result: { date: string; points: number }[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayPoints = points
      .filter(p => p.created_at.slice(0, 10) === dateStr)
      .reduce((sum, p) => sum + p.points, 0);
    result.push({ date: dateStr.slice(5), points: dayPoints });
  }

  return result;
}

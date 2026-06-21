import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  fetchExpenses, addExpense, deleteExpense,
  fetchBudgets, fetchHabits, toggleHabit,
  getStreakCount, getMonthlySpending, getSpendingByCategory
} from './api';
import { Expense, BudgetCategory, HabitDay } from './types';
import { getDailyContent } from './content';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#f59e0b',
  Transport: '#3b82f6',
  Entertainment: '#8b5cf6',
  Shopping: '#ec4899',
  Bills: '#ef4444',
  Health: '#10b981',
  Other: '#6b7280',
};

const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Other'];

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [, setBudgets] = useState<BudgetCategory[]>([]);
  const [habits, setHabits] = useState<HabitDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('life-dashboard-theme');
    return (saved === 'light') ? 'light' : 'dark';
  });
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'spending' | 'habits'>('overview');

  const today = new Date().toISOString().slice(0, 10);
  const { chessFact, savingTip, workoutIdea } = getDailyContent(today);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('life-dashboard-theme', theme);
  }, [theme]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [e, b, h] = await Promise.all([fetchExpenses(), fetchBudgets(), fetchHabits()]);
      setExpenses(e);
      setBudgets(b);
      setHabits(h);
    } catch (err) {
      console.error('Load error:', err);
    }
    setLoading(false);
  }

  async function handleAddExpense(amount: number, category: string, description: string) {
    const entry = await addExpense({ amount, category, description });
    if (entry) setExpenses(prev => [entry, ...prev]);
    setShowExpenseModal(false);
  }

  async function handleDeleteExpense(id: string) {
    await deleteExpense(id);
    setExpenses(prev => prev.filter(e => e.id !== id));
  }

  async function handleToggleHabit(field: 'gym' | 'chess' | 'budget_tracked') {
    const todayHabit = habits.find(h => h.date === today);
    const newValue = !(todayHabit?.[field] ?? false);
    await toggleHabit(today, field, newValue);

    // Update local state
    if (todayHabit) {
      setHabits(prev => prev.map(h => h.date === today ? { ...h, [field]: newValue } : h));
    } else {
      const newDay: HabitDay = {
        id: crypto.randomUUID(),
        date: today,
        gym: field === 'gym' ? newValue : false,
        chess: field === 'chess' ? newValue : false,
        budget_tracked: field === 'budget_tracked' ? newValue : false,
        notes: '',
      };
      setHabits(prev => [newDay, ...prev]);
    }
  }

  const monthlySpending = getMonthlySpending(expenses);
  const spendingByCategory = getSpendingByCategory(expenses);
  const todayHabit = habits.find(h => h.date === today);
  const gymStreak = getStreakCount(habits, 'gym');
  const chessStreak = getStreakCount(habits, 'chess');

  if (loading) {
    return (
      <div className="container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <h1 className="header-title">Loyfe</h1>
          <span className="header-date">{formatDate(today)}</span>
        </div>
        <button
          className="theme-toggle"
          onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      {/* Navigation Tabs */}
      <nav className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'tab-active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={`tab ${activeTab === 'spending' ? 'tab-active' : ''}`} onClick={() => setActiveTab('spending')}>Spending</button>
        <button className={`tab ${activeTab === 'habits' ? 'tab-active' : ''}`} onClick={() => setActiveTab('habits')}>Habits</button>
      </nav>

      {activeTab === 'overview' && (
        <OverviewTab
          todayHabit={todayHabit}
          onToggleHabit={handleToggleHabit}
          gymStreak={gymStreak}
          chessStreak={chessStreak}
          monthlySpending={monthlySpending}
          chessFact={chessFact}
          savingTip={savingTip}
          workoutIdea={workoutIdea}
        />
      )}

      {activeTab === 'spending' && (
        <SpendingTab
          expenses={expenses}
          spendingByCategory={spendingByCategory}
          monthlySpending={monthlySpending}
          onAdd={() => setShowExpenseModal(true)}
          onDelete={handleDeleteExpense}
        />
      )}

      {activeTab === 'habits' && (
        <HabitsTab habits={habits} />
      )}

      {showExpenseModal && (
        <ExpenseModal onSave={handleAddExpense} onClose={() => setShowExpenseModal(false)} />
      )}
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({ todayHabit, onToggleHabit, gymStreak, chessStreak, monthlySpending, chessFact, savingTip, workoutIdea }: {
  todayHabit: HabitDay | undefined;
  onToggleHabit: (field: 'gym' | 'chess' | 'budget_tracked') => void;
  gymStreak: number;
  chessStreak: number;
  monthlySpending: number;
  chessFact: { fact: string; category: string };
  savingTip: { tip: string; category: string };
  workoutIdea: string;
}) {
  return (
    <div className="tab-content">
      {/* Today's Check-in */}
      <div className="card">
        <h3 className="card-title">Today's Check-in</h3>
        <div className="checkin-grid">
          <button
            className={`checkin-item ${todayHabit?.gym ? 'checkin-done' : ''}`}
            onClick={() => onToggleHabit('gym')}
          >
            <span className="checkin-emoji">🏋️</span>
            <span className="checkin-label">Moved</span>
            {gymStreak > 0 && <span className="checkin-streak">{gymStreak}d</span>}
          </button>
          <button
            className={`checkin-item ${todayHabit?.chess ? 'checkin-done' : ''}`}
            onClick={() => onToggleHabit('chess')}
          >
            <span className="checkin-emoji">♟️</span>
            <span className="checkin-label">Chess</span>
            {chessStreak > 0 && <span className="checkin-streak">{chessStreak}d</span>}
          </button>
          <button
            className={`checkin-item ${todayHabit?.budget_tracked ? 'checkin-done' : ''}`}
            onClick={() => onToggleHabit('budget_tracked')}
          >
            <span className="checkin-emoji">📊</span>
            <span className="checkin-label">Tracked</span>
          </button>
        </div>
      </div>

      {/* Monthly Spending Quick Stat */}
      <div className="card card-compact">
        <div className="quick-stat">
          <span className="quick-stat-label">Spent this month</span>
          <span className="quick-stat-value">${monthlySpending.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Daily Nuggets */}
      <div className="nuggets">
        <div className="nugget nugget-chess">
          <span className="nugget-icon">♟️</span>
          <div className="nugget-content">
            <span className="nugget-tag">Chess — {chessFact.category}</span>
            <p className="nugget-text">{chessFact.fact}</p>
          </div>
        </div>

        <div className="nugget nugget-money">
          <span className="nugget-icon">💡</span>
          <div className="nugget-content">
            <span className="nugget-tag">Money tip — {savingTip.category}</span>
            <p className="nugget-text">{savingTip.tip}</p>
          </div>
        </div>

        <div className="nugget nugget-gym">
          <span className="nugget-icon">🏃</span>
          <div className="nugget-content">
            <span className="nugget-tag">Low-key movement</span>
            <p className="nugget-text">{workoutIdea}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Spending Tab ─────────────────────────────────────────────────────────────

function SpendingTab({ expenses, spendingByCategory, monthlySpending, onAdd, onDelete }: {
  expenses: Expense[];
  spendingByCategory: Record<string, number>;
  monthlySpending: number;
  onAdd: () => void;
  onDelete: (id: string) => void;
}) {
  const pieData = Object.entries(spendingByCategory).map(([name, value]) => ({ name, value }));

  return (
    <div className="tab-content">
      {/* Budget Overview */}
      <div className="card">
        <div className="spending-header">
          <div>
            <h3 className="card-title">This Month</h3>
            <span className="spending-total">${monthlySpending.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <button className="btn btn-primary" onClick={onAdd}>+ Add Expense</button>
        </div>

        {/* Pie Chart */}
        {pieData.length > 0 && (
          <div className="pie-section">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`$${value.toFixed(2)}`]}
                  contentStyle={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {pieData.map(d => (
                <span key={d.name} className="legend-item">
                  <span className="legend-dot" style={{ background: CATEGORY_COLORS[d.name] || '#6b7280' }}></span>
                  {d.name}: ${d.value.toFixed(0)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Category Breakdown Bars */}
      <div className="card">
        <h3 className="card-title">By Category</h3>
        <div className="category-bars">
          {DEFAULT_CATEGORIES.map(cat => {
            const spent = spendingByCategory[cat] || 0;
            const pct = monthlySpending > 0 ? (spent / monthlySpending) * 100 : 0;
            if (spent === 0) return null;
            return (
              <div key={cat} className="cat-bar-row">
                <span className="cat-bar-label">{cat}</span>
                <div className="cat-bar-track">
                  <div className="cat-bar-fill" style={{ width: `${pct}%`, background: CATEGORY_COLORS[cat] }}></div>
                </div>
                <span className="cat-bar-amount">${spent.toFixed(0)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="card">
        <h3 className="card-title">Recent Expenses</h3>
        <div className="expense-list">
          {expenses.slice(0, 20).map(e => (
            <div key={e.id} className="expense-item">
              <div className="expense-cat-dot" style={{ background: CATEGORY_COLORS[e.category] || '#6b7280' }}></div>
              <div className="expense-info">
                <span className="expense-desc">{e.description || e.category}</span>
                <span className="expense-meta">{e.category} · {timeAgo(e.created_at)}</span>
              </div>
              <span className="expense-amount">-${e.amount.toFixed(2)}</span>
              <button className="expense-delete" onClick={() => onDelete(e.id)}>✕</button>
            </div>
          ))}
          {expenses.length === 0 && (
            <p className="empty-state">No expenses logged yet. Start tracking!</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Habits Tab ───────────────────────────────────────────────────────────────

function HabitsTab({ habits }: { habits: HabitDay[] }) {
  // Build last 28 days grid
  const days: { date: string; habit?: HabitDay }[] = [];
  const now = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    days.push({ date: dateStr, habit: habits.find(h => h.date === dateStr) });
  }

  return (
    <div className="tab-content">
      <div className="card">
        <h3 className="card-title">Last 28 Days</h3>
        <div className="habit-grid-section">
          <HabitRow label="🏋️ Movement" days={days} field="gym" />
          <HabitRow label="♟️ Chess" days={days} field="chess" />
          <HabitRow label="📊 Budget" days={days} field="budget_tracked" />
        </div>
      </div>

      {/* Streaks */}
      <div className="card">
        <h3 className="card-title">Streaks</h3>
        <div className="streaks-list">
          <div className="streak-row">
            <span>🏋️ Movement</span>
            <span className="streak-count">{getStreakCount(habits, 'gym')} days</span>
          </div>
          <div className="streak-row">
            <span>♟️ Chess</span>
            <span className="streak-count">{getStreakCount(habits, 'chess')} days</span>
          </div>
          <div className="streak-row">
            <span>📊 Budget tracked</span>
            <span className="streak-count">{getStreakCount(habits, 'budget_tracked')} days</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function HabitRow({ label, days, field }: { label: string; days: { date: string; habit?: HabitDay }[]; field: 'gym' | 'chess' | 'budget_tracked' }) {
  return (
    <div className="habit-row">
      <span className="habit-row-label">{label}</span>
      <div className="habit-dots">
        {days.map(d => (
          <div
            key={d.date}
            className={`habit-dot ${d.habit?.[field] ? 'habit-dot-done' : ''}`}
            title={d.date}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Expense Modal ────────────────────────────────────────────────────────────

function ExpenseModal({ onSave, onClose }: { onSave: (amount: number, category: string, description: string) => void; onClose: () => void }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Add Expense</h3>
        <div className="modal-field">
          <label>Amount ($)</label>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0.00"
            autoFocus
          />
        </div>
        <div className="modal-field">
          <label>Category</label>
          <div className="category-picker">
            {DEFAULT_CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`cat-chip ${category === cat ? 'cat-chip-active' : ''}`}
                style={{ '--chip-color': CATEGORY_COLORS[cat] } as React.CSSProperties}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="modal-field">
          <label>What was it for?</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Coffee, groceries, uber..."
          />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => amount && onSave(parseFloat(amount), category, description)}
          >
            Add
          </button>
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

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

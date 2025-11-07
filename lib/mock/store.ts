"use client"

type Profile = {
  id: string
  currency: string
  focus?: string
  onboarding_complete?: boolean
  xp?: number
  coins?: number
  streak?: number
  total_savings?: number
  total_debt?: number
  net_worth?: number
  cash_balance?: number
}

type Goal = {
  user_id: string
  name: string
  target_amount: number
  current_amount: number
}

type Debt = { user_id: string; total: number; remaining: number }

type Expense = {
  id: string
  user_id: string
  amount: number
  category: string
  note?: string
  created_at: string // ISO
}

type MockDB = {
  profiles: Record<string, Profile>
  goals: Record<string, Goal>
  debts: Record<string, Debt>
  expenses: Record<string, Expense[]>
  netWorthHistory: Record<string, { date: string; value: number }[]>
  badges: Record<string, string[]>
}

const KEY = 'stride_mock_db'

function getDB(): MockDB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      // Backwards compatibility for earlier shapes
      if (!parsed.profiles) parsed.profiles = {}
      if (!parsed.goals) parsed.goals = {}
      if (!parsed.debts) parsed.debts = {}
      if (!parsed.expenses) parsed.expenses = {}
      if (!parsed.netWorthHistory) parsed.netWorthHistory = {}
      if (!parsed.badges) parsed.badges = {}
      return parsed as MockDB
    }
  } catch {}
  return { profiles: {}, goals: {}, debts: {}, expenses: {}, netWorthHistory: {}, badges: {} }
}

function setDB(db: MockDB) {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch {}
}

export function upsertProfile(userId: string, patch: Partial<Profile>) {
  const db = getDB()
  const before: Profile = db.profiles[userId] ?? {
    id: userId,
    currency: 'USD',
    focus: undefined,
    onboarding_complete: false,
    xp: 0,
    coins: 0,
    streak: 0,
    total_savings: 0,
    total_debt: 0,
    net_worth: 0,
  }
  db.profiles[userId] = { ...before, ...patch, id: userId }
  setDB(db)
}

export function getProfile(userId: string): Profile | undefined {
  return getDB().profiles[userId]
}

export function upsertGoal(userId: string, goal: Omit<Goal, 'user_id' | 'current_amount'>) {
  const db = getDB()
  db.goals[userId] = { user_id: userId, current_amount: 0, ...goal }
  setDB(db)
}

export function getGoal(userId: string): Goal | undefined {
  return getDB().goals[userId]
}

export function setDebt(userId: string, total: number) {
  const db = getDB()
  db.debts[userId] = { user_id: userId, total, remaining: total }
  setDB(db)
}

export function getDebt(userId: string): Debt | undefined {
  return getDB().debts[userId]
}

export function addSavings(userId: string, amount: number) {
  const db = getDB()
  const g = db.goals[userId]
  if (!g) return
  const inc = Math.max(0, Number(amount) || 0)
  g.current_amount = Math.max(0, g.current_amount + inc)
  const p = db.profiles[userId] ?? { id: userId, currency: 'USD' } as Profile
  p.total_savings = (p.total_savings ?? 0) + inc
  db.profiles[userId] = p
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('savings:update'))
}

export function addDebtPayment(userId: string, amount: number) {
  const db = getDB()
  const d = db.debts[userId]
  if (!d) return
  const pay = Math.max(0, Number(amount) || 0)
  d.remaining = Math.max(0, d.remaining - pay)
  const p = db.profiles[userId] ?? { id: userId, currency: 'USD' } as Profile
  p.total_debt = d.remaining
  db.profiles[userId] = p
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('debt:update'))
}

export function addExpense(userId: string, expense: Omit<Expense, 'id' | 'user_id' | 'created_at'> & { created_at?: string }) {
  const db = getDB()
  const list = db.expenses[userId] ?? []
  const e: Expense = {
    id: Math.random().toString(36).slice(2),
    user_id: userId,
    amount: Math.max(0, Number(expense.amount) || 0),
    category: expense.category,
    note: expense.note,
    created_at: expense.created_at ?? new Date().toISOString(),
  }
  db.expenses[userId] = [e, ...list].slice(0, 200)
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('expenses:update'))
}

export function getRecentExpenses(userId: string, limit = 10): Expense[] {
  const db = getDB()
  return (db.expenses[userId] ?? []).slice(0, limit)
}

export function getAllExpenses(userId: string): Expense[] {
  const db = getDB()
  return db.expenses[userId] ?? []
}

export function getCashBalance(userId: string): number {
  const db = getDB()
  const p = db.profiles[userId]
  return p?.cash_balance ?? 0
}

export function setCashBalance(userId: string, amount: number) {
  const db = getDB()
  const p = db.profiles[userId] ?? ({ id: userId, currency: 'USD' } as Profile)
  p.cash_balance = Math.round((Number(amount) || 0) * 100) / 100
  db.profiles[userId] = p
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cash:update'))
}

export function setNetWorth(userId: string, value: number) {
  const db = getDB()
  const p = db.profiles[userId] ?? ({ id: userId, currency: 'USD' } as Profile)
  p.net_worth = Math.round((Number(value) || 0) * 100) / 100
  db.profiles[userId] = p
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('networth:update', { detail: p.net_worth }))
}

export function getNetWorth(userId: string): number {
  const db = getDB()
  const p = db.profiles[userId]
  return p?.net_worth ?? 0
}

export function getNetWorthHistory(userId: string): { date: string; value: number }[] {
  const db = getDB()
  return db.netWorthHistory[userId] ?? []
}

export function recordNetWorthSnapshot(userId: string, date: string, value: number) {
  const db = getDB()
  const list = db.netWorthHistory[userId] ?? []
  const rounded = Math.round((Number(value) || 0) * 100) / 100
  const idx = list.findIndex((x) => x.date === date)
  if (idx >= 0) list[idx] = { date, value: rounded }
  else list.unshift({ date, value: rounded })
  db.netWorthHistory[userId] = list.slice(0, 60)
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('networth:history'))
}

// Badges APIs
export function getUnlockedBadges(userId: string): string[] {
  const db = getDB()
  return db.badges[userId] ?? []
}

export function unlockBadgeId(userId: string, badgeId: string) {
  const db = getDB()
  const list = db.badges[userId] ?? []
  if (!list.includes(badgeId)) {
    db.badges[userId] = [badgeId, ...list].slice(0, 200)
    setDB(db)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('badges:update'))
      window.dispatchEvent(new CustomEvent('badge:unlock', { detail: { id: badgeId } }))
    }
  }
}

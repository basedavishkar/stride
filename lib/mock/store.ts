"use client"

import {
  recordDebtPaymentHighlight,
  recordFriendHighlight,
  recordNetWorthHighlight,
  recordSavingsHighlight,
} from '@/lib/mock/highlights'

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
  unlocked_cosmetics?: string[]
  tower_skin?: string
  sprite_mood?: string
  xp_trail?: string
  display_name?: string
  avatar?: string
}

export type FriendInvite = {
  code: string
  inviter_id: string
  inviter_name: string
  created_at: string
}

export type FriendConnection = {
  friend_id: string
  friend_name: string
  since: string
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
  friends: Record<string, FriendConnection[]>
  friendInvites: Record<string, FriendInvite>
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
      if (!parsed.friends) parsed.friends = {}
      if (!parsed.friendInvites) parsed.friendInvites = {}
      return parsed as MockDB
    }
  } catch {}
  return { profiles: {}, goals: {}, debts: {}, expenses: {}, netWorthHistory: {}, badges: {}, friends: {}, friendInvites: {} }
}

function setDB(db: MockDB) {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch {}
}

function emit(name: string, detail?: any) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(name, { detail }))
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
    unlocked_cosmetics: [],
    tower_skin: 'tower-classic',
    sprite_mood: 'sprite-default',
    xp_trail: 'trail-aurora',
    display_name: 'Stride Explorer',
    avatar: '🦊',
  }
  db.profiles[userId] = { ...before, ...patch, id: userId }
  setDB(db)
  emit('profile:update', { userId, profile: db.profiles[userId] })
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
  emit('savings:update')
  if (inc > 0) {
    recordSavingsHighlight(userId, inc, p.total_savings ?? 0)
  }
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
  emit('debt:update')
  if (pay > 0) {
    recordDebtPaymentHighlight(userId, pay, p.total_debt ?? 0)
  }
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
  emit('expenses:update')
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
  emit('cash:update')
}

export function setNetWorth(userId: string, value: number) {
  const db = getDB()
  const p = db.profiles[userId] ?? ({ id: userId, currency: 'USD' } as Profile)
  const previous = p.net_worth ?? 0
  const next = Math.round((Number(value) || 0) * 100) / 100
  p.net_worth = next
  db.profiles[userId] = p
  setDB(db)
  emit('networth:update', p.net_worth)
  const delta = Math.round((next - previous) * 100) / 100
  if (delta !== 0) {
    recordNetWorthHighlight(userId, delta, next)
  }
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
  emit('networth:history')
}

// Badges APIs
export function getUnlockedBadges(userId: string): string[] {
  const db = getDB()
  return db.badges[userId] ?? []
}

function addFriendConnection(db: MockDB, userId: string, friendId: string, friendName: string) {
  if (!db.friends[userId]) db.friends[userId] = []
  const exists = db.friends[userId]!.some((edge) => edge.friend_id === friendId)
  if (exists) return
  db.friends[userId] = [{ friend_id: friendId, friend_name: friendName, since: new Date().toISOString() }, ...(db.friends[userId] ?? [])].slice(0, 50)
}

export function createFriendInvite(userId: string): FriendInvite | null {
  if (!userId) return null
  const db = getDB()
  const profile = db.profiles[userId]
  const inviterName = profile?.display_name || profile?.focus || 'Stride Explorer'
  const code = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
    : Math.random().toString(36).slice(2, 12)).toUpperCase()
  const invite: FriendInvite = {
    code,
    inviter_id: userId,
    inviter_name: inviterName,
    created_at: new Date().toISOString(),
  }
  db.friendInvites[code] = invite
  setDB(db)
  emit('friends:invite', invite)
  return invite
}

export function getFriendInvite(code: string): FriendInvite | undefined {
  if (!code) return undefined
  return getDB().friendInvites[code]
}

export function getFriends(userId: string): FriendConnection[] {
  if (!userId) return []
  const db = getDB()
  return db.friends[userId] ?? []
}

export function acceptFriendInvite(code: string, acceptorId: string, acceptorName: string): { ok: boolean; error?: string; inviterId?: string } {
  if (!code || !acceptorId) return { ok: false, error: 'Missing information' }
  const db = getDB()
  const invite = db.friendInvites[code]
  if (!invite) return { ok: false, error: 'Invite not found or expired' }
  if (invite.inviter_id === acceptorId) {
    delete db.friendInvites[code]
    setDB(db)
    emit('friends:update')
    return { ok: false, error: 'You cannot accept your own invite' }
  }

  const inviterProfile = db.profiles[invite.inviter_id]
  const inviterName = inviterProfile?.display_name || invite.inviter_name || 'Stride Friend'
  const cleanAcceptorName = acceptorName || db.profiles[acceptorId]?.display_name || 'New Challenger'

  addFriendConnection(db, invite.inviter_id, acceptorId, cleanAcceptorName)
  addFriendConnection(db, acceptorId, invite.inviter_id, inviterName)

  recordFriendHighlight(invite.inviter_id, cleanAcceptorName)
  recordFriendHighlight(acceptorId, inviterName)

  delete db.friendInvites[code]
  setDB(db)
  emit('friends:update')
  return { ok: true, inviterId: invite.inviter_id }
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

export function clearMockDatabase() {
  try { localStorage.removeItem(KEY) } catch {}
  if (typeof window !== 'undefined') {
    const resetProgress = { xp: 0, coins: 0, level: 1 }
    window.dispatchEvent(new CustomEvent('progression:update', { detail: resetProgress }))
    window.dispatchEvent(new CustomEvent('networth:update', { detail: 0 }))
    window.dispatchEvent(new CustomEvent('savings:update'))
    window.dispatchEvent(new CustomEvent('debt:update'))
    window.dispatchEvent(new CustomEvent('expenses:update'))
    window.dispatchEvent(new CustomEvent('badges:update'))
    window.dispatchEvent(new CustomEvent('cosmetics:update'))
  }
}

export type CosmeticSlot = 'tower_skin' | 'sprite_mood' | 'xp_trail'

export function getUnlockedCosmetics(userId: string): string[] {
  const db = getDB()
  const profile = db.profiles[userId]
  return profile?.unlocked_cosmetics ?? []
}

export function unlockCosmetic(userId: string, cosmeticId: string) {
  const db = getDB()
  const profile: Profile = db.profiles[userId] ?? {
    id: userId,
    currency: 'USD',
    xp: 0,
    coins: 0,
    streak: 0,
    total_savings: 0,
    total_debt: 0,
    net_worth: 0,
    unlocked_cosmetics: [],
    tower_skin: 'tower-classic',
    sprite_mood: 'sprite-default',
    xp_trail: 'trail-aurora',
  }
  const list = profile.unlocked_cosmetics ?? []
  if (!list.includes(cosmeticId)) {
    profile.unlocked_cosmetics = [cosmeticId, ...list]
    db.profiles[userId] = profile
    setDB(db)
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cosmetics:update'))
  }
}

export function setCosmeticSelection(userId: string, slot: CosmeticSlot, cosmeticId: string) {
  const db = getDB()
  const profile: Profile = db.profiles[userId] ?? {
    id: userId,
    currency: 'USD',
    xp: 0,
    coins: 0,
    streak: 0,
    total_savings: 0,
    total_debt: 0,
    net_worth: 0,
    unlocked_cosmetics: [],
    tower_skin: 'tower-classic',
    sprite_mood: 'sprite-default',
    xp_trail: 'trail-aurora',
  }
  profile[slot] = cosmeticId
  db.profiles[userId] = profile
  setDB(db)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cosmetics:update'))
}

export function getCosmeticSelection(userId: string): { tower_skin: string; sprite_mood: string; xp_trail: string } {
  const db = getDB()
  const profile = db.profiles[userId]
  return {
    tower_skin: profile?.tower_skin ?? 'tower-classic',
    sprite_mood: profile?.sprite_mood ?? 'sprite-default',
    xp_trail: profile?.xp_trail ?? 'trail-aurora',
  }
}

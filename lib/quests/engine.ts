"use client"

import { useEffect, useState } from 'react'
import { addXP } from '@/lib/progression/manager'
import { getMockUserId } from '@/lib/mock/session'
import { upsertProfile } from '@/lib/mock/store'

export type QuestStatus = 'pending' | 'completed'
export type QuestType = {
  id: string
  title: string
  description: string
  xp: number
  action: 'expense' | 'savings' | 'debt' | 'review' | 'income' | 'no-spend'
}
export type DailyQuest = QuestType & { status: QuestStatus }

type UserQuestState = {
  byDate: Record<string, { quests: DailyQuest[]; bonusAwarded?: boolean }>
  streak: number
  lastCompletedDate?: string | null
}

type Root = Record<string, UserQuestState>

const KEY = 'stride_quests_db'

const POOL: QuestType[] = [
  { id: 'track-purchase', title: 'Track one purchase', description: 'Log a purchase you made today.', xp: 5, action: 'expense' },
  { id: 'save-5', title: 'Add $5 to savings', description: 'Top up your savings by $5.', xp: 10, action: 'savings' },
  { id: 'pay-debt', title: 'Pay any amount toward debt', description: 'Make a small payment toward any debt.', xp: 10, action: 'debt' },
  { id: 'review-spend', title: 'Review yesterday’s spending', description: 'Look over your previous day expenses.', xp: 5, action: 'review' },
  { id: 'log-income', title: 'Log today’s income', description: 'Track any income you received today.', xp: 5, action: 'income' },
  { id: 'no-spend', title: 'No-Spend Day check-in', description: 'Mark today as a no-spend day.', xp: 20, action: 'no-spend' },
]

function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getRoot(): Root {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {}
}

function setRoot(root: Root) {
  try { localStorage.setItem(KEY, JSON.stringify(root)) } catch {}
}

function getUserId(): string | null { return getMockUserId() }

function getUserState(): [Root, string, UserQuestState] {
  const uid = getUserId()
  const root = getRoot()
  if (!uid) return [root, '', { byDate: {}, streak: 0, lastCompletedDate: null }]
  const state = root[uid] ?? { byDate: {}, streak: 0, lastCompletedDate: null }
  return [root, uid, state]
}

function setUserState(root: Root, uid: string, state: UserQuestState, opts?: { silent?: boolean }) {
  if (!uid) return
  root[uid] = state
  setRoot(root)
  if (!opts?.silent && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('quests:update'))
}

function pick3(): DailyQuest[] {
  const arr = [...POOL]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, 3).map((q) => ({ ...q, status: 'pending' as const }))
}

export function generateDailyQuests(silent = false) {
  const [root, uid, state] = getUserState()
  const day = todayStr()
  if (!uid) return []
  // Reset streak in storage if user skipped a day (no quest completed yesterday)
  if (state.lastCompletedDate && state.lastCompletedDate !== day && !isYesterday(state.lastCompletedDate, day)) {
    state.streak = 0
    upsertProfile(uid, { streak: 0 })
    if (!silent && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('streak:update', { detail: 0 }))
  }
  if (!state.byDate[day]) {
    state.byDate[day] = { quests: pick3(), bonusAwarded: false }
    setUserState(root, uid, state, { silent })
  }
  return state.byDate[day].quests
}

export function getTodayQuests(): DailyQuest[] {
  const [root, uid, state] = getUserState()
  if (!uid) return []
  const day = todayStr()
  if (!state.byDate[day]) return generateDailyQuests(true)
  return state.byDate[day].quests
}

function isYesterday(a: string, b: string) {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  const diff = Math.round((db.getTime() - da.getTime()) / 86400000)
  return diff === 1
}

function ensureStreakOnCompletion(state: UserQuestState): number {
  const day = todayStr()
  if (state.lastCompletedDate === day) return state.streak
  if (state.lastCompletedDate && isYesterday(state.lastCompletedDate, day)) state.streak = (state.streak || 0) + 1
  else state.streak = 1
  state.lastCompletedDate = day
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('streak:increment', { detail: state.streak }))
  return state.streak
}

export function getStreak(): number {
  const [, , state] = getUserState()
  const day = todayStr()
  if (!state.lastCompletedDate) return 0
  if (state.lastCompletedDate === day) return state.streak || 0
  const last = state.lastCompletedDate
  if (isYesterday(last, day)) return state.streak || 0
  return 0
}

export function resetStreak() {
  const [root, uid, state] = getUserState()
  if (!uid) return
  state.streak = 0
  state.lastCompletedDate = null
  setUserState(root, uid, state)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('streak:update', { detail: 0 }))
}

export function incrementStreak() {
  const [root, uid, state] = getUserState()
  if (!uid) return 0
  const v = ensureStreakOnCompletion(state)
  upsertProfile(uid, { streak: v })
  setUserState(root, uid, state)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('streak:update', { detail: v }))
  return v
}

export function completeQuest(questId: string) {
  const [root, uid, state] = getUserState()
  if (!uid) return { ok: false }
  const day = todayStr()
  const today = state.byDate[day] ?? { quests: pick3(), bonusAwarded: false }
  const q = today.quests.find((q) => q.id === questId)
  if (!q || q.status === 'completed') return { ok: false }
  q.status = 'completed'
  setUserState(root, uid, state)
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('quest:complete', { detail: q }))
  addXP(q.xp)
  const done = today.quests.filter((x) => x.status === 'completed').length
  const newStreak = ensureStreakOnCompletion(state)
  upsertProfile(uid, { streak: newStreak })
  setUserState(root, uid, state)
  if (done === 3 && !today.bonusAwarded) {
    today.bonusAwarded = true
    setUserState(root, uid, state)
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('quest:bonus'))
    addXP(20)
  }
  return { ok: true }
}

export function useQuests() {
  const [quests, setQuests] = useState<DailyQuest[]>([])
  useEffect(() => {
    setQuests(getTodayQuests())
    const onU = () => setQuests(getTodayQuests())
    window.addEventListener('quests:update', onU)
    return () => window.removeEventListener('quests:update', onU)
  }, [])
  return quests
}

export function useStreak() {
  const [streak, setStreak] = useState<number>(0)
  useEffect(() => {
    setStreak(getStreak())
    const onU = (e: Event) => setStreak((e as CustomEvent).detail ?? getStreak())
    const onI = (e: Event) => setStreak((e as CustomEvent).detail ?? getStreak())
    window.addEventListener('streak:update', onU)
    window.addEventListener('streak:increment', onI)
    return () => {
      window.removeEventListener('streak:update', onU)
      window.removeEventListener('streak:increment', onI)
    }
  }, [])
  return streak
}

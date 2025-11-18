"use client"

import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMockUserId } from '@/lib/mock/session'

type HighlightEventType =
  | 'xp'
  | 'level-up'
  | 'coins'
  | 'quest'
  | 'savings'
  | 'debt'
  | 'net-worth'
  | 'streak'
  | 'friend'
  | 'milestone'

export type HighlightEvent = {
  id: string
  user_id: string
  type: HighlightEventType
  title: string
  subtitle?: string
  amount?: number
  delta?: number
  icon?: string
  created_at: string
  metadata?: Record<string, unknown>
}

type HighlightDB = Record<string, HighlightEvent[]>

const KEY = 'stride_highlights_db'

function nowISO() {
  return new Date().toISOString()
}

function getDB(): HighlightDB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {}
}

function setDB(db: HighlightDB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {}
}

function emitUpdate(userId: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('highlights:update', { detail: { userId } }))
  }
}

function pushEvent(
  userId: string,
  event: Omit<HighlightEvent, 'id' | 'user_id' | 'created_at'> & { created_at?: string },
): HighlightEvent {
  if (!userId) throw new Error('Cannot record highlight without user id')
  const db = getDB()
  const list = db[userId] ?? []
  const { created_at, ...rest } = event
  const highlight: HighlightEvent = {
    id:
      (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2)) || `${Date.now()}`,
    user_id: userId,
    created_at: created_at ?? nowISO(),
    ...rest,
  }
  const next = [highlight, ...list].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 120)
  db[userId] = next
  setDB(db)
  emitUpdate(userId)
  return highlight
}

export function recordHighlight(
  userId: string,
  event: Omit<HighlightEvent, 'id' | 'user_id' | 'created_at'>,
) {
  return pushEvent(userId, event)
}

export function recordSavingsHighlight(userId: string, amount: number, totalSavings?: number) {
  const title = amount >= 0 ? `Saved $${Math.abs(amount).toFixed(2)}` : 'Savings adjusted'
  const subtitle = typeof totalSavings === 'number' ? `Total savings $${totalSavings.toFixed(2)}` : undefined
  return pushEvent(userId, {
    type: 'savings',
    title,
    subtitle,
    amount,
    icon: '💰',
  })
}

export function recordDebtPaymentHighlight(userId: string, amount: number, remaining?: number) {
  const subtitle = typeof remaining === 'number' ? `$${remaining.toFixed(2)} remaining` : undefined
  return pushEvent(userId, {
    type: 'debt',
    title: `Paid $${Math.abs(amount).toFixed(2)} toward debt`,
    subtitle,
    amount,
    icon: '🧾',
  })
}

export function recordQuestHighlight(userId: string, questTitle: string, xp: number) {
  return pushEvent(userId, {
    type: 'quest',
    title: `Quest completed: ${questTitle}`,
    subtitle: `+${xp} XP`,
    amount: xp,
    icon: '✅',
    metadata: { questTitle, xp },
  })
}

export function recordXPHighlight(userId: string, amount: number) {
  if (!amount) return null
  return pushEvent(userId, {
    type: 'xp',
    title: `Gained ${amount} XP`,
    amount,
    icon: '⚡️',
    metadata: { amount },
  })
}

export function recordLevelHighlight(userId: string, level: number, levelsGained: number) {
  return pushEvent(userId, {
    type: 'level-up',
    title: `Level up! Now level ${level}`,
    subtitle: levelsGained > 1 ? `Jumped ${levelsGained} levels` : undefined,
    icon: '🚀',
    metadata: { level, levelsGained },
  })
}

export function recordCoinHighlight(userId: string, amount: number, total: number) {
  return pushEvent(userId, {
    type: 'coins',
    title: `+${amount} Coins`,
    subtitle: `${total} coins total`,
    amount,
    icon: '🪙',
    metadata: { amount, total },
  })
}

export function recordNetWorthHighlight(userId: string, delta: number, total: number) {
  if (!delta) return null
  const direction = delta > 0 ? 'up' : 'down'
  return pushEvent(userId, {
    type: 'net-worth',
    title: `Net worth ${direction} $${Math.abs(delta).toFixed(0)}`,
    subtitle: `Total $${total.toFixed(0)}`,
    delta,
    icon: delta > 0 ? '📈' : '📉',
    metadata: { delta, total },
  })
}

export function recordStreakHighlight(userId: string, streak: number) {
  return pushEvent(userId, {
    type: 'streak',
    title: `Streak at ${streak} day${streak === 1 ? '' : 's'}`,
    icon: '🔥',
    metadata: { streak },
  })
}

export function recordFriendHighlight(userId: string, friendName: string) {
  return pushEvent(userId, {
    type: 'friend',
    title: `Linked with ${friendName}`,
    subtitle: 'Keep each other accountable',
    icon: '🤝',
    metadata: { friendName },
  })
}

export function getHighlights(userId: string, limit = 30): HighlightEvent[] {
  if (!userId) return []
  const db = getDB()
  return (db[userId] ?? []).slice(0, limit)
}

export function getHighlightsInRange(userId: string, startISO: string, endISO: string): HighlightEvent[] {
  if (!userId) return []
  const db = getDB()
  const list = db[userId] ?? []
  return list.filter((event) => event.created_at >= startISO && event.created_at <= endISO)
}

export function useHighlights(limit = 30, explicitUserId?: string) {
  const uid = useMemo(() => explicitUserId ?? getMockUserId() ?? undefined, [explicitUserId])
  const [events, setEvents] = useState<HighlightEvent[]>(() => (uid ? getHighlights(uid, limit) : []))

  const refresh = useCallback(() => {
    if (!uid) return
    setEvents(getHighlights(uid, limit))
  }, [uid, limit])

  useEffect(() => {
    refresh()
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ userId: string }>).detail
      if (!detail || !uid || detail.userId !== uid) return
      refresh()
    }
    window.addEventListener('highlights:update', handler)
    return () => window.removeEventListener('highlights:update', handler)
  }, [uid, refresh])

  return { uid, events, refresh }
}

"use client"

import { getHighlightsInRange, HighlightEvent } from '@/lib/mock/highlights'
import { getMockUserId } from '@/lib/mock/session'

export type WeeklyPulseStat = {
  label: string
  value: string
  trend?: 'up' | 'down' | 'flat'
  detail?: string
}

export type WeeklyPulse = {
  rangeStart: string
  rangeEnd: string
  totalHighlights: number
  topEvents: HighlightEvent[]
  stats: WeeklyPulseStat[]
}

function formatRangeDate(date: Date) {
  return date.toISOString()
}

function safeNumber(value: unknown): number {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

export function collectWeeklyPulse(userId?: string | null, referenceDate = new Date()): WeeklyPulse | null {
  const uid = userId ?? getMockUserId()
  if (!uid) return null

  const end = new Date(referenceDate)
  const start = new Date(end)
  start.setDate(start.getDate() - 7)

  const endISO = formatRangeDate(end)
  const startISO = formatRangeDate(start)
  const events = getHighlightsInRange(uid, startISO, endISO)
  const totalHighlights = events.length

  const xpTotal = events.filter((e) => e.type === 'xp').reduce((sum, e) => sum + safeNumber(e.amount), 0)
  const coinsTotal = events.filter((e) => e.type === 'coins').reduce((sum, e) => sum + safeNumber(e.amount), 0)
  const savingsTotal = events.filter((e) => e.type === 'savings').reduce((sum, e) => sum + safeNumber(e.amount), 0)
  const debtTotal = events.filter((e) => e.type === 'debt').reduce((sum, e) => sum + safeNumber(e.amount), 0)
  const netWorthDelta = events
    .filter((e) => e.type === 'net-worth')
    .reduce((sum, e) => sum + safeNumber(e.delta), 0)
  const questsCompleted = events.filter((e) => e.type === 'quest').length
  const newFriends = events.filter((e) => e.type === 'friend').length
  const streakPeak = events
    .filter((e) => e.type === 'streak')
    .reduce((max, e) => Math.max(max, safeNumber(e.metadata?.streak ?? e.amount ?? 0)), 0)

  const stats: WeeklyPulseStat[] = [
    { label: 'XP gained', value: xpTotal.toLocaleString(), trend: xpTotal > 0 ? 'up' : 'flat' },
    { label: 'Coins collected', value: coinsTotal.toLocaleString() },
    { label: 'Savings added', value: `$${savingsTotal.toFixed(2)}` },
    { label: 'Debt paid', value: `$${debtTotal.toFixed(2)}` },
    { label: 'Quests cleared', value: questsCompleted.toString(), detail: questsCompleted ? 'Keep the streak alive!' : undefined },
    { label: 'Friends linked', value: newFriends.toString() },
    { label: 'Net worth move', value: `${netWorthDelta >= 0 ? '+' : '-'}$${Math.abs(netWorthDelta).toFixed(0)}`, trend: netWorthDelta >= 0 ? 'up' : 'down' },
  ]

  if (streakPeak > 0) {
    stats.push({ label: 'Peak streak', value: `${streakPeak} days` })
  }

  return {
    rangeStart: startISO,
    rangeEnd: endISO,
    totalHighlights,
    topEvents: events.slice(0, 5),
    stats,
  }
}

"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { getMockUserId } from '@/lib/mock/session'
import { getProfile, getGoal, getNetWorth } from '@/lib/mock/store'
import { getTodayQuests } from '@/lib/quests/engine'

const LEVEL_INTERVAL = 100
const SAVINGS_MILESTONES = [0.25, 0.5, 0.75, 1]

export type WorldNotificationAccent = 'gold' | 'green' | 'blue' | 'pink'

type WorldNotification = {
  id: number
  title: string
  message: string
  accent: WorldNotificationAccent
}

const accentClasses: Record<WorldNotificationAccent, string> = {
  gold: 'border-[#f6c65b]/45 bg-[rgba(33,27,72,0.82)] shadow-[0_18px_60px_rgba(246,198,91,0.26)]',
  green: 'border-[#7afcc0]/35 bg-[rgba(23,42,48,0.82)] shadow-[0_16px_54px_rgba(122,252,192,0.22)]',
  blue: 'border-[#83c5ff]/35 bg-[rgba(20,32,58,0.84)] shadow-[0_16px_54px_rgba(131,197,255,0.22)]',
  pink: 'border-[#ff9fe5]/35 bg-[rgba(42,24,46,0.84)] shadow-[0_16px_54px_rgba(255,159,229,0.22)]',
}

function formatCurrency(value: number, currency: string) {
  if (!Number.isFinite(value)) return value.toString()
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value)
  } catch {
    return `$${value.toFixed(2)}`
  }
}

function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`
}

export function WorldNotifications() {
  const [notifications, setNotifications] = useState<WorldNotification[]>([])
  const timeouts = useRef<Record<number, ReturnType<typeof setTimeout>>>({})
  const levelHintTotalRef = useRef<number | null>(null)
  const prevNetWorth = useRef<number | null>(null)
  const currencyRef = useRef<string>('USD')
  const savingsMilestoneRef = useRef<number>(0)
  const questDayRef = useRef<string | null>(null)
  const uidRef = useRef<string | null>(null)

  const pushNotification = useCallback((note: Omit<WorldNotification, 'id'>) => {
    setNotifications((prev) => {
      const id = Date.now() + Math.random()
      const next = [...prev, { ...note, id }].slice(-4)
      const timeout = setTimeout(() => {
        setNotifications((current) => current.filter((n) => n.id !== id))
        delete timeouts.current[id]
      }, 4800)
      timeouts.current[id] = timeout
      return next
    })
  }, [])

  useEffect(() => {
    return () => {
      Object.values(timeouts.current).forEach(clearTimeout)
      timeouts.current = {}
    }
  }, [])

  useEffect(() => {
    const uid = getMockUserId()
    uidRef.current = uid
    if (uid) {
      const profile = getProfile(uid)
      if (profile?.currency) currencyRef.current = profile.currency
      const goal = getGoal(uid)
      if (goal && goal.target_amount > 0) {
        const pct = goal.current_amount / goal.target_amount
        for (const milestone of SAVINGS_MILESTONES) {
          if (pct >= milestone) savingsMilestoneRef.current = milestone
        }
      }
      const stored = getNetWorth(uid)
      if (Number.isFinite(stored)) prevNetWorth.current = stored
    }

    const savedDay = typeof window !== 'undefined' ? localStorage.getItem('stride_notif_last_quest_day') : null
    questDayRef.current = savedDay
    const currentDay = todayKey()
    if (savedDay !== currentDay) {
      pushNotification({
        title: 'Daily missions refreshed',
        message: 'New quests are ready. Keep the flame alive today.',
        accent: 'blue',
      })
      try { localStorage.setItem('stride_notif_last_quest_day', currentDay) } catch {}
      questDayRef.current = currentDay
    }
  }, [pushNotification])

  useEffect(() => {
    function onXP(e: Event) {
      const detail = (e as CustomEvent).detail as { amount: number; total: number } | undefined
      if (!detail) return
      const total = Math.max(0, detail.total || 0)
      const remainder = total % LEVEL_INTERVAL
      const toNext = LEVEL_INTERVAL - remainder
      if (toNext === LEVEL_INTERVAL || toNext > 20) return
      if (levelHintTotalRef.current === total) return
      levelHintTotalRef.current = total
      const nextLevel = Math.floor(total / LEVEL_INTERVAL) + 1
      pushNotification({
        title: 'Level glow incoming',
        message: `${toNext} XP until Level ${nextLevel + 1}. Keep the momentum.`,
        accent: 'gold',
      })
    }

    function onNetWorth(e: Event) {
      const value = Number((e as CustomEvent).detail ?? NaN)
      const uid = uidRef.current
      if (!uid || !Number.isFinite(value)) return
      const prev = prevNetWorth.current
      prevNetWorth.current = value
      if (prev == null) return
      const diff = value - prev
      if (diff <= 0) return
      pushNotification({
        title: 'Net worth lifted',
        message: `Up ${formatCurrency(diff, currencyRef.current)} · total ${formatCurrency(value, currencyRef.current)}`,
        accent: 'green',
      })
    }

    function onSavings() {
      const uid = uidRef.current
      if (!uid) return
      const goal = getGoal(uid)
      if (!goal || goal.target_amount <= 0) return
      const pct = goal.current_amount / goal.target_amount
      const nextMilestone = SAVINGS_MILESTONES.find((m) => pct >= m && m > savingsMilestoneRef.current)
      if (!nextMilestone) return
      savingsMilestoneRef.current = nextMilestone
      const percentLabel = Math.round(nextMilestone * 100)
      pushNotification({
        title: 'Savings surge',
        message: `${percentLabel}% of ${goal.name} filled. Waterline keeps rising.`,
        accent: 'blue',
      })
    }

    function onStreak(e: Event) {
      const value = Number((e as CustomEvent).detail ?? 0)
      if (!value) return
      pushNotification({
        title: 'Streak flame rising',
        message: `Daily streak is now at ${value} day${value === 1 ? '' : 's'}.`,
        accent: 'pink',
      })
    }

    function onQuestsUpdate() {
      const uid = uidRef.current
      if (!uid) return
      const day = todayKey()
      if (questDayRef.current === day) return
      const quests = getTodayQuests()
      if (!quests.length) return
      const pending = quests.filter((q) => q.status !== 'completed').length
      if (!pending) return
      questDayRef.current = day
      try { localStorage.setItem('stride_notif_last_quest_day', day) } catch {}
      pushNotification({
        title: 'New quests unlocked',
        message: 'Three missions are waiting in the field. Claim your XP.',
        accent: 'gold',
      })
    }

    window.addEventListener('xp:gain', onXP)
    window.addEventListener('networth:update', onNetWorth)
    window.addEventListener('savings:update', onSavings)
    window.addEventListener('streak:increment', onStreak)
    window.addEventListener('quests:update', onQuestsUpdate)
    return () => {
      window.removeEventListener('xp:gain', onXP)
      window.removeEventListener('networth:update', onNetWorth)
      window.removeEventListener('savings:update', onSavings)
      window.removeEventListener('streak:increment', onStreak)
      window.removeEventListener('quests:update', onQuestsUpdate)
    }
  }, [pushNotification])

  const list = useMemo(() => notifications.slice(-4), [notifications])

  if (!list.length) return null

  return (
    <div className="pointer-events-none fixed right-6 top-24 z-[70] flex w-[min(360px,calc(100vw-32px))] flex-col gap-4">
      {list.map((note) => (
        <div
          key={note.id}
          className={cn(
            'pointer-events-auto overflow-hidden rounded-[24px] border px-5 py-4 text-sm text-white backdrop-blur-2xl transition-all animate-in fade-in slide-in-from-top-3 duration-300',
            accentClasses[note.accent],
          )}
        >
          <div className="text-[11px] uppercase tracking-[0.32em] text-white/55">{note.title}</div>
          <div className="mt-2 text-base font-semibold text-white/90">{note.message}</div>
        </div>
      ))}
    </div>
  )
}

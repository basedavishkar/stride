"use client"

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getMockUserId } from '@/lib/mock/session'
import { getGoal, getProfile } from '@/lib/mock/store'
import { getProgressState } from '@/lib/progression/manager'
import { useQuests } from '@/lib/quests/engine'

function formatCurrency(value: number, currency = 'USD') {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value)
  } catch {
    return `$${value.toFixed(2)}`
  }
}

type AdvisorState = {
  goalName: string
  remaining: number
  currency: string
  forecastDays: number | null
  targetAmount: number
  currentAmount: number
  focus?: string
}

function computeForecast(): AdvisorState | null {
  const uid = getMockUserId()
  if (!uid) return null
  const goal = getGoal(uid)
  const profile = getProfile(uid)
  const progression = getProgressState()
  if (!goal) {
    return {
      goalName: 'Set your first goal',
      remaining: 0,
      currency: profile?.currency ?? 'USD',
      forecastDays: null,
      targetAmount: 0,
      currentAmount: 0,
      focus: profile?.focus,
    }
  }
  const currency = profile?.currency ?? 'USD'
  const remaining = Math.max(0, (goal.target_amount ?? 0) - (goal.current_amount ?? 0))
  if (remaining <= 0) {
    return {
      goalName: goal.name,
      remaining: 0,
      currency,
      forecastDays: 0,
      targetAmount: goal.target_amount ?? 0,
      currentAmount: goal.current_amount ?? 0,
      focus: profile?.focus,
    }
  }
  const streak = profile?.streak ?? 0
  const xpPerFloor = 100
  const xpMomentum = progression.xp / Math.max(1, progression.level)
  const baseDaily = 8
  const streakBoost = streak * 1.8
  const xpBoost = xpMomentum / xpPerFloor * 12
  const estimatedDaily = Math.max(5, Math.round(baseDaily + streakBoost + xpBoost))
  const forecastDays = estimatedDaily > 0 ? Math.ceil(remaining / estimatedDaily) : null
  return {
    goalName: goal.name,
    remaining,
    currency,
    forecastDays,
    targetAmount: goal.target_amount ?? 0,
    currentAmount: goal.current_amount ?? 0,
    focus: profile?.focus,
  }
}

export function HorizonAdvisor() {
  const [state, setState] = useState<AdvisorState | null>(() => computeForecast())
  const quests = useQuests()

  useEffect(() => {
    const refresh = () => setState(computeForecast())
    refresh()
    const events: Array<[string, EventListener]> = [
      ['progression:update', refresh],
      ['savings:update', refresh],
      ['streak:update', refresh],
      ['streak:increment', refresh],
    ]
    events.forEach(([evt, handler]) => window.addEventListener(evt, handler))
    return () => {
      events.forEach(([evt, handler]) => window.removeEventListener(evt, handler))
    }
  }, [])

  const pendingQuests = useMemo(() => quests.filter((q) => q.status === 'pending').slice(0, 2), [quests])

  if (!state) return null

  const { goalName, remaining, currency, forecastDays, targetAmount, currentAmount, focus } = state
  const completionDate = forecastDays != null
    ? new Date(Date.now() + forecastDays * 86400000)
    : null

  const forecastCopy = remaining <= 0
    ? 'Goal complete — switch focus or raise the ceiling.'
    : forecastDays === null
      ? 'Keep momentum to unlock a forecast. Complete more savings moves.'
      : `At current pace, you’ll fill this in about ${forecastDays} day${forecastDays === 1 ? '' : 's'}.`

  const completionCopy = completionDate
    ? `Projected completion: ${completionDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
    : 'Boost streaks and deposits to activate the projection.'

  return (
    <Card className="relative overflow-hidden rounded-[32px] border border-white/12 bg-[linear-gradient(175deg,rgba(23,24,60,0.95),rgba(9,12,34,0.94))] shadow-[0_34px_110px_rgba(4,3,18,0.62)] backdrop-blur-2xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_58%_-12%,rgba(122,252,192,0.25),transparent_75%)]" />
      <CardHeader className="relative z-10">
        <span className="text-[11px] uppercase tracking-[0.38em] text-[#7afcc0]/75">AI horizon</span>
        <CardTitle className="mt-2 text-2xl font-semibold text-white">{goalName}</CardTitle>
        <p className="text-sm text-white/65">{forecastCopy}</p>
      </CardHeader>
      <CardContent className="relative z-10 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[24px] border border-white/12 bg-white/6 p-4 text-sm text-white/75">
            <div className="text-[10px] uppercase tracking-[0.32em] text-white/45">Progress</div>
            <div className="mt-2 text-lg font-semibold text-white">
              {formatCurrency(currentAmount, currency)} / {formatCurrency(targetAmount, currency)}
            </div>
            <div className="text-xs text-white/55">Remaining {formatCurrency(remaining, currency)}</div>
          </div>
          <div className="rounded-[24px] border border-white/12 bg-white/6 p-4 text-sm text-white/75">
            <div className="text-[10px] uppercase tracking-[0.32em] text-white/45">Forecast</div>
            <div className="mt-2 text-lg font-semibold text-white">{completionCopy}</div>
            <div className="text-xs text-white/55">Focus: {focus ?? 'General'} · Streak tuned assistance</div>
          </div>
        </div>
        {pendingQuests.length ? (
          <div className="rounded-[24px] border border-white/12 bg-white/6 p-4">
            <div className="text-[10px] uppercase tracking-[0.32em] text-white/50">Suggested missions</div>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              {pendingQuests.map((q) => (
                <li key={q.id} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#7afcc0]" />
                  <div>
                    <div className="font-semibold text-white">{q.title}</div>
                    <div className="text-xs text-white/60">{q.description}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="rounded-[24px] border border-white/12 bg-white/6 px-4 py-3 text-xs text-white/60">
          Tip: stack a savings move after each quest while streak flames are active to accelerate the forecast.
        </div>
      </CardContent>
    </Card>
  )
}

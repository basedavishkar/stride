"use client"

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getMockUserId } from '@/lib/mock/session'
import {
  addSavings,
  addDebtPayment,
  addExpense,
  clearMockDatabase,
  getGoal,
  getDebt,
  getProfile,
  getNetWorth,
  setCashBalance,
  setNetWorth,
} from '@/lib/mock/store'
import { addXP } from '@/lib/progression/manager'
import { resetStreak } from '@/lib/quests/engine'
import { unlockBadge, alreadyUnlocked } from '@/lib/badges/manager'
import { BADGE_REGISTRY, type BadgeId, getAllBadges } from '@/lib/badges/registry'
import { cn } from '@/lib/utils'

const DEFAULT_XP = 50
const DEFAULT_SAVINGS = 25
const DEFAULT_DEBT = 25

function formatCurrency(value: number, currency = 'USD') {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value)
  } catch {
    if (Number.isFinite(value)) return `$${value.toFixed(2)}`
    return String(value)
  }
}

type Summary = {
  uid: string | null
  xp: number
  level: number
  coins: number
  currency: string
  streak: number
  netWorth: number
  goalName: string
  goalTarget: number
  goalCurrent: number
  debtRemaining: number
}

function readSummary(): Summary {
  const uid = getMockUserId()
  if (!uid) {
    return {
      uid: null,
      xp: 0,
      level: 1,
      coins: 0,
      currency: 'USD',
      streak: 0,
      netWorth: 0,
      goalName: 'No goal',
      goalTarget: 0,
      goalCurrent: 0,
      debtRemaining: 0,
    }
  }
  const profile = getProfile(uid)
  const goal = getGoal(uid)
  const debt = getDebt(uid)
  return {
    uid,
    xp: profile?.xp ?? 0,
    level: profile?.xp ? Math.floor((profile.xp || 0) / 100) + 1 : 1,
    coins: profile?.coins ?? 0,
    currency: profile?.currency ?? 'USD',
    streak: profile?.streak ?? 0,
    netWorth: getNetWorth(uid) ?? 0,
    goalName: goal?.name ?? 'No goal',
    goalTarget: goal?.target_amount ?? 0,
    goalCurrent: goal?.current_amount ?? 0,
    debtRemaining: debt?.remaining ?? 0,
  }
}

export function OfflineInspector() {
  const [summary, setSummary] = useState<Summary>(() => readSummary())
  const [xpAmount, setXpAmount] = useState(DEFAULT_XP)
  const [savingsAmount, setSavingsAmount] = useState(DEFAULT_SAVINGS)
  const [debtAmount, setDebtAmount] = useState(DEFAULT_DEBT)
  const [badgeId, setBadgeId] = useState<BadgeId>('lvl5')
  const unlocked = useMemo(() => {
    return Object.values(BADGE_REGISTRY)
      .filter((badge) => alreadyUnlocked(badge.id))
      .map((badge) => badge.id)
  }, [summary.uid, summary.xp, summary.coins])

  useEffect(() => {
    const refresh = () => setSummary(readSummary())
    refresh()
    const events: Array<[string, EventListener]> = [
      ['progression:update', refresh],
      ['networth:update', refresh],
      ['savings:update', refresh],
      ['debt:update', refresh],
      ['badges:update', refresh],
      ['quests:update', refresh],
      ['streak:update', refresh],
      ['streak:increment', refresh],
    ]
    events.forEach(([name, handler]) => window.addEventListener(name, handler))
    return () => {
      events.forEach(([name, handler]) => window.removeEventListener(name, handler))
    }
  }, [])

  async function handleAddXP(delta: number) {
    await addXP(delta)
    setSummary(readSummary())
  }

  function handleResetAll() {
    clearMockDatabase()
    setSummary(readSummary())
  }

  function handleResetStreak() {
    resetStreak()
    setSummary(readSummary())
  }

  function handleSavings(amount: number) {
    const uid = summary.uid
    if (!uid) return
    addSavings(uid, amount)
    setSummary(readSummary())
  }

  function handleDebt(amount: number) {
    const uid = summary.uid
    if (!uid) return
    addDebtPayment(uid, amount)
    setSummary(readSummary())
  }

  function handleCash(value: number) {
    const uid = summary.uid
    if (!uid) return
    setCashBalance(uid, value)
    setSummary(readSummary())
  }

  function handleNetWorth(value: number) {
    const uid = summary.uid
    if (!uid) return
    setNetWorth(uid, value)
    setSummary(readSummary())
  }

  function handleUnlock(id: BadgeId) {
    unlockBadge(id)
    setSummary(readSummary())
  }

  function handleFakeExpense(amount: number) {
    const uid = summary.uid
    if (!uid) return
    addExpense(uid, { amount, category: 'Testing', note: 'Offline inspector entry' })
  }

  const badges = useMemo(() => getAllBadges(), [])

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/12 bg-[linear-gradient(170deg,rgba(25,23,60,0.94),rgba(8,10,30,0.94))] px-6 py-10 shadow-[0_34px_110px_rgba(4,3,20,0.65)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_-18%,rgba(246,198,91,0.28),transparent_70%)]" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-[11px] uppercase tracking-[0.42em] text-[#f6c65b]/80">
              Offline control center
            </span>
            <h1 className="text-3xl font-semibold text-gradient sm:text-4xl">Bend the world for testing</h1>
            <p className="max-w-xl text-sm text-white/70">
              Reset data, spike XP, unlock badges, and tweak balances instantly—without touching Supabase.
            </p>
          </div>
          <div className="rounded-3xl border border-white/12 bg-white/8 px-5 py-4 text-xs text-white/65 backdrop-blur-xl">
            Session user: <span className="font-semibold text-white">{summary.uid ?? 'No mock session detected'}</span>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="relative overflow-hidden rounded-[28px] border border-white/12 bg-white/8 shadow-[0_26px_90px_rgba(4,4,24,0.55)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_-20%,rgba(246,198,91,0.2),transparent_70%)]" />
          <CardHeader className="relative z-10">
            <CardTitle>Current snapshot</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10 space-y-4 text-sm text-white/75">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-white/40">XP</div>
                <div className="text-lg font-semibold text-white">{summary.xp}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-white/40">Level</div>
                <div className="text-lg font-semibold text-white">{summary.level}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-white/40">Coins</div>
                <div className="text-lg font-semibold text-white">{summary.coins}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-white/40">Streak</div>
                <div className="text-lg font-semibold text-white">{summary.streak}</div>
              </div>
            </div>
            <div className="grid gap-3 rounded-2xl border border-white/12 bg-white/8 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.28em] text-white/40">Goal</span>
                <span className="text-sm font-semibold text-white">{summary.goalName}</span>
              </div>
              <div className="text-xs text-white/65">
                {formatCurrency(summary.goalCurrent, summary.currency)} / {formatCurrency(summary.goalTarget, summary.currency)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/12 bg-white/8 p-3">
                <div className="text-xs uppercase tracking-[0.28em] text-white/40">Net worth</div>
                <div className="text-lg font-semibold text-white">{formatCurrency(summary.netWorth, summary.currency)}</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/8 p-3">
                <div className="text-xs uppercase tracking-[0.28em] text-white/40">Debt remaining</div>
                <div className="text-lg font-semibold text-white">{formatCurrency(summary.debtRemaining, summary.currency)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden rounded-[28px] border border-white/12 bg-white/8 shadow-[0_26px_90px_rgba(4,4,24,0.45)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_65%_-10%,rgba(122,252,192,0.2),transparent_70%)]" />
          <CardHeader className="relative z-10">
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10 space-y-5 text-sm">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Input type="number" value={xpAmount} onChange={(e) => setXpAmount(Number(e.target.value) || 0)} className="max-w-[120px] text-sm" label="Give XP" />
                <Button onClick={() => handleAddXP(xpAmount)} className="self-end">Add XP</Button>
              </div>
              <div className="flex items-center gap-3">
                <Input type="number" value={savingsAmount} onChange={(e) => setSavingsAmount(Number(e.target.value) || 0)} className="max-w-[120px] text-sm" label="Add to savings" />
                <Button variant="secondary" onClick={() => handleSavings(savingsAmount)} className="self-end">Boost savings</Button>
              </div>
              <div className="flex items-center gap-3">
                <Input type="number" value={debtAmount} onChange={(e) => setDebtAmount(Number(e.target.value) || 0)} className="max-w-[120px] text-sm" label="Pay debt" />
                <Button variant="secondary" onClick={() => handleDebt(debtAmount)} className="self-end">Apply payment</Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="ghost" onClick={() => handleFakeExpense(15)}>Log test expense</Button>
              <Button variant="ghost" onClick={() => handleCash(500)}>Set cash to 500</Button>
              <Button variant="ghost" onClick={() => handleNetWorth(1000)}>Set net worth 1,000</Button>
              <Button variant="ghost" onClick={handleResetStreak}>Reset streak</Button>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.28em] text-white/45">Unlock badge</span>
                <select
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value as BadgeId)}
                  className="rounded-xl border border-white/15 bg-[#0e1430]/60 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#f6c65b]/40"
                >
                  {badges.map((badge) => (
                    <option key={badge.id} value={badge.id}>
                      {badge.title}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={() => handleUnlock(badgeId)} className="mt-3" variant="secondary">
                Unlock selected badge
              </Button>
              {unlocked.length > 0 && (
                <div className="mt-3 text-xs text-white/55">
                  Unlocked: {unlocked.join(', ')}
                </div>
              )}
            </div>
            <Button variant="ghost" onClick={handleResetAll} className="w-full justify-center border border-red-400/50 bg-red-900/40 text-sm font-semibold text-red-100 hover:bg-red-900/60">
              Wipe mock database
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

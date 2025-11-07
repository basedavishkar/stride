"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { XPBar } from '@/components/progression/XPBar'
import { Button } from '@/components/ui/button'
import { addXP, useProgression } from '@/lib/progression/manager'
import { useQuests } from '@/lib/quests/engine'
import { StreakBadge } from '@/components/progression/StreakBadge'
import Link from 'next/link'
import { SavingsCard } from '@/components/trackers/SavingsCard'
import { DebtCard } from '@/components/trackers/DebtCard'
import { RecentExpenses } from '@/components/trackers/RecentExpenses'
import { ExpenseQuickAdd } from '@/components/trackers/ExpenseQuickAdd'
import { addSavings } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'
import { completeQuest } from '@/lib/quests/engine'
import { NetWorthCard } from '@/components/finance/NetWorthCard'
import { WealthTower } from '@/components/progression/WealthTower'
import { RecentBadges } from '@/components/badges/RecentBadges'

export default function HomeDashboard() {
  const { xp, level, coins } = useProgression()
  const quests = useQuests()
  const completed = quests.filter((q) => q.status === 'completed').length
  const [loading, setLoading] = useState(false)
  const [showExpense, setShowExpense] = useState(false)
  const [openDebtPay, setOpenDebtPay] = useState(false)
  const [view, setView] = useState<'dashboard' | 'map'>('dashboard')
  const uid = getMockUserId()
  const questGoal = 3
  const remainingQuests = Math.max(0, questGoal - completed)

  async function gain(amount: number) {
    setLoading(true)
    try { await addXP(amount) } finally { setLoading(false) }
  }
  function quickAddSavings5() {
    if (!uid) return
    addSavings(uid, 5)
    completeQuest('save-5')
  }

  if (view === 'map') {
    return (
      <div className="space-y-6">
        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#ffd700_0%,transparent_70%)] opacity-30" />
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="text-3xl">Tower Map</CardTitle>
                <p className="text-sm text-muted">Climb floor by floor and light up your wealth skyline.</p>
              </div>
              <div className="flex items-center gap-3">
                <StreakBadge />
                <Button variant="secondary" onClick={() => setView('dashboard')}>Back to dashboard</Button>
              </div>
            </div>
          </CardHeader>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <WealthTower heightClass="h-[72vh]" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#ffd700_0%,transparent_70%)] opacity-25" />
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-[#ffd700]/80">Today at a glance</p>
              <CardTitle className="text-3xl">Stride Command Center</CardTitle>
              <p className="max-w-xl text-sm text-muted">Level up, lock in your money moves, and stride closer to the penthouse finish line.</p>
            </div>
            <div className="flex flex-col items-end gap-4 text-right">
              <RecentBadges />
              <StreakBadge />
              <Button variant="secondary" onClick={() => setView('map')}>Enter tower map</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
            <div className="space-y-5">
              <XPBar />
              <div className="grid gap-3 sm:grid-cols-3">
                <Button onClick={() => gain(25)} loading={loading} size="lg" className="justify-start text-base font-semibold">Gain 25 XP</Button>
                <Button onClick={() => gain(100)} disabled={loading} size="lg" className="justify-start text-base font-semibold">Gain 100 XP</Button>
                <Button variant="secondary" size="lg" className="justify-start text-base font-semibold" onClick={quickAddSavings5}>Save $5</Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Button variant="secondary" onClick={() => setShowExpense(true)} className="justify-start font-semibold">Log an expense</Button>
                <Button variant="secondary" onClick={() => setOpenDebtPay(true)} className="justify-start font-semibold">Record debt payment</Button>
                <Link href="/app/quests" className="w-full">
                  <Button variant="secondary" className="justify-start font-semibold w-full">Daily quests</Button>
                </Link>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl border border-[#ffd700]/30 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-gold">Daily quests</div>
                  <div className="text-xs text-muted">
                    {remainingQuests === 0
                      ? 'All quests complete — claim your streak bonus.'
                      : `${remainingQuests} more quest${remainingQuests === 1 ? '' : 's'} to keep the streak alive.`}
                  </div>
                </div>
                <Link href="/app/quests"><Button variant="secondary">Open quests</Button></Link>
              </div>
              <div className="sm:hidden">
                <RecentBadges />
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner">
                <div className="text-sm font-semibold text-gold">Progress metrics</div>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted">Level</span><span className="font-semibold text-gradient">{level}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Total XP</span><span className="font-semibold text-money">{xp}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Coins</span><span className="font-semibold text-gold">{coins}</span></div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm font-semibold text-gold">Tower progress</div>
                <p className="mt-2 text-xs text-muted">Stack XP to unlock the next floor and watch the skyline glow brighter.</p>
                <Button variant="secondary" className="mt-3 w-full" onClick={() => setView('map')}>View tower map</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-6">
          <NetWorthCard />
          <Card>
            <CardHeader>
              <CardTitle>Money moves</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted">
              <p>Keep your streak by logging the moves you make today. Small consistent wins compound into penthouse momentum.</p>
              <p>The cards below let you dive deeper into savings, debt, and expenses whenever you need more detail.</p>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Recently earned badges</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentBadges />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SavingsCard />
        <DebtCard openPayment={openDebtPay} />
        <RecentExpenses />
      </div>

      <ExpenseQuickAdd open={showExpense} onClose={() => setShowExpense(false)} />
    </div>
  )
}

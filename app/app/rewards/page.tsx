"use client"

import { useEffect, useState } from 'react'
import { getMockUserId } from '@/lib/mock/session'
import { getNetWorth, getNetWorthHistory, getProfile } from '@/lib/mock/store'
import { getHighlights, type HighlightEvent } from '@/lib/mock/highlights'

type RewardsSnapshot = {
  netWorth: number
  netWorthDelta: number
  totalSavings: number
  totalDebt: number
  streak: number
  lastSavings?: HighlightEvent
  lastDebt?: HighlightEvent
  shieldChecks: number
}

export default function RewardsPage() {
  const [snapshot, setSnapshot] = useState<RewardsSnapshot | null>(null)

  useEffect(() => {
    try {
      const uid = getMockUserId()
      if (!uid) return

      const profile = getProfile(uid)
      const netWorth = getNetWorth(uid)
      const history = getNetWorthHistory(uid)
      const events = getHighlights(uid, 60)

      const latest = history[0]?.value ?? netWorth
      const oldest = history[history.length - 1]?.value ?? latest
      const netWorthDelta = latest - oldest

      const lastSavings = events.find((e) => e.type === 'savings')
      const lastDebt = events.find((e) => e.type === 'debt')
      const shieldChecks = events.filter((e) => e.icon === '🛡️').length

      setSnapshot({
        netWorth,
        netWorthDelta,
        totalSavings: profile?.total_savings ?? 0,
        totalDebt: profile?.total_debt ?? 0,
        streak: profile?.streak ?? 0,
        lastSavings,
        lastDebt,
        shieldChecks,
      })
    } catch {
      // ignore client-only failures
    }
  }, [])

  const netWorthLabel =
    snapshot && snapshot.netWorthDelta !== 0
      ? `${snapshot.netWorthDelta > 0 ? '+' : '-'}$${Math.abs(snapshot.netWorthDelta).toFixed(0)} since start`
      : 'No change recorded yet'

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6 overflow-hidden">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.035] px-5 py-4 shadow-[var(--shadow-soft)]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Money progress</p>
            <p className="text-sm text-white/70">See how your savings, debt, and checks are adding up over time.</p>
          </div>
          <div className="text-xs text-white/60 text-right">
            {snapshot ? `Current streak: ${snapshot.streak || 0} days` : 'Loading streak…'}
          </div>
        </header>

        <section className="grid flex-1 gap-5 overflow-hidden md:grid-cols-2 xl:auto-rows-[minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <div className="flex h-full flex-col rounded-xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Net worth</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {snapshot ? `$${snapshot.netWorth.toFixed(0)}` : '—'}
              </p>
              <p className="mt-1 text-sm text-white/60">{snapshot ? netWorthLabel : 'Tracking your overall position.'}</p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Savings so far</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {snapshot ? `$${snapshot.totalSavings.toFixed(0)}` : '—'}
              </p>
              <p className="mt-1 text-sm text-white/60">
                {snapshot?.lastSavings
                  ? `Last added $${Math.abs(snapshot.lastSavings.amount ?? 0).toFixed(0)} on ${snapshot.lastSavings.created_at.slice(0, 10)}.`
                  : 'Log a savings action on Track to start this history.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Debt remaining</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {snapshot ? (snapshot.totalDebt > 0 ? `$${snapshot.totalDebt.toFixed(0)}` : 'No debt tracked') : '—'}
              </p>
              <p className="mt-1 text-sm text-white/60">
                {snapshot?.lastDebt
                  ? `Last payment $${Math.abs(snapshot.lastDebt.amount ?? 0).toFixed(0)} on ${snapshot.lastDebt.created_at.slice(0, 10)}.`
                  : 'Add a debt and record a payment from Track to see progress here.'}
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Shield usage</p>
              <p className="mt-2 text-2xl font-semibold text-white">{snapshot ? snapshot.shieldChecks : '—'}</p>
              <p className="mt-1 text-sm text-white/60">
                {snapshot && snapshot.shieldChecks > 0
                  ? 'Logged buffer checks over your 30-day horizon.'
                  : 'Run a Shield check to start building your no-fee buffer history.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

"use client"

import { useMemo } from 'react'
import Link from 'next/link'
import { useProgression } from '@/lib/progression/manager'
import { StreakBadge } from '@/components/progression/StreakBadge'
import { XPBar } from '@/components/progression/XPBar'
import { useQuests } from '@/lib/quests/engine'
import { QuestCard } from '@/components/quests/QuestCard'

function Node({ i, status }: { i: number; status: 'done' | 'current' | 'locked' }) {
  const base = 'grid h-16 w-16 place-items-center rounded-2xl border text-sm font-semibold shadow-[var(--shadow-soft)]'
  const style =
    status === 'done'
      ? 'border-white/10 bg-white/[0.04] text-white/80'
      : status === 'current'
        ? 'border-[#f6c65b]/30 bg-white/[0.06] text-white'
        : 'border-white/10 bg-white/[0.02] text-white/45'
  return <div className={`${base} ${style}`}>Tier {i}</div>
}

export default function JourneyPage() {
  const { level } = useProgression()
  const quests = useQuests()
  const nodes = useMemo(() => {
    const total = 18
    const arr: Array<{ i: number; status: 'done' | 'current' | 'locked' }> = []
    for (let i = 1; i <= total; i++) {
      let status: 'done' | 'current' | 'locked' = 'locked'
      if (i < level) status = 'done'
      else if (i === level) status = 'current'
      arr.push({ i, status })
    }
    return arr
  }, [level])

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white/70">Progress</span>
            <StreakBadge className="border-none bg-transparent px-0 py-0 text-base font-semibold text-white shadow-none" />
          </div>
          <div className="flex-1 px-4">
            <XPBar />
          </div>
          <nav className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-white/70">
            <Link href="/app/track" className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 hover:text-white">Track</Link>
            <Link href="/app/rewards" className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 hover:text-white">Rewards</Link>
          </nav>
        </header>

        <section className="grid flex-1 gap-6 xl:grid-cols-2 xl:auto-rows-[minmax(0,1fr)]">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[var(--shadow-soft)]">
            <div className="relative z-10 h-full">
              <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-white">Progress overview</h1>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white/70">Tier {level}</span>
              </div>
              <div className="grid h-[calc(100%-48px)] grid-cols-3 gap-4 overflow-auto pr-2 sm:grid-cols-4 md:grid-cols-6">
                {nodes.map((n) => (
                  <Node key={n.i} i={n.i} status={n.status} />
                ))}
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[var(--shadow-soft)]">
            <div className="relative z-10 flex h-full flex-col">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">Current actions</h2>
                <Link href="/app/track" className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white/70 transition hover:text-white">Open track</Link>
              </div>
              <div className="grid flex-1 grid-cols-1 gap-4 overflow-auto pr-2 sm:grid-cols-2 lg:grid-cols-3">
                {quests.slice(0, 6).map((q) => (
                  <QuestCard key={q.id} quest={q} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

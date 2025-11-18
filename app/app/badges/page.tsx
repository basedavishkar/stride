"use client"

import { useMemo, useState } from 'react'
import { getAllBadges } from '@/lib/badges/registry'
import { getUnlockedBadgesDetailed } from '@/lib/badges/manager'
import { BadgeCard } from '@/components/badges/BadgeCard'
import { BadgeIcon } from '@/components/badges/BadgeIcon'

export default function BadgesPage() {
  const all = useMemo(() => getAllBadges(), [])
  const unlocked = useMemo(() => getUnlockedBadgesDetailed(), [])
  const unlockedIds = useMemo(() => new Set(unlocked.map((b) => b.id)), [unlocked])
  const [selected, setSelected] = useState<typeof all[number] | null>(null)

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6 overflow-hidden">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-5 shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-[0.12em] text-white/60">Badges &amp; milestones</div>
          <div className="text-xs text-white/60">Milestones you&apos;ve unlocked across Stride.</div>
        </header>

        <section className="flex-1 overflow-hidden">
          <div className="h-full overflow-auto rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[var(--shadow-soft)]">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {all.map((b) => (
                <BadgeCard key={b.id} badge={b} unlocked={unlockedIds.has(b.id)} onClick={() => setSelected(b)} />
              ))}
            </div>
          </div>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[var(--panel-solid)] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-4">
              <BadgeIcon badge={selected} />
              <div>
                <div className="font-display text-xl font-bold text-gold">{selected.title}</div>
                <div className="text-sm text-muted">{selected.caption}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

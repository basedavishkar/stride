"use client"

import { useMemo, useState } from 'react'
import { getAllBadges } from '@/lib/badges/registry'
import { getUnlockedBadgesDetailed } from '@/lib/badges/manager'
import { BadgeCard } from '@/components/badges/BadgeCard'
import { BadgeIcon } from '@/components/badges/BadgeIcon'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function BadgesPage() {
  const all = useMemo(() => getAllBadges(), [])
  const unlocked = useMemo(() => getUnlockedBadgesDetailed(), [])
  const unlockedIds = useMemo(() => new Set(unlocked.map((b) => b.id)), [unlocked])
  const [selected, setSelected] = useState<typeof all[number] | null>(null)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl"><span className="text-gradient">Badges</span></CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {all.map((b) => (
              <BadgeCard key={b.id} badge={b} unlocked={unlockedIds.has(b.id)} onClick={() => setSelected(b)} />
            ))}
          </div>
        </CardContent>
      </Card>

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

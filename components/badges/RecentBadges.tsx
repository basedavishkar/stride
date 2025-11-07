"use client"

import { useEffect, useState } from 'react'
import { Badge } from '@/lib/badges/registry'
import { getUnlockedBadgesDetailed } from '@/lib/badges/manager'
import { BadgeIcon } from './BadgeIcon'

export function RecentBadges() {
  const [badges, setBadges] = useState<Badge[]>([])

  useEffect(() => {
    const refresh = () => setBadges(getUnlockedBadgesDetailed().slice(0, 2))
    refresh()
    const onU = () => refresh()
    window.addEventListener('badges:update', onU)
    return () => window.removeEventListener('badges:update', onU)
  }, [])

  if (!badges.length) return null

  return (
    <div className="flex items-center gap-3">
      {badges.map((b) => (
        <div key={b.id} className="flex items-center gap-2 rounded-xl border border-[#ffd700]/30 bg-white/5 px-3 py-2">
          <div className="h-10 w-10">
            <BadgeIcon badge={b} />
          </div>
          <div>
            <div className="text-sm font-bold text-gold">{b.title}</div>
            <div className="text-xs text-muted">{b.caption}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

"use client"

import { useEffect, useMemo, useState } from 'react'
import { Badge } from '@/lib/badges/registry'
import { getUnlockedBadgesDetailed } from '@/lib/badges/manager'
import { BadgeIcon } from './BadgeIcon'

type RecentBadgesProps = {
  variant?: 'row' | 'grid'
  limit?: number
}

export function RecentBadges({ variant = 'row', limit }: RecentBadgesProps = {}) {
  const desired = useMemo(() => limit ?? (variant === 'grid' ? 3 : 2), [limit, variant])
  const [badges, setBadges] = useState<Badge[]>([])

  useEffect(() => {
    const refresh = () => setBadges(getUnlockedBadgesDetailed().slice(0, desired))
    refresh()
    const onU = () => refresh()
    window.addEventListener('badges:update', onU)
    return () => window.removeEventListener('badges:update', onU)
  }, [desired])

  if (!badges.length) return null

  const containerClass = variant === 'grid' ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : 'flex items-center gap-3'
  const iconWrapperClass = variant === 'grid' ? 'relative h-14 w-14 shrink-0' : 'relative h-12 w-12 shrink-0'
  const textClass = variant === 'grid' ? 'space-y-1 text-left' : 'text-left'

  return (
    <div className={containerClass}>
      {badges.map((b) => (
        <div
          key={b.id}
          className={`relative overflow-hidden rounded-2xl border border-[#ffd700]/30 bg-white/6 backdrop-blur-xl transition ${
            variant === 'grid'
              ? 'flex h-full flex-col gap-3 p-4 shadow-[0_16px_48px_rgba(8,10,32,0.36)] hover:border-[#ffd700]/45'
              : 'flex items-center gap-2 px-3 py-2'
          }`}
        >
          <div className={iconWrapperClass}>
            <BadgeIcon badge={b} />
          </div>
          <div className={textClass}>
            <div className="text-sm font-bold text-gold">{b.title}</div>
            <div className="text-xs text-white/60">{b.caption}</div>
          </div>
          <span className="sr-only">Badge unlocked: {b.title}</span>
        </div>
      ))}
    </div>
  )
}

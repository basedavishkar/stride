"use client"

import { Badge } from '@/lib/badges/registry'
import { BadgeIcon } from './BadgeIcon'
import { Card, CardContent } from '@/components/ui/card'

export function BadgeCard({ badge, unlocked, onClick }: { badge: Badge; unlocked: boolean; onClick?: () => void }) {
  const cardState = unlocked
    ? 'border-white/16 hover:border-white/22'
    : 'border-white/8 hover:border-white/14 opacity-70'

  return (
    <Card
      onClick={onClick}
      className={`cursor-pointer transition-colors ${cardState}`}
    >
      <CardContent className="flex items-center gap-4 py-4">
        <div className="relative">
          <BadgeIcon badge={badge} />
          {!unlocked && (
            <div className="pointer-events-none absolute inset-0 rounded-full border border-white/15 bg-black/35" />
          )}
        </div>
        <div className="flex-1">
          <div className={`font-display text-base font-semibold ${unlocked ? 'text-white' : 'text-white/70'}`}>
            {badge.title}
          </div>
          <div className="text-sm text-white/60">{badge.caption}</div>
        </div>
      </CardContent>
    </Card>
  )
}

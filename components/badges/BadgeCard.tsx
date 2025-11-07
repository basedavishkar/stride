"use client"

import { Badge } from '@/lib/badges/registry'
import { BadgeIcon } from './BadgeIcon'
import { Card, CardContent } from '@/components/ui/card'

export function BadgeCard({ badge, unlocked, onClick }: { badge: Badge; unlocked: boolean; onClick?: () => void }) {
  return (
    <Card onClick={onClick} className={`cursor-pointer transition-all ${unlocked ? 'border-[#ffd700]/50 hover:border-[#ffd700]/70' : 'opacity-60 grayscale hover:opacity-80'}`}>
      <CardContent className="flex items-center gap-4 py-4">
        <div className={`relative ${unlocked ? 'animate-pulse-glow' : ''}`}>
          <BadgeIcon badge={badge} />
          {!unlocked && (
            <div className="absolute inset-0 grid place-items-center rounded-full bg-black/50 text-white/80">
              <svg viewBox="0 0 24 24" className="h-7 w-7">
                <path d="M12 1a5 5 0 0 1 5 5v4h1a2 2 0 0 1 2 2v9H4V12a2 2 0 0 1 2-2h1V6a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v4h6V6a3 3 0 0 0-3-3z" fill="#fff"/>
              </svg>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className={`font-display text-base font-bold ${unlocked ? 'text-gold' : ''}`}>{badge.title}</div>
          <div className="text-sm text-muted">{badge.caption}</div>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import { useEffect, useState } from 'react'
import { BADGE_REGISTRY, BadgeId } from '@/lib/badges/registry'
import { BadgeIcon } from './BadgeIcon'
import { Button } from '@/components/ui/button'
import { confettiBurst } from '@/lib/animations'
import Link from 'next/link'

export function BadgeUnlockModal() {
  const [open, setOpen] = useState(false)
  const [badgeId, setBadgeId] = useState<BadgeId | null>(null)

  useEffect(() => {
    const onUnlock = async (e: Event) => {
      const id = (e as CustomEvent).detail?.id as BadgeId
      if (!id) return
      setBadgeId(id)
      setOpen(true)
      await confettiBurst({ y: 0.25 })
    }
    window.addEventListener('badge:unlock', onUnlock)
    return () => window.removeEventListener('badge:unlock', onUnlock)
  }, [])

  if (!open || !badgeId) return null
  const badge = BADGE_REGISTRY[badgeId]

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#ffd700]/40 bg-[var(--panel-solid)]/95 p-6 shadow-[0_40px_120px_rgba(0,0,0,0.5)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#ffd700_0%,transparent_60%)] opacity-40 animate-pulse-glow" />
        <div className="relative z-10 text-center">
          <div className="mx-auto inline-block animate-pop">
            <BadgeIcon badge={badge} />
          </div>
          <div className="mt-4 font-display text-2xl font-extrabold text-gold">Badge Unlocked!</div>
          <div className="mt-1 text-lg font-semibold">{badge.title}</div>
          <div className="text-sm text-muted">{badge.caption}</div>
          <div className="mt-5 flex justify-center gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>Close</Button>
            <Link href="/app/rewards"><Button>View Rewards</Button></Link>
          </div>
        </div>
      </div>
    </div>
  )
}

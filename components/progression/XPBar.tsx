"use client"

import { useEffect, useRef, useState } from 'react'
import { Progress } from '@/components/ui/progress'
import { useProgression } from '@/lib/progression/manager'
import { pop } from '@/lib/animations'

export function XPBar({ className }: { className?: string }) {
  const { level, coins, progressPercent, xp } = useProgression()
  const [xpBurst, setXpBurst] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onXP(e: Event) {
      const amt = (e as CustomEvent).detail?.amount ?? 0
      setXpBurst(amt)
      if (ref.current) pop(ref.current)
      setTimeout(() => setXpBurst(null), 900)
    }
    window.addEventListener('xp:gain', onXP)
    return () => {
      window.removeEventListener('xp:gain', onXP)
    }
  }, [])

  return (
    <div ref={ref} className={className}>
      <div className="relative">
        <div className="flex items-center justify-between text-sm">
          <div className="font-medium">Tier {level}</div>
          <div className="text-muted">{Math.floor(progressPercent)}% · {xp} pts · {coins} credits</div>
        </div>
        {xpBurst ? (
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-4 animate-fly text-sm font-extrabold text-gold">+{xpBurst} pts</div>
        ) : null}
      </div>
      <div className="mt-2">
        <Progress value={progressPercent} />
      </div>
    </div>
  )
}

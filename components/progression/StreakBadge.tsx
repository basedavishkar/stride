"use client"

import { useEffect, useRef, useState } from 'react'
import { useStreak } from '@/lib/quests/engine'
import { confettiBurst, pop } from '@/lib/animations'

export function StreakBadge({ className = '' }: { className?: string }) {
  const streak = useStreak()
  const [bump, setBump] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onInc = async (event: Event) => {
      setBump(true)
      setCelebrating(true)
      if (ref.current) pop(ref.current)
      await confettiBurst({ y: 0.18 })
      setTimeout(() => setBump(false), 400)
      setTimeout(() => setCelebrating(false), 900)
    }
    window.addEventListener('streak:increment', onInc)
    return () => window.removeEventListener('streak:increment', onInc)
  }, [])

  if (!streak) {
    return (
      <div className={`relative inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/10 px-3 py-1 text-sm text-white/70 backdrop-blur-lg ${className}`}>
        <span className="text-xs">●</span> 0-day streak
      </div>
    )
  }

  return (
    <div className={`relative inline-flex items-center gap-1 rounded-full border border-brand-gold/50 bg-brand-gold/10 px-3 py-1 text-sm text-white ${className}`}>
      <div
        ref={ref}
        className={`relative inline-flex items-center gap-1 ${celebrating ? 'text-brand-gold-foreground' : ''}`}
      >
        <span className="text-xs">●</span> {streak}-day streak
      </div>
      <span
        className={`pointer-events-none absolute inset-0 -z-10 rounded-full blur-lg transition-opacity duration-500 ${celebrating ? 'opacity-80 bg-[radial-gradient(circle,rgba(246,198,91,0.3),transparent_65%)]' : 'opacity-0'}`}
      />
    </div>
  )
}

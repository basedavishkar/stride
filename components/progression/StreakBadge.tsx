"use client"

import { useEffect, useRef, useState } from 'react'
import { useStreak } from '@/lib/quests/engine'
import { pop } from '@/lib/animations'

export function StreakBadge({ className = '' }: { className?: string }) {
  const streak = useStreak()
  const [bump, setBump] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onInc = () => {
      setBump(true)
      if (ref.current) pop(ref.current)
      setTimeout(() => setBump(false), 400)
    }
    window.addEventListener('streak:increment', onInc)
    return () => window.removeEventListener('streak:increment', onInc)
  }, [])

  if (!streak) return (
    <div className={`inline-flex items-center gap-1 rounded-full border border-border bg-white px-3 py-1 text-sm text-muted ${className}`}>
      <span className="animate-flame">🔥</span> 0-day streak
    </div>
  )

  return (
    <div ref={ref} className={`inline-flex items-center gap-1 rounded-full border border-brand-gold/50 bg-brand-gold/10 px-3 py-1 text-sm ${bump ? 'animate-pop' : ''} ${className}`}>
      <span className="animate-flame">🔥</span> {streak}-day streak
    </div>
  )
}

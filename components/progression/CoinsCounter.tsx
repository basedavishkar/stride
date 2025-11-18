"use client"

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useProgression } from '@/lib/progression/manager'
import { pop } from '@/lib/animations'

const shimmer = 'before:absolute before:inset-0 before:rounded-full before:bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_65%)] before:opacity-60'

export function CoinsCounter({ className }: { className?: string }) {
  const { coins } = useProgression()
  const [burst, setBurst] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement | null>(null)
  const prevRef = useRef(coins)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function triggerBurst(amount: number) {
    if (amount <= 0) return
    setBurst(amount)
    if (ref.current) pop(ref.current)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setBurst(null), 900)
  }

  useEffect(() => {
    const diff = coins - prevRef.current
    prevRef.current = coins
    if (diff > 0) {
      triggerBurst(diff)
    }
  }, [coins])

  useEffect(() => {
    const handler = (event: Event) => {
      const diff = (event as CustomEvent).detail?.amount ?? 0
      triggerBurst(diff)
    }
    window.addEventListener('coins:increase', handler)
    return () => window.removeEventListener('coins:increase', handler)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-white/12 bg-white/10 p-6 shadow-[0_26px_80px_rgba(6,6,28,0.34)] backdrop-blur-2xl flex flex-col gap-4',
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_32%_-20%,rgba(255,255,255,0.2),transparent_75%)]" />
      <div className="relative flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.38em] text-white/55">Royal coins</div>
        {burst ? (
          <div className="pointer-events-none animate-fly text-sm font-semibold text-[#f6c65b]">+{burst}</div>
        ) : null}
      </div>
      <div className="relative flex items-center gap-6">
        <div
          className={cn(
            'relative flex h-16 w-16 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,239,196,0.95),rgba(246,198,91,0.82)_65%,rgba(187,133,37,0.68)_100%)] text-2xl font-semibold text-[#0b0f29] shadow-[0_18px_36px_rgba(6,6,24,0.45)]',
            shimmer,
          )}
        >
          ¤
        </div>
        <div className="space-y-1">
          <div className="text-3xl font-semibold text-white">{coins.toLocaleString()}</div>
          <p className="text-xs text-white/65">Earn coins each time you power up quests and money moves.</p>
        </div>
      </div>
      <div className="relative grid grid-cols-3 gap-2 text-[10px] uppercase tracking-[0.32em] text-white/45">
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-center">Quests</span>
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-center">Trackers</span>
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-center">Tower</span>
      </div>
    </div>
  )
}

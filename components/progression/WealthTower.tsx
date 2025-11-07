"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { FLOORS, floorIndexForXP, Floor } from '@/lib/progression/floors'
import { useProgression } from '@/lib/progression/manager'
import { confettiBurst } from '@/lib/animations'

export function WealthTower({ heightClass = 'h-[70vh]' }: { heightClass?: string } = {}) {
  const { xp } = useProgression()
  const currentIndex = useMemo(() => floorIndexForXP(xp), [xp])
  const containerRef = useRef<HTMLDivElement | null>(null)
  const floorRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [unlockedFloor, setUnlockedFloor] = useState<string | null>(null)

  useEffect(() => {
    const onUnlock = (e: Event) => {
      const f = (e as CustomEvent).detail as Floor
      setUnlockedFloor(f.id)
      confettiBurst({ y: 0.2 })
      setTimeout(() => setUnlockedFloor(null), 1800)
      const el = floorRefs.current[f.id]
      if (el && containerRef.current) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
    window.addEventListener('tower:unlock', onUnlock)
    return () => window.removeEventListener('tower:unlock', onUnlock)
  }, [])

  return (
    <div ref={containerRef} className={`${heightClass} w-full overflow-y-auto rounded-3xl border border-white/15 bg-gradient-to-b from-[var(--panel)]/95 to-[var(--bg)]/90 backdrop-blur-2xl shadow-[0_30px_90px_rgba(10,11,20,0.7)]`}>
      <div className="relative">
        {/* Vertical line - GOLD TOWER SPINE */}
        <div className="pointer-events-none absolute left-6 top-0 h-full w-1 bg-gradient-to-b from-[#b48c00] via-[#ffd700] to-[#fff1a8] shadow-[0_0_20px_rgba(255,215,0,0.4)]" />
        <ol className="space-y-6 p-6">
          {FLOORS.map((f, i) => {
            const isCurrent = i === currentIndex
            const isUnlockedGlow = unlockedFloor === f.id
            return (
              <li key={f.id} className="relative">
                {/* marker - PREMIUM FLOOR INDICATOR */}
                <div className="absolute -left-2 top-3">
                  <div className={`h-6 w-6 rounded-full border-[3px] shadow-lg transition-all ${isCurrent ? 'border-brand-gold bg-gradient-to-br from-brand-gold to-brand-amber animate-glow scale-110' : 'border-white/30 bg-white/10'}`}>
                    {isCurrent && <div className="absolute inset-0 rounded-full bg-brand-gold/50 animate-ping" />}
                  </div>
                </div>
                <div
                  ref={(el) => {
                    floorRefs.current[f.id] = el
                  }}
                  className={`ml-10 rounded-2xl border p-5 transition-all backdrop-blur-sm ${
                    isCurrent ? 'border-brand-gold/60 bg-gradient-to-br from-[#b48c00]/15 via-[#ffd700]/10 to-[#fff1a8]/10 shadow-[0_0_40px_rgba(255,215,0,0.35),0_0_80px_rgba(255,215,0,0.2)] animate-glow scale-105' : 'border-white/10 bg-white/5 hover:bg-white/8 hover:border-white/20'
                  } ${isUnlockedGlow ? 'ring-4 ring-brand-gold/60 animate-pop animate-glow shadow-[0_0_60px_rgba(255,215,0,0.6)]' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`font-display text-lg font-bold ${isCurrent ? 'text-gold' : 'text-white'}`}>
                      {f.name}
                    </div>
                    <div className={`text-sm font-bold px-3 py-1 rounded-full ${isCurrent ? 'bg-brand-gold/20 text-brand-gold' : 'bg-white/10 text-muted'}`}>
                      {f.xpRequired} XP
                    </div>
                  </div>
                  <p className={`mt-2 text-sm ${isCurrent ? 'text-white/90' : 'text-muted'}`}>{f.description}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

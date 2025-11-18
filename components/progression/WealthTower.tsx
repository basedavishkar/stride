"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { FLOORS, floorIndexForXP, Floor } from '@/lib/progression/floors'
import { useProgression } from '@/lib/progression/manager'

type FloorTheme = {
  gradient: string
  accent: string
  glow: string
  beam: string
}

const FLOOR_THEMES: FloorTheme[] = [
  {
    gradient: 'from-[rgba(246,198,91,0.35)] via-[rgba(31,36,86,0.82)] to-[rgba(14,17,46,0.92)]',
    accent: 'rgba(246,198,91,0.75)',
    glow: '0 0 55px rgba(246,198,91,0.4)',
    beam: 'linear-gradient(180deg, rgba(246,198,91,0) 0%, rgba(246,198,91,0.75) 50%, rgba(246,198,91,0) 100%)',
  },
  {
    gradient: 'from-[rgba(106,61,248,0.32)] via-[rgba(28,32,82,0.85)] to-[rgba(12,15,42,0.92)]',
    accent: 'rgba(106,61,248,0.7)',
    glow: '0 0 50px rgba(106,61,248,0.38)',
    beam: 'linear-gradient(180deg, rgba(106,61,248,0) 0%, rgba(106,61,248,0.7) 50%, rgba(106,61,248,0) 100%)',
  },
  {
    gradient: 'from-[rgba(95,231,211,0.25)] via-[rgba(24,38,86,0.82)] to-[rgba(11,17,43,0.92)]',
    accent: 'rgba(95,231,211,0.65)',
    glow: '0 0 48px rgba(95,231,211,0.34)',
    beam: 'linear-gradient(180deg, rgba(95,231,211,0) 0%, rgba(95,231,211,0.65) 50%, rgba(95,231,211,0) 100%)',
  },
  {
    gradient: 'from-[rgba(70,255,138,0.26)] via-[rgba(25,35,74,0.82)] to-[rgba(12,18,44,0.92)]',
    accent: 'rgba(70,255,138,0.7)',
    glow: '0 0 50px rgba(70,255,138,0.32)',
    beam: 'linear-gradient(180deg, rgba(70,255,138,0) 0%, rgba(70,255,138,0.7) 50%, rgba(70,255,138,0) 100%)',
  },
]

export function WealthTower({ heightClass = 'h-[70vh]' }: { heightClass?: string } = {}) {
  const { xp } = useProgression()
  const currentIndex = useMemo(() => floorIndexForXP(xp), [xp])
  const floorRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [unlockedFloor, setUnlockedFloor] = useState<string | null>(null)

  useEffect(() => {
    const onUnlock = (e: Event) => {
      const f = (e as CustomEvent).detail as Floor
      setUnlockedFloor(f.id)
      setTimeout(() => setUnlockedFloor(null), 2000)
      const el = floorRefs.current[f.id]
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
    window.addEventListener('tower:unlock', onUnlock)
    return () => window.removeEventListener('tower:unlock', onUnlock)
  }, [])

  return (
    <div className={`${heightClass} relative overflow-hidden rounded-[32px] border border-white/12 bg-transparent shadow-[0_40px_120px_rgba(10,12,30,0.65)]`}>
      <div className="pointer-events-none absolute inset-0 tower-sky opacity-85" />

      <div className="relative flex h-full flex-col justify-end px-6 pb-12 pt-16">
        <div className="relative mx-auto flex h-full w-full max-w-md flex-col justify-end">
          <div className="pointer-events-none absolute -top-10 left-1/2 h-16 w-[70%] -translate-x-1/2 rounded-b-[36px] bg-[linear-gradient(180deg,rgba(246,198,91,0.35),rgba(12,16,46,0))] blur-lg opacity-65" />
          <div className="pointer-events-none absolute -top-6 left-1/2 h-8 w-[58%] -translate-x-1/2 rounded-b-[22px] bg-[linear-gradient(180deg,rgba(255,255,255,0.45),rgba(246,198,91,0.25),rgba(12,16,46,0))] opacity-75" />
          <div className="relative rounded-[34px] border border-white/16 bg-gradient-to-b from-[rgba(25,31,78,0.92)] via-[rgba(14,18,56,0.9)] to-[rgba(8,11,33,0.92)] p-6 pb-10 shadow-[0_30px_90px_rgba(9,12,32,0.55)] backdrop-blur-3xl">
            <div className="pointer-events-none absolute left-1/2 top-10 bottom-10 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-[rgba(246,198,91,0.55)] to-transparent" />
            <div className="relative z-10 max-h-[460px] space-y-4 overflow-y-auto pr-2">
              {FLOORS.map((f, i) => {
                const isCurrent = i === currentIndex
                const isUnlockedGlow = unlockedFloor === f.id
                const locked = i > currentIndex
                const theme = FLOOR_THEMES[i % FLOOR_THEMES.length]
                return (
                  <div key={f.id} ref={(el) => { floorRefs.current[f.id] = el }}>
                    <div
                      className={`relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-r ${theme.gradient} px-5 py-4 transition-all duration-500 backdrop-blur-xl ${
                        isCurrent ? 'ring-2 ring-[rgba(246,198,91,0.65)]' : 'hover:ring-1 hover:ring-white/15'
                      } ${locked ? 'opacity-60 saturate-[.75]' : ''} ${isUnlockedGlow ? 'scale-[1.01]' : ''}`}
                      style={{ boxShadow: isCurrent || isUnlockedGlow ? theme.glow : undefined }}
                    >
                      <span
                        className="absolute left-2 top-1/2 h-14 w-[3px] -translate-y-1/2 rounded-full opacity-80"
                        style={{ background: theme.beam, opacity: isCurrent ? 1 : 0.45 }}
                      />
                      {isUnlockedGlow && (
                        <div className="pointer-events-none absolute inset-0 rounded-3xl border border-[rgba(246,198,91,0.5)]" />
                      )}
                      <div className="relative z-10 flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-[rgba(12,16,46,0.6)] shadow-[0_12px_25px_rgba(4,6,20,0.45)]">
                          <div
                            className="h-8 w-8 rounded-full"
                            style={{ background: `radial-gradient(circle at 30% 30%, ${theme.accent}, rgba(14,18,44,0.6))` }}
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-3">
                            <div className={`font-display text-lg font-semibold ${isCurrent ? 'text-gold' : 'text-white'}`}>{f.name}</div>
                            <div className={`rounded-full px-3 py-1 text-xs font-semibold ${isCurrent ? 'bg-[rgba(246,198,91,0.22)] text-gold' : 'bg-white/10 text-muted'}`}>
                              {f.xpRequired} pts
                            </div>
                          </div>
                          <p className={`text-sm leading-relaxed ${isCurrent ? 'text-white/95' : 'text-muted'}`}>{f.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

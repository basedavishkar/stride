"use client"

import { useMemo, useState } from 'react'
import { useProgression } from '@/lib/progression/manager'
import { FLOORS, floorIndexForXP } from '@/lib/progression/floors'

function useTowerSlice() {
  const { xp } = useProgression()
  const currentIndex = useMemo(() => floorIndexForXP(xp), [xp])

  return useMemo(() => {
    const start = Math.max(0, currentIndex - 1)
    const slice = FLOORS.slice(start, start + 5)
    return {
      currentIndex,
      startIndex: start,
      floors: slice,
    }
  }, [currentIndex])
}

export function TowerPreview() {
  const { floors, currentIndex, startIndex } = useTowerSlice()
  const [pulseIndex] = useState(() => currentIndex)

  return (
    <div className="relative flex h-full flex-col justify-end">
      <div className="pointer-events-none absolute inset-x-6 bottom-6 h-24 rounded-full bg-[radial-gradient(circle,rgba(10,13,33,0.7),transparent_65%)] blur-3xl" />
      <div className="flex flex-col gap-4">
        {floors.map((floor, localIdx) => {
          const absoluteIndex = startIndex + localIdx
          const isCurrent = absoluteIndex === currentIndex
          const isPulse = absoluteIndex === pulseIndex
          const progressClass = isCurrent ? 'w-[72%]' : absoluteIndex < currentIndex ? 'w-full opacity-90' : 'w-[18%] opacity-60'

          return (
            <div
              key={floor.id}
              className={`group relative overflow-hidden rounded-[28px] border border-white/12 bg-[linear-gradient(135deg,rgba(19,24,60,0.92),rgba(11,15,38,0.78))] px-6 py-5 backdrop-blur-2xl transition duration-600 ${
                isCurrent ? 'scale-[1.025] border-[#f6c65b]/55 shadow-[0_30px_80px_rgba(6,9,28,0.72)]' : 'shadow-[0_22px_58px_rgba(4,6,20,0.48)]'
              } ${isPulse ? 'animate-gentle-pulse' : ''}`}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(circle_at_50%_0%,rgba(246,198,91,0.38),transparent_68%)] opacity-80" />
              <div className="pointer-events-none absolute -left-16 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,239,196,0.28),transparent_70%)] blur-3xl" />
              <div className="pointer-events-none absolute right-4 top-4 h-9 w-9 rounded-full border border-white/18 opacity-40" />
              <div className="relative flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(255,239,196,0.95),rgba(246,198,91,0.82))] text-[0.6rem] font-semibold uppercase tracking-[0.28em] text-[#0b0f29]/70 ${
                  isCurrent ? 'shadow-[0_0_35px_rgba(246,198,91,0.55)]' : ''
                }`}
                >
                  {absoluteIndex + 1}
                </div>
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-white/12">
                    <div className={`h-full rounded-full bg-gradient-to-r from-[#f6c65b] via-[#ffe9b8] to-[#f6c65b] transition-all duration-700 ${progressClass}`} />
                  </div>
                </div>
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/6">
                  <div className="absolute inset-[22%] rounded-full border border-white/30" />
                  <div className="absolute inset-[35%] rounded-full bg-[radial-gradient(circle,rgba(246,198,91,0.55),transparent_60%)]" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

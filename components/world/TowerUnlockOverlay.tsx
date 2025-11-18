"use client"

import { useEffect, useState } from 'react'
import { confettiBurst } from '@/lib/animations'

export function TowerUnlockOverlay() {
  const [open, setOpen] = useState(false)
  const [floorName, setFloorName] = useState<string>('')

  useEffect(() => {
    const onUnlock = async (e: Event) => {
      const d = (e as CustomEvent).detail as { id?: string; name?: string }
      setFloorName(d?.name ?? 'New Floor')
      setOpen(true)
      await confettiBurst({ y: 0.2 })
      setTimeout(() => setOpen(false), 2200)
    }
    window.addEventListener('tower:unlock', onUnlock)
    return () => window.removeEventListener('tower:unlock', onUnlock)
  }, [])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative z-10 w-[min(520px,92vw)] overflow-hidden rounded-[28px] border border-white/14 bg-[linear-gradient(180deg,rgba(22,24,58,0.96),rgba(10,11,34,0.94))] p-6 text-center shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(246,198,91,0.32),transparent_70%)]" />
        <div className="relative z-10 space-y-2">
          <div className="text-[11px] uppercase tracking-[0.38em] text-white/60">Tower unlocked</div>
          <div className="font-display text-2xl font-extrabold text-gold">{floorName}</div>
          <div className="text-sm text-white/70">Your skyline just lit up. Keep the momentum.</div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from 'react'
import { confettiBurst } from '@/lib/animations'
import { subscribeLevelUp } from '@/lib/progression/manager'

export function LevelUpToast() {
  const [visible, setVisible] = useState(false)
  const [level, setLevel] = useState<number | null>(null)

  useEffect(() => {
    const unsub = subscribeLevelUp(async (lvl) => {
      setLevel(lvl)
      setVisible(true)
      await confettiBurst({ y: 0.3 })
      setTimeout(() => setVisible(false), 2500)
    })
    return () => unsub()
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-start justify-center p-4 sm:p-6">
      <div
        className={`transition-all duration-300 ${visible ? 'translate-y-0 opacity-100 animate-glow' : '-translate-y-6 opacity-0'}`}
      >
        <div className="pointer-events-auto rounded-xl border border-brand-purple/30 bg-[var(--panel-solid)]/95 px-5 py-3 shadow-soft animate-pop">
          <div className="font-display text-lg font-bold text-gradient">Level Up!</div>
          <div className="text-sm text-muted">Welcome to Level {level}</div>
        </div>
      </div>
    </div>
  )
}

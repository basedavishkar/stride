"use client"

import { useEffect, useMemo, useState } from 'react'

type Mood = 'idle' | 'happy' | 'celebrate'

export function WealthSprite({ accent = '#f6c65b' }: { accent?: string }) {
  const [mood, setMood] = useState<Mood>('idle')
  useEffect(() => {
    if (typeof window === 'undefined') return
    const timers: number[] = []
    const trigger = (state: Mood, duration = 1600) => {
      setMood(state)
      const timer = window.setTimeout(() => setMood('idle'), duration)
      timers.push(timer)
    }
    const onXP = () => trigger('happy', 1500)
    const onBadge = () => trigger('celebrate', 1900)
    const onTower = () => trigger('celebrate', 2100)
    const onNetWorth = () => trigger('happy', 1700)
    window.addEventListener('xp:gain', onXP)
    window.addEventListener('badge:unlock', onBadge)
    window.addEventListener('tower:unlock', onTower)
    window.addEventListener('networth:positive', onNetWorth)
    return () => {
      window.removeEventListener('xp:gain', onXP)
      window.removeEventListener('badge:unlock', onBadge)
      window.removeEventListener('tower:unlock', onTower)
      window.removeEventListener('networth:positive', onNetWorth)
      timers.forEach((t) => clearTimeout(t))
    }
  }, [])

  const animationClass = useMemo(() => {
    switch (mood) {
      case 'happy':
        return 'animate-sprite-happy'
      case 'celebrate':
        return 'animate-sprite-celebrate'
      default:
        return 'animate-floaty'
    }
  }, [mood])

  return (
    <div className="pointer-events-none select-none">
      <div
        className={`relative flex h-20 w-20 items-center justify-center rounded-full shadow-[0_0_35px_rgba(246,198,91,0.45)] transition-transform duration-500 ${animationClass}`}
        style={{
          background: `radial-gradient(circle at 30% 30%, ${accent}aa 0%, ${accent}55 45%, rgba(12,16,46,0.8) 100%)`,
        }}
      >
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ffffff33_0%,transparent_40%,#ffffff33_80%,transparent_100%)] opacity-70 animate-sparkle-pulse" />
        <div className="absolute inset-1 rounded-full bg-[rgba(10,13,33,0.82)] backdrop-blur-lg" />
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="h-3 w-3 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
            <span className="h-3 w-3 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
          </div>
          <div className="h-1 w-8 rounded-full bg-gradient-to-r from-transparent via-white/70 to-transparent" />
        </div>
        <div className="absolute -bottom-3 h-8 w-16 rounded-full bg-gradient-to-r from-transparent via-[rgba(0,0,0,0.35)] to-transparent blur-xl" />
      </div>
    </div>
  )
}

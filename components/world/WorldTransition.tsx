"use client"

import { useEffect, useState } from 'react'

export function WorldTransition() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onGo = () => {
      setOpen(true)
      setTimeout(() => setOpen(false), 1100)
    }
    window.addEventListener('world:transition', onGo)
    return () => window.removeEventListener('world:transition', onGo)
  }, [])

  if (!open) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[85] overflow-hidden">
      <div className="absolute inset-0 animate-[fade-in_0.3s_ease] bg-black/40" />
      <div className="absolute left-1/2 top-1/2 h-[160vmax] w-[160vmax] -translate-x-1/2 -translate-y-1/2 animate-[scale-in_1s_ease] rounded-full bg-[radial-gradient(circle_at_center,rgba(246,198,91,0.35),transparent_65%)]" />
    </div>
  )
}

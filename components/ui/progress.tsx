"use client"
import * as React from 'react'
import { twMerge } from 'tailwind-merge'

export function Progress({ value, className }: { value: number; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className={twMerge('relative h-3 w-full overflow-hidden rounded-full bg-white/10 shadow-inner', className)}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#b48c00] via-[#ffd700] to-[#fff1a8] animate-liquid [background-size:120px_100%]"
        style={{ width: `${clamped}%` }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent)] bg-[length:200%_100%] animate-shimmer mix-blend-screen" />
    </div>
  )
}

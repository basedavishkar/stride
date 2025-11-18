"use client"
import * as React from 'react'
import { twMerge } from 'tailwind-merge'

type Variant = 'gold' | 'danger' | 'water'

export function Progress({ value, className, variant = 'gold' }: { value: number; className?: string; variant?: Variant }) {
  const clamped = Math.max(0, Math.min(100, value))
  const gradient = {
    gold: 'bg-gradient-to-r from-[#b48c00] via-[#ffd700] to-[#fff1a8]',
    danger: 'bg-gradient-to-r from-[#7a1622] via-[#ff4d6d] to-[#ffd0da]',
    water: 'bg-gradient-to-r from-[#0066ff] via-[#00d1ff] to-[#aefaff]',
  }[variant]
  return (
    <div className={twMerge('relative h-3 w-full overflow-hidden rounded-full bg-white/10 shadow-inner', className)}>
      <div
        className={twMerge('h-full rounded-full animate-liquid [background-size:120px_100%]', gradient)}
        style={{ width: `${clamped}%` }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent)] bg-[length:200%_100%] animate-shimmer mix-blend-screen" />
    </div>
  )
}

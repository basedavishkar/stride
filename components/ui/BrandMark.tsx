"use client"

import Link from 'next/link'

const gradientText = 'bg-gradient-to-r from-[#f6c65b] via-[#ffe5a3] to-[#f6c65b] text-transparent bg-clip-text'

export function BrandMark({ href = '/', compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2 rounded-full px-2 py-1 transition hover:bg-white/10">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(246,198,91,0.9),rgba(136,98,28,0.8))] text-sm font-semibold text-[#0a0c22] shadow-[0_8px_18px_rgba(6,6,18,0.45)]">
        S
      </span>
      {!compact && (
        <span className={`font-display text-xl font-semibold tracking-tight ${gradientText}`}>Stride</span>
      )}
    </Link>
  )
}

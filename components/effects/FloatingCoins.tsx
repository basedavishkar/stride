"use client"

import { useEffect, useState } from 'react'

type FloatingCoinsProps = {
  className?: string
}

export function FloatingCoins({ className = '' }: FloatingCoinsProps) {
  const [mounted, setMounted] = useState(false)
  const [coins] = useState(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: 8 + Math.random() * 84,
      top: 6 + Math.random() * 70,
      size: 1.8 + Math.random() * 1.8,
      duration: 4 + Math.random() * 3,
      delay: Math.random() * 4,
    }))
  )

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}>
      {coins.map((coin) => (
        <div
          key={coin.id}
          className="absolute animate-float-coin opacity-70"
          style={{
            left: `${coin.left}%`,
            top: `${coin.top}%`,
            width: `${coin.size}rem`,
            height: `${coin.size}rem`,
            animationDuration: `${coin.duration}s`,
            animationDelay: `${coin.delay}s`,
            background:
              'radial-gradient(circle at 30% 30%, rgba(255,239,196,0.95) 0%, rgba(246,198,91,0.9) 55%, rgba(187,133,37,0.68) 100%)',
            borderRadius: '50%',
            boxShadow: '0 18px 38px rgba(9,11,32,0.45), inset 0 4px 8px rgba(255,255,255,0.35)',
            transformOrigin: '50% 50%',
          }}
        >
          <div className="pointer-events-none absolute inset-[22%] rounded-full border border-white/40 opacity-80" />
          <div className="pointer-events-none absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.75),transparent_65%)] opacity-70" />
        </div>
      ))}
    </div>
  )
}

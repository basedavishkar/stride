"use client"

import { useEffect, useState } from 'react'

export function FloatingCoins() {
  const [coins] = useState(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: 10 + Math.random() * 80,
      top: 10 + Math.random() * 80,
      size: 1.5 + Math.random() * 1.5,
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 3,
    }))
  )

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {coins.map((coin) => (
        <div
          key={coin.id}
          className="absolute opacity-20 animate-float-coin"
          style={{
            left: `${coin.left}%`,
            top: `${coin.top}%`,
            fontSize: `${coin.size}rem`,
            animationDuration: `${coin.duration}s`,
            animationDelay: `${coin.delay}s`,
          }}
        >
          💰
        </div>
      ))}
    </div>
  )
}

"use client"

import { useEffect, useState } from 'react'

export function MoneyRain({ active }: { active: boolean }) {
  const [coins, setCoins] = useState<{ id: number; left: number; delay: number; emoji: string }[]>([])

  useEffect(() => {
    if (!active) {
      setCoins([])
      return
    }

    const emojis = ['💰', '💵', '💸', '🪙', '💎', '✨']
    const newCoins = Array.from({ length: 15 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
    }))
    setCoins(newCoins)

    const timer = setTimeout(() => setCoins([]), 4000)
    return () => clearTimeout(timer)
  }, [active])

  if (!coins.length) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {coins.map((coin) => (
        <div
          key={coin.id}
          className="absolute text-3xl animate-money-rain"
          style={{
            left: `${coin.left}%`,
            top: '-10%',
            animationDelay: `${coin.delay}s`,
            animationDuration: '3s',
          }}
        >
          {coin.emoji}
        </div>
      ))}
    </div>
  )
}

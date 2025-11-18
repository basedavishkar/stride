"use client"

import { useEffect, useRef, useState } from 'react'

let idCounter = 0

type Bubble = {
  id: number
  amount: number
  left: number
  hue: number
}

export function XPBubbles() {
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const timeoutMap = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())

  useEffect(() => {
    function pushBubble(amount: number) {
      if (amount <= 0) return
      const id = idCounter++
      const bubble: Bubble = {
        id,
        amount,
        left: 20 + Math.random() * 60,
        hue: 42 + Math.random() * 14,
      }
      setBubbles((prev) => [...prev, bubble])
      const timeout = setTimeout(() => {
        setBubbles((prev) => prev.filter((item) => item.id !== id))
        timeoutMap.current.delete(id)
      }, 1600)
      timeoutMap.current.set(id, timeout)
    }

    const handler = (event: Event) => {
      const amount = (event as CustomEvent).detail?.amount ?? 0
      pushBubble(amount)
    }

    window.addEventListener('xp:gain', handler)
    return () => {
      window.removeEventListener('xp:gain', handler)
      timeoutMap.current.forEach((timeout) => clearTimeout(timeout))
      timeoutMap.current.clear()
    }
  }, [])

  if (!bubbles.length) return null

  return (
    <div className="pointer-events-none absolute inset-0">
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center text-[11px] font-semibold text-[#f8e6b4] drop-shadow-[0_4px_12px_rgba(9,9,26,0.65)] animate-xp-bubble"
          style={{ left: `${bubble.left}%`, color: `hsl(${bubble.hue}, 82%, 78%)` }}
        >
          +{bubble.amount} XP
        </div>
      ))}
    </div>
  )
}

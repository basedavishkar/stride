"use client"

import React from 'react'
import { Badge } from '@/lib/badges/registry'

function Medal({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid h-20 w-20 place-items-center rounded-full shadow-[0_10px_30px_rgba(255,215,0,0.35)]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_25%,#fff7b3_0%,#ffd700_40%,#b28900_85%)]" />
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(255,255,255,0.35)_0%,transparent_15%,transparent_85%,rgba(255,255,255,0.35)_100%)]" />
      <div className="relative z-10 text-black/80">
        {children}
      </div>
    </div>
  )
}

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-10 w-10">
      {children}
    </svg>
  )
}

const ICONS: Record<Badge['icon'], React.ReactNode> = {
  trophy: (
    <Svg>
      <path d="M7 4h10v2h2a3 3 0 0 1-3 3h-1.1A4 4 0 0 1 13 12v1h3v2H8v-2h3v-1a4 4 0 0 1-1.9-3H8A3 3 0 0 1 5 6h2V4z" fill="#7a5c00" />
    </Svg>
  ),
  seed: (
    <Svg>
      <path d="M12 4c4 0 8 4 8 8 0 2.5-1.5 6-5 6-5 0-7-4-7-7 0-3 2-7 4-7z" fill="#6a4f00" />
    </Svg>
  ),
  flame: (
    <Svg>
      <path d="M12 2s4 4 4 7a4 4 0 1 1-8 0c0-3 4-7 4-7z" fill="#b87300" />
    </Svg>
  ),
  shield: (
    <Svg>
      <path d="M12 3l7 3v5c0 5-4 8-7 10-3-2-7-5-7-10V6l7-3z" fill="#7a5c00" />
    </Svg>
  ),
  ban: (
    <Svg>
      <circle cx="12" cy="12" r="9" stroke="#7a5c00" strokeWidth="3" fill="none" />
      <path d="M6 6l12 12" stroke="#7a5c00" strokeWidth="3" />
    </Svg>
  ),
  balance: (
    <Svg>
      <path d="M12 3l-5 9h10l-5-9zm0 5l2 4h-4l2-4zm-7 8h14v2H5v-2z" fill="#7a5c00" />
    </Svg>
  ),
}

export function BadgeIcon({ badge }: { badge: Badge }) {
  return <Medal>{ICONS[badge.icon]}</Medal>
}

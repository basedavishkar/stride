"use client"

import { useId, useMemo } from 'react'

export function Sparkline({ data, height = 56, className = '' }: { data: number[]; height?: number; className?: string }) {
  const id = useId().replace(/[:]/g, '')
  const { path, area, min, max } = useMemo(() => {
    const values = data.length ? data : [0]
    const min = Math.min(...values)
    const max = Math.max(...values)
    const pad = (max - min) * 0.1 || 1
    const yMin = min - pad
    const yMax = max + pad
    const W = Math.max(1, values.length - 1)
    const H = height
    const scaleX = (i: number) => (i / W) * 100
    const scaleY = (v: number) => (1 - (v - yMin) / (yMax - yMin)) * H
    const points = values.map((v, i) => `${scaleX(i)},${scaleY(v)}`)
    const d = `M ${points.join(' L ')}`
    const a = `M 0,${H} L ${points.join(' L ')} L 100,${H} Z`
    return { path: d, area: a, min, max }
  }, [data, height])

  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className={className}>
      <defs>
        <linearGradient id={`line-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#ffd700" />
        </linearGradient>
        <linearGradient id={`fill-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffd700" stopOpacity="0.35" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#fill-${id})`} opacity={0.45} />
      <path d={path} fill="none" stroke={`url(#line-${id})`} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

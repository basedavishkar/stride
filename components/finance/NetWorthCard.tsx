"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { confettiBurst, pop } from '@/lib/animations'
import { useNetWorth, useNetWorthHistory, setCashAndRecalc, recalcAndRecord } from '@/lib/finance/manager'
import { getMockUserId } from '@/lib/mock/session'
import { getProfile } from '@/lib/mock/store'
import { cn } from '@/lib/utils'

function formatCurrency(n: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n)
  } catch {
    return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
  }
}

type StatBadgeProps = {
  label: string
  value: string
  hint?: string
  tone?: 'pos' | 'neg' | 'neutral'
}

function StatBadge({ label, value, hint, tone = 'neutral' }: StatBadgeProps) {
  const toneClass = tone === 'pos' ? 'text-[#7afcc0]' : tone === 'neg' ? 'text-rose-300' : 'text-white'
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 shadow-[var(--shadow-soft)]">
      <div className="text-[10px] uppercase tracking-[0.12em] text-white/55">{label}</div>
      <div className={cn('mt-2 text-lg font-semibold', toneClass)}>{value}</div>
      {hint ? <div className="mt-1 text-xs text-white/55">{hint}</div> : null}
    </div>
  )
}

type TrendChipProps = {
  trendLabel: string
  changeValue: number
}

function TrendChip({ trendLabel, changeValue }: TrendChipProps) {
  const tone = changeValue > 0 ? 'text-[#7afcc0]' : changeValue < 0 ? 'text-rose-300' : 'text-white/70'
  const symbol = changeValue > 0 ? '▲' : changeValue < 0 ? '▼' : '◎'
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white/70">
      <span>{symbol}</span>
      <span className={cn('font-semibold', tone)}>{trendLabel}</span>
    </div>
  )
}

type NetWorthCardProps = {
  className?: string
  compact?: boolean
}

export function NetWorthCard({ className, compact }: NetWorthCardProps) {
  const { value, ready } = useNetWorth()
  const hist = useNetWorthHistory(14)
  const uid = getMockUserId()
  const currency = useMemo(() => (uid ? getProfile(uid)?.currency || 'USD' : 'USD'), [uid])

  const [display, setDisplay] = useState(0)
  const [delta, setDelta] = useState(0)
  const [tint, setTint] = useState<'pos' | 'neg' | null>(null)
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Ensure we compute and snapshot once on mount
    recalcAndRecord('mount')
  }, [])

  // animate count up
  useEffect(() => {
    if (!ready) return
    const from = display
    const to = value
    const change = to - from
    setDelta(change)
    setTint(change > 0 ? 'pos' : change < 0 ? 'neg' : null)
    const start = performance.now()
    const dur = 800
    // easeOutBack for a liquid/springy overshoot
    const ease = (t: number) => {
      const c1 = 1.70158
      const c3 = c1 + 1
      const p = Math.min(1, Math.max(0, t))
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
    }
    let raf = 0
    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / dur)
      setDisplay(from + change * ease(p))
      if (p < 1) raf = requestAnimationFrame(loop)
      else setTimeout(() => setTint(null), 400)
    }
    raf = requestAnimationFrame(loop)
    if (rootRef.current) pop(rootRef.current)
    return () => cancelAnimationFrame(raf)
  }, [ready, value])

  const data = hist.map((h) => h.value)
  const trendPct = useMemo(() => {
    if (data.length < 2) return 0
    const first = data[0]
    const last = data[data.length - 1]
    if (first === 0) return 0
    return ((last - first) / Math.abs(first)) * 100
  }, [data])

  const changeValue = data.length ? data[data.length - 1] - data[0] : 0
  const high = data.length ? Math.max(...data) : value
  const low = data.length ? Math.min(...data) : value
  const trendLabel = `${trendPct >= 0 ? '+' : ''}${trendPct.toFixed(1)}%`
  const signedCurrency = (amount: number) => {
    const formatted = formatCurrency(Math.abs(amount), currency)
    if (amount > 0) return `+${formatted}`
    if (amount < 0) return `-${formatted}`
    return formatted
  }
  const deltaTone = delta > 0 ? 'text-[#7afcc0]' : delta < 0 ? 'text-red-300' : 'text-white/60'
  const corridorPercent = useMemo(() => {
    if (high === low) return 50
    const ratio = ((value - low) / (high - low)) * 100
    return Math.min(100, Math.max(0, ratio))
  }, [value, high, low])
  const corridorDescriptor = useMemo(() => {
    if (corridorPercent >= 80) return 'Orbiting the local peak'
    if (corridorPercent >= 50) return 'Tracking above the midpoint'
    if (corridorPercent >= 20) return 'Recharging from the dip'
    return 'Holding near the support zone'
  }, [corridorPercent])

  // momentum and positive-cross feedback
  useEffect(() => {
    const onMomentum = (e: Event) => {
      const d = (e as CustomEvent).detail?.delta || 0
      if (Math.abs(d) >= 50 && rootRef.current) {
        rootRef.current.classList.add('ring-2', d > 0 ? 'ring-[#ffd700]/40' : 'ring-red-400/30')
        setTimeout(() => rootRef.current?.classList.remove('ring-2', 'ring-[#ffd700]/40', 'ring-red-400/30'), 600)
      }
    }
    const onPositive = async () => {
      await confettiBurst({ y: 0.25 })
    }
    window.addEventListener('networth:momentum', onMomentum)
    window.addEventListener('networth:positive', onPositive)
    return () => {
      window.removeEventListener('networth:momentum', onMomentum)
      window.removeEventListener('networth:positive', onPositive)
    }
  }, [])

  if (!ready) return null

  return (
    <Card
      ref={rootRef}
      className={cn('h-full', className)}
    >
      <CardHeader className={cn('pb-0', compact ? 'space-y-3' : 'space-y-5')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white/65">
              Net worth
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <CardTitle className="text-3xl font-semibold sm:text-[2.15rem]">Trajectory console</CardTitle>
              <TrendChip trendLabel={trendLabel} changeValue={changeValue} />
            </div>
            <p className="max-w-xl text-sm text-white/70">
              Live composite of your liquidity, savings, and debt across the latest fourteen cycles.
            </p>
          </div>
          <Button variant="secondary" onClick={() => setOpen(true)} className="self-start rounded-full px-4 py-2 text-sm font-medium">
            Update cash balance
          </Button>
        </div>
      </CardHeader>
      <CardContent className={cn(compact ? 'space-y-4 pt-4' : 'space-y-7 pt-7')}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr),minmax(0,0.9fr)]">
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-[0.12em] text-white/55">Current net worth</div>
              <div className={cn('text-4xl sm:text-[2.85rem] font-display font-semibold tracking-tight', tint === 'pos' ? 'text-[#ffd977]' : tint === 'neg' ? 'text-rose-300' : 'text-white')}>
                {formatCurrency(display, currency)}
              </div>
              <div className={cn('text-sm transition-colors', deltaTone)}>
                {delta === 0
                  ? 'No change since last update'
                  : `${delta > 0 ? '▲' : '▼'} ${formatCurrency(Math.abs(delta), currency)} since last update`}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-white/55">
                <span>14 day corridor</span>
                <span>{corridorDescriptor}</span>
              </div>
              <div className="relative h-2 rounded-full bg-white/8">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#ffd977] via-[#f6c65b] to-[#7afcc0]"
                  style={{ width: `${corridorPercent}%` }}
                />
                <div
                  className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-white/40 bg-white/80"
                  style={{ left: `calc(${corridorPercent}% - 0.5rem)` }}
                />
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <StatBadge
              label="14 day change"
              value={signedCurrency(changeValue)}
              hint={trendPct !== 0 ? `${trendLabel} over this window` : 'Tracking recent momentum'}
              tone={changeValue > 0 ? 'pos' : changeValue < 0 ? 'neg' : 'neutral'}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <StatBadge label="Period high" value={formatCurrency(high, currency)} hint="Peak net worth in this window" />
              <StatBadge label="Period low" value={formatCurrency(low, currency)} hint="Lowest point in this window" />
            </div>
          </div>
        </div>
        <NetWorthAreaChart points={hist} fallbackValue={value} currency={currency} compact={compact} />
      </CardContent>
      {open && <CashModal onClose={() => setOpen(false)} currency={currency} />}
    </Card>
  )
}

type ChartPoint = {
  date: string
  value: number
}

type NetWorthAreaChartProps = {
  points: ChartPoint[]
  fallbackValue: number
  currency: string
  compact?: boolean
}

function NetWorthAreaChart({ points, fallbackValue, currency, compact }: NetWorthAreaChartProps) {
  const formatDateLabel = (iso?: string) => {
    if (!iso) return '—'
    const parsed = new Date(iso)
    if (Number.isNaN(parsed.getTime())) return iso
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const chart = useMemo(() => {
    let base = points.length ? [...points] : [{ date: new Date().toISOString(), value: fallbackValue }]
    base = base.map((point) => ({
      date: point.date,
      value: Number.isFinite(point.value) ? point.value : 0,
    }))
    if (base.length === 1) {
      base = [...base, { ...base[0], date: base[0].date }]
    }
    const height = 68
    const values = base.map((p) => p.value)
    const minValue = Math.min(...values)
    const maxValue = Math.max(...values)
    const pad = Math.max((maxValue - minValue) * 0.15 || 1, Math.abs(maxValue) * 0.05, Math.abs(minValue) * 0.05, 50)
    const yMin = minValue - pad
    const yMax = maxValue + pad
    const width = base.length - 1
    const coords = base.map((point, index) => {
      const x = width === 0 ? 0 : (index / width) * 100
      const ratio = yMax === yMin ? 0.5 : (point.value - yMin) / (yMax - yMin)
      const y = (1 - ratio) * height
      return { ...point, x, y }
    })
    const path = coords.map((coord, index) => `${index === 0 ? 'M' : 'L'} ${coord.x},${coord.y}`).join(' ')
    const area = `M 0,${height} ${coords.map((coord) => `L ${coord.x},${coord.y}`).join(' ')} L 100,${height} Z`
    const mid = (yMax + yMin) / 2
    return {
      coords,
      path,
      area,
      height,
      gridLines: [0.25, 0.5, 0.75].map((fraction) => ({ y: fraction * height })),
      labels: {
        start: formatDateLabel(base[0]?.date),
        end: formatDateLabel(base[base.length - 1]?.date),
      },
      yLabels: [
        formatCurrency(yMax, currency),
        formatCurrency(mid, currency),
        formatCurrency(yMin, currency),
      ],
      last: coords[coords.length - 1],
    }
  }, [points, fallbackValue, currency])

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-5 shadow-[var(--shadow-soft)]">
      <div className={cn('w-full pl-8 pr-2', compact ? 'h-40' : 'h-56')}>
        <svg viewBox={`0 0 100 ${chart.height}`} className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="networth-line" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#ffe6a3" />
              <stop offset="100%" stopColor="#7afcc0" />
            </linearGradient>
            <linearGradient id="networth-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#ffd700" stopOpacity={0.45} />
              <stop offset="65%" stopColor="#7afcc0" stopOpacity={0.15} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
            <radialGradient id="networth-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#ffe6a3" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#ffe6a3" stopOpacity={0} />
            </radialGradient>
          </defs>
          {chart.gridLines.map((line, idx) => (
            <line
              key={idx}
              x1="0"
              x2="100"
              y1={line.y}
              y2={line.y}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 6"
              strokeWidth={0.5}
            />
          ))}
          <path d={chart.area} fill="url(#networth-fill)" opacity={0.85} />
          <path d={chart.path} fill="none" stroke="url(#networth-line)" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
          {chart.last && (
            <>
              <line
                x1={chart.last.x}
                x2={chart.last.x}
                y1={chart.last.y}
                y2={chart.height}
                stroke="rgba(255,255,255,0.25)"
                strokeDasharray="4 6"
                strokeWidth={1}
              />
              <circle cx={chart.last.x} cy={chart.last.y} r={3.2} fill="url(#networth-line)" />
              <circle cx={chart.last.x} cy={chart.last.y} r={7} fill="url(#networth-glow)" opacity={0.55} />
            </>
          )}
        </svg>
      </div>
      <div className="pointer-events-none absolute left-5 top-6 bottom-16 flex flex-col justify-between text-xs text-white/55">
        {chart.yLabels.map((label, idx) => (
          <span key={`${label}-${idx}`}>{label}</span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex items-center justify-between px-8 text-xs text-white/60">
        <span>{chart.labels.start}</span>
        <span>{chart.labels.end}</span>
      </div>
    </div>
  )
}

function CashModal({ onClose, currency }: { onClose: () => void; currency: string }) {
  const [amount, setAmount] = useState('')
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => { if (ref.current) pop(ref.current) }, [])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const v = parseFloat(amount || '0') || 0
    setCashAndRecalc(v)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4">
      <div ref={ref} className="w-full max-w-md rounded-2xl border border-white/10 bg-[var(--panel-solid)] p-5 shadow-card">
        <div className="mb-3 text-lg font-display font-bold">Update Cash Balance</div>
        <form onSubmit={submit} className="space-y-3">
          <Input type="number" step="0.01" placeholder={`Amount in ${currency}`} value={amount} onChange={(e) => setAmount(e.target.value)} />
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sparkline } from '@/components/finance/Sparkline'
import { confettiBurst, pop } from '@/lib/animations'
import { useNetWorth, useNetWorthHistory, setCashAndRecalc, recalcAndRecord } from '@/lib/finance/manager'
import { getMockUserId } from '@/lib/mock/session'
import { getProfile } from '@/lib/mock/store'

function formatCurrency(n: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n)
  } catch {
    return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
  }
}

export function NetWorthCard() {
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
    <Card ref={rootRef}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Your Net Worth Today</CardTitle>
          <Button variant="secondary" onClick={() => setOpen(true)}>Update Cash Balance</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className={`text-4xl sm:text-5xl font-display font-semibold tracking-tight ${tint === 'pos' ? 'text-[#ffd700]' : tint === 'neg' ? 'text-red-300' : ''}`}>
            {formatCurrency(display, currency)}
          </div>
          <div className="mt-2 w-full">
            <Sparkline data={data.length ? data : [value]} height={56} className="w-full" />
            <div className="mt-1 text-center text-sm text-muted">
              {trendPct >= 0 ? `+${trendPct.toFixed(1)}%` : `${trendPct.toFixed(1)}%`} this period
            </div>
          </div>
        </div>
      </CardContent>
      {open && <CashModal onClose={() => setOpen(false)} currency={currency} />}
    </Card>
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

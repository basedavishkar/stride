"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { addDebtPayment, getDebt } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'
import { completeQuest } from '@/lib/quests/engine'
import { pop } from '@/lib/animations'
import { cn } from '@/lib/utils'

export function DebtCard({ openPayment, className }: { openPayment?: boolean; className?: string }) {
  const uid = getMockUserId()
  const [version, setVersion] = useState(0)
  const [showInput, setShowInput] = useState(!!openPayment)
  const [amount, setAmount] = useState('')
  const [debt, setDebt] = useState<ReturnType<typeof getDebt> | null>(null)
  const [ready, setReady] = useState(false)
  const barRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onUpdate = () => setVersion((v) => v + 1)
    window.addEventListener('debt:update', onUpdate)
    return () => window.removeEventListener('debt:update', onUpdate)
  }, [])

  useEffect(() => {
    if (openPayment) setShowInput(true)
  }, [openPayment])

  useEffect(() => {
    if (!uid) {
      setDebt(null)
      setReady(true)
      return
    }
    setDebt(getDebt(uid) ?? null)
    setReady(true)
  }, [uid, version])

  if (!ready) return null
  if (!uid) return null
  if (!debt) {
    return (
      <Card>
        <CardHeader><CardTitle>Debt</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted">No debt added. You can add one during onboarding or later.</CardContent>
      </Card>
    )
  }

  const userId = uid as string
  const d = debt
  const pct = Math.min(100, Math.max(0, ((d.total - d.remaining) / Math.max(1, d.total)) * 100))

  async function submitPayment(e: React.FormEvent) {
    e.preventDefault()
    const v = parseFloat(amount || '0') || 0
    if (v <= 0) return
    addDebtPayment(userId, v)
    completeQuest('pay-debt')
    if (barRef.current) pop(barRef.current)
    setAmount('')
    setShowInput(false)
  }

  return (
    <Card className={cn("relative h-full overflow-hidden border border-white/12 bg-white/[0.035] shadow-[var(--shadow-soft)]", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl">Debt</CardTitle>
          <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.35em] text-white/55">
            Paid down: {Math.floor(pct)}%
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div ref={barRef}>
          <div className="flex items-center justify-between text-sm">
            <span>Total: ${d.total.toFixed(2)}</span>
            <span className="text-white/70">Remaining: ${d.remaining.toFixed(2)}</span>
          </div>
          <div className="mt-2"><Progress value={pct} variant="danger" /></div>
        </div>
        {showInput ? (
          <form onSubmit={submitPayment} className="mt-4 flex gap-2">
            <Input type="number" step="0.01" placeholder="Payment amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Button type="submit" className="hover:animate-pop">Pay</Button>
            <Button type="button" variant="ghost" onClick={() => setShowInput(false)}>Cancel</Button>
          </form>
        ) : (
          <div className="mt-4">
            <Button variant="secondary" onClick={() => setShowInput(true)} className="hover:animate-pop">Add debt payment</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

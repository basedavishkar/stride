"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { addDebtPayment, getDebt } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'
import { completeQuest } from '@/lib/quests/engine'
import { confettiBurst, pop } from '@/lib/animations'

export function DebtCard({ openPayment }: { openPayment?: boolean }) {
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
    const prevRemaining = d.remaining
    addDebtPayment(userId, v)
    completeQuest('pay-debt')
    if (barRef.current) pop(barRef.current)
    // Confetti on milestone
    const after = getDebt(userId)!
    const crossedZero = after.remaining === 0 && prevRemaining > 0
    const beforeP = Math.floor(((d.total - prevRemaining) / Math.max(1, d.total)) * 100)
    const afterP = Math.floor(((d.total - after.remaining) / Math.max(1, d.total)) * 100)
    const crossedQuarter = Math.floor(beforeP / 25) < Math.floor(afterP / 25)
    if (crossedZero || crossedQuarter) await confettiBurst({ y: 0.25 })
    setAmount('')
    setShowInput(false)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Debt</CardTitle>
          <div className="text-sm text-muted">Remaining: ${d.remaining.toFixed(2)}</div>
        </div>
      </CardHeader>
      <CardContent>
        <div ref={barRef}>
          <div className="flex items-center justify-between text-sm">
            <span>Total: ${d.total.toFixed(2)}</span>
            <span className="text-muted">{Math.floor(pct)}%</span>
          </div>
          <div className="mt-2"><Progress value={pct} /></div>
        </div>
        {showInput ? (
          <form onSubmit={submitPayment} className="mt-4 flex gap-2">
            <Input type="number" step="0.01" placeholder="Payment amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Button type="submit">Pay</Button>
            <Button type="button" variant="ghost" onClick={() => setShowInput(false)}>Cancel</Button>
          </form>
        ) : (
          <div className="mt-4">
            <Button variant="secondary" onClick={() => setShowInput(true)}>Add debt payment</Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

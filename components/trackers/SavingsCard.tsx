"use client"

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { addSavings, getGoal } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'
import { addXP } from '@/lib/progression/manager'
import { completeQuest } from '@/lib/quests/engine'
import { pop } from '@/lib/animations'

export function SavingsCard() {
  const uid = getMockUserId()
  const [version, setVersion] = useState(0)
  const [goal, setGoal] = useState<ReturnType<typeof getGoal> | null>(null)
  const [ready, setReady] = useState(false)
  const [amount, setAmount] = useState('')
  const barRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onUpdate = () => setVersion((v) => v + 1)
    window.addEventListener('savings:update', onUpdate)
    return () => window.removeEventListener('savings:update', onUpdate)
  }, [])

  useEffect(() => {
    if (!uid) return
    setGoal(getGoal(uid) ?? null)
    setReady(true)
  }, [uid, version])

  if (!ready) return null
  if (!uid || !goal) return null

  const pct = Math.min(100, Math.max(0, (goal.current_amount / Math.max(1, goal.target_amount)) * 100))

  function handleAdd(n: number) {
    const userId = uid!
    addSavings(userId, n)
    // Baseline XP for savings action
    if (n > 0) {
      const base = Math.max(1, Math.floor(n / 5))
      if (base > 0) addXP(base)
    }
    if (n >= 5) completeQuest('save-5')
    if (barRef.current) pop(barRef.current)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = parseFloat(amount || '0') || 0
    if (v <= 0) return
    handleAdd(v)
    setAmount('')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Savings</CardTitle>
          <div className="text-sm text-muted">Goal: {goal.name}</div>
        </div>
      </CardHeader>
      <CardContent>
        <div ref={barRef}>
          <div className="flex items-center justify-between text-sm">
            <span>${goal.current_amount.toFixed(2)} / ${goal.target_amount.toFixed(2)}</span>
            <span className="text-muted">{Math.floor(pct)}%</span>
          </div>
          <div className="mt-2"><Progress value={pct} /></div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={() => handleAdd(2)}>+2</Button>
          <Button variant="secondary" onClick={() => handleAdd(5)}>+5</Button>
          <Button variant="secondary" onClick={() => handleAdd(10)}>+10</Button>
        </div>
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <Input type="number" step="0.01" placeholder="Add amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Button type="submit">Add</Button>
        </form>
      </CardContent>
    </Card>
  )
}

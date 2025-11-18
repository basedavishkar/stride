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
import { cn } from '@/lib/utils'

export function SavingsCard({ className, compact }: { className?: string; compact?: boolean }) {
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
    const g = goal!
    const prev = g.current_amount
    const target = Math.max(1, g.target_amount)
    const beforeP = Math.floor((prev / target) * 100)
    const afterP = Math.floor(((prev + n) / target) * 100)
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
    <Card className={cn("relative h-full overflow-hidden border border-white/12 bg-white/[0.035] shadow-[var(--shadow-soft)]", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl">Savings</CardTitle>
          <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.35em] text-white/55">
            Goal: {goal.name}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div ref={barRef} className="relative">
          <div className="flex items-center justify-between text-sm">
            <span>${goal.current_amount.toFixed(2)} / ${goal.target_amount.toFixed(2)}</span>
            <span className="text-white/70">{Math.floor(pct)}%</span>
          </div>
          <div className="mt-4 grid grid-cols-[120px_1fr] items-end gap-4">
            <div className="relative h-32 w-28">
              <div className="absolute inset-0 rounded-[22px] border border-white/20 bg-white/5 shadow-[inset_0_2px_8px_rgba(255,255,255,0.15)]" />
              <div className="absolute inset-x-0 bottom-0 rounded-b-[22px] bg-gradient-to-t from-[#58d1ff]/70 via-[#9ff7ff]/60 to-transparent" style={{ height: `${pct}%` }} />
              <div className="absolute inset-x-0 top-2 h-3 rounded-full bg-white/10" />
            </div>
            <div className="space-y-2">
              <Progress value={pct} variant="water" />
              <div className="text-xs text-white/60">Jar fills as you add—each quarter marks another step toward your target.</div>
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button variant="secondary" onClick={() => handleAdd(2)} className="hover:animate-pop">+2</Button>
          <Button variant="secondary" onClick={() => handleAdd(5)} className="hover:animate-pop">+5</Button>
          <Button variant="secondary" onClick={() => handleAdd(10)} className="hover:animate-pop">+10</Button>
        </div>
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <Input type="number" step="0.01" placeholder="Add amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Button type="submit" className="hover:animate-pop">Add</Button>
        </form>
      </CardContent>
    </Card>
  )
}

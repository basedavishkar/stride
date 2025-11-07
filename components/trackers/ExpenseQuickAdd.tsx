"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addExpense } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'
import { completeQuest } from '@/lib/quests/engine'

export function ExpenseQuickAdd({ open, onClose }: { open: boolean; onClose: () => void }) {
  const uid = getMockUserId()
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('General')
  const [note, setNote] = useState('')
  if (!open) return null

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!uid) return onClose()
    const v = parseFloat(amount || '0') || 0
    if (v <= 0) return
    addExpense(uid, { amount: v, category, note })
    completeQuest('track-purchase')
    onClose()
    setAmount(''); setNote('')
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-[var(--panel)] p-5 shadow-card">
        <div className="mb-3 text-lg font-display font-bold">Add Expense</div>
        <form onSubmit={submit} className="space-y-3">
          <Input type="number" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-border bg-[var(--panel)] px-4 py-3 text-sm"
          >
            <option>General</option>
            <option>Food</option>
            <option>Transport</option>
            <option>Fun</option>
            <option>Bills</option>
          </select>
          <Input placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

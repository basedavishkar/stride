"use client"

import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { DailyQuest, completeQuest } from '@/lib/quests/engine'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { addDebtPayment, addExpense, addSavings } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'

type QuestDetailsModalProps = {
  quest: DailyQuest | null
  onClose: () => void
}

const DEFAULT_CATEGORY = 'General'
const EXPENSE_CATEGORIES = ['General', 'Food', 'Transport', 'Shopping', 'Bills', 'Fun']

export function QuestDetailsModal({ quest, onClose }: QuestDetailsModalProps) {
  const [mounted, setMounted] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(DEFAULT_CATEGORY)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

  useIsoLayoutEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  useEffect(() => {
    if (!quest) return
    setError(null)
    setLoading(false)
    if (quest.action === 'savings' || quest.action === 'expense' || quest.action === 'debt') {
      setAmount('5')
    } else {
      setAmount('')
    }
    setCategory(DEFAULT_CATEGORY)
    setNote('')
  }, [quest])

  const disabled = useMemo(() => {
    if (!quest) return true
    if (quest.action === 'savings' || quest.action === 'expense' || quest.action === 'debt') {
      const value = parseFloat(amount || '0')
      return Number.isNaN(value) || value <= 0
    }
    return false
  }, [quest, amount])

  async function handleComplete() {
    if (!quest) return
    const uid = getMockUserId()
    if (!uid) {
      setError('Sign in to log this action.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      if (quest.action === 'savings') {
        const value = Math.max(0, parseFloat(amount || '0') || 0)
        if (value <= 0) throw new Error('Enter an amount to add.')
        addSavings(uid, value)
      } else if (quest.action === 'expense') {
        const value = Math.max(0, parseFloat(amount || '0') || 0)
        if (value <= 0) throw new Error('Enter an amount to log.')
        addExpense(uid, { amount: value, category, note })
      } else if (quest.action === 'debt') {
        const value = Math.max(0, parseFloat(amount || '0') || 0)
        if (value <= 0) throw new Error('Enter a payment amount.')
        addDebtPayment(uid, value)
      }
      const res = completeQuest(quest.id)
      if (!res.ok) throw new Error('Unable to complete quest right now.')
      onClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (!quest || !mounted) return null

  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur" onClick={loading ? undefined : onClose} />
      <div className="relative z-10 w-[min(540px,95vw)] overflow-hidden rounded-[32px] border border-white/12 bg-[linear-gradient(180deg,rgba(23,24,60,0.96),rgba(9,11,34,0.94))] p-6 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_-10%,rgba(246,198,91,0.32),transparent_75%)]" />
        <div className="relative z-10 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.34em] text-white/55">Action details</div>
              <h2 className="mt-2 text-2xl font-semibold text-white">{quest.title}</h2>
            </div>
            <div className="rounded-2xl border border-[#f6c65b]/45 bg-[#f6c65b]/12 px-4 py-2 text-xs font-semibold text-[#f6c65b]">
              +{quest.xp} pts
            </div>
          </div>
          <p className="text-sm text-white/70">{quest.description}</p>

          {(quest.action === 'savings' || quest.action === 'expense' || quest.action === 'debt') && (
            <div className="space-y-3">
              <div className="text-[10px] uppercase tracking-[0.32em] text-white/55">Amount</div>
              <div className="flex flex-wrap items-center gap-2">
                {[5, 10, 20].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={cn(
                      'rounded-2xl border border-white/15 bg-white/8 px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-[#f6c65b]/45 hover:text-white',
                      amount === String(preset) && 'border-[#f6c65b] bg-[#f6c65b]/15 text-white',
                    )}
                  >
                    +{preset}
                  </button>
                ))}
              </div>
              <Input
                type="number"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
          )}

          {quest.action === 'expense' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-[10px] uppercase tracking-[0.32em] text-white/55">Category</div>
                <div className="flex flex-wrap gap-2">
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        'rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/70 transition hover:border-[#7afcc0]/45 hover:text-white',
                        category === cat && 'border-[#7afcc0] bg-[#7afcc0]/20 text-white shadow-[0_12px_30px_rgba(122,252,192,0.28)]',
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-[10px] uppercase tracking-[0.32em] text-white/55">Note</div>
                <Input placeholder="Optional description" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
            </div>
          )}

          {error ? <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-2 text-xs text-red-200">{error}</div> : null}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleComplete} loading={loading} disabled={disabled || loading} className="min-w-[140px]">
              {quest.action === 'savings'
                ? 'Add to savings'
                : quest.action === 'expense'
                ? 'Log expense'
                : quest.action === 'debt'
                ? 'Pay debt'
                : 'Complete action'}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

"use client"

import { SavingsCard } from '@/components/trackers/SavingsCard'
import { DebtCard } from '@/components/trackers/DebtCard'
import { ExpenseQuickAdd } from '@/components/trackers/ExpenseQuickAdd'
import { useState } from 'react'

export default function TrackPage() {
  const [showExpense, setShowExpense] = useState(false)
  const [openDebtPay, setOpenDebtPay] = useState(false)

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.035] px-5 py-4 shadow-[var(--shadow-soft)]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Track</p>
            <p className="mt-1 text-sm text-white/70">Log the money moves that actually change your buffer: savings, debt payments, and key expenses.</p>
          </div>
        </header>

        <div className="grid flex-1 gap-6 overflow-hidden md:grid-cols-2 xl:auto-rows-[minmax(0,1fr)]">
          <SavingsCard />
          <DebtCard openPayment={openDebtPay} />
          <div className="rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)] md:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Expense log</p>
                <p className="mt-1 text-sm text-white/70">Capture a purchase or bill so your picture stays honest.</p>
              </div>
              <button
                onClick={() => setShowExpense(true)}
                className="rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-xs uppercase tracking-[0.16em] text-white/80 transition hover:border-white/30 hover:text-white"
              >
                Quick add
              </button>
            </div>
          </div>
        </div>
      </div>
      <ExpenseQuickAdd open={showExpense} onClose={() => setShowExpense(false)} />
    </div>
  )
}

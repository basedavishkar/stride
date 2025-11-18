"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getMockUserId } from "@/lib/mock/session"
import { getCashBalance } from "@/lib/mock/store"
import { recordHighlight } from "@/lib/mock/highlights"

type Charge = {
  id: string
  label: string
  amount: number
  day: number
}

type Income = {
  id: string
  label: string
  amount: number
  day: number
}

type SimulationInput = {
  startingBalance: number
  safetyBuffer: number
  horizonDays: number
  charges: Charge[]
  incomes: Income[]
}

type SimulationResult = {
  minBalance: number
  minDay: number | null
  unsafe: boolean
  deficit: number
}

function simulateBalances(input: SimulationInput): SimulationResult {
  const { startingBalance, safetyBuffer, horizonDays, charges, incomes } = input
  let balance = startingBalance

  const events: { day: number; delta: number }[] = []
  for (const c of charges) {
    if (c.day >= 0 && c.day <= horizonDays) {
      events.push({ day: c.day, delta: -Math.abs(c.amount) })
    }
  }
  for (const inc of incomes) {
    if (inc.day >= 0 && inc.day <= horizonDays) {
      events.push({ day: inc.day, delta: Math.abs(inc.amount) })
    }
  }

  events.sort((a, b) => a.day - b.day)

  let minBalance = balance
  let minDay: number | null = 0

  if (events.length === 0) {
    return {
      minBalance: balance,
      minDay,
      unsafe: balance < safetyBuffer,
      deficit: balance < safetyBuffer ? safetyBuffer - balance : 0,
    }
  }

  for (const event of events) {
    const day = event.day
    balance += event.delta
    if (balance < minBalance) {
      minBalance = balance
      minDay = day
    }
  }

  // assume no additional drift after last event
  const unsafe = minBalance < safetyBuffer
  const deficit = unsafe ? safetyBuffer - minBalance : 0

  return { minBalance, minDay, unsafe, deficit }
}

function toNumber(value: string): number {
  const n = Number(value.replace(/[^0-9.-]/g, ""))
  return Number.isFinite(n) ? n : 0
}

export default function ShieldPage() {
  const [startingBalance, setStartingBalance] = useState("1200")
  const [safetyBuffer, setSafetyBuffer] = useState("500")
  const [horizonDays, setHorizonDays] = useState("30")

  const [charges, setCharges] = useState<Charge[]>([
    { id: "rent", label: "Rent", amount: 800, day: 5 },
    { id: "card", label: "Credit card", amount: 250, day: 14 },
  ])

  const [incomes, setIncomes] = useState<Income[]>([
    { id: "salary", label: "Salary", amount: 2200, day: 1 },
  ])

  useEffect(() => {
    const uid = getMockUserId()
    if (typeof window === "undefined") return
    try {
      if (uid) {
        const raw = window.localStorage.getItem(`stride_shield_prefs_${uid}`)
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<{
            startingBalance: string
            safetyBuffer: string
            horizonDays: string
            charges: Charge[]
            incomes: Income[]
          }>
          if (parsed.startingBalance) setStartingBalance(parsed.startingBalance)
          if (parsed.safetyBuffer) setSafetyBuffer(parsed.safetyBuffer)
          if (parsed.horizonDays) setHorizonDays(parsed.horizonDays)
          if (parsed.charges && Array.isArray(parsed.charges) && parsed.charges.length) setCharges(parsed.charges)
          if (parsed.incomes && Array.isArray(parsed.incomes) && parsed.incomes.length) setIncomes(parsed.incomes)
          return
        }
        const cash = getCashBalance(uid)
        if (cash && cash > 0) {
          setStartingBalance(String(cash))
        }
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const uid = getMockUserId()
    if (!uid || typeof window === "undefined") return
    try {
      const payload = {
        startingBalance,
        safetyBuffer,
        horizonDays,
        charges,
        incomes,
      }
      window.localStorage.setItem(`stride_shield_prefs_${uid}`, JSON.stringify(payload))
    } catch {
      // ignore
    }
  }, [startingBalance, safetyBuffer, horizonDays, charges, incomes])

  const result = useMemo(() => {
    return simulateBalances({
      startingBalance: toNumber(startingBalance),
      safetyBuffer: toNumber(safetyBuffer),
      horizonDays: Math.max(1, Math.round(toNumber(horizonDays))),
      charges,
      incomes,
    })
  }, [startingBalance, safetyBuffer, horizonDays, charges, incomes])

  const horizon = Math.max(1, Math.round(toNumber(horizonDays)))

  function addCharge() {
    setCharges((prev) => [
      ...prev,
      { id: `charge-${prev.length + 1}`, label: "New bill", amount: 100, day: 10 },
    ])
  }

  function updateCharge(id: string, patch: Partial<Charge>) {
    setCharges((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  function removeCharge(id: string) {
    setCharges((prev) => prev.filter((c) => c.id !== id))
  }

  function addIncome() {
    setIncomes((prev) => [
      ...prev,
      { id: `income-${prev.length + 1}`, label: "Income", amount: 500, day: 1 },
    ])
  }

  function updateIncome(id: string, patch: Partial<Income>) {
    setIncomes((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  }

  function removeIncome(id: string) {
    setIncomes((prev) => prev.filter((i) => i.id !== id))
  }

  const statusLabel = result.unsafe ? "At risk" : "Safe"
  const statusTone = result.unsafe ? "text-[#ffb4b4]" : "text-[#7afcc0]"
  const statusBg = result.unsafe ? "bg-[#ffb4b4]/10" : "bg-[#7afcc0]/10"

  const suggestedAction = result.unsafe
    ? `Add at least $${result.deficit.toFixed(0)} before day ${result.minDay ?? 0} or trim upcoming charges.`
    : "You are above your safety buffer for this horizon. Keep an eye on new charges."

  function handleLogCheck() {
    const uid = getMockUserId()
    if (!uid) return
    const bufferValue = toNumber(safetyBuffer)
    const safe = !result.unsafe
    const title = safe ? "Shield check: safe" : "Shield check: at risk"
    const subtitle = safe
      ? `Min balance $${result.minBalance.toFixed(0)} above buffer $${bufferValue.toFixed(0)}`
      : `Gap $${result.deficit.toFixed(0)} before buffer $${bufferValue.toFixed(0)}`

    recordHighlight(uid, {
      type: "milestone",
      title,
      subtitle,
      icon: "🛡️",
      metadata: {
        minBalance: result.minBalance,
        buffer: bufferValue,
        unsafe: result.unsafe,
        minDay: result.minDay,
      },
    })
  }

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.035] px-5 py-4 shadow-[var(--shadow-soft)]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">30-day money check</p>
            <h1 className="mt-1 text-xl font-semibold text-white">Will your money last this month?</h1>
            <p className="text-sm text-white/70">
              Enter your balance, safety buffer, bills, and income. Stride runs a 30-day stress test and tells you if you&apos;re safe or at risk.
            </p>
          </div>
          <div className="rounded-xl border border-white/12 bg-white/[0.06] px-4 py-3 text-xs">
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/55">Summary</p>
            <p className="mt-1 text-white/80">
              Horizon: {horizon} days
            </p>
            <p className="text-white/60">Buffer target: ${toNumber(safetyBuffer).toFixed(0)}</p>
          </div>
        </header>

        <div className="grid flex-1 gap-6 overflow-hidden xl:grid-cols-2 xl:auto-rows-[minmax(0,1fr)]">
          <section className="flex h-full flex-col gap-4 rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)] xl:overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Inputs</p>
                <p className="text-sm text-white/70">Tune balances, buffer, and known events.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Starting balance</p>
                <Input
                  value={startingBalance}
                  onChange={(e) => setStartingBalance(e.target.value)}
                  className="mt-1 bg-white/[0.03] text-sm text-white"
                />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Safety buffer</p>
                <Input
                  value={safetyBuffer}
                  onChange={(e) => setSafetyBuffer(e.target.value)}
                  className="mt-1 bg-white/[0.03] text-sm text-white"
                />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Days ahead</p>
                <Input
                  value={horizonDays}
                  onChange={(e) => setHorizonDays(e.target.value)}
                  className="mt-1 bg-white/[0.03] text-sm text-white"
                />
              </div>
            </div>

            <div className="grid flex-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-xl border border-white/12 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Upcoming charges</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-white/75"
                    onClick={addCharge}
                  >
                    Add
                  </Button>
                </div>
                <div className="flex-1 space-y-2 overflow-auto pr-1 text-sm">
                  {charges
                    .slice()
                    .sort((a, b) => a.day - b.day)
                    .map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2"
                    >
                      <Input
                        value={c.label}
                        onChange={(e) => updateCharge(c.id, { label: e.target.value })}
                        className="h-8 flex-1 bg-transparent text-xs text-white"
                      />
                      <Input
                        value={String(c.amount)}
                        onChange={(e) => updateCharge(c.id, { amount: toNumber(e.target.value) })}
                        className="h-8 w-20 bg-transparent text-xs text-white"
                      />
                      <Input
                        value={String(c.day)}
                        onChange={(e) => updateCharge(c.id, { day: Math.max(0, Math.round(toNumber(e.target.value))) })}
                        className="h-8 w-16 bg-transparent text-xs text-white"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 rounded-full text-xs text-white/60 hover:text-white"
                        onClick={() => removeCharge(c.id)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                  {charges.length === 0 ? (
                    <p className="text-xs text-white/55">No charges yet. Add rent, loans, or big bills.</p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-white/12 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Incoming money</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-white/75"
                    onClick={addIncome}
                  >
                    Add
                  </Button>
                </div>
                <div className="flex-1 space-y-2 overflow-auto pr-1 text-sm">
                  {incomes
                    .slice()
                    .sort((a, b) => a.day - b.day)
                    .map((i) => (
                    <div
                      key={i.id}
                      className="flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2"
                    >
                      <Input
                        value={i.label}
                        onChange={(e) => updateIncome(i.id, { label: e.target.value })}
                        className="h-8 flex-1 bg-transparent text-xs text-white"
                      />
                      <Input
                        value={String(i.amount)}
                        onChange={(e) => updateIncome(i.id, { amount: toNumber(e.target.value) })}
                        className="h-8 w-20 bg-transparent text-xs text-white"
                      />
                      <Input
                        value={String(i.day)}
                        onChange={(e) => updateIncome(i.id, { day: Math.max(0, Math.round(toNumber(e.target.value))) })}
                        className="h-8 w-16 bg-transparent text-xs text-white"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 rounded-full text-xs text-white/60 hover:text-white"
                        onClick={() => removeIncome(i.id)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                  {incomes.length === 0 ? (
                    <p className="text-xs text-white/55">No income events yet. Add salary or expected inflows.</p>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <section className="flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[var(--shadow-soft)] xl:overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Shield status</p>
                <p className={`mt-1 text-lg font-semibold ${statusTone}`}>
                  {statusLabel}
                </p>
                <p className="text-sm text-white/70">
                  Minimum projected balance: ${result.minBalance.toFixed(0)}
                </p>
              </div>
              <div className={`rounded-xl border border-white/12 px-4 py-3 text-xs ${statusBg}`}>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Safety buffer</p>
                <p className="mt-1 text-white/80">Target: ${toNumber(safetyBuffer).toFixed(0)}</p>
                <p className="text-white/60">
                  {result.unsafe
                    ? `Projected gap: $${result.deficit.toFixed(0)} on day ${result.minDay ?? 0}`
                    : "No projected buffer breach in this horizon."}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/12 bg-white/[0.035] p-4 text-sm text-white/80">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Suggested move</p>
              <p className="mt-2 text-white/80">{suggestedAction}</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-3 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-white/75 transition hover:text-white"
                onClick={handleLogCheck}
              >
                Log today's check
              </Button>
              <p className="mt-3 text-xs text-white/55">
                Re-run this check whenever you add a big bill or income. The goal is simple: stay above your buffer and at
                $0 fees.
              </p>
            </div>

            <div className="flex-1 rounded-xl border border-white/12 bg-white/[0.03] p-4 text-xs text-white/65">
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/55">How to use this daily</p>
              <ol className="mt-2 space-y-1 list-decimal pl-5">
                <li>Adjust balances with your latest numbers.</li>
                <li>Add any new upcoming charges or income.</li>
                <li>Check if you are safe or at risk, then follow the suggested move.</li>
              </ol>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

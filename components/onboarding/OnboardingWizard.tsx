"use client"
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { isMockMode } from '@/lib/runtime'
import { getMockUserId } from '@/lib/mock/session'
import { upsertProfile, upsertGoal, setDebt, setCashBalance, getCashBalance } from '@/lib/mock/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'CHF', 'SGD', 'CNY', 'ZAR', 'BRL', 'MXN', 'NGN', 'KES', 'AED', 'SAR', 'SEK', 'NOK', 'DKK', 'PLN', 'TRY', 'HKD', 'IDR', 'PHP', 'MYR', 'THB', 'VND', 'KRW', 'TWD', 'ILS', 'ARS', 'CLP', 'COP', 'PEN', 'NZD', 'RUB', 'HUF', 'CZK', 'RON', 'UAH', 'Custom']
const FOCI = ['Save More', 'Track Spending', 'Pay Down Debt'] as const

const STEPS_META = [
  { title: 'Welcome', blurb: 'Set up Stride with your basics so the product can work off real numbers.' },
  { title: 'Currency', blurb: 'Choose the currency you want to see across balances and reports.' },
  { title: 'Cash snapshot', blurb: 'Log your current liquid cash so Stride can model your buffer.' },
  { title: 'Primary focus', blurb: 'Tell us what you want to work on first so actions stay relevant.' },
  { title: 'Savings goal', blurb: 'Define the first goal you want to track against.' },
  { title: 'Debt (optional)', blurb: 'Optionally log a main debt so you can track paydown over time.' },
]

type Currency = string
type Focus = typeof FOCI[number]

type Data = {
  currency: Currency
  focus: Focus
  goalName: string
  goalTarget: string
  hasDebt: boolean
  debtTotal: string
  cashBalance: number
}

type CashSliderProps = {
  value: number
  onChange: (value: number) => void
  onCommit: (value: number) => void
  currency: string
  min?: number
  max?: number
}

function CashSlider({ value, onChange, onCommit, currency, min = 0, max = 50000 }: CashSliderProps) {
  const [internal, setInternal] = useState(value)
  const [dragging, setDragging] = useState(false)
  const clamped = Math.min(max, Math.max(min, internal))
  const percent = ((clamped - min) / (max - min || 1)) * 100
  const formatted = useMemo(() => new Intl.NumberFormat('en-US', {
    style: 'currency', currency: currency === 'Custom' ? 'USD' : currency,
    minimumFractionDigits: 0,
  }).format(clamped), [clamped, currency])

  useEffect(() => {
    if (!dragging) setInternal(value)
  }, [value, dragging])

  function handleChange(next: number) {
    const rounded = Math.round(next / 50) * 50
    setInternal(rounded)
    onChange(Math.min(max, Math.max(min, rounded)))
  }

  function commit(next: number) {
    const normalized = Math.min(max, Math.max(min, Math.round(next / 50) * 50))
    setInternal(normalized)
    onCommit(normalized)
    setDragging(false)
  }

  const trackGradient = 'linear-gradient(90deg, rgba(246,198,91,0.85) 0%, rgba(255,226,158,0.75) 45%, rgba(122,252,192,0.8) 100%)'

  return (
    <div className="space-y-5">
      <div className="relative h-24">
        <input
          type="range"
          min={min}
          max={max}
          step={50}
          value={clamped}
          onChange={(event) => {
            setDragging(true)
            handleChange(Number(event.target.value))
          }}
          onMouseUp={() => commit(internal)}
          onTouchEnd={() => commit(internal)}
          onBlur={() => commit(internal)}
          className="absolute inset-0 h-full w-full appearance-none cursor-pointer opacity-0"
        />
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full shadow-[0_0_32px_rgba(246,198,91,0.55)]"
            style={{ width: `${percent}%`, background: trackGradient }}
          />
        </div>
        <div
          className="pointer-events-none absolute top-1/2 h-16 w-16 -translate-y-1/2 rounded-full transition-transform duration-200"
          style={{
            left: `calc(${percent}% - 32px)`
          }}
        >
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.75),rgba(246,198,91,0.75)60%,rgba(60,33,114,0.9))] shadow-[0_18px_36px_rgba(5,4,20,0.55)]" />
          <div className="absolute inset-1 rounded-full bg-[linear-gradient(180deg,rgba(246,198,91,0.75),rgba(255,240,204,0.85))] opacity-80 blur-[2px]" />
          <div className="absolute inset-0 animate-pulse rounded-full border border-white/40" />
          <div className="absolute inset-0 rounded-full opacity-40" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.32) 0%, transparent 70%)' }} />
        </div>
        <div
          className="pointer-events-none absolute top-[calc(50%+36px)] flex -translate-x-1/2 flex-col items-center gap-1"
          style={{ left: `${percent}%` }}
        >
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/70">
            {formatted}
          </span>
          <span className="h-4 w-[2px] bg-white/30" />
          <span className="h-3 w-3 rounded-full bg-gradient-to-br from-[#f6c65b] to-[#7afcc0] shadow-[0_0_16px_rgba(122,252,192,0.6)]" />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-white/65">
        <span className="uppercase tracking-[0.34em]">Vault fill</span>
        <div className="flex items-center gap-2">
          {[500, 1000, 2500, 5000, 10000].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => commit(preset)}
              className={`rounded-full px-3 py-1 transition ${value === preset ? 'bg-white/20 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'}`}
            >
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency === 'Custom' ? 'USD' : currency, maximumFractionDigits: 0 }).format(preset)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const KEY = 'stride_onboarding'

export function OnboardingWizard() {
  const router = useRouter()
  const mock = isMockMode()
  const supabase = mock ? null : createSupabaseBrowserClient()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [uid, setUid] = useState<string | null>(null)
  const [data, setData] = useState<Data>({
    currency: 'USD',
    focus: 'Save More',
    goalName: 'Emergency Fund',
    goalTarget: '',
    hasDebt: false,
    debtTotal: '',
    cashBalance: 2500,
  })
  const [cashPreview, setCashPreview] = useState(2500)
  const stepsMeta = STEPS_META
  const maxStep = stepsMeta.length - 1

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        setData((prev) => ({ ...prev, ...parsed, cashBalance: parsed.cashBalance ?? prev.cashBalance }))
        if (typeof parsed.cashBalance === 'number') {
          setCashPreview(parsed.cashBalance)
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch {}
  }, [data])

  useEffect(() => {
    if (mock) {
      const id = getMockUserId()
      setUid(id)
      if (id) {
        const existing = getCashBalance(id)
        if (existing) {
          setData((prev) => ({ ...prev, cashBalance: existing }))
          setCashPreview(existing)
        }
      }
    } else {
      supabase!.auth.getUser().then((res: any) => setUid(res.data.user?.id ?? null))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function next() {
    // Save to Supabase while advancing steps
    try {
      if (mock) {
        const id = uid || getMockUserId()
        if (!id) return
        if (step === 1) {
          upsertProfile(id, {
            currency: data.currency,
            onboarding_complete: false,
            xp: 0,
            coins: 0,
            streak: 0,
          })
        }
        if (step === 2) {
          setCashBalance(id, data.cashBalance)
        }
        if (step === 3) {
          upsertProfile(id, { focus: data.focus })
        }
        if (step === 4) {
          upsertGoal(id, {
            name: data.goalName,
            target_amount: Number(data.goalTarget) || 0,
          })
        }
      } else {
        if (!uid) {
          const { data: u } = await supabase!.auth.getUser()
          setUid(u.user?.id ?? null)
        }
        if (step === 1 && uid) {
          await supabase!.from('profiles').upsert({
            id: uid,
            currency: data.currency,
            onboarding_complete: false,
            xp: 0,
            coins: 0,
            streak: 0,
          })
        }
        if (step === 2 && uid) {
          await supabase!.from('profiles').update({ cash_balance: data.cashBalance }).eq('id', uid)
        }
        if (step === 3 && uid) {
          await supabase!.from('profiles').update({ focus: data.focus }).eq('id', uid)
        }
        if (step === 4 && uid) {
          await supabase!.from('savings_goal').upsert({
            user_id: uid,
            name: data.goalName,
            target_amount: Number(data.goalTarget) || 0,
            current_amount: 0,
          }, { onConflict: 'user_id' })
        }
      }
    } finally {
      setStep((s) => Math.min(maxStep, s + 1))
    }
  }
  function back() { setStep((s) => Math.max(0, s - 1)) }

  async function finish() {
    setSaving(true)
    try {
      if (mock) {
        const id = uid || getMockUserId()
        if (!id) return
        const debtTotal = data.hasDebt ? parseFloat(data.debtTotal || '0') || 0 : 0
        upsertProfile(id, {
          currency: data.currency,
          focus: data.focus,
          onboarding_complete: true,
          total_debt: debtTotal,
          net_worth: 0 - debtTotal,
        })
        if (debtTotal > 0) setDebt(id, debtTotal)
        setCashBalance(id, data.cashBalance)
        await fetch('/api/mock/complete', { method: 'POST' })
        try { window.dispatchEvent(new CustomEvent('world:transition')) } catch {}
        localStorage.removeItem(KEY)
        router.replace('/app/home')
      } else {
        const res = await fetch('/api/onboarding/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currency: data.currency,
            focus: data.focus,
            goalName: data.goalName,
            goalTarget: parseFloat(data.goalTarget || '0') || 0,
            debtTotal: data.hasDebt ? parseFloat(data.debtTotal || '0') || 0 : 0,
            cashBalance: data.cashBalance,
          }),
        })
        if (res.ok) {
          try { window.dispatchEvent(new CustomEvent('world:transition')) } catch {}
          localStorage.removeItem(KEY)
          router.replace('/app/home')
        }
      }
    } finally {
      setSaving(false)
    }
  }

  const progress = Math.min(100, Math.max(0, (step / maxStep) * 100))
  const formattedCash = useMemo(() => new Intl.NumberFormat('en-US', {
    style: 'currency', currency: data.currency === 'Custom' ? 'USD' : data.currency,
    minimumFractionDigits: 0,
  }).format(cashPreview), [cashPreview, data.currency])
  const summaryItems = [
    { label: 'Currency', value: data.currency, visible: step >= 1 },
    { label: 'Cash', value: formattedCash, visible: step >= 2 },
    { label: 'Focus', value: data.focus, visible: step >= 3 },
    { label: 'Goal', value: data.goalName ? `${data.goalName} (${data.goalTarget || 0})` : '', visible: step >= 4 },
    { label: 'Debt', value: data.hasDebt ? (data.debtTotal || '0') : 'None', visible: step >= 5 },
  ].filter((item) => item.visible && item.value)

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[34px] border border-white/12 bg-[linear-gradient(165deg,rgba(27,24,66,0.95),rgba(9,11,32,0.94))] px-6 py-10 shadow-[0_40px_120px_rgba(4,3,20,0.65)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_-12%,rgba(246,198,91,0.32),transparent_70%)]" />
        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.38em] text-white/55">
            <span>Setup wizard</span>
            <span>Step {step + 1} of {stepsMeta.length}</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
            <div className="space-y-5">
              <h1 className="text-3xl font-semibold text-gradient sm:text-4xl">{stepsMeta[step]?.title}</h1>
              <p className="max-w-xl text-sm text-white/70">{stepsMeta[step]?.blurb}</p>
              <div className="rounded-full border border-white/15 bg-white/10 p-1">
                <div className="h-2 rounded-full bg-[linear-gradient(90deg,rgba(246,198,91,0.9),rgba(255,239,196,0.75))] transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="space-y-3">
              <div className="rounded-3xl border border-white/12 bg-white/6 px-4 py-3 text-xs text-white/65 backdrop-blur-xl">
                <span className="font-semibold text-gold">Checklist:</span> Fill in each section to personalize Stride. These choices shape your dashboards and recommendations.
              </div>
              {stepsMeta[step + 1] && (
                <div className="rounded-3xl border border-white/12 bg-white/6 px-4 py-3 text-xs text-white/65 backdrop-blur-xl">
                  <span className="font-semibold text-gold">Next:</span> {stepsMeta[step + 1]?.title}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="relative overflow-hidden rounded-[32px] border border-white/12 bg-white/8 p-8 shadow-[0_30px_90px_rgba(6,5,28,0.5)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_45%_-15%,rgba(246,198,91,0.2),transparent_70%)]" />
          <div className="relative z-10 space-y-6">
            {step === 0 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Welcome to Stride</h2>
                <p className="text-sm text-white/70">This setup chooses your currency, focus, and first goal so Stride can give you relevant guidance.</p>
                <div className="flex flex-wrap gap-3">
                  <Button size="lg" onClick={next} className="gap-2 text-base font-semibold">Start setup</Button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Choose your currency</h2>
                <p className="text-sm text-white/70">Select the currency to use for balances, charts, and reports.</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setData({ ...data, currency: c })}
                      className={`relative overflow-hidden rounded-3xl border px-4 py-6 text-center text-lg font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#f6c65b] ${
                        data.currency === c ? 'border-[#f6c65b] bg-[#f6c65b]/10 shadow-[0_16px_44px_rgba(246,198,91,0.35)]' : 'border-white/15 bg-white/5 hover:border-[#f6c65b]/40'
                      }`}
                    >
                      <span className="relative z-10">{c}</span>
                      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(246,198,91,0.22),transparent_70%)]" />
                    </button>
                  ))}
                </div>
                {data.currency === 'Custom' && (
                  <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/6 p-4">
                    <Input
                      label="Currency code"
                      placeholder="ISO code e.g. USD/EUR/INR"
                      value={data.currency}
                      onChange={(e) => setData({ ...data, currency: (e.target.value || '').toUpperCase().slice(0, 6) })}
                    />
                    <div className="text-xs text-white/60">Three-letter ISO 4217 preferred.</div>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={back}>Back</Button>
                  <Button onClick={next}>Lock in</Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Log your cash snapshot</h2>
                <p className="text-sm text-white/70">Adjust the slider to match your current liquid cash. We’ll use this as your starting buffer.</p>
                <CashSlider
                  currency={data.currency}
                  value={cashPreview}
                  onChange={(v) => {
                    setCashPreview(v)
                  }}
                  onCommit={(v) => {
                    setData((prev) => ({ ...prev, cashBalance: v }))
                  }}
                />
                <div className="flex items-center justify-between text-xs text-white/65">
                  <span>Current snapshot</span>
                  <span className="font-semibold text-gold">{formattedCash}</span>
                </div>
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={back}>Back</Button>
                  <Button onClick={next}>Save cash</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Tune your primary focus</h2>
                <p className="text-sm text-white/70">Tell Stride what kind of progress you want to prioritise. Actions and tips adapt instantly.</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {FOCI.map((f) => (
                    <button
                      key={f}
                      onClick={() => setData({ ...data, focus: f })}
                      className={`rounded-2xl border px-4 py-6 text-center text-sm font-semibold uppercase tracking-[0.28em] transition focus:outline-none focus:ring-2 focus:ring-[#7afcc0] ${
                        data.focus === f ? 'border-[#7afcc0] bg-[#7afcc0]/10 shadow-[0_14px_36px_rgba(122,252,192,0.28)] text-white' : 'border-white/15 bg-white/5 text-white/70 hover:border-[#7afcc0]/50'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={back}>Back</Button>
                  <Button onClick={next}>Next</Button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Define your first savings goal</h2>
                <p className="text-sm text-white/70">This goal becomes the main savings bar on your dashboard. Watch it fill as you log real moves.</p>
                <div className="space-y-4">
                  <Input label="Goal name" value={data.goalName} onChange={(e) => setData({ ...data, goalName: e.target.value })} />
                  <Input label="Target amount" type="number" inputMode="decimal" value={data.goalTarget} onChange={(e) => setData({ ...data, goalTarget: e.target.value })} />
                </div>
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={back}>Back</Button>
                  <Button onClick={next}>Save goal</Button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Log a main debt (optional)</h2>
                <p className="text-sm text-white/70">If you track a debt, Stride will show a paydown bar and progress over time.</p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant={data.hasDebt ? 'secondary' : 'ghost'}
                    onClick={() => setData({ ...data, hasDebt: true })}
                    className={`px-4 py-2 ${data.hasDebt ? 'border-[#f09393] bg-[#f09393]/15 text-white' : ''}`}
                  >
                    I have debt
                  </Button>
                  <Button
                    variant={!data.hasDebt ? 'secondary' : 'ghost'}
                    onClick={() => setData({ ...data, hasDebt: false, debtTotal: '' })}
                    className={`px-4 py-2 ${!data.hasDebt ? 'border-[#7afcc0] bg-[#7afcc0]/15 text-white' : ''}`}
                  >
                    Skip for now
                  </Button>
                </div>
                {data.hasDebt && (
                  <div className="space-y-4">
                    <Input label="Total debt amount" type="number" inputMode="decimal" value={data.debtTotal} onChange={(e) => setData({ ...data, debtTotal: e.target.value })} />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <Button variant="ghost" onClick={back}>Back</Button>
                  <Button onClick={finish} loading={saving}>Finish setup</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="relative overflow-hidden rounded-[32px] border border-white/12 bg-[linear-gradient(185deg,rgba(19,21,58,0.95),rgba(9,11,32,0.94))] p-6 shadow-[0_30px_90px_rgba(4,3,20,0.56)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_-20%,rgba(246,198,91,0.24),transparent_70%)]" />
          <div className="relative z-10 space-y-5">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.34em] text-white/55">World status</p>
              <p className="text-sm text-white/70">As you set your parameters, Stride builds a custom dashboard. These choices drive what you see on Home.</p>
            </div>
            <div className="space-y-3">
              {summaryItems.length ? summaryItems.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/12 bg-white/6 px-4 py-3 text-sm text-white/75">
                  <div className="text-[10px] uppercase tracking-[0.35em] text-white/45">{item.label}</div>
                  <div className="mt-1 text-base font-semibold text-white">{item.value}</div>
                </div>
              )) : (
                <div className="rounded-2xl border border-white/12 bg-white/6 px-4 py-5 text-sm text-white/55">
                  Your selections will appear here as you move through the setup.
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/6 px-4 py-3 text-xs text-white/60">
              Need to pause? You can return anytime—Stride remembers your setup progress until you finish.
            </div>
          </div>
        </aside>
      </section>
    </div>
  )
}

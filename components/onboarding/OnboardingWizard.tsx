"use client"
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { isMockMode } from '@/lib/runtime'
import { getMockUserId } from '@/lib/mock/session'
import { upsertProfile, upsertGoal, setDebt } from '@/lib/mock/store'
import { confettiBurst } from '@/lib/animations'

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR'] as const
const FOCI = ['Save More', 'Track Spending', 'Pay Down Debt'] as const

type Currency = typeof CURRENCIES[number]
type Focus = typeof FOCI[number]

type Data = {
  currency: Currency
  focus: Focus
  goalName: string
  goalTarget: string
  hasDebt: boolean
  debtTotal: string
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
  })

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setData({ ...data, ...JSON.parse(raw) })
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch {}
  }, [data])

  useEffect(() => {
    if (mock) {
      setUid(getMockUserId())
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
          upsertProfile(id, { focus: data.focus })
        }
        if (step === 3) {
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
          await supabase!.from('profiles').update({ focus: data.focus }).eq('id', uid)
        }
        if (step === 3 && uid) {
          await supabase!.from('savings_goal').upsert({
            user_id: uid,
            name: data.goalName,
            target_amount: Number(data.goalTarget) || 0,
            current_amount: 0,
          }, { onConflict: 'user_id' })
        }
      }
    } finally {
      setStep((s) => Math.min(4, s + 1))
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
        await fetch('/api/mock/complete', { method: 'POST' })
        await confettiBurst()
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
          }),
        })
        if (res.ok) {
          await confettiBurst()
          localStorage.removeItem(KEY)
          router.replace('/app/home')
        }
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      {step === 0 && (
        <Card className="text-center">
          <CardHeader><CardTitle>Welcome to Stride</CardTitle></CardHeader>
          <CardContent>
            <p className="text-muted">Let’s set up your starting point.</p>
            <div className="mt-6"><Button onClick={next}>Begin</Button></div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader><CardTitle>Choose Currency</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CURRENCIES.map((c) => (
                <button key={c} onClick={() => setData({ ...data, currency: c })}
                  className={`rounded-xl border p-3 text-center ${data.currency === c ? 'border-brand-purple bg-brand-purple/5' : 'border-border'}`}
                >{c}</button>
              ))}
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader><CardTitle>Choose Primary Focus</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-3">
              {FOCI.map((f) => (
                <div key={f} onClick={() => setData({ ...data, focus: f })}
                  className={`cursor-pointer rounded-xl border p-4 text-center hover:shadow-soft transition ${data.focus === f ? 'border-brand-green bg-brand-green/5' : 'border-border'}`}
                >{f}</div>
              ))}
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader><CardTitle>Starter Savings Goal</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input label="Goal Name" value={data.goalName} onChange={(e) => setData({ ...data, goalName: e.target.value })} />
              <Input label="Target Amount" type="number" inputMode="decimal" value={data.goalTarget} onChange={(e) => setData({ ...data, goalTarget: e.target.value })} />
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader><CardTitle>Optional Debt Input</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Button variant={data.hasDebt ? 'primary' : 'secondary'} onClick={() => setData({ ...data, hasDebt: true })}>Yes</Button>
                <Button variant={!data.hasDebt ? 'primary' : 'secondary'} onClick={() => setData({ ...data, hasDebt: false, debtTotal: '' })}>No</Button>
              </div>
              {data.hasDebt && (
                <Input label="Total Debt Amount" type="number" inputMode="decimal" value={data.debtTotal} onChange={(e) => setData({ ...data, debtTotal: e.target.value })} />
              )}
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="secondary" onClick={back}>Back</Button>
              <Button onClick={finish} loading={saving}>Finish</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const supabase = createSupabaseServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const { currency, focus, goalName, goalTarget, debtTotal } = await req.json()
  if (!currency || !focus || !goalName) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const { error } = await supabase.rpc('complete_onboarding', {
    p_currency: String(currency),
    p_focus: String(focus),
    p_goal_name: String(goalName),
    p_goal_target: Number(goalTarget) || 0,
    p_debt_total: Number(debtTotal) || 0,
  })
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  const res = NextResponse.json({ ok: true })
  res.cookies.set('stride_onboarded', '1', { path: '/', maxAge: 60 * 10 })
  return res
}

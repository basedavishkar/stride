import { NextResponse } from 'next/server'

export async function POST() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set('mock_onboarded', '1', { path: '/', maxAge: 60 * 60 * 24 * 7 })
  return res
}

import { NextResponse } from 'next/server'

export async function POST() {
  const id = (globalThis as any).crypto?.randomUUID?.() || Math.random().toString(36).slice(2)
  const res = NextResponse.json({ ok: true, userId: id })
  res.cookies.set('mock_session', id, { path: '/', maxAge: 60 * 60 * 24 * 7 })
  res.cookies.set('mock_onboarded', '0', { path: '/', maxAge: 60 * 60 * 24 * 7 })
  return res
}

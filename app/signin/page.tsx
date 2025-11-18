"use client"
import { useState, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Navbar } from '@/components/ui/navbar'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { isMockMode } from '@/lib/runtime'
import { useSearchParams, useRouter } from 'next/navigation'

function SignInContent() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const mock = isMockMode()
  const supabase = mock ? null : createSupabaseBrowserClient()
  const params = useSearchParams()
  const router = useRouter()
  const redirectTo = params.get('redirectTo') || '/onboarding'
  const supabaseReady = Boolean(supabase)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) {
      console.warn('Supabase environment variables are not configured. Enable mock mode or provide Supabase credentials.')
      return
    }

    setLoading(true)
    try {
      const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${site}${redirectTo}` },
      })
      if (!error) setSent(true)
    } finally {
      setLoading(false)
    }
  }

  async function mockLogin() {
    setLoading(true)
    try {
      await fetch('/api/mock/login', { method: 'POST' })
      router.replace(redirectTo)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-md px-4 sm:px-6 py-16">
        <h1 className="font-display text-3xl font-bold">Sign in</h1>
        <p className="mt-2 text-muted">Enter your email to receive a magic link.</p>
        {sent ? (
          <div className="mt-6 rounded-xl border border-brand-purple/30 bg-brand-purple/5 p-4">
            <p>Check your inbox for a magic link to sign in.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <Input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!supabaseReady}
            />
            <Button type="submit" loading={loading} disabled={!supabaseReady} className="w-full">Send magic link</Button>
            {mock && (
              <Button type="button" variant="secondary" onClick={mockLogin} className="w-full">Use mock login</Button>
            )}
            {!supabaseReady && !mock && (
              <p className="text-sm text-muted">Configure Supabase environment variables to enable magic links, or enable mock mode.</p>
            )}
          </form>
        )}
      </main>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInContent />
    </Suspense>
  )
}

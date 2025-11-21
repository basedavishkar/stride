import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'
  return createServerClient(url, anon, {
    cookies: {
      getAll() {
        return (cookies as any)().getAll()
      },
      setAll(cookiesToSet) {
        try {
          const store = (cookies as any)()
          cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch { }
      },
    },
  })
}

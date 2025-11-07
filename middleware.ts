import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { isMockMode } from '@/lib/runtime'

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const res = NextResponse.next()

  // Mock mode: simple cookie-based session and onboarding flags
  if (isMockMode()) {
    const sessionCookie = req.cookies.get('mock_session')?.value
    const onboarded = req.cookies.get('mock_onboarded')?.value === '1'

    const toSignin = () => {
      const url = req.nextUrl.clone()
      url.pathname = '/signin'
      url.search = `?redirectTo=${encodeURIComponent(pathname + search)}`
      return NextResponse.redirect(url)
    }

    if (pathname.startsWith('/app')) {
      if (!sessionCookie) return toSignin()
      if (!onboarded && !pathname.startsWith('/onboarding')) {
        const url = req.nextUrl.clone()
        url.pathname = '/onboarding'
        return NextResponse.redirect(url)
      }
    }

    if (pathname.startsWith('/onboarding')) {
      if (!sessionCookie) return toSignin()
      if (onboarded) {
        const url = req.nextUrl.clone()
        url.pathname = '/app/home'
        return NextResponse.redirect(url)
      }
    }

    return res
  }

  // Supabase branch
  const supabase = createMiddlewareClient({ req, res })
  const { data: { session } } = await supabase.auth.getSession()

  // Helper to redirect preserving original target
  const toSignin = () => {
    const url = req.nextUrl.clone()
    url.pathname = '/signin'
    url.search = `?redirectTo=${encodeURIComponent(pathname + search)}`
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith('/app')) {
    if (!session) return toSignin()
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_complete')
      .eq('id', session.user.id)
      .maybeSingle()

    if (!profile || !profile.onboarding_complete) {
      const url = req.nextUrl.clone()
      url.pathname = '/onboarding'
      return NextResponse.redirect(url)
    }
  }

  if (pathname.startsWith('/onboarding')) {
    if (!session) return toSignin()
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_complete')
      .eq('id', session.user.id)
      .maybeSingle()
    if (profile?.onboarding_complete) {
      const url = req.nextUrl.clone()
      url.pathname = '/app/home'
      return NextResponse.redirect(url)
    }
  }

  return res
}

export const config = {
  matcher: ['/app/:path*', '/onboarding'],
}

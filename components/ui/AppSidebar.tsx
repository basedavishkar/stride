"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemo } from 'react'
import { BrandMark } from './BrandMark'
import { APP_NAV_ITEMS } from './navItems'

function NavLink({
  label,
  href,
  icon,
  hint,
  active,
}: {
  label: string
  href: string
  icon?: string
  hint?: string
  active: boolean
}) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
        active ? 'bg-white/[0.10] text-white' : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
      }`}
    >
      <span className="flex items-center gap-2">
        {icon ? <span className="text-base leading-none">{icon}</span> : null}
        <span>{label}</span>
      </span>
      <span className={`text-[10px] uppercase tracking-[0.12em] text-white/35 transition ${active ? 'text-[#f6c65b]' : 'group-hover:text-white/60'}`}>
        {hint ?? 'go'}
      </span>
    </Link>
  )
}

export function AppSidebar() {
  const pathname = usePathname()
  const activeMap = useMemo(() => {
    const map: Record<string, boolean> = {}
    APP_NAV_ITEMS.forEach((item) => {
      if (pathname.startsWith(item.matcher)) {
        map[item.label] = true
      }
    })
    return map
  }, [pathname])

  return (
    <aside className="hidden w-[260px] shrink-0 lg:block">
      <div className="sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <BrandMark compact={false} href="/app/home" />
        </div>
        <nav className="mt-6 flex flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
          {APP_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              label={item.label}
              href={item.href}
              hint={item.hint}
              icon={item.icon}
              active={Boolean(activeMap[item.label])}
            />
          ))}
        </nav>
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 text-xs text-white/75">
          <p className="text-[10px] uppercase tracking-[0.12em] text-white/55">Plan</p>
          <p className="mt-2 text-white/80">You&apos;re using the Stride Buffer Check preview. Payments are not enabled yet—use it free while we finish the rollout.</p>
          <Link
            href="/signin"
            className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-white/12 bg-white/[0.07] px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-white/80 transition hover:border-[#f6c65b]/70 hover:text-[#f6c65b]"
          >
            View plan details
          </Link>
        </div>
      </div>
    </aside>
  )
}

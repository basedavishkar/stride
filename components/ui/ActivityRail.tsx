"use client"

import Link from 'next/link'

export function ActivityRail() {
  return (
    <aside className="hidden w-[300px] shrink-0 xl:block">
      <div className="sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)]">
        <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-4 shadow-[var(--shadow-soft)]">
          <p className="text-[10px] uppercase tracking-[0.24em] text-white/55">Daily status</p>
          <div className="mt-2 text-sm text-white/78">Start by checking if your money will last this month, then log one move to stay safe.</div>
          <Link
            href="/app/home"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.07] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/80 transition hover:border-[#ffd977]/60 hover:text-[#ffd977]"
          >
            Run 30-day check
            <span className="text-sm">→</span>
          </Link>
        </div>
        <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1">
          <div className="space-y-4 rounded-2xl border border-white/12 bg-white/[0.04] p-4 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.16em] text-white/55">Recent activity</p>
              <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-white/65">
                Live
              </span>
            </div>
            <ul className="space-y-3 text-sm text-white/78">
              {['Shield check logged', 'Savings added', 'Expense tracked'].map((event, idx) => (
                <li
                  key={event}
                  className="flex items-start gap-3 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 shadow-[var(--shadow-soft)]"
                >
                  <span className="mt-1 inline-flex h-2.5 w-2.5 rounded-full bg-gradient-to-r from-[#ffd977] to-[#7afcc0]" />
                  <div className="space-y-1">
                    <p>{event}</p>
                    <p className="text-xs uppercase tracking-[0.16em] text-white/45">{idx === 0 ? 'moments ago' : idx === 1 ? 'earlier today' : 'this week'}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4 rounded-2xl border border-white/12 bg-white/[0.035] p-4 shadow-[var(--shadow-soft)]">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">Shortcuts</p>
            <div className="grid gap-2">
              {[
                { label: 'Open home', href: '/app/home' },
                { label: 'Open shield', href: '/app/shield' },
              ].map((shortcut) => (
                <Link
                  key={shortcut.href}
                  href={shortcut.href}
                  className="group flex items-center justify-between rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-xs font-medium tracking-[0.08em] text-white/80 transition hover:border-[#ffd977]/60 hover:text-[#ffd977]"
                >
                  <span>{shortcut.label}</span>
                  <span className="inline-flex items-center text-[11px] text-white/60 transition group-hover:text-[#ffd977]">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

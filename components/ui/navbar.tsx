"use client"

import Link from 'next/link'
import { Button } from './button'
import { BrandMark } from './BrandMark'

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between rounded-b-[28px] border border-white/10 bg-[rgba(12,16,42,0.72)] px-4 py-3 shadow-[0_18px_40px_rgba(4,6,20,0.55)] sm:px-6">
        <BrandMark href="/" />
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="hidden sm:block">
            <Button size="md" className="gap-2">
              Launch app
            </Button>
          </Link>
          <Link href="/app/home" className="sm:hidden">
            <Button size="sm">Launch</Button>
          </Link>
        </div>
      </div>
    </header>
  )
}

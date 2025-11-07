"use client"
import Link from 'next/link'
import Image from 'next/image'
import { Button } from './button'

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-[var(--panel)]/70 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between text-white">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/stride-wordmark.svg" alt="Stride" width={120} height={28} priority />
        </Link>
        <nav className="hidden sm:flex items-center gap-2">
          <Link href="/app"><Button size="md">Open App</Button></Link>
        </nav>
        <div className="sm:hidden">
          <Link href="/app"><Button size="sm">Open</Button></Link>
        </div>
      </div>
    </header>
  )
}

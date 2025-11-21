"use client"

import Link from 'next/link'
import { Button } from './button'
import { BrandMark } from './BrandMark'
import { usePathname } from 'next/navigation'

export function Navbar() {
  const pathname = usePathname();
  const isApp = pathname?.startsWith('/simulator') || pathname?.startsWith('/onboarding');

  if (isApp) return null;

  return (
    <header className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
      <nav className="flex items-center justify-between w-full max-w-5xl px-6 py-3 rounded-full bg-[#0a0c14]/80 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.2)] transition-all hover:border-white/20">
        <BrandMark href="/" />

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
          <Link href="#features" className="hover:text-white transition-colors">Features</Link>
          <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
          <Link href="#about" className="hover:text-white transition-colors">Manifesto</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button size="sm" variant="ghost" className="text-white/60 hover:text-white hover:bg-white/5 rounded-full px-4 font-medium">
              Sign In
            </Button>
          </Link>
          <Link href="/login">
            <Button size="sm" className="bg-[#f6c65b] text-black hover:bg-[#ffd982] rounded-full px-6 font-bold shadow-[0_0_20px_rgba(246,198,91,0.2)] hover:shadow-[0_0_30px_rgba(246,198,91,0.4)] transition-all hover:scale-105 active:scale-95">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>
    </header>
  )
}

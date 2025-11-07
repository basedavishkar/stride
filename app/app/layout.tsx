import { Navbar } from '@/components/ui/navbar'
import Link from 'next/link'
import { LevelUpToast } from '@/components/progression/LevelUpToast'
import { BadgesInit } from '@/components/badges/BadgesInit'

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/app/home" className="rounded-lg border border-border bg-white px-3 py-1.5 hover:bg-[#ffd700]/10">Home</Link>
          <Link href="/app/quests" className="rounded-lg border border-border bg-white px-3 py-1.5 hover:bg-[#ffd700]/10">Quests</Link>
          <Link href="/app/tower" className="rounded-lg border border-border bg-white px-3 py-1.5 hover:bg-[#ffd700]/10">Tower</Link>
          <Link href="/app/badges" className="rounded-lg border border-border bg-white px-3 py-1.5 hover:bg-[#ffd700]/10">Badges</Link>
        </nav>
        {children}
      </div>
      <LevelUpToast />
      <BadgesInit />
    </div>
  )
}

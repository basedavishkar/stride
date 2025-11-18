"use client"
import { Navbar } from '@/components/ui/navbar'
import { AppSidebar } from '@/components/ui/AppSidebar'
import { ActivityRail } from '@/components/ui/ActivityRail'
import { WorldBackground } from '@/components/world/WorldBackground'

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  const outerContainer = 'flex h-screen w-full items-stretch gap-4 overflow-hidden px-3 sm:px-6 lg:gap-8 lg:px-8'
  return (
    <div className="relative h-screen overflow-hidden overflow-x-hidden bg-[var(--bg)] text-white">
      <WorldBackground />
      <div className="relative z-10 flex h-screen flex-col overflow-hidden">
        <div className="lg:hidden">
          <Navbar />
        </div>
        <div className={outerContainer}>
          <AppSidebar />
          <main className="relative my-4 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-[var(--shadow-soft)]">
            {children}
          </main>
          <ActivityRail />
        </div>
      </div>
    </div>
  )
}

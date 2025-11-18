import { OfflineInspector } from '@/components/offline/OfflineInspector'

export default function OfflinePage() {
  return (
    <div className="relative h-full">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_-12%,rgba(246,198,91,0.18),transparent_76%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_118%,rgba(122,182,255,0.16),transparent_78%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_72%)]" />
      <div className="relative z-10 flex h-full flex-col gap-6 overflow-hidden">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-5 shadow-[var(--shadow-soft)]">
          <div className="text-[10px] uppercase tracking-[0.12em] text-white/60">Offline inspector</div>
          <div className="text-xs text-white/60">Local testing panel</div>
        </header>
        <section className="flex-1 overflow-hidden">
          <div className="h-full overflow-auto rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[var(--shadow-soft)]">
            <OfflineInspector />
          </div>
        </section>
      </div>
    </div>
  )
}

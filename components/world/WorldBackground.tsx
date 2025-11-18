"use client"
 
export function WorldBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="absolute inset-0 bg-[var(--bg)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(255,255,255,0.08),transparent_65%)] opacity-35" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_100%,rgba(124,111,240,0.28),transparent_70%)] opacity-40" />
    </div>
  )
}


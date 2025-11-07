import * as React from 'react'
import { twMerge } from 'tailwind-merge'

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge(
        'group relative overflow-hidden rounded-3xl border border-white/15 bg-[var(--panel)]/95 text-white shadow-[0_30px_90px_rgba(10,11,20,0.7),0_0_0_1px_rgba(157,127,245,0.1)] backdrop-blur-3xl transition-all duration-300 hover:shadow-[0_35px_100px_rgba(157,127,245,0.4),0_0_0_1px_rgba(255,215,0,0.2)] hover:border-white/25',
        className,
      )}
      {...props}
    >
      {/* Animated gold glow top */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#ffd700_0%,transparent_60%)] opacity-40 animate-pulse-glow" />
      {/* Gold accent overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,215,0,0.10)_0%,transparent_45%,rgba(255,241,168,0.08)_100%)] opacity-80" />
      {/* Shimmer effect on hover */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_40%,rgba(255,255,255,0.15)_50%,transparent_60%)] bg-[length:200%_100%] opacity-0 group-hover:opacity-100 group-hover:animate-shimmer" />
      {/* Depth shadow inner */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]" />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  ),
)
Card.displayName = 'Card'

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge('px-6 py-5 sm:px-7 sm:py-6 border-b border-white/10 bg-gradient-to-b from-white/5 to-transparent', className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={twMerge('font-display text-xl font-bold tracking-tight bg-gradient-to-br from-white via-white to-white/80 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(255,255,255,0.3)]', className)} {...props} />
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge('px-6 pb-6 sm:px-7 sm:pb-7 space-y-4', className)} {...props} />
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge('px-6 pb-6 sm:px-7 sm:pb-7 border-t border-white/5', className)} {...props} />
}

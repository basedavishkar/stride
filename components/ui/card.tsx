import * as React from 'react'
import { twMerge } from 'tailwind-merge'

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge(
        'relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] text-white shadow-[var(--shadow-soft)]',
        className,
      )}
      {...props}
    >
      <div className="relative z-10">
        {children}
      </div>
    </div>
  ),
)
Card.displayName = 'Card'

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge('px-5 py-4 sm:px-6 sm:py-5 border-b border-white/10', className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={twMerge('font-display text-xl font-semibold tracking-tight text-white', className)} {...props} />
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge('px-5 pb-5 sm:px-6 sm:pb-6 space-y-4', className)} {...props} />
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge('px-5 pb-5 sm:px-6 sm:pb-6 border-t border-white/5', className)} {...props} />
}

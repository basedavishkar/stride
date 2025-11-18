"use client"

import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export type CloseButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>

export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label="Close"
      className={twMerge(
        'inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c65b]/50 backdrop-blur-md shadow-[0_10px_24px_rgba(4,6,26,0.45)]',
        className,
      )}
      {...props}
    >
      <span className="text-lg leading-none">×</span>
    </button>
  ),
)
CloseButton.displayName = 'CloseButton'

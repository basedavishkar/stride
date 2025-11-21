"use client"
import * as React from 'react'
import { twMerge } from 'tailwind-merge'

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  loading?: boolean
}

function base(variant: ButtonProps['variant'], size: ButtonProps['size']) {
  const v = {
    primary: 'bg-[#f6c65b] text-[#0b0d21] border border-white/10 shadow-[0_10px_24px_rgba(0,0,0,0.28)] hover:bg-[#ffd982] active:bg-[#f1d277]',
    secondary: 'bg-white/[0.06] text-white border border-white/12 hover:bg-white/[0.10]',
    ghost: 'bg-transparent text-white hover:bg-white/[0.06] border border-transparent hover:border-white/10',
  }[variant || 'primary']

  const s = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-9 px-4 text-sm',
    lg: 'h-10 px-5 text-sm',
    icon: 'h-9 w-9',
  }[size || 'md']

  return twMerge(
    'inline-flex items-center justify-center rounded-xl font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c65b]/35 disabled:opacity-50 disabled:cursor-not-allowed',
    v,
    s,
  )
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={twMerge(base(variant, size), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        )}
        {children}
      </button>
    )
  },
)
Button.displayName = 'Button'

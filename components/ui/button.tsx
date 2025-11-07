"use client"
import * as React from 'react'
import { twMerge } from 'tailwind-merge'

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

function base(variant: ButtonProps['variant'], size: ButtonProps['size']) {
  const v = {
    primary: 'bg-gradient-to-r from-[#b48c00] via-[#ffd700] to-[#fff1a8] text-black shadow-soft hover:shadow-[0_0_24px_rgba(255,215,0,0.35)] active:opacity-90',
    secondary: 'bg-[var(--panel)] text-white border border-border hover:bg-white/5',
    ghost: 'bg-transparent text-white hover:bg-white/5',
  }[variant || 'primary']

  const s = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-12 px-6 text-base',
    lg: 'h-14 px-8 text-lg',
  }[size || 'md']

  return twMerge(
    'inline-flex items-center justify-center rounded-2xl font-bold transition-all duration-200 hover:scale-[1.03] active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl',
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

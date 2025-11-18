"use client"
import * as React from 'react'
import { twMerge } from 'tailwind-merge'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, id, ...props }, ref) => {
    const inputId = id || React.useId()
    return (
      <div className="space-y-2">
        {label && (
          <label htmlFor={inputId} className="block text-[11px] uppercase tracking-[0.12em] text-white/60">
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={twMerge(
            'w-full rounded-xl border border-white/10 bg-white/[0.04] text-white px-4 py-3 text-sm placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c65b]/30 transition-colors',
            className,
          )}
          {...props}
        />
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
    )
  },
)
Input.displayName = 'Input'

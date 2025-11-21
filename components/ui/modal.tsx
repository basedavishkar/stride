"use client"
import * as React from 'react'
import { twMerge } from 'tailwind-merge'
import { Button } from './button'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={twMerge('relative z-10 w-[92%] max-w-md rounded-2xl border border-white/10 bg-[#101321] p-6 shadow-2xl animate-pop text-white', className)}>
        {title && <h3 className="mb-4 font-display text-lg font-bold">{title}</h3>}
        <div>{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}

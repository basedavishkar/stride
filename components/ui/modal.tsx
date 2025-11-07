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
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className={twMerge('relative z-10 w-[92%] max-w-md rounded-xl bg-white p-6 shadow-card animate-pop', className)}>
        {title && <h3 className="mb-2 font-display text-lg font-bold">{title}</h3>}
        <div>{children}</div>
        <div className="mt-4 text-right">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  )
}

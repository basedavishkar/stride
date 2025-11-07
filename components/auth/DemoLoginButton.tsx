"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export function DemoLoginButton({ children = 'Try demo' }: { children?: React.ReactNode }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleClick() {
    try {
      setLoading(true)
      await fetch('/api/auth/login', { method: 'POST' })
      router.push('/app')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleClick} loading={loading} variant="secondary">
      {children}
    </Button>
  )
}

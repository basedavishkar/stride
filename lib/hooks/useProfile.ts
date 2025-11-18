"use client"

import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMockUserId } from '@/lib/mock/session'
import { getProfile, upsertProfile } from '@/lib/mock/store'

export type ProfileShape = NonNullable<ReturnType<typeof getProfile>>

function buildFallback(uid?: string | null): ProfileShape | null {
  if (!uid) return null
  return (
    getProfile(uid) ?? {
      id: uid,
      currency: 'USD',
      focus: undefined,
      onboarding_complete: false,
      xp: 0,
      coins: 0,
      streak: 0,
      total_savings: 0,
      total_debt: 0,
      net_worth: 0,
      cash_balance: 0,
      unlocked_cosmetics: [],
      tower_skin: 'tower-classic',
      sprite_mood: 'sprite-default',
      xp_trail: 'trail-aurora',
      display_name: 'Stride Explorer',
      avatar: '🦊',
    }
  )
}

export function useProfile(explicitUserId?: string) {
  const uid = useMemo(() => explicitUserId ?? getMockUserId() ?? undefined, [explicitUserId])
  const [profile, setProfile] = useState<ProfileShape | null>(() => buildFallback(uid))

  useEffect(() => {
    if (!uid) {
      setProfile(null)
      return
    }
    setProfile(buildFallback(uid))
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ userId: string; profile: ProfileShape }>).detail
      if (detail?.userId === uid) {
        setProfile(detail.profile)
      }
    }
    window.addEventListener('profile:update', handler)
    return () => window.removeEventListener('profile:update', handler)
  }, [uid])

  const updateProfile = useCallback(
    (patch: Partial<ProfileShape>) => {
      if (!uid) return
      upsertProfile(uid, patch)
      setProfile((prev) => (prev ? { ...prev, ...patch } : buildFallback(uid)))
    },
    [uid],
  )

  return { uid, profile, updateProfile }
}

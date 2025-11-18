"use client"

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FriendConnection, FriendInvite } from '@/lib/mock/store'
import { acceptFriendInvite, createFriendInvite, getFriendInvite, getFriends } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'

export function useFriends(explicitUserId?: string) {
  const uid = useMemo(() => explicitUserId ?? getMockUserId() ?? undefined, [explicitUserId])
  const [friends, setFriends] = useState<FriendConnection[]>([])

  const refresh = useCallback(() => {
    if (!uid) return
    setFriends(getFriends(uid))
  }, [uid])

  useEffect(() => {
    if (!uid) return
    refresh()
    const handler = () => refresh()
    window.addEventListener('friends:update', handler)
    return () => window.removeEventListener('friends:update', handler)
  }, [uid, refresh])

  return { uid, friends, refresh }
}

export function useFriendInvites(explicitUserId?: string) {
  const uid = useMemo(() => explicitUserId ?? getMockUserId() ?? undefined, [explicitUserId])
  const [latestInvite, setLatestInvite] = useState<FriendInvite | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generateInvite = useCallback(() => {
    setError(null)
    if (!uid) {
      setError('Missing user session')
      return null
    }
    const invite = createFriendInvite(uid)
    setLatestInvite(invite)
    return invite
  }, [uid])

  const acceptInvite = useCallback(
    async (code: string, acceptorId?: string, acceptorName?: string) => {
      setError(null)
      const trimmed = code.trim()
      if (!trimmed) {
        setError('Enter a code to continue')
        return { ok: false as const, error: 'Enter a code to continue' }
      }
      const targetId = acceptorId ?? uid
      if (!targetId) {
        setError('Missing user session')
        return { ok: false as const, error: 'Missing user session' }
      }
      const result = acceptFriendInvite(trimmed.toUpperCase(), targetId, acceptorName ?? 'Stride Friend')
      if (!result.ok) {
        setError(result.error ?? 'Unable to accept invite')
      }
      return result
    },
    [uid],
  )

  const lookupInvite = useCallback((code: string) => {
    if (!code) return undefined
    return getFriendInvite(code.toUpperCase())
  }, [])

  return { uid, latestInvite, error, generateInvite, acceptInvite, lookupInvite, setLatestInvite, setError }
}

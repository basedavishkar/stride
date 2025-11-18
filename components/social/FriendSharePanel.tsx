"use client"

import { useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { DailyQuest } from '@/lib/quests/engine'
import { useFriends, useFriendInvites } from '@/lib/social/friends'
import { getMockUserId } from '@/lib/mock/session'

const panelClass = 'relative overflow-hidden rounded-[32px] border-transparent ring-1 ring-white/10 bg-[linear-gradient(150deg,rgba(24,26,58,0.92),rgba(10,12,34,0.95))] p-6 shadow-[0_26px_90px_rgba(4,6,26,0.55)] backdrop-blur-2xl'

const chipClass = 'rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.32em] text-white/65'

function useShareUrl(code?: string | null) {
  return useMemo(() => {
    if (!code) return null
    if (typeof window === 'undefined') return `https://stride.app/invite/${code}`
    const url = new URL(window.location.href)
    url.searchParams.set('invite', code)
    return url.toString()
  }, [code])
}

type FriendSharePanelProps = {
  className?: string
  initialInviteCode?: string | null
}

export function FriendSharePanel({ className, initialInviteCode }: FriendSharePanelProps) {
  const { uid, friends } = useFriends()
  const { latestInvite, error, generateInvite, acceptInvite, setLatestInvite, setError } = useFriendInvites()
  const [codeInput, setCodeInput] = useState('')
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [autoAttempted, setAutoAttempted] = useState(false)
  const shareUrl = useShareUrl(latestInvite?.code)

  const friendCount = friends.length
  const topFriends = friends.slice(0, 4)

  const onGenerate = useCallback(() => {
    setCopied(false)
    const invite = generateInvite()
    if (invite) {
      setCodeInput(invite.code)
      setStatus('Invite generated. Share it to bring in a friend!')
    }
  }, [generateInvite])

  const onCopy = useCallback(async () => {
    if (!latestInvite?.code) return
    const text = shareUrl ?? latestInvite.code
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Invite copied — send it to your squad!')
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.warn('clipboard error', err)
      setCopied(false)
      setError('Unable to copy automatically — copy the code manually.')
    }
  }, [latestInvite?.code, shareUrl, setError])

  const onAccept = useCallback(async () => {
    const trimmed = codeInput.trim()
    if (!trimmed) {
      setError('Enter a code to continue')
      return
    }
    const acceptId = uid ?? getMockUserId() ?? undefined
    const result = await acceptInvite(trimmed, acceptId)
    if (result.ok) {
      setCodeInput('')
      setLatestInvite(null)
      setError(null)
      setStatus('Friend linked! Keep each other accountable.')
    }
  }, [codeInput, acceptInvite, setError, setCodeInput, uid, setLatestInvite])

  const handleManualCodeChange = useCallback(
    (value: string) => {
      setCodeInput(value.toUpperCase())
      setStatus(null)
      if (error) setError(null)
    },
    [error, setError],
  )

  const displayStatus = status ?? (error ? null : null)

  if (initialInviteCode && !autoAttempted) {
    const normalized = initialInviteCode.toUpperCase()
    if (normalized !== codeInput) setCodeInput(normalized)
  }

  useMemo(() => {
    if (!initialInviteCode || autoAttempted) return
    setAutoAttempted(true)
    const attempt = async () => {
      const acceptId = uid ?? getMockUserId() ?? undefined
      if (!acceptId) {
        setStatus('Sign in to accept the invite and sync streaks.')
        return
      }
      const result = await acceptInvite(initialInviteCode, acceptId)
      if (result.ok) {
        setStatus('Invite accepted! Your friend is now in your squad.')
        setCodeInput('')
      }
    }
    attempt().catch((err) => console.warn('auto-accept invite failed', err))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialInviteCode, autoAttempted])

  return (
    <div className={cn(panelClass, className)}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_-18%,rgba(246,198,91,0.24),transparent_78%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_136%,rgba(94,184,255,0.2),transparent_76%)]" />
      <div className="relative z-10 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-white/60">Squad</p>
            <p className="mt-1 text-sm text-white/70">Keep accountability hot with your trusted crew.</p>
          </div>
          <span className={chipClass}>{friendCount ? `${friendCount} linked` : 'No friends yet'}</span>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              className="rounded-full border border-white/15 bg-white/12 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white"
              onClick={onGenerate}
            >
              Generate invite
            </Button>
            {latestInvite?.code ? (
              <div className="flex flex-wrap items-center gap-2 text-sm text-white/70">
                <code className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.28em] text-white/80">
                  {latestInvite.code}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/70 hover:text-white"
                  onClick={onCopy}
                >
                  {copied ? 'Copied!' : 'Copy link'}
                </Button>
              </div>
            ) : null}
          </div>
          {shareUrl ? (
            <p className="text-[11px] text-white/50">Shareable link: <span className="font-mono text-white/70">{shareUrl}</span></p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="friend-code" className="text-xs uppercase tracking-[0.28em] text-white/60">
            Join a squad
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="friend-code"
              value={codeInput}
              onChange={(event) => handleManualCodeChange(event.target.value)}
              placeholder="ENTER CODE"
              className="min-w-[160px] flex-1 rounded-full border border-white/12 bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.32em] text-white/80 placeholder:text-white/40 focus:border-[#f6c65b]/60 focus:outline-none"
            />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/70 hover:text-white"
              onClick={onAccept}
            >
              Connect
            </Button>
          </div>
          {error ? <p className="text-xs text-[#f6c65b]">{error}</p> : null}
          {displayStatus && !error ? <p className="text-xs text-white/60">{displayStatus}</p> : null}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.28em] text-white/60">Circle</p>
            {friendCount > 4 ? (
              <span className="text-[11px] uppercase tracking-[0.3em] text-white/45">+{friendCount - 4} more</span>
            ) : null}
          </div>
          <div className="space-y-2">
            {topFriends.length ? (
              topFriends.map((friend) => (
                <div
                  key={friend.friend_id}
                  className="flex items-center justify-between gap-3 rounded-[22px] border border-white/12 bg-white/[0.06] px-4 py-2 text-sm text-white/75"
                >
                  <div>
                    <p className="font-semibold text-white">{friend.friend_name}</p>
                    <p className="text-xs text-white/55">Linked {new Date(friend.since).toLocaleDateString()}</p>
                  </div>
                  <span className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-white/60">
                    Squad
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-[24px] border border-white/12 bg-white/5 px-4 py-3 text-sm text-white/65">
                No friends linked yet. Share your invite to build momentum together.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

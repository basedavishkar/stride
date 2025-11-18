"use client"

import { useMemo, useState, useEffect, Suspense } from 'react'
import { XPBar } from '@/components/progression/XPBar'
import { Button } from '@/components/ui/button'
import { useProgression } from '@/lib/progression/manager'
import { useStreak } from '@/lib/quests/engine'
import { useProfile } from '@/lib/hooks/useProfile'
import { useFriends } from '@/lib/social/friends'
import { FriendSharePanel } from '@/components/social/FriendSharePanel'
import { useSearchParams } from 'next/navigation'

const avatarChoices = ['🦊', '🦁', '🦄', '🐉', '🐢', '🦅', '🐼', '🐬', '🐙', '🦋', '⭐️', '🌙']

function useShareLink(uid?: string) {
  return useMemo(() => {
    if (!uid) return null
    if (typeof window === 'undefined') return `https://stride.app/profile/${uid}`
    const url = new URL(window.location.href)
    url.searchParams.set('profile', uid)
    return url.toString()
  }, [uid])
}

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfilePageContent />
    </Suspense>
  )
}

function ProfilePageContent() {
  const searchParams = useSearchParams()
  const inviteFromLink = searchParams?.get('invite')

  const { level, xp, coins } = useProgression()
  const streak = useStreak()
  const { uid, profile, updateProfile } = useProfile()
  const { friends } = useFriends(uid)

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')

  useEffect(() => {
    setDisplayName(profile?.display_name ?? '')
  }, [profile?.display_name])

  const shareLink = useShareLink(uid)

  async function handleCopy() {
    if (!shareLink) return
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopyState('copied')
      setTimeout(() => setCopyState('idle'), 2000)
    } catch (error) {
      console.warn('copy error', error)
      setCopyState('error')
    }
  }

  function handleNameCommit() {
    if (!displayName.trim()) {
      setDisplayName(profile?.display_name ?? 'Stride Explorer')
      return
    }
    if (profile?.display_name !== displayName.trim()) {
      updateProfile({ display_name: displayName.trim() })
    }
  }

  function handleAvatarSelect(avatar: string) {
    if (profile?.avatar === avatar) return
    updateProfile({ avatar })
  }

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6 overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-5 shadow-[var(--shadow-soft)]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Profile</p>
            <h1 className="mt-1 text-2xl font-semibold text-white">Profile &amp; settings</h1>
            <p className="text-sm text-white/70">Manage how your profile appears and how your progress is shared.</p>
          </div>
          <div className="flex-1 min-w-[200px] max-w-[360px]">
            <XPBar />
          </div>
        </header>

        <section className="grid flex-1 gap-6 overflow-hidden lg:grid-cols-[minmax(0,1.5fr),minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-6 overflow-auto pr-2">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[var(--shadow-soft)]">
              <div className="relative z-10 space-y-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Identity</p>
                  <p className="mt-1 text-sm text-white/70">Update your display name and avatar. This is how you&apos;ll appear in shared views.</p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="display-name" className="text-[10px] uppercase tracking-[0.12em] text-white/60">
                    Display name
                  </label>
                  <input
                    id="display-name"
                    value={displayName}
                    maxLength={32}
                    onChange={(event) => setDisplayName(event.target.value)}
                    onBlur={handleNameCommit}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.currentTarget.blur()
                      }
                    }}
                    placeholder="Stride Explorer"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#f6c65b]/30"
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Avatar</p>
                  <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                    {avatarChoices.map((emoji) => {
                      const selected = profile?.avatar === emoji
                      return (
                        <button
                          key={emoji}
                          type="button"
                          className={`flex h-12 w-full items-center justify-center rounded-2xl border transition ${selected ? 'border-[#f6c65b]/60 bg-[#f6c65b]/10 text-white' : 'border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08]'}`}
                          onClick={() => handleAvatarSelect(emoji)}
                        >
                          <span className="text-xl">{emoji}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[var(--shadow-soft)]">
                  <div className="relative z-10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Share card</p>
                        <p className="mt-1 text-sm text-white/70">Share your current status — copy the link or screenshot the card.</p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white"
                        onClick={handleCopy}
                        disabled={!shareLink}
                      >
                        {copyState === 'copied' ? 'Copied!' : copyState === 'error' ? 'Copy failed' : 'Copy profile link'}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-white shadow-[var(--shadow-soft)]">
                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-2xl">
                        {profile?.avatar ?? '🦊'}
                      </span>
                      <div>
                        <p className="text-lg font-semibold text-white">
                          {profile?.display_name || 'Stride Explorer'}
                        </p>
                        <p className="text-xs uppercase tracking-[0.12em] text-white/60">Tier {level}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm text-white/80 sm:grid-cols-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-white/60">Points</p>
                        <p className="mt-1 text-base font-semibold text-white">{xp.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-white/60">Credits</p>
                        <p className="mt-1 text-base font-semibold text-white">{coins.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-white/60">Streak</p>
                        <p className="mt-1 text-base font-semibold text-white">{streak} day{streak === 1 ? '' : 's'}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-white/60">Squad</p>
                        <p className="mt-1 text-base font-semibold text-white">{friends.length}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6 overflow-auto pr-2">
            <FriendSharePanel className="w-full" initialInviteCode={inviteFromLink} />
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[var(--shadow-soft)]">
              <div className="relative z-10 space-y-4">
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Quick stats</p>
                <div className="space-y-3 text-sm text-white/75">
                  <p><span className="text-white/45">Currency:</span> {profile?.currency ?? 'USD'}</p>
                  <p><span className="text-white/45">Focus:</span> {profile?.focus ?? 'Not set'}</p>
                  <p><span className="text-white/45">Joined:</span> {friends.length ? 'Building streaks with friends' : 'Ready to build your crew'}</p>
                </div>
                <p className="text-xs text-white/55">Need to tweak more settings? Additional toggles will live here as we expand customization.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

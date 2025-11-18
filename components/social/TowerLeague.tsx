"use client"

import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type LeagueMember = {
  name: string
  avatar: string
  floor: number
  xp: number
  streak: number
  trend: 'up' | 'steady' | 'down'
}

type TowerLeagueProps = {
  currentLevel: number
  currentXP: number
  onChallengeFriend?: (friend: LeagueMember) => void
}

function formatXp(value: number) {
  return value.toLocaleString()
}

const trendCopy: Record<LeagueMember['trend'], string> = {
  up: 'Surged +1 floor',
  steady: 'Holding steady',
  down: 'Needs momentum',
}

export function TowerLeague({ currentLevel, currentXP, onChallengeFriend }: TowerLeagueProps) {
  const friends = useMemo<LeagueMember[]>(
    () => [
      { name: 'Aria', avatar: '🦊', floor: 12, xp: 1180, streak: 26, trend: 'up' },
      { name: 'Noah', avatar: '🐉', floor: 11, xp: 1110, streak: 22, trend: 'steady' },
      { name: 'Kai', avatar: '🦁', floor: 10, xp: 1015, streak: 19, trend: 'up' },
      { name: 'Mira', avatar: '🦄', floor: 9, xp: 980, streak: 12, trend: 'down' },
      { name: 'Zee', avatar: '🦅', floor: 8, xp: 870, streak: 8, trend: 'steady' },
    ],
    [],
  )

  const you: LeagueMember = useMemo(
    () => ({ name: 'You', avatar: '⭐', floor: currentLevel, xp: currentXP, streak: Math.max(0, currentLevel - 1), trend: 'up' }),
    [currentLevel, currentXP],
  )

  const leaderboard = useMemo(() => {
    const merged = [...friends, you]
    return merged
      .sort((a, b) => b.floor - a.floor || b.xp - a.xp)
      .map((member, index) => ({ ...member, rank: index + 1 }))
      .slice(0, 6)
  }, [friends, you])

  return (
    <Card className="relative overflow-hidden rounded-[32px] border border-white/12 bg-[linear-gradient(175deg,rgba(23,25,60,0.94),rgba(10,12,32,0.94))] shadow-[0_32px_100px_rgba(4,3,20,0.58)] backdrop-blur-2xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_64%_-10%,rgba(246,198,91,0.26),transparent_68%)]" />
      <CardHeader className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] uppercase tracking-[0.38em] text-[#f6c65b]/75">Tower league</span>
          <CardTitle className="mt-1 text-2xl font-semibold text-white">Friends racing the skyline</CardTitle>
          <p className="text-sm text-white/65">Challenge a friend, keep your streak hotter, and take the top spotlight.</p>
        </div>
        <Button
          variant="secondary"
          className="mt-2 w-full justify-center text-sm font-semibold sm:mt-0 sm:w-auto"
          onClick={() => onChallengeFriend?.(friends[0])}
        >
          Challenge Aria
        </Button>
      </CardHeader>
      <CardContent className="relative z-10 space-y-6">
        <div className="grid gap-3">
          {leaderboard.map((member) => {
            const isYou = member.name === 'You'
            return (
              <div
                key={member.name}
                className={cn(
                  'relative flex items-center justify-between gap-4 rounded-[26px] border border-white/12 bg-white/6 px-4 py-3 text-sm text-white/75 transition hover:border-[#f6c65b]/35',
                  isYou && 'border-[#f6c65b]/45 bg-[#f6c65b]/12 text-white shadow-[0_20px_60px_rgba(246,198,91,0.28)]',
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-2xl border border-white/15 bg-white/10 text-lg">{member.avatar}</div>
                  <div>
                    <div className="flex items-center gap-2 font-semibold">
                      <span>{member.name}</span>
                      {isYou && <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.28em] text-white/70">You</span>}
                    </div>
                    <div className="text-xs text-white/55">Floor {member.floor} · {formatXp(member.xp)} XP</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs uppercase tracking-[0.3em] text-white/55">
                  <span>{trendCopy[member.trend]}</span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold text-white/75">Rank #{member.rank}</span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="rounded-[24px] border border-white/12 bg-white/6 px-4 py-3 text-xs text-white/65">
          <span className="font-semibold text-gold">Party tip:</span> Keep streaks hot and savings flowing to unlock the private summit party.
        </div>
      </CardContent>
    </Card>
  )
}

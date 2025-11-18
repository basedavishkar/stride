"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useProgression } from '@/lib/progression/manager'
import { useQuests, useStreak, completeQuest } from '@/lib/quests/engine'
import type { DailyQuest } from '@/lib/quests/engine'
import { StreakBadge } from '@/components/progression/StreakBadge'
import { ExpenseQuickAdd } from '@/components/trackers/ExpenseQuickAdd'
import { addSavings, getGoal } from '@/lib/mock/store'
import { getMockUserId } from '@/lib/mock/session'
import { NetWorthCard } from '@/components/finance/NetWorthCard'
import { WealthTower } from '@/components/progression/WealthTower'
import { nextFloorForXP } from '@/lib/progression/floors'
import { XPBar } from '@/components/progression/XPBar'
import { cn } from '@/lib/utils'
import { useHighlights } from '@/lib/mock/highlights'
import type { HighlightEvent } from '@/lib/mock/highlights'

const panelClass = 'relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.035] p-5 shadow-[var(--shadow-soft)] sm:p-6'

function formatRelativeTime(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'moments ago'
  const diffMs = Date.now() - date.getTime()
  const seconds = Math.max(1, Math.round(diffMs / 1000))
  const minutes = Math.round(seconds / 60)
  const hours = Math.round(minutes / 60)
  const days = Math.round(hours / 24)
  if (seconds < 45) return 'just now'
  if (minutes < 2) return '1 min ago'
  if (minutes < 60) return `${minutes} mins ago`
  if (hours < 2) return '1 hr ago'
  if (hours < 24) return `${hours} hrs ago`
  if (days < 2) return '1 day ago'
  if (days < 7) return `${days} days ago`
  return date.toLocaleDateString()
}

type MetricCardProps = {
  label: string
  value: string
  hint?: string
}

function MetricCard({ label, value, hint }: MetricCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/12 bg-white/[0.045] p-4 shadow-[var(--shadow-soft)]">
      <div className="text-[10px] uppercase tracking-[0.12em] text-white/60">{label}</div>
      <div className="mt-2 font-display text-[clamp(1.1rem,1vw+0.9rem,1.45rem)] font-semibold text-white/95">
        {value}
      </div>
      {hint ? <div className="mt-1 text-xs text-white/55">{hint}</div> : null}
    </div>
  )
}

type SeasonSnapshot = {
  name: string
  current: number
  target: number
  pct: number
}

function StatPill({ title, value }: { title: string; value: string }) {
  return (
    <div className="min-w-[110px] rounded-xl border border-white/12 bg-white/[0.045] px-3 py-2 shadow-[var(--shadow-soft)]">
      <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">{title}</p>
      <p className="mt-1 font-display text-[clamp(0.95rem,0.7vw+0.75rem,1.1rem)] font-semibold text-white/95">{value}</p>
    </div>
  )
}

type JourneySummaryPanelProps = {
  xpToNext: number
  nextFloorName?: string
  streak: number
  questGoal: number
  completed: number
  quests: DailyQuest[]
  onActivate: (quest: DailyQuest) => void
  onOpenJourney: () => void
  className?: string
}

function JourneySummaryPanel({ xpToNext, nextFloorName, streak, questGoal, completed, quests, onActivate, onOpenJourney, className }: JourneySummaryPanelProps) {
  return (
    <div className={cn(panelClass, 'flex h-full flex-col', className)}>
      <div className="relative z-10 flex h-full flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Actions &amp; progress</p>
            <p className="mt-1 text-sm leading-relaxed text-white/70">Review your progress and today's actions.</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white/80"
            onClick={onOpenJourney}
          >
            Open Track
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          <MetricCard
            label="Next tier"
            value={nextFloorName ?? 'Complete'}
            hint={xpToNext > 0 ? `${xpToNext} pts to unlock` : 'All current tiers cleared'}
          />
          <MetricCard
            label="Daily streak"
            value={streak > 0 ? `${streak} day${streak === 1 ? '' : 's'}` : 'Inactive'}
            hint={streak > 0 ? 'Keep logging each day' : 'Complete an action to begin'}
          />
          <MetricCard
            label="Actions"
            value={`${completed}/${questGoal}`}
            hint="Finish today’s actions to stay on track"
          />
        </div>
        <div className="space-y-3 overflow-y-auto pr-1 max-h-[20rem]">
          {quests.length ? (
            quests.slice(0, 3).map((quest) => {
              const done = quest.status === 'completed'
              const actionLabel = quest.action.replace('-', ' ')
              return (
                <div
                  key={quest.id}
                  className={cn(
                    'flex items-start justify-between gap-4 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 shadow-[var(--shadow-soft)] transition-colors',
                    done ? 'opacity-60' : 'hover:bg-white/[0.07]'
                  )}
                >
                  <div>
                    <p className="text-sm font-medium text-white/90">{quest.title}</p>
                    <p className="mt-1 text-xs text-white/65">{actionLabel}</p>
                    <p className="text-xs text-white/55">{quest.description}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={done}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-medium text-white/80 transition',
                      done ? 'cursor-default text-white/45 hover:bg-transparent hover:text-white/45' : '',
                    )}
                    onClick={() => onActivate(quest)}
                  >
                    {done ? 'Done' : 'Start'}
                  </Button>
                </div>
              )
            })
          ) : (
            <div className="rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white/65 shadow-[var(--shadow-soft)]">
              New actions will appear soon. Check back later.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function HighlightsPanel({ highlights, onViewAll, className }: { highlights: HighlightEvent[]; onViewAll: () => void; className?: string }) {
  return (
    <div className={cn(panelClass, 'flex h-full flex-col', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Highlights</p>
        <Button
          variant="ghost"
          size="sm"
          className="rounded-full px-3 py-1 text-[11px] tracking-[0.12em] text-white/75 hover:text-white"
          onClick={onViewAll}
        >
          View all
        </Button>
      </div>
      <div className="mt-4 flex-1 space-y-3 overflow-auto pr-1">
        {highlights.length ? (
          highlights.map((item) => (
            <div key={item.id} className="relative overflow-hidden rounded-xl border border-white/12 bg-white/[0.05] p-3 shadow-[var(--shadow-soft)]">
              <div className="flex items-start gap-3">
                <span className="mt-1 inline-flex h-2 w-2 rounded-full bg-gradient-to-r from-[#ffd977] to-[#7afcc0]" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  {item.subtitle ? <p className="text-xs text-white/60">{item.subtitle}</p> : null}
                  <p className="text-[11px] uppercase tracking-[0.12em] text-white/45">{formatRelativeTime(item.created_at)}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-white/12 bg-white/[0.05] p-4 text-sm text-white/60 shadow-[var(--shadow-soft)]">
            Highlights will appear as you take actions.
          </div>
        )}
      </div>
    </div>
  )
}

function QuickActionsPanel({
  quests,
  onActivateQuest,
  onOpenJourney,
  className,
}: {
  quests: DailyQuest[]
  onActivateQuest: (quest: DailyQuest) => void
  onOpenJourney: () => void
  className?: string
}) {
  const active = quests.slice(0, 3)
  const pending = active.filter((quest) => quest.status !== 'completed')
  const displayQuests = pending.length ? pending : active

  return (
    <div className={cn(panelClass, 'flex h-full flex-col', className)}>
      <div className="relative z-10 flex flex-col gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-white/60">Quick actions</p>
          <p className="mt-1 text-sm leading-relaxed text-white/70">
            Log the key updates that keep your buffer plan current.
          </p>
        </div>
        {displayQuests.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {displayQuests.map((quest, index) => {
              const done = quest.status === 'completed'
              return (
                <Button
                  key={quest.id}
                  type="button"
                  variant="ghost"
                  disabled={done}
                  onClick={() => onActivateQuest(quest)}
                  className={cn(
                    'group flex h-full flex-col items-start gap-2 rounded-xl border border-white/12 bg-white/[0.05] p-4 text-left text-sm transition',
                    done ? 'cursor-default opacity-60' : 'hover:bg-white/[0.08]'
                  )}
                >
                  <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-white/65">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#ffd977]/45 via-[#7afcc0]/35 to-transparent text-[10px] font-semibold text-white/80">
                      {index + 1}
                    </span>
                    {done ? 'Complete' : 'Today step'}
                  </span>
                  <div className="space-y-1">
                    <p className="font-medium text-white/90">{quest.title}</p>
                    <p className="text-xs text-white/60">{quest.description}</p>
                  </div>
                  <div className="mt-3 flex w-full items-center justify-between text-[11px] uppercase tracking-[0.12em] text-white/55">
                    <span>+{quest.xp} pts</span>
                    <span className="inline-flex items-center gap-2 text-white/65 transition group-hover:text-white/85">
                      {done ? 'Completed' : 'Open'}
                      {!done ? <span className="text-base leading-none">→</span> : null}
                    </span>
                  </div>
                </Button>
              )
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-white/12 bg-white/[0.04] p-4 text-sm text-white/70">
            <p className="font-medium text-white">
              You’re fully up to date.
            </p>
            <p className="mt-1 text-xs text-white/60">Explore new actions to keep your buffer safe.</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white/75 transition hover:text-white"
              onClick={onOpenJourney}
            >
              Open actions
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function OverviewHeader({
  xp,
  streak,
  season,
  shieldChecks,
  onOpenJourney,
  onViewMap,
}: {
  xp: number
  streak: number
  season?: SeasonSnapshot | null
  shieldChecks: number
  onOpenJourney: () => void
  onViewMap: () => void
}) {
  return (
    <header className="space-y-3 rounded-2xl border border-white/12 bg-white/[0.035] px-5 py-4 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-white/60">Will you run out of money this month?</p>
          <h1 className="mt-1 font-display text-[clamp(1.6rem,1.8vw+1.1rem,2.4rem)] font-semibold text-white">
            Stride tells you in about 60 seconds.
          </h1>
          <p className="text-sm leading-relaxed text-white/68">
            We look 30 days ahead using your balance, bills, and income, then show if you&apos;re safe or at risk and what to do today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <StatPill title="Buffer progress" value={season ? `${season.pct}%` : '--'} />
          <StatPill title="Shield checks" value={String(shieldChecks)} />
          <div className="rounded-xl border border-white/12 bg-white/[0.045] px-3 py-2 shadow-[var(--shadow-soft)]">
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Streak</p>
            <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-white/80">
              <StreakBadge className="border-none bg-transparent px-0 py-0 text-sm font-semibold text-white shadow-none" />
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[220px]">
          <XPBar />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white/80"
            onClick={onOpenJourney}
          >
            Open actions
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white"
            onClick={onViewMap}
          >
            View map
          </Button>
        </div>
      </div>
      <div className="text-xs text-white/60">{xp.toLocaleString()} plan points • Daily streak {streak > 0 ? `${streak} day${streak === 1 ? '' : 's'}` : 'inactive'}</div>
    </header>
  )
}

export default function HomeDashboard() {
  const router = useRouter()
  const { xp, level, coins } = useProgression()
  const streak = useStreak()
  const quests = useQuests()
  const { events: highlightFeed } = useHighlights(12)
  const highlights = highlightFeed.slice(0, 5)
  const completed = quests.filter((q) => q.status === 'completed').length
  const [showExpense, setShowExpense] = useState(false)
  const [openDebtPay, setOpenDebtPay] = useState(false)
  const [view, setView] = useState<'dashboard' | 'map'>('dashboard')
  const uid = getMockUserId()
  const [season, setSeason] = useState<SeasonSnapshot | null>(null)

  useEffect(() => {
    if (!uid) return
    const loadSeason = () => {
      const goal = getGoal(uid)
      if (!goal) {
        setSeason(null)
        return
      }
      const target = Math.max(1, goal.target_amount)
      const pctRaw = (goal.current_amount / target) * 100
      setSeason({
        name: goal.name,
        current: goal.current_amount,
        target: goal.target_amount,
        pct: Math.min(100, Math.max(0, Math.round(pctRaw))),
      })
    }

    loadSeason()
    if (typeof window !== 'undefined') {
      window.addEventListener('savings:update', loadSeason)
      return () => window.removeEventListener('savings:update', loadSeason)
    }
  }, [uid])
  const questGoal = 3
  const remainingQuests = Math.max(0, questGoal - completed)
  const nextFloor = nextFloorForXP(xp)
  const xpToNext = nextFloor ? Math.max(0, nextFloor.xpRequired - xp) : 0
  const nextFloorName = nextFloor ? nextFloor.name : undefined
  const todaysQuests = quests.slice(0, 3)

  function quickAddSavings5() {
    if (!uid) return
    addSavings(uid, 5)
    completeQuest('save-5')
  }

  function openQuestBoard() {
    router.push('/app/track')
  }

  function handleQuestActivate(quest: DailyQuest) {
    if (quest.status === 'completed') {
      openQuestBoard()
      return
    }

    switch (quest.action) {
      case 'expense':
        setShowExpense(true)
        break
      case 'savings':
        quickAddSavings5()
        break
      case 'debt':
        setOpenDebtPay(true)
        setTimeout(() => setOpenDebtPay(false), 500)
        break
      default:
        openQuestBoard()
        break
    }
  }

  const questCompletionPercent = questGoal ? Math.min(100, Math.round((completed / questGoal) * 100)) : 0
  const questStatusCopy = remainingQuests > 0 ? `${remainingQuests} action${remainingQuests === 1 ? '' : 's'} left today` : 'Today is fully logged'
  const questActionLabel = remainingQuests > 0 ? 'Continue actions' : 'Review progress'
  const questPrimaryAction = remainingQuests > 0 ? openQuestBoard : () => router.push('/app/rewards')
  const streakCopy = streak > 0 ? `${streak} day${streak === 1 ? '' : 's'}` : 'Inactive'
  const bufferPercent = season ? season.pct : 0
  const bufferHint = season
    ? `${season.name} • $${season.current.toFixed(0)} / $${season.target.toFixed(0)}`
    : 'Set a savings goal on Track to see buffer progress.'
  const projectedReward = 50
  const daysToClaim = remainingQuests > 0 ? remainingQuests : 0
  const hasShieldCheck = highlights.some((event) => event.icon === '🛡️')
  const showOnboardingNudge = !hasShieldCheck
  const shieldChecks = highlightFeed.filter((event) => event.icon === '🛡️').length

  if (view === 'map') {
    return (
      <div className="relative">
        <div className="relative z-10 space-y-6 pb-16">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.035] px-6 py-5 shadow-[var(--shadow-soft)]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-white/70">
                Progress view
              </span>
              <h1 className="mt-2 text-2xl font-semibold text-white">Progress & history</h1>
              <p className="max-w-xl text-sm text-white/70">
                Review your activity, streak, and milestones over time in one focused view.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <StreakBadge className="border-none bg-transparent px-0 py-0 text-sm font-semibold text-white shadow-none" />
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white"
                onClick={() => setView('dashboard')}
              >
                Back to dashboard
              </Button>
            </div>
          </header>
          <section className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.035] p-3 sm:p-5 shadow-[var(--shadow-soft)]">
            <div className="relative z-10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-[var(--shadow-soft)]">
              <WealthTower heightClass="h-[58vh] md:h-[65vh]" />
            </div>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      <div className="relative z-10 flex h-full flex-col gap-6 overflow-hidden">
        {showOnboardingNudge && (
          <div className="rounded-2xl border border-white/12 bg-white/[0.035] px-5 py-4 text-xs text-white/70 shadow-[var(--shadow-soft)]">
            <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">First session guide</p>
            <p className="mt-1 text-sm text-white/80">
              For your first session, do two steps: run a Shield check, then log one action on Track.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white"
                onClick={() => router.push('/app/shield')}
              >
                Open Shield
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white/80 hover:text-white"
                onClick={() => router.push('/app/track')}
              >
                Open Track
              </Button>
            </div>
          </div>
        )}
        <section className="space-y-4">
          <OverviewHeader
            xp={xp}
            streak={streak}
            season={season}
            shieldChecks={shieldChecks}
            onOpenJourney={openQuestBoard}
            onViewMap={() => setView('map')}
          />
          <div className="grid gap-5 rounded-2xl border border-white/12 bg-white/[0.025] px-5 py-5 shadow-[var(--shadow-soft)] xl:grid-cols-2">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Daily focus</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white"
                  onClick={questPrimaryAction}
                >
                  {questActionLabel}
                </Button>
              </div>
              <div className="space-y-4 rounded-xl border border-white/12 bg-white/[0.04] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Today&apos;s progress</p>
                    <p className="mt-1 text-lg font-semibold text-white">{questCompletionPercent}% complete</p>
                  </div>
                  <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs uppercase tracking-[0.12em] text-white/70">
                    {questStatusCopy}
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-white/10">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#ffd977] via-[#f6c65b] to-[#7afcc0]"
                    style={{ width: `${questCompletionPercent}%` }}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <MetricCard label="Buffer progress" value={season ? `${bufferPercent}%` : '--'} hint={bufferHint} />
                <MetricCard label="Actions remaining" value={`${remainingQuests}`} hint="Finish today’s actions to stay in the safe zone." />
                <MetricCard label="Points to next tier" value={`${xpToNext}`} hint={nextFloorName ? 'Next tier: ' + nextFloorName : 'All tiers cleared'} />
                <MetricCard label="Streak" value={streakCopy} hint={streak > 0 ? 'Keep logging to extend the chain.' : 'Complete an action to restart.'} />
              </div>
              <div className="grid gap-4 rounded-xl border border-white/12 bg-white/[0.04] p-4 md:grid-cols-[minmax(0,1fr),minmax(0,1.2fr)]">
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Momentum insights</p>
                  <p className="text-sm text-white/75">
                    {remainingQuests > 0
                      ? `Clear today’s actions to unlock ${projectedReward} additional points and keep your streak alive.`
                      : 'You’ve logged today—review your progress or line up tomorrow’s plan.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-white/55">
                    <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-white/70">Next milestone: +{projectedReward} pts</span>
                    {daysToClaim > 0 ? (
                      <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-white/70">{daysToClaim} actions left</span>
                    ) : (
                      <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-white/70">All actions complete</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-white/[0.035] p-4">
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-white/60">Recommended move</p>
                    <p className="text-sm text-white/75">
                      {remainingQuests > 0
                        ? 'Run a Shield check, then log one savings move or key expense.'
                        : 'Review your progress and set up tomorrow’s buffer target.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white/75 transition hover:text-white"
                      onClick={questPrimaryAction}
                    >
                      {remainingQuests > 0 ? 'Complete next action' : 'Open Rewards'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-white/75 transition hover:text-white"
                      onClick={() => router.push('/app/track')}
                    >
                      Open Track
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className="grid flex-1 gap-6 overflow-hidden xl:grid-cols-2 xl:auto-rows-[minmax(0,1fr)]">
          <div className="min-h-[260px]">
            <NetWorthCard compact className="h-full xl:overflow-hidden" />
          </div>
          <div className="min-h-[260px]">
            <QuickActionsPanel
              className="h-full xl:overflow-hidden"
              quests={todaysQuests}
              onActivateQuest={handleQuestActivate}
              onOpenJourney={openQuestBoard}
            />
          </div>
          <div className="min-h-[260px]">
            <JourneySummaryPanel
              className="h-full xl:overflow-hidden"
              xpToNext={xpToNext}
              nextFloorName={nextFloorName}
              streak={streak}
              questGoal={questGoal}
              completed={completed}
              quests={todaysQuests}
              onActivate={handleQuestActivate}
              onOpenJourney={openQuestBoard}
            />
          </div>
          <div className="min-h-[260px]">
            <HighlightsPanel
              className="h-full xl:overflow-hidden"
              highlights={highlights}
              onViewAll={() => router.push('/app/highlights')}
            />
          </div>
        </div>
      </div>
      <ExpenseQuickAdd open={showExpense} onClose={() => setShowExpense(false)} />
    </div>
  )
}

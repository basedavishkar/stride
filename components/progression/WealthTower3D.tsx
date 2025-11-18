"use client"

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FLOORS, floorIndexForXP, nextFloorForXP, type Floor } from '@/lib/progression/floors'
import { useProgression } from '@/lib/progression/manager'

const FLOOR_HEIGHT = 64
const DEPTH_STEP = 22
const SCALE_STEP = 0.012
const AUTO_ROTATE_INTERVAL = 18_000
const PARTICLE_COUNT = 24

const SKY_BANDS = [
  'linear-gradient(180deg, rgba(9,12,34,0.95) 0%, rgba(14,18,46,0.92) 35%, rgba(6,7,24,0.96) 100%)',
  'linear-gradient(200deg, rgba(16,22,58,0.85) 0%, rgba(8,11,32,0.92) 55%, rgba(4,6,18,0.96) 100%)',
]

const FLOOR_ACTIONS: Record<string, { label: string; description: string; href: string }[]> = {
  base: [
    { label: 'Set first savings goal', description: 'Go to Savings on the dashboard and set your first goal.', href: '/app/home' },
    { label: 'Open actions', description: 'View today’s recommended actions.', href: '/app/quests' },
  ],
  'first-100': [
    { label: 'Log a savings contribution', description: 'Add another deposit toward your current savings goal.', href: '/app/home#savings' },
    { label: 'View rewards', description: 'Review what you’ve unlocked so far.', href: '/app/home#cosmetics' },
  ],
  momentum: [
    { label: 'Review streak', description: 'Keep your streak going by completing today’s actions.', href: '/app/quests' },
    { label: 'Open advisor', description: 'Review projections to stay on track.', href: '/app/home#advisor' },
  ],
  savings: [
    { label: 'Refine savings target', description: 'Adjust your savings goal if your numbers changed.', href: '/app/home#savings' },
    { label: 'Review progress', description: 'Review your progress and any unlocked rewards.', href: '/app/home#cosmetics' },
  ],
  debt: [
    { label: 'Log a debt payment', description: 'Record a payment toward your tracked debt.', href: '/app/home#debt' },
    { label: 'Review expenses', description: 'Review spending to free up more for debt paydown.', href: '/app/home#expenses' },
  ],
  confidence: [
    { label: 'Update profile', description: 'Update your profile visuals and preferences.', href: '/app/home#cosmetics' },
    { label: 'Plan next actions', description: 'Plan upcoming actions to keep progress moving.', href: '/app/quests' },
  ],
  growth: [
    { label: 'Open map view', description: 'Open the progress map and review historical tiers.', href: '/app/home?view=map' },
    { label: 'Set net worth target', description: 'Set a net worth target as a longer-term KPI.', href: '/app/home' },
  ],
}

const DEFAULT_ACTIONS = [
  { label: 'Open actions board', description: 'Daily actions keep your plan up to date.', href: '/app/quests' },
  { label: 'Review key stats', description: 'Check cash, debt, and badges on the dashboard.', href: '/app/home' },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

type RotationTargets = {
  x: number
  y: number
}

type AmbientParticle = {
  id: number
  left: string
  top: string
  delay: number
  scale: number
}

export function WealthTower3D({ heightClass = 'h-[540px]' }: { heightClass?: string } = {}) {
  const { xp, level, coins, progressPercent } = useProgression()
  const currentIndex = useMemo(() => floorIndexForXP(xp), [xp])
  const currentFloor = FLOORS[currentIndex]
  const nextFloor = nextFloorForXP(xp)
  const sceneRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const autoRotateRef = useRef<number | null>(null)
  const lastInteractionRef = useRef<number>(Date.now())
  const targetRotation = useRef<RotationTargets>({ x: -16, y: 22 })
  const currentRotation = useRef<RotationTargets>({ x: -16, y: 22 })
  const [rotation, setRotation] = useState<RotationTargets>({ x: -16, y: 22 })
  const [hoveredFloor, setHoveredFloor] = useState<Floor | null>(null)
  const [unlockFlash, setUnlockFlash] = useState<string | null>(null)
  const [skyBandIndex, setSkyBandIndex] = useState(0)
  const [xpPulse, setXpPulse] = useState(false)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)

  const particles = useMemo<AmbientParticle[]>(() => {
    const seeded = new Array(PARTICLE_COUNT).fill(null).map((_, idx) => ({
      id: idx,
      left: `${(idx * 37) % 100}%`,
      top: `${(idx * 53) % 100}%`,
      delay: (idx * 1.7) % 7,
      scale: 0.55 + ((idx * 23) % 30) / 40,
    }))
    return seeded
  }, [])

  useEffect(() => {
    const timers = new Set<number>()
    const onUnlock = (event: Event) => {
      const unlocked = (event as CustomEvent<Floor>).detail
      setUnlockFlash(unlocked.id)
      const timeout = window.setTimeout(() => {
        setUnlockFlash(null)
        timers.delete(timeout)
      }, 2400)
      timers.add(timeout)
    }
    window.addEventListener('tower:unlock', onUnlock)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('tower:unlock', onUnlock)
      window.removeEventListener('keydown', onKeyDown)
      timers.forEach((timeout) => window.clearTimeout(timeout))
      timers.clear()
    }
  }, [])

  useEffect(() => {
    const animate = () => {
      const spring = 0.08
      currentRotation.current.x += (targetRotation.current.x - currentRotation.current.x) * spring
      currentRotation.current.y += (targetRotation.current.y - currentRotation.current.y) * spring
      setRotation({ ...currentRotation.current })
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    const rotate = () => {
      const elapsed = Date.now() - lastInteractionRef.current
      if (elapsed < AUTO_ROTATE_INTERVAL) return
      const oscillation = Math.sin(Date.now() / 5200)
      targetRotation.current = {
        x: -13 + Math.sin(Date.now() / 6200) * 3,
        y: 16 + oscillation * 6,
      }
    }
    autoRotateRef.current = window.setInterval(rotate, 2200)
    return () => {
      if (autoRotateRef.current) clearInterval(autoRotateRef.current)
    }
  }, [])

  useEffect(() => {
    const skyInterval = window.setInterval(() => {
      setSkyBandIndex((index) => (index + 1) % SKY_BANDS.length)
    }, 12000)
    return () => window.clearInterval(skyInterval)
  }, [])

  useEffect(() => {
    const timers = new Set<number>()
    const handler = () => {
      setXpPulse(true)
      const timeout = window.setTimeout(() => {
        setXpPulse(false)
        timers.delete(timeout)
      }, 600)
      timers.add(timeout)
    }
    window.addEventListener('xp:gain', handler)
    return () => {
      window.removeEventListener('xp:gain', handler)
      timers.forEach((timeout) => window.clearTimeout(timeout))
      timers.clear()
    }
  }, [])

  const pointerUpdate = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const relX = clientX - rect.left
    const relY = clientY - rect.top
    const ratioX = clamp((relX / rect.width) * 2 - 1, -1, 1)
    const ratioY = clamp((relY / rect.height) * 2 - 1, -1, 1)
    targetRotation.current = {
      x: clamp(-12 + ratioY * 14, -28, -4),
      y: clamp(20 + ratioX * 24, 2, 42),
    }
    lastInteractionRef.current = Date.now()
  }, [])

  const resetRotation = useCallback(() => {
    targetRotation.current = { x: -16, y: 22 }
    lastInteractionRef.current = Date.now()
  }, [])

  const infoFloor = hoveredFloor ?? currentFloor
  const infoLabel = hoveredFloor ? 'Inspecting' : 'Current floor'
  const infoAccent = hoveredFloor ? 'text-[#7afcc0]' : 'text-gold'
  const xpToNext = nextFloor ? Math.max(0, nextFloor.xpRequired - xp) : 0
  const skyGradient = SKY_BANDS[skyBandIndex]
  const actionItems = FLOOR_ACTIONS[infoFloor.id] ?? DEFAULT_ACTIONS
  const floorsLit = currentIndex + 1
  const totalFloors = FLOORS.length

  const focusCurrentFloor = useCallback(() => {
    setFocusIndex(currentIndex)
    setHoveredFloor(currentFloor)
    resetRotation()
  }, [currentFloor, currentIndex, resetRotation])

  const onKeyDown = useCallback((event: KeyboardEvent) => {
    if (!document.activeElement || !containerRef.current?.contains(document.activeElement)) return
    if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      const direction = event.key === 'ArrowUp' ? -1 : 1
      setFocusIndex((prev) => {
        const base = prev ?? currentIndex
        const next = Math.min(Math.max(base + direction, 0), FLOORS.length - 1)
        setHoveredFloor(FLOORS[next])
        return next
      })
    }
  }, [containerRef, currentIndex])

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1.05fr),minmax(0,0.95fr)]">
      <div className="space-y-6">
        <div className="rounded-[32px] border border-white/10 bg-white/[0.05] px-5 py-5 sm:px-6 backdrop-blur-3xl shadow-[0_28px_80px_rgba(6,6,24,0.45)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] uppercase tracking-[0.34em] text-white/55">Tower telemetry</span>
              <h2 className="text-xl font-semibold text-white/90">Know where you stand before you climb</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ControlButton label="Reset camera" onClick={resetRotation} />
              <ControlButton label="Focus current" onClick={focusCurrentFloor} />
              <Link href="/app/home#quests" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#7afcc0] transition hover:border-[#7afcc0]/50 hover:text-white">Open quests</Link>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatChip label="Tier" value={`Tier ${level}`} accent="#f6c65b" />
            <StatChip label="Points progress" value={`${Math.round(progressPercent)}%`} accent="#7afcc0" />
            <StatChip label="Floors lit" value={`${floorsLit}/${totalFloors}`} accent="#f1d37a" />
            <StatChip label="Credits" value={coins.toLocaleString()} accent="#d6e4ff" />
          </div>
          <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr),auto]">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-xs text-white/70">
              <span className="rounded-full bg-[#f6c65b]/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#f6c65b]">Next glow</span>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-white">{nextFloor?.name ?? 'Tower apex unlocked'}</span>
                <span>{xpToNext > 0 ? `${xpToNext} XP to light the next floor` : 'All floors blazing'}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('tower:reset-focus'))}
              className="rounded-full border border-white/15 bg-white/8 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.34em] text-white/60 transition hover:border-[#f6c65b]/50 hover:text-[#f6c65b]"
            >
              Quick tips
            </button>
          </div>
        </div>
        <div
          ref={containerRef}
          className={`relative overflow-visible rounded-[40px] border border-white/10 bg-white/[0.04] shadow-[0_50px_140px_rgba(5,6,24,0.55)] backdrop-blur-3xl transition duration-500 ${heightClass} ${xpPulse ? 'ring-2 ring-[#f6c65b]/60' : ''}`}
          tabIndex={0}
          role="group"
          aria-label="Interactive 3D wealth tower"
          onPointerMove={(event) => pointerUpdate(event.clientX, event.clientY)}
          onPointerLeave={resetRotation}
          onTouchMove={(event) => {
            const touch = event.touches[0]
            pointerUpdate(touch.clientX, touch.clientY)
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setFocusIndex(null)
              setHoveredFloor(null)
              resetRotation()
            }
          }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-90" style={{ background: skyGradient }} />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%-32%,rgba(246,198,91,0.25),transparent_70%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(185deg,rgba(24,26,70,0.82),rgba(9,12,34,0.92))] opacity-60" />
          <AmbientParticles particles={particles} />
          <div className="pointer-events-none absolute inset-x-12 bottom-10 h-28 rounded-full bg-[radial-gradient(circle,rgba(8,11,34,0.7),transparent_72%)] blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />

          <div className="absolute inset-0" style={{ perspective: '1600px' }}>
            <div
              ref={sceneRef}
              className="absolute inset-0 flex items-end justify-center [transform-style:preserve-3d]"
              style={{ transform: `translateY(36px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}
            >
              <GlowRings />
              <BasePlatform />
              <TowerFloors
                currentIndex={currentIndex}
                setHoveredFloor={setHoveredFloor}
                unlockFlash={unlockFlash}
                focusIndex={focusIndex}
              />
              <TowerBeacon currentIndex={currentIndex} />
            </div>
          </div>
        </div>

        <div className="rounded-[30px] border border-white/10 bg-white/[0.05] px-5 py-5 text-xs uppercase tracking-[0.32em] text-white/60 backdrop-blur-2xl sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span>Interact</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-1 text-[10px] font-semibold tracking-[0.4em] text-white/70">
              Drag to orbit
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-1 text-[10px] font-semibold tracking-[0.4em] text-white/70">
              Hover floors for details
            </span>
          </div>
        </div>
      </div>

      <aside className="space-y-6">
        <div className="overflow-hidden rounded-[32px] border border-white/12 bg-white/[0.06] p-5 shadow-[0_34px_92px_rgba(6,7,24,0.55)] backdrop-blur-2xl sm:p-6">
          <div className="text-[11px] uppercase tracking-[0.38em] text-white/55">Tower telemetry</div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <TelemetryStat label="Tier" value={`Tier ${level}`} accent="#f6c65b" />
            <TelemetryStat label="Credits" value={`${coins.toLocaleString()}`} accent="#7afcc0" />
            <TelemetryStat label="Points" value={xp.toLocaleString()} accent="#f6c65b" />
            <TelemetryStat label="Floors lit" value={`${currentIndex + 1}/${FLOORS.length}`} accent="#9ea5ff" />
          </div>
          {nextFloor && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
              <span className="text-xs uppercase tracking-[0.32em] text-white/55">Next milestone</span>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span>{nextFloor.name}</span>
                <span className="text-gold font-semibold">{xpToNext} pts</span>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-[32px] border border-white/12 bg-white/[0.06] p-5 shadow-[0_34px_92px_rgba(6,7,24,0.55)] backdrop-blur-2xl sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className={`text-[11px] uppercase tracking-[0.38em] ${infoAccent}`}>{infoLabel}</div>
              <h2 className="mt-2 text-2xl font-semibold text-white">{infoFloor.name}</h2>
            </div>
            <div className="rounded-full border border-white/15 bg-white/8 px-4 py-1 text-[11px] uppercase tracking-[0.34em] text-white/60">
              {infoFloor.xpRequired} pts
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/70">{infoFloor.description}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <LoreCard title="Action impact" copy="Each completed action contributes to your overall progress." />
            <LoreCard title="Dashboard sync" copy="Unlocks and changes flow through to your dashboard in real time." />
          </div>
          <div className="mt-6 space-y-3">
            <div className="text-[10px] uppercase tracking-[0.34em] text-white/55">Next moves</div>
            <div className="space-y-3">
              {actionItems.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition hover:border-[#7afcc0]/50 hover:bg-white/10"
                >
                  <span className="mt-1 inline-flex size-6 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[0.6rem] font-semibold uppercase tracking-[0.32em] text-[#7afcc0]">
                    →
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{action.label}</div>
                    <p className="text-xs text-white/60">{action.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}

type TowerFloorsProps = {
  currentIndex: number
  setHoveredFloor: (floor: Floor | null) => void
  unlockFlash: string | null
  focusIndex: number | null
}

function TowerFloors({ currentIndex, setHoveredFloor, unlockFlash, focusIndex }: TowerFloorsProps) {
  return (
    <div className="relative flex w-[380px] flex-col items-center [transform-style:preserve-3d]" role="list">
      {FLOORS.map((floor, index) => {
        const translateY = -index * FLOOR_HEIGHT
        const translateZ = -index * DEPTH_STEP
        const scale = 1 - index * SCALE_STEP
        const isCurrent = index === currentIndex
        const isUnlocked = index <= currentIndex
        const flashing = unlockFlash === floor.id
        const isKeyboardFocus = focusIndex === index

        return (
          <div
            key={floor.id}
            className="pointer-events-auto"
            onMouseEnter={() => setHoveredFloor(floor)}
            onMouseLeave={() => setHoveredFloor(null)}
            role="listitem"
          >
            <div
              className={`relative h-28 w-[320px] rounded-[28px] border border-white/12 bg-gradient-to-br from-[rgba(33,37,80,0.92)] via-[rgba(17,20,52,0.92)] to-[rgba(9,12,36,0.92)] px-5 py-4 shadow-[0_22px_60px_rgba(7,8,28,0.48)] backdrop-blur-2xl transition-all duration-500 ${
                isCurrent ? 'ring-2 ring-[rgba(246,198,91,0.55)]' : ''
              } ${isUnlocked ? 'text-white' : 'text-white/50'} ${flashing ? 'animate-pulse-glow' : ''} ${isKeyboardFocus ? 'outline outline-2 outline-offset-4 outline-[#7afcc0]/70' : ''}`}
              style={{
                transform: `translateY(${translateY}px) translateZ(${translateZ}px) scale(${Math.max(scale, 0.55)})`,
                transformStyle: 'preserve-3d',
              }}
              tabIndex={0}
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`${floor.name}. ${floor.description}`}
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(246,198,91,0.18),transparent_65%)]" />
              {isUnlocked && (
                <div className="pointer-events-none absolute inset-0">
                  <div className="tower-sparkle absolute right-8 top-2 h-2 w-2 rounded-full" />
                  <div className="tower-sparkle absolute left-6 bottom-3 h-3 w-3 rounded-full" style={{ animationDelay: '0.4s' }} />
                </div>
              )}
              <div className="relative flex h-full items-start gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sm font-semibold uppercase tracking-[0.32em] ${
                  isUnlocked ? 'text-gold' : 'text-white/40'
                }`}>{index + 1}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className={isCurrent ? 'text-gold' : isUnlocked ? 'text-white/90' : 'text-white/50'}>{floor.name}</span>
                    <span className="text-[11px] uppercase tracking-[0.34em] text-white/45">{floor.xpRequired} XP</span>
                  </div>
                  <p className={`mt-1 text-xs leading-relaxed ${isUnlocked ? 'text-white/70' : 'text-white/40'}`}>{floor.description}</p>
                  <div className="mt-3 h-1.5 rounded-full bg-white/8">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-[#f6c65b] via-[#ffe9ba] to-[#7afcc0] transition-all duration-500 ${
                        isUnlocked ? 'w-full' : 'w-[28%] opacity-40'
                      } ${isCurrent ? 'shadow-[0_0_24px_rgba(246,198,91,0.6)]' : ''}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function BasePlatform() {
  return (
    <div className="absolute inset-x-0 bottom-[-110px] flex items-center justify-center [transform:translateZ(-320px)]">
      <div className="relative h-40 w-[480px]">
        <div className="absolute inset-x-0 bottom-4 h-20 rounded-full bg-[radial-gradient(circle,rgba(8,11,34,0.8),transparent_70%)] blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-24 rounded-[48px] border border-white/10 bg-[linear-gradient(200deg,rgba(26,33,88,0.92),rgba(12,18,48,0.94))] shadow-[0_50px_120px_rgba(6,7,24,0.65)]" />
        <div className="absolute inset-x-12 bottom-6 h-1.5 rounded-full bg-gradient-to-r from-[#f6c65b] via-[#ffe6a3] to-[#7afcc0] opacity-80" />
        <div className="absolute inset-x-24 bottom-10 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      </div>
    </div>
  )
}

function GlowRings() {
  return (
    <div className="absolute inset-x-0 bottom-[-120px] flex items-center justify-center [transform:translateZ(-280px)]">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="absolute h-[360px] w-[360px] rounded-full border border-white/12"
          style={{
            transform: `scale(${1 + idx * 0.18})`,
            boxShadow: '0 0 42px rgba(246,198,91,0.28)',
            opacity: 0.35 - idx * 0.08,
          }}
        />
      ))}
    </div>
  )
}

function TowerBeacon({ currentIndex }: { currentIndex: number }) {
  return (
    <div
      className="pointer-events-none absolute bottom-[420px] flex flex-col items-center [transform:translateZ(-110px)]"
      style={{ transform: `translateZ(${-currentIndex * DEPTH_STEP - 110}px)` }}
    >
      <div className="h-32 w-2 rounded-full bg-gradient-to-b from-[#f6c65b] via-transparent to-transparent opacity-80" />
      <div className="relative mb-6 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10">
        <div className="absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(246,198,91,0.65),transparent_70%)] animate-pulse" />
      </div>
    </div>
  )
}

type TelemetryStatProps = {
  label: string
  value: string
  accent: string
}

type StatChipProps = {
  label: string
  value: string
  accent: string
}

function StatChip({ label, value, accent }: StatChipProps) {
  return (
    <div className="flex min-w-[140px] flex-col gap-2 rounded-2xl border border-white/12 bg-white/6 px-4 py-3 text-left shadow-[0_12px_38px_rgba(6,7,24,0.32)]">
      <span className="text-[10px] uppercase tracking-[0.36em] text-white/55">{label}</span>
      <span className="text-lg font-semibold" style={{ color: accent }}>
        {value}
      </span>
    </div>
  )
}

function TelemetryStat({ label, value, accent }: TelemetryStatProps) {
  return (
    <div className="rounded-2xl border border-white/12 bg-white/6 px-4 py-3">
      <div className="text-[10px] uppercase tracking-[0.38em] text-white/55">{label}</div>
      <div className="mt-2 text-xl font-semibold" style={{ color: accent }}>{value}</div>
    </div>
  )
}

type LoreCardProps = {
  title: string
  copy: string
}

function LoreCard({ title, copy }: LoreCardProps) {
  return (
    <div className="rounded-2xl border border-white/12 bg-white/6 p-4 text-left">
      <div className="text-xs font-semibold uppercase tracking-[0.32em] text-white/60">{title}</div>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{copy}</p>
    </div>
  )
}

function AmbientParticles({ particles }: { particles: AmbientParticle[] }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="absolute h-1.5 w-1.5 rounded-full bg-gradient-to-br from-[#f6c65b] to-[#7afcc0] opacity-70 shadow-[0_0_18px_rgba(246,198,91,0.6)] animate-[floaty_6s_linear_infinite]"
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: `${particle.delay}s`,
            transform: `scale(${particle.scale})`,
          }}
        />
      ))}
    </div>
  )
}

type ControlButtonProps = {
  label: string
  onClick?: () => void
}

function ControlButton({ label, onClick }: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.34em] text-white/60 transition hover:border-[#f6c65b]/50 hover:text-[#f6c65b]"
    >
      {label}
    </button>
  )
}

export default WealthTower3D

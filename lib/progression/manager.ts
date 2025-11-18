"use client"

import { useEffect, useState } from 'react'
import { getMockUserId } from '@/lib/mock/session'
import { getProfile, upsertProfile } from '@/lib/mock/store'
import { crossedNewFloor } from './floors'

const LEVEL_XP = 100

type ProgressState = { xp: number; level: number; coins: number }

type AddXPResult = ProgressState & { levelUp: boolean; levelsGained: number }

type LevelUpHandler = (newLevel: number, levelsGained: number) => void

function computeLevel(xp: number) {
  return Math.floor(xp / LEVEL_XP) + 1
}

function computeProgressPercent(xp: number) {
  const pct = ((xp % LEVEL_XP) / LEVEL_XP) * 100
  return Math.max(0, Math.min(100, pct))
}

function getUserId(): string | null {
  return getMockUserId()
}

function getState(): ProgressState {
  const uid = getUserId()
  if (!uid) return { xp: 0, level: 1, coins: 0 }
  const p = getProfile(uid)
  const xp = p?.xp ?? 0
  const coins = p?.coins ?? 0
  const level = computeLevel(xp)
  return { xp, level, coins }
}

export function getProgressState(): ProgressState {
  return getState()
}

export function getXP() {
  return getState().xp
}

export function getLevel() {
  return getState().level
}

export function getCoins() {
  return getState().coins
}

export async function spendCoins(amount: number): Promise<{ success: boolean; remaining: number }> {
  const delta = Math.max(0, Math.floor(amount || 0))
  const uid = getUserId()
  if (!uid || delta <= 0) {
    const current = getState().coins
    return { success: false, remaining: current }
  }

  const profile = getProfile(uid)
  const currentCoins = profile?.coins ?? 0
  if (currentCoins < delta) {
    return { success: false, remaining: currentCoins }
  }

  const nextCoins = currentCoins - delta
  upsertProfile(uid, { coins: nextCoins })
  const nextState = getState()
  dispatchUpdate(nextState)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('coins:spend', { detail: { amount: delta, total: nextState.coins } }))
  }
  return { success: true, remaining: nextState.coins }
}

export function getProgressToNextLevel(): number {
  const { xp } = getState()
  return computeProgressPercent(xp)
}

function dispatchUpdate(state: ProgressState) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('progression:update', { detail: state }))
  }
}

function dispatchLevelUp(level: number, levelsGained: number) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('progression:levelup', { detail: { level, levelsGained } }))
  }
}

export async function addXP(amount: number, onLevelUp?: LevelUpHandler): Promise<AddXPResult> {
  const delta = Math.max(0, Math.floor(amount || 0))
  const uid = getUserId()
  if (!uid || delta <= 0) {
    const s = getState()
    return { ...s, levelUp: false, levelsGained: 0 }
  }

  const before = getProfile(uid)
  const prevXP = before?.xp ?? 0
  const prevCoins = before?.coins ?? 0
  const prevLevel = computeLevel(prevXP)

  const nextXP = prevXP + delta
  const coinDelta = Math.floor(delta / 10)
  const nextCoins = prevCoins + coinDelta
  const nextLevel = computeLevel(nextXP)
  const levelsGained = Math.max(0, nextLevel - prevLevel)
  const levelUp = levelsGained > 0

  const unlocked = crossedNewFloor(prevXP, nextXP)

  upsertProfile(uid, { xp: nextXP, coins: nextCoins })
  const state = { xp: nextXP, coins: nextCoins, level: nextLevel }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('xp:gain', { detail: { amount: delta, total: nextXP } }))
    if (coinDelta > 0) window.dispatchEvent(new CustomEvent('coins:increase', { detail: { amount: coinDelta, total: nextCoins } }))
  }

  if (levelUp) {
    onLevelUp?.(nextLevel, levelsGained)
    dispatchLevelUp(nextLevel, levelsGained)
  }
  if (unlocked && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tower:unlock', { detail: unlocked }))
  }
  dispatchUpdate(state)

  return { ...state, levelUp, levelsGained }
}

export function subscribeProgress(handler: (s: ProgressState) => void) {
  function onUpdate(e: Event) {
    const detail = (e as CustomEvent).detail as ProgressState
    handler(detail)
  }
  window.addEventListener('progression:update', onUpdate)
  return () => window.removeEventListener('progression:update', onUpdate)
}

export function subscribeLevelUp(handler: LevelUpHandler) {
  function onLevel(e: Event) {
    const d = (e as CustomEvent).detail as { level: number; levelsGained: number }
    handler(d.level, d.levelsGained)
  }
  window.addEventListener('progression:levelup', onLevel)
  return () => window.removeEventListener('progression:levelup', onLevel)
}

export function useProgression() {
  const [state, setState] = useState<ProgressState>({ xp: 0, level: 1, coins: 0 })
  const [progressPercent, setProgressPercent] = useState(0)
  useEffect(() => {
    const refresh = () => {
      const next = getState()
      setState(next)
      setProgressPercent(computeProgressPercent(next.xp))
    }
    refresh()
    const unsub = subscribeProgress((s) => {
      setState(s)
      setProgressPercent(computeProgressPercent(s.xp))
    })
    return () => unsub()
  }, [])
  return {
    xp: state.xp,
    level: state.level,
    coins: state.coins,
    progressPercent,
  }
}

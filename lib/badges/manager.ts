"use client"

import { BADGE_REGISTRY, BadgeId, getAllBadges, type Badge } from './registry'
import { getMockUserId } from '@/lib/mock/session'
import { getGoal, getDebt, getProfile, getNetWorth, getUnlockedBadges, unlockBadgeId } from '@/lib/mock/store'

function levelFromXP(xp: number) {
  const LEVEL_XP = 100
  return Math.floor((xp || 0) / LEVEL_XP) + 1
}

function uniq<T>(arr: T[]): T[] { return Array.from(new Set(arr)) }

export function alreadyUnlocked(id: BadgeId): boolean {
  const uid = getMockUserId()
  if (!uid) return false
  return (getUnlockedBadges(uid) ?? []).includes(id)
}

export function unlockBadge(id: BadgeId) {
  const uid = getMockUserId()
  if (!uid) return
  if (alreadyUnlocked(id)) return
  unlockBadgeId(uid, id)
}

export function getUnlockedBadgesDetailed(): Badge[] {
  const uid = getMockUserId()
  if (!uid) return []
  const ids = (getUnlockedBadges(uid) as BadgeId[]) || []
  return ids.map((id) => BADGE_REGISTRY[id]).filter(Boolean) as Badge[]
}

function checkLevel() {
  const uid = getMockUserId(); if (!uid) return
  const xp = (getProfile(uid)?.xp ?? 0)
  const level = levelFromXP(xp)
  if (level >= 5) unlockBadge('lvl5')
}

function checkSavings() {
  const uid = getMockUserId(); if (!uid) return
  const g = getGoal(uid)
  if (g && (g.current_amount ?? 0) >= 100) unlockBadge('save100')
}

function checkStreak() {
  const uid = getMockUserId(); if (!uid) return
  const s = getProfile(uid)?.streak ?? 0
  if (s >= 7) unlockBadge('streak7')
}

function checkDebt() {
  const uid = getMockUserId(); if (!uid) return
  // Any debt payment triggers debt:update; treat first occurrence as unlock
  unlockBadge('first-debt')
}

function checkNoSpend(quest?: { id: string; action?: string }) {
  if (quest?.action === 'no-spend') unlockBadge('no-spend-hero')
  if (quest?.id?.includes('no-spend')) unlockBadge('no-spend-hero')
}

function checkNetWorth() {
  const uid = getMockUserId(); if (!uid) return
  const nw = getNetWorth(uid)
  if (nw >= 0) unlockBadge('networth-positive')
}

let inited = false
export function initBadges() {
  if (typeof window === 'undefined' || inited) return
  inited = true
  // Initial sweep
  try { checkLevel(); checkSavings(); checkStreak(); checkNetWorth() } catch {}

  window.addEventListener('xp:gain', () => checkLevel())
  window.addEventListener('streak:update', () => checkStreak())
  window.addEventListener('streak:increment', () => checkStreak())
  window.addEventListener('savings:update', () => checkSavings())
  window.addEventListener('debt:update', () => checkDebt())
  window.addEventListener('networth:update', () => checkNetWorth())
  window.addEventListener('quest:complete', (e) => checkNoSpend((e as CustomEvent).detail))
}

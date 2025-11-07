"use client"

import { getMockUserId } from '@/lib/mock/session'
import { getGoal, getDebt, getCashBalance, setCashBalance, setNetWorth, getNetWorth, recordNetWorthSnapshot, getNetWorthHistory } from '@/lib/mock/store'

function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function calcNetWorth(): number {
  const uid = getMockUserId()
  if (!uid) return 0
  const goal = getGoal(uid)
  const debt = getDebt(uid)
  const cash = getCashBalance(uid)
  const savings = goal?.current_amount ?? 0
  const remainingDebt = debt?.remaining ?? 0
  return Math.round((savings + cash - remainingDebt) * 100) / 100
}

export function getCurrentNetWorth(): number {
  const uid = getMockUserId()
  if (!uid) return 0
  return getNetWorth(uid)
}

export function getHistory(limit = 14): { date: string; value: number }[] {
  const uid = getMockUserId()
  if (!uid) return []
  return getNetWorthHistory(uid).slice(0, limit).slice().reverse() // chronological ascending for chart
}

function dispatchMomentum(delta: number) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('networth:momentum', { detail: { delta } }))
}

export function recalcAndRecord(reason?: string) {
  const uid = getMockUserId()
  if (!uid) return
  const prev = getNetWorth(uid) || 0
  const next = calcNetWorth()
  if (next === prev) return
  setNetWorth(uid, next)
  // Momentum triggers
  const delta = next - prev
  if (Math.abs(delta) >= 50) dispatchMomentum(delta)
  // Positive cross celebration (one-time per device)
  try {
    if (prev < 0 && next >= 0) {
      const key = `stride_nw_pos_celebrated_${uid}`
      const done = localStorage.getItem(key)
      if (!done) {
        window.dispatchEvent(new CustomEvent('networth:positive'))
        localStorage.setItem(key, '1')
      }
    }
  } catch {}
  // Snapshot for today
  recordNetWorthSnapshot(uid, todayStr(), next)
}

export function setCashAndRecalc(amount: number) {
  const uid = getMockUserId()
  if (!uid) return
  setCashBalance(uid, amount)
  recalcAndRecord('cash')
}

let inited = false
export function initNetWorthWatchers() {
  if (typeof window === 'undefined' || inited) return
  inited = true
  const onSavings = () => recalcAndRecord('savings')
  const onDebt = () => recalcAndRecord('debt')
  const onCash = () => recalcAndRecord('cash')
  const onQuest = () => recalcAndRecord('quest')
  window.addEventListener('savings:update', onSavings)
  window.addEventListener('debt:update', onDebt)
  window.addEventListener('cash:update', onCash)
  window.addEventListener('quest:complete', onQuest)
  window.addEventListener('quest:bonus', onQuest)
}

// React hook helpers
import { useEffect, useState } from 'react'
export function useNetWorth() {
  const [value, setValue] = useState<number>(0)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    initNetWorthWatchers()
    // initial read on client
    setValue(getCurrentNetWorth() || calcNetWorth())
    setReady(true)
    const onU = (e: Event) => setValue((e as CustomEvent).detail ?? getCurrentNetWorth())
    window.addEventListener('networth:update', onU)
    return () => window.removeEventListener('networth:update', onU)
  }, [])
  return { value, ready }
}

export function useNetWorthHistory(limit = 14) {
  const [hist, setHist] = useState<{ date: string; value: number }[]>([])
  useEffect(() => {
    setHist(getHistory(limit))
    const onH = () => setHist(getHistory(limit))
    window.addEventListener('networth:history', onH)
    window.addEventListener('networth:update', onH)
    return () => {
      window.removeEventListener('networth:history', onH)
      window.removeEventListener('networth:update', onH)
    }
  }, [limit])
  return hist
}

"use client"

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getMockUserId } from '@/lib/mock/session'
import { getRecentExpenses, getAllExpenses } from '@/lib/mock/store'
import { completeQuest } from '@/lib/quests/engine'

function isSameLocalDate(iso: string, ymd: string) {
  const d = new Date(iso)
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}` === ymd
}

function yesterdayStr() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function RecentExpenses() {
  const uid = getMockUserId()
  const [version, setVersion] = useState(0)
  const items = useMemo(() => (uid ? getRecentExpenses(uid, 6) : []), [uid, version])

  useEffect(() => {
    const onU = () => setVersion((v) => v + 1)
    window.addEventListener('expenses:update', onU)
    return () => window.removeEventListener('expenses:update', onU)
  }, [])

  useEffect(() => {
    if (!uid) return
    const all = getAllExpenses(uid)
    const y = yesterdayStr()
    if (all.some((e) => isSameLocalDate(e.created_at, y))) {
      completeQuest('review-spend')
    }
  }, [uid, version])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Expenses</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 && (
          <div className="text-sm text-muted">No expenses yet.</div>
        )}
        {items.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded-lg border border-border/60 bg-white/5 px-3 py-2">
            <div>
              <div className="font-medium">${e.amount.toFixed(2)} · {e.category}</div>
              {e.note && <div className="text-xs text-muted">{e.note}</div>}
            </div>
            <div className="text-xs text-muted">{new Date(e.created_at).toLocaleDateString()}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

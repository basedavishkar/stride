"use client"

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DailyQuest, completeQuest } from '@/lib/quests/engine'
import { pop } from '@/lib/animations'

function Emoji({ action }: { action: DailyQuest['action'] }) {
  const map: Record<DailyQuest['action'], string> = {
    expense: '🛒',
    savings: '💰',
    debt: '📉',
    review: '🧾',
    income: '💵',
    'no-spend': '🚫🛍️',
  }
  return <span className="text-lg">{map[action]}</span>
}

export function QuestCard({ quest }: { quest: DailyQuest }) {
  const [status, setStatus] = useState(quest.status)
  const [flying, setFlying] = useState(false)
  const [flipping, setFlipping] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => { setStatus(quest.status) }, [quest.status])

  async function onComplete() {
    if (status === 'completed') return
    setFlying(true)
    setTimeout(() => setFlying(false), 900)
    const res = completeQuest(quest.id)
    if (res.ok) {
      setStatus('completed')
      setFlipping(true)
      setTimeout(() => setFlipping(false), 700)
      if (rootRef.current) pop(rootRef.current)
    }
  }

  const completed = status === 'completed'

  return (
    <Card ref={rootRef} className={`relative transition-all will-change-transform ${completed ? 'border-brand-green/50 bg-brand-green/5' : ''} ${flipping ? 'animate-flip' : ''}`}>
      <CardContent className="flex items-center gap-4 py-4">
        <div className={`grid h-10 w-10 place-items-center rounded-lg border ${completed ? 'border-brand-green bg-brand-green/10' : 'border-border bg-white'}`}>
          <Emoji action={quest.action} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div className="font-medium">{quest.title}</div>
            <div className="text-xs">+{quest.xp} XP</div>
          </div>
          <div className="text-sm text-muted">{quest.description}</div>
        </div>
        {completed ? (
          <div className="rounded-lg border border-brand-green/40 bg-brand-green/10 px-3 py-1 text-sm">Completed ✅</div>
        ) : (
          <Button onClick={onComplete}>Complete</Button>
        )}
        {flying && (
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-3 translate-y-0 animate-fly text-sm font-semibold text-brand-gold">
            +{quest.xp} XP ✨
          </div>
        )}
      </CardContent>
    </Card>
  )
}

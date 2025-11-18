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

type QuestCardProps = {
  quest: DailyQuest
  onOpenDetails?: (quest: DailyQuest) => void
}

export function QuestCard({ quest, onOpenDetails }: QuestCardProps) {
  const [status, setStatus] = useState(quest.status)
  const [flipping, setFlipping] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => { setStatus(quest.status) }, [quest.status])

  async function onComplete() {
    if (status === 'completed') return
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
    <Card
      ref={rootRef}
      className={`relative overflow-hidden rounded-[32px] border-transparent ring-1 ring-white/10 bg-white/8 shadow-[0_22px_70px_rgba(6,6,24,0.4)] backdrop-blur-2xl transition-transform duration-300 will-change-transform hover:-translate-y-0.5 hover:scale-[1.01] ${
        completed ? 'ring-[#f6c65b]/45' : ''
      } ${flipping ? 'animate-flip' : ''}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_-20%,rgba(246,198,91,0.18),transparent_70%)]" />
      <CardContent className="relative z-10 flex items-center gap-5 py-5">
        <div
          className={`grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-[radial-gradient(circle_at_30%_20%,rgba(255,239,196,0.18),transparent_68%)] text-xl shadow-[0_12px_30px_rgba(6,6,28,0.35)] ${
            completed ? 'ring-1 ring-[#f6c65b]/40' : ''
          }`}
        >
          <Emoji action={quest.action} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="font-medium tracking-tight">{quest.title}</div>
            <div className="text-xs font-semibold text-[#f6c65b]">+{quest.xp} pts</div>
          </div>
          <div className="text-sm text-white/65">{quest.description}</div>
        </div>
        {completed ? (
          <div className="rounded-full border border-[#f6c65b]/40 bg-[#f6c65b]/10 px-3 py-1 text-xs font-semibold text-[#f6c65b] animate-glow">
            Completed
          </div>
        ) : (
          <Button
            variant="secondary"
            onClick={() => (onOpenDetails ? onOpenDetails(quest) : onComplete())}
            className="hover:animate-quest-pulse"
          >
            {quest.action === 'savings'
              ? 'Add savings'
              : quest.action === 'expense'
                ? 'Log expense'
                : quest.action === 'debt'
                  ? 'Pay debt'
                  : 'Open action'}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

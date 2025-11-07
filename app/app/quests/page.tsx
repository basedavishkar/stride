"use client"

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { QuestCard } from '@/components/quests/QuestCard'
import { DailyQuest, generateDailyQuests, getTodayQuests, useQuests } from '@/lib/quests/engine'
import { confettiBurst } from '@/lib/animations'

export default function QuestsPage() {
  const [bonus, setBonus] = useState(false)
  const quests = useQuests()
  const completed = useMemo(() => quests.filter((q) => q.status === 'completed').length, [quests])

  useEffect(() => {
    // Ensure today's quests exist
    generateDailyQuests()
    // Listen for daily completion bonus
    const onBonus = async () => {
      setBonus(true)
      await confettiBurst({ y: 0.25 })
      setTimeout(() => setBonus(false), 2000)
    }
    window.addEventListener('quest:bonus', onBonus)
    return () => window.removeEventListener('quest:bonus', onBonus)
  }, [])

  const today: DailyQuest[] = quests.length ? quests : getTodayQuests()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Daily Quests</CardTitle>
            <div className="text-sm text-muted">{completed}/3 completed</div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {today.map((q) => (
            <QuestCard key={q.id} quest={q} />
          ))}
          <div className={`transition-all text-sm ${bonus ? 'opacity-100' : 'opacity-0'}`}>
            Daily Completion Bonus unlocked! +20 XP 🎉
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export type Floor = {
  id: string
  name: string
  description: string
  xpRequired: number
}

export const FLOORS: Floor[] = [
  { id: 'base', name: 'Base Floor', description: 'Every journey starts here.', xpRequired: 0 },
  { id: 'first-100', name: 'Your First 100 XP', description: 'You are gaining momentum!', xpRequired: 100 },
  { id: 'momentum', name: 'Momentum Floor', description: 'Consistency compounds results.', xpRequired: 200 },
  { id: 'savings', name: 'Savings Milestone Floor', description: 'Your safety net is taking shape.', xpRequired: 300 },
  { id: 'debt', name: 'Debt Progress Floor', description: 'Chipping away builds confidence.', xpRequired: 400 },
  { id: 'confidence', name: 'The Confidence Floor', description: 'You are proving it to yourself.', xpRequired: 500 },
  { id: 'growth', name: 'The Growth Floor', description: 'New opportunities unlock here.', xpRequired: 600 },
]

export function floorIndexForXP(xp: number): number {
  let idx = 0
  for (let i = 0; i < FLOORS.length; i++) {
    if (xp >= FLOORS[i].xpRequired) idx = i
  }
  return idx
}

export function floorForXP(xp: number): Floor {
  return FLOORS[floorIndexForXP(xp)]
}

export function nextFloorForXP(xp: number): Floor | null {
  const idx = floorIndexForXP(xp)
  return FLOORS[idx + 1] ?? null
}

export function crossedNewFloor(prevXP: number, nextXP: number): Floor | null {
  const beforeIdx = floorIndexForXP(prevXP)
  const afterIdx = floorIndexForXP(nextXP)
  if (afterIdx > beforeIdx) return FLOORS[afterIdx]
  return null
}

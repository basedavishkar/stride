import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export type Frequency = 'weekly' | 'biweekly' | 'monthly' | 'yearly'

export type RecurringFlow = {
  id: string
  name: string
  amount: number // Positive for income, negative for expense
  frequency: Frequency
  startDate: string // ISO date string, used to anchor the recurrence
}

export type DailyBalance = {
  date: string
  balance: number
  flows: RecurringFlow[]
}

export type ProjectionResult = {
  dailyBalances: DailyBalance[]
  lowestBalance: number
  lowestDate: string
  riskLevel: 'safe' | 'warning' | 'danger'
}

export function calculateProjection(
  currentBalance: number,
  flows: RecurringFlow[],
  horizonDays: number = 30
): ProjectionResult {
  const dailyBalances: DailyBalance[] = []
  let runningBalance = currentBalance
  let lowestBalance = currentBalance
  let lowestDate = new Date().toISOString().split('T')[0]

  const today = new Date()
  // Normalize to start of day
  today.setHours(0, 0, 0, 0)

  for (let i = 0; i < horizonDays; i++) {
    const currentDate = new Date(today)
    currentDate.setDate(today.getDate() + i)
    const dateStr = currentDate.toISOString().split('T')[0]

    const daysFlows = flows.filter(flow => isFlowDueOnDate(flow, currentDate))
    
    const dailyChange = daysFlows.reduce((sum, flow) => sum + flow.amount, 0)
    runningBalance += dailyChange

    if (runningBalance < lowestBalance) {
      lowestBalance = runningBalance
      lowestDate = dateStr
    }

    dailyBalances.push({
      date: dateStr,
      balance: runningBalance,
      flows: daysFlows
    })
  }

  let riskLevel: 'safe' | 'warning' | 'danger' = 'safe'
  if (lowestBalance < 0) {
    riskLevel = 'danger'
  } else if (lowestBalance < 500) { // Arbitrary buffer threshold, could be user defined
    riskLevel = 'warning'
  }

  return {
    dailyBalances,
    lowestBalance,
    lowestDate,
    riskLevel
  }
}

function isFlowDueOnDate(flow: RecurringFlow, targetDate: Date): boolean {
  const startDate = new Date(flow.startDate)
  startDate.setHours(0, 0, 0, 0)
  targetDate.setHours(0, 0, 0, 0)

  if (targetDate < startDate) return false

  const diffTime = Math.abs(targetDate.getTime() - startDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  switch (flow.frequency) {
    case 'weekly':
      return diffDays % 7 === 0
    case 'biweekly':
      return diffDays % 14 === 0
    case 'monthly':
      return startDate.getDate() === targetDate.getDate()
    case 'yearly':
      return startDate.getDate() === targetDate.getDate() && startDate.getMonth() === targetDate.getMonth()
    default:
      return false
  }
}


import { SimulationConfig, SimulationEvent, YearlyResult } from './simulation';

export type InsightType = 'warning' | 'success' | 'neutral' | 'opportunity';

export type Insight = {
    id: string;
    title: string;
    description: string;
    type: InsightType;
    impact?: string; // e.g. "+$1.2M"
};

export function generateInsights(
    config: SimulationConfig,
    results: YearlyResult[],
    events: SimulationEvent[]
): Insight[] {
    const insights: Insight[] = [];
    const finalResult = results[results.length - 1];
    const retireableYear = results.find(r => r.isRetireable);
    const yearsToRetire = retireableYear ? retireableYear.age - config.currentAge : 999;

    // 1. Savings Rate Analysis
    const annualIncome = config.monthlyIncome * 12;
    const annualSpend = config.monthlySpend * 12;
    const savingsRate = (annualIncome - annualSpend) / annualIncome;

    if (savingsRate < 0.1) {
        insights.push({
            id: 'low_savings',
            title: 'Dangerous Burn Rate',
            description: `You are saving only ${(savingsRate * 100).toFixed(1)}% of your income. A 20% target is recommended for standard retirement.`,
            type: 'warning',
            impact: 'High Risk'
        });
    } else if (savingsRate > 0.4) {
        insights.push({
            id: 'high_savings',
            title: 'Aggressive Accumulation',
            description: `You're saving ${(savingsRate * 100).toFixed(0)}% of income. You are on the fast track to independence.`,
            type: 'success',
            impact: 'Fire Status'
        });
    }

    // 2. Retirement Feasibility
    if (!retireableYear) {
        insights.push({
            id: 'never_retire',
            title: 'Retirement at Risk',
            description: `At this pace, your investments won't cover your spending even by age 90. Consider reducing monthly spend by $${(config.monthlySpend * 0.1).toFixed(0)}.`,
            type: 'warning',
            impact: 'Critical'
        });
    } else if (yearsToRetire < 10) {
        insights.push({
            id: 'early_retire',
            title: 'Freedom is Close',
            description: `You are on track to be financially independent in ${yearsToRetire} years (Age ${retireableYear.age}).`,
            type: 'success',
            impact: 'On Track'
        });
    }

    // 3. Event Impact Analysis
    const carEvents = events.filter(e => e.name.toLowerCase().includes('car') || e.name.toLowerCase().includes('tesla'));
    if (carEvents.length > 0) {
        const totalCarCost = carEvents.reduce((sum, e) => sum + e.amount, 0);
        // Rough opportunity cost calculation (rule of 72ish or just 7% over 30 years = ~7.6x)
        const opportunityCost = totalCarCost * 7;
        insights.push({
            id: 'car_impact',
            title: 'Vehicle Opportunity Cost',
            description: `That vehicle purchase is costing you roughly $${(opportunityCost / 1000).toFixed(0)}k in potential future wealth (compounded).`,
            type: 'neutral',
            impact: `-$${(opportunityCost / 1000).toFixed(0)}k`
        });
    }

    // 4. Investment Efficiency
    if (config.annualReturnRate < 0.05) {
        insights.push({
            id: 'low_return',
            title: 'Conservative Portfolio',
            description: 'Your expected return is conservative. Increasing equity exposure to 7-8% could double your 30-year outcome.',
            type: 'opportunity',
            impact: 'Potential 2x'
        });
    }

    return insights;
}

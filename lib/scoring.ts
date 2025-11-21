
import { SimulationConfig, SimulationEvent, YearlyResult } from './simulation';

export type HealthScore = {
    totalScore: number; // 0-100
    metrics: {
        savingsRate: number; // 0-100 score
        runway: number; // 0-100 score
        diversification: number; // 0-100 score
        freedom: number; // 0-100 score
    };
    level: string; // "Rookie", "Builder", "Architect", "Tycoon"
    nextMilestone: string;
};

export function calculateHealthScore(
    config: SimulationConfig,
    results: YearlyResult[]
): HealthScore {
    // 1. Savings Rate Score (Target: 20%+)
    const savingsRate = config.monthlyIncome > 0
        ? (config.monthlyIncome - config.monthlySpend) / config.monthlyIncome
        : 0;
    const savingsScore = Math.min(100, Math.max(0, (savingsRate / 0.30) * 100)); // Cap at 30% savings

    // 2. Runway Score (Target: 6 months cash)
    // Assuming currentSavings is liquid for now
    const monthlyBurn = config.monthlySpend;
    const runwayMonths = monthlyBurn > 0 ? config.currentSavings / monthlyBurn : 0;
    const runwayScore = Math.min(100, Math.max(0, (runwayMonths / 6) * 100));

    // 3. Freedom Score (Target: Retire < 50 or < 15 years from now)
    const retireAge = results.find(r => r.isRetireable)?.age || 100;
    const yearsToFreedom = retireAge - config.currentAge;
    // If years < 10, score 100. If years > 40, score 0.
    const freedomScore = Math.min(100, Math.max(0, 100 - ((yearsToFreedom - 10) / 30) * 100));

    // 4. Diversification (Mocked for now as we don't have full asset breakdown yet)
    // We'll assume a base score of 50 + bonus for higher net worth
    const diversificationScore = Math.min(100, 50 + (config.currentSavings > 100000 ? 20 : 0) + (config.currentSavings > 500000 ? 30 : 0));

    const totalScore = Math.round(
        (savingsScore * 0.4) +
        (runwayScore * 0.2) +
        (freedomScore * 0.3) +
        (diversificationScore * 0.1)
    ) || 0; // Fallback to 0 if NaN

    let level = "Rookie";
    if (totalScore > 40) level = "Builder";
    if (totalScore > 70) level = "Architect";
    if (totalScore > 90) level = "Tycoon";

    let nextMilestone = "Save 10% of income";
    if (savingsRate > 0.1) nextMilestone = "Build 6 months runway";
    if (runwayMonths > 6) nextMilestone = "Invest for Growth";
    if (totalScore > 80) nextMilestone = "Achieve Financial Freedom";

    return {
        totalScore,
        metrics: {
            savingsRate: Math.round(savingsScore),
            runway: Math.round(runwayScore),
            diversification: Math.round(diversificationScore),
            freedom: Math.round(freedomScore)
        },
        level,
        nextMilestone
    };
}

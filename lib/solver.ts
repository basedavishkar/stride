
import { SimulationConfig } from './simulation';

export type Goal = {
    targetAge: number;
    targetMonthlySpendInRetirement: number;
};

export type Solution = {
    requiredMonthlySavings: number;
    requiredMonthlyIncome: number; // Assuming spend stays same
    requiredReturnRate: number;
    isPossible: boolean;
    suggestions: string[];
};

export function solveForGoal(
    currentConfig: SimulationConfig,
    goal: Goal
): Solution {
    // We need to find the required monthly savings to hit the number.
    // The "Number" is roughly: (Annual Spend / Safe Withdrawal Rate)
    // But we need to account for inflation between now and target age.

    const yearsToGrow = goal.targetAge - currentConfig.currentAge;
    const safeWithdrawalRate = 0.04;

    // 1. Calculate Inflation-Adjusted Target Portfolio
    // Future Annual Spend = Current Target * (1+inflation)^years
    const futureAnnualSpend = (goal.targetMonthlySpendInRetirement * 12) * Math.pow(1 + currentConfig.inflationRate, yearsToGrow);
    const targetPortfolio = futureAnnualSpend / safeWithdrawalRate;

    // 2. Calculate Future Value of Current Savings
    const fvCurrentSavings = currentConfig.currentSavings * Math.pow(1 + currentConfig.annualReturnRate, yearsToGrow);

    // 3. Calculate Gap
    const gap = targetPortfolio - fvCurrentSavings;

    if (gap <= 0) {
        return {
            requiredMonthlySavings: 0,
            requiredMonthlyIncome: currentConfig.monthlyIncome,
            requiredReturnRate: currentConfig.annualReturnRate,
            isPossible: true,
            suggestions: ["You are already on track!"]
        };
    }

    // 4. Solve for PMT (Monthly Savings)
    // PMT = Gap * (r / ((1+r)^n - 1)) / 12  <-- roughly, for monthly compounding
    // Simplified annual compounding for consistency with simulation engine:
    // PMT_annual = Gap * r / ((1+r)^n - 1)

    const r = currentConfig.annualReturnRate;
    const n = yearsToGrow;
    const requiredAnnualSavings = gap * (r / (Math.pow(1 + r, n) - 1));
    const requiredMonthlySavings = requiredAnnualSavings / 12;

    // 5. Feasibility Check
    // Can they actually save this much?
    // If required savings > current income, it's impossible without income raise.
    const currentSavings = currentConfig.monthlyIncome - currentConfig.monthlySpend;
    const shortfall = requiredMonthlySavings - currentSavings;

    const suggestions = [];
    if (shortfall > 0) {
        suggestions.push(`Increase monthly savings by $${shortfall.toFixed(0)}`);
        suggestions.push(`Or delay retirement by ${Math.ceil(Math.log(targetPortfolio / (currentConfig.currentSavings * Math.pow(1 + r, n + 5) + (currentSavings * 12 * ((Math.pow(1 + r, n + 5) - 1) / r)))) / Math.log(1 + r))} years`); // Rough guess
    }

    return {
        requiredMonthlySavings,
        requiredMonthlyIncome: currentConfig.monthlySpend + requiredMonthlySavings,
        requiredReturnRate: r, // We kept this constant
        isPossible: requiredMonthlySavings < (currentConfig.monthlyIncome * 0.8), // Arbitrary "possible" cap
        suggestions
    };
}

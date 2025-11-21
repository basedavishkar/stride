
import { SimulationConfig, SimulationEvent, YearlyResult, runSimulation } from './simulation';

export type MonteCarloResult = {
    successRate: number; // Percentage of runs that didn't run out of money
    medianNetWorth: number;
    worstCaseNetWorth: number; // 10th percentile
    bestCaseNetWorth: number; // 90th percentile
    runs: number[][]; // Net worth trajectories for visualization
};

export function runMonteCarlo(
    config: SimulationConfig,
    events: SimulationEvent[],
    numSimulations: number = 500
): MonteCarloResult {
    const trajectories: number[][] = [];
    let successCount = 0;

    // Standard deviation for S&P 500 is roughly 15-20%. Let's use 18%.
    const stdDev = 0.18;
    const meanReturn = config.annualReturnRate;

    for (let i = 0; i < numSimulations; i++) {
        const trajectory: number[] = [];
        let currentNetWorth = config.currentSavings;
        let failed = false;

        // Simulate year by year
        const yearsToSimulate = 95 - config.currentAge; // Run until 95

        for (let year = 0; year < yearsToSimulate; year++) {
            const age = config.currentAge + year;

            // 1. Generate Random Market Return (Box-Muller transform for normal distribution)
            const u1 = Math.random();
            const u2 = Math.random();
            const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
            const randomReturn = meanReturn + (z * stdDev);

            // 2. Apply Events & Cashflow (Simplified from main simulation)
            // Note: For a perfect sync, we'd refactor runSimulation to accept a return override, 
            // but for performance, we'll approximate the cashflow logic here.

            let yearlyIncome = config.monthlyIncome * 12;
            let yearlySpend = config.monthlySpend * 12;

            // Adjust for inflation
            yearlyIncome *= Math.pow(1 + config.inflationRate, year);
            yearlySpend *= Math.pow(1 + config.inflationRate, year);

            // Apply Events (Simplified: just one-time costs)
            const yearEvents = events.filter(e => e.startAge === age);
            for (const e of yearEvents) {
                if (e.type === 'one-time') yearlySpend += e.amount;
            }

            // 3. Update Net Worth
            if (currentNetWorth > 0) {
                currentNetWorth = currentNetWorth * (1 + randomReturn);
            }

            currentNetWorth += (yearlyIncome - yearlySpend);

            trajectory.push(currentNetWorth);

            if (currentNetWorth < 0 && age > config.retirementAge) {
                // Failed if we run out of money AFTER retirement
                // If we are negative before retirement (debt), it's not necessarily a "failure" of the plan yet, 
                // but for Monte Carlo retirement success, we usually care about running out.
                // Let's count "failure" as being negative at death (95).
            }
        }

        if (trajectory[trajectory.length - 1] > 0) {
            successCount++;
        }
        trajectories.push(trajectory);
    }

    // Calculate Stats
    const finalNetWorths = trajectories.map(t => t[t.length - 1]).sort((a, b) => a - b);
    const medianNetWorth = finalNetWorths[Math.floor(numSimulations * 0.5)];
    const worstCaseNetWorth = finalNetWorths[Math.floor(numSimulations * 0.1)]; // 10th percentile
    const bestCaseNetWorth = finalNetWorths[Math.floor(numSimulations * 0.9)]; // 90th percentile

    return {
        successRate: (successCount / numSimulations) * 100,
        medianNetWorth,
        worstCaseNetWorth,
        bestCaseNetWorth,
        runs: trajectories.slice(0, 50) // Return first 50 for viz to save memory
    };
}

// Export alias for compatibility
export const runMonteCarloSimulation = runMonteCarlo;

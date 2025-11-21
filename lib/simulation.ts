
export type SimulationEvent = {
    id: string;
    name: string;
    type: 'one-time' | 'recurring_expense' | 'recurring_income';
    amount: number;
    startAge: number;
    endAge?: number; // For recurring
    color?: string;
};

export type SimulationConfig = {
    currentAge: number;
    retirementAge: number;
    currentSavings: number;
    monthlyIncome: number;
    monthlySpend: number;
    annualReturnRate: number; // e.g., 0.07
    inflationRate: number; // e.g., 0.03
};

export type YearlyResult = {
    age: number;
    netWorth: number;
    liquidAssets: number;
    totalInvested: number;
    yearlySpend: number;
    isRetireable: boolean;
};

export function runSimulation(
    config: SimulationConfig,
    events: SimulationEvent[]
): YearlyResult[] {
    const results: YearlyResult[] = [];
    let currentSavings = config.currentSavings;
    let currentIncome = config.monthlyIncome * 12;
    let currentSpend = config.monthlySpend * 12;

    // Max age to simulate
    const MAX_AGE = 90;

    for (let age = config.currentAge; age <= MAX_AGE; age++) {
        // 1. Apply Inflation to Income and Spend
        if (age > config.currentAge) {
            currentIncome *= (1 + config.inflationRate);
            currentSpend *= (1 + config.inflationRate);
        }

        // 2. Process Events for this year
        let yearEventCost = 0;
        let yearEventIncome = 0;

        events.forEach(event => {
            if (event.type === 'one-time' && event.startAge === age) {
                yearEventCost += event.amount;
            }
            if (event.type === 'recurring_expense' && age >= event.startAge && (event.endAge ? age <= event.endAge : true)) {
                yearEventCost += event.amount * 12; // Assuming monthly amount for recurring
            }
            if (event.type === 'recurring_income' && age >= event.startAge && (event.endAge ? age <= event.endAge : true)) {
                yearEventIncome += event.amount * 12;
            }
        });

        // 3. Calculate Cash Flow
        // If retired, no work income (simplified)
        const isRetired = age >= config.retirementAge;
        const annualWorkIncome = isRetired ? 0 : currentIncome;

        const totalIn = annualWorkIncome + yearEventIncome;
        const totalOut = currentSpend + yearEventCost;

        const netFlow = totalIn - totalOut;

        // 4. Investment Growth (applied to start of year balance)
        const investmentGrowth = currentSavings * config.annualReturnRate;

        // 5. Update Savings
        currentSavings = currentSavings + netFlow + investmentGrowth;

        // 6. Determine if "Retireable" (Simple 4% rule check)
        // We check if 4% of current savings covers the current spend
        const safeWithdrawalRate = 0.04;
        const isRetireable = (currentSavings * safeWithdrawalRate) >= currentSpend;

        results.push({
            age,
            netWorth: currentSavings,
            liquidAssets: currentSavings, // Simplified for now
            totalInvested: currentSavings,
            yearlySpend: currentSpend,
            isRetireable
        });
    }

    return results;
}

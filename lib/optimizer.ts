import { SimulationConfig, SimulationEvent, runSimulation } from './simulation';

export type OptimizationOpportunity = {
    id: string;
    title: string;
    description: string;
    impactType: 'time' | 'money';
    impactValue: string; // e.g., "+3 Years" or "+$1.2M"
    difficulty: 'easy' | 'medium' | 'hard';
    action: (config: SimulationConfig) => SimulationConfig;
};

export function findOptimizations(
    config: SimulationConfig,
    events: SimulationEvent[]
): OptimizationOpportunity[] {
    const baseline = runSimulation(config, events);
    const baselineNetWorth = baseline[baseline.length - 1].netWorth;
    const baselineFreedom = baseline.find(r => r.isRetireable)?.age || 100;

    const opportunities: OptimizationOpportunity[] = [];

    // 1. The "Power of 1%" (Increase Savings by 1% of Income)
    // Many people don't realize small savings bumps have huge compounding effects
    const onePercentIncome = config.monthlyIncome * 0.01;
    const savingsBumpConfig = { ...config, currentSavings: config.currentSavings, monthlySpend: config.monthlySpend - onePercentIncome };
    const savingsBumpResult = runSimulation(savingsBumpConfig, events);
    const savingsBumpFreedom = savingsBumpResult.find(r => r.isRetireable)?.age || 100;

    if (savingsBumpFreedom < baselineFreedom) {
        opportunities.push({
            id: 'save_1_percent',
            title: 'The 1% Edge',
            description: `Save just $${onePercentIncome.toFixed(0)} more per month.`,
            impactType: 'time',
            impactValue: `Retire ${baselineFreedom - savingsBumpFreedom} Year${(baselineFreedom - savingsBumpFreedom) > 1 ? 's' : ''} Earlier`,
            difficulty: 'easy',
            action: (c) => ({ ...c, monthlySpend: c.monthlySpend - onePercentIncome })
        });
    }

    // 2. "Coast Mode" (Front-load savings)
    // What if they saved aggressive for 2 years then stopped?
    // (Simplified check: if increasing return rate by 1% helps significantly)
    const betterReturnConfig = { ...config, annualReturnRate: config.annualReturnRate + 0.01 };
    const betterReturnResult = runSimulation(betterReturnConfig, events);
    const betterReturnNetWorth = betterReturnResult[betterReturnResult.length - 1].netWorth;

    if (betterReturnNetWorth > baselineNetWorth * 1.2) {
        const extraMillions = (betterReturnNetWorth - baselineNetWorth) / 1000000;
        opportunities.push({
            id: 'optimize_portfolio',
            title: 'Portfolio Tune-up',
            description: 'Your portfolio drag is costing you. Improving returns by 1% yields massive results.',
            impactType: 'money',
            impactValue: `+$${extraMillions.toFixed(1)}M Wealth`,
            difficulty: 'medium',
            action: (c) => ({ ...c, annualReturnRate: c.annualReturnRate + 0.01 })
        });
    }

    // 3. "Inflation Shield"
    // Reducing inflation impact (e.g. owning a home vs renting)
    // If we lower inflation effective rate by 0.5%
    const lowerInflationConfig = { ...config, inflationRate: Math.max(0, config.inflationRate - 0.005) };
    const lowerInflationResult = runSimulation(lowerInflationConfig, events);
    const lowerInflationFreedom = lowerInflationResult.find(r => r.isRetireable)?.age || 100;

    if (lowerInflationFreedom < baselineFreedom) {
        opportunities.push({
            id: 'inflation_hedge',
            title: 'Inflation Shield',
            description: 'Buying a home or locking in costs could lower your effective inflation.',
            impactType: 'time',
            impactValue: `Retire ${baselineFreedom - lowerInflationFreedom} Years Earlier`,
            difficulty: 'hard',
            action: (c) => ({ ...c, inflationRate: Math.max(0, c.inflationRate - 0.005) })
        });
    }

    // 4. "Side Hustle" (Increase Income by 10%)
    const sideHustleIncome = config.monthlyIncome * 0.10;
    const sideHustleConfig = { ...config, monthlyIncome: config.monthlyIncome + sideHustleIncome };
    const sideHustleResult = runSimulation(sideHustleConfig, events);
    const sideHustleFreedom = sideHustleResult.find(r => r.isRetireable)?.age || 100;

    if (sideHustleFreedom < baselineFreedom) {
        opportunities.push({
            id: 'side_hustle',
            title: 'Income Booster',
            description: `A side hustle earning $${sideHustleIncome.toFixed(0)}/mo could change everything.`,
            impactType: 'time',
            impactValue: `Retire ${baselineFreedom - sideHustleFreedom} Years Earlier`,
            difficulty: 'medium',
            action: (c) => ({ ...c, monthlyIncome: c.monthlyIncome + sideHustleIncome })
        });
    }

    // 5. "Geo-Arbitrage" (Lower Spend by 20%)
    const geoSpend = config.monthlySpend * 0.80;
    const geoConfig = { ...config, monthlySpend: geoSpend };
    const geoResult = runSimulation(geoConfig, events);
    const geoFreedom = geoResult.find(r => r.isRetireable)?.age || 100;

    if (geoFreedom < baselineFreedom - 2) { // Only show if impact is significant (>2 years)
        opportunities.push({
            id: 'geo_arbitrage',
            title: 'Geo-Arbitrage',
            description: 'Moving to a lower cost-of-living area could slash your "Freedom Number".',
            impactType: 'time',
            impactValue: `Retire ${baselineFreedom - geoFreedom} Years Earlier`,
            difficulty: 'hard',
            action: (c) => ({ ...c, monthlySpend: geoSpend })
        });
    }

    return opportunities.sort((a, b) => {
        // Prioritize time savings, then money
        if (a.impactType === 'time' && b.impactType !== 'time') return -1;
        if (a.impactType !== 'time' && b.impactType === 'time') return 1;
        return 0;
    });
}

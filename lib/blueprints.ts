import { SimulationConfig, SimulationEvent } from './simulation';
import { Scenario } from './store';

// Pre-built financial strategy templates
export const SCENARIO_BLUEPRINTS: Omit<Scenario, 'id' | 'isActive' | 'lastModified'>[] = [
    {
        name: "Coast FIRE",
        description: "Front-load aggressive savings early, then coast to retirement with minimal contributions. Let compound interest do the work.",
        config: {
            currentAge: 28,
            retirementAge: 60,
            currentSavings: 50000,
            monthlyIncome: 8000,
            monthlySpend: 3500,
            annualReturnRate: 0.08,
            inflationRate: 0.03
        },
        events: [
            {
                id: 'coast-1',
                type: 'recurring_income',
                name: 'Reduce to Part-Time at 40',
                amount: -3000,
                startAge: 40,
                endAge: 60
            }
        ]
    },
    {
        name: "Fat FIRE",
        description: "Live large, retire large. High income, high spend, high net worth. Target: $5M+ by 50.",
        config: {
            currentAge: 32,
            retirementAge: 50,
            currentSavings: 200000,
            monthlyIncome: 18000,
            monthlySpend: 8000,
            annualReturnRate: 0.09,
            inflationRate: 0.03
        },
        events: [
            {
                id: 'fat-1',
                type: 'one-time',
                name: 'Investment Property Down Payment',
                amount: 100000,
                startAge: 35
            },
            {
                id: 'fat-2',
                type: 'recurring_income',
                name: 'Rental Income',
                amount: 2500,
                startAge: 35,
                endAge: 65
            }
        ]
    },
    {
        name: "Barista FIRE",
        description: "Retire from the corporate grind at 45, but keep a low-stress 'barista job' for healthcare and social connection.",
        config: {
            currentAge: 30,
            retirementAge: 45,
            currentSavings: 80000,
            monthlyIncome: 9000,
            monthlySpend: 4000,
            annualReturnRate: 0.07,
            inflationRate: 0.03
        },
        events: [
            {
                id: 'barista-1',
                type: 'recurring_income',
                name: 'Part-Time Barista Job',
                amount: 2000,
                startAge: 45,
                endAge: 60
            }
        ]
    },
    {
        name: "Slow & Steady",
        description: "The traditional path. Work until 65, save 15%, live comfortably. No gimmicks, just compound growth.",
        config: {
            currentAge: 25,
            retirementAge: 65,
            currentSavings: 10000,
            monthlyIncome: 5500,
            monthlySpend: 4000,
            annualReturnRate: 0.07,
            inflationRate: 0.03
        },
        events: [
            {
                id: 'steady-1',
                type: 'recurring_income',
                name: 'Salary Increase at 30',
                amount: 1500,
                startAge: 30,
                endAge: 65
            },
            {
                id: 'steady-2',
                type: 'one-time',
                name: 'House Down Payment',
                amount: 60000,
                startAge: 32
            }
        ]
    },
    {
        name: "Mini-Retirement Strategy",
        description: "Take year-long sabbaticals every decade. Live intentionally, avoid burnout, die with experiences not regrets.",
        config: {
            currentAge: 27,
            retirementAge: 55,
            currentSavings: 40000,
            monthlyIncome: 10000,
            monthlySpend: 5000,
            annualReturnRate: 0.08,
            inflationRate: 0.03
        },
        events: [
            {
                id: 'mini-1',
                type: 'recurring_expense',
                name: 'Sabbatical Year at 35',
                amount: 3000,
                startAge: 35,
                endAge: 36
            },
            {
                id: 'mini-2',
                type: 'recurring_expense',
                name: 'Sabbatical Year at 45',
                amount: 3500,
                startAge: 45,
                endAge: 46
            }
        ]
    }
];

export function createScenarioFromBlueprint(
    blueprint: typeof SCENARIO_BLUEPRINTS[0]
): Scenario {
    return {
        ...blueprint,
        id: `blueprint-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        isActive: false,
        lastModified: Date.now()
    };
}

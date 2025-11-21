"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Onboarding } from '@/components/simulator/Onboarding';
import { WealthTower } from '@/components/simulator/WealthTower';
import { InsightsPanel } from '@/components/simulator/InsightsPanel';
import { LifeTimeline } from '@/components/simulator/LifeTimeline';
import { ActionPlan } from '@/components/simulator/ActionPlan';
import { Pathfinder } from '@/components/simulator/Pathfinder';
import { Sidebar } from '@/components/layout/Sidebar';
import { runSimulation, SimulationConfig, SimulationEvent } from '@/lib/simulation';
import { generateInsights } from '@/lib/insights';
import { calculateHealthScore } from '@/lib/scoring';
import { HealthDashboard } from '@/components/simulator/HealthDashboard';
import { BudgetArchitect } from '@/components/simulator/BudgetArchitect';
import { ZenMode } from '@/components/simulator/ZenMode';
import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { useSimulationData } from '@/lib/hooks/useSimulationData';

export default function FullPlanPage() {
    const { config, events, isLoading, saveConfig, saveEvents, user } = useSimulationData();
    const [hasOnboarded, setHasOnboarded] = useState(false);

    // Check if we have valid data to skip onboarding
    useEffect(() => {
        if (!isLoading && config.monthlyIncome > 0) {
            setHasOnboarded(true);
        }
    }, [isLoading, config]);

    const handleOnboardingComplete = (data: { age: number; income: number; savings: number; spend: number }) => {
        const newConfig = {
            ...config,
            currentAge: data.age,
            monthlyIncome: data.income,
            currentSavings: data.savings,
            monthlySpend: data.spend,
        };
        saveConfig(newConfig);
        setHasOnboarded(true);
    };

    const simulationResults = useMemo(() => {
        return runSimulation(config, events);
    }, [config, events]);

    const insights = useMemo(() => {
        return generateInsights(config, simulationResults, events);
    }, [config, simulationResults, events]);

    const healthScore = useMemo(() => {
        return calculateHealthScore(config, simulationResults);
    }, [config, simulationResults]);

    const handleRemoveEvent = (id: string) => {
        saveEvents(events.filter(e => e.id !== id));
    };

    if (isLoading) {
        return <div className="min-h-screen bg-black flex items-center justify-center text-white">Loading your freedom plan...</div>;
    }

    if (!hasOnboarded) {
        return (
            <div className="min-h-screen bg-black text-white">
                <Onboarding onComplete={handleOnboardingComplete} />
            </div>
        );
    }

    const finalNetWorth = simulationResults[simulationResults.length - 1]?.netWorth || 0;
    const retireableAge = simulationResults.find(r => r.isRetireable)?.age;

    return (
        <div className="flex h-screen bg-[#0a0c14] text-white overflow-hidden">
            <Sidebar />

            <div className="flex-1 flex flex-col ml-64">
                {/* Header */}
                <header className="border-b border-white/5 bg-[#0a0c14] px-8 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
                    <div className="flex items-center gap-4">
                        <h1 className="text-lg font-semibold text-white">Full Financial Plan</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="text-white/60 hover:text-white">
                            <Bell size={18} />
                        </Button>
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#f6c65b] to-[#ff9e45] lg:hidden" />
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 lg:p-8">
                    <div className="mx-auto max-w-6xl space-y-8">

                        {/* Top Stats Row */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                                <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Net Worth @ 90</p>
                                <p className="mt-1 text-2xl font-bold text-white">${(finalNetWorth / 1000000).toFixed(2)}M</p>
                                <div className="mt-2 h-1 w-full rounded-full bg-white/5">
                                    <div className="h-full rounded-full bg-[#f6c65b]" style={{ width: '100%' }} />
                                </div>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                                <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Freedom Age</p>
                                <p className="mt-1 text-2xl font-bold text-white">{retireableAge || "Never"}</p>
                                <p className="text-xs text-white/40">Target: 60</p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                                <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Monthly Burn</p>
                                <p className="mt-1 text-2xl font-bold text-white">${config.monthlySpend.toLocaleString()}</p>
                                <p className="text-xs text-white/40">{(config.monthlySpend / config.monthlyIncome * 100).toFixed(0)}% of income</p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                                <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Savings Rate</p>
                                <p className="mt-1 text-2xl font-bold text-[#46ff8a]">
                                    {((config.monthlyIncome - config.monthlySpend) / config.monthlyIncome * 100).toFixed(1)}%
                                </p>
                                <p className="text-xs text-white/40">Target: 20%</p>
                            </div>
                        </div>

                        <div className="grid gap-8 lg:grid-cols-[1fr,380px]">
                            {/* Main Chart Area */}
                            <div className="space-y-8">
                                <WealthTower
                                    data={simulationResults}
                                    currentAge={config.currentAge}
                                    retirementAge={config.retirementAge}
                                    label="Freedom Age"
                                />

                                <LifeTimeline
                                    events={events}
                                    currentAge={config.currentAge}
                                    retirementAge={config.retirementAge}
                                    onRemoveEvent={handleRemoveEvent}
                                />

                                {/* Insights Panel */}
                                <InsightsPanel insights={insights} />

                                {/* Financial DNA (Health Score) - Now same width as others */}
                                <HealthDashboard score={healthScore} />
                            </div>

                            {/* Right Sidebar Controls */}
                            <div className="space-y-6">
                                <Pathfinder
                                    config={config}
                                    events={events}
                                    onApply={(newConfig) => saveConfig(newConfig)}
                                />

                                <ActionPlan
                                    config={config}
                                    results={simulationResults}
                                    onUpdateConfig={(changes) => saveConfig({ ...config, ...changes })}
                                />

                                <BudgetArchitect
                                    config={config}
                                    onUpdate={(changes) => saveConfig({ ...config, ...changes })}
                                />
                            </div>
                        </div>
                    </div>
                </main>
                <ZenMode config={config} results={simulationResults} />
            </div>
        </div>
    );
}

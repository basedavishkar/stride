"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sidebar } from '@/components/layout/Sidebar';
import { PermissionEngine } from '@/components/permission/PermissionEngine';
import { WealthTower } from '@/components/simulator/WealthTower';
import { HealthDashboard } from '@/components/simulator/HealthDashboard';
import { InsightsPanel } from '@/components/simulator/InsightsPanel';
import { Pathfinder } from '@/components/simulator/Pathfinder';
import { useSimulationData } from '@/lib/hooks/useSimulationData';
import { runSimulation } from '@/lib/simulation';
import { calculateHealthScore } from '@/lib/scoring';
import { generateInsights } from '@/lib/insights';

export default function SimulatorPage() {
    const { config, events, user, saveConfig } = useSimulationData();

    const simulationResults = useMemo(() => {
        return runSimulation(config, events);
    }, [config, events]);

    const healthScore = useMemo(() => {
        return calculateHealthScore(config, simulationResults);
    }, [config, simulationResults]);

    const insights = useMemo(() => {
        return generateInsights(config, simulationResults, events);
    }, [config, simulationResults, events]);

    return (
        <div className="flex h-screen bg-[#0a0c14] text-white overflow-hidden selection:bg-[#f6c65b] selection:text-black">
            <Sidebar />

            <main className="flex-1 overflow-y-auto ml-64">
                <div className="container mx-auto px-6 py-8 max-w-7xl">

                    {/* Header */}
                    <header className="flex items-center justify-between mb-12">
                        <div>
                            <h1 className="text-3xl font-bold mb-1">Good Morning, {user?.user_metadata?.full_name?.split(' ')[0] || 'User'}</h1>
                            <p className="text-white/40">Your financial pulse is stable.</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                                <div className="h-2 w-2 rounded-full bg-[#46ff8a] animate-pulse" />
                                <span className="text-xs font-medium text-[#46ff8a]">Live System</span>
                            </div>
                        </div>
                    </header>

                    <div className="grid gap-8 lg:grid-cols-[1fr,400px]">
                        {/* Main Feed */}
                        <div className="space-y-8">

                            {/* HERO: Permission Engine (The Core Feature) */}
                            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-1">
                                <div className="absolute inset-0 bg-gradient-to-r from-[#f6c65b]/10 to-purple-500/10 opacity-20 blur-xl" />
                                <div className="relative bg-[#0a0c14] rounded-[22px] p-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="h-10 w-10 rounded-full bg-[#f6c65b] flex items-center justify-center text-black">
                                            <Zap size={20} fill="currentColor" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold">Permission Engine</h2>
                                            <p className="text-xs text-white/40">AI Spending Assistant</p>
                                        </div>
                                    </div>
                                    <PermissionEngine />
                                </div>
                            </div>

                            {/* Health Dashboard - Moved to Main Column for Space */}
                            <HealthDashboard score={healthScore} />

                            {/* Wealth Pulse Visualization */}
                            <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.02]">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-bold text-lg">Wealth Stream</h3>
                                    <span className="text-xs text-white/40 uppercase tracking-widest">Real-time Projection</span>
                                </div>
                                <div className="h-48 w-full flex items-end gap-1 relative overflow-hidden mask-linear-fade">
                                    {/* Simulated flowing bars */}
                                    {Array.from({ length: 40 }).map((_, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: '20%' }}
                                            animate={{ height: [`${20 + Math.random() * 60}%`, `${30 + Math.random() * 40}%`] }}
                                            transition={{ duration: 2, repeat: Infinity, repeatType: "reverse", delay: i * 0.05 }}
                                            className={`flex-1 rounded-t-sm ${i > 30 ? 'bg-[#f6c65b]' : 'bg-white/10'}`}
                                        />
                                    ))}
                                    <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-[#0a0c14] to-transparent pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        {/* Right Sidebar */}
                        <div className="space-y-8">
                            <InsightsPanel insights={insights} />
                            <Pathfinder config={config} events={events} onApply={saveConfig} />
                            <WealthTower
                                data={simulationResults}
                                currentAge={config.currentAge}
                                retirementAge={config.retirementAge}
                                label="Freedom Age"
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

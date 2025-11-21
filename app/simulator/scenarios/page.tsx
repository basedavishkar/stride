"use client";

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { store, Scenario } from '@/lib/store';
import { SCENARIO_BLUEPRINTS, createScenarioFromBlueprint } from '@/lib/blueprints';
import { Button } from '@/components/ui/button';
import { Play, Trash2, Copy, Sparkles, TrendingUp } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ScenariosPage() {
    const [scenarios, setScenarios] = useState<Scenario[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadScenarios();
    }, []);

    const loadScenarios = async () => {
        const data = await store.getScenarios();
        setScenarios(data);
        setLoading(false);
    };

    const handleUseBlueprint = async (blueprint: typeof SCENARIO_BLUEPRINTS[0]) => {
        const newScenario = createScenarioFromBlueprint(blueprint);
        await store.saveScenario(newScenario);
        loadScenarios();
    };

    const handleLoad = (scenario: Scenario) => {
        localStorage.setItem('stride_active_config', JSON.stringify(scenario.config));
        localStorage.setItem('stride_active_events', JSON.stringify(scenario.events));
        router.push('/simulator');
    };

    const handleDelete = async (id: string) => {
        await store.deleteScenario(id);
        loadScenarios();
    };

    const handleDuplicate = async (scenario: Scenario) => {
        const duplicate = {
            ...scenario,
            id: `scenario-${Date.now()}`,
            name: `${scenario.name} (Copy)`,
            lastModified: Date.now()
        };
        await store.saveScenario(duplicate);
        loadScenarios();
    };

    return (
        <div className="flex h-screen bg-[#0a0c14] text-white overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto ml-64">
                <div className="container mx-auto px-8 py-12 max-w-7xl">
                    <div className="mb-12">
                        <h1 className="text-4xl font-bold mb-3">Scenario Library</h1>
                        <p className="text-white/60 text-lg">
                            Explore different financial paths. Clone a blueprint or build your own.
                        </p>
                    </div>

                    {/* Blueprints Section */}
                    <div className="mb-16">
                        <div className="flex items-center gap-3 mb-6">
                            <Sparkles className="text-[#f6c65b]" size={24} />
                            <h2 className="text-2xl font-bold">Professional Blueprints</h2>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {SCENARIO_BLUEPRINTS.map((blueprint, i) => (
                                <div
                                    key={i}
                                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-6 transition-all hover:border-[#f6c65b]/30 hover:shadow-lg hover:shadow-[#f6c65b]/10"
                                >
                                    <div className="absolute top-0 right-0 h-32 w-32 bg-[#f6c65b]/5 blur-3xl rounded-full" />

                                    <div className="relative">
                                        <div className="flex items-start justify-between mb-4">
                                            <h3 className="text-xl font-bold text-white group-hover:text-[#f6c65b] transition-colors">
                                                {blueprint.name}
                                            </h3>
                                            <TrendingUp size={20} className="text-white/40" />
                                        </div>

                                        <p className="text-sm text-white/60 mb-6 leading-relaxed">
                                            {blueprint.description}
                                        </p>

                                        <div className="grid grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-black/20">
                                            <div>
                                                <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Retire At</p>
                                                <p className="text-lg font-bold text-white">{blueprint.config.retirementAge}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Monthly Save</p>
                                                <p className="text-lg font-bold text-[#46ff8a]">
                                                    ${(blueprint.config.monthlyIncome - blueprint.config.monthlySpend).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        <Button
                                            onClick={() => handleUseBlueprint(blueprint)}
                                            className="w-full bg-[#f6c65b] text-black hover:bg-[#ffd982] font-medium"
                                        >
                                            Clone Blueprint
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* User Scenarios */}
                    <div>
                        <h2 className="text-2xl font-bold mb-6">Your Scenarios</h2>
                        {scenarios.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">
                                <p className="text-white/40 mb-4">No custom scenarios yet.</p>
                                <p className="text-sm text-white/20">Clone a blueprint above to get started.</p>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {scenarios.map((scenario) => (
                                    <div
                                        key={scenario.id}
                                        className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.04]"
                                    >
                                        <h3 className="text-lg font-bold text-white mb-2">{scenario.name}</h3>
                                        <p className="text-xs text-white/40 mb-4">
                                            {scenario.description || 'Custom scenario'}
                                        </p>

                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={() => handleLoad(scenario)}
                                                className="flex-1 bg-[#f6c65b] text-black hover:bg-[#ffd982]"
                                            >
                                                <Play size={14} className="mr-1" /> Load
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => handleDuplicate(scenario)}
                                                className="bg-white/10 hover:bg-white/20"
                                            >
                                                <Copy size={14} />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => handleDelete(scenario.id)}
                                                className="bg-red-500/10 hover:bg-red-500/20 text-red-400"
                                            >
                                                <Trash2 size={14} />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

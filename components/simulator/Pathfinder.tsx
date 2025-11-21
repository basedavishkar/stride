"use client";

import React, { useMemo } from 'react';
import { SimulationConfig, SimulationEvent } from '@/lib/simulation';
import { findOptimizations, OptimizationOpportunity } from '@/lib/optimizer';
import { ArrowRight, TrendingUp, Clock, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PathfinderProps {
    config: SimulationConfig;
    events: SimulationEvent[];
    onApply: (newConfig: SimulationConfig) => void;
}

export function Pathfinder({ config, events, onApply }: PathfinderProps) {
    const opportunities = useMemo(() => findOptimizations(config, events), [config, events]);

    if (opportunities.length === 0) return null;

    return (
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.02] to-white/[0.005] p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-[#f6c65b]/10 text-[#f6c65b]">
                        <Zap size={18} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">Pathfinder Engine</h3>
                        <p className="text-xs text-white/40">AI-Detected Optimizations</p>
                    </div>
                </div>
                <span className="text-xs font-mono text-[#f6c65b] bg-[#f6c65b]/10 px-2 py-1 rounded">
                    {opportunities.length} OPPORTUNITIES FOUND
                </span>
            </div>

            <div className="space-y-3">
                {opportunities.map((opp) => (
                    <div key={opp.id} className="group relative overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all p-4">
                        <div className="flex justify-between items-start mb-2">
                            <div className="space-y-1">
                                <h4 className="font-medium text-white text-sm">{opp.title}</h4>
                                <p className="text-xs text-white/50 max-w-[200px]">{opp.description}</p>
                            </div>
                            <div className={`text-right ${opp.impactType === 'time' ? 'text-[#46ff8a]' : 'text-[#f6c65b]'}`}>
                                <div className="flex items-center justify-end gap-1.5 font-bold text-sm">
                                    {opp.impactType === 'time' ? <Clock size={14} /> : <TrendingUp size={14} />}
                                    {opp.impactValue}
                                </div>
                                <div className="text-[10px] uppercase tracking-wider opacity-60">{opp.impactType} Impact</div>
                            </div>
                        </div>

                        <Button
                            size="sm"
                            variant="ghost"
                            className="w-full mt-2 h-8 text-xs border border-white/10 hover:bg-white/10 hover:text-white justify-between group-hover:border-white/20"
                            onClick={() => onApply(opp.action(config))}
                        >
                            Apply Optimization <ArrowRight size={12} />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}

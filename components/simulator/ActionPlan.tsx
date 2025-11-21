"use client";

import React, { useState } from 'react';
import { SimulationConfig, YearlyResult } from '@/lib/simulation';
import { Check, Circle, ArrowRight, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ActionPlanProps {
    config: SimulationConfig;
    results: YearlyResult[];
    onUpdateConfig: (updates: Partial<SimulationConfig>) => void;
}

type Action = {
    id: string;
    title: string;
    description: string;
    impact: 'Critical' | 'High' | 'Medium';
    estimatedSavings?: string;
    timeToComplete: string;
    category: 'automate' | 'reduce' | 'optimize' | 'protect';
};

const ACTIONS: Action[] = [
    {
        id: 'automate-savings',
        title: 'Automate Your Savings',
        description: 'Set up automatic transfers to investment accounts on payday. Remove decision fatigue and ensure consistency.',
        impact: 'Critical',
        estimatedSavings: '$2,400/year',
        timeToComplete: '15 min',
        category: 'automate'
    },
    {
        id: 'audit-subscriptions',
        title: 'Audit Subscriptions',
        description: 'Cancel unused services. The average American wastes $273/month on forgotten subscriptions.',
        impact: 'High',
        estimatedSavings: '$3,276/year',
        timeToComplete: '30 min',
        category: 'reduce'
    },
    {
        id: 'max-401k',
        title: 'Max Out Tax-Advantaged Accounts',
        description: 'Contribute the full $23,000 to your 401(k) and $7,000 to Roth IRA. Tax-free growth is a guaranteed ROI.',
        impact: 'Critical',
        estimatedSavings: '$7,500/year in taxes',
        timeToComplete: '20 min',
        category: 'optimize'
    },
    {
        id: 'negotiate-insurance',
        title: 'Shop Insurance Rates',
        description: 'Get 3 quotes for auto/home insurance. Most people overpay by 30% and never renegotiate.',
        impact: 'Medium',
        estimatedSavings: '$600/year',
        timeToComplete: '45 min',
        category: 'reduce'
    },
    {
        id: 'emergency-fund',
        title: 'Build 6-Month Runway',
        description: 'Keep 6 months of expenses in a high-yield savings account. This is the foundation of financial security.',
        impact: 'Critical',
        timeToComplete: 'Ongoing',
        category: 'protect'
    },
    {
        id: 'rebalance-portfolio',
        title: 'Rebalance Your Portfolio',
        description: 'Review asset allocation quarterly. A 60/40 stock/bond split drifts to 70/30 in bull markets, increasing risk.',
        impact: 'High',
        timeToComplete: '10 min',
        category: 'optimize'
    }
];

export function ActionPlan({ config, results }: ActionPlanProps) {
    const [completed, setCompleted] = useState<Set<string>>(new Set());

    const toggleComplete = (id: string) => {
        const newCompleted = new Set(completed);
        if (newCompleted.has(id)) {
            newCompleted.delete(id);
        } else {
            newCompleted.add(id);
        }
        setCompleted(newCompleted);
    };

    const completionRate = (completed.size / ACTIONS.length * 100).toFixed(0);

    return (
        <div className="rounded-3xl border border-white/10 bg-[#0a0c14] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white">30-Day Financial Sprint</h3>
                    <p className="text-xs text-white/40 mt-1">High-impact actions to accelerate your freedom</p>
                </div>
                <Link href="/simulator/report">
                    <Button size="sm" variant="secondary" className="bg-white/10 hover:bg-white/20 text-xs">
                        View Full Report <ExternalLink size={12} className="ml-1" />
                    </Button>
                </Link>
            </div>

            {/* Progress */}
            <div className="mb-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-white/60">Progress</span>
                    <span className="text-sm font-bold text-[#46ff8a]">{completionRate}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/5">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-[#46ff8a] to-[#2dd881] transition-all duration-500"
                        style={{ width: `${completionRate}%` }}
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {ACTIONS.map((action) => {
                    const isComplete = completed.has(action.id);
                    return (
                        <div
                            key={action.id}
                            className={`group relative p-4 rounded-2xl border transition-all cursor-pointer ${isComplete
                                ? 'border-[#46ff8a]/20 bg-[#46ff8a]/5'
                                : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.04]'
                                }`}
                            onClick={() => toggleComplete(action.id)}
                        >
                            <div className="flex items-start gap-3">
                                <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isComplete
                                    ? 'border-[#46ff8a] bg-[#46ff8a]'
                                    : 'border-white/20 group-hover:border-white/40'
                                    }`}>
                                    {isComplete && <Check size={12} className="text-black" />}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className={`font-medium text-sm ${isComplete ? 'text-white/60 line-through' : 'text-white'}`}>
                                            {action.title}
                                        </h4>
                                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${action.impact === 'Critical' ? 'bg-red-500/20 text-red-400' :
                                            action.impact === 'High' ? 'bg-yellow-500/20 text-yellow-400' :
                                                'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            {action.impact}
                                        </span>
                                    </div>
                                    <p className={`text-xs leading-relaxed mb-2 ${isComplete ? 'text-white/30' : 'text-white/50'}`}>
                                        {action.description}
                                    </p>
                                    <div className="flex items-center gap-4 text-[10px]">
                                        {action.estimatedSavings && (
                                            <span className="text-[#46ff8a]">💰 {action.estimatedSavings}</span>
                                        )}
                                        <span className="text-white/30">⏱️ {action.timeToComplete}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {completed.size === ACTIONS.length && (
                <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-[#46ff8a]/10 to-[#2dd881]/10 border border-[#46ff8a]/20 text-center">
                    <p className="text-sm font-bold text-[#46ff8a] mb-1">🎉 Sprint Complete!</p>
                    <p className="text-xs text-white/60">You're now on the fast track to financial freedom.</p>
                </div>
            )}
        </div>
    );
}

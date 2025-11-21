
"use client";

import React from 'react';
import { SimulationConfig, SimulationEvent } from '@/lib/simulation';
import { Sparkles, ArrowRight, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SmartSuggestionsProps {
    config: SimulationConfig;
    events: SimulationEvent[];
    onApplySuggestion: (changes: Partial<SimulationConfig>) => void;
}

export function SmartSuggestions({ config, onApplySuggestion }: SmartSuggestionsProps) {
    // Simple logic to generate suggestions
    const suggestions = [];

    // 1. Savings Rate Optimization
    const annualIncome = config.monthlyIncome * 12;
    const annualSpend = config.monthlySpend * 12;
    const savingsRate = (annualIncome - annualSpend) / annualIncome;

    if (savingsRate < 0.2) {
        const optimizedSpend = config.monthlySpend * 0.9; // Cut 10%
        const savedAmount = (config.monthlySpend - optimizedSpend) * 12 * 30; // Rough 30y projection
        suggestions.push({
            id: 'cut_spend',
            title: 'Trim the Fat',
            description: 'Reducing monthly spend by 10% could add ~$150k to your portfolio over 10 years.',
            action: 'Reduce Spend',
            impact: '+$150k',
            apply: () => onApplySuggestion({ monthlySpend: optimizedSpend })
        });
    }

    // 2. Income Boost
    if (config.monthlyIncome < 8000) { // Arbitrary threshold
        suggestions.push({
            id: 'income_boost',
            title: 'Side Hustle Impact',
            description: 'Earning just $500 more per month invested at 7% creates massive leverage.',
            action: 'Simulate +$500/mo',
            impact: '+$600k @ 30y',
            apply: () => onApplySuggestion({ monthlyIncome: config.monthlyIncome + 500 })
        });
    }

    // 3. Aggressive Investing
    if (config.annualReturnRate < 0.08) {
        suggestions.push({
            id: 'market_exposure',
            title: 'Optimize Portfolio',
            description: 'Shifting from conservative (5%) to aggressive (8%) allocation changes everything.',
            action: 'Set Return to 8%',
            impact: '2.4x Wealth',
            apply: () => onApplySuggestion({ annualReturnRate: 0.08 })
        });
    }

    if (suggestions.length === 0) return null;

    return (
        <div className="space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-500/[0.05] to-purple-500/[0.05] p-6">
            <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#f6c65b]" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/80">AI Optimizations</h3>
            </div>

            <div className="space-y-3">
                {suggestions.map((s) => (
                    <div key={s.id} className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition-all hover:bg-white/10">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="text-sm font-bold text-white">{s.title}</h4>
                                <p className="mt-1 text-xs text-white/60 max-w-[240px]">{s.description}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-xs font-bold text-[#46ff8a]">{s.impact}</span>
                            </div>
                        </div>
                        <div className="mt-3">
                            <Button
                                size="sm"
                                variant="secondary"
                                className="w-full justify-between text-xs h-8 bg-white/10 hover:bg-white/20 border-0"
                                onClick={s.apply}
                            >
                                {s.action}
                                <ArrowRight size={12} className="opacity-50" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

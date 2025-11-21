
"use client";

import React, { useState } from 'react';
import { SimulationConfig } from '@/lib/simulation';
import { solveForGoal } from '@/lib/solver';
import { Button } from '@/components/ui/button';
import { Target, Zap, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface GoalSolverProps {
    config: SimulationConfig;
    onApplySolution: (changes: Partial<SimulationConfig>) => void;
}

export function GoalSolver({ config, onApplySolution }: GoalSolverProps) {
    const [targetAge, setTargetAge] = useState(50);
    const [targetSpend, setTargetSpend] = useState(config.monthlySpend);
    const [solution, setSolution] = useState<any>(null);

    const handleSolve = () => {
        const result = solveForGoal(config, {
            targetAge,
            targetMonthlySpendInRetirement: targetSpend
        });
        setSolution(result);
    };

    const handleApply = () => {
        if (!solution) return;
        onApplySolution({
            monthlyIncome: Math.max(config.monthlyIncome, solution.requiredMonthlyIncome),
            // If income is fixed, we might need to lower spend instead? 
            // For now, let's assume we adjust Income to match the required savings, 
            // OR we adjust spend if income is capped.
            // Let's just set the implied savings by adjusting income for the simulation.
            monthlySpend: config.monthlySpend // Keep spend same, boost income
        });
        // Actually, better to just show the user what to do.
    };

    return (
        <div className="rounded-3xl border border-[#f6c65b]/30 bg-gradient-to-br from-[#f6c65b]/10 to-black/40 p-6 backdrop-blur-md">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-full bg-[#f6c65b]/20 text-[#f6c65b]">
                    <Target size={18} />
                </div>
                <h3 className="font-bold text-white uppercase tracking-wide text-sm">Auto-Pilot Planner</h3>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="text-xs text-white/60 uppercase tracking-wider">I want to retire at age</label>
                    <div className="flex items-center gap-4 mt-2">
                        <input
                            type="range"
                            min={30}
                            max={80}
                            value={targetAge}
                            onChange={(e) => setTargetAge(Number(e.target.value))}
                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#f6c65b]"
                        />
                        <span className="text-2xl font-bold text-white w-12">{targetAge}</span>
                    </div>
                </div>

                <div>
                    <label className="text-xs text-white/60 uppercase tracking-wider">With monthly spend</label>
                    <div className="flex items-center gap-4 mt-2">
                        <input
                            type="range"
                            min={2000}
                            max={20000}
                            step={500}
                            value={targetSpend}
                            onChange={(e) => setTargetSpend(Number(e.target.value))}
                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#f6c65b]"
                        />
                        <span className="text-xl font-bold text-white w-20">${targetSpend.toLocaleString()}</span>
                    </div>
                </div>

                <Button
                    className="w-full bg-[#f6c65b] text-black hover:bg-[#ffd982] font-bold"
                    onClick={handleSolve}
                >
                    <Zap size={16} className="mr-2" /> Calculate The Path
                </Button>

                {solution && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="pt-4 border-t border-white/10 space-y-3"
                    >
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-white/70">Required Monthly Save</span>
                            <span className="text-xl font-bold text-[#46ff8a]">${solution.requiredMonthlySavings.toFixed(0)}</span>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-sm text-white/70">Current Save</span>
                            <span className="text-sm font-mono text-white">${(config.monthlyIncome - config.monthlySpend).toFixed(0)}</span>
                        </div>

                        <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                            <p className="text-xs text-white/80 leading-relaxed">
                                {solution.requiredMonthlySavings > (config.monthlyIncome - config.monthlySpend)
                                    ? `You need to find an extra $${(solution.requiredMonthlySavings - (config.monthlyIncome - config.monthlySpend)).toFixed(0)}/mo.`
                                    : "You are on track! Stick to the plan."
                                }
                            </p>
                        </div>

                        {solution.requiredMonthlySavings > (config.monthlyIncome - config.monthlySpend) && (
                            <Button
                                variant="secondary"
                                className="w-full text-xs"
                                onClick={() => onApplySolution({ monthlyIncome: config.monthlySpend + solution.requiredMonthlySavings })}
                            >
                                Auto-Adjust Simulation <ArrowRight size={12} className="ml-2" />
                            </Button>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
}

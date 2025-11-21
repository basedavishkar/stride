
"use client";

import React, { useState, useEffect } from 'react';
import { SimulationConfig } from '@/lib/simulation';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Minus, DollarSign, Briefcase, Home, Coffee, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BudgetArchitectProps {
    config: SimulationConfig;
    onUpdate: (newConfig: Partial<SimulationConfig>) => void;
}

type Category = {
    id: string;
    name: string;
    amount: number;
    type: 'income' | 'expense';
    icon: any;
    color: string;
};

const DEFAULT_CATEGORIES: Category[] = [
    { id: 'salary', name: 'Salary', amount: 5000, type: 'income', icon: Briefcase, color: '#46ff8a' },
    { id: 'rent', name: 'Housing', amount: 2000, type: 'expense', icon: Home, color: '#f6c65b' },
    { id: 'lifestyle', name: 'Lifestyle', amount: 1000, type: 'expense', icon: Coffee, color: '#ff7171' },
];

export function BudgetArchitect({ config, onUpdate }: BudgetArchitectProps) {
    const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
    const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');

    // Sync internal state with external config on mount (simplified)
    useEffect(() => {
        // In a real app, we'd parse the config back into categories.
        // For now, we just ensure the totals match roughly if the user hasn't customized yet.
        const totalIncome = categories.filter(c => c.type === 'income').reduce((sum, c) => sum + c.amount, 0);
        const totalExpense = categories.filter(c => c.type === 'expense').reduce((sum, c) => sum + c.amount, 0);

        if (totalIncome !== config.monthlyIncome || totalExpense !== config.monthlySpend) {
            // If external config changed (e.g. from AI), we might want to update, 
            // but for this MVP we'll drive FROM this component.
        }
    }, []);

    const updateCategory = (id: string, amount: number) => {
        const newCategories = categories.map(c => c.id === id ? { ...c, amount } : c);
        setCategories(newCategories);
        broadcastChanges(newCategories);
    };

    const broadcastChanges = (cats: Category[]) => {
        const totalIncome = cats.filter(c => c.type === 'income').reduce((sum, c) => sum + c.amount, 0);
        const totalExpense = cats.filter(c => c.type === 'expense').reduce((sum, c) => sum + c.amount, 0);
        onUpdate({ monthlyIncome: totalIncome, monthlySpend: totalExpense });
    };

    const totalIncome = categories.filter(c => c.type === 'income').reduce((sum, c) => sum + c.amount, 0);
    const totalExpense = categories.filter(c => c.type === 'expense').reduce((sum, c) => sum + c.amount, 0);
    const savings = totalIncome - totalExpense;

    // Calculate "Time Cost"
    // Hourly Wage = Income / 160 (approx working hours)
    const hourlyWage = totalIncome / 160;

    return (
        <div className="rounded-3xl border border-white/10 bg-[#0a0c14] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white">Financial DNA</h3>
                    <p className="text-xs text-white/40">Design your cashflow engine.</p>
                </div>
                <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
                    <TabButton active={activeTab === 'income'} onClick={() => setActiveTab('income')} label="Inflow" />
                    <TabButton active={activeTab === 'expense'} onClick={() => setActiveTab('expense')} label="Outflow" />
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Left: The List */}
                <div className="space-y-4">
                    {categories.filter(c => c.type === activeTab).map((cat) => (
                        <div key={cat.id} className="group flex items-center justify-between rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04]">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/60 group-hover:text-white group-hover:scale-110 transition-all" style={{ color: cat.color }}>
                                    <cat.icon size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">{cat.name}</p>
                                    {cat.type === 'expense' && (
                                        <p className="text-[10px] text-white/40">
                                            Costs <span className="text-white/60">{(cat.amount / hourlyWage).toFixed(1)}h</span> of work/mo
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                                    onClick={() => updateCategory(cat.id, Math.max(0, cat.amount - 100))}
                                >
                                    <Minus size={12} />
                                </button>
                                <div className="w-20 text-right font-mono text-sm font-bold text-white">
                                    ${cat.amount.toLocaleString()}
                                </div>
                                <button
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                                    onClick={() => updateCategory(cat.id, cat.amount + 100)}
                                >
                                    <Plus size={12} />
                                </button>
                            </div>
                        </div>
                    ))}

                    <Button variant="ghost" className="w-full border border-dashed border-white/10 text-white/40 hover:text-white hover:border-white/20">
                        <Plus size={14} className="mr-2" /> Add Category
                    </Button>
                </div>

                {/* Right: The Visualization */}
                <div className="relative flex flex-col items-center justify-center rounded-2xl bg-white/[0.02] p-6">
                    <div className="absolute top-4 right-4 text-right">
                        <p className="text-[10px] uppercase tracking-widest text-white/40">Net Free Cashflow</p>
                        <p className={cn("text-2xl font-bold", savings > 0 ? "text-[#46ff8a]" : "text-red-400")}>
                            {savings > 0 ? '+' : ''}${savings.toLocaleString()}
                        </p>
                    </div>

                    <div className="h-[200px] w-full mt-8">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categories.filter(c => c.type === activeTab)}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="amount"
                                >
                                    {categories.filter(c => c.type === activeTab).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0a0c14', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff' }}
                                    formatter={(value: number) => `$${value.toLocaleString()}`}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-4 text-center">
                        <p className="text-xs text-white/40 max-w-[200px]">
                            {activeTab === 'expense'
                                ? "Your housing is your biggest liability. Reducing it by 10% saves 2.5 years of freedom."
                                : "Diversify your income streams to reduce risk."}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TabButton({ active, onClick, label }: any) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "rounded-lg px-4 py-1.5 text-xs font-medium transition-all",
                active ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white"
            )}
        >
            {label}
        </button>
    );
}

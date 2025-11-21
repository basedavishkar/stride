
"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { SimulationEvent } from '@/lib/simulation';
import { Plus, Trash2, TrendingUp, TrendingDown, Car, Home, Baby, Briefcase } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ControlPanelProps {
    events: SimulationEvent[];
    onAddEvent: (event: SimulationEvent) => void;
    onRemoveEvent: (id: string) => void;
    monthlySpend: number;
    onUpdateSpend: (val: number) => void;
    monthlyIncome: number;
    onUpdateIncome: (val: number) => void;
}

const PRESET_EVENTS = [
    { name: "Buy Tesla", amount: 60000, type: 'one-time', icon: Car, color: 'bg-red-500/20 text-red-400' },
    { name: "Down Payment", amount: 100000, type: 'one-time', icon: Home, color: 'bg-blue-500/20 text-blue-400' },
    { name: "New Kid", amount: 1500, type: 'recurring_expense', icon: Baby, color: 'bg-orange-500/20 text-orange-400' },
    { name: "Promotion", amount: 1000, type: 'recurring_income', icon: Briefcase, color: 'bg-green-500/20 text-green-400' },
];

export function ControlPanel({
    events,
    onAddEvent,
    onRemoveEvent,
    monthlySpend,
    onUpdateSpend,
    monthlyIncome,
    onUpdateIncome
}: ControlPanelProps) {

    const handleAddPreset = (preset: typeof PRESET_EVENTS[0]) => {
        const newEvent: SimulationEvent = {
            id: Math.random().toString(36).substr(2, 9),
            name: preset.name,
            type: preset.type as any,
            amount: preset.amount,
            startAge: 35, // Default to "soon" or current age + 1
            endAge: preset.type.includes('recurring') ? 55 : undefined,
        };
        onAddEvent(newEvent);
    };

    return (
        <div className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">

            {/* Sliders Section */}
            <div className="space-y-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Live Adjustments</h3>

                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-white/70">Monthly Spend</span>
                        <span className="font-mono font-bold text-white">${monthlySpend.toLocaleString()}</span>
                    </div>
                    <input
                        type="range"
                        min={1000}
                        max={20000}
                        step={100}
                        value={monthlySpend}
                        onChange={(e) => onUpdateSpend(parseInt(e.target.value))}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-white outline-none hover:bg-white/20"
                    />
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-white/70">Monthly Income</span>
                        <span className="font-mono font-bold text-white">${monthlyIncome.toLocaleString()}</span>
                    </div>
                    <input
                        type="range"
                        min={2000}
                        max={50000}
                        step={500}
                        value={monthlyIncome}
                        onChange={(e) => onUpdateIncome(parseInt(e.target.value))}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-white outline-none hover:bg-white/20"
                    />
                </div>
            </div>

            {/* Events Section */}
            <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Life Events</h3>

                <div className="grid grid-cols-2 gap-3">
                    {PRESET_EVENTS.map((preset) => (
                        <button
                            key={preset.name}
                            onClick={() => handleAddPreset(preset)}
                            className={cn(
                                "flex flex-col items-center justify-center gap-2 rounded-xl border border-white/5 bg-white/5 p-4 transition-all hover:bg-white/10 active:scale-95",
                                "group"
                            )}
                        >
                            <div className={cn("rounded-full p-2 transition-colors", preset.color)}>
                                <preset.icon size={20} />
                            </div>
                            <span className="text-xs font-medium text-white/80">{preset.name}</span>
                        </button>
                    ))}
                </div>

                {/* Active Events List */}
                {events.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <p className="text-[10px] uppercase text-white/30">Active Scenarios</p>
                        {events.map(event => (
                            <div key={event.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 p-3">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "h-2 w-2 rounded-full",
                                        event.type === 'recurring_income' ? "bg-green-400" : "bg-red-400"
                                    )} />
                                    <div>
                                        <p className="text-sm font-medium text-white">{event.name}</p>
                                        <p className="text-xs text-white/50">
                                            {event.type === 'one-time' ? 'One-time' : 'Monthly'} • ${event.amount.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => onRemoveEvent(event.id)}
                                    className="h-8 w-8 text-white/30 hover:text-white hover:bg-white/10"
                                >
                                    <Trash2 size={14} />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}


"use client";

import React, { useMemo } from 'react';
import { SimulationEvent } from '@/lib/simulation';
import { motion } from 'framer-motion';
import { Car, Home, Baby, Briefcase, Plane, GraduationCap, Heart, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LifeTimelineProps {
    events: SimulationEvent[];
    currentAge: number;
    retirementAge: number;
    onRemoveEvent: (id: string) => void;
}

const EVENT_ICONS: Record<string, any> = {
    'car': Car,
    'tesla': Car,
    'house': Home,
    'home': Home,
    'mortgage': Home,
    'kid': Baby,
    'baby': Baby,
    'child': Baby,
    'job': Briefcase,
    'promotion': Briefcase,
    'travel': Plane,
    'vacation': Plane,
    'school': GraduationCap,
    'college': GraduationCap,
    'wedding': Heart,
    'marriage': Heart,
};

export function LifeTimeline({ events, currentAge, retirementAge, onRemoveEvent }: LifeTimelineProps) {
    // Sort events by age
    const sortedEvents = useMemo(() => {
        return [...events].sort((a, b) => a.startAge - b.startAge);
    }, [events]);

    const getIcon = (name: string) => {
        const lowerName = name.toLowerCase();
        const key = Object.keys(EVENT_ICONS).find(k => lowerName.includes(k));
        return key ? EVENT_ICONS[key] : AlertCircle;
    };

    return (
        <div className="relative mt-8 w-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-6">
            <h3 className="mb-6 text-xs font-bold uppercase tracking-widest text-white/40">Life Timeline</h3>

            <div className="relative h-24 w-full">
                {/* The Line */}
                <div className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-gradient-to-r from-white/5 via-white/20 to-white/5" />

                {/* Current Age Marker */}
                <div className="absolute left-[5%] top-1/2 -translate-y-1/2">
                    <div className="flex flex-col items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-white shadow-[0_0_10px_white]" />
                        <span className="text-[10px] font-bold text-white">Now ({currentAge})</span>
                    </div>
                </div>

                {/* Retirement Marker */}
                <div className="absolute left-[85%] top-1/2 -translate-y-1/2">
                    <div className="flex flex-col items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-[#f6c65b] shadow-[0_0_10px_#f6c65b]" />
                        <span className="text-[10px] font-bold text-[#f6c65b]">Retire ({retirementAge})</span>
                    </div>
                </div>

                {/* Events */}
                {sortedEvents.map((event, i) => {
                    // Simple linear interpolation for position (assuming range 20 to 90)
                    // This is a rough approximation for visual flair
                    const range = 90 - currentAge;
                    const position = Math.max(5, Math.min(95, 5 + ((event.startAge - currentAge) / range) * 80));

                    const Icon = getIcon(event.name);

                    return (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="absolute top-1/2 -translate-y-1/2 cursor-pointer group"
                            style={{ left: `${position}%` }}
                            onClick={() => onRemoveEvent(event.id)}
                        >
                            <div className="relative flex flex-col items-center">
                                {/* Tooltip */}
                                <div className="absolute bottom-full mb-3 opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none whitespace-nowrap">
                                    <div className="rounded-lg border border-white/10 bg-black/80 px-3 py-2 backdrop-blur-md">
                                        <p className="text-xs font-bold text-white">{event.name}</p>
                                        <p className="text-[10px] text-white/60">Age {event.startAge} • ${event.amount.toLocaleString()}</p>
                                        <p className="mt-1 text-[9px] text-red-400 uppercase tracking-wider">Click to remove</p>
                                    </div>
                                </div>

                                {/* Node */}
                                <div className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0a0c14] shadow-lg transition-transform hover:scale-125",
                                    event.type === 'recurring_income' ? "text-green-400" : "text-white"
                                )}>
                                    <Icon size={14} />
                                </div>

                                {/* Connecting Line */}
                                <div className="mt-2 h-4 w-[1px] bg-white/20" />
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

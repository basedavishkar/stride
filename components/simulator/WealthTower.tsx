
"use client";

import React, { useMemo, useState } from 'react';
import { YearlyResult } from '@/lib/simulation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface WealthTowerProps {
    data: YearlyResult[];
    currentAge: number;
    retirementAge: number;
    label?: string;
}

export function WealthTower({ data, currentAge, retirementAge, label = "Retirement Age" }: WealthTowerProps) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const maxNetWorth = useMemo(() => Math.max(...data.map(d => d.netWorth)), [data]);
    const fiNumber = (data[0]?.yearlySpend || 0) * 25; // 4% rule
    const fiHeightPercent = Math.min(100, (fiNumber / maxNetWorth) * 100);

    // Helper to format large currency
    const formatCurrency = (val: number) => {
        if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
        if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
        return `$${val.toFixed(0)}`;
    };

    return (
        <div className="relative h-[450px] w-full rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.02] to-black/40 p-6 backdrop-blur-xl shadow-2xl">

            {/* Dynamic Header Stats */}
            <div className="absolute left-6 top-6 z-20 flex flex-col gap-1">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2"
                >
                    <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">
                        {hoveredIndex !== null ? "Projected Net Worth" : "Terminal Net Worth"}
                    </h3>
                </motion.div>

                <div className="flex items-baseline gap-3">
                    <motion.p
                        key={hoveredIndex !== null ? hoveredIndex : 'total'}
                        initial={{ opacity: 0.5, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="font-display text-4xl font-bold text-white tracking-tight md:text-5xl"
                    >
                        {hoveredIndex !== null
                            ? formatCurrency(data[hoveredIndex].netWorth)
                            : formatCurrency(data[data.length - 1].netWorth)
                        }
                    </motion.p>
                    <p className="text-sm font-medium text-white/40">
                        at Age {hoveredIndex !== null ? data[hoveredIndex].age : data[data.length - 1].age}
                    </p>
                </div>

                {/* Contextual Badge */}
                <AnimatePresence>
                    {hoveredIndex !== null && data[hoveredIndex].isRetireable && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="mt-2 flex items-center gap-2 rounded-full border border-[#46ff8a]/20 bg-[#46ff8a]/10 px-3 py-1 w-fit"
                        >
                            <div className="h-1.5 w-1.5 rounded-full bg-[#46ff8a] animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-wide text-[#46ff8a]">FI Achieved</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* FI Target Line */}
            <div
                className="absolute left-0 right-0 z-10 border-t border-dashed border-[#46ff8a]/30 pointer-events-none"
                style={{ bottom: `${fiHeightPercent}%`, transition: 'bottom 0.5s ease-out' }}
            >
                <div className="absolute right-4 -top-3 bg-[#0a0c14] px-2 text-[10px] font-medium text-[#46ff8a]/60">
                    FI Target: {formatCurrency(fiNumber)}
                </div>
            </div>

            {/* The Chart */}
            <div className="flex h-full items-end justify-between gap-[1px] pt-24 pb-2">
                {data.map((year, i) => {
                    const heightPercent = Math.max(2, (year.netWorth / maxNetWorth) * 100);
                    const isRetirement = year.age === retirementAge;
                    const isHovered = hoveredIndex === i;
                    const isFuture = i > 0; // Assuming index 0 is "now"

                    return (
                        <div
                            key={year.age}
                            className="group relative flex h-full w-full flex-col justify-end cursor-crosshair"
                            onMouseEnter={() => setHoveredIndex(i)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            {/* The Bar */}
                            <motion.div
                                layoutId={`bar-${year.age}`}
                                className={cn(
                                    "w-full rounded-t-[1px] transition-colors duration-200",
                                    isRetirement ? "bg-[#f6c65b] shadow-[0_0_20px_rgba(246,198,91,0.4)] z-10" : "bg-white/10",
                                    isHovered ? "bg-white shadow-[0_0_25px_rgba(255,255,255,0.4)] z-20" : "group-hover:bg-white/20",
                                    year.netWorth < 0 ? "bg-red-500/40" : ""
                                )}
                                initial={{ height: 0 }}
                                animate={{ height: `${heightPercent}%` }}
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />

                            {/* X-Axis Labels (Smart Density) */}
                            {year.age % 5 === 0 && (
                                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-medium text-white/20 group-hover:text-white transition-colors">
                                    {year.age}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

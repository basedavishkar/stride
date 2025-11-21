
"use client";

import React from 'react';
import { HealthScore } from '@/lib/scoring';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Shield, Zap } from 'lucide-react';

interface HealthDashboardProps {
    score: HealthScore;
}

export function HealthDashboard({ score }: HealthDashboardProps) {
    return (
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0a0c14] to-black p-6 shadow-2xl">
            {/* Background Glow */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#f6c65b]/10 blur-[80px]" />

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
                {/* Main Score Circle */}
                <div className="flex flex-col items-center justify-center shrink-0">
                    <div className="relative flex h-48 w-48 items-center justify-center rounded-full border-4 border-white/5 bg-black/50 shadow-[0_0_40px_rgba(246,198,91,0.15)]">
                        <svg className="absolute inset-0 h-full w-full -rotate-90 transform">
                            <circle
                                cx="96"
                                cy="96"
                                r="84"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                className="text-white/5"
                            />
                            <motion.circle
                                cx="96"
                                cy="96"
                                r="84"
                                stroke="#f6c65b"
                                strokeWidth="8"
                                fill="transparent"
                                strokeDasharray={527}
                                strokeDashoffset={527 - (527 * score.totalScore) / 100}
                                strokeLinecap="round"
                                initial={{ strokeDashoffset: 527 }}
                                animate={{ strokeDashoffset: 527 - (527 * score.totalScore) / 100 }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                        </svg>
                        <div className="flex flex-col items-center">
                            <span className="text-5xl font-bold text-white tracking-tighter">{score.totalScore}</span>
                            <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">Financial DNA</span>
                        </div>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                    <MetricCard
                        icon={TrendingUp}
                        label="Savings Power"
                        value={score.metrics.savingsRate}
                        color="text-[#46ff8a]"
                    />
                    <MetricCard
                        icon={Shield}
                        label="Safety Net"
                        value={score.metrics.runway}
                        color="text-blue-400"
                    />
                    <MetricCard
                        icon={Zap}
                        label="Freedom Velocity"
                        value={score.metrics.freedom}
                        color="text-purple-400"
                    />
                    <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-5 h-full">
                        <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">Next Milestone</p>
                        <p className="text-sm font-bold text-white leading-snug">{score.nextMilestone}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ icon: Icon, label, value, color }: any) {
    return (
        <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:bg-white/[0.04]">
            <div className="flex items-center justify-between mb-2">
                <Icon size={18} className={color} />
                <span className={`text-sm font-bold ${color}`}>{value}/100</span>
            </div>
            <p className="text-[10px] uppercase tracking-widest text-white/40">{label}</p>
            <div className="mt-2 h-1 w-full rounded-full bg-white/5">
                <motion.div
                    className={`h-full rounded-full ${color.replace('text-', 'bg-')}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                />
            </div>
        </div>
    );
}

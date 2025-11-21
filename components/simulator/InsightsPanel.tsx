
"use client";

import React from 'react';
import { Insight } from '@/lib/insights';
import { AlertTriangle, CheckCircle2, Lightbulb, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InsightsPanelProps {
    insights: Insight[];
}

export function InsightsPanel({ insights }: InsightsPanelProps) {
    if (insights.length === 0) return null;

    return (
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500">
                    <Lightbulb size={14} className="text-white" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-white/80">AI Financial Architect</h3>
            </div>

            <div className="space-y-3">
                {insights.map((insight) => (
                    <div
                        key={insight.id}
                        className={cn(
                            "relative overflow-hidden rounded-xl border p-4 transition-all hover:bg-white/[0.02]",
                            insight.type === 'warning' ? "border-red-500/20 bg-red-500/[0.05]" :
                                insight.type === 'success' ? "border-green-500/20 bg-green-500/[0.05]" :
                                    insight.type === 'opportunity' ? "border-blue-500/20 bg-blue-500/[0.05]" :
                                        "border-white/10 bg-white/[0.02]"
                        )}
                    >
                        <div className="flex items-start gap-3">
                            <div className={cn(
                                "mt-0.5 rounded-full p-1",
                                insight.type === 'warning' ? "bg-red-500/20 text-red-400" :
                                    insight.type === 'success' ? "bg-green-500/20 text-green-400" :
                                        insight.type === 'opportunity' ? "bg-blue-500/20 text-blue-400" :
                                            "bg-white/10 text-white/60"
                            )}>
                                {insight.type === 'warning' && <AlertTriangle size={14} />}
                                {insight.type === 'success' && <CheckCircle2 size={14} />}
                                {insight.type === 'opportunity' && <TrendingUp size={14} />}
                                {insight.type === 'neutral' && <Lightbulb size={14} />}
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-white">{insight.title}</p>
                                    {insight.impact && (
                                        <span className={cn(
                                            "text-[10px] font-bold uppercase tracking-wider",
                                            insight.type === 'warning' ? "text-red-400" :
                                                insight.type === 'success' ? "text-green-400" :
                                                    "text-white/40"
                                        )}>
                                            {insight.impact}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs leading-relaxed text-white/60">{insight.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

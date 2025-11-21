
"use client";

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { ChatInterface } from '@/components/ai/ChatInterface';
import { SimulationConfig, SimulationEvent } from '@/lib/simulation';

import { useSimulationData } from '@/lib/hooks/useSimulationData';

export default function AdvisorPage() {
    const { config, events, isLoading } = useSimulationData();

    if (isLoading) return null;

    if (!config) {
        return (
            <div className="flex min-h-screen bg-[#0a0c14] text-white">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <p className="text-white/40">Please set up your simulation first.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#0a0c14] text-white">
            <Sidebar />
            <div className="flex-1 p-8 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Background Ambience */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

                <div className="z-10 w-full max-w-4xl space-y-8">
                    <div className="text-center space-y-2">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
                            AI Financial Advisor
                        </h1>
                        <p className="text-white/60 max-w-lg mx-auto">
                            Your personal wealth architect. Ask complex questions about your future, test market conditions, and get actionable advice.
                        </p>
                    </div>

                    <ChatInterface config={config} events={events} />
                </div>
            </div>
        </div>
    );
}

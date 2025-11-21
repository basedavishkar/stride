"use client";

import React, { useMemo } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { runSimulation, SimulationConfig } from '@/lib/simulation';
import { runMonteCarloSimulation } from '@/lib/monte-carlo';
import { Button } from '@/components/ui/button';
import { Download, Printer, Share2, Shield, TrendingUp, Zap } from 'lucide-react';

import { useSimulationData } from '@/lib/hooks/useSimulationData';

export default function ExecutiveReportPage() {
    const { config, events, isLoading } = useSimulationData();



    const results = useMemo(() => runSimulation(config, events), [config, events]);
    const monteCarloResults = useMemo(() => runMonteCarloSimulation(config, events, 500), [config, events]);

    const finalNetWorth = results[results.length - 1]?.netWorth || 0;
    const freedomAge = results.find(r => r.isRetireable)?.age || 'Never';
    const yearsToFreedom = typeof freedomAge === 'number' ? freedomAge - config.currentAge : '∞';
    const savingsRate = ((config.monthlyIncome - config.monthlySpend) / config.monthlyIncome * 100).toFixed(1);

    const handlePrint = () => window.print();

    if (isLoading) return <div className="flex h-screen items-center justify-center bg-[#0a0c14] text-white">Loading Report...</div>;

    return (
        <div className="flex h-screen bg-[#0a0c14] text-white print:bg-white print:text-black overflow-hidden">
            <div className="print:hidden">
                <Sidebar />
            </div>

            <main className="flex-1 overflow-y-auto ml-64 print:ml-0">
                <div className="container mx-auto px-8 py-12 max-w-4xl">

                    {/* Header - No Print */}
                    <div className="flex items-center justify-between mb-12 print:hidden">
                        <div>
                            <h1 className="text-4xl font-bold text-white">Executive Report</h1>
                            <p className="text-white/60 mt-2">Your comprehensive financial analysis</p>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="secondary" onClick={handlePrint} className="bg-white/10 text-white hover:bg-white/20 border-none">
                                <Printer size={16} className="mr-2" /> Print
                            </Button>
                            <Button className="bg-[#f6c65b] text-black hover:bg-[#ffd982]">
                                <Download size={16} className="mr-2" /> Download PDF
                            </Button>
                        </div>
                    </div>

                    {/* Report Content */}
                    <div className="space-y-12">

                        {/* Cover */}
                        <div className="text-center py-20 border-b-2 border-white/10 print:border-gray-200">
                            <div className="inline-block px-4 py-1 bg-[#f6c65b] text-black text-xs font-bold uppercase tracking-wide rounded-full mb-6">
                                Confidential
                            </div>
                            <h2 className="text-5xl font-bold mb-4 text-white print:text-black">Financial Independence Plan</h2>
                            <p className="text-xl text-white/60 print:text-gray-600">Prepared for: {config.currentAge}-Year-Old Professional</p>
                            <p className="text-sm text-white/40 print:text-gray-400 mt-8">
                                Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>

                        {/* Executive Summary */}
                        <section>
                            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white print:text-black">
                                <Zap className="text-[#f6c65b]" size={28} />
                                Executive Summary
                            </h3>
                            <div className="grid md:grid-cols-3 gap-6">
                                <div className="p-6 rounded-xl bg-[#f6c65b]/10 border border-[#f6c65b]/20 print:bg-orange-50 print:border-orange-200">
                                    <p className="text-sm text-[#f6c65b] uppercase tracking-wide mb-2">Freedom Date</p>
                                    <p className="text-4xl font-bold text-white print:text-black">
                                        {typeof freedomAge === 'number' ? `Age ${freedomAge}` : 'TBD'}
                                    </p>
                                    <p className="text-sm text-white/40 print:text-gray-500 mt-2">In {yearsToFreedom} years</p>
                                </div>
                                <div className="p-6 rounded-xl bg-white/[0.02] border border-white/10 print:bg-green-50 print:border-green-200">
                                    <p className="text-sm text-white/60 print:text-gray-600 uppercase tracking-wide mb-2">Target Net Worth</p>
                                    <p className="text-4xl font-bold text-white print:text-black">
                                        ${(finalNetWorth / 1000000).toFixed(2)}M
                                    </p>
                                    <p className="text-sm text-white/40 print:text-gray-500 mt-2">At retirement</p>
                                </div>
                                <div className="p-6 rounded-xl bg-white/[0.02] border border-white/10 print:bg-blue-50 print:border-blue-200">
                                    <p className="text-sm text-white/60 print:text-gray-600 uppercase tracking-wide mb-2">Savings Rate</p>
                                    <p className="text-4xl font-bold text-white print:text-black">{savingsRate}%</p>
                                    <p className="text-sm text-white/40 print:text-gray-500 mt-2">Of gross income</p>
                                </div>
                            </div>
                        </section>

                        {/* Risk Analysis */}
                        <section className="break-inside-avoid">
                            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white print:text-black">
                                <Shield className="text-blue-500" size={28} />
                                Risk Analysis (Monte Carlo)
                            </h3>
                            <div className="p-8 rounded-xl bg-white/[0.02] border border-white/10 print:bg-gray-50 print:border-gray-200">
                                <div className="grid md:grid-cols-3 gap-8 mb-8">
                                    <div>
                                        <p className="text-xs text-white/40 print:text-gray-500 uppercase tracking-wide mb-2">Success Rate</p>
                                        <p className="text-3xl font-bold text-[#46ff8a] print:text-green-600">
                                            {monteCarloResults.successRate.toFixed(1)}%
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-white/40 print:text-gray-500 uppercase tracking-wide mb-2">Worst Case</p>
                                        <p className="text-3xl font-bold text-red-500 print:text-red-600">
                                            ${(monteCarloResults.worstCaseNetWorth / 1000000).toFixed(2)}M
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-white/40 print:text-gray-500 uppercase tracking-wide mb-2">Best Case</p>
                                        <p className="text-3xl font-bold text-blue-400 print:text-blue-600">
                                            ${(monteCarloResults.bestCaseNetWorth / 1000000).toFixed(2)}M
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm text-white/60 print:text-gray-600 leading-relaxed">
                                    Based on 500 market simulations, your plan has a <strong>{monteCarloResults.successRate.toFixed(1)}%</strong> probability
                                    of success. Even in the worst-case scenario (market crash), you are projected to have <strong>${(monteCarloResults.worstCaseNetWorth / 1000000).toFixed(2)}M</strong>.
                                </p>
                            </div>
                        </section>

                        {/* Action Items */}
                        <section className="break-inside-avoid">
                            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white print:text-black">
                                <TrendingUp className="text-[#46ff8a]" size={28} />
                                30-Day Action Plan
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { title: "Automate Savings", description: "Set up automatic transfers to investment accounts on payday. Remove the decision fatigue.", impact: "High" },
                                    { title: "Audit Subscriptions", description: "Cancel unused services. The average American wastes $273/month on forgotten subscriptions.", impact: "Medium" },
                                    { title: "Optimize Tax Accounts", description: "Max out your 401(k) and Roth IRA. Tax-advantaged growth is free money.", impact: "High" },
                                    { title: "Negotiate Insurance", description: "Get 3 quotes for auto/home insurance. Most people overpay by 30%.", impact: "Low" }
                                ].map((action, i) => (
                                    <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-colors print:bg-white print:border-gray-200">
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#f6c65b] text-black flex items-center justify-center font-bold text-sm">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <h4 className="font-bold text-white print:text-black">{action.title}</h4>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${action.impact === 'High' ? 'bg-red-500/20 text-red-400 print:bg-red-100 print:text-red-700' : action.impact === 'Medium' ? 'bg-[#f6c65b]/20 text-[#f6c65b] print:bg-yellow-100 print:text-yellow-700' : 'bg-white/10 text-white/60 print:bg-gray-100 print:text-gray-700'}`}>
                                                    {action.impact} Impact
                                                </span>
                                            </div>
                                            <p className="text-sm text-white/60 print:text-gray-600">{action.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Footer */}
                        <div className="text-center pt-12 border-t border-white/10 print:border-gray-200 print:break-before-page">
                            <p className="text-xs text-white/40 print:text-gray-400 mb-2">
                                This report is for illustrative purposes only and does not constitute financial advice.
                            </p>
                            <p className="text-xs text-white/40 print:text-gray-400">
                                Generated by <strong>Stride</strong> · The Wealth Operating System
                            </p>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}

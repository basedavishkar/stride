"use client";

import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSimulationData } from '@/lib/hooks/useSimulationData';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
    const { config, saveConfig, isLoading, user } = useSimulationData();
    const supabase = createClient();
    const router = useRouter();

    if (isLoading) return null;

    const handleUpdate = (key: string, value: string) => {
        const num = parseFloat(value);
        if (!isNaN(num)) {
            // Convert percentage to decimal (e.g. 7 -> 0.07)
            saveConfig({ ...config, [key]: num / 100 });
        }
    };

    const handleDeleteData = async () => {
        if (confirm("Are you sure? This will wipe all your data.")) {
            localStorage.clear();
            if (user) {
                await supabase.from('simulations').delete().eq('user_id', user.id);
            }
            window.location.href = '/';
        }
    };

    return (
        <div className="flex h-screen bg-[#0a0c14] text-white overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto ml-64">
                <div className="mx-auto max-w-2xl space-y-8 p-8">
                    <div>
                        <h1 className="text-2xl font-bold">Settings</h1>
                        <p className="text-white/60">Manage your account and global simulation preferences.</p>
                    </div>

                    <div className="space-y-6">
                        <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                            <h2 className="text-lg font-semibold">Global Assumptions</h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Inflation Rate (%)"
                                    defaultValue={(config.inflationRate * 100).toFixed(1)}
                                    onBlur={(e) => handleUpdate('inflationRate', e.target.value)}
                                />
                                <Input
                                    label="Annual Return Rate (%)"
                                    defaultValue={(config.annualReturnRate * 100).toFixed(1)}
                                    onBlur={(e) => handleUpdate('annualReturnRate', e.target.value)}
                                />
                            </div>
                            <p className="text-xs text-white/40">These defaults apply to all new scenarios unless overridden.</p>
                        </section>

                        <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                            <h2 className="text-lg font-semibold">Account</h2>
                            <div className="space-y-4">
                                <Input label="Email" value={user?.email || 'Guest'} disabled />
                                {user && <Button variant="secondary">Reset Password</Button>}
                            </div>
                        </section>

                        <section className="space-y-4 rounded-2xl border border-red-500/10 bg-red-500/[0.02] p-6">
                            <h2 className="text-lg font-semibold text-red-400">Danger Zone</h2>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">Delete all data</p>
                                    <p className="text-xs text-white/40">Clear all local storage and reset simulations.</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    className="text-red-400 hover:bg-red-500/10"
                                    onClick={handleDeleteData}
                                >
                                    Delete
                                </Button>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}

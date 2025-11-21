
"use client";

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { useSimulationData } from '@/lib/hooks/useSimulationData';
import { RefreshCw } from 'lucide-react';
import { store, Asset } from '@/lib/store';

export default function AssetsPage() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newAsset, setNewAsset] = useState<Partial<Asset>>({ type: 'investment' });

    const { saveConfig, config } = useSimulationData();

    useEffect(() => {
        loadAssets();
    }, []);

    const loadAssets = async () => {
        const data = await store.getAssets();
        setAssets(data);
    };

    // ... (handleSave and handleDelete remain the same)

    const handleSave = async () => {
        if (!newAsset.name || !newAsset.value) return;

        const asset: Asset = {
            id: crypto.randomUUID(),
            name: newAsset.name,
            type: newAsset.type as any,
            value: Number(newAsset.value),
            interestRate: newAsset.interestRate ? Number(newAsset.interestRate) : undefined
        };

        await store.saveAsset(asset);
        setIsModalOpen(false);
        setNewAsset({ type: 'investment' });
        loadAssets();
    };

    const handleDelete = async (id: string) => {
        await store.deleteAsset(id);
        loadAssets();
    };

    const totalAssets = assets.filter(a => a.type !== 'debt').reduce((sum, a) => sum + a.value, 0);
    const totalLiabilities = assets.filter(a => a.type === 'debt').reduce((sum, a) => sum + a.value, 0);
    const netWorth = totalAssets - totalLiabilities;

    const liquidAssets = assets
        .filter(a => a.type === 'cash' || a.type === 'investment' || a.type === 'crypto')
        .reduce((sum, a) => sum + a.value, 0);

    const handleSync = () => {
        if (confirm(`Update your simulation starting savings to $${liquidAssets.toLocaleString()}?`)) {
            saveConfig({ ...config, currentSavings: liquidAssets });
        }
    };

    return (
        <div className="flex h-screen bg-[#0a0c14] text-white overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto ml-64">
                <div className="mx-auto max-w-4xl space-y-8 p-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">Assets & Liabilities</h1>
                            <p className="text-white/60">Track your net worth components.</p>
                        </div>
                        <Button className="gap-2" onClick={() => setIsModalOpen(true)}>
                            <Plus size={16} />
                            Add Item
                        </Button>
                    </div>

                    {/* Net Worth Summary */}
                    <div className="grid gap-4 sm:grid-cols-4">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                            <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Total Assets</p>
                            <p className="mt-1 text-2xl font-bold text-[#46ff8a]">+${totalAssets.toLocaleString()}</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                            <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Total Liabilities</p>
                            <p className="mt-1 text-2xl font-bold text-red-400">-${totalLiabilities.toLocaleString()}</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                            <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Net Worth</p>
                            <p className="mt-1 text-2xl font-bold text-white">${netWorth.toLocaleString()}</p>
                        </div>

                        {/* Sync Card */}
                        <div className="rounded-2xl border border-[#f6c65b]/20 bg-[#f6c65b]/10 p-5 flex flex-col justify-between">
                            <div>
                                <p className="text-[10px] font-medium uppercase tracking-widest text-[#f6c65b]">Liquid Capital</p>
                                <p className="mt-1 text-xl font-bold text-white">${liquidAssets.toLocaleString()}</p>
                            </div>
                            <button
                                onClick={handleSync}
                                className="mt-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#f6c65b] hover:text-white transition-colors"
                            >
                                <RefreshCw size={12} /> Sync to Plan
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-8 md:grid-cols-2">
                        {/* Assets List */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold uppercase tracking-widest text-white/40">Assets</h2>
                            <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                                {assets.filter(a => a.type !== 'debt').length === 0 ? (
                                    <div className="p-8 text-center text-sm text-white/40">No assets added yet.</div>
                                ) : (
                                    <table className="w-full text-sm">
                                        <thead className="bg-white/5 text-left text-xs uppercase text-white/40">
                                            <tr>
                                                <th className="px-4 py-3 font-medium">Name</th>
                                                <th className="px-4 py-3 font-medium">Type</th>
                                                <th className="px-4 py-3 font-medium text-right">Value</th>
                                                <th className="w-8"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {assets.filter(a => a.type !== 'debt').map(asset => (
                                                <tr key={asset.id} className="group hover:bg-white/[0.02]">
                                                    <td className="px-4 py-3 font-medium">{asset.name}</td>
                                                    <td className="px-4 py-3 text-white/60 capitalize">{asset.type}</td>
                                                    <td className="px-4 py-3 text-right font-mono">${asset.value.toLocaleString()}</td>
                                                    <td className="px-2 text-right">
                                                        <button onClick={() => handleDelete(asset.id)} className="text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>

                        {/* Liabilities List */}
                        <div className="space-y-4">
                            <h2 className="text-sm font-bold uppercase tracking-widest text-white/40">Liabilities</h2>
                            <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                                {assets.filter(a => a.type === 'debt').length === 0 ? (
                                    <div className="p-8 text-center text-sm text-white/40">No liabilities added yet.</div>
                                ) : (
                                    <table className="w-full text-sm">
                                        <thead className="bg-white/5 text-left text-xs uppercase text-white/40">
                                            <tr>
                                                <th className="px-4 py-3 font-medium">Name</th>
                                                <th className="px-4 py-3 font-medium">Rate</th>
                                                <th className="px-4 py-3 font-medium text-right">Balance</th>
                                                <th className="w-8"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {assets.filter(a => a.type === 'debt').map(asset => (
                                                <tr key={asset.id} className="group hover:bg-white/[0.02]">
                                                    <td className="px-4 py-3 font-medium">{asset.name}</td>
                                                    <td className="px-4 py-3 text-white/60">{asset.interestRate}%</td>
                                                    <td className="px-4 py-3 text-right font-mono text-red-400">${asset.value.toLocaleString()}</td>
                                                    <td className="px-2 text-right">
                                                        <button onClick={() => handleDelete(asset.id)} className="text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Item">
                <div className="space-y-4">
                    <Input
                        label="Name"
                        placeholder="e.g. Tesla Model 3"
                        value={newAsset.name || ''}
                        onChange={e => setNewAsset({ ...newAsset, name: e.target.value })}
                    />

                    <div className="space-y-2">
                        <label className="block text-[11px] uppercase tracking-[0.12em] text-white/60">Type</label>
                        <select
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#f6c65b]/30"
                            value={newAsset.type}
                            onChange={e => setNewAsset({ ...newAsset, type: e.target.value as any })}
                        >
                            <option value="cash">Cash</option>
                            <option value="investment">Investment</option>
                            <option value="property">Property</option>
                            <option value="crypto">Crypto</option>
                            <option value="debt">Debt / Loan</option>
                        </select>
                    </div>

                    <Input
                        label="Value"
                        type="number"
                        placeholder="0.00"
                        value={newAsset.value || ''}
                        onChange={e => setNewAsset({ ...newAsset, value: parseFloat(e.target.value) || 0 })}
                    />

                    {newAsset.type === 'debt' && (
                        <Input
                            label="Interest Rate (%)"
                            type="number"
                            placeholder="4.5"
                            value={newAsset.interestRate || ''}
                            onChange={e => setNewAsset({ ...newAsset, interestRate: parseFloat(e.target.value) || 0 })}
                        />
                    )}

                    <Button className="w-full mt-4" onClick={handleSave}>Save Item</Button>
                </div>
            </Modal>
        </div >
    );
}

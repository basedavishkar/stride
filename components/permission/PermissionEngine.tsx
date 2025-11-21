"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, DollarSign, ShoppingBag, Coffee, Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import confetti from 'canvas-confetti';

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export function PermissionEngine() {
    const [step, setStep] = useState<'input' | 'analyzing' | 'result'>('input');
    const [item, setItem] = useState('');
    const [price, setPrice] = useState('');
    const [savageMode, setSavageMode] = useState(false);
    const [result, setResult] = useState<{ decision: string; message: string; reason: string } | null>(null);

    const [dailyBudget, setDailyBudget] = useState(50);
    const [spentToday, setSpentToday] = useState(0);
    const supabase = createClientComponentClient();

    useEffect(() => {
        const fetchBudget = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const { data: simulation } = await supabase
                    .from('simulations')
                    .select('*')
                    .eq('user_id', session.user.id)
                    .single();

                if (simulation) {
                    const disposable = simulation.monthly_income - simulation.monthly_spend;
                    setDailyBudget(Math.max(10, disposable / 30));
                }
            }
        };
        fetchBudget();
    }, [supabase]);

    const handleCheck = async () => {
        if (!item || !price) return;
        setStep('analyzing');

        const isMock = document.cookie.includes('mock_session=true');

        try {
            const response = await fetch('/api/permission', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-mock-session': isMock ? 'true' : 'false'
                },
                body: JSON.stringify({
                    item,
                    price: parseFloat(price),
                    savageMode
                })
            });

            const data = await response.json();
            setResult(data);

            if (data.decision === 'APPROVED') {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#46ff8a', '#ffffff']
                });
            }

            setStep('result');
        } catch (error) {
            console.error('Error checking permission:', error);
            setStep('input'); // Go back on error
        }
    };

    const reset = () => {
        setItem('');
        setPrice('');
        setStep('input');
        setResult(null);
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <AnimatePresence mode="wait">
                {step === 'input' && (
                    <motion.div
                        key="input"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-[#0a0c14] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
                    >
                        {/* Savage Mode Toggle */}
                        <div className="absolute top-4 right-4">
                            <button
                                onClick={() => setSavageMode(!savageMode)}
                                className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border transition-all ${savageMode ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-white/5 border-white/10 text-white/40'}`}
                            >
                                {savageMode ? '🔥 Savage' : '🛡️ Safe'}
                            </button>
                        </div>

                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">Can I buy this?</h2>
                            <p className="text-white/40 text-sm">Outsource your guilt. Let us decide.</p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-white/40">What is it?</label>
                                <Input
                                    placeholder="e.g. Iced Latte, New Shoes..."
                                    value={item}
                                    onChange={(e) => setItem(e.target.value)}
                                    className="bg-white/5 border-white/10 text-lg h-14 rounded-xl text-center placeholder:text-white/20"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-white/40">Price</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                                    <Input
                                        type="number"
                                        placeholder="0.00"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        className="bg-white/5 border-white/10 text-3xl h-20 rounded-xl text-center pl-8 font-bold text-white placeholder:text-white/10"
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={handleCheck}
                                className={`w-full h-16 text-lg font-bold rounded-xl mt-4 transition-all ${savageMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-white text-black hover:bg-white/90'}`}
                            >
                                {savageMode ? 'Roast My Purchase' : 'Check Permission'}
                            </Button>
                        </div>

                        <div className="mt-6 text-center">
                            <p className="text-xs text-white/30">
                                Daily Safe Spend: <span className="text-white/60">${(dailyBudget - spentToday).toFixed(2)} remaining</span>
                            </p>
                        </div>
                    </motion.div>
                )}

                {step === 'analyzing' && (
                    <motion.div
                        key="analyzing"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="flex flex-col items-center justify-center h-[400px]"
                    >
                        <div className="relative">
                            <div className={`h-24 w-24 rounded-full border-4 border-t-transparent animate-spin ${savageMode ? 'border-red-500' : 'border-[#46ff8a]'}`} />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-2xl">{savageMode ? '😈' : '🤔'}</span>
                            </div>
                        </div>
                        <p className="mt-8 text-white/60 font-medium animate-pulse">
                            {savageMode ? 'Judging your life choices...' : 'Consulting the budget gods...'}
                        </p>
                    </motion.div>
                )}

                {step === 'result' && result && (
                    <motion.div
                        key="result"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`relative overflow-hidden rounded-3xl p-8 shadow-2xl text-center ${result.decision === 'APPROVED' ? 'bg-[#46ff8a] text-black' : 'bg-red-500 text-white'}`}
                    >
                        <div className="relative z-10">
                            <div className="flex justify-center mb-6">
                                <div className={`h-24 w-24 rounded-full flex items-center justify-center ${result.decision === 'APPROVED' ? 'bg-black/10' : 'bg-white/20'}`}>
                                    {result.decision === 'APPROVED' ? <Check size={48} /> : <X size={48} />}
                                </div>
                            </div>

                            <h2 className="text-4xl font-black mb-4 uppercase tracking-tight">
                                {result.decision === 'APPROVED' ? "TREAT YOURSELF" : "ABSOLUTELY NOT"}
                            </h2>

                            <p className={`text-lg font-medium mb-2 ${result.decision === 'APPROVED' ? 'text-black/80' : 'text-white/90'}`}>
                                "{result.message}"
                            </p>

                            <p className={`text-xs uppercase tracking-widest opacity-60 mb-8`}>
                                {result.reason}
                            </p>

                            <Button
                                onClick={reset}
                                className={`w-full h-14 font-bold rounded-xl ${result.decision === 'APPROVED' ? 'bg-black text-white hover:bg-black/80' : 'bg-white text-red-500 hover:bg-white/90'}`}
                            >
                                Check Something Else
                            </Button>
                        </div>

                        {/* Background Texture */}
                        <div className="absolute inset-0 opacity-10 pointer-events-none"
                            style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

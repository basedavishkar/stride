"use client";

import React, { useState } from 'react';
import { Navbar } from '@/components/ui/navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, CreditCard, Lock, ShieldCheck, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handlePayment = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate Stripe processing
        setTimeout(() => {
            setIsLoading(false);
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#f6c65b', '#ffffff']
            });
            alert("Welcome to Stride Pro! (This is a demo payment)");
            router.push('/simulator');
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-[#0a0c14] text-white selection:bg-[#f6c65b] selection:text-black">
            <Navbar />

            <main className="container mx-auto px-4 py-12 md:py-24">
                <div className="grid lg:grid-cols-2 gap-16 max-w-6xl mx-auto">

                    {/* Left Column: Value Prop */}
                    <div className="space-y-8">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f6c65b]/10 text-[#f6c65b] text-xs font-bold uppercase tracking-wide mb-6">
                                <Star size={12} fill="currentColor" />
                                Most Popular Choice
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold mb-4">Upgrade to Stride Pro</h1>
                            <p className="text-xl text-white/60">
                                Stop guessing. Start architecting your freedom with AI-powered precision.
                            </p>
                        </div>

                        <div className="space-y-6">
                            {[
                                "Unlimited AI Advisor Access (GPT-4)",
                                "Advanced Monte Carlo Simulations",
                                "Cloud Sync & Multi-Device Access",
                                "Export Professional PDF Reports",
                                "Priority Support"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <div className="h-6 w-6 rounded-full bg-[#46ff8a]/20 flex items-center justify-center text-[#46ff8a]">
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                    <span className="text-lg">{feature}</span>
                                </div>
                            ))}
                        </div>

                        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10">
                            <div className="flex gap-4">
                                <div className="h-12 w-12 rounded-full bg-white/10 flex-shrink-0 overflow-hidden">
                                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                                </div>
                                <div>
                                    <p className="text-sm italic text-white/80 mb-2">
                                        "I paid $12 and found out I could retire 4 years earlier just by changing my car. Best ROI ever."
                                    </p>
                                    <p className="text-xs font-bold text-white/40">Felix K. • Software Engineer</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Payment Form */}
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-b from-[#f6c65b] to-[#ff9e45] rounded-3xl opacity-20 blur-xl" />

                        <div className="relative bg-[#0a0c14] border border-white/10 rounded-3xl p-8 shadow-2xl">
                            <div className="flex justify-between items-center mb-8 pb-8 border-b border-white/10">
                                <div>
                                    <p className="text-sm text-white/40">Total due today</p>
                                    <p className="text-3xl font-bold">$12.00</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-white/40">Plan</p>
                                    <p className="font-medium">Monthly Pro</p>
                                </div>
                            </div>

                            <form onSubmit={handlePayment} className="space-y-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-white/40">Email</label>
                                        <Input placeholder="you@example.com" className="bg-white/5 border-white/10 h-12" required />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-white/40">Card Information</label>
                                        <div className="relative">
                                            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                                            <Input placeholder="0000 0000 0000 0000" className="bg-white/5 border-white/10 h-12 pl-12 font-mono" required />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input placeholder="MM / YY" className="bg-white/5 border-white/10 h-12 text-center" required />
                                            <Input placeholder="CVC" className="bg-white/5 border-white/10 h-12 text-center" required />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-white/40">Name on Card</label>
                                        <Input placeholder="John Doe" className="bg-white/5 border-white/10 h-12" required />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-14 text-lg font-bold bg-[#f6c65b] text-black hover:bg-[#ffd982] mt-4"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                        >
                                            <div className="h-6 w-6 rounded-full border-2 border-black/20 border-t-black" />
                                        </motion.div>
                                    ) : (
                                        "Pay $12.00"
                                    )}
                                </Button>

                                <div className="flex items-center justify-center gap-2 text-xs text-white/40">
                                    <Lock size={12} />
                                    Payments secured by Stripe
                                </div>
                            </form>
                        </div>

                        {/* Trust Badges */}
                        <div className="mt-8 flex justify-center gap-6 grayscale opacity-40">
                            <div className="flex items-center gap-1"><ShieldCheck size={16} /> SSL Secure</div>
                            <div className="flex items-center gap-1">Encrypted</div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

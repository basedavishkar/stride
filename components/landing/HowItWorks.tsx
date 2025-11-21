"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, Zap, Lock, Smartphone } from 'lucide-react';

export function HowItWorks() {
    const steps = [
        {
            icon: <Wallet className="text-[#f6c65b]" size={32} />,
            title: "Connect Your Financial DNA",
            desc: "Securely link your accounts or enter your numbers manually. We build a real-time model of your financial life."
        },
        {
            icon: <Smartphone className="text-[#f6c65b]" size={32} />,
            title: "Ask Before You Buy",
            desc: "Open the app and type: 'Can I afford this $400 jacket?' or 'Trip to Bali?'."
        },
        {
            icon: <Zap className="text-[#f6c65b]" size={32} />,
            title: "Get Instant Permission",
            desc: "Our AI runs 1,000 simulations in 200ms to tell you if this purchase delays your freedom date."
        },
        {
            icon: <Lock className="text-[#f6c65b]" size={32} />,
            title: "Build Wealth on Autopilot",
            desc: "Follow the 'Action Plan' to optimize your savings, investments, and spending habits automatically."
        }
    ];

    return (
        <section className="py-32 bg-[#0a0c14] relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-24">
                    <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
                        Wealth architecture <br />
                        <span className="text-[#f6c65b]">simplified.</span>
                    </h2>
                    <p className="text-xl text-white/60">
                        From chaos to clarity in four steps.
                    </p>
                </div>

                <div className="grid md:grid-cols-4 gap-8 relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#f6c65b]/30 to-transparent" />

                    {steps.map((step, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.2 }}
                            className="relative group"
                        >
                            <div className="h-24 w-24 rounded-2xl bg-[#f6c65b]/10 border border-[#f6c65b]/20 flex items-center justify-center mb-8 mx-auto group-hover:bg-[#f6c65b]/20 group-hover:scale-110 transition-all duration-500 relative z-10 backdrop-blur-sm">
                                {step.icon}
                            </div>
                            <h3 className="text-xl font-bold text-white mb-4 text-center">{step.title}</h3>
                            <p className="text-white/50 text-center leading-relaxed text-sm">
                                {step.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

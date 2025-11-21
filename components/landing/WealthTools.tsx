"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Shield } from 'lucide-react';

export function WealthTools() {
    const tools = [
        {
            icon: <TrendingUp size={32} className="text-[#46ff8a]" />,
            title: "Net Worth Projector",
            desc: "See exactly when you'll hit your first million based on real-time habits."
        },
        {
            icon: <Target size={32} className="text-[#f6c65b]" />,
            title: "Freedom Date Accelerator",
            desc: "AI-driven suggestions to pull your retirement date forward by years."
        },
        {
            icon: <Shield size={32} className="text-purple-400" />,
            title: "Risk Shield",
            desc: "Stress-test your finances against recessions, inflation, and life events."
        }
    ];

    return (
        <section className="py-32 bg-[#0a0c14] relative overflow-hidden">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-20">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6">
                        Not just a tracker. <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/50">
                            A Wealth Building Machine.
                        </span>
                    </h2>
                    <p className="text-white/60 max-w-2xl mx-auto text-lg">
                        Most apps tell you where your money went. Stride tells you how to grow it.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {tools.map((tool, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="group p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-32 bg-white/5 blur-[80px] rounded-full group-hover:bg-white/10 transition-colors" />

                            <div className="relative z-10">
                                <div className="mb-6 p-4 rounded-2xl bg-black/40 w-fit border border-white/5">
                                    {tool.icon}
                                </div>
                                <h3 className="text-2xl font-bold mb-3">{tool.title}</h3>
                                <p className="text-white/60 leading-relaxed">
                                    {tool.desc}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

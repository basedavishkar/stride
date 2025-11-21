"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, DollarSign, TrendingUp } from 'lucide-react';

const FEATURES = [
    {
        icon: Calendar,
        title: "Your Retirement Date",
        description: "Not a vague 'someday'. An actual year and age when you can stop working full-time."
    },
    {
        icon: DollarSign,
        title: "Your Freedom Number",
        description: "The exact amount of money you need to retire comfortably. No hand-waving."
    },
    {
        icon: TrendingUp,
        title: "Your Action Plan",
        description: "Concrete steps to get there faster: where to cut, where to invest, and by how much."
    }
];

export function FeatureGrid() {
    return (
        <section className="bg-[#0a0c14] py-24 relative overflow-hidden border-t border-white/5">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
                        Three Numbers. <br />
                        <span className="text-white/40">That's it.</span>
                    </h2>
                    <p className="text-white/60 text-lg">
                        Most financial apps overwhelm you with 50 metrics. We focus on what actually matters.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {FEATURES.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="group p-8 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.03] to-transparent hover:from-white/[0.06] transition-all text-center"
                        >
                            <div className="inline-flex h-16 w-16 rounded-2xl bg-gradient-to-br from-[#f6c65b]/20 to-[#ff9e45]/20 items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <feature.icon className="text-[#f6c65b]" size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
                            <p className="text-white/60 leading-relaxed">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>

                {/* Simple CTA */}
                <div className="text-center mt-16">
                    <p className="text-white/40 text-sm">
                        The average person checks their bank balance 14 times a month. <br />
                        But never asks: <span className="text-white font-medium">"When can I actually stop?"</span>
                    </p>
                </div>
            </div>
        </section>
    );
}

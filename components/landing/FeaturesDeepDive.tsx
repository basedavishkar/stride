"use client";

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export function FeaturesDeepDive() {
    const features = [
        {
            title: "The Permission Engine",
            desc: "Stop doing mental math. Our core engine calculates the 'Time Cost' of every purchase. Is that $50 dinner worth 2 hours of your freedom?",
            image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=2940", // Data dashboard
            align: "left",
            subFeatures: ["Real-time Solvency Check", "Time-Cost Analysis", "Impulse Control Protocol"]
        },
        {
            title: "Real-Talk AI",
            desc: "Need a reality check? The AI provides honest, data-driven feedback on your spending habits. It's the objective advisor you need.",
            image: "https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&q=80&w=2832", // Abstract crypto/AI
            align: "right",
            subFeatures: ["Ruthless Accountability", "Personalized Roasts", "Behavioral Correction"]
        },
        {
            title: "Freedom Date Projection",
            desc: "Not just 'Retirement'. We calculate exactly when you can stop working based on your current trajectory. Watch the date move closer with every smart decision.",
            image: "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&q=80&w=2426", // Growth/Future
            align: "left",
            subFeatures: ["Dynamic Forecasting", "Scenario Modeling", "Early Exit Strategies"]
        }
    ];

    return (
        <section className="py-32 bg-[#0a0c14]">
            <div className="container mx-auto px-4">
                <div className="space-y-32">
                    {features.map((feature, i) => (
                        <div key={i} className={`flex flex-col md:flex-row items-center gap-16 ${feature.align === 'right' ? 'md:flex-row-reverse' : ''}`}>
                            <div className="flex-1 space-y-8">
                                <h3 className="text-3xl md:text-5xl font-bold text-white leading-tight">
                                    {feature.title}
                                </h3>
                                <p className="text-xl text-white/60 leading-relaxed">
                                    {feature.desc}
                                </p>
                                <ul className="space-y-4">
                                    {feature.subFeatures.map((sub, j) => (
                                        <li key={j} className="flex items-center gap-3 text-white/80">
                                            <CheckCircle2 className="text-[#f6c65b]" size={20} />
                                            <span>{sub}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex-1 w-full">
                                <div className="relative aspect-square rounded-3xl overflow-hidden border border-white/10 group">
                                    <div className="absolute inset-0 bg-[#f6c65b]/10 group-hover:bg-transparent transition-colors duration-500 z-10" />
                                    <img
                                        src={feature.image}
                                        alt={feature.title}
                                        className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-700 grayscale group-hover:grayscale-0"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}


"use client";

import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';


const TIERS = [
    {
        name: "Starter",
        price: "Free",
        description: "Perfect for getting your financial baseline.",
        features: [
            "Basic Wealth Simulator",
            "Local Storage Only",
            "Standard Growth Assumptions",
            "1 Scenario"
        ],
        cta: "Start Building",
        href: "/simulator",
        popular: false
    },
    {
        name: "Pro",
        price: "$12",
        period: "/month",
        description: "For serious wealth architects.",
        features: [
            "Everything in Starter",
            "AI Financial Advisor",
            "Monte Carlo Simulations",
            "Unlimited Scenarios",
            "Cloud Sync & Multi-Device",
            "Zen Mode Access"
        ],
        cta: "Go Pro",
        href: "/checkout",
        popular: true,
        variantId: "12345" // Placeholder for Lemon Squeezy Variant ID
    }
];

export function PricingTable() {
    const handleCheckout = async (variantId: string) => {
        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ variantId }),
            });

            const { url } = await response.json();
            if (url) {
                window.location.href = url;
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <section className="py-24 bg-[#0a0c14] relative overflow-hidden" id="pricing">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                        Invest in your future.
                    </h2>
                    <p className="text-white/60 text-lg">
                        The ROI of a solid financial plan is infinite. Start for free, upgrade for power.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {TIERS.map((tier, i) => (
                        <div
                            key={i}
                            className={`relative p-8 rounded-3xl border ${tier.popular ? 'border-[#f6c65b] bg-[#f6c65b]/5' : 'border-white/10 bg-white/[0.02]'} flex flex-col`}
                        >
                            {tier.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#f6c65b] text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                                    Most Popular
                                </div>
                            )}

                            <div className="mb-8">
                                <h3 className="text-lg font-medium text-white/60 mb-2">{tier.name}</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-white">{tier.price}</span>
                                    {tier.period && <span className="text-white/40">{tier.period}</span>}
                                </div>
                                <p className="text-white/40 mt-4 text-sm">{tier.description}</p>
                            </div>

                            <div className="flex-1 space-y-4 mb-8">
                                {tier.features.map((feat, j) => (
                                    <div key={j} className="flex items-center gap-3">
                                        <div className={`h-5 w-5 rounded-full flex items-center justify-center ${tier.popular ? 'bg-[#f6c65b]/20 text-[#f6c65b]' : 'bg-white/10 text-white/60'}`}>
                                            <Check size={12} />
                                        </div>
                                        <span className="text-sm text-white/80">{feat}</span>
                                    </div>
                                ))}
                            </div>

                            {tier.popular ? (
                                <Button
                                    onClick={() => handleCheckout(tier.variantId!)}
                                    className={`w-full h-12 rounded-xl font-bold ${tier.popular ? 'bg-[#f6c65b] text-black hover:bg-[#ffd982]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                                >
                                    {tier.cta}
                                </Button>
                            ) : (
                                <Link href={tier.href} className="w-full">
                                    <Button
                                        className={`w-full h-12 rounded-xl font-bold ${tier.popular ? 'bg-[#f6c65b] text-black hover:bg-[#ffd982]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                                    >
                                        {tier.cta}
                                    </Button>
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

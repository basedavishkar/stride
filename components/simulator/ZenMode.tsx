
"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Maximize2, Minimize2 } from 'lucide-react';
import { SimulationConfig, YearlyResult } from '@/lib/simulation';

interface ZenModeProps {
    config: SimulationConfig;
    results: YearlyResult[];
}

export function ZenMode({ config, results }: ZenModeProps) {
    const [isOpen, setIsOpen] = useState(false);

    const finalNetWorth = results[results.length - 1]?.netWorth || 0;
    const freedomAge = results.find(r => r.isRetireable)?.age || "Never";
    const yearsToFreedom = typeof freedomAge === 'number' ? freedomAge - config.currentAge : "∞";

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:scale-110"
                title="Enter Zen Mode"
            >
                <Maximize2 size={20} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white"
                    >
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-8 right-8 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                        >
                            <Minimize2 size={20} />
                        </button>

                        <div className="text-center space-y-12">
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                            >
                                <p className="text-sm font-medium uppercase tracking-[0.3em] text-white/40">Your Freedom Number</p>
                                <h1 className="mt-4 text-8xl font-bold tracking-tighter text-white">
                                    ${(finalNetWorth / 1000000).toFixed(2)}M
                                </h1>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="flex items-center justify-center gap-12"
                            >
                                <div>
                                    <p className="text-xs uppercase tracking-widest text-white/40">Years to Freedom</p>
                                    <p className="mt-2 text-4xl font-mono font-bold text-[#46ff8a]">{yearsToFreedom}</p>
                                </div>
                                <div className="h-12 w-[1px] bg-white/10" />
                                <div>
                                    <p className="text-xs uppercase tracking-widest text-white/40">Freedom Age</p>
                                    <p className="mt-2 text-4xl font-mono font-bold text-white">{freedomAge}</p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="max-w-md mx-auto"
                            >
                                <p className="text-lg font-light leading-relaxed text-white/60">
                                    "The goal isn't more money. The goal is living life on your own terms."
                                </p>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

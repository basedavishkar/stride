"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
            {/* Premium Background */}
            <div className="absolute inset-0 bg-[#0a0c14]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[800px] bg-[#f6c65b]/10 blur-[150px] rounded-full opacity-20 animate-pulse" />
                <div className="absolute bottom-0 right-0 w-[1000px] h-[800px] bg-indigo-900/20 blur-[150px] rounded-full opacity-20" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
            </div>

            <div className="container mx-auto px-4 relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8 hover:bg-white/10 transition-colors cursor-default">
                        <span className="flex h-2 w-2 rounded-full bg-[#46ff8a] animate-pulse"></span>
                        <span className="text-sm font-medium text-white/80 tracking-wide">The Future of Wealth Management</span>
                    </div>

                    <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-8 leading-tight">
                        Design Your Legacy. <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f6c65b] via-[#ffd982] to-[#f6c65b] drop-shadow-[0_0_30px_rgba(246,198,91,0.3)]">
                            Architect Your Freedom.
                        </span>
                    </h1>

                    <p className="mx-auto max-w-2xl text-xl text-white/60 md:text-2xl leading-relaxed font-light">
                        Wealth isn&apos;t just numbers. It&apos;s the ability to live life on your own terms.
                        <span className="text-white block mt-2 font-medium">Stride is the operating system for your financial freedom.</span>
                    </p>

                    <div className="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row">
                        <Link href="/login">
                            <Button size="lg" className="h-16 px-10 text-lg font-bold bg-white text-black hover:bg-gray-100 rounded-full shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)] transition-all border border-white/20 backdrop-blur-sm hover:scale-105 active:scale-95">
                                <Zap size={20} className="mr-3 fill-black" />
                                Initialize System
                            </Button>
                        </Link>
                        <Link href="#how-it-works" className="group flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm font-medium uppercase tracking-widest">
                            Explore Features <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </motion.div>

                {/* Social Proof Numbers */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="mt-24 grid grid-cols-3 gap-8 border-t border-white/10 pt-8 w-full max-w-4xl mx-auto"
                >
                    <div>
                        <div className="text-3xl font-bold text-white mb-1">100%</div>
                        <div className="text-xs text-white/40 uppercase tracking-wider">Private & Secure</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-white mb-1">24/7</div>
                        <div className="text-xs text-white/40 uppercase tracking-wider">AI Monitoring</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-white mb-1">$0</div>
                        <div className="text-xs text-white/40 uppercase tracking-wider">To Get Started</div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

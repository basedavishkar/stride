"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, ArrowRight, RefreshCw, Lock, Receipt as ReceiptIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import confetti from 'canvas-confetti';

// Mock "AI Brain" state
type AIState = 'idle' | 'listening' | 'processing' | 'approved' | 'denied';

export default function Home() {
  const [aiState, setAiState] = useState<AIState>('idle');
  const [item, setItem] = useState('');
  const [price, setPrice] = useState('');
  const [reason, setReason] = useState('');

  // Mock Context
  const dailyBudget = 75;
  const spentToday = 12;
  const remaining = dailyBudget - spentToday;

  const handleSubmit = () => {
    if (!item || !price) return;
    setAiState('processing');

    // Simulate AI Thinking with variable time
    setTimeout(() => {
      const cost = parseFloat(price);

      if (cost > remaining) {
        setAiState('denied');
        setReason(`You're broke, bestie. You have $${remaining} left. Put it back.`);
      } else if (cost > 100) {
        setAiState('denied');
        setReason("Whoa, big spender. You haven't hit your savings goal yet. Wait 24 hours.");
      } else {
        setAiState('approved');
        setReason("You're good. Enjoy the dopamine.");
        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.6 },
          colors: ['#46ff8a', '#ffffff']
        });
      }
    }, 2500);
  };

  const reset = () => {
    setItem('');
    setPrice('');
    setAiState('idle');
    setReason('');
  };

  return (
    <div className="fixed inset-0 bg-black text-white flex flex-col items-center justify-center overflow-hidden font-sans selection:bg-[#f6c65b] selection:text-black">

      {/* Ambient Background - Dynamic based on state */}
      <motion.div
        animate={{
          opacity: aiState === 'idle' ? 0.1 : aiState === 'processing' ? 0.3 : 0.2,
          scale: aiState === 'processing' ? 1.2 : 1,
        }}
        transition={{ duration: 2 }}
        className={`absolute inset-0 transition-colors duration-1000 ${aiState === 'approved' ? 'bg-green-900' :
            aiState === 'denied' ? 'bg-red-900' :
              aiState === 'processing' ? 'bg-purple-900' : 'bg-blue-900'
          }`}
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.02] blur-[100px] rounded-full pointer-events-none" />

      {/* Top Navigation */}
      <div className="absolute top-6 right-6 z-50">
        <a href="/simulator" className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/5 backdrop-blur-md">
          <span className="text-xs font-medium text-white/60">Full Plan</span>
          <ArrowRight size={12} className="text-white/40" />
        </a>
      </div>

      <AnimatePresence mode="wait">
        {/* IDLE / INPUT STATE */}
        {(aiState === 'idle' || aiState === 'listening') && (
          <motion.div
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            className="relative z-10 w-full max-w-md px-6 flex flex-col items-center"
          >
            {/* The "Sentient Orb" */}
            <div className="mb-16 relative group cursor-pointer">
              <motion.div
                animate={{
                  scale: aiState === 'listening' ? [1, 1.1, 1] : [1, 1.05, 1],
                  rotate: aiState === 'listening' ? 180 : 0
                }}
                transition={{
                  duration: aiState === 'listening' ? 1 : 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="h-24 w-24 rounded-full bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border border-white/10 shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center"
              >
                <div className="h-2 w-2 bg-white rounded-full shadow-[0_0_20px_white]" />
              </motion.div>
            </div>

            <div className="w-full space-y-8">
              <div className="group relative">
                <Input
                  autoFocus
                  value={item}
                  onChange={(e) => {
                    setItem(e.target.value);
                    setAiState(e.target.value ? 'listening' : 'idle');
                  }}
                  placeholder="What do you want?"
                  className="w-full bg-transparent border-0 border-b border-white/20 text-3xl text-center py-4 focus:ring-0 focus:border-white transition-all placeholder:text-white/10 font-light"
                />
              </div>

              <div className="group relative flex items-center justify-center">
                <DollarSign className={`absolute left-1/2 -translate-x-16 text-2xl transition-colors ${price ? 'text-white' : 'text-white/10'}`} />
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className="w-full bg-transparent border-0 border-b border-white/20 text-5xl font-bold text-center py-4 focus:ring-0 focus:border-white transition-all placeholder:text-white/10 pl-8"
                />
              </div>
            </div>

            <motion.button
              onClick={handleSubmit}
              disabled={!item || !price}
              className={`mt-16 rounded-full h-20 w-20 flex items-center justify-center transition-all duration-500 ${item && price
                  ? 'bg-white text-black scale-100 opacity-100 hover:scale-110 shadow-[0_0_40px_rgba(255,255,255,0.3)]'
                  : 'bg-white/10 text-white/20 scale-90 opacity-0'
                }`}
            >
              <ArrowRight size={32} />
            </motion.button>
          </motion.div>
        )}

        {/* PROCESSING STATE */}
        {aiState === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="relative">
              {/* High speed orbital rings */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="h-32 w-32 rounded-full border-t-2 border-l-2 border-white/40"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 rounded-full border-b-2 border-r-2 border-white/20"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl animate-pulse">🧠</span>
              </div>
            </div>
            <p className="mt-8 text-sm font-mono text-white/40 uppercase tracking-widest animate-pulse">
              Judging your choices...
            </p>
          </motion.div>
        )}

        {/* RESULT STATE - THE RECEIPT */}
        {(aiState === 'approved' || aiState === 'denied') && (
          <motion.div
            key="result"
            initial={{ y: 100, opacity: 0, rotateX: -20 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="relative z-10 w-full max-w-sm"
          >
            {/* The Receipt Paper */}
            <div className="bg-white text-black p-6 rounded-t-sm shadow-[0_20px_60px_rgba(0,0,0,0.5)] relative overflow-hidden">
              {/* Jagged Top Edge */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMiIgaGVpZ2h0PSI2IiB2aWV3Qm94PSIwIDAgMTIgNiI+PHBhdGggZmlsbD0iIzBhMGMxNCIgZD0iTTAgNmw2LTZMNTIgNnoiLz48L3N2Zz4=')] opacity-10" />

              <div className="text-center border-b-2 border-dashed border-black/10 pb-6 mb-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Lock size={12} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Stride Financial AI</span>
                </div>
                <h2 className={`text-4xl font-black uppercase tracking-tighter ${aiState === 'approved' ? 'text-black' : 'text-red-600'}`}>
                  {aiState === 'approved' ? 'APPROVED' : 'DENIED'}
                </h2>
                <p className="text-xs text-black/40 mt-1">{new Date().toLocaleTimeString()}</p>
              </div>

              <div className="space-y-4 mb-8 font-mono text-sm">
                <div className="flex justify-between">
                  <span className="text-black/60">Item</span>
                  <span className="font-bold">{item}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/60">Cost</span>
                  <span className="font-bold">${price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/60">Daily Budget</span>
                  <span className="font-bold">${dailyBudget}</span>
                </div>
                <div className="border-t border-black/10 my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Remaining</span>
                  <span>${(remaining - (aiState === 'approved' ? parseFloat(price) : 0)).toFixed(2)}</span>
                </div>
              </div>

              <div className={`p-4 rounded-lg text-center text-sm font-medium leading-relaxed ${aiState === 'approved' ? 'bg-black text-white' : 'bg-red-100 text-red-600'}`}>
                "{reason}"
              </div>

              <div className="mt-8 text-center">
                <div className="w-full h-12 bg-black/5 rounded flex items-center justify-center mb-2">
                  <div className="h-8 w-48 bg-black/20" /> {/* Fake Barcode */}
                </div>
                <p className="text-[10px] text-black/40 uppercase">Thank you for asking permission</p>
              </div>
            </div>

            {/* Jagged Bottom Edge */}
            <div className="h-4 w-full bg-white relative" style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 98% 0%, 96% 100%, 94% 0%, 92% 100%, 90% 0%, 88% 100%, 86% 0%, 84% 100%, 82% 0%, 80% 100%, 78% 0%, 76% 100%, 74% 0%, 72% 100%, 70% 0%, 68% 100%, 66% 0%, 64% 100%, 62% 0%, 60% 100%, 58% 0%, 56% 100%, 54% 0%, 52% 100%, 50% 0%, 48% 100%, 46% 0%, 44% 100%, 42% 0%, 40% 100%, 38% 0%, 36% 100%, 34% 0%, 32% 100%, 30% 0%, 28% 100%, 26% 0%, 24% 100%, 22% 0%, 20% 100%, 18% 0%, 16% 100%, 14% 0%, 12% 100%, 10% 0%, 8% 100%, 6% 0%, 4% 100%, 2% 0%, 0% 100%)' }}></div>

            <button
              onClick={reset}
              className="mt-8 w-full flex items-center justify-center gap-2 text-white/40 hover:text-white transition-colors"
            >
              <RefreshCw size={14} />
              Check Another Item
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Branding */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <div className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/20">
          <Lock size={10} />
          Stride AI • Private & Secure
        </div>
      </div>
    </div>
  );
}

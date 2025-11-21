
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, TrendingUp, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage, processUserQuery } from '@/lib/ai-engine';
import { SimulationConfig, SimulationEvent } from '@/lib/simulation';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatInterfaceProps {
    config: SimulationConfig;
    events: SimulationEvent[];
}

export function ChatInterface({ config, events }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: "Hi, I'm Stride AI. I've analyzed your simulation. You're currently on track for a net worth of $" + ((config.monthlyIncome - config.monthlySpend) * 12 * 30 / 1000000).toFixed(1) + "M. What would you like to optimize?",
            timestamp: Date.now()
        }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            content: input,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        // Simulate network delay for realism
        setTimeout(async () => {
            const response = await processUserQuery(userMsg.content, config, events);
            setMessages(prev => [...prev, response]);
            setIsTyping(false);
        }, 1000);
    };

    return (
        <div className="flex flex-col h-[600px] w-full max-w-4xl mx-auto overflow-hidden rounded-3xl border border-white/10 bg-[#0a0c14] shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-purple-500/20">
                        <Bot size={20} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white">Stride AI Advisor</h3>
                        <div className="flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="text-xs text-white/60">Online & Analyzing</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-white/40">
                        MODEL: STRIDE-FIN-1.0
                    </div>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
                {messages.map((msg) => (
                    <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${msg.role === 'user' ? 'bg-white/10' : 'bg-indigo-500/20 text-indigo-400'}`}>
                            {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
                        </div>

                        <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-white text-black' : 'bg-white/5 text-white border border-white/10'}`}>
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                        </div>
                    </motion.div>
                ))}

                {isTyping && (
                    <div className="flex gap-4">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400">
                            <Bot size={14} />
                        </div>
                        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                            <div className="flex gap-1">
                                <div className="h-2 w-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="h-2 w-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="h-2 w-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="border-t border-white/10 bg-white/[0.02] p-4">
                <div className="relative flex items-center gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask anything... (e.g. 'Can I retire at 55?', 'What if markets crash?')"
                        className="bg-black/50 border-white/10 pr-12 h-12 rounded-xl focus:ring-purple-500/50"
                    />
                    <Button
                        size="icon"
                        className="absolute right-1 top-1 h-10 w-10 bg-white text-black hover:bg-white/90 rounded-lg"
                        onClick={handleSend}
                    >
                        <Send size={18} />
                    </Button>
                </div>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    <SuggestionChip onClick={() => setInput("Can I afford a Tesla Model S?")} label="🚗 Can I afford a Tesla?" />
                    <SuggestionChip onClick={() => setInput("What if the market crashes?")} label="📉 Market Crash Test" />
                    <SuggestionChip onClick={() => setInput("How do I retire 5 years early?")} label="🏝️ Retire Early" />
                </div>
            </div>
        </div>
    );
}

function SuggestionChip({ label, onClick }: { label: string, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
            {label}
        </button>
    );
}

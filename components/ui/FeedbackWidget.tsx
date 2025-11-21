
"use client";

import React, { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

export function FeedbackWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [sent, setSent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, send to backend/Slack
        setSent(true);
        setTimeout(() => {
            setSent(false);
            setIsOpen(false);
            setMessage("");
        }, 2000);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-[#f6c65b] text-black shadow-lg transition-transform hover:scale-110 hover:bg-[#ffd982]"
                title="Send Feedback"
            >
                <MessageSquare size={18} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed bottom-20 right-4 z-50 w-80 rounded-2xl border border-white/10 bg-[#101321] p-4 shadow-2xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-white">Feedback</h3>
                            <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">
                                <X size={16} />
                            </button>
                        </div>

                        {sent ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 mb-2">
                                    <Send size={20} />
                                </div>
                                <p className="text-white font-medium">Sent!</p>
                                <p className="text-xs text-white/60">Thanks for helping us improve.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-3">
                                <textarea
                                    className="w-full h-24 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-[#f6c65b]"
                                    placeholder="Found a bug? Have an idea?"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                />
                                <Button type="submit" size="sm" className="w-full bg-[#f6c65b] text-black hover:bg-[#ffd982]">
                                    Send Feedback
                                </Button>
                            </form>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

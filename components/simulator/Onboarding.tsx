
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface OnboardingProps {
    onComplete: (data: {
        age: number;
        income: number;
        savings: number;
        spend: number;
    }) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        age: 25,
        income: 5000,
        savings: 10000,
        spend: 3000,
    });

    const questions = [
        {
            id: 'age',
            title: "Let's start with the basics.",
            subtitle: "How young are you right now?",
            input: { type: 'number', placeholder: '25', min: 18, max: 80 }
        },
        {
            id: 'income',
            title: "What's coming in?",
            subtitle: "Monthly income after tax. Be honest, I won't tell the IRS.",
            input: { type: 'number', placeholder: '5000', prefix: '$' }
        },
        {
            id: 'spend',
            title: "What's going out?",
            subtitle: "Rent, food, vibes. How much do you burn a month?",
            input: { type: 'number', placeholder: '3000', prefix: '$' }
        },
        {
            id: 'savings',
            title: "What's in the tank?",
            subtitle: "Total cash & investments you have right now.",
            input: { type: 'number', placeholder: '10000', prefix: '$' }
        }
    ];

    const currentStep = questions[step];

    const handleNext = () => {
        if (step < questions.length - 1) {
            setStep(step + 1);
        } else {
            onComplete(formData);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0a0c14] p-4">
            <div className="w-full max-w-md space-y-8">
                {/* Progress */}
                <div className="flex gap-2">
                    {questions.map((_, i) => (
                        <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-[#f6c65b]' : 'bg-white/10'}`}
                        />
                    ))}
                </div>

                <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-white">{currentStep.title}</h2>
                    <p className="text-white/60">{currentStep.subtitle}</p>
                </div>

                <div className="relative">
                    {currentStep.input.prefix && (
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                            {currentStep.input.prefix}
                        </span>
                    )}
                    <Input
                        type={currentStep.input.type}
                        placeholder={currentStep.input.placeholder}
                        min={currentStep.input.min}
                        max={currentStep.input.max}
                        value={formData[currentStep.id as keyof typeof formData] || ''}
                        onChange={(e) => setFormData({ ...formData, [currentStep.id]: Number(e.target.value) })}
                        className={`h-16 rounded-xl bg-white/5 text-lg text-white placeholder:text-white/20 ${currentStep.input.prefix ? 'pl-10' : ''}`}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                    />
                </div>

                <Button
                    onClick={handleNext}
                    className="h-14 w-full rounded-xl bg-[#f6c65b] text-lg font-bold text-black hover:bg-[#ffd982]"
                >
                    {step === questions.length - 1 ? "Build My Plan" : "Next"}
                </Button>
            </div>
        </div>
    );
}

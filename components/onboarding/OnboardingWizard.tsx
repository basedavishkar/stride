"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClientComponentClient();

  const [formData, setFormData] = useState({
    monthly_income: '',
    monthly_spend: '',
    current_savings: '',
    retirement_age: 50
  });

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Update simulation
      const { error } = await supabase
        .from('simulations')
        .update({
          monthly_income: parseFloat(formData.monthly_income) || 0,
          monthly_spend: parseFloat(formData.monthly_spend) || 0,
          current_savings: parseFloat(formData.current_savings) || 0,
          retirement_age: formData.retirement_age
        })
        .eq('user_id', user.id);

      if (error) throw error;

      // Redirect to dashboard
      router.push('/simulator');
    } catch (error) {
      console.error('Error saving data:', error);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      title: "Initializing System...",
      desc: "We are constructing your financial digital twin.",
      input: null
    },
    {
      title: "Fuel Input",
      desc: "What is your total monthly income (after tax)?",
      field: "monthly_income",
      placeholder: "$5,000"
    },
    {
      title: "Burn Rate",
      desc: "How much do you spend per month (roughly)?",
      field: "monthly_spend",
      placeholder: "$3,000"
    },
    {
      title: "Current Reserves",
      desc: "Total cash and investments available today.",
      field: "current_savings",
      placeholder: "$25,000"
    },
    {
      title: "Target Freedom Age",
      desc: "When do you want to stop working for money?",
      field: "retirement_age",
      type: "slider"
    }
  ];

  // Auto-advance step 0
  React.useEffect(() => {
    if (step === 0) {
      const timer = setTimeout(() => setStep(1), 2000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const currentStep = steps[step];

  return (
    <div className="min-h-screen bg-[#0a0c14] flex items-center justify-center text-white p-4">
      <div className="w-full max-w-md">
        {/* Progress Bar */}
        <div className="flex gap-2 mb-12">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-[#f6c65b]' : 'bg-white/10'}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-bold">{currentStep.title}</h1>
              <p className="text-white/60 text-lg">{currentStep.desc}</p>
            </div>

            {currentStep.input !== null && (
              <div className="space-y-6">
                {currentStep.type === 'slider' ? (
                  <div className="space-y-4">
                    <div className="text-6xl font-bold text-[#f6c65b] text-center">
                      {formData.retirement_age}
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="80"
                      value={formData.retirement_age}
                      onChange={(e) => setFormData({ ...formData, retirement_age: parseInt(e.target.value) })}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#f6c65b]"
                    />
                    <div className="flex justify-between text-xs text-white/40">
                      <span>30 (Aggressive)</span>
                      <span>80 (Relaxed)</span>
                    </div>
                  </div>
                ) : (
                  <Input
                    type="number"
                    placeholder={currentStep.placeholder}
                    value={formData[currentStep.field as keyof typeof formData]}
                    onChange={(e) => setFormData({ ...formData, [currentStep.field as keyof typeof formData]: e.target.value })}
                    className="h-20 text-3xl bg-transparent border-b-2 border-white/20 rounded-none px-0 focus:border-[#f6c65b] focus:ring-0 placeholder:text-white/10 transition-colors"
                    autoFocus
                  />
                )}

                <Button
                  onClick={step === steps.length - 1 ? handleSubmit : handleNext}
                  className="w-full h-14 text-lg font-bold bg-white text-black hover:bg-gray-200 rounded-xl"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="animate-spin" /> : (
                    step === steps.length - 1 ? 'Launch System' : 'Continue'
                  )}
                  {!loading && step < steps.length - 1 && <ArrowRight className="ml-2" />}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

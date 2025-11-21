import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { SimulationConfig, SimulationEvent } from '@/lib/simulation';

export function useSimulationData() {
    const [config, setConfig] = useState<SimulationConfig>({
        currentAge: 25,
        retirementAge: 60,
        currentSavings: 0,
        monthlyIncome: 0,
        monthlySpend: 0,
        annualReturnRate: 0.07,
        inflationRate: 0.03,
    });
    const [events, setEvents] = useState<SimulationEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [user, setUser] = useState<any>(null);

    const supabase = createClient();

    // Load initial data
    useEffect(() => {
        async function loadData() {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            if (user) {
                // Load from Supabase
                const { data: simData } = await supabase
                    .from('simulations')
                    .select('*')
                    .eq('user_id', user.id)
                    .single();

                if (simData) {
                    setConfig({
                        currentAge: simData.current_age,
                        retirementAge: simData.retirement_age,
                        currentSavings: simData.current_savings,
                        monthlyIncome: simData.monthly_income,
                        monthlySpend: simData.monthly_spend,
                        annualReturnRate: simData.annual_return_rate,
                        inflationRate: simData.inflation_rate,
                    });

                    const { data: eventData } = await supabase
                        .from('simulation_events')
                        .select('*')
                        .eq('simulation_id', simData.id);

                    if (eventData) {
                        setEvents(eventData.map(e => ({
                            id: e.id,
                            name: e.name,
                            startAge: e.age,
                            amount: e.cost,
                            type: e.type as any, // Cast to ensure type safety
                            endAge: e.end_age
                        })));
                    }
                }
            } else {
                // Load from LocalStorage
                const savedConfig = localStorage.getItem('stride_sim_config');
                const savedEvents = localStorage.getItem('stride_sim_events');
                if (savedConfig) setConfig(JSON.parse(savedConfig));
                if (savedEvents) setEvents(JSON.parse(savedEvents));
            }
            setIsLoading(false);
        }

        loadData();
    }, []);

    // Save data
    const saveConfig = useCallback(async (newConfig: SimulationConfig) => {
        setConfig(newConfig);

        if (user) {
            setIsSaving(true);
            // Upsert simulation
            const { data: sim } = await supabase
                .from('simulations')
                .select('id')
                .eq('user_id', user.id)
                .single();

            if (sim) {
                await supabase.from('simulations').update({
                    current_age: newConfig.currentAge,
                    retirement_age: newConfig.retirementAge,
                    current_savings: newConfig.currentSavings,
                    monthly_income: newConfig.monthlyIncome,
                    monthly_spend: newConfig.monthlySpend,
                    annual_return_rate: newConfig.annualReturnRate,
                    inflation_rate: newConfig.inflationRate,
                }).eq('id', sim.id);
            } else {
                await supabase.from('simulations').insert({
                    user_id: user.id,
                    current_age: newConfig.currentAge,
                    retirement_age: newConfig.retirementAge,
                    current_savings: newConfig.currentSavings,
                    monthly_income: newConfig.monthlyIncome,
                    monthly_spend: newConfig.monthlySpend,
                    annual_return_rate: newConfig.annualReturnRate,
                    inflation_rate: newConfig.inflationRate,
                });
            }
            setIsSaving(false);
        } else {
            localStorage.setItem('stride_sim_config', JSON.stringify(newConfig));
        }
    }, [user]);

    const saveEvents = useCallback(async (newEvents: SimulationEvent[]) => {
        setEvents(newEvents);

        if (user) {
            setIsSaving(true);
            const { data: sim } = await supabase
                .from('simulations')
                .select('id')
                .eq('user_id', user.id)
                .single();

            if (sim) {
                // Simple sync: delete all and re-insert (inefficient but safe for MVP)
                await supabase.from('simulation_events').delete().eq('simulation_id', sim.id);

                if (newEvents.length > 0) {
                    await supabase.from('simulation_events').insert(
                        newEvents.map(e => ({
                            simulation_id: sim.id,
                            name: e.name,
                            age: e.startAge,
                            cost: e.amount,
                            type: e.type,
                            is_recurring: e.type !== 'one-time',
                            end_age: e.endAge
                        }))
                    );
                }
            }
            setIsSaving(false);
        } else {
            localStorage.setItem('stride_sim_events', JSON.stringify(newEvents));
        }
    }, [user]);

    return {
        config,
        events,
        isLoading,
        isSaving,
        saveConfig,
        saveEvents,
        user
    };
}

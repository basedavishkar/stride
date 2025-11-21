
import { createClient } from '@/lib/supabase/client';
import { SimulationConfig, SimulationEvent } from './simulation';

export type Scenario = {
    id: string;
    name: string;
    description?: string;
    config: SimulationConfig;
    events: SimulationEvent[];
    isActive: boolean;
    lastModified: number;
};

export type Asset = {
    id: string;
    name: string;
    type: 'cash' | 'investment' | 'property' | 'crypto' | 'debt';
    value: number;
    interestRate?: number;
};

// Local Storage Keys
const KEYS = {
    SCENARIOS: 'stride_scenarios',
    ASSETS: 'stride_assets',
    USER_ID: 'stride_user_id', // Mock ID for local
};

class DataStore {
    private supabase = createClient();
    private isOnline = false; // Simple check if we have keys

    constructor() {
        this.isOnline = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
    }

    // --- Scenarios ---

    async getScenarios(): Promise<Scenario[]> {
        // 1. Try Cloud
        if (this.isOnline) {
            const { data, error } = await this.supabase.from('scenarios').select('*');
            if (!error && data) {
                return data.map(d => ({
                    id: d.id,
                    name: d.name,
                    description: d.description,
                    config: d.config,
                    events: d.events,
                    isActive: d.is_active,
                    lastModified: new Date(d.updated_at).getTime()
                }));
            }
        }

        // 2. Fallback Local
        const local = localStorage.getItem(KEYS.SCENARIOS);
        return local ? JSON.parse(local) : [];
    }

    async saveScenario(scenario: Scenario): Promise<void> {
        // Local
        const scenarios = await this.getScenarios();
        const index = scenarios.findIndex(s => s.id === scenario.id);
        if (index >= 0) scenarios[index] = scenario;
        else scenarios.push(scenario);
        localStorage.setItem(KEYS.SCENARIOS, JSON.stringify(scenarios));

        // Cloud
        if (this.isOnline) {
            const { data: { user } } = await this.supabase.auth.getUser();
            if (user) {
                await this.supabase.from('scenarios').upsert({
                    id: scenario.id,
                    user_id: user.id,
                    name: scenario.name,
                    description: scenario.description,
                    config: scenario.config,
                    events: scenario.events,
                    is_active: scenario.isActive,
                    updated_at: new Date().toISOString()
                });
            }
        }
    }

    async deleteScenario(id: string): Promise<void> {
        // Local
        const scenarios = await this.getScenarios();
        const filtered = scenarios.filter(s => s.id !== id);
        localStorage.setItem(KEYS.SCENARIOS, JSON.stringify(filtered));

        // Cloud
        if (this.isOnline) {
            await this.supabase.from('scenarios').delete().eq('id', id);
        }
    }

    // --- Assets ---

    async getAssets(): Promise<Asset[]> {
        if (this.isOnline) {
            const { data, error } = await this.supabase.from('assets').select('*');
            if (!error && data) {
                return data as Asset[];
            }
        }
        const local = localStorage.getItem(KEYS.ASSETS);
        return local ? JSON.parse(local) : [];
    }

    async saveAsset(asset: Asset): Promise<void> {
        const assets = await this.getAssets();
        const index = assets.findIndex(a => a.id === asset.id);
        if (index >= 0) assets[index] = asset;
        else assets.push(asset);
        localStorage.setItem(KEYS.ASSETS, JSON.stringify(assets));

        if (this.isOnline) {
            const { data: { user } } = await this.supabase.auth.getUser();
            if (user) {
                await this.supabase.from('assets').upsert({
                    ...asset,
                    user_id: user.id
                });
            }
        }
    }

    async deleteAsset(id: string): Promise<void> {
        const assets = await this.getAssets();
        const filtered = assets.filter(a => a.id !== id);
        localStorage.setItem(KEYS.ASSETS, JSON.stringify(filtered));

        if (this.isOnline) {
            await this.supabase.from('assets').delete().eq('id', id);
        }
    }
}

export const store = new DataStore();

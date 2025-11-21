import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
});

export async function POST(req: Request) {
    try {
        const supabase = createRouteHandlerClient({ cookies });
        const { data: { session } } = await supabase.auth.getSession();

        // Mock session support for dev
        const isMock = req.headers.get('x-mock-session') === 'true';

        if (!session && !isMock) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { item, price, savageMode } = await req.json();

        // Fetch user's financial context
        let dailyBudget = 50; // Default fallback
        let spentToday = 0;

        if (!isMock && session) {
            const { data: simulation } = await supabase
                .from('simulations')
                .select('*')
                .eq('user_id', session.user.id)
                .single();

            if (simulation) {
                // Simple daily budget calc: (Income - Spend) / 30
                // In a real app, this would be more complex (considering savings goals, etc.)
                const disposableIncome = simulation.monthly_income - simulation.monthly_spend;
                dailyBudget = Math.max(10, disposableIncome / 30);
            }
        }

        // AI Decision Logic
        const systemPrompt = savageMode
            ? `You are a ruthless, roast-heavy financial dominance AI. The user wants to buy "${item}" for $${price}. Their daily safe spend budget is $${dailyBudget.toFixed(2)}. 
           If the price is > 50% of their daily budget, DENY it and roast them hard for being broke/irresponsible. 
           If it's cheap, APPROVE it but maybe give a backhanded compliment.
           Output JSON: { "decision": "APPROVED" | "DENIED", "message": "string", "reason": "string" }`
            : `You are a helpful, rational financial assistant. The user wants to buy "${item}" for $${price}. Their daily safe spend budget is $${dailyBudget.toFixed(2)}.
           Analyze if this fits their budget. Be encouraging but firm.
           Output JSON: { "decision": "APPROVED" | "DENIED", "message": "string", "reason": "string" }`;

        const completion = await openai.chat.completions.create({
            messages: [{ role: "system", content: systemPrompt }],
            model: "gpt-4-turbo-preview",
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(completion.choices[0].message.content || '{}');

        return NextResponse.json(result);

    } catch (error) {
        console.error('Permission Engine Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

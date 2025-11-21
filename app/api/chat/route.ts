import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';
import { SimulationConfig, SimulationEvent } from '@/lib/simulation';

// Initialize OpenAI (this will fail gracefully if no key is present)
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
});

export async function POST(req: Request) {
    try {
        const { message, config, events } = await req.json();

        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json({
                response: "I'm currently running in 'Demo Mode' because my brain (API Key) hasn't been connected yet. But I can see your net worth is $" + config.currentSavings.toLocaleString() + "."
            });
        }

        const systemPrompt = `
      You are Stride, an elite financial advisor for high-net-worth individuals.
      
      USER CONTEXT:
      - Age: ${config.currentAge}
      - Retirement Age: ${config.retirementAge}
      - Current Savings: $${config.currentSavings}
      - Monthly Income: $${config.monthlyIncome}
      - Monthly Spend: $${config.monthlySpend}
      - Inflation Assumption: ${(config.inflationRate * 100)}%
      - Market Return Assumption: ${(config.annualReturnRate * 100)}%
      
      EVENTS TIMELINE:
      ${events.map((e: any) => `- Age ${e.startAge}: ${e.name} (${e.type}) - $${e.amount}`).join('\n')}

      YOUR GOAL:
      Provide specific, mathematical, and actionable advice. Do not be vague. 
      If the user asks "Can I afford X?", calculate the impact on their retirement date.
      Be concise. Use bold text for key numbers.
    `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message }
            ],
            temperature: 0.7,
        });

        return NextResponse.json({
            response: completion.choices[0].message.content
        });

    } catch (error) {
        console.error('AI Error:', error);
        return NextResponse.json(
            { response: "I'm having trouble connecting to the financial markets right now. Please try again later." },
            { status: 500 }
        );
    }
}

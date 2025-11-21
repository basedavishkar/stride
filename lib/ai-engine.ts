
import { SimulationConfig, SimulationEvent } from './simulation';
import { runMonteCarlo } from './monte-carlo';

export type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
    intent?: string; // For debugging
};

// A simple intent parser for the "Local AI"
// In a real app, this would call OpenAI/Anthropic
export async function processUserQuery(
    query: string,
    config: SimulationConfig,
    events: SimulationEvent[]
): Promise<ChatMessage> {
    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: query, config, events })
        });

        const data = await res.json();

        return {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: data.response,
            timestamp: Date.now(),
            intent: 'ai-response'
        };
    } catch (err) {
        return {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: "I'm having trouble reaching the server. Please check your connection.",
            timestamp: Date.now(),
            intent: 'error'
        };
    }
}

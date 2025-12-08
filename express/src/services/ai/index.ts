/**
 * TLD.EXPRESS AI Services - OpenRouter Client
 * Unified AI client for all domain analysis and content generation
 */

import { z } from 'zod';
import { AI_MODELS } from '../../config';

// ============ Types ============

export interface AIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface AICompletionOptions {
    model?: keyof typeof AI_MODELS;
    temperature?: number;
    maxTokens?: number;
}

export interface AIResponse {
    content: string;
    model: string;
    usage: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}

// ============ OpenRouter Client ============

export class OpenRouterClient {
    private apiKey: string;
    private baseUrl = 'https://openrouter.ai/api/v1';

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async chat(
        messages: AIMessage[],
        options: AICompletionOptions = {}
    ): Promise<AIResponse> {
        const modelKey = options.model || 'default';
        const model = AI_MODELS[modelKey];

        const response = await fetch(`${this.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://tld.express',
                'X-Title': 'TLD.EXPRESS',
            },
            body: JSON.stringify({
                model,
                messages,
                temperature: options.temperature ?? 0.7,
                max_tokens: options.maxTokens ?? 2000,
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
        }

        const data = await response.json() as any;

        return {
            content: data.choices?.[0]?.message?.content || '',
            model: data.model,
            usage: {
                promptTokens: data.usage?.prompt_tokens || 0,
                completionTokens: data.usage?.completion_tokens || 0,
                totalTokens: data.usage?.total_tokens || 0,
            },
        };
    }

    async generateStructured<T>(
        prompt: string,
        schema: z.ZodType<T>,
        options: AICompletionOptions = {}
    ): Promise<T> {
        const systemPrompt = `You are a domain analysis expert. Respond ONLY with valid JSON matching this schema: ${JSON.stringify(zodToJsonSchema(schema))}`;

        const response = await this.chat([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
        ], { ...options, temperature: 0.3 });

        // Parse and validate
        try {
            const parsed = JSON.parse(response.content);
            return schema.parse(parsed);
        } catch (error) {
            throw new Error(`Failed to parse AI response: ${error}`);
        }
    }
}

// ============ Helper: Zod to JSON Schema (simplified) ============

function zodToJsonSchema(schema: z.ZodType<any>): any {
    // Simplified conversion - in production use zod-to-json-schema
    const description = (schema as any).description || 'Unknown';
    return { type: 'object', description };
}

// ============ Singleton Factory ============

let clientInstance: OpenRouterClient | null = null;

export function getAIClient(apiKey: string): OpenRouterClient {
    if (!clientInstance) {
        clientInstance = new OpenRouterClient(apiKey);
    }
    return clientInstance;
}

/**
 * TLD.EXPRESS Configuration
 * Environment validation and application settings
 */

import { z } from 'zod';
import type { AppBindings } from '../types/api';

// ============ Environment Schema ============

export const envSchema = z.object({
    // Cloudflare bindings (validated at runtime)
    OPENROUTER_API_KEY: z.string().min(1, 'OpenRouter API key is required'),
    JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
    JWT_REFRESH_SECRET: z.string().min(32, 'JWT refresh secret must be at least 32 characters'),
    ENVIRONMENT: z.enum(['development', 'staging', 'production']).default('development'),

    // Optional
    ENCRYPTION_KEY: z.string().optional(),
    WEBHOOK_SECRET: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

// ============ FlipScore Weights ============

export const FLIPSCORE_WEIGHTS = {
    seo: 0.25,            // 250 points max
    brandability: 0.25,   // 250 points max
    marketability: 0.20,  // 200 points max
    technical: 0.15,      // 150 points max
    trends: 0.15,         // 150 points max
} as const;

// ============ Cache TTLs (seconds) ============

export const CACHE_TTLS = {
    domainAnalysis: 3600,           // 1 hour
    flipscore: 3600,                // 1 hour
    marketTrends: 86400,            // 24 hours
    userSession: 900,               // 15 minutes
    apiKeyValidation: 300,          // 5 minutes
} as const;

// ============ Rate Limits ============

export const RATE_LIMITS = {
    free: {
        requestsPerMinute: 10,
        requestsPerHour: 50,
        dailyAnalyses: 3,
    },
    starter: {
        requestsPerMinute: 30,
        requestsPerHour: 200,
        dailyAnalyses: 25,
    },
    pro: {
        requestsPerMinute: 60,
        requestsPerHour: 500,
        dailyAnalyses: 100,
    },
    enterprise: {
        requestsPerMinute: 200,
        requestsPerHour: 2000,
        dailyAnalyses: -1,  // Unlimited
    },
} as const;

// ============ AI Model Configuration ============

export const AI_MODELS = {
    // Fast, cheap for simple tasks
    cheap: 'x-ai/grok-4.1-fast',

    // Balanced for most analysis
    balanced: 'anthropic/claude-3.5-haiku-20241022',

    // Premium for complex analysis
    premium: 'anthropic/claude-sonnet-4-20250514',

    // Default
    default: 'x-ai/grok-4.1-fast',
} as const;

// ============ Application Config ============

export interface AppConfig {
    environment: string;
    version: string;
    flipscore: typeof FLIPSCORE_WEIGHTS;
    cache: typeof CACHE_TTLS;
    rateLimits: typeof RATE_LIMITS;
    aiModels: typeof AI_MODELS;
    jwt: {
        accessTokenExpiry: number;  // seconds
        refreshTokenExpiry: number; // seconds
        issuer: string;
    };
}

export const config: AppConfig = {
    environment: 'development',
    version: '1.0.0',
    flipscore: FLIPSCORE_WEIGHTS,
    cache: CACHE_TTLS,
    rateLimits: RATE_LIMITS,
    aiModels: AI_MODELS,
    jwt: {
        accessTokenExpiry: 900,       // 15 minutes
        refreshTokenExpiry: 604800,   // 7 days
        issuer: 'tld.express',
    },
};

// ============ Validate Environment ============

export function validateEnv(env: Partial<EnvConfig>): EnvConfig {
    const result = envSchema.safeParse(env);
    if (!result.success) {
        const errors = result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`);
        throw new Error(`Environment validation failed:\n${errors.join('\n')}`);
    }
    return result.data;
}

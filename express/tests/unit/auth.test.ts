/**
 * TLD.EXPRESS Unit Tests - Auth Utilities
 * Tests for JWT, API key validation, and auth middleware
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getFlipScoreGrade, getExtensionAuthority } from '../../src/config/constants';
import { validateEnv, FLIPSCORE_WEIGHTS, RATE_LIMITS, CACHE_TTLS } from '../../src/config';

// ============ Constants Tests ============

describe('FlipScore Grade Thresholds', () => {
    it('should return ELITE for scores >= 850', () => {
        expect(getFlipScoreGrade(850)).toBe('ELITE');
        expect(getFlipScoreGrade(900)).toBe('ELITE');
        expect(getFlipScoreGrade(1000)).toBe('ELITE');
    });

    it('should return STRONG for scores 700-849', () => {
        expect(getFlipScoreGrade(700)).toBe('STRONG');
        expect(getFlipScoreGrade(750)).toBe('STRONG');
        expect(getFlipScoreGrade(849)).toBe('STRONG');
    });

    it('should return WORKABLE for scores 500-699', () => {
        expect(getFlipScoreGrade(500)).toBe('WORKABLE');
        expect(getFlipScoreGrade(600)).toBe('WORKABLE');
        expect(getFlipScoreGrade(699)).toBe('WORKABLE');
    });

    it('should return WEAK for scores < 500', () => {
        expect(getFlipScoreGrade(0)).toBe('WEAK');
        expect(getFlipScoreGrade(250)).toBe('WEAK');
        expect(getFlipScoreGrade(499)).toBe('WEAK');
    });
});

describe('Extension Authority', () => {
    it('should return 100 for .com', () => {
        expect(getExtensionAuthority('com')).toBe(100);
    });

    it('should return 85 for .ai', () => {
        expect(getExtensionAuthority('ai')).toBe(85);
    });

    it('should return 75 for .net', () => {
        expect(getExtensionAuthority('net')).toBe(75);
    });

    it('should return 65 for .io', () => {
        expect(getExtensionAuthority('io')).toBe(65);
    });

    it('should return default 25 for unknown extensions', () => {
        expect(getExtensionAuthority('unknownext')).toBe(25);
    });

    it('should be case insensitive', () => {
        expect(getExtensionAuthority('COM')).toBe(100);
        expect(getExtensionAuthority('Io')).toBe(65);
    });
});

// ============ Config Tests ============

describe('FlipScore Weights', () => {
    it('should sum to 1.0', () => {
        const sum =
            FLIPSCORE_WEIGHTS.seo +
            FLIPSCORE_WEIGHTS.brandability +
            FLIPSCORE_WEIGHTS.marketability +
            FLIPSCORE_WEIGHTS.technical +
            FLIPSCORE_WEIGHTS.trends;
        expect(sum).toBe(1.0);
    });

    it('should have correct individual weights', () => {
        expect(FLIPSCORE_WEIGHTS.seo).toBe(0.25);
        expect(FLIPSCORE_WEIGHTS.brandability).toBe(0.25);
        expect(FLIPSCORE_WEIGHTS.marketability).toBe(0.20);
        expect(FLIPSCORE_WEIGHTS.technical).toBe(0.15);
        expect(FLIPSCORE_WEIGHTS.trends).toBe(0.15);
    });
});

describe('Rate Limits', () => {
    it('should have tier_based limits', () => {
        expect(RATE_LIMITS.free.dailyAnalyses).toBe(3);
        expect(RATE_LIMITS.starter.dailyAnalyses).toBe(25);
        expect(RATE_LIMITS.pro.dailyAnalyses).toBe(100);
        expect(RATE_LIMITS.enterprise.dailyAnalyses).toBe(-1); // Unlimited
    });

    it('should increase limits with higher tiers', () => {
        expect(RATE_LIMITS.starter.requestsPerMinute).toBeGreaterThan(RATE_LIMITS.free.requestsPerMinute);
        expect(RATE_LIMITS.pro.requestsPerMinute).toBeGreaterThan(RATE_LIMITS.starter.requestsPerMinute);
        expect(RATE_LIMITS.enterprise.requestsPerMinute).toBeGreaterThan(RATE_LIMITS.pro.requestsPerMinute);
    });
});

describe('Cache TTLs', () => {
    it('should have proper TTL values', () => {
        expect(CACHE_TTLS.domainAnalysis).toBe(3600);      // 1 hour
        expect(CACHE_TTLS.flipscore).toBe(3600);           // 1 hour
        expect(CACHE_TTLS.marketTrends).toBe(86400);       // 24 hours
        expect(CACHE_TTLS.userSession).toBe(900);          // 15 minutes
        expect(CACHE_TTLS.apiKeyValidation).toBe(300);     // 5 minutes
    });
});

// ============ Environment Validation Tests ============

describe('Environment Validation', () => {
    it('should pass with valid environment', () => {
        const validEnv = {
            OPENROUTER_API_KEY: 'sk-test-key-12345',
            JWT_SECRET: 'a'.repeat(32),
            JWT_REFRESH_SECRET: 'b'.repeat(32),
            ENVIRONMENT: 'development' as const,
        };

        const result = validateEnv(validEnv);
        expect(result).toBeDefined();
        expect(result.ENVIRONMENT).toBe('development');
    });

    it('should fail without API key', () => {
        const invalidEnv = {
            JWT_SECRET: 'a'.repeat(32),
            JWT_REFRESH_SECRET: 'b'.repeat(32),
        };

        expect(() => validateEnv(invalidEnv as any)).toThrow();
    });

    it('should fail with short JWT secret', () => {
        const invalidEnv = {
            OPENROUTER_API_KEY: 'sk-test',
            JWT_SECRET: 'short',
            JWT_REFRESH_SECRET: 'b'.repeat(32),
        };

        expect(() => validateEnv(invalidEnv)).toThrow();
    });

    it('should default environment to development', () => {
        const envWithoutEnv = {
            OPENROUTER_API_KEY: 'sk-test',
            JWT_SECRET: 'a'.repeat(32),
            JWT_REFRESH_SECRET: 'b'.repeat(32),
        };

        const result = validateEnv(envWithoutEnv);
        expect(result.ENVIRONMENT).toBe('development');
    });

    it('should accept valid environment values', () => {
        const envs = ['development', 'staging', 'production'] as const;

        for (const env of envs) {
            const result = validateEnv({
                OPENROUTER_API_KEY: 'sk-test',
                JWT_SECRET: 'a'.repeat(32),
                JWT_REFRESH_SECRET: 'b'.repeat(32),
                ENVIRONMENT: env,
            });
            expect(result.ENVIRONMENT).toBe(env);
        }
    });
});

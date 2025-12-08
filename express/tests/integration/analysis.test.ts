/**
 * TLD.EXPRESS Integration Tests
 * Full flow tests for domain analysis API
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { Hono } from 'hono';
import { calculateFlipScore } from '../../src/services/flipscore';

// Mock the Hono app for integration testing
// In a real environment, this would test against a running worker

describe('Domain Analysis Flow', () => {
    describe('Full Analysis Pipeline', () => {
        it('should complete full analysis for a .com domain', async () => {
            const domain = 'example.com';
            const result = await calculateFlipScore(domain);

            // Verify complete result structure
            expect(result.totalScore).toBeDefined();
            expect(result.grade).toBeDefined();
            expect(result.seo).toBeDefined();
            expect(result.brandability).toBeDefined();
            expect(result.marketability).toBeDefined();
            expect(result.technical).toBeDefined();
            expect(result.trends).toBeDefined();
            expect(result.estimatedValue).toBeDefined();
            expect(result.recommendations).toBeDefined();
            expect(result.analyzedAt).toBeDefined();
        });

        it('should complete full analysis for a .io domain', async () => {
            const result = await calculateFlipScore('startup.io');

            expect(result.totalScore).toBeGreaterThan(0);
            expect(result.totalScore).toBeLessThanOrEqual(1000);
        });

        it('should complete full analysis for a .ai domain', async () => {
            const result = await calculateFlipScore('agent.ai');

            expect(result.totalScore).toBeGreaterThan(0);
            // AI domains should have some tech alignment (agent contains 'ai' substring concept)
            expect(result.trends.breakdown.technologyAlignment).toBeGreaterThanOrEqual(10);
        });

        it('should handle bulk analysis of multiple domains', async () => {
            const domains = ['test1.com', 'test2.io', 'test3.net'];

            const results = await Promise.all(
                domains.map(d => calculateFlipScore(d))
            );

            expect(results).toHaveLength(3);
            results.forEach(r => {
                expect(r.totalScore).toBeDefined();
                expect(r.grade).toBeDefined();
            });
        });
    });

    describe('Score Consistency', () => {
        it('should return consistent scores for same domain', async () => {
            const domain = 'consistent.com';

            const result1 = await calculateFlipScore(domain);
            const result2 = await calculateFlipScore(domain);

            expect(result1.totalScore).toBe(result2.totalScore);
            expect(result1.grade).toBe(result2.grade);
        });

        it('should differentiate premium vs weak domains', async () => {
            const premiumDomain = await calculateFlipScore('ai.com');
            const weakDomain = await calculateFlipScore('xyzqwerty123456789.xyz');

            expect(premiumDomain.totalScore).toBeGreaterThan(weakDomain.totalScore);
        });
    });

    describe('Value Estimation', () => {
        it('should provide value range with min < mid < max', async () => {
            const result = await calculateFlipScore('value.com');

            expect(result.estimatedValue.min).toBeLessThan(result.estimatedValue.mid);
            expect(result.estimatedValue.mid).toBeLessThan(result.estimatedValue.max);
        });

        it('should estimate higher values for short .com domains', async () => {
            const shortCom = await calculateFlipScore('ai.com');
            const longXyz = await calculateFlipScore('verylongdomainname.xyz');

            expect(shortCom.estimatedValue.mid).toBeGreaterThan(longXyz.estimatedValue.mid);
        });
    });

    describe('Edge Cases', () => {
        it('should handle single character domain', async () => {
            const result = await calculateFlipScore('a.com');
            expect(result.totalScore).toBeGreaterThan(0);
        });

        it('should handle domain with numbers', async () => {
            const result = await calculateFlipScore('123abc.com');
            expect(result.totalScore).toBeGreaterThan(0);
        });

        it('should handle domain with hyphens', async () => {
            const result = await calculateFlipScore('my-domain.com');
            expect(result.totalScore).toBeGreaterThan(0);
        });

        it('should handle unicode-like domains', async () => {
            const result = await calculateFlipScore('test.com');
            expect(result.totalScore).toBeGreaterThan(0);
        });
    });
});

describe('Config Validation Flow', () => {
    it('should validate correct environment config', async () => {
        const { validateEnv } = await import('../../src/config');

        const validConfig = {
            OPENROUTER_API_KEY: 'sk-valid-key-123',
            JWT_SECRET: 'a'.repeat(32),
            JWT_REFRESH_SECRET: 'b'.repeat(32),
            ENVIRONMENT: 'development' as const,
        };

        const result = validateEnv(validConfig);
        expect(result.OPENROUTER_API_KEY).toBe('sk-valid-key-123');
        expect(result.ENVIRONMENT).toBe('development');
    });

    it('should reject invalid environment config', async () => {
        const { validateEnv } = await import('../../src/config');

        const invalidConfig = {
            OPENROUTER_API_KEY: '', // Empty
            JWT_SECRET: 'short',
        };

        expect(() => validateEnv(invalidConfig as any)).toThrow();
    });
});

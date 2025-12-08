/**
 * TLD.EXPRESS Unit Tests - AI Services (Mocked)
 * Tests for OpenRouter client and domain analysis
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenRouterClient } from '../../src/services/ai';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('OpenRouterClient', () => {
    let client: OpenRouterClient;

    beforeEach(() => {
        client = new OpenRouterClient('test-api-key');
        mockFetch.mockReset();
    });

    describe('constructor', () => {
        it('should create client with API key', () => {
            const testClient = new OpenRouterClient('my-key');
            expect(testClient).toBeInstanceOf(OpenRouterClient);
        });
    });

    describe('chat', () => {
        it('should make correct API request', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({
                    choices: [{ message: { content: 'Test response' } }],
                    model: 'test-model',
                    usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
                }),
            });

            const result = await client.chat([
                { role: 'user', content: 'Hello' }
            ]);

            expect(mockFetch).toHaveBeenCalledTimes(1);
            expect(result.content).toBe('Test response');
            expect(result.usage.totalTokens).toBe(30);
        });

        it('should include correct headers', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({
                    choices: [{ message: { content: 'OK' } }],
                    usage: {},
                }),
            });

            await client.chat([{ role: 'user', content: 'Test' }]);

            const [url, options] = mockFetch.mock.calls[0];
            expect(options.headers['Authorization']).toBe('Bearer test-api-key');
            expect(options.headers['Content-Type']).toBe('application/json');
        });

        it('should throw on API error', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 401,
                text: () => Promise.resolve('Unauthorized'),
            });

            await expect(
                client.chat([{ role: 'user', content: 'Test' }])
            ).rejects.toThrow('OpenRouter API error: 401');
        });

        it('should handle empty response', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({
                    choices: [],
                    usage: {},
                }),
            });

            const result = await client.chat([{ role: 'user', content: 'Test' }]);
            expect(result.content).toBe('');
        });
    });
});

// ============ Domain Analysis (Fallback) Tests ============

import { generateDomainAnalysis, rankDomain } from '../../src/services/ai/domain-analysis';
import { calculateFlipScore } from '../../src/services/flipscore';

describe('Domain Analysis - Fallback Mode', () => {
    beforeEach(() => {
        // Mock to fail so fallback is used
        mockFetch.mockRejectedValue(new Error('API unavailable'));
    });

    it('should return fallback analysis when API fails', async () => {
        const flipscore = await calculateFlipScore('test.com');
        const result = await generateDomainAnalysis('test.com', flipscore, 'fake-key');

        expect(result).toBeDefined();
        expect(result.summary).toBeDefined();
        expect(result.valueProposition).toBeDefined();
        expect(Array.isArray(result.recommendations)).toBe(true);
        expect(Array.isArray(result.targetBuyers)).toBe(true);
    });

    it('should set correct summary based on grade', async () => {
        const flipscore = await calculateFlipScore('ai.com');
        const result = await generateDomainAnalysis('ai.com', flipscore, 'fake-key');

        expect(result.summary).toContain('ai.com');
    });
});

describe('rankDomain - Fallback Mode', () => {
    beforeEach(() => {
        mockFetch.mockRejectedValue(new Error('API unavailable'));
    });

    it('should return heuristic score on API failure', async () => {
        const result = await rankDomain('test.com', 'fake-key');

        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(100);
        expect(result.reasoning).toBeDefined();
    });

    it('should score shorter domains higher', async () => {
        const short = await rankDomain('ai.com', 'fake-key');
        const long = await rankDomain('verylongdomainname.com', 'fake-key');

        expect(short.score).toBeGreaterThan(long.score);
    });
});

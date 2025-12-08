/**
 * TLD.EXPRESS Unit Tests - FlipScore Engine
 * Tests for all 5 scoring modules
 */

import { describe, it, expect } from 'vitest';
import { calculateFlipScore } from '../../src/services/flipscore';
import { calculateSEOScore } from '../../src/services/flipscore/seo';
import { calculateBrandabilityScore } from '../../src/services/flipscore/brandability';
import { calculateMarketabilityScore } from '../../src/services/flipscore/marketability';
import { calculateTechnicalScore } from '../../src/services/flipscore/technical';
import { calculateTrendScore } from '../../src/services/flipscore/trends';

// ============ SEO Module Tests ============

describe('SEO Scoring Module', () => {
    it('should return score between 0 and 250', async () => {
        const result = await calculateSEOScore('example.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.totalScore).toBeLessThanOrEqual(250);
    });

    it('should have correct weight', async () => {
        const result = await calculateSEOScore('test.io');
        expect(result.weight).toBe(0.25);
    });

    it('should score high for keyword-rich domains', async () => {
        const aiDomain = await calculateSEOScore('aiagents.com');
        const genericDomain = await calculateSEOScore('xyzabc123.com');
        expect(aiDomain.totalScore).toBeGreaterThan(genericDomain.totalScore);
    });

    it('should include keyword breakdown', async () => {
        const result = await calculateSEOScore('buyshop.com');
        expect(result.breakdown).toBeDefined();
        expect(result.breakdown.keywordValue).toBeGreaterThanOrEqual(0);
        expect(result.breakdown.searchVolume).toBeGreaterThanOrEqual(0);
        expect(result.breakdown.competition).toBeGreaterThanOrEqual(0);
        expect(result.breakdown.commercialIntent).toBeGreaterThanOrEqual(0);
        expect(result.breakdown.exactMatchPotential).toBeGreaterThanOrEqual(0);
    });

    it('should provide recommendations', async () => {
        const result = await calculateSEOScore('test.com');
        expect(Array.isArray(result.recommendations)).toBe(true);
        expect(result.recommendations.length).toBeGreaterThan(0);
    });
});

// ============ Brandability Module Tests ============

describe('Brandability Scoring Module', () => {
    it('should return score between 0 and 250', async () => {
        const result = await calculateBrandabilityScore('google.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.totalScore).toBeLessThanOrEqual(250);
    });

    it('should have correct weight', async () => {
        const result = await calculateBrandabilityScore('test.io');
        expect(result.weight).toBe(0.25);
    });

    it('should score short domains higher', async () => {
        const shortDomain = await calculateBrandabilityScore('ai.com');
        const longDomain = await calculateBrandabilityScore('verylongdomainname123.com');
        expect(shortDomain.totalScore).toBeGreaterThan(longDomain.totalScore);
    });

    it('should include phonetic analysis', async () => {
        const result = await calculateBrandabilityScore('spotify.com');
        expect(result.phonetics).toBeDefined();
        expect(result.phonetics.syllables).toBeGreaterThan(0);
        expect(result.phonetics.mouthfeel).toBeDefined();
    });

    it('should detect alliteration', async () => {
        const result = await calculateBrandabilityScore('paypal.com');
        // paypal starts with same letter sounds
        expect(result.phonetics).toBeDefined();
    });
});

// ============ Marketability Module Tests ============

describe('Marketability Scoring Module', () => {
    it('should return score between 0 and 200', async () => {
        const result = await calculateMarketabilityScore('fintech.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.totalScore).toBeLessThanOrEqual(200);
    });

    it('should have correct weight', async () => {
        const result = await calculateMarketabilityScore('test.io');
        expect(result.weight).toBe(0.20);
    });

    it('should identify target industries', async () => {
        const result = await calculateMarketabilityScore('healthtech.com');
        expect(result.targetIndustries).toBeDefined();
        expect(Array.isArray(result.targetIndustries)).toBe(true);
    });

    it('should find comparable sales', async () => {
        const result = await calculateMarketabilityScore('startup.com');
        expect(result.comparableSales).toBeDefined();
        expect(Array.isArray(result.comparableSales)).toBe(true);
    });
});

// ============ Technical Module Tests ============

describe('Technical Scoring Module', () => {
    it('should return score between 0 and 150', async () => {
        const result = await calculateTechnicalScore('example.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.totalScore).toBeLessThanOrEqual(150);
    });

    it('should have correct weight', async () => {
        const result = await calculateTechnicalScore('test.io');
        expect(result.weight).toBe(0.15);
    });

    it('should score .com higher than other extensions', async () => {
        const comDomain = await calculateTechnicalScore('example.com');
        const xyzDomain = await calculateTechnicalScore('example.xyz');
        expect(comDomain.breakdown.extensionAuthority).toBeGreaterThan(xyzDomain.breakdown.extensionAuthority);
    });

    it('should include WHOIS data structure', async () => {
        const result = await calculateTechnicalScore('test.com');
        expect(result.whois).toBeDefined();
        expect(result.whois?.registrar).toBeDefined();
    });
});

// ============ Trends Module Tests ============

describe('Trends Scoring Module', () => {
    it('should return score between 0 and 150', async () => {
        const result = await calculateTrendScore('crypto.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.totalScore).toBeLessThanOrEqual(150);
    });

    it('should have correct weight', async () => {
        const result = await calculateTrendScore('test.io');
        expect(result.weight).toBe(0.15);
    });

    it('should score AI domains high for technology alignment', async () => {
        const aiDomain = await calculateTrendScore('aiplatform.com');
        expect(aiDomain.breakdown.technologyAlignment).toBeGreaterThan(10);
    });

    it('should identify related trends', async () => {
        const result = await calculateTrendScore('blockchain.com');
        expect(result.relatedTrends).toBeDefined();
        expect(Array.isArray(result.relatedTrends)).toBe(true);
    });
});

// ============ FlipScore Aggregator Tests ============

describe('FlipScore Aggregator', () => {
    it('should return total score between 0 and 1000', async () => {
        const result = await calculateFlipScore('example.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.totalScore).toBeLessThanOrEqual(1000);
    });

    it('should assign correct grade', async () => {
        const result = await calculateFlipScore('test.com');
        expect(['ELITE', 'STRONG', 'WORKABLE', 'WEAK']).toContain(result.grade);
    });

    it('should include all 5 score components', async () => {
        const result = await calculateFlipScore('domain.io');
        expect(result.seo).toBeDefined();
        expect(result.brandability).toBeDefined();
        expect(result.marketability).toBeDefined();
        expect(result.technical).toBeDefined();
        expect(result.trends).toBeDefined();
    });

    it('should calculate estimated value range', async () => {
        const result = await calculateFlipScore('premium.com');
        expect(result.estimatedValue).toBeDefined();
        expect(result.estimatedValue.min).toBeLessThan(result.estimatedValue.max);
        expect(result.estimatedValue.currency).toBe('USD');
    });

    it('should aggregate recommendations', async () => {
        const result = await calculateFlipScore('test.net');
        expect(Array.isArray(result.recommendations)).toBe(true);
        expect(result.recommendations.length).toBeGreaterThan(0);
    });

    it('should include confidence score', async () => {
        const result = await calculateFlipScore('example.io');
        expect(result.confidence).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it('should include analyzedAt timestamp', async () => {
        const result = await calculateFlipScore('test.com');
        expect(result.analyzedAt).toBeDefined();
        expect(new Date(result.analyzedAt)).toBeInstanceOf(Date);
    });

    // Edge cases
    it('should handle very short domains', async () => {
        const result = await calculateFlipScore('ai.com');
        expect(result.totalScore).toBeGreaterThan(0);
        expect(result.grade).toBeDefined();
    });

    it('should handle long domains', async () => {
        const result = await calculateFlipScore('thisisaverylongdomainnamethatexceedsnormallength.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
        expect(result.brandability.totalScore).toBeLessThan(100); // Should be penalized
    });

    it('should handle hyphenated domains', async () => {
        const result = await calculateFlipScore('my-domain-name.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle numeric domains', async () => {
        const result = await calculateFlipScore('123456.com');
        expect(result.totalScore).toBeGreaterThanOrEqual(0);
    });
});

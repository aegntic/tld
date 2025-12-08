/**
 * TLD.EXPRESS AI Services - Domain Analysis
 * AI-powered comprehensive domain analysis
 */

import { z } from 'zod';
import type { FlipScoreBreakdown, AnalysisResult } from '../../types/domain';
import { getAIClient } from './index';

// ============ Schemas ============

const DomainAnalysisSchema = z.object({
    summary: z.string().describe('2-3 sentence domain analysis summary'),
    valueProposition: z.string().describe('Key value proposition for this domain'),
    recommendations: z.array(z.string()).describe('Top 3-5 actionable recommendations'),
    targetBuyers: z.array(z.string()).describe('Top 3 ideal buyer profiles'),
    industryFit: z.array(z.string()).describe('Best-fit industries'),
    potentialBusinesses: z.array(z.string()).describe('Potential business ideas'),
});

type DomainAnalysisResult = z.infer<typeof DomainAnalysisSchema>;

// ============ Analysis Generator ============

export async function generateDomainAnalysis(
    domain: string,
    flipscore: FlipScoreBreakdown,
    apiKey: string
): Promise<DomainAnalysisResult> {
    const client = getAIClient(apiKey);

    const prompt = `Analyze the domain "${domain}" for a domain investor.

FlipScore: ${flipscore.totalScore}/1000 (${flipscore.grade})
Estimated Value: $${flipscore.estimatedValue.min.toLocaleString()} - $${flipscore.estimatedValue.max.toLocaleString()}

Score Breakdown:
- SEO: ${flipscore.seo.totalScore}/250
- Brandability: ${flipscore.brandability.totalScore}/250
- Marketability: ${flipscore.marketability.totalScore}/200
- Technical: ${flipscore.technical.totalScore}/150
- Trends: ${flipscore.trends.totalScore}/150

Provide a comprehensive analysis including:
1. Executive summary (2-3 sentences)
2. Key value proposition
3. Top 3-5 actionable recommendations
4. Top 3 ideal buyer profiles
5. Best-fit industries
6. Potential business ideas this domain could power`;

    try {
        const result = await client.generateStructured(prompt, DomainAnalysisSchema, {
            model: 'balanced',
            temperature: 0.7,
        });
        return result;
    } catch (error) {
        // Fallback to heuristic analysis
        return generateFallbackAnalysis(domain, flipscore);
    }
}

// ============ Fallback Analysis ============

function generateFallbackAnalysis(domain: string, flipscore: FlipScoreBreakdown): DomainAnalysisResult {
    const domainName = domain.split('.')[0];
    const grade = flipscore.grade;

    let qualityDesc = '';
    switch (grade) {
        case 'ELITE': qualityDesc = 'Premium, highly brandable'; break;
        case 'STRONG': qualityDesc = 'Strong commercial potential'; break;
        case 'WORKABLE': qualityDesc = 'Moderate value with niche appeal'; break;
        default: qualityDesc = 'Limited immediate value'; break;
    }

    return {
        summary: `${domain} is a ${qualityDesc} domain with a FlipScore of ${flipscore.totalScore}/1000. ${domainName.length <= 8 ? 'Its short length adds premium value.' : 'Consider the domain for niche applications.'}`,
        valueProposition: `${grade === 'ELITE' || grade === 'STRONG' ? 'Premium brand-ready' : 'Cost-effective'} domain suitable for ${flipscore.marketability.targetIndustries[0]?.industry || 'various'} industries.`,
        recommendations: [
            ...flipscore.recommendations.slice(0, 3),
            'Consider professional appraisal for accurate valuation',
            'Research comparable sales on NameBio and DNJournal',
        ].slice(0, 5),
        targetBuyers: [
            'Startups in target industries',
            'Domain investors and portfolios',
            'Established businesses looking to rebrand',
        ],
        industryFit: flipscore.marketability.targetIndustries.map(i => i.industry).slice(0, 3),
        potentialBusinesses: [
            `${domainName.charAt(0).toUpperCase() + domainName.slice(1)} - SaaS platform`,
            `${domainName.charAt(0).toUpperCase() + domainName.slice(1)} - Marketplace`,
            `${domainName.charAt(0).toUpperCase() + domainName.slice(1)} - Agency`,
        ],
    };
}

// ============ Quick Rank (from existing ai-client) ============

const RankSchema = z.object({
    score: z.number().min(0).max(100).describe('0-100 potential score'),
    reasoning: z.string().describe('One-sentence justification'),
});

export async function rankDomain(domain: string, apiKey: string): Promise<{ score: number; reasoning: string }> {
    const client = getAIClient(apiKey);

    const prompt = `Analyze the domain "${domain}" for a domain flipper. Give it a raw potential score (0-100) based on brandability, length, and extension value. Be critical.`;

    try {
        return await client.generateStructured(prompt, RankSchema, { model: 'cheap' });
    } catch {
        // Fallback
        const length = domain.split('.')[0].length;
        const score = Math.max(0, 60 - length * 3);
        return { score, reasoning: 'Heuristic score based on length and extension.' };
    }
}

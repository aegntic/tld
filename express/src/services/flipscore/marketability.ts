/**
 * TLD.EXPRESS FlipScore - Marketability Scoring Module
 * Weight: 200/1000 points (20%)
 */

import type { MarketabilityScore, IndustryMatch, ComparableSale } from '../../types/domain';
import { INDUSTRY_CATEGORIES } from '../../config/constants';

// ============ Marketability Score Calculator ============

export async function calculateMarketabilityScore(domain: string): Promise<MarketabilityScore> {
    const domainName = extractDomainName(domain);

    const commercialIntent = scoreCommercialIntent(domainName);
    const industryDemand = scoreIndustryDemand(domainName);
    const targetAudience = scoreTargetAudience(domainName);
    const competitiveLandscape = scoreCompetitiveLandscape(domainName);
    const monetizationPotential = scoreMonetizationPotential(domainName);

    const totalScore = commercialIntent + industryDemand + targetAudience + competitiveLandscape + monetizationPotential;

    const targetIndustries = identifyTargetIndustries(domainName);
    const comparableSales = findComparableSales(domainName);

    const recommendations = generateMarketabilityRecommendations({
        commercialIntent, industryDemand, targetAudience, competitiveLandscape, monetizationPotential,
    });

    return {
        totalScore: Math.min(200, totalScore),
        weight: 0.20,
        breakdown: { commercialIntent, industryDemand, targetAudience, competitiveLandscape, monetizationPotential },
        targetIndustries,
        comparableSales,
        recommendations,
    };
}

function extractDomainName(domain: string): string {
    return domain.split('.')[0].toLowerCase();
}

function scoreCommercialIntent(domainName: string): number {
    let score = 20;
    const commercialKeywords = ['pay', 'buy', 'sell', 'trade', 'market', 'store', 'shop', 'deal'];
    for (const kw of commercialKeywords) {
        if (domainName.includes(kw)) score += 10;
    }
    return Math.min(40, score);
}

function scoreIndustryDemand(domainName: string): number {
    let score = 20;
    const highDemand = ['ai', 'tech', 'health', 'finance', 'crypto', 'cloud'];
    for (const kw of highDemand) {
        if (domainName.includes(kw)) score += 12;
    }
    return Math.min(40, score);
}

function scoreTargetAudience(domainName: string): number {
    let score = 20;
    const audienceIndicators = ['pro', 'biz', 'enterprise', 'startup', 'agency'];
    for (const kw of audienceIndicators) {
        if (domainName.includes(kw)) score += 8;
    }
    if (domainName.length <= 8) score += 5;
    return Math.min(40, score);
}

function scoreCompetitiveLandscape(domainName: string): number {
    let score = 25;
    const saturatedMarkets = ['app', 'web', 'online', 'digital'];
    for (const kw of saturatedMarkets) {
        if (domainName.includes(kw)) score -= 5;
    }
    const nicheMarkets = ['local', 'niche', 'specific', 'custom'];
    for (const kw of nicheMarkets) {
        if (domainName.includes(kw)) score += 8;
    }
    return Math.max(0, Math.min(40, score));
}

function scoreMonetizationPotential(domainName: string): number {
    let score = 20;
    const highMonetization = ['saas', 'platform', 'service', 'consulting', 'agency'];
    for (const kw of highMonetization) {
        if (domainName.includes(kw)) score += 10;
    }
    return Math.min(40, score);
}

function identifyTargetIndustries(domainName: string): IndustryMatch[] {
    const matches: IndustryMatch[] = [];
    const industryKeywords: Record<string, string[]> = {
        technology: ['tech', 'code', 'dev', 'software', 'app'],
        finance: ['finance', 'pay', 'money', 'invest', 'bank'],
        healthcare: ['health', 'med', 'care', 'wellness'],
        ai_ml: ['ai', 'ml', 'data', 'neural', 'smart'],
        ecommerce: ['shop', 'store', 'buy', 'sell', 'market'],
    };

    for (const [industry, keywords] of Object.entries(industryKeywords)) {
        for (const kw of keywords) {
            if (domainName.includes(kw)) {
                matches.push({ industry, match: 80, marketSize: 500, growth: 15 });
                break;
            }
        }
    }
    return matches.slice(0, 3);
}

function findComparableSales(domainName: string): ComparableSale[] {
    // Mock comparable sales
    const basePrice = domainName.length <= 5 ? 25000 : domainName.length <= 10 ? 5000 : 1000;
    return [
        { domain: `similar-${domainName.slice(0, 4)}.com`, salePrice: basePrice * 0.8, saleDate: '2024-06-15', similarity: 75, source: 'NameBio' },
        { domain: `${domainName.slice(0, 3)}hub.com`, salePrice: basePrice * 1.2, saleDate: '2024-03-20', similarity: 60, source: 'DNJournal' },
    ];
}

function generateMarketabilityRecommendations(breakdown: Record<string, number>): string[] {
    const recs: string[] = [];
    if (breakdown.commercialIntent < 25) recs.push('Add commercial keywords for buyer appeal');
    if (breakdown.industryDemand < 25) recs.push('Target high-growth industries like AI, fintech');
    if (breakdown.monetizationPotential < 25) recs.push('SaaS/platform domains command premium prices');
    if (recs.length === 0) recs.push('Strong marketability profile');
    return recs;
}

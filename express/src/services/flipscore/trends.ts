/**
 * TLD.EXPRESS FlipScore - Trends Scoring Module
 * Weight: 150/1000 points (15%)
 */

import type { TrendScore, TrendData } from '../../types/domain';

// ============ Trends Score Calculator ============

export async function calculateTrendScore(domain: string): Promise<TrendScore> {
    const domainName = domain.split('.')[0].toLowerCase();

    const currentRelevance = scoreCurrentRelevance(domainName);
    const growthPotential = scoreGrowthPotential(domainName);
    const industryMomentum = scoreIndustryMomentum(domainName);
    const technologyAlignment = scoreTechnologyAlignment(domainName);
    const culturalResonance = scoreCulturalResonance(domainName);

    const totalScore = currentRelevance + growthPotential + industryMomentum + technologyAlignment + culturalResonance;

    const relatedTrends = identifyRelatedTrends(domainName);

    const recommendations = generateTrendRecommendations({
        currentRelevance, growthPotential, industryMomentum, technologyAlignment, culturalResonance,
    });

    return {
        totalScore: Math.min(150, totalScore),
        weight: 0.15,
        breakdown: { currentRelevance, growthPotential, industryMomentum, technologyAlignment, culturalResonance },
        relatedTrends,
        recommendations,
    };
}

function scoreCurrentRelevance(domainName: string): number {
    // 0-35 points: Today's market fit
    let score = 15;
    const hotTopics = ['ai', 'gpt', 'llm', 'agent', 'climate', 'ev', 'remote', 'defi'];
    for (const topic of hotTopics) {
        if (domainName.includes(topic)) score += 15;
    }
    return Math.min(35, score);
}

function scoreGrowthPotential(domainName: string): number {
    // 0-30 points: Future trajectory
    let score = 15;
    const growthSectors = ['ai', 'quantum', 'space', 'biotech', 'clean', 'solar'];
    for (const sector of growthSectors) {
        if (domainName.includes(sector)) score += 12;
    }
    return Math.min(30, score);
}

function scoreIndustryMomentum(domainName: string): number {
    // 0-30 points: Sector growth rate
    let score = 15;
    const highMomentum = ['fintech', 'healthtech', 'edtech', 'proptech', 'insurtech'];
    for (const sector of highMomentum) {
        if (domainName.includes(sector)) score += 10;
    }
    return Math.min(30, score);
}

function scoreTechnologyAlignment(domainName: string): number {
    // 0-25 points: AI, crypto, etc.
    let score = 10;
    const techTrends = ['ai', 'ml', 'blockchain', 'crypto', 'web3', 'metaverse', 'ar', 'vr'];
    for (const trend of techTrends) {
        if (domainName.includes(trend)) score += 12;
    }
    return Math.min(25, score);
}

function scoreCulturalResonance(domainName: string): number {
    // 0-30 points: Zeitgeist fit
    let score = 15;
    const cultural = ['green', 'eco', 'sustainable', 'inclusive', 'mindful', 'wellness'];
    for (const term of cultural) {
        if (domainName.includes(term)) score += 10;
    }
    return Math.min(30, score);
}

function identifyRelatedTrends(domainName: string): TrendData[] {
    const trends: TrendData[] = [];
    const trendKeywords: Record<string, { momentum: 'rising' | 'stable' | 'declining', forecast: string }> = {
        ai: { momentum: 'rising', forecast: 'Explosive growth through 2030' },
        crypto: { momentum: 'stable', forecast: 'Volatile but established' },
        cloud: { momentum: 'rising', forecast: 'Continued enterprise adoption' },
        web3: { momentum: 'declining', forecast: 'Hype cooling, utility emerging' },
    };

    for (const [keyword, data] of Object.entries(trendKeywords)) {
        if (domainName.includes(keyword)) {
            trends.push({ trend: keyword, relevance: 85, momentum: data.momentum, forecast: data.forecast });
        }
    }
    return trends.slice(0, 3);
}

function generateTrendRecommendations(breakdown: Record<string, number>): string[] {
    const recs: string[] = [];
    if (breakdown.currentRelevance < 20) recs.push('Target trending topics for immediate value');
    if (breakdown.technologyAlignment < 15) recs.push('AI/tech-aligned domains are in high demand');
    if (recs.length === 0) recs.push('Well-positioned for current trends');
    return recs;
}

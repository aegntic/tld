/**
 * TLD.EXPRESS FlipScore - Aggregator
 * Combines all 5 scoring modules into final FlipScore
 */

import type { FlipScoreBreakdown, ValueRange, Domain } from '../../types/domain';
import { FLIPSCORE_WEIGHTS, config } from '../../config';
import { getFlipScoreGrade } from '../../config/constants';
import { calculateSEOScore } from './seo';
import { calculateBrandabilityScore } from './brandability';
import { calculateMarketabilityScore } from './marketability';
import { calculateTechnicalScore } from './technical';
import { calculateTrendScore } from './trends';

// ============ Main FlipScore Calculator ============

export async function calculateFlipScore(domain: string): Promise<FlipScoreBreakdown> {
    // Run all 5 scoring modules in parallel
    const [seo, brandability, marketability, technical, trends] = await Promise.all([
        calculateSEOScore(domain),
        calculateBrandabilityScore(domain),
        calculateMarketabilityScore(domain),
        calculateTechnicalScore(domain),
        calculateTrendScore(domain),
    ]);

    // Calculate total score (0-1000)
    const totalScore = Math.round(
        seo.totalScore +
        brandability.totalScore +
        marketability.totalScore +
        technical.totalScore +
        trends.totalScore
    );

    // Determine grade
    const grade = getFlipScoreGrade(totalScore);

    // Calculate confidence (based on data quality)
    const confidence = calculateConfidence({ seo, brandability, marketability, technical, trends });

    // Estimate value range
    const estimatedValue = estimateValueRange(totalScore, grade, domain);

    // Aggregate recommendations
    const recommendations = aggregateRecommendations({ seo, brandability, marketability, technical, trends });

    return {
        totalScore,
        grade,
        confidence,
        seo,
        brandability,
        marketability,
        technical,
        trends,
        estimatedValue,
        recommendations,
        analyzedAt: new Date().toISOString(),
    };
}

// ============ Helper Functions ============

function calculateConfidence(scores: {
    seo: { totalScore: number };
    brandability: { totalScore: number };
    marketability: { totalScore: number };
    technical: { totalScore: number };
    trends: { totalScore: number };
}): number {
    // Higher scores generally mean more confident analysis
    // Technical and marketability with real data would increase confidence
    const totalPossible = 1000;
    const totalActual =
        scores.seo.totalScore +
        scores.brandability.totalScore +
        scores.marketability.totalScore +
        scores.technical.totalScore +
        scores.trends.totalScore;

    // Base confidence on score coverage + data availability
    const scoreCoverage = totalActual / totalPossible;

    // Currently using heuristics, so cap confidence
    const baseConfidence = 0.6 + (scoreCoverage * 0.3);

    return Math.round(baseConfidence * 100) / 100;
}

function estimateValueRange(totalScore: number, grade: string, domain: string): ValueRange {
    // Base multiplier based on domain length
    const domainName = domain.split('.')[0];
    let lengthMultiplier = 1;
    if (domainName.length <= 4) lengthMultiplier = 5;
    else if (domainName.length <= 6) lengthMultiplier = 2.5;
    else if (domainName.length <= 8) lengthMultiplier = 1.5;
    else if (domainName.length > 12) lengthMultiplier = 0.5;

    // Extension multiplier
    const extension = domain.split('.').pop()?.toLowerCase() || 'com';
    let extensionMultiplier = 1;
    if (extension === 'com') extensionMultiplier = 2;
    else if (extension === 'ai') extensionMultiplier = 1.8;
    else if (extension === 'io') extensionMultiplier = 1.2;
    else if (['net', 'org', 'co'].includes(extension)) extensionMultiplier = 0.8;

    // Grade-based base values
    let baseValues: { min: number; mid: number; max: number };
    switch (grade) {
        case 'ELITE':
            baseValues = { min: 25000, mid: 75000, max: 250000 };
            break;
        case 'STRONG':
            baseValues = { min: 5000, mid: 15000, max: 50000 };
            break;
        case 'WORKABLE':
            baseValues = { min: 500, mid: 2000, max: 8000 };
            break;
        default:
            baseValues = { min: 50, mid: 200, max: 1000 };
    }

    // Apply multipliers
    const multiplier = lengthMultiplier * extensionMultiplier;

    return {
        min: Math.round(baseValues.min * multiplier),
        mid: Math.round(baseValues.mid * multiplier),
        max: Math.round(baseValues.max * multiplier),
        currency: 'USD',
    };
}

function aggregateRecommendations(scores: {
    seo: { recommendations: string[] };
    brandability: { recommendations: string[] };
    marketability: { recommendations: string[] };
    technical: { recommendations: string[] };
    trends: { recommendations: string[] };
}): string[] {
    const allRecs: string[] = [];

    // Take top recommendation from each module
    if (scores.seo.recommendations.length > 0) {
        allRecs.push(`SEO: ${scores.seo.recommendations[0]}`);
    }
    if (scores.brandability.recommendations.length > 0) {
        allRecs.push(`Brand: ${scores.brandability.recommendations[0]}`);
    }
    if (scores.marketability.recommendations.length > 0) {
        allRecs.push(`Market: ${scores.marketability.recommendations[0]}`);
    }
    if (scores.technical.recommendations.length > 0) {
        allRecs.push(`Technical: ${scores.technical.recommendations[0]}`);
    }
    if (scores.trends.recommendations.length > 0) {
        allRecs.push(`Trends: ${scores.trends.recommendations[0]}`);
    }

    return allRecs;
}

// ============ Exports ============

export { calculateSEOScore } from './seo';
export { calculateBrandabilityScore } from './brandability';
export { calculateMarketabilityScore } from './marketability';
export { calculateTechnicalScore } from './technical';
export { calculateTrendScore } from './trends';

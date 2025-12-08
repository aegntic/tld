/**
 * TLD.EXPRESS FlipScore - SEO Scoring Module
 * Weight: 250/1000 points (25%)
 */

import type { SEOScore, KeywordData } from '../../types/domain';
import { HIGH_VALUE_KEYWORDS } from '../../config/constants';

// ============ SEO Score Calculator ============

export async function calculateSEOScore(domain: string): Promise<SEOScore> {
    const domainName = extractDomainName(domain);

    // Calculate all breakdown components
    const keywordValue = scoreKeywordValue(domainName);
    const searchVolume = estimateSearchVolume(domainName);
    const competition = analyzeCompetition(domainName);
    const commercialIntent = scoreCommercialIntent(domainName);
    const exactMatchPotential = scoreExactMatchPotential(domainName);

    // Sum breakdown (max 250)
    const totalScore = keywordValue + searchVolume + competition + commercialIntent + exactMatchPotential;

    // Extract keywords for analysis
    const keywords = extractKeywords(domainName);

    // Generate recommendations
    const recommendations = generateSEORecommendations({
        keywordValue,
        searchVolume,
        competition,
        commercialIntent,
        exactMatchPotential,
    });

    return {
        totalScore: Math.min(250, totalScore),
        weight: 0.25,
        breakdown: {
            keywordValue,
            searchVolume,
            competition,
            commercialIntent,
            exactMatchPotential,
        },
        keywords,
        recommendations,
    };
}

// ============ Helper Functions ============

function extractDomainName(domain: string): string {
    // Remove extension
    return domain.split('.')[0].toLowerCase();
}

function scoreKeywordValue(domainName: string): number {
    // 0-50 points: Commercial keyword value
    let score = 0;

    // Check for high-value keywords
    for (const keyword of HIGH_VALUE_KEYWORDS) {
        if (domainName.includes(keyword)) {
            score += 15;
        }
    }

    // Bonus for exact match to high-value keyword
    if (HIGH_VALUE_KEYWORDS.includes(domainName as any)) {
        score += 25;
    }

    // Check word length (shorter = more valuable for keywords)
    if (domainName.length <= 6) score += 10;
    else if (domainName.length <= 10) score += 5;

    return Math.min(50, score);
}

function estimateSearchVolume(domainName: string): number {
    // 0-50 points: Estimated search volume
    let score = 25; // Base score

    // Common words get higher search volume
    const commonWords = ['shop', 'buy', 'get', 'my', 'the', 'best', 'top', 'free', 'online'];
    for (const word of commonWords) {
        if (domainName.includes(word)) {
            score += 8;
        }
    }

    // Short domains tend to match more searches
    if (domainName.length <= 5) score += 15;
    else if (domainName.length <= 8) score += 10;
    else if (domainName.length <= 12) score += 5;

    return Math.min(50, score);
}

function analyzeCompetition(domainName: string): number {
    // 0-50 points: SERP competition (higher = less competition = good)
    let score = 30; // Base score

    // Niche keywords = less competition
    const nicheIndicators = ['local', 'pro', 'hub', 'zone', 'spot', 'lab', 'studio'];
    for (const indicator of nicheIndicators) {
        if (domainName.includes(indicator)) {
            score += 7;
        }
    }

    // Generic terms = more competition (penalty)
    const genericTerms = ['online', 'web', 'site', 'world', 'global'];
    for (const term of genericTerms) {
        if (domainName.includes(term)) {
            score -= 5;
        }
    }

    return Math.max(0, Math.min(50, score));
}

function scoreCommercialIntent(domainName: string): number {
    // 0-50 points: Buyer intent signals
    let score = 20; // Base score

    // High commercial intent words
    const buyerWords = ['buy', 'shop', 'store', 'deal', 'price', 'cheap', 'discount', 'sale', 'order'];
    for (const word of buyerWords) {
        if (domainName.includes(word)) {
            score += 15;
        }
    }

    // Service intent
    const serviceWords = ['hire', 'book', 'rent', 'find', 'get', 'compare'];
    for (const word of serviceWords) {
        if (domainName.includes(word)) {
            score += 10;
        }
    }

    // Industry-specific commercial
    const industryCommercial = ['finance', 'law', 'health', 'insurance', 'mortgage', 'loan'];
    for (const word of industryCommercial) {
        if (domainName.includes(word)) {
            score += 12;
        }
    }

    return Math.min(50, score);
}

function scoreExactMatchPotential(domainName: string): number {
    // 0-50 points: Domain = search query potential
    let score = 15; // Base score

    // Single word domains have high EMD potential
    if (!domainName.includes('-') && domainName.length <= 10) {
        score += 20;
    }

    // Two-word compound (like "BlueHost")
    if (/^[a-z]{3,8}[A-Z]?[a-z]{3,8}$/.test(domainName)) {
        score += 10;
    }

    // Exact dictionary word
    if (isLikelyWord(domainName)) {
        score += 15;
    }

    return Math.min(50, score);
}

function isLikelyWord(str: string): boolean {
    // Simple heuristic: reasonable length, no numbers, pronounceable
    if (str.length < 3 || str.length > 12) return false;
    if (/\d/.test(str)) return false;

    // Check vowel presence (words have vowels)
    const vowels = str.match(/[aeiou]/gi);
    if (!vowels || vowels.length < 1) return false;

    // Reasonable consonant/vowel ratio
    const consonants = str.length - vowels.length;
    const ratio = consonants / vowels.length;
    return ratio >= 0.5 && ratio <= 4;
}

function extractKeywords(domainName: string): KeywordData[] {
    const keywords: KeywordData[] = [];

    // Check for embedded high-value keywords
    for (const keyword of HIGH_VALUE_KEYWORDS) {
        if (domainName.includes(keyword)) {
            keywords.push({
                keyword,
                volume: estimateKeywordVolume(keyword),
                difficulty: estimateKeywordDifficulty(keyword),
                cpc: estimateCPC(keyword),
                intent: determineIntent(keyword),
            });
        }
    }

    // Add the full domain as a keyword
    if (keywords.length === 0) {
        keywords.push({
            keyword: domainName,
            volume: 100,
            difficulty: 30,
            cpc: 0.5,
            intent: 'navigational',
        });
    }

    return keywords;
}

function estimateKeywordVolume(keyword: string): number {
    // Mock volume estimation
    const highVolume = ['ai', 'shop', 'buy', 'app', 'pay', 'cloud', 'data'];
    if (highVolume.includes(keyword)) return 50000;
    return 5000;
}

function estimateKeywordDifficulty(keyword: string): number {
    const highDifficulty = ['ai', 'cloud', 'data', 'shop', 'buy'];
    if (highDifficulty.includes(keyword)) return 80;
    return 40;
}

function estimateCPC(keyword: string): number {
    const highCPC = ['insurance', 'mortgage', 'loan', 'law', 'finance'];
    if (highCPC.includes(keyword)) return 15.0;
    return 2.0;
}

function determineIntent(keyword: string): 'informational' | 'navigational' | 'commercial' | 'transactional' {
    const transactional = ['buy', 'shop', 'order', 'deal'];
    const commercial = ['compare', 'best', 'review', 'price'];

    if (transactional.includes(keyword)) return 'transactional';
    if (commercial.includes(keyword)) return 'commercial';
    return 'informational';
}

function generateSEORecommendations(breakdown: {
    keywordValue: number;
    searchVolume: number;
    competition: number;
    commercialIntent: number;
    exactMatchPotential: number;
}): string[] {
    const recommendations: string[] = [];

    if (breakdown.keywordValue < 25) {
        recommendations.push('Consider domains with high-value commercial keywords');
    }
    if (breakdown.searchVolume < 25) {
        recommendations.push('Target domains matching popular search queries');
    }
    if (breakdown.competition < 25) {
        recommendations.push('This domain faces high SERP competition');
    }
    if (breakdown.commercialIntent < 25) {
        recommendations.push('Add buyer-intent keywords for higher commercial value');
    }
    if (breakdown.exactMatchPotential < 25) {
        recommendations.push('Exact match domains have premium value');
    }

    if (recommendations.length === 0) {
        recommendations.push('Strong SEO profile - good commercial keyword alignment');
    }

    return recommendations;
}

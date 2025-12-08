/**
 * TLD.EXPRESS Domain Types
 * Complete type definitions for domain analysis and FlipScore
 */

// ============ Core Domain Types ============

export interface Domain {
    id: string;
    name: string;           // Domain name without extension (e.g., "example")
    extension: string;      // TLD extension (e.g., "com", "io")
    fullDomain: string;     // Complete domain (e.g., "example.com")
    flipscore: number;      // 0-1000 total score
    flipscoreGrade: FlipScoreGrade;
    estimatedValue: ValueRange;
    createdAt: string;
    updatedAt: string;
    userId?: string;
}

export type FlipScoreGrade = 'ELITE' | 'STRONG' | 'WORKABLE' | 'WEAK';

export interface ValueRange {
    min: number;
    mid: number;
    max: number;
    currency: 'USD';
}

// ============ FlipScore Breakdown ============

export interface FlipScoreBreakdown {
    totalScore: number;           // 0-1000
    grade: FlipScoreGrade;
    confidence: number;           // 0-1
    seo: SEOScore;
    brandability: BrandabilityScore;
    marketability: MarketabilityScore;
    technical: TechnicalScore;
    trends: TrendScore;
    estimatedValue: ValueRange;
    recommendations: string[];
    analyzedAt: string;
}

// ============ SEO Scoring (250 points max) ============

export interface SEOScore {
    totalScore: number;           // 0-250
    weight: number;               // 0.25
    breakdown: {
        keywordValue: number;       // 0-50: Commercial keyword value
        searchVolume: number;       // 0-50: Estimated search volume
        competition: number;        // 0-50: SERP competition level
        commercialIntent: number;   // 0-50: Buyer intent signals
        exactMatchPotential: number; // 0-50: Domain = search query
    };
    keywords: KeywordData[];
    recommendations: string[];
}

export interface KeywordData {
    keyword: string;
    volume: number;
    difficulty: number;
    cpc: number;
    intent: 'informational' | 'navigational' | 'commercial' | 'transactional';
}

// ============ Brandability Scoring (250 points max) ============

export interface BrandabilityScore {
    totalScore: number;           // 0-250
    weight: number;               // 0.25
    breakdown: {
        memorability: number;       // 0-45: Easy to remember
        pronounceability: number;   // 0-40: Easy to say
        length: number;             // 0-40: Optimal length
        uniqueness: number;         // 0-45: Distinctive
        spelling: number;           // 0-40: Easy to spell
        emotionalAppeal: number;    // 0-40: Positive associations
    };
    phonetics: PhoneticAnalysis;
    recommendations: string[];
}

export interface PhoneticAnalysis {
    syllables: number;
    pronunciation: string;        // IPA notation
    isAlliterative: boolean;
    hasRhyme: boolean;
    mouthfeel: 'smooth' | 'moderate' | 'complex';
}

// ============ Marketability Scoring (200 points max) ============

export interface MarketabilityScore {
    totalScore: number;           // 0-200
    weight: number;               // 0.20
    breakdown: {
        commercialIntent: number;   // 0-40: Industry demand signals
        industryDemand: number;     // 0-40: Target industry growth
        targetAudience: number;     // 0-40: Addressable market size
        competitiveLandscape: number; // 0-40: Existing players
        monetizationPotential: number; // 0-40: Revenue paths
    };
    targetIndustries: IndustryMatch[];
    comparableSales: ComparableSale[];
    recommendations: string[];
}

export interface IndustryMatch {
    industry: string;
    match: number;                // 0-100
    marketSize: number;           // USD billions
    growth: number;               // Annual % growth
}

export interface ComparableSale {
    domain: string;
    salePrice: number;
    saleDate: string;
    similarity: number;           // 0-100
    source: string;
}

// ============ Technical Scoring (150 points max) ============

export interface TechnicalScore {
    totalScore: number;           // 0-150
    weight: number;               // 0.15
    breakdown: {
        extensionAuthority: number; // 0-35: .com > .io > .net
        domainAge: number;          // 0-30: Older = more valuable
        backlinks: number;          // 0-30: External link profile
        socialSignals: number;      // 0-25: Social media presence
        dnsHealth: number;          // 0-30: Clean DNS, no blacklists
    };
    whois?: WhoisData;
    backlinkProfile?: BacklinkProfile;
    recommendations: string[];
}

export interface WhoisData {
    registrar: string;
    createdDate: string;
    expiresDate: string;
    updatedDate: string;
    age: number;                  // Years
    isPrivate: boolean;
}

export interface BacklinkProfile {
    totalBacklinks: number;
    referringDomains: number;
    domainAuthority: number;
    topSources: string[];
}

// ============ Trends Scoring (150 points max) ============

export interface TrendScore {
    totalScore: number;           // 0-150
    weight: number;               // 0.15
    breakdown: {
        currentRelevance: number;   // 0-35: Today's market fit
        growthPotential: number;    // 0-30: Future trajectory
        industryMomentum: number;   // 0-30: Sector growth rate
        technologyAlignment: number; // 0-25: AI, crypto, etc.
        culturalResonance: number;  // 0-30: Zeitgeist fit
    };
    relatedTrends: TrendData[];
    recommendations: string[];
}

export interface TrendData {
    trend: string;
    relevance: number;            // 0-100
    momentum: 'rising' | 'stable' | 'declining';
    forecast: string;
}

// ============ Analysis Result ============

export interface AnalysisResult {
    id: string;
    domain: Domain;
    flipscore: FlipScoreBreakdown;
    summary: string;
    valueProposition: string;
    recommendations: string[];
    targetBuyers: string[];
    aiInsights: string;
    createdAt: string;
}

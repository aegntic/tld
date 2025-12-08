/**
 * TLD.EXPRESS Constants
 * Application-wide constants and enums
 */

// ============ FlipScore Thresholds ============

export const FLIPSCORE_THRESHOLDS = {
    ELITE: 850,     // 850-1000: Elite - Exceptional domain
    STRONG: 700,    // 700-849:  Strong - High potential
    WORKABLE: 500,  // 500-699:  Workable - Moderate potential
    WEAK: 0,        // 0-499:    Weak - Limited potential
} as const;

export function getFlipScoreGrade(score: number): 'ELITE' | 'STRONG' | 'WORKABLE' | 'WEAK' {
    if (score >= FLIPSCORE_THRESHOLDS.ELITE) return 'ELITE';
    if (score >= FLIPSCORE_THRESHOLDS.STRONG) return 'STRONG';
    if (score >= FLIPSCORE_THRESHOLDS.WORKABLE) return 'WORKABLE';
    return 'WEAK';
}

// ============ Extension Authority Rankings ============

export const EXTENSION_AUTHORITY: Record<string, number> = {
    'com': 100,
    'net': 75,
    'org': 70,
    'io': 65,
    'co': 60,
    'ai': 85,    // Premium for AI domains
    'app': 55,
    'dev': 55,
    'xyz': 40,
    'info': 35,
    'biz': 30,
    // Country codes
    'us': 50,
    'uk': 50,
    'ca': 50,
    'de': 50,
    'fr': 50,
    'au': 50,
    // Default for unknown
    'default': 25,
};

export function getExtensionAuthority(extension: string): number {
    return EXTENSION_AUTHORITY[extension.toLowerCase()] ?? EXTENSION_AUTHORITY.default;
}

// ============ Industry Categories ============

export const INDUSTRY_CATEGORIES = [
    'technology',
    'finance',
    'healthcare',
    'ecommerce',
    'education',
    'entertainment',
    'real_estate',
    'travel',
    'food_beverage',
    'automotive',
    'fashion',
    'sports',
    'gaming',
    'saas',
    'ai_ml',
    'crypto',
    'marketing',
    'media',
    'legal',
    'consulting',
] as const;

export type IndustryCategory = typeof INDUSTRY_CATEGORIES[number];

// ============ High-Value Keywords ============

export const HIGH_VALUE_KEYWORDS = [
    'ai', 'app', 'cloud', 'data', 'pay', 'shop', 'buy', 'sell', 'trade',
    'crypto', 'fintech', 'health', 'med', 'law', 'tech', 'dev', 'code',
    'auto', 'home', 'car', 'travel', 'money', 'bank', 'invest', 'loan',
    'insurance', 'marketing', 'seo', 'ads', 'digital', 'online', 'web',
    'mobile', 'smart', 'pro', 'hub', 'lab', 'studio', 'agency', 'consulting',
] as const;

// ============ Brandability Patterns ============

export const BRANDABILITY_PATTERNS = {
    // Bonus patterns
    alliteration: 10,           // e.g., "PayPal"
    rhyme: 8,                   // e.g., "StubHub"
    coinedWord: 15,              // e.g., "Google", "Spotify"
    compoundWord: 5,            // e.g., "Facebook"
    acronym: -5,                // Generally less memorable

    // Length bonuses/penalties
    shortLength: 20,            // <= 6 chars
    mediumLength: 10,           // 7-10 chars
    longLength: -15,            // > 15 chars
} as const;

// ============ Report Types ============

export const REPORT_TYPES = {
    SINGLE_DOMAIN: 'single_domain',
    PORTFOLIO: 'portfolio',
    COMPARATIVE: 'comparative',
    MARKET: 'market',
} as const;

// ============ API Version ============

export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

// ============ Pagination Defaults ============

export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
} as const;

/**
 * TLD.EXPRESS FlipScore - Brandability Scoring Module
 * Weight: 250/1000 points (25%)
 */

import type { BrandabilityScore, PhoneticAnalysis } from '../../types/domain';
import { BRANDABILITY_PATTERNS } from '../../config/constants';

// ============ Brandability Score Calculator ============

export async function calculateBrandabilityScore(domain: string): Promise<BrandabilityScore> {
    const domainName = extractDomainName(domain);

    // Calculate all breakdown components
    const memorability = scoreMemorability(domainName);
    const pronounceability = scorePronounceability(domainName);
    const length = scoreLength(domainName);
    const uniqueness = scoreUniqueness(domainName);
    const spelling = scoreSpelling(domainName);
    const emotionalAppeal = scoreEmotionalAppeal(domainName);

    // Sum breakdown (max 250)
    const totalScore = memorability + pronounceability + length + uniqueness + spelling + emotionalAppeal;

    // Phonetic analysis
    const phonetics = analyzePhonetics(domainName);

    // Generate recommendations
    const recommendations = generateBrandabilityRecommendations({
        memorability,
        pronounceability,
        length,
        uniqueness,
        spelling,
        emotionalAppeal,
    });

    return {
        totalScore: Math.min(250, totalScore),
        weight: 0.25,
        breakdown: {
            memorability,
            pronounceability,
            length,
            uniqueness,
            spelling,
            emotionalAppeal,
        },
        phonetics,
        recommendations,
    };
}

// ============ Helper Functions ============

function extractDomainName(domain: string): string {
    return domain.split('.')[0].toLowerCase();
}

function scoreMemorability(domainName: string): number {
    // 0-45 points: Easy to remember
    let score = 25; // Base score

    // Single syllable bonus
    const syllables = countSyllables(domainName);
    if (syllables === 1) score += 15;
    else if (syllables === 2) score += 10;
    else if (syllables === 3) score += 5;
    else if (syllables > 4) score -= 10;

    // Short names are memorable
    if (domainName.length <= 5) score += 10;
    else if (domainName.length <= 8) score += 5;
    else if (domainName.length > 15) score -= 15;

    // Alliteration bonus
    if (isAlliteration(domainName)) {
        score += BRANDABILITY_PATTERNS.alliteration;
    }

    // Rhyme bonus
    if (hasRhyme(domainName)) {
        score += BRANDABILITY_PATTERNS.rhyme;
    }

    return Math.max(0, Math.min(45, score));
}

function scorePronounceability(domainName: string): number {
    // 0-40 points: Easy to say
    let score = 25; // Base score

    // Check for difficult consonant clusters
    const difficultClusters = /[bcdfghjklmnpqrstvwxyz]{4,}/i;
    if (difficultClusters.test(domainName)) {
        score -= 15;
    }

    // Check for easy vowel flow
    const vowelRatio = (domainName.match(/[aeiou]/gi) || []).length / domainName.length;
    if (vowelRatio >= 0.3 && vowelRatio <= 0.5) {
        score += 10; // Ideal vowel ratio
    } else if (vowelRatio < 0.2 || vowelRatio > 0.6) {
        score -= 5;
    }

    // Easy starting sounds
    const easyStarts = /^[bcdfgklmnprst]/i;
    if (easyStarts.test(domainName)) {
        score += 5;
    }

    // No numbers or hyphens
    if (!/[\d-]/.test(domainName)) {
        score += 5;
    }

    return Math.max(0, Math.min(40, score));
}

function scoreLength(domainName: string): number {
    // 0-40 points: Optimal length
    const len = domainName.length;

    if (len <= 4) return 40;         // Amazing
    if (len <= 6) return 35;         // Excellent
    if (len <= 8) return 28;         // Very good
    if (len <= 10) return 20;        // Good
    if (len <= 12) return 12;        // Okay
    if (len <= 15) return 5;         // Long
    return 0;                        // Too long
}

function scoreUniqueness(domainName: string): number {
    // 0-45 points: Distinctive
    let score = 20; // Base score

    // Coined word bonus (invented name like Google, Spotify)
    if (isCoinedWord(domainName)) {
        score += BRANDABILITY_PATTERNS.coinedWord;
    }

    // Compound word (like Facebook)
    if (isCompoundWord(domainName)) {
        score += BRANDABILITY_PATTERNS.compoundWord;
    }

    // Generic dictionary word penalty
    const genericWords = ['shop', 'store', 'online', 'web', 'site', 'home', 'info'];
    if (genericWords.includes(domainName)) {
        score -= 10;
    }

    // No numbers (unique looking)
    if (!/\d/.test(domainName)) {
        score += 5;
    }

    // Distinctiveness based on letter variety
    const uniqueLetters = new Set(domainName.split('')).size;
    const letterRatio = uniqueLetters / domainName.length;
    if (letterRatio > 0.7) {
        score += 5; // High variety
    }

    return Math.max(0, Math.min(45, score));
}

function scoreSpelling(domainName: string): number {
    // 0-40 points: Easy to spell correctly
    let score = 30; // Base score

    // Phonetic spelling (sounds like it's spelled)
    if (isPhoneticSpelling(domainName)) {
        score += 10;
    }

    // Common letter patterns
    const uncommonPatterns = /[qxz]|ph|gh|ough/i;
    if (uncommonPatterns.test(domainName)) {
        score -= 10;
    }

    // Double letters (sometimes confusing)
    const doubleLetters = /(.)\1/;
    if (doubleLetters.test(domainName)) {
        score -= 3;
    }

    // No homophone confusion (their/there)
    // Simplified check
    const confusingSpellings = ['there', 'their', 'its', 'your', 'too'];
    for (const word of confusingSpellings) {
        if (domainName.includes(word)) {
            score -= 5;
            break;
        }
    }

    return Math.max(0, Math.min(40, score));
}

function scoreEmotionalAppeal(domainName: string): number {
    // 0-40 points: Positive associations
    let score = 20; // Base score

    // Positive words
    const positiveWords = ['happy', 'joy', 'win', 'bright', 'smart', 'gold', 'star', 'power', 'super', 'ultra', 'prime', 'elite', 'pro'];
    for (const word of positiveWords) {
        if (domainName.includes(word)) {
            score += 10;
            break;
        }
    }

    // Tech/innovation appeal
    const techWords = ['tech', 'ai', 'cloud', 'digital', 'cyber', 'data', 'smart'];
    for (const word of techWords) {
        if (domainName.includes(word)) {
            score += 8;
            break;
        }
    }

    // Negative words
    const negativeWords = ['bad', 'fail', 'cheap', 'dead', 'dark', 'hate'];
    for (const word of negativeWords) {
        if (domainName.includes(word)) {
            score -= 15;
            break;
        }
    }

    // Clean, professional sound
    if (/^[a-z]+$/i.test(domainName) && domainName.length <= 10) {
        score += 5;
    }

    return Math.max(0, Math.min(40, score));
}

// ============ Phonetic Analysis ============

function analyzePhonetics(domainName: string): PhoneticAnalysis {
    return {
        syllables: countSyllables(domainName),
        pronunciation: generatePronunciation(domainName),
        isAlliterative: isAlliteration(domainName),
        hasRhyme: hasRhyme(domainName),
        mouthfeel: assessMouthfeel(domainName),
    };
}

function countSyllables(word: string): number {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;

    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const syllables = word.match(/[aeiouy]{1,2}/g);
    return syllables ? syllables.length : 1;
}

function generatePronunciation(domainName: string): string {
    // Simplified IPA-like pronunciation
    return domainName
        .replace(/ph/g, 'f')
        .replace(/ck/g, 'k')
        .replace(/ee/g, 'i:')
        .replace(/oo/g, 'u:')
        .split('')
        .join('·');
}

function isAlliteration(domainName: string): boolean {
    // Check if multiple words start with same letter
    const words = domainName.match(/[A-Z]?[a-z]+/g);
    if (!words || words.length < 2) return false;

    const firstLetters = words.map(w => w[0].toLowerCase());
    return new Set(firstLetters).size < firstLetters.length;
}

function hasRhyme(domainName: string): boolean {
    // Check for internal rhyme patterns
    const endings = ['ay', 'ey', 'ee', 'ie', 'oo', 'ow', 'ub'];
    let matchCount = 0;
    for (const ending of endings) {
        const regex = new RegExp(ending, 'gi');
        const matches = domainName.match(regex);
        if (matches && matches.length >= 2) matchCount++;
    }
    return matchCount > 0;
}

function assessMouthfeel(domainName: string): 'smooth' | 'moderate' | 'complex' {
    // Analyze how the name feels to say
    const consonantClusters = domainName.match(/[bcdfghjklmnpqrstvwxyz]{2,}/gi) || [];
    const avgClusterLength = consonantClusters.reduce((sum, c) => sum + c.length, 0) / (consonantClusters.length || 1);

    if (avgClusterLength <= 2 && domainName.length <= 8) return 'smooth';
    if (avgClusterLength <= 3) return 'moderate';
    return 'complex';
}

function isCoinedWord(domainName: string): boolean {
    // Heuristic for invented words (not in common patterns)
    const commonSuffixes = ['ing', 'tion', 'ness', 'ment', 'able', 'ible'];
    for (const suffix of commonSuffixes) {
        if (domainName.endsWith(suffix)) return false;
    }

    // Has unusual letter combinations
    const unusualPatterns = /fy$|ly$|ify$/;
    if (unusualPatterns.test(domainName)) return true;

    // Mix of known patterns suggests coined
    const vowels = (domainName.match(/[aeiou]/gi) || []).length;
    const ratio = vowels / domainName.length;
    return ratio >= 0.25 && ratio <= 0.45 && domainName.length >= 5 && domainName.length <= 8;
}

function isCompoundWord(domainName: string): boolean {
    // Check for CamelCase or known compound patterns
    if (/[a-z][A-Z]/.test(domainName)) return true;

    // Common compound patterns
    const compoundParts = ['book', 'box', 'hub', 'lab', 'base', 'work', 'space', 'cloud', 'stack', 'flow'];
    for (const part of compoundParts) {
        if (domainName.includes(part) && domainName.length > part.length + 2) {
            return true;
        }
    }
    return false;
}

function isPhoneticSpelling(domainName: string): boolean {
    // Words that sound like they're spelled
    const phoneticPatterns = /^[bcdfghjklmnprst][aeiou][bcdfghjklmnprst]?[aeiou]?[bcdfghjklmnprst]?$/i;
    return phoneticPatterns.test(domainName);
}

function generateBrandabilityRecommendations(breakdown: {
    memorability: number;
    pronounceability: number;
    length: number;
    uniqueness: number;
    spelling: number;
    emotionalAppeal: number;
}): string[] {
    const recommendations: string[] = [];

    if (breakdown.memorability < 25) {
        recommendations.push('Consider shorter, more rhythmic names for better recall');
    }
    if (breakdown.pronounceability < 20) {
        recommendations.push('Simplify consonant clusters for easier pronunciation');
    }
    if (breakdown.length < 15) {
        recommendations.push('Shorter domain names (4-8 chars) command premium prices');
    }
    if (breakdown.uniqueness < 25) {
        recommendations.push('Coined or invented names create stronger brand identity');
    }
    if (breakdown.spelling < 20) {
        recommendations.push('Avoid uncommon letter patterns for spelling clarity');
    }
    if (breakdown.emotionalAppeal < 20) {
        recommendations.push('Names with positive connotations perform better');
    }

    if (recommendations.length === 0) {
        recommendations.push('Excellent brandability - memorable and easy to pronounce');
    }

    return recommendations;
}

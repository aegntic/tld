/**
 * FlipScore Algorithm - TLD.EXPRESS Domain Valuation Engine
 * 50-point inspection system for comprehensive domain scoring
 */

export interface DomainFactors {
  length: number;
  extension: number;
  memorability: number;
  pronounceability: number;
  brandability: number;
  industryDemand: number;
  keywordCommerciality: number;
  searchSignals: number;
  comparableSales: number;
  legalRisk: number;
}

export interface FlipScoreResult {
  score: number;           // 0-10 scale
  confidence: number;      // 0-100% confidence
  factors: DomainFactors;
  breakdown: {
    category: string;
    score: number;
    weight: number;
    contribution: number;
  }[];
  recommendation: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  estimatedValue: {
    min: number;
    mid: number;
    max: number;
  };
}

export class FlipScoreCalculator {
  private readonly weights = {
    length: 0.12,
    extension: 0.10,
    memorability: 0.15,
    pronounceability: 0.12,
    brandability: 0.15,
    industryDemand: 0.12,
    keywordCommerciality: 0.10,
    searchSignals: 0.08,
    comparableSales: 0.04,
    legalRisk: 0.02, // Negative weight (lower is better)
  };

  async calculateFlipScore(domain: string): Promise<FlipScoreResult> {
    const factors = await this.analyzeDomainFactors(domain);
    const breakdown = this.calculateBreakdown(factors);
    const score = Math.min(10, Math.max(0, breakdown.reduce((sum, item) => sum + item.contribution, 0)));
    const confidence = this.calculateConfidence(factors);
    const recommendation = this.getRecommendation(score);
    const estimatedValue = this.estimateValue(factors, score);

    return {
      score: Math.round(score * 10) / 10,
      confidence,
      factors,
      breakdown,
      recommendation,
      estimatedValue,
    };
  }

  private async analyzeDomainFactors(domain: string): Promise<DomainFactors> {
    const [domainName, extension] = this.parseDomain(domain);

    return {
      length: this.scoreLength(domainName),
      extension: this.scoreExtension(extension),
      memorability: await this.scoreMemorability(domainName),
      pronounceability: this.scorePronounceability(domainName),
      brandability: this.scoreBrandability(domainName),
      industryDemand: await this.scoreIndustryDemand(domainName),
      keywordCommerciality: await this.scoreKeywordCommerciality(domainName),
      searchSignals: await this.scoreSearchSignals(domain),
      comparableSales: await this.scoreComparableSales(domain),
      legalRisk: await this.scoreLegalRisk(domainName),
    };
  }

  private parseDomain(domain: string): [string, string] {
    const cleanDomain = domain.toLowerCase().trim();
    const parts = cleanDomain.split('.');
    const name = parts[0];
    const ext = parts.length > 1 ? parts.slice(1).join('.') : 'com';
    return [name, ext];
  }

  private scoreLength(domainName: string): number {
    const length = domainName.length;
    if (length <= 4) return 10;
    if (length <= 6) return 8;
    if (length <= 8) return 6;
    if (length <= 12) return 4;
    if (length <= 16) return 2;
    return 0;
  }

  private scoreExtension(extension: string): number {
    const premiumExtensions = ['com', 'ai', 'io', 'co', 'app', 'dev', 'tech', 'xyz'];
    const goodExtensions = ['net', 'org', 'info', 'biz', 'online', 'store'];
    const fairExtensions = ['us', 'uk', 'ca', 'de', 'fr', 'jp'];

    if (premiumExtensions.includes(extension)) return 10;
    if (goodExtensions.includes(extension)) return 7;
    if (fairExtensions.includes(extension)) return 4;
    return 2;
  }

  private async scoreMemorability(domainName: string): Promise<number> {
    let score = 5;

    // Bonus for dictionary words
    if (await this.isDictionaryWord(domainName)) score += 3;

    // Penalty for complex patterns
    if (/[0-9]/.test(domainName)) score -= 2;
    if (/[^a-z0-9]/.test(domainName)) score -= 1;

    // Bonus for patterns
    if (this.isAlliteration(domainName)) score += 1;
    if (this.isRhyme(domainName)) score += 1;

    return Math.min(10, Math.max(0, score));
  }

  private scorePronounceability(domainName: string): number {
    // Simplified phonetic scoring
    const difficultPatterns = ['x', 'q', 'j', 'z', 'v', 'ph', 'th', 'sh', 'ch'];
    const easyPatterns = ['a', 'e', 'i', 'o', 'u', 'l', 'n', 'r', 's', 't'];

    let score = 5;
    let difficultCount = 0;
    let easyCount = 0;

    for (const pattern of difficultPatterns) {
      difficultCount += (domainName.match(new RegExp(pattern, 'g')) || []).length;
    }

    for (const pattern of easyPatterns) {
      easyCount += (domainName.match(new RegExp(pattern, 'g')) || []).length;
    }

    score += Math.min(2, easyCount / 2) - Math.min(3, difficultCount);

    return Math.min(10, Math.max(0, score));
  }

  private scoreBrandability(domainName: string): number {
    let score = 5;

    // Length bonus
    if (domainName.length <= 6) score += 2;

    // Pattern bonuses
    if ( /^[aeiou]/.test(domainName)) score += 1; // Starts with vowel
    if ( /[aeiou]$/.test(domainName)) score += 1; // Ends with vowel
    if (this.isBrandablePattern(domainName)) score += 2;

    // Penalties
    if (/[0-9]{2,}/.test(domainName)) score -= 2; // Multiple numbers
    if (/[-_]/.test(domainName)) score -= 1; // Hyphens/underscores

    return Math.min(10, Math.max(0, score));
  }

  private async scoreIndustryDemand(domainName: string): Promise<number> {
    const highDemandIndustries = [
      'ai', 'tech', 'app', 'cloud', 'data', 'cyber', 'digital', 'smart',
      'auto', 'health', 'bio', 'green', 'clean', 'solar', 'crypto', 'blockchain'
    ];

    const mediumDemandIndustries = [
      'shop', 'store', 'market', 'trade', 'pay', 'bank', 'loan', 'real',
      'food', 'travel', 'game', 'social', 'media', 'video', 'music'
    ];

    for (const industry of highDemandIndustries) {
      if (domainName.includes(industry)) return 9;
    }

    for (const industry of mediumDemandIndustries) {
      if (domainName.includes(industry)) return 7;
    }

    return 5; // Neutral
  }

  private async scoreKeywordCommerciality(domainName: string): Promise<number> {
    // This would integrate with keyword research APIs in production
    const commercialKeywords = [
      'buy', 'sell', 'shop', 'deal', 'best', 'top', 'pro', 'expert', 'service',
      'loan', 'insurance', 'credit', 'cash', 'money', 'invest', 'trade'
    ];

    let score = 5;
    for (const keyword of commercialKeywords) {
      if (domainName.includes(keyword)) {
        score += 1;
      }
    }

    return Math.min(10, score);
  }

  private async scoreSearchSignals(domain: string): Promise<number> {
    // Placeholder for search volume and competition analysis
    // In production, this would integrate with Google Keyword Planner, SEMrush, etc.
    return 6;
  }

  private async scoreComparableSales(domain: string): Promise<number> {
    // Placeholder for comparable sales analysis
    // In production, this would analyze recent domain sales data
    return 7;
  }

  private scoreLegalRisk(domainName: string): Promise<number> {
    // Lower scores indicate lower risk (this is inverted in the final calculation)
    const riskyPatterns = ['google', 'facebook', 'amazon', 'apple', 'microsoft', 'tesla'];
    const genericTerms = ['the', 'my', 'best', 'top', 'pro', 'super'];

    let riskScore = 2; // Start with low risk

    for (const pattern of riskyPatterns) {
      if (domainName.includes(pattern)) {
        riskScore += 3;
      }
    }

    for (const term of genericTerms) {
      if (domainName.includes(term)) {
        riskScore += 1;
      }
    }

    return Promise.resolve(Math.min(10, riskScore));
  }

  private calculateBreakdown(factors: DomainFactors) {
    return Object.entries(this.weights).map(([key, weight]) => {
      const factorScore = factors[key as keyof DomainFactors] as number;
      const contribution = key === 'legalRisk'
        ? (10 - factorScore) * weight // Invert legal risk score
        : factorScore * weight;

      return {
        category: this.formatCategoryName(key),
        score: factorScore,
        weight: weight * 100,
        contribution: contribution * 10, // Convert to 0-10 scale
      };
    });
  }

  private calculateConfidence(factors: DomainFactors): number {
    // Calculate confidence based on data availability and reliability
    let confidence = 80; // Base confidence

    // Reduce confidence for missing or uncertain data
    if (factors.searchSignals < 5) confidence -= 10;
    if (factors.comparableSales < 5) confidence -= 15;
    if (factors.industryDemand < 5) confidence -= 5;

    return Math.max(50, Math.min(95, confidence));
  }

  private getRecommendation(score: number): 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' {
    if (score >= 8.5) return 'EXCELLENT';
    if (score >= 7.0) return 'GOOD';
    if (score >= 5.0) return 'FAIR';
    return 'POOR';
  }

  private estimateValue(factors: DomainFactors, score: number): { min: number; mid: number; max: number } {
    const baseMultiplier = Math.pow(score / 5, 3); // Exponential scaling
    const extensionMultiplier = this.getExtensionMultiplier(factors.extension);

    const baseValue = 1000 * baseMultiplier * extensionMultiplier;

    return {
      min: Math.round(baseValue * 0.3),
      mid: Math.round(baseValue),
      max: Math.round(baseValue * 3),
    };
  }

  private getExtensionMultiplier(extensionScore: number): number {
    // Convert the extension score (0-10) to a multiplier
    // Higher score = better extension = higher multiplier
    return 0.5 + (extensionScore / 10) * 1.5; // Range: 0.5 to 2.0
  }

  private formatCategoryName(key: string): string {
    return key.split(/(?=[A-Z])/).join(' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  private async isDictionaryWord(word: string): Promise<boolean> {
    // Simplified dictionary check - would integrate with actual dictionary API
    const commonWords = ['tech', 'app', 'data', 'cloud', 'smart', 'auto', 'health', 'bio'];
    return commonWords.includes(word.toLowerCase());
  }

  private isAlliteration(domainName: string): boolean {
    if (domainName.length < 2) return false;
    const firstChar = domainName[0];
    const words = domainName.split(/[^a-z]/).filter(w => w.length > 0);
    return words.every(word => word[0] === firstChar);
  }

  private isRhyme(domainName: string): boolean {
    // Simplified rhyme detection
    const patterns = ['ing', 'er', 'ed', 'ly', 'tion', 'able', 'ible'];
    return patterns.some(pattern => domainName.endsWith(pattern));
  }

  private isBrandablePattern(domainName: string): boolean {
    const brandablePatterns = [
      /^[aeiou][a-z]{2,}[aeiou]$/, // Vowel-consonant-vowel
      /^[a-z]{2}([a-z])\1+$/, // Repeated letters
      /^[a-z]{2,}er$/,         // -er suffix
      /^[a-z]{2,}ly$/,         // -ly suffix
    ];

    return brandablePatterns.some(pattern => pattern.test(domainName));
  }
}

export const flipScoreCalculator = new FlipScoreCalculator();
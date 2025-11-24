/**
 * ROI Calculator - Domain Investment Analysis
 * Calculates Flip ROI vs Rental Yield with break-even analysis and pricing recommendations
 */

export interface ROIAnalysis {
  domain: string;
  flipscore: number;
  baseValue: number;
  scenarios: ROIScenario[];
  breakEvenAnalysis: BreakEvenAnalysis;
  pricingBands: PricingBand[];
  recommendations: ROIRecommendation[];
  riskMetrics: RiskMetrics;
}

export interface ROIScenario {
  strategy: 'FLIP' | 'RENT' | 'BUILD' | 'HYBRID';
  timeline: string;
  investment: number;
  expectedReturn: number;
  roi: number;
  annualizedROI: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  probability: number; // Success probability as percentage
  description: string;
}

export interface BreakEvenAnalysis {
  flipBreakEven: number; // Sale price needed to break even on flip
  rentalBreakEven: number; // Months of rental to break even
  buildBreakEven: number; // Monthly revenue needed to break even on build
  totalInvestment: number;
  operatingCosts: number;
}

export interface PricingBand {
  tier: 'FIRE_SALE' | 'QUICK_SALE' | 'OPTIMAL' | 'PREMIUM' | 'HOLD_FOR_GROWTH';
  priceRange: {
    min: number;
    max: number;
  };
  likelihood: number; // Probability of achieving this price
  timeframe: string;
  strategy: string;
}

export interface ROIRecommendation {
  action: string;
  reason: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  timeframe: string;
  potentialImpact: string;
}

export interface RiskMetrics {
  marketRisk: number; // 0-100
  liquidityRisk: number; // 0-100
  timeRisk: number; // 0-100
  overallRisk: number; // 0-100
  riskFactors: string[];
  mitigations: string[];
}

export class ROICalculator {
  async calculateROI(domain: string, flipscore: number, estimatedValue: { min: number; mid: number; max: number }): Promise<ROIAnalysis> {
    const baseValue = estimatedValue.mid;
    const scenarios = this.generateROIScenarios(baseValue, flipscore);
    const breakEvenAnalysis = this.calculateBreakEven(scenarios);
    const pricingBands = this.generatePricingBands(estimatedValue, flipscore);
    const recommendations = this.generateRecommendations(scenarios, flipscore, breakEvenAnalysis);
    const riskMetrics = this.calculateRiskMetrics(domain, flipscore, scenarios);

    return {
      domain,
      flipscore,
      baseValue,
      scenarios,
      breakEvenAnalysis,
      pricingBands,
      recommendations,
      riskMetrics,
    };
  }

  private generateROIScenarios(baseValue: number, flipscore: number): ROIScenario[] {
    const qualityMultiplier = Math.pow(flipscore / 5, 1.5); // Exponential scaling for quality domains

    // Flip Scenario
    const flipScenario: ROIScenario = {
      strategy: 'FLIP',
      timeline: '3-12 months',
      investment: baseValue * 0.15, // Marketing, broker fees, legal
      expectedReturn: baseValue * (1.5 + qualityMultiplier * 0.5), // 150-200% of base value
      roi: this.calculateROIValue(baseValue * 0.15, baseValue * (1.5 + qualityMultiplier * 0.5)),
      annualizedROI: this.calculateAnnualizedROI(baseValue * 0.15, baseValue * (1.5 + qualityMultiplier * 0.5), 0.5), // Average 6 months
      riskLevel: flipscore > 7 ? 'MEDIUM' : 'HIGH',
      probability: Math.min(95, 60 + flipscore * 3), // Better domains sell faster
      description: `Quick sale to strategic buyer or end-user. Ideal for high-quality, brandable domains.`
    };

    // Rental Scenario
    const monthlyRentalRate = baseValue * 0.008 * qualityMultiplier; // 0.8% of domain value monthly
    const rentalScenario: ROIScenario = {
      strategy: 'RENT',
      timeline: '2-5 years',
      investment: baseValue * 0.05, // Setup costs, legal agreements
      expectedReturn: monthlyRentalRate * 36, // 3 years of rental income
      roi: this.calculateROIValue(baseValue * 0.05, monthlyRentalRate * 36),
      annualizedROI: this.calculateAnnualizedROI(baseValue * 0.05, monthlyRentalRate * 36, 3),
      riskLevel: 'LOW',
      probability: 75,
      description: `Lease domain to startups or businesses with option to buy. Consistent monthly income with potential upside.`
    };

    // Build Scenario
    const buildScenario: ROIScenario = {
      strategy: 'BUILD',
      timeline: '12-24 months',
      investment: baseValue * 2, // Development costs, marketing, team
      expectedReturn: baseValue * 8 * qualityMultiplier, // Potential business value
      roi: this.calculateROIValue(baseValue * 2, baseValue * 8 * qualityMultiplier),
      annualizedROI: this.calculateAnnualizedROI(baseValue * 2, baseValue * 8 * qualityMultiplier, 1.5),
      riskLevel: 'HIGH',
      probability: Math.min(40, 10 + flipscore * 3), // Success depends heavily on execution
      description: `Build a business or platform on the domain. Highest potential return but requires significant investment and expertise.`
    };

    // Hybrid Scenario
    const hybridScenario: ROIScenario = {
      strategy: 'HYBRID',
      timeline: '18-36 months',
      investment: baseValue * 0.8, // Partial development while exploring sale
      expectedReturn: (baseValue * 2.5 * qualityMultiplier) + (monthlyRentalRate * 12),
      roi: this.calculateROIValue(baseValue * 0.8, (baseValue * 2.5 * qualityMultiplier) + (monthlyRentalRate * 12)),
      annualizedROI: this.calculateAnnualizedROI(baseValue * 0.8, (baseValue * 2.5 * qualityMultiplier) + (monthlyRentalRate * 12), 2),
      riskLevel: 'MEDIUM',
      probability: 60,
      description: `Develop minimal viable product while actively seeking acquisition offers. Balanced risk-reward approach.`
    };

    return [flipScenario, rentalScenario, buildScenario, hybridScenario];
  }

  private calculateROIValue(investment: number, returns: number): number {
    if (investment === 0) return 0;
    return ((returns - investment) / investment) * 100;
  }

  private calculateAnnualizedROI(investment: number, returns: number, years: number): number {
    if (investment === 0 || years === 0) return 0;
    const totalROI = (returns / investment);
    return (Math.pow(totalROI, 1 / years) - 1) * 100;
  }

  private calculateBreakEven(scenarios: ROIScenario[]): BreakEvenAnalysis {
    const flipScenario = scenarios.find(s => s.strategy === 'FLIP');
    const rentalScenario = scenarios.find(s => s.strategy === 'RENT');
    const buildScenario = scenarios.find(s => s.strategy === 'BUILD');

    const totalInvestment = Math.max(...scenarios.map(s => s.investment));
    const operatingCosts = totalInvestment * 0.15; // Annual maintenance, renewal, legal

    return {
      flipBreakEven: flipScenario ? flipScenario.investment * 1.2 : 0, // 20% profit margin
      rentalBreakEven: rentalScenario ? Math.ceil(rentalScenario.investment / (rentalScenario.expectedReturn / 36)) : 0,
      buildBreakEven: buildScenario ? Math.ceil((buildScenario.investment * 1.5) / 12) : 0, // 50% ROI needed annually
      totalInvestment,
      operatingCosts,
    };
  }

  private generatePricingBands(estimatedValue: { min: number; mid: number; max: number }, flipscore: number): PricingBand[] {
    const qualityMultiplier = 1 + (flipscore - 5) * 0.2; // Quality adjustment factor

    return [
      {
        tier: 'FIRE_SALE',
        priceRange: {
          min: estimatedValue.min * 0.7,
          max: estimatedValue.min * 0.9,
        },
        likelihood: 85,
        timeframe: '1-3 months',
        strategy: 'Aggressive pricing for quick sale to motivated buyers'
      },
      {
        tier: 'QUICK_SALE',
        priceRange: {
          min: estimatedValue.min,
          max: estimatedValue.mid * 0.9,
        },
        likelihood: 70,
        timeframe: '3-6 months',
        strategy: 'Competitive pricing to attract multiple offers'
      },
      {
        tier: 'OPTIMAL',
        priceRange: {
          min: estimatedValue.mid * 0.9,
          max: estimatedValue.mid * 1.1 * qualityMultiplier,
        },
        likelihood: 50,
        timeframe: '6-12 months',
        strategy: 'Fair market value with strategic marketing'
      },
      {
        tier: 'PREMIUM',
        priceRange: {
          min: estimatedValue.mid * 1.1 * qualityMultiplier,
          max: estimatedValue.max * 1.2 * qualityMultiplier,
        },
        likelihood: 25,
        timeframe: '12-24 months',
        strategy: 'Target premium buyers and strategic acquirers'
      },
      {
        tier: 'HOLD_FOR_GROWTH',
        priceRange: {
          min: estimatedValue.max * 1.2 * qualityMultiplier,
          max: estimatedValue.max * 2 * qualityMultiplier,
        },
        likelihood: 10,
        timeframe: '2-5 years',
        strategy: 'Long-term hold for market appreciation and development potential'
      }
    ];
  }

  private generateRecommendations(scenarios: ROIScenario[], flipscore: number, breakEven: BreakEvenAnalysis): ROIRecommendation[] {
    const recommendations: ROIRecommendation[] = [];

    // High-quality domains (8+ score)
    if (flipscore >= 8) {
      recommendations.push({
        action: 'Consider premium pricing strategy',
        reason: 'Domain quality suggests premium buyers will pay top dollar',
        priority: 'HIGH',
        timeframe: 'Immediate',
        potentialImpact: '40-60% higher sale price'
      });

      recommendations.push({
        action: 'Explore strategic partnership opportunities',
        reason: 'High-value domains attract partnership offers from established companies',
        priority: 'MEDIUM',
        timeframe: '1-3 months',
        potentialImpact: 'Equity opportunities and long-term value'
      });
    }

    // Mid-quality domains (6-7 score)
    if (flipscore >= 6 && flipscore < 8) {
      recommendations.push({
        action: 'Consider rental or lease-to-own options',
        reason: 'Domain has good commercial potential for ongoing revenue',
        priority: 'HIGH',
        timeframe: '1-2 months',
        potentialImpact: 'Monthly income + 20-30% eventual sale premium'
      });
    }

    // Lower quality domains (<6 score)
    if (flipscore < 6) {
      recommendations.push({
        action: 'Focus on quick sale strategy',
        reason: 'Domain may not justify long holding costs',
        priority: 'HIGH',
        timeframe: 'Immediate',
        potentialImpact: 'Minimize holding costs and maximize liquidity'
      });
    }

    // General recommendations based on break-even analysis
    if (breakEven.flipBreakEven > 0) {
      recommendations.push({
        action: `Set minimum asking price at $${breakEven.flipBreakEven.toLocaleString()}`,
        reason: 'Ensures profit after all costs and commissions',
        priority: 'HIGH',
        timeframe: 'Before listing',
        potentialImpact: 'Guaranteed minimum profit on sale'
      });
    }

    // Risk-based recommendations
    const highestROIScenario = scenarios.reduce((prev, current) =>
      current.roi > prev.roi ? current : prev
    );

    if (highestROIScenario.probability > 50) {
      recommendations.push({
        action: `Prioritize ${highestROIScenario.strategy} strategy`,
        reason: `Highest ROI scenario with ${highestROIScenario.probability}% success probability`,
        priority: 'HIGH',
        timeframe: 'Immediate',
        potentialImpact: `Expected ${highestROIScenario.annualizedROI.toFixed(1)}% annualized return`
      });
    }

    return recommendations;
  }

  private calculateRiskMetrics(domain: string, flipscore: number, scenarios: ROIScenario[]): RiskMetrics {
    const domainName = domain.split('.')[0].toLowerCase();

    // Market risk factors
    let marketRisk = 50; // Base risk
    if (domainName.includes('crypto')) marketRisk += 20; // Volatile market
    if (domainName.includes('ai') || domainName.includes('tech')) marketRisk += 10; // Competitive space
    if (domainName.length > 10) marketRisk += 15; // Harder to remember
    if (flipscore < 5) marketRisk += 20; // Lower quality

    // Liquidity risk
    const liquidityRisk = Math.max(10, 80 - flipscore * 10); // Better scores = more liquid

    // Time risk (how long might it take to sell)
    const timeRisk = Math.max(5, 75 - flipscore * 12);

    // Overall risk (weighted average)
    const overallRisk = Math.round((marketRisk * 0.4 + liquidityRisk * 0.3 + timeRisk * 0.3));

    const riskFactors = [];
    if (marketRisk > 60) riskFactors.push('High market volatility in sector');
    if (liquidityRisk > 60) riskFactors.push('Limited buyer pool');
    if (timeRisk > 60) riskFactors.push('Extended holding period required');
    if (flipscore < 6) riskFactors.push('Domain quality below premium threshold');
    if (domainName.length > 15) riskFactors.push('Domain length challenges memorability');

    const mitigations = [];
    if (marketRisk > 60) mitigations.push('Diversify buyer outreach across industries');
    if (liquidityRisk > 60) mitigations.push('Consider rental or lease-to-own options');
    if (timeRisk > 60) mitigations.push('Set realistic pricing expectations');
    if (flipscore < 6) mitigations.push('Invest in professional branding package');
    mitigations.push('Professional marketing and broker representation');
    mitigations.push('Comprehensive market research and buyer analysis');

    return {
      marketRisk: Math.min(100, marketRisk),
      liquidityRisk: Math.min(100, liquidityRisk),
      timeRisk: Math.min(100, timeRisk),
      overallRisk: Math.min(100, overallRisk),
      riskFactors,
      mitigations,
    };
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }
}

export const roiCalculator = new ROICalculator();
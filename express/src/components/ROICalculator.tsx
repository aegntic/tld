'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  DollarSign,
  Clock,
  Target,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart,
  Calculator
} from 'lucide-react';
import { roiCalculator, ROIAnalysis, ROIScenario } from '@/lib/roiCalculator';

interface ROICalculatorProps {
  domain: string;
  flipscore: number;
  estimatedValue: {
    min: number;
    mid: number;
    max: number;
  };
}

export default function ROICalculatorComponent({ domain, flipscore, estimatedValue }: ROICalculatorProps) {
  const [analysis, setAnalysis] = useState<ROIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const result = await roiCalculator.calculateROI(domain, flipscore, estimatedValue);
      setAnalysis(result);
    } catch (error) {
      console.error('Failed to analyze ROI:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'text-green-400';
      case 'MEDIUM': return 'text-yellow-400';
      case 'HIGH': return 'text-orange-400';
      case 'EXTREME': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getRiskBg = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'bg-green-400/10 border-green-400/20';
      case 'MEDIUM': return 'bg-yellow-400/10 border-yellow-400/20';
      case 'HIGH': return 'bg-orange-400/10 border-orange-400/20';
      case 'EXTREME': return 'bg-red-400/10 border-red-400/20';
      default: return 'bg-white/5 border-white/10';
    }
  };

  const getOverallRiskColor = (risk: number) => {
    if (risk <= 30) return 'text-green-400';
    if (risk <= 50) return 'text-yellow-400';
    if (risk <= 70) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Analysis Trigger */}
      {!analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="px-8 py-4 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono font-bold uppercase text-sm tracking-wider rounded-2xl hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] transition-all duration-500 hover-lift flex items-center gap-3 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Calculator className="w-5 h-5" />
                </motion.div>
                Analyzing Investment Scenarios...
              </>
            ) : (
              <>
                <BarChart3 className="w-5 h-5" />
                Calculate ROI & Investment Analysis
              </>
            )}
          </button>
        </motion.div>
      )}

      {/* Results Display */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-2xl border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-3">
                <DollarSign className="w-5 h-5 text-[#00F0FF]" />
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Base Value</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                ${analysis.baseValue.toLocaleString()}
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-2xl border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-3">
                <TrendingUp className="w-5 h-5 text-[#00F0FF]" />
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Best ROI</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {Math.max(...analysis.scenarios.map(s => s.roi)).toFixed(1)}%
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-2xl border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-3">
                <Target className="w-5 h-5 text-[#00F0FF]" />
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Break Even</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                ${analysis.breakEvenAnalysis.flipBreakEven.toLocaleString()}
              </div>
            </div>

            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-2xl border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-5 h-5 text-[#00F0FF]" />
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Risk Level</span>
              </div>
              <div className={`text-2xl font-mono font-bold ${getOverallRiskColor(analysis.riskMetrics.overallRisk)}`}>
                {analysis.riskMetrics.overallRisk}%
              </div>
            </div>
          </div>

          {/* ROI Scenarios */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8">
            <h3 className="text-xl font-mono font-bold text-white mb-6 flex items-center gap-3">
              <PieChart className="w-5 h-5 text-[#00F0FF]" />
              Investment Scenarios
            </h3>

            <div className="grid gap-6 lg:grid-cols-2">
              {analysis.scenarios.map((scenario, index) => (
                <motion.div
                  key={scenario.strategy}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`rounded-2xl border p-6 transition-all duration-300 hover:border-white/20 ${
                    scenario.roi === Math.max(...analysis.scenarios.map(s => s.roi))
                      ? 'bg-gradient-to-r from-[#00F0FF]/10 to-[#00F0FF]/5 border-[#00F0FF]/30'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-mono font-bold text-white mb-1">
                        {scenario.strategy}
                      </h4>
                      <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                        {scenario.timeline}
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-lg text-xs font-mono uppercase tracking-wider border ${getRiskBg(scenario.riskLevel)} ${getRiskColor(scenario.riskLevel)}`}>
                      {scenario.riskLevel}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-mono text-gray-400">Investment</span>
                      <span className="text-sm font-mono text-white">
                        ${scenario.investment.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-mono text-gray-400">Expected Return</span>
                      <span className="text-sm font-mono text-white">
                        ${scenario.expectedReturn.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-mono text-gray-400">ROI</span>
                      <span className={`text-sm font-mono font-bold ${
                        scenario.roi > 100 ? 'text-green-400' : scenario.roi > 50 ? 'text-yellow-400' : 'text-orange-400'
                      }`}>
                        {scenario.roi.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-mono text-gray-400">Annualized ROI</span>
                      <span className="text-sm font-mono text-white">
                        {scenario.annualizedROI.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-mono text-gray-400">Success Probability</span>
                      <span className="text-sm font-mono text-white">
                        {scenario.probability}%
                      </span>
                    </div>

                    <div className="pt-3 border-t border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex-1 bg-white/10 rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${scenario.probability}%` }}
                            transition={{ duration: 1, delay: index * 0.1 }}
                            className="h-full bg-gradient-to-r from-[#00F0FF] to-[#0088CC] rounded-full"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        {scenario.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Pricing Bands */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8">
            <h3 className="text-xl font-mono font-bold text-white mb-6 flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-[#00F0FF]" />
              Pricing Strategy
            </h3>

            <div className="space-y-4">
              {analysis.pricingBands.map((band, index) => (
                <motion.div
                  key={band.tier}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-mono font-semibold text-white">
                      {band.tier.replace(/_/g, ' ')}
                    </h4>
                    <div className="text-right">
                      <span className="text-sm font-mono text-white">
                        ${band.priceRange.min.toLocaleString()} - ${band.priceRange.max.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="font-mono uppercase tracking-wider">{band.timeframe}</span>
                    <span className="font-mono">{band.likelihood}% likelihood</span>
                  </div>

                  <p className="text-xs text-gray-400 mt-2">{band.strategy}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8">
            <h3 className="text-xl font-mono font-bold text-white mb-6 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-[#00F0FF]" />
              Strategic Recommendations
            </h3>

            <div className="space-y-4">
              {analysis.recommendations.map((rec, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`rounded-xl p-4 border ${
                    rec.priority === 'HIGH'
                      ? 'bg-red-500/10 border-red-500/20'
                      : rec.priority === 'MEDIUM'
                      ? 'bg-yellow-500/10 border-yellow-500/20'
                      : 'bg-green-500/10 border-green-500/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      rec.priority === 'HIGH' ? 'bg-red-400' : rec.priority === 'MEDIUM' ? 'bg-yellow-400' : 'bg-green-400'
                    }`} />
                    <div className="flex-1">
                      <h4 className="text-sm font-mono font-semibold text-white mb-1">
                        {rec.action}
                      </h4>
                      <p className="text-xs text-gray-400 mb-2">{rec.reason}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="font-mono uppercase tracking-wider">{rec.timeframe}</span>
                        <span className="font-mono">{rec.potentialImpact}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Risk Analysis */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8">
            <h3 className="text-xl font-mono font-bold text-white mb-6 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[#00F0FF]" />
              Risk Assessment
            </h3>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h4 className="text-sm font-mono font-semibold text-white mb-4">Risk Metrics</h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-gray-400">Market Risk</span>
                      <span className="text-xs font-mono text-white">{analysis.riskMetrics.marketRisk}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.riskMetrics.marketRisk}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-red-400"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-gray-400">Liquidity Risk</span>
                      <span className="text-xs font-mono text-white">{analysis.riskMetrics.liquidityRisk}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.riskMetrics.liquidityRisk}%` }}
                        transition={{ duration: 1, delay: 0.1 }}
                        className="h-full bg-yellow-400"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-gray-400">Time Risk</span>
                      <span className="text-xs font-mono text-white">{analysis.riskMetrics.timeRisk}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.riskMetrics.timeRisk}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="h-full bg-orange-400"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-gray-400">Overall Risk</span>
                      <span className={`text-xs font-mono font-bold ${getOverallRiskColor(analysis.riskMetrics.overallRisk)}`}>
                        {analysis.riskMetrics.overallRisk}%
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.riskMetrics.overallRisk}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-400"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-mono font-semibold text-white mb-4">Risk Factors & Mitigations</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-mono text-red-400 mb-2">Risk Factors:</p>
                    <ul className="space-y-1">
                      {analysis.riskMetrics.riskFactors.map((factor, index) => (
                        <li key={index} className="text-xs text-gray-400 flex items-start gap-2">
                          <span className="text-red-400">•</span>
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-green-400 mb-2">Mitigations:</p>
                    <ul className="space-y-1">
                      {analysis.riskMetrics.mitigations.map((mitigation, index) => (
                        <li key={index} className="text-xs text-gray-400 flex items-start gap-2">
                          <span className="text-green-400">•</span>
                          {mitigation}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
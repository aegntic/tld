'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, TrendingUp, AlertCircle, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { flipScoreCalculator, FlipScoreResult } from '@/lib/flipscore';

interface DomainAnalysisProps {
  onAnalyze?: (result: FlipScoreResult) => void;
}

export default function DomainAnalysis({ onAnalyze }: DomainAnalysisProps) {
  const [domain, setDomain] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<FlipScoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!domain.trim()) {
      setError('Please enter a domain to analyze');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysisResult = await flipScoreCalculator.calculateFlipScore(domain.trim());
      setResult(analysisResult);
      onAnalyze?.(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAnalyze();
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'EXCELLENT': return 'text-[#00FF88]';
      case 'GOOD': return 'text-[#00F0FF]';
      case 'FAIR': return 'text-[#FFAA00]';
      case 'POOR': return 'text-[#FF4444]';
      default: return 'text-gray-400';
    }
  };

  const getRecommendationBg = (recommendation: string) => {
    switch (recommendation) {
      case 'EXCELLENT': return 'bg-gradient-to-r from-[#00FF88]/10 to-[#00FF88]/5 border-[#00FF88]/20';
      case 'GOOD': return 'bg-gradient-to-r from-[#00F0FF]/10 to-[#00F0FF]/5 border-[#00F0FF]/20';
      case 'FAIR': return 'bg-gradient-to-r from-[#FFAA00]/10 to-[#FFAA00]/5 border-[#FFAA00]/20';
      case 'POOR': return 'bg-gradient-to-r from-[#FF4444]/10 to-[#FF4444]/5 border-[#FF4444]/20';
      default: return 'bg-white/5 border-white/10';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Interface */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative group mb-8"
      >
        <div className="absolute -inset-[1px] bg-gradient-to-r from-[#00F0FF]/0 via-[#00F0FF]/10 to-[#00F0FF]/0 rounded-3xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        <div className="relative bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl p-1 border border-white/10 shadow-2xl">
          <div className="bg-black/20 rounded-[22px] p-6 flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00F0FF]/10 to-transparent flex items-center justify-center border border-[#00F0FF]/20 group-hover:border-[#00F0FF]/40 transition-colors duration-500">
              {isAnalyzing ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-5 h-5 text-[#00F0FF]" />
                </motion.div>
              ) : (
                <Search className="w-5 h-5 text-[#00F0FF]" />
              )}
            </div>

            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter domain to analyze..."
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-600 text-lg font-light"
              disabled={isAnalyzing}
            />

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !domain.trim()}
              className="px-8 py-4 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono font-bold uppercase text-sm tracking-wider rounded-2xl hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] transition-all duration-500 hover-lift flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-400 text-sm">{error}</span>
        </motion.div>
      )}

      {/* Results Display */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Main Score Card */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-mono font-bold text-white mb-2">
                  {domain.toUpperCase()}
                </h3>
                <p className="text-gray-400 text-sm font-mono uppercase tracking-wider">
                  Domain Analysis Report
                </p>
              </div>

              <div className="text-right">
                <div className="text-4xl font-mono font-bold text-white mb-1">
                  {result.score}/10
                </div>
                <div className={`text-sm font-mono uppercase tracking-wider ${getRecommendationColor(result.recommendation)}`}>
                  {result.recommendation}
                </div>
              </div>
            </div>

            {/* Confidence Bar */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Confidence</span>
                <span className="text-xs font-mono text-gray-400">{result.confidence}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-[#00F0FF] to-[#0088CC]"
                />
              </div>
            </div>

            {/* Estimated Value */}
            <div className={`p-4 rounded-xl border ${getRecommendationBg(result.recommendation)}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-mono text-gray-400 uppercase tracking-wider">Estimated Value Range</span>
                <div className="text-right">
                  <div className="text-lg font-mono font-bold text-white">
                    ${result.estimatedValue.mid.toLocaleString()}
                  </div>
                  <div className="text-xs font-mono text-gray-400">
                    ${result.estimatedValue.min.toLocaleString()} - ${result.estimatedValue.max.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Factor Breakdown */}
          <div className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8">
            <h4 className="text-lg font-mono font-bold text-white mb-6 flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-[#00F0FF]" />
              Factor Analysis
            </h4>

            <div className="space-y-4">
              {result.breakdown.map((factor, index) => (
                <motion.div
                  key={factor.category}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-mono text-gray-300">{factor.category}</span>
                    <span className="text-sm font-mono text-white">{factor.score.toFixed(1)}/10</span>
                  </div>

                  <div className="relative">
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(factor.score / 10) * 100}%` }}
                        transition={{ duration: 0.8, delay: index * 0.1, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-[#00F0FF]/70 to-[#00F0FF]"
                      />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-end px-2">
                      <span className="text-xs font-mono text-gray-500">
                        {factor.weight.toFixed(0)}% weight
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button className="flex-1 px-6 py-4 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono font-bold uppercase text-sm tracking-wider rounded-2xl hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] transition-all duration-500 hover-lift flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Generate Empire Report
            </button>

            <button className="flex-1 px-6 py-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white font-mono uppercase text-sm tracking-wider hover:bg-white/10 hover:border-white/20 transition-all duration-500 rounded-2xl hover-lift">
              Brand Assets
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
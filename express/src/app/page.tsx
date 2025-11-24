'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Search, ArrowRight, Sparkles } from 'lucide-react';
import AnimatedLogo from '@/components/AnimatedLogo';
import DomainAnalysis from '@/components/DomainAnalysis';
import { empireReportGenerator } from '@/lib/empireReport';
import ROICalculatorComponent from '@/components/ROICalculator';
import BrandingStudio from '@/components/BrandingStudio';

export default function Home() {
  const [domain, setDomain] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleDomainAnalyzed = (result: any) => {
    setAnalysisResult(result);
    setShowAnalysis(true);
  };

  const generateEmpireReport = async () => {
    if (analysisResult) {
      try {
        const report = await empireReportGenerator.generateReport(analysisResult.domain, analysisResult.score);
        console.log('Empire Report Generated:', report);
        // In production, this would navigate to a report page
        alert('Empire Report generated! Check console for details.');
      } catch (error) {
        console.error('Failed to generate empire report:', error);
      }
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white overflow-hidden relative">
      
      {/* Layered Background with Depth */}
      <div className="fixed inset-0 z-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#0A0A0A] to-[#050505]" />
        
        {/* Dot grid for depth */}
        <div className="absolute inset-0 dot-grid" />
        
        {/* Subtle radial gradients for depth */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-radial from-[#1A1A1A] to-transparent opacity-30 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[700px] h-[700px] bg-gradient-radial from-[#151515] to-transparent opacity-40 blur-3xl" />
        
        {/* Flowing accent lights - subtle blue only */}
        <motion.div
          className="absolute w-[150%] h-[1px] bg-gradient-to-r from-transparent via-[#00F0FF]/20 to-transparent"
          animate={{
            x: ['-100%', '100%'],
            y: ['20%', '80%'],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex justify-between items-center px-8 py-6 border-b border-white/5 backdrop-blur-xl">
        <Link href="/" className="font-heading font-bold text-xl tracking-widest text-white hover:text-[#00F0FF] transition-colors duration-500">
          TLD.
        </Link>
        <div className="flex gap-8 text-xs font-mono text-gray-500 uppercase tracking-widest">
          <Link href="/dashboard" className="hover:text-white transition-all duration-500 hover-lift">Dashboard</Link>
          <Link href="/sales" className="hover:text-white transition-all duration-500 hover-lift">Marketplace</Link>
          <Link href="#" className="hover:text-white transition-all duration-500 hover-lift">Login</Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4">
        
        {/* Hero Logo */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mb-16"
        >
          <AnimatedLogo className="text-6xl md:text-8xl tracking-tighter" />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center text-gray-600 text-sm font-mono mt-4 tracking-widest"
          >
            SURGICAL PRECISION / INFINITE SCALE
          </motion.p>
        </motion.div>

        {/* Enhanced Domain Analysis Interface */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="w-full max-w-5xl mb-16"
        >
          <DomainAnalysis onAnalyze={handleDomainAnalyzed} />
        </motion.div>

        {showAnalysis && analysisResult && (
          <>
            {/* ROI Calculator Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-6xl mb-16"
            >
              <ROICalculatorComponent
                domain={analysisResult.domain}
                flipscore={analysisResult.score}
                estimatedValue={analysisResult.estimatedValue}
              />
            </motion.div>

            {/* Branding Studio Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="w-full max-w-6xl mb-16"
            >
              <BrandingStudio domain={analysisResult.domain} />
            </motion.div>
          </>
        )}

        {/* Feature Grid - Minimal Glass Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl"
        >
          {[
            { label: 'Instant Valuation', desc: 'Real-time AI pricing' },
            { label: 'Autonomous Agents', desc: '24/7 negotiation' },
            { label: 'Secure Escrow', desc: 'Protected transfers' },
            { label: 'Market Analytics', desc: 'Live data insights' },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + (i * 0.1) }}
              className="group cursor-pointer hover-lift"
            >
              <div className="p-6 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-xl rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-500 h-full dot-grid-dense">
                <h3 className="font-mono text-xs uppercase tracking-widest text-gray-400 mb-2 group-hover:text-white transition-colors duration-500">
                  {feature.label}
                </h3>
                <p className="text-gray-700 text-xs font-light">
                  {feature.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="flex gap-4 mt-16"
        >
          <Link href="/dashboard">
            <button className="px-10 py-5 bg-white/5 backdrop-blur-xl border border-white/10 text-white font-mono uppercase text-sm tracking-widest hover:bg-white/10 hover:border-white/20 transition-all duration-500 rounded-2xl hover-lift">
              Launch Dashboard
            </button>
          </Link>
          <button className="px-10 py-5 bg-transparent border border-white/5 text-gray-500 font-mono uppercase text-sm tracking-widest hover:bg-white/5 hover:text-white hover:border-white/10 transition-all duration-500 rounded-2xl hover-lift">
            Documentation
          </button>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="relative z-10 pb-8 text-center">
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 hover-lift">
          <div className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse shadow-[0_0_10px_#00F0FF]" />
          <span className="text-xs font-mono text-gray-600 uppercase tracking-wider">System Operational</span>
        </div>
      </div>

    </main>
  );
}

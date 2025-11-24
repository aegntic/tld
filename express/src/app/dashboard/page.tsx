'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import IsoCard from '@/components/IsoCard';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      
      {/* Layered Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#0A0A0A] to-[#050505]" />
        <div className="absolute inset-0 dot-grid" />
        <div className="absolute top-1/3 left-1/2 w-[800px] h-[800px] bg-gradient-radial from-[#151515] to-transparent opacity-40 blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex justify-between items-center px-8 py-6 border-b border-white/5 backdrop-blur-xl">
        <Link href="/" className="font-heading font-bold text-xl tracking-widest text-white hover:text-[#00F0FF] transition-colors duration-500">
          TLD.
        </Link>
        <div className="flex gap-8 text-xs font-mono text-gray-500 uppercase tracking-widest">
          <Link href="/" className="hover:text-white transition-all duration-500 hover-lift">Home</Link>
          <Link href="/sales" className="hover:text-white transition-all duration-500 hover-lift">Marketplace</Link>
          <Link href="#" className="hover:text-white transition-all duration-500 hover-lift">Logout</Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 p-8 max-w-7xl mx-auto">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight text-white mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600 font-mono text-sm uppercase tracking-widest">
            Real-Time Command Center
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <IsoCard title="TOTAL REVENUE" value="$842,000" status="active" subtitle="+12.5% this week" />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <IsoCard title="ACTIVE AGENTS" value="12" status="active" subtitle="Autonomous Mode">
              <div className="flex gap-1 mt-4">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 h-8 bg-gradient-to-t from-[#00F0FF]/30 to-[#00F0FF]/70 rounded-full animate-pulse"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </IsoCard>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <IsoCard title="PENDING DEALS" value="5" status="alert" subtitle="Requires Attention">
              <div className="mt-4 text-xs font-mono text-gray-500">
                &gt; NEGOTIATION IN PROGRESS
              </div>
            </IsoCard>
          </motion.div>
        </div>

        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-12 hover-lift dot-grid-dense"
        >
          <h3 className="font-mono text-sm text-gray-500 mb-6 uppercase tracking-widest">Market Performance</h3>
          
          <div className="h-80 flex items-end justify-between gap-2">
            {[30, 45, 35, 60, 55, 80, 75, 90, 85, 100, 95, 110].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 1, delay: 0.6 + (i * 0.05) }}
                className="w-full bg-gradient-to-t from-[#00F0FF]/10 to-[#00F0FF]/40 rounded-t-lg relative group hover:from-[#00F0FF]/20 hover:to-[#00F0FF]/60 transition-all duration-500 cursor-pointer"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Activity Feed & System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover-lift dot-grid-dense"
          >
            <h3 className="font-mono text-sm text-gray-500 mb-6 uppercase tracking-widest">Agent Activity</h3>
            <div className="space-y-4 font-mono text-xs">
              {[
                { time: '10:42:05', agent: 'AGENT-01', action: 'Domain acquired', color: 'text-white' },
                { time: '10:41:12', agent: 'AGENT-03', action: 'Analyzing trends', color: 'text-[#00F0FF]' },
                { time: '10:38:55', agent: 'AGENT-02', action: 'Counter-offer sent', color: 'text-gray-400' },
                { time: '10:35:20', agent: 'AGENT-01', action: 'Valuation complete', color: 'text-gray-600' },
              ].map((log, i) => (
                <div key={i} className="flex gap-4 pb-4 border-b border-white/5 last:border-0 hover:bg-white/5 p-2 -mx-2 rounded transition-colors duration-300 cursor-pointer">
                  <span className="text-gray-700">{log.time}</span>
                  <span className="text-[#00F0FF]">{log.agent}</span>
                  <span className="flex-1 text-white">{log.action}</span>
                  <span className={log.color}>●</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover-lift dot-grid-dense"
          >
            <h3 className="font-mono text-sm text-gray-500 mb-6 uppercase tracking-widest">System Status</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'CPU Load', value: '12%', color: '#00F0FF' },
                { label: 'Memory', value: '4.2 GB', color: '#888888' },
              ].map((stat, i) => (
                <div key={i} className="p-6 bg-black/20 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-500 hover-lift">
                  <div className="text-xs text-gray-600 mb-2 uppercase tracking-wider">{stat.label}</div>
                  <div className="text-2xl font-bold mb-3" style={{ color: stat.color }}>
                    {stat.value}
                  </div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${parseInt(stat.value)}%` }}
                      transition={{ duration: 1, delay: 1 + (i * 0.1) }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: stat.color }}
                    />
                  </div>
                </div>
              ))}
              <div className="col-span-2 p-6 bg-black/20 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-500 hover-lift">
                <div className="text-xs text-gray-600 mb-2 uppercase tracking-wider">Network Latency</div>
                <div className="text-2xl font-bold text-[#00F0FF]">24ms</div>
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}

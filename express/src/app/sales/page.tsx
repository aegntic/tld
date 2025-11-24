'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import IsoCard from '@/components/IsoCard';

const listings = [
  { id: 1, domain: 'ai-scale.com', price: '$45,000', status: 'NEGOTIATING', offers: 3, views: 1240 },
  { id: 2, domain: 'crypto-bank.io', price: '$120,000', status: 'LISTED', offers: 0, views: 850 },
  { id: 3, domain: 'meta-space.net', price: '$15,000', status: 'SOLD', offers: 5, views: 3200 },
  { id: 4, domain: 'neural-link.org', price: '$28,500', status: 'NEGOTIATING', offers: 2, views: 980 },
  { id: 5, domain: 'block-chain.biz', price: '$8,000', status: 'LISTED', offers: 1, views: 450 },
  { id: 6, domain: 'quantum-soft.dev', price: '$65,000', status: 'NEGOTIATING', offers: 4, views: 1500 },
];

export default function Sales() {
  const [filter, setFilter] = useState('ALL');

  const filteredListings = listings.filter(item => 
    filter === 'ALL' || item.status === filter
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      
      {/* Layered Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#0A0A0A] to-[#050505]" />
        <div className="absolute inset-0 dot-grid" />
        <div className="absolute top-1/4 right-1/3 w-[700px] h-[700px] bg-gradient-radial from-[#151515] to-transparent opacity-40 blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex justify-between items-center px-8 py-6 border-b border-white/5 backdrop-blur-xl">
        <Link href="/" className="font-heading font-bold text-xl tracking-widest text-white hover:text-[#00F0FF] transition-colors duration-500">
          TLD.
        </Link>
        <div className="flex gap-8 text-xs font-mono text-gray-500 uppercase tracking-widest">
          <Link href="/" className="hover:text-white transition-all duration-500 hover-lift">Home</Link>
          <Link href="/dashboard" className="hover:text-white transition-all duration-500 hover-lift">Dashboard</Link>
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
            Marketplace
          </h1>
          <p className="text-gray-600 font-mono text-sm uppercase tracking-widest">
            Live Domain Exchange
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex gap-4 mb-12 overflow-x-auto pb-2">
          {['ALL', 'LISTED', 'NEGOTIATING', 'SOLD'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-8 py-4 rounded-2xl font-mono text-xs uppercase tracking-widest border transition-all duration-500 whitespace-nowrap hover-lift
                ${filter === status 
                  ? 'bg-[#00F0FF]/10 border-[#00F0FF] text-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.15)]' 
                  : 'bg-white/5 border-white/10 text-gray-500 hover:bg-white/10 hover:border-white/20 hover:text-white'
                }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Listings Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredListings.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
              >
                <IsoCard 
                  title={item.status} 
                  status={item.status === 'NEGOTIATING' ? 'alert' : item.status === 'SOLD' ? 'active' : 'idle'}
                  className="h-full"
                >
                  <div className="mt-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold font-heading tracking-tight">{item.domain}</h3>
                      <span className={`font-mono text-lg ${item.status === 'SOLD' ? 'text-white' : 'text-white'}`}>
                        {item.price}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-4 border-t border-white/5 border-b">
                      <div>
                        <div className="text-xs text-gray-600 font-mono mb-1 uppercase tracking-wider">Offers</div>
                        <div className="text-lg font-bold">{item.offers}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-600 font-mono mb-1 uppercase tracking-wider">Views</div>
                        <div className="text-lg font-bold">{item.views}</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {item.status === 'NEGOTIATING' && (
                        <>
                          <button className="flex-1 py-3 bg-[#00F0FF]/10 border border-[#00F0FF]/50 text-[#00F0FF] font-mono text-xs uppercase tracking-wider rounded-xl hover:bg-[#00F0FF] hover:text-black transition-all duration-300 hover-lift">
                            Accept
                          </button>
                          <button className="flex-1 py-3 border border-white/10 text-gray-500 font-mono text-xs uppercase tracking-wider rounded-xl hover:bg-white/10 hover:text-white transition-all duration-300 hover-lift">
                            Counter
                          </button>
                        </>
                      )}
                      {item.status === 'LISTED' && (
                        <button className="flex-1 py-3 border border-white/10 text-gray-500 font-mono text-xs uppercase tracking-wider rounded-xl hover:bg-white/10 hover:text-white transition-all duration-300 hover-lift">
                          Manage
                        </button>
                      )}
                      {item.status === 'SOLD' && (
                        <div className="w-full py-3 text-center font-mono text-xs uppercase tracking-wider text-gray-400 bg-white/5 border border-white/10 rounded-xl">
                          Complete
                        </div>
                      )}
                    </div>
                  </div>
                </IsoCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

      </div>
    </div>
  );
}

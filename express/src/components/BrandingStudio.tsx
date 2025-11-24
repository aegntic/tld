'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Download, Eye, Copy, Sparkles, Camera, Type, Layers } from 'lucide-react';
import { brandingStudioGenerator, BrandAssets, LogoConcept } from '@/lib/brandingStudio';

interface BrandingStudioProps {
  domain: string;
}

export default function BrandingStudio({ domain }: BrandingStudioProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [brandAssets, setBrandAssets] = useState<BrandAssets | null>(null);
  const [activeTab, setActiveTab] = useState<'logos' | 'colors' | 'taglines' | 'guidelines'>('logos');

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const assets = await brandingStudioGenerator.generateBrandAssets(domain);
      setBrandAssets(assets);
    } catch (error) {
      console.error('Failed to generate brand assets:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const tabs = [
    { id: 'logos', label: 'Logo Concepts', icon: Camera },
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'taglines', label: 'Taglines', icon: Type },
    { id: 'guidelines', label: 'Guidelines', icon: Layers },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Generation Trigger */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <button
          onClick={handleGenerate}
          disabled={isGenerating || brandAssets !== null}
          className="px-8 py-4 bg-gradient-to-r from-[#00F0FF] to-[#0088CC] text-black font-mono font-bold uppercase text-sm tracking-wider rounded-2xl hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] transition-all duration-500 hover-lift flex items-center gap-3 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
              Generating Brand Assets...
            </>
          ) : brandAssets ? (
            <>
              <Sparkles className="w-5 h-5" />
              Brand Assets Ready
            </>
          ) : (
            <>
              <Palette className="w-5 h-5" />
              Generate Brand Assets
            </>
          )}
        </button>
      </motion.div>

      {/* Brand Assets Display */}
      <AnimatePresence mode="wait">
        {brandAssets && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Tab Navigation */}
            <div className="flex justify-center">
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-1 border border-white/10">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`px-4 py-2 rounded-xl flex items-center gap-2 font-mono text-xs uppercase tracking-wider transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-[#00F0FF] text-black'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-2xl rounded-3xl border border-white/10 p-8"
            >
              {activeTab === 'logos' && <LogoSection logos={brandAssets.logoConcepts} />}
              {activeTab === 'colors' && <ColorSection palette={brandAssets.colorPalette} />}
              {activeTab === 'taglines' && <TaglineSection taglines={brandAssets.taglines} />}
              {activeTab === 'guidelines' && <GuidelinesSection guidelines={brandAssets.brandGuidelines} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LogoSection({ logos }: { logos: LogoConcept[] }) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-mono font-bold text-white mb-6">Logo Concepts</h3>

      <div className="grid gap-6 md:grid-cols-2">
        {logos.map((logo, index) => (
          <motion.div
            key={logo.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[#00F0FF]">
                {logo.style}
              </span>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <Eye className="w-4 h-4 text-gray-400" />
                </button>
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <Download className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            <div className="aspect-square bg-gradient-to-br from-white/10 to-white/5 rounded-xl mb-4 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-[#00F0FF]/20 rounded-2xl flex items-center justify-center mb-3 mx-auto">
                  <Camera className="w-8 h-8 text-[#00F0FF]" />
                </div>
                <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">Preview</p>
                {logo.watermark && (
                  <p className="text-xs font-mono text-gray-500 mt-1">Watermarked</p>
                )}
              </div>
            </div>

            <h4 className="text-sm font-mono font-semibold text-white mb-2">
              {logo.title}
            </h4>
            <p className="text-xs text-gray-400 mb-4">
              {logo.description}
            </p>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-gray-500">AI Prompt:</span>
                <button
                  onClick={() => navigator.clipboard.writeText(logo.prompt)}
                  className="p-1 rounded hover:bg-white/10 transition-colors"
                >
                  <Copy className="w-3 h-3 text-gray-400" />
                </button>
              </div>
              <div className="bg-black/40 rounded-lg p-2">
                <p className="text-xs text-gray-300 font-mono break-all">
                  {logo.prompt}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ColorSection({ palette }: { palette: any }) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-mono font-bold text-white mb-6">Color Palette</h3>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Main Colors */}
        <div className="space-y-4">
          <h4 className="text-sm font-mono font-semibold text-white uppercase tracking-wider">Brand Colors</h4>

          {[
            { name: 'Primary', color: palette.primary },
            { name: 'Secondary', color: palette.secondary },
            { name: 'Accent', color: palette.accent },
          ].map((item) => (
            <div key={item.name} className="flex items-center gap-4 bg-white/5 rounded-xl p-4">
              <div
                className="w-16 h-16 rounded-xl border-2 border-white/20"
                style={{ backgroundColor: item.color }}
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono text-white">{item.name}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(item.color)}
                    className="p-1 rounded hover:bg-white/10 transition-colors"
                  >
                    <Copy className="w-3 h-3 text-gray-400" />
                  </button>
                </div>
                <p className="text-xs font-mono text-gray-400">{item.color.toUpperCase()}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Neutral Colors */}
        <div className="space-y-4">
          <h4 className="text-sm font-mono font-semibold text-white uppercase tracking-wider">Neutrals</h4>

          {Object.entries(palette.neutrals).map(([name, color]) => (
            <div key={name} className="flex items-center gap-4 bg-white/5 rounded-xl p-4">
              <div
                className="w-16 h-16 rounded-xl border-2 border-white/20"
                style={{ backgroundColor: color as string }}
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono text-white capitalize">{name}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(color as string)}
                    className="p-1 rounded hover:bg-white/10 transition-colors"
                  >
                    <Copy className="w-3 h-3 text-gray-400" />
                  </button>
                </div>
                <p className="text-xs font-mono text-gray-400">{(color as string).toUpperCase()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mood Description */}
      <div className="bg-gradient-to-r from-[#00F0FF]/10 to-[#00F0FF]/5 border border-[#00F0FF]/20 rounded-xl p-4">
        <p className="text-sm font-mono text-[#00F0FF]">
          Mood: <span className="uppercase tracking-wider">{palette.mood}</span>
        </p>
      </div>
    </div>
  );
}

function TaglineSection({ taglines }: { taglines: string[] }) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-mono font-bold text-white mb-6">Brand Taglines</h3>

      <div className="space-y-4">
        {taglines.map((tagline, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-white font-mono">{tagline}</p>
              <button
                onClick={() => navigator.clipboard.writeText(tagline)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <Copy className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function GuidelinesSection({ guidelines }: { guidelines: any }) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-mono font-bold text-white mb-6">Brand Guidelines</h3>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Typography */}
        <div className="space-y-4">
          <h4 className="text-sm font-mono font-semibold text-white uppercase tracking-wider">Typography</h4>
          <div className="space-y-3">
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs font-mono text-gray-400 mb-1">Primary Font</p>
              <p className="text-sm font-mono text-white">{guidelines.typography.primary}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs font-mono text-gray-400 mb-1">Secondary Font</p>
              <p className="text-sm font-mono text-white">{guidelines.typography.secondary}</p>
            </div>
          </div>
        </div>

        {/* Brand Personality */}
        <div className="space-y-4">
          <h4 className="text-sm font-mono font-semibold text-white uppercase tracking-wider">Personality Traits</h4>
          <div className="flex flex-wrap gap-2">
            {guidelines.personality.map((trait: string, index: number) => (
              <span
                key={index}
                className="px-3 py-1 bg-[#00F0FF]/10 text-[#00F0FF] text-xs font-mono uppercase tracking-wider rounded-lg"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>

        {/* Brand Values */}
        <div className="space-y-4">
          <h4 className="text-sm font-mono font-semibold text-white uppercase tracking-wider">Brand Values</h4>
          <div className="flex flex-wrap gap-2">
            {guidelines.brandValues.map((value: string, index: number) => (
              <span
                key={index}
                className="px-3 py-1 bg-white/10 text-white text-xs font-mono uppercase tracking-wider rounded-lg border border-white/20"
              >
                {value}
              </span>
            ))}
          </div>
        </div>

        {/* Tone of Voice */}
        <div className="space-y-4">
          <h4 className="text-sm font-mono font-semibold text-white uppercase tracking-wider">Tone of Voice</h4>
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-sm text-gray-300">{guidelines.tone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
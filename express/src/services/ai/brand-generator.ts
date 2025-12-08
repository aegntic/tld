/**
 * TLD.EXPRESS AI Services - Brand Generator
 * AI-powered brand asset generation
 */

import { z } from 'zod';
import { getAIClient } from './index';

// ============ Schemas ============

const BrandAssetsSchema = z.object({
    brandName: z.string().describe('Polished brand name with proper capitalization'),
    taglines: z.array(z.string()).min(3).max(5).describe('3-5 catchy taglines'),
    brandStory: z.string().describe('2-3 sentence brand narrative'),
    voiceTone: z.object({
        tone: z.string().describe('Primary tone (e.g., Professional, Playful)'),
        personality: z.string().describe('Brand personality in 2-3 words'),
        style: z.string().describe('Communication style'),
    }),
    colors: z.object({
        primary: z.string().describe('Primary brand color (hex)'),
        secondary: z.string().describe('Secondary color (hex)'),
        accent: z.string().describe('Accent color (hex)'),
        palette: z.array(z.string()).describe('Full color palette (5-6 hex codes)'),
    }),
    typography: z.object({
        headings: z.string().describe('Recommended heading font'),
        body: z.string().describe('Recommended body font'),
    }),
    logoConceptDescription: z.string().describe('Logo concept description for designer'),
});

export type BrandAssets = z.infer<typeof BrandAssetsSchema>;

// ============ Brand Generator ============

export async function generateBrandAssets(
    domain: string,
    industry: string,
    apiKey: string
): Promise<BrandAssets> {
    const client = getAIClient(apiKey);
    const domainName = domain.split('.')[0];

    const prompt = `Create a complete brand identity for the domain "${domain}" targeting the ${industry} industry.

Domain name: ${domainName}
Industry: ${industry}

Generate:
1. A polished brand name (can be the domain or a variation)
2. 3-5 catchy taglines
3. A compelling 2-3 sentence brand story
4. Voice and tone guidelines
5. Color palette with primary, secondary, accent + full palette (hex codes)
6. Typography recommendations (Google Fonts preferred)
7. Logo concept description for a designer

Make it modern, memorable, and appropriate for a ${industry} brand.`;

    try {
        return await client.generateStructured(prompt, BrandAssetsSchema, {
            model: 'balanced',
            temperature: 0.8,
        });
    } catch (error) {
        return generateFallbackBrand(domain, industry);
    }
}

// ============ Fallback Brand ============

function generateFallbackBrand(domain: string, industry: string): BrandAssets {
    const domainName = domain.split('.')[0];
    const brandName = domainName.charAt(0).toUpperCase() + domainName.slice(1);

    // Industry-based color palettes
    const palettes: Record<string, { primary: string; secondary: string; accent: string }> = {
        technology: { primary: '#0066CC', secondary: '#1A1A2E', accent: '#00D4FF' },
        finance: { primary: '#1E3A5F', secondary: '#2D4A6F', accent: '#FFD700' },
        healthcare: { primary: '#00796B', secondary: '#004D40', accent: '#4DB6AC' },
        default: { primary: '#6366F1', secondary: '#1F2937', accent: '#10B981' },
    };

    const colors = palettes[industry] || palettes.default;

    return {
        brandName,
        taglines: [
            `${brandName} - Where ${industry} meets innovation`,
            `Discover the ${brandName} difference`,
            `${brandName}: Your ${industry} partner`,
            `Elevate with ${brandName}`,
            `The future is ${brandName}`,
        ],
        brandStory: `${brandName} was born from a vision to transform the ${industry} landscape. We combine cutting-edge technology with deep industry expertise to deliver exceptional value to our customers.`,
        voiceTone: {
            tone: 'Professional yet Approachable',
            personality: 'Innovative, Trustworthy, Bold',
            style: 'Clear, concise, and action-oriented',
        },
        colors: {
            ...colors,
            palette: [colors.primary, colors.secondary, colors.accent, '#FFFFFF', '#F3F4F6', '#111827'],
        },
        typography: {
            headings: 'Inter',
            body: 'Inter',
        },
        logoConceptDescription: `A modern, minimalist logo featuring the "${brandName}" wordmark in a clean sans-serif font. Consider incorporating a subtle icon element that represents ${industry} innovation - perhaps an abstract geometric shape or stylized initial.`,
    };
}

// ============ Beastmode Strategy (from existing) ============

const BeastmodeSchema = z.object({
    concept: z.string().describe('The high-level business concept'),
    hook: z.string().describe('A punchy one-sentence Shark Tank pitch'),
    moat: z.string().describe('Why this is defensible'),
    visuals: z.object({
        vibe: z.string(),
        palette: z.array(z.string()),
    }),
});

export type BeastmodeStrategy = z.infer<typeof BeastmodeSchema>;

export async function generateBeastmode(domain: string, apiKey: string): Promise<BeastmodeStrategy> {
    const client = getAIClient(apiKey);

    const prompt = `You are the Visionary. Apply "Beastmode" strategy to the domain "${domain}". 
Ignore standard ideas. Find the billion-dollar pivot. 
Define the Concept, the Hook, the Moat, and the Visual Vibe.`;

    try {
        return await client.generateStructured(prompt, BeastmodeSchema, {
            model: 'premium',
            temperature: 0.9,
        });
    } catch (error) {
        return {
            concept: 'AI-powered platform revolutionizing the industry',
            hook: 'The Bloomberg Terminal for domain investors',
            moat: 'Proprietary algorithm trained on millions of transactions',
            visuals: {
                vibe: 'Premium fintech meets hacker culture',
                palette: ['#00ff41', '#0a0a0a', '#1a1a2e'],
            },
        };
    }
}

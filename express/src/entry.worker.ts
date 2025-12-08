/**
 * TLD.EXPRESS Cloudflare Worker Entry Point
 * Hono-based API for domain analysis, FlipScore, and AI services
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { validator } from 'hono/validator';
import { z } from 'zod';
import type { D1Database } from '@cloudflare/workers-types';
import { flipScoreCalculator } from './lib/flipscore';
import { rankDomain, generateBeastmode } from './lib/ai-client';

// Types for Cloudflare bindings
interface Env {
    DB: D1Database;
    OPENROUTER_API_KEY: string;
    NEXTAUTH_SECRET: string;
    NEXTAUTH_URL: string;
}

type Variables = {
    user?: { id: string; email: string };
};

const app = new Hono<{ Bindings: Env; Variables: Variables }>();

// Middleware
app.use('*', cors());
app.use('*', logger());
app.use('/api/*', prettyJSON());

// Health check
app.get('/health', (c) => {
    return c.json({
        status: 'healthy',
        service: 'TLD.EXPRESS API',
        timestamp: new Date().toISOString()
    });
});

// Domain Analysis Schema
const analyzeSchema = z.object({
    domain: z.string().min(1).max(253),
});

// POST /api/v1/domains/analyze - Calculate FlipScore
app.post('/api/v1/domains/analyze',
    validator('json', (value, c) => {
        const parsed = analyzeSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ error: 'Invalid domain', details: parsed.error.issues }, 400);
        }
        return parsed.data;
    }),
    async (c) => {
        const { domain } = c.req.valid('json');
        const db = c.env.DB;

        try {
            // Use real FlipScoreCalculator
            const flipScore = await flipScoreCalculator.calculateFlipScore(domain);

            // Also get AI ranking for additional context
            const aiRank = await rankDomain(domain);

            const analysisData = {
                ...flipScore,
                aiRanking: aiRank,
                analyzedAt: new Date().toISOString(),
            };

            // Save to D1 database
            const id = crypto.randomUUID();
            await db.prepare(
                'INSERT INTO domains (id, user_id, domain_name, flipscore, analysis_data) VALUES (?, ?, ?, ?, ?)'
            ).bind(
                id,
                'anonymous', // TODO: Get from auth context
                domain,
                Math.round(flipScore.score),
                JSON.stringify(analysisData)
            ).run();

            return c.json({
                success: true,
                data: analysisData
            });
        } catch (error) {
            console.error('Analysis error:', error);
            return c.json({
                success: false,
                error: error instanceof Error ? error.message : 'Analysis failed'
            }, 500);
        }
    }
);

// GET /api/v1/domains/:domain - Get cached analysis from D1
app.get('/api/v1/domains/:domain', async (c) => {
    const domainName = c.req.param('domain');
    const db = c.env.DB;

    try {
        const result = await db.prepare(
            'SELECT * FROM domains WHERE domain_name = ? ORDER BY created_at DESC LIMIT 1'
        ).bind(domainName).first();

        if (!result) {
            return c.json({ success: false, error: 'Domain not found' }, 404);
        }

        return c.json({
            success: true,
            data: {
                id: result.id,
                domain: result.domain_name,
                flipscore: result.flipscore,
                analysis: result.analysis_data ? JSON.parse(result.analysis_data as string) : null,
                createdAt: result.created_at
            }
        });
    } catch (error) {
        console.error('DB fetch error:', error);
        return c.json({ success: false, error: 'Database error' }, 500);
    }
});

// POST /api/v1/ai/beastmode - Generate Beastmode strategy
app.post('/api/v1/ai/beastmode',
    validator('json', (value, c) => {
        const parsed = analyzeSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ error: 'Invalid domain' }, 400);
        }
        return parsed.data;
    }),
    async (c) => {
        const { domain } = c.req.valid('json');

        try {
            const beastmode = await generateBeastmode(domain);
            return c.json({
                success: true,
                domain,
                beastmode,
                generatedAt: new Date().toISOString()
            });
        } catch (error) {
            console.error('Beastmode error:', error);
            return c.json({
                success: false,
                error: error instanceof Error ? error.message : 'Beastmode generation failed'
            }, 500);
        }
    }
);

// POST /api/v1/reports/empire - Generate Empire Report
app.post('/api/v1/reports/empire',
    validator('json', (value, c) => {
        const parsed = analyzeSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ error: 'Invalid domain' }, 400);
        }
        return parsed.data;
    }),
    async (c) => {
        const { domain } = c.req.valid('json');

        // TODO: Import empireReport generator
        return c.json({
            success: true,
            domain,
            report: {
                type: 'empire',
                generatedAt: new Date().toISOString(),
                sections: ['FlipScore', 'Beastmode Strategy', 'ROI Projection', 'Buyer Intelligence']
            }
        });
    }
);

// 404 handler
app.notFound((c) => {
    return c.json({ error: 'Not found', path: c.req.path }, 404);
});

// Error handler
app.onError((err, c) => {
    console.error('API Error:', err);
    return c.json({ error: 'Internal server error', message: err.message }, 500);
});

export default app;

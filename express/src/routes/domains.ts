/**
 * TLD.EXPRESS API Routes - Domains
 * All domain analysis endpoints
 */

import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { z } from 'zod';
import type { AppBindings, AppVariables } from '../types/api';
import { calculateFlipScore } from '../services/flipscore';
import { generateDomainAnalysis, rankDomain } from '../services/ai/domain-analysis';
import { nanoid } from 'nanoid';

const domains = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();

// ============ Schemas ============

const analyzeDomainSchema = z.object({
    domain: z.string().min(1).max(253).regex(/^[a-zA-Z0-9][a-zA-Z0-9-]*\.[a-zA-Z]{2,}$/),
});

const bulkAnalyzeSchema = z.object({
    domains: z.array(z.string().min(1).max(253)).min(1).max(50),
});

const searchSchema = z.object({
    query: z.string().optional(),
    minFlipscore: z.coerce.number().optional(),
    maxFlipscore: z.coerce.number().optional(),
    extensions: z.string().transform(s => s.split(',')).optional(),
    grade: z.enum(['ELITE', 'STRONG', 'WORKABLE', 'WEAK']).optional(),
    page: z.coerce.number().default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
});

// ============ POST /api/v1/domains/analyze ============

domains.post('/analyze',
    validator('json', (value, c) => {
        const parsed = analyzeDomainSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ success: false, error: 'Invalid domain format', details: parsed.error.issues }, 400);
        }
        return parsed.data;
    }),
    async (c) => {
        const { domain } = c.req.valid('json');
        const db = c.env.DB;
        const apiKey = c.env.OPENROUTER_API_KEY;

        try {
            // Calculate FlipScore
            const flipscore = await calculateFlipScore(domain);

            // Generate AI analysis (optional, may fail)
            let aiAnalysis = null;
            try {
                aiAnalysis = await generateDomainAnalysis(domain, flipscore, apiKey);
            } catch (e) {
                console.log('AI analysis failed, using FlipScore only');
            }

            // Save to database
            const id = nanoid();
            const [domainName, extension] = domain.split('.');

            await db.prepare(`
        INSERT INTO domains (id, name, extension, full_domain, flipscore, flipscore_grade, 
          seo_score, brandability_score, marketability_score, technical_score, trend_score,
          estimated_value_min, estimated_value_mid, estimated_value_max, summary, recommendations, analyzed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).bind(
                id,
                domainName,
                extension,
                domain,
                flipscore.totalScore,
                flipscore.grade,
                JSON.stringify(flipscore.seo),
                JSON.stringify(flipscore.brandability),
                JSON.stringify(flipscore.marketability),
                JSON.stringify(flipscore.technical),
                JSON.stringify(flipscore.trends),
                flipscore.estimatedValue.min,
                flipscore.estimatedValue.mid,
                flipscore.estimatedValue.max,
                aiAnalysis?.summary || null,
                JSON.stringify(flipscore.recommendations),
            ).run();

            return c.json({
                success: true,
                data: {
                    id,
                    domain,
                    flipscore,
                    aiAnalysis,
                    analyzedAt: new Date().toISOString(),
                }
            });
        } catch (error) {
            console.error('Analysis error:', error);
            return c.json({ success: false, error: 'Analysis failed' }, 500);
        }
    }
);

// ============ POST /api/v1/domains/bulk ============

domains.post('/bulk',
    validator('json', (value, c) => {
        const parsed = bulkAnalyzeSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ success: false, error: 'Invalid domains array' }, 400);
        }
        return parsed.data;
    }),
    async (c) => {
        const { domains: domainList } = c.req.valid('json');

        // Parallel analysis (limited concurrency)
        const results = await Promise.all(
            domainList.map(async (domain) => {
                try {
                    const flipscore = await calculateFlipScore(domain);
                    return { domain, flipscore, success: true };
                } catch (error) {
                    return { domain, success: false, error: 'Analysis failed' };
                }
            })
        );

        return c.json({ success: true, data: { results, total: results.length } });
    }
);

// ============ GET /api/v1/domains/:id ============

domains.get('/:id', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;

    const domain = await db.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();

    if (!domain) {
        return c.json({ success: false, error: 'Domain not found' }, 404);
    }

    return c.json({
        success: true,
        data: {
            id: domain.id,
            domain: domain.full_domain,
            flipscore: {
                totalScore: domain.flipscore,
                grade: domain.flipscore_grade,
                seo: JSON.parse(domain.seo_score as string || '{}'),
                brandability: JSON.parse(domain.brandability_score as string || '{}'),
                marketability: JSON.parse(domain.marketability_score as string || '{}'),
                technical: JSON.parse(domain.technical_score as string || '{}'),
                trends: JSON.parse(domain.trend_score as string || '{}'),
                estimatedValue: {
                    min: domain.estimated_value_min,
                    mid: domain.estimated_value_mid,
                    max: domain.estimated_value_max,
                    currency: 'USD',
                },
            },
            summary: domain.summary,
            recommendations: JSON.parse(domain.recommendations as string || '[]'),
            analyzedAt: domain.analyzed_at,
        }
    });
});

// ============ GET /api/v1/domains/search ============

domains.get('/search', async (c) => {
    const params = searchSchema.parse(c.req.query());
    const db = c.env.DB;

    let query = 'SELECT * FROM domains WHERE 1=1';
    const bindings: any[] = [];

    if (params.query) {
        query += ' AND full_domain LIKE ?';
        bindings.push(`%${params.query}%`);
    }
    if (params.minFlipscore) {
        query += ' AND flipscore >= ?';
        bindings.push(params.minFlipscore);
    }
    if (params.maxFlipscore) {
        query += ' AND flipscore <= ?';
        bindings.push(params.maxFlipscore);
    }
    if (params.grade) {
        query += ' AND flipscore_grade = ?';
        bindings.push(params.grade);
    }

    query += ' ORDER BY flipscore DESC LIMIT ? OFFSET ?';
    bindings.push(params.limit);
    bindings.push((params.page - 1) * params.limit);

    const stmt = db.prepare(query);
    const result = await (bindings.length ? stmt.bind(...bindings) : stmt).all();

    return c.json({
        success: true,
        data: {
            items: result.results,
            meta: {
                page: params.page,
                limit: params.limit,
                total: result.results?.length || 0,
            }
        }
    });
});

// ============ DELETE /api/v1/domains/:id ============

domains.delete('/:id', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;

    await db.prepare('DELETE FROM domains WHERE id = ?').bind(id).run();

    return c.json({ success: true, message: 'Domain deleted' });
});

export { domains };

/**
 * TLD.CAPITAL Cloudflare Worker Entry Point
 * Campaign management, marketplace integration, and sales automation API
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { validator } from 'hono/validator';
import { z } from 'zod';
import type { D1Database, R2Bucket, Queue } from '@cloudflare/workers-types';

// Types for Cloudflare bindings
interface Env {
    DB: D1Database;
    STORAGE: R2Bucket;
    QUEUE: Queue;
    OPENROUTER_API_KEY: string;
    TLD_BUILDERS_WEBHOOK_SECRET: string;
    FLIPPA_API_KEY: string;
    SEDO_API_KEY: string;
    GODADDY_API_KEY: string;
    AFTERNIC_API_KEY: string;
    SENDGRID_API_KEY: string;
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
        service: 'TLD.CAPITAL API',
        timestamp: new Date().toISOString()
    });
});

// Campaign Schemas
const createCampaignSchema = z.object({
    domain: z.string().min(1),
    projectId: z.string().optional(),
    campaignType: z.enum(['flip', 'premium', 'portfolio', 'auction']).default('flip'),
    pricing: z.object({
        asking: z.number().positive(),
        minimum: z.number().positive().optional(),
        buyNow: z.number().positive().optional(),
    }),
    targetAudience: z.object({
        industries: z.array(z.string()).optional(),
        companySize: z.array(z.string()).optional(),
        geography: z.array(z.string()).optional(),
    }).optional(),
});

// POST /api/v1/campaigns - Create campaign
app.post('/api/v1/campaigns',
    validator('json', (value, c) => {
        const parsed = createCampaignSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ error: 'Invalid campaign data', details: parsed.error.issues }, 400);
        }
        return parsed.data;
    }),
    async (c) => {
        const data = c.req.valid('json');
        const db = c.env.DB;

        try {
            const id = crypto.randomUUID();
            const now = new Date().toISOString();

            await db.prepare(`
                INSERT INTO campaigns (id, domain, project_id, campaign_type, status, pricing, target_audience, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
                id,
                data.domain,
                data.projectId || null,
                data.campaignType,
                'draft',
                JSON.stringify(data.pricing),
                JSON.stringify(data.targetAudience || {}),
                now,
                now
            ).run();

            return c.json({
                success: true,
                data: { id, domain: data.domain, status: 'draft', createdAt: now }
            });
        } catch (error) {
            console.error('Create campaign error:', error);
            return c.json({ success: false, error: 'Failed to create campaign' }, 500);
        }
    }
);

// GET /api/v1/campaigns/:id - Get campaign
app.get('/api/v1/campaigns/:id', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;

    try {
        const campaign = await db.prepare(
            'SELECT * FROM campaigns WHERE id = ?'
        ).bind(id).first();

        if (!campaign) {
            return c.json({ success: false, error: 'Campaign not found' }, 404);
        }

        return c.json({
            success: true,
            data: {
                ...campaign,
                pricing: JSON.parse(campaign.pricing as string || '{}'),
                targetAudience: JSON.parse(campaign.target_audience as string || '{}'),
            }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Database error' }, 500);
    }
});

// POST /api/v1/campaigns/:id/launch - Launch campaign
app.post('/api/v1/campaigns/:id/launch', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;
    const queue = c.env.QUEUE;

    try {
        const campaign = await db.prepare('SELECT * FROM campaigns WHERE id = ?').bind(id).first();
        if (!campaign) {
            return c.json({ success: false, error: 'Campaign not found' }, 404);
        }

        // Queue campaign launch tasks
        await queue.send({
            type: 'LAUNCH_CAMPAIGN',
            campaignId: id,
            domain: campaign.domain,
            tasks: ['generate_assets', 'create_listings', 'start_outreach']
        });

        await db.prepare(
            'UPDATE campaigns SET status = ?, updated_at = ? WHERE id = ?'
        ).bind('launching', new Date().toISOString(), id).run();

        return c.json({
            success: true,
            message: 'Campaign launch initiated',
            data: { status: 'launching' }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to launch campaign' }, 500);
    }
});

// GET /api/v1/listings - Get marketplace listings
app.get('/api/v1/listings', async (c) => {
    const db = c.env.DB;
    const campaignId = c.req.query('campaignId');

    try {
        let query = 'SELECT * FROM marketplace_listings';
        const params: string[] = [];

        if (campaignId) {
            query += ' WHERE campaign_id = ?';
            params.push(campaignId);
        }

        const stmt = db.prepare(query);
        const listings = await (params.length ? stmt.bind(...params) : stmt).all();

        return c.json({ success: true, data: listings.results });
    } catch (error) {
        return c.json({ success: false, error: 'Database error' }, 500);
    }
});

// POST /api/v1/listings - Create marketplace listing
app.post('/api/v1/listings', async (c) => {
    const body = await c.req.json();
    const db = c.env.DB;

    try {
        const id = crypto.randomUUID();
        await db.prepare(`
            INSERT INTO marketplace_listings (id, campaign_id, platform, listing_type, status, asking_price, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).bind(
            id,
            body.campaignId,
            body.platform,
            body.listingType || 'fixed',
            'pending',
            body.askingPrice,
            new Date().toISOString()
        ).run();

        return c.json({ success: true, data: { id, status: 'pending' } });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to create listing' }, 500);
    }
});

// POST /api/v1/buyers/research - Research potential buyers
app.post('/api/v1/buyers/research', async (c) => {
    const body = await c.req.json();
    const queue = c.env.QUEUE;

    try {
        await queue.send({
            type: 'RESEARCH_BUYERS',
            campaignId: body.campaignId,
            criteria: body.criteria || {}
        });

        return c.json({
            success: true,
            message: 'Buyer research initiated',
            data: { status: 'processing' }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to start research' }, 500);
    }
});

// POST /webhooks/builders - Receive from TLD.BUILDERS
app.post('/webhooks/builders', async (c) => {
    try {
        const body = await c.req.json();

        const secret = c.req.header('X-Webhook-Secret');
        if (secret !== c.env.TLD_BUILDERS_WEBHOOK_SECRET) {
            return c.json({ error: 'Unauthorized' }, 401);
        }

        // Auto-create campaign from BUILDERS completion
        const campaignId = crypto.randomUUID();
        await c.env.DB.prepare(`
            INSERT INTO campaigns (id, domain, project_id, campaign_type, status, website_data, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
            campaignId,
            body.domain,
            body.projectId,
            'flip',
            'pending',
            JSON.stringify(body),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        return c.json({
            success: true,
            campaignId,
            message: 'Campaign created from BUILDERS webhook'
        });
    } catch (error) {
        return c.json({ error: 'Webhook processing failed' }, 500);
    }
});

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

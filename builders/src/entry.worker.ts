/**
 * TLD.BUILDERS Cloudflare Worker Entry Point
 * Website generation and deployment orchestration API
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
    ASSETS: R2Bucket;
    TEMPLATES: R2Bucket;
    BUILDS: R2Bucket;
    BUILD_QUEUE: Queue;
    OPENROUTER_API_KEY: string;
    TLD_EXPRESS_WEBHOOK_SECRET: string;
    VERCEL_API_TOKEN: string;
    NETLIFY_API_TOKEN: string;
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
        service: 'TLD.BUILDERS API',
        timestamp: new Date().toISOString()
    });
});

// Project Schemas
const createProjectSchema = z.object({
    domain: z.string().min(1).max(253),
    template: z.string().optional(),
    branding: z.object({
        colors: z.array(z.string()).optional(),
        fonts: z.array(z.string()).optional(),
        logo: z.string().optional(),
    }).optional(),
    expressWebhookData: z.object({
        flipscore: z.number().optional(),
        analysis: z.any().optional(),
    }).optional(),
});

// POST /api/v1/projects - Create new project
app.post('/api/v1/projects',
    validator('json', (value, c) => {
        const parsed = createProjectSchema.safeParse(value);
        if (!parsed.success) {
            return c.json({ error: 'Invalid project data', details: parsed.error.issues }, 400);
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
                INSERT INTO projects (id, domain, status, template, branding, express_data, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
                id,
                data.domain,
                'pending',
                data.template || 'default',
                JSON.stringify(data.branding || {}),
                JSON.stringify(data.expressWebhookData || {}),
                now,
                now
            ).run();

            return c.json({
                success: true,
                data: {
                    id,
                    domain: data.domain,
                    status: 'pending',
                    createdAt: now
                }
            });
        } catch (error) {
            console.error('Create project error:', error);
            return c.json({ success: false, error: 'Failed to create project' }, 500);
        }
    }
);

// GET /api/v1/projects/:id - Get project status
app.get('/api/v1/projects/:id', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;

    try {
        const project = await db.prepare(
            'SELECT * FROM projects WHERE id = ?'
        ).bind(id).first();

        if (!project) {
            return c.json({ success: false, error: 'Project not found' }, 404);
        }

        return c.json({
            success: true,
            data: {
                id: project.id,
                domain: project.domain,
                status: project.status,
                template: project.template,
                branding: JSON.parse(project.branding as string || '{}'),
                createdAt: project.created_at,
                updatedAt: project.updated_at
            }
        });
    } catch (error) {
        console.error('Get project error:', error);
        return c.json({ success: false, error: 'Database error' }, 500);
    }
});

// POST /api/v1/projects/:id/build - Trigger build
app.post('/api/v1/projects/:id/build', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;
    const queue = c.env.BUILD_QUEUE;

    try {
        // Verify project exists
        const project = await db.prepare(
            'SELECT * FROM projects WHERE id = ?'
        ).bind(id).first();

        if (!project) {
            return c.json({ success: false, error: 'Project not found' }, 404);
        }

        // Create build record
        const buildId = crypto.randomUUID();
        await db.prepare(`
            INSERT INTO builds (id, project_id, status, current_phase, created_at)
            VALUES (?, ?, ?, ?, ?)
        `).bind(buildId, id, 'queued', 'initialization', new Date().toISOString()).run();

        // Queue build job
        await queue.send({
            type: 'BUILD',
            buildId,
            projectId: id,
            domain: project.domain,
        });

        // Update project status
        await db.prepare(
            'UPDATE projects SET status = ?, updated_at = ? WHERE id = ?'
        ).bind('building', new Date().toISOString(), id).run();

        return c.json({
            success: true,
            data: {
                buildId,
                status: 'queued',
                message: 'Build queued successfully'
            }
        });
    } catch (error) {
        console.error('Trigger build error:', error);
        return c.json({ success: false, error: 'Failed to trigger build' }, 500);
    }
});

// GET /api/v1/templates - List available templates
app.get('/api/v1/templates', async (c) => {
    // TODO: Load from R2 or database
    const templates = [
        { id: 'landing', name: 'Landing Page', category: 'marketing', complexity: 'simple' },
        { id: 'saas', name: 'SaaS Homepage', category: 'product', complexity: 'medium' },
        { id: 'portfolio', name: 'Portfolio', category: 'personal', complexity: 'simple' },
        { id: 'ecommerce', name: 'E-commerce', category: 'store', complexity: 'complex' },
    ];

    return c.json({ success: true, data: templates });
});

// POST /webhooks/express - Receive from TLD.EXPRESS
app.post('/webhooks/express', async (c) => {
    try {
        const body = await c.req.json();

        // Verify webhook secret
        const secret = c.req.header('X-Webhook-Secret');
        if (secret !== c.env.TLD_EXPRESS_WEBHOOK_SECRET) {
            return c.json({ error: 'Unauthorized' }, 401);
        }

        // Auto-create project from EXPRESS domain approval
        const projectId = crypto.randomUUID();
        await c.env.DB.prepare(`
            INSERT INTO projects (id, domain, status, express_data, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
        `).bind(
            projectId,
            body.domain,
            'pending',
            JSON.stringify(body),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        return c.json({
            success: true,
            projectId,
            message: 'Project created from EXPRESS webhook'
        });
    } catch (error) {
        console.error('Express webhook error:', error);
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

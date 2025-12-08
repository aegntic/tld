/**
 * TLD.EXPRESS Middleware - Auth
 * JWT verification and user authentication
 */

import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';
import type { AppBindings, AppVariables } from '../types/api';

// ============ JWT Auth Middleware ============

export async function authMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const authHeader = c.req.header('Authorization');

    if (!authHeader?.startsWith('Bearer ')) {
        return c.json({ success: false, error: 'Missing authorization header' }, 401);
    }

    const token = authHeader.slice(7);

    try {
        const payload = await verify(token, c.env.JWT_SECRET);

        c.set('user', {
            id: payload.sub as string,
            email: payload.email as string,
            tier: payload.tier as string,
        });

        await next();
    } catch (error) {
        return c.json({ success: false, error: 'Invalid or expired token' }, 401);
    }
}

// ============ Optional Auth ============

export async function optionalAuthMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const authHeader = c.req.header('Authorization');

    if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        try {
            const payload = await verify(token, c.env.JWT_SECRET);
            c.set('user', {
                id: payload.sub as string,
                email: payload.email as string,
                tier: payload.tier as string,
            });
        } catch {
            // Invalid token, just continue without user
        }
    }

    await next();
}

// ============ API Key Auth ============

export async function apiKeyMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const apiKey = c.req.header('X-API-Key');

    if (!apiKey) {
        // Fall through to JWT auth
        return authMiddleware(c, next);
    }

    const db = c.env.DB;

    // Hash the API key and look it up
    const keyHash = await hashApiKey(apiKey);
    const keyRecord = await db.prepare(
        'SELECT * FROM api_keys WHERE key_hash = ? AND revoked_at IS NULL'
    ).bind(keyHash).first();

    if (!keyRecord) {
        return c.json({ success: false, error: 'Invalid API key' }, 401);
    }

    // Check expiration
    if (keyRecord.expires_at && new Date(keyRecord.expires_at as string) < new Date()) {
        return c.json({ success: false, error: 'API key expired' }, 401);
    }

    // Get user
    const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(keyRecord.user_id).first();
    if (!user) {
        return c.json({ success: false, error: 'User not found' }, 401);
    }

    c.set('user', {
        id: user.id as string,
        email: user.email as string,
        tier: user.subscription_tier as string,
    });

    // Update last used
    await db.prepare('UPDATE api_keys SET last_used_at = datetime("now") WHERE id = ?')
        .bind(keyRecord.id).run();

    await next();
}

async function hashApiKey(key: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(key);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

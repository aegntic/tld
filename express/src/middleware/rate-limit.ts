/**
 * TLD.EXPRESS Middleware - Rate Limiting
 * Per-user rate limiting based on subscription tier
 */

import { Context, Next } from 'hono';
import type { AppBindings, AppVariables } from '../types/api';
import { RATE_LIMITS } from '../config';

// Rate limit window in seconds
const WINDOW_SECONDS = 60;

// ============ Rate Limit Middleware ============

export async function rateLimitMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const user = c.get('user');
    const cache = c.env.CACHE;

    // Determine limit based on tier
    const tier = (user?.tier || 'free') as keyof typeof RATE_LIMITS;
    const limit = RATE_LIMITS[tier]?.requestsPerMinute || RATE_LIMITS.free.requestsPerMinute;

    // Rate limit key
    const key = user?.id
        ? `ratelimit:user:${user.id}`
        : `ratelimit:ip:${c.req.header('CF-Connecting-IP') || 'unknown'}`;

    // Get current count
    const current = await cache.get(key);
    const count = current ? parseInt(current, 10) : 0;

    // Check limit
    if (count >= limit) {
        return c.json({
            success: false,
            error: 'Rate limit exceeded',
            retryAfter: WINDOW_SECONDS,
        }, 429);
    }

    // Increment counter
    await cache.put(key, String(count + 1), { expirationTtl: WINDOW_SECONDS });

    // Set rate limit headers
    c.header('X-RateLimit-Limit', String(limit));
    c.header('X-RateLimit-Remaining', String(Math.max(0, limit - count - 1)));
    c.header('X-RateLimit-Reset', String(Math.floor(Date.now() / 1000) + WINDOW_SECONDS));

    await next();
}

// ============ Analysis Limit Middleware ============

export async function analysisLimitMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const user = c.get('user');
    if (!user) {
        return await next();
    }

    const db = c.env.DB;

    // Get user's current usage
    const userRecord = await db.prepare('SELECT * FROM users WHERE id = ?').bind(user.id).first();
    if (!userRecord) {
        return await next();
    }

    const tier = (user.tier || 'free') as keyof typeof RATE_LIMITS;
    const dailyLimit = RATE_LIMITS[tier]?.dailyAnalyses || RATE_LIMITS.free.dailyAnalyses;

    // Unlimited check
    if (dailyLimit === -1) {
        return await next();
    }

    // Check if reset needed
    const resetDate = new Date(userRecord.daily_analyses_reset as string || 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let currentCount = userRecord.daily_analyses as number || 0;

    if (resetDate < today) {
        // Reset counter
        currentCount = 0;
        await db.prepare(
            'UPDATE users SET daily_analyses = 0, daily_analyses_reset = ? WHERE id = ?'
        ).bind(today.toISOString(), user.id).run();
    }

    if (currentCount >= dailyLimit) {
        return c.json({
            success: false,
            error: 'Daily analysis limit reached',
            limit: dailyLimit,
            tier: user.tier,
            upgradeUrl: 'https://tld.express/pricing',
        }, 429);
    }

    // Increment after successful analysis (in route handler)
    await next();
}

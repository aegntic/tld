/**
 * TLD.EXPRESS Middleware - Error Handler
 * Global error handling and structured responses
 */

import { Context, Next } from 'hono';
import type { AppBindings, AppVariables } from '../types/api';
import { ErrorCode, HTTP_STATUS } from '../types/api';

// ============ Custom Error Class ============

export class AppError extends Error {
    code: ErrorCode;
    statusCode: number;
    details?: Record<string, unknown>;

    constructor(code: ErrorCode, message: string, details?: Record<string, unknown>) {
        super(message);
        this.code = code;
        this.statusCode = HTTP_STATUS[code] || 500;
        this.details = details;
    }
}

// ============ Error Handler Middleware ============

export async function errorHandlerMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    try {
        await next();
    } catch (error) {
        console.error('Unhandled error:', error);

        const requestId = c.get('requestId') || 'unknown';

        if (error instanceof AppError) {
            return c.json({
                success: false,
                error: {
                    code: error.code,
                    message: error.message,
                    details: error.details,
                },
                meta: {
                    requestId,
                    timestamp: new Date().toISOString(),
                }
            }, error.statusCode as 400 | 401 | 403 | 404 | 500);
        }

        // Unknown error
        const isDev = c.env.ENVIRONMENT === 'development';

        return c.json({
            success: false,
            error: {
                code: ErrorCode.INTERNAL_ERROR,
                message: 'An unexpected error occurred',
                stack: isDev && error instanceof Error ? error.stack : undefined,
            },
            meta: {
                requestId,
                timestamp: new Date().toISOString(),
            }
        }, 500);
    }
}

// ============ Request ID Middleware ============

export async function requestIdMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const requestId = c.req.header('X-Request-ID') || crypto.randomUUID();
    c.set('requestId', requestId);
    c.header('X-Request-ID', requestId);
    await next();
}

// ============ Response Time Middleware ============

export async function responseTimeMiddleware(
    c: Context<{ Bindings: AppBindings; Variables: AppVariables }>,
    next: Next
) {
    const start = Date.now();
    c.set('startTime', start);
    await next();
    const duration = Date.now() - start;
    c.header('X-Response-Time', `${duration}ms`);
}

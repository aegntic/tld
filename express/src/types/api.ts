/**
 * TLD.EXPRESS API Types
 * Response wrappers, pagination, and error handling types
 */

// ============ API Response Wrapper ============

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: ResponseMeta;
}

export interface ApiError {
    code: ErrorCode;
    message: string;
    details?: Record<string, unknown>;
    stack?: string;                   // Only in development
}

export interface ResponseMeta {
    requestId: string;
    timestamp: string;
    duration: number;                 // ms
    pagination?: PaginationMeta;
}

// ============ Error Codes ============

export enum ErrorCode {
    // Client Errors (4xx)
    BAD_REQUEST = 'BAD_REQUEST',
    UNAUTHORIZED = 'UNAUTHORIZED',
    FORBIDDEN = 'FORBIDDEN',
    NOT_FOUND = 'NOT_FOUND',
    CONFLICT = 'CONFLICT',
    VALIDATION_ERROR = 'VALIDATION_ERROR',
    RATE_LIMITED = 'RATE_LIMITED',
    PAYMENT_REQUIRED = 'PAYMENT_REQUIRED',

    // Server Errors (5xx)
    INTERNAL_ERROR = 'INTERNAL_ERROR',
    SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
    AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
    DATABASE_ERROR = 'DATABASE_ERROR',
    EXTERNAL_API_ERROR = 'EXTERNAL_API_ERROR',
}

export const HTTP_STATUS: Record<ErrorCode, number> = {
    [ErrorCode.BAD_REQUEST]: 400,
    [ErrorCode.UNAUTHORIZED]: 401,
    [ErrorCode.FORBIDDEN]: 403,
    [ErrorCode.NOT_FOUND]: 404,
    [ErrorCode.CONFLICT]: 409,
    [ErrorCode.VALIDATION_ERROR]: 422,
    [ErrorCode.RATE_LIMITED]: 429,
    [ErrorCode.PAYMENT_REQUIRED]: 402,
    [ErrorCode.INTERNAL_ERROR]: 500,
    [ErrorCode.SERVICE_UNAVAILABLE]: 503,
    [ErrorCode.AI_SERVICE_ERROR]: 502,
    [ErrorCode.DATABASE_ERROR]: 500,
    [ErrorCode.EXTERNAL_API_ERROR]: 502,
};

// ============ Pagination ============

export interface PaginationParams {
    page?: number;
    limit?: number;
    cursor?: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
    nextCursor?: string;
    prevCursor?: string;
}

// ============ Filter & Sort ============

export interface FilterParams {
    search?: string;
    minFlipscore?: number;
    maxFlipscore?: number;
    extensions?: string[];
    industries?: string[];
    minValue?: number;
    maxValue?: number;
    grade?: string[];
    dateFrom?: string;
    dateTo?: string;
}

export interface SortParams {
    sortBy?: 'flipscore' | 'createdAt' | 'estimatedValue' | 'name';
    sortOrder?: 'asc' | 'desc';
}

// ============ List Response ============

export interface ListResponse<T> {
    items: T[];
    meta: PaginationMeta;
}

// ============ Cloudflare Bindings ============

import type { D1Database, R2Bucket, KVNamespace } from '@cloudflare/workers-types';

export interface AppBindings {
    DB: D1Database;
    STORAGE: R2Bucket;
    CACHE: KVNamespace;
    OPENROUTER_API_KEY: string;
    JWT_SECRET: string;
    JWT_REFRESH_SECRET: string;
    ENVIRONMENT: 'development' | 'staging' | 'production';
}

export interface AppVariables {
    requestId: string;
    user?: {
        id: string;
        email: string;
        tier: string;
    };
    startTime: number;
}

// ============ Webhook Types ============

export interface WebhookPayload {
    event: string;
    timestamp: string;
    signature: string;
    data: Record<string, unknown>;
}

export interface IntegrationQueueItem {
    id: string;
    target: 'builders' | 'capital';
    event: string;
    payload: Record<string, unknown>;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    attempts: number;
    createdAt: string;
    processedAt?: string;
}

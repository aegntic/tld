/**
 * TLD.EXPRESS User Types
 * User, subscription, preferences, and API key types
 */

// ============ Subscription Tiers ============

export enum SubscriptionTier {
    FREE = 'free',
    STARTER = 'starter',
    PRO = 'pro',
    ENTERPRISE = 'enterprise',
}

export const TIER_LIMITS = {
    [SubscriptionTier.FREE]: {
        dailyAnalyses: 3,
        bulkAnalysesPerRequest: 1,
        savedDomains: 10,
        apiAccess: false,
        exportFormats: ['json'],
        branding: false,
        roi: false,
    },
    [SubscriptionTier.STARTER]: {
        dailyAnalyses: 25,
        bulkAnalysesPerRequest: 10,
        savedDomains: 100,
        apiAccess: false,
        exportFormats: ['json', 'csv'],
        branding: true,
        roi: false,
    },
    [SubscriptionTier.PRO]: {
        dailyAnalyses: 100,
        bulkAnalysesPerRequest: 50,
        savedDomains: 1000,
        apiAccess: true,
        exportFormats: ['json', 'csv', 'pdf'],
        branding: true,
        roi: true,
    },
    [SubscriptionTier.ENTERPRISE]: {
        dailyAnalyses: -1, // Unlimited
        bulkAnalysesPerRequest: 100,
        savedDomains: -1,  // Unlimited
        apiAccess: true,
        exportFormats: ['json', 'csv', 'pdf', 'docx'],
        branding: true,
        roi: true,
    },
} as const;

// ============ User Types ============

export interface User {
    id: string;
    email: string;
    displayName?: string;
    avatarUrl?: string;
    subscription: UserSubscription;
    preferences: UserPreferences;
    usage: UserUsage;
    createdAt: string;
    updatedAt: string;
    lastLoginAt?: string;
}

export interface UserSubscription {
    tier: SubscriptionTier;
    status: 'active' | 'canceled' | 'past_due' | 'trialing';
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
}

export interface UserPreferences {
    theme: 'light' | 'dark' | 'system';
    defaultExtensions: string[];      // Preferred TLDs
    currency: 'USD' | 'EUR' | 'GBP';
    emailNotifications: {
        weeklyReport: boolean;
        priceAlerts: boolean;
        newFeatures: boolean;
    };
    defaultIndustries: string[];
}

export interface UserUsage {
    dailyAnalyses: number;
    dailyAnalysesReset: string;       // ISO date
    totalAnalyses: number;
    savedDomainsCount: number;
}

// ============ API Key Types ============

export interface ApiKey {
    id: string;
    userId: string;
    keyPrefix: string;                // First 8 chars for display
    keyHash: string;                  // Hashed full key
    name: string;
    permissions: ApiKeyPermissions;
    rateLimit: number;                // Requests per hour
    lastUsedAt?: string;
    createdAt: string;
    expiresAt?: string;
}

export interface ApiKeyPermissions {
    analyze: boolean;
    bulk: boolean;
    branding: boolean;
    roi: boolean;
    export: boolean;
}

// ============ Auth Types ============

export interface RefreshToken {
    id: string;
    userId: string;
    tokenHash: string;
    deviceInfo?: DeviceInfo;
    expiresAt: string;
    createdAt: string;
}

export interface DeviceInfo {
    userAgent: string;
    ip: string;
    platform?: string;
    browser?: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface JWTPayload {
    sub: string;                      // User ID
    email: string;
    tier: SubscriptionTier;
    iat: number;
    exp: number;
}

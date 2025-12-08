# TLD.EXPRESS Backend Architecture

## Complete Implementation

I'll design and implement a comprehensive backend system for TLD.EXPRESS, the domain discovery and analysis platform with FlipScore technology.

---

## Project Structure

```
tld-express-backend/
├── src/
│   ├── index.ts                 # Application entry point
│   ├── app.ts                   # Hono app configuration
│   ├── config/
│   │   ├── index.ts             # Configuration management
│   │   ├── database.ts          # D1 database config
│   │   └── openrouter.ts        # AI service config
│   ├── routes/
│   │   ├── index.ts             # Route aggregator
│   │   ├── domains.ts           # Domain analysis routes
│   │   ├── users.ts             # User management routes
│   │   ├── branding.ts          # Brand generation routes
│   │   ├── reports.ts           # Report generation routes
│   │   ├── roi.ts               # ROI calculation routes
│   │   └── trends.ts            # Market trends routes
│   ├── services/
│   │   ├── flipscore/
│   │   │   ├── index.ts         # FlipScore engine
│   │   │   ├── seo.ts           # SEO scoring module
│   │   │   ├── brandability.ts  # Brandability scoring
│   │   │   ├── marketability.ts # Market scoring
│   │   │   ├── technical.ts     # Technical scoring
│   │   │   └── trends.ts        # Trend alignment scoring
│   │   ├── ai/
│   │   │   ├── index.ts         # AI service orchestrator
│   │   │   ├── domain-analysis.ts
│   │   │   ├── brand-generator.ts
│   │   │   └── recommendations.ts
│   │   ├── auth/
│   │   │   ├── index.ts         # Auth service
│   │   │   ├── jwt.ts           # JWT utilities
│   │   │   └── password.ts      # Password hashing
│   │   ├── reports/
│   │   │   ├── index.ts         # Report generator
│   │   │   └── pdf.ts           # PDF generation
│   │   └── integrations/
│   │       ├── whois.ts         # WHOIS lookup
│   │       ├── marketplace.ts   # Domain marketplaces
│   │       └── seo-tools.ts     # SEO data providers
│   ├── middleware/
│   │   ├── auth.ts              # Authentication middleware
│   │   ├── rate-limit.ts        # Rate limiting
│   │   ├── validation.ts        # Request validation
│   │   ├── cors.ts              # CORS configuration
│   │   └── error-handler.ts     # Global error handling
│   ├── schemas/
│   │   ├── domain.ts            # Domain validation schemas
│   │   ├── user.ts              # User validation schemas
│   │   ├── branding.ts          # Branding schemas
│   │   └── common.ts            # Common schemas
│   ├── db/
│   │   ├── migrations/          # Database migrations
│   │   ├── seeds/               # Seed data
│   │   └── queries/             # Prepared queries
│   ├── types/
│   │   ├── index.ts             # Type exports
│   │   ├── domain.ts            # Domain types
│   │   ├── user.ts              # User types
│   │   └── api.ts               # API types
│   └── utils/
│       ├── crypto.ts            # Cryptographic utilities
│       ├── validation.ts        # Validation helpers
│       └── formatting.ts        # Data formatting
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/
│   └── openapi.yaml             # API documentation
├── wrangler.toml                # Cloudflare Workers config
├── package.json
├── tsconfig.json
└── README.md
```

---

## 1. Core Configuration

```typescript
// src/config/index.ts
import { z } from 'zod';

const envSchema = z.object({
  ENVIRONMENT: z.enum(['development', 'staging', 'production']).default('development'),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  OPENROUTER_API_KEY: z.string(),
  ENCRYPTION_KEY: z.string().min(32),
  
  // Rate limiting
  RATE_LIMIT_FREE: z.number().default(100),
  RATE_LIMIT_PREMIUM: z.number().default(1000),
  RATE_LIMIT_WINDOW_MS: z.number().default(60000),
  
  // Feature flags
  ENABLE_AI_ANALYSIS: z.boolean().default(true),
  ENABLE_EXTERNAL_APIS: z.boolean().default(true),
  
  // Integration endpoints
  TLD_BUILDERS_WEBHOOK: z.string().url().optional(),
  TLD_CAPITAL_WEBHOOK: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

export interface AppBindings {
  DB: D1Database;
  STORAGE: R2Bucket;
  CACHE: KVNamespace;
  ENV: Env;
}

export const config = {
  api: {
    version: 'v1',
    basePath: '/api',
  },
  flipscore: {
    maxScore: 1000,
    weights: {
      seo: 250,
      brandability: 250,
      marketability: 200,
      technical: 150,
      trends: 150,
    },
  },
  cache: {
    domainAnalysisTTL: 3600, // 1 hour
    marketTrendsTTL: 86400, // 24 hours
    userProfileTTL: 300, // 5 minutes
  },
  limits: {
    bulkAnalysisMax: 50,
    reportHistoryMax: 100,
    savedDomainsMax: 500,
  },
} as const;
```

---

## 2. Database Schema & Migrations

```sql
-- src/db/migrations/001_initial_schema.sql

-- Users table with comprehensive profile
CREATE TABLE users (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  
  -- Profile information
  first_name TEXT,
  last_name TEXT,
  company TEXT,
  avatar_url TEXT,
  
  -- Account status
  email_verified INTEGER DEFAULT 0,
  email_verified_at TEXT,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'suspended', 'deleted')),
  
  -- Subscription
  subscription_tier TEXT DEFAULT 'free' CHECK(subscription_tier IN ('free', 'starter', 'professional', 'enterprise')),
  subscription_status TEXT DEFAULT 'active' CHECK(subscription_status IN ('active', 'past_due', 'cancelled', 'expired')),
  subscription_expires_at TEXT,
  stripe_customer_id TEXT,
  
  -- Preferences (JSON)
  preferences TEXT DEFAULT '{}',
  
  -- Tracking
  last_login_at TEXT,
  login_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription ON users(subscription_tier, subscription_status);

-- Refresh tokens for JWT rotation
CREATE TABLE refresh_tokens (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  device_info TEXT,
  ip_address TEXT,
  expires_at TEXT NOT NULL,
  revoked INTEGER DEFAULT 0,
  revoked_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_hash ON refresh_tokens(token_hash);

-- API keys for developer access
CREATE TABLE api_keys (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL, -- First 8 chars for identification
  
  -- Permissions and limits
  permissions TEXT DEFAULT '["read"]', -- JSON array
  rate_limit INTEGER DEFAULT 100,
  
  -- Usage tracking
  last_used_at TEXT,
  usage_count INTEGER DEFAULT 0,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'revoked')),
  expires_at TEXT,
  
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_api_keys_user ON api_keys(user_id);
CREATE INDEX idx_api_keys_prefix ON api_keys(key_prefix);

-- Domains table for analyzed domains
CREATE TABLE domains (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  
  -- Domain information
  name TEXT NOT NULL,
  extension TEXT NOT NULL,
  full_domain TEXT UNIQUE NOT NULL, -- name + extension
  
  -- Registration info
  registrar TEXT,
  registered_at TEXT,
  expires_at TEXT,
  is_available INTEGER,
  
  -- Pricing
  estimated_value_min INTEGER,
  estimated_value_max INTEGER,
  last_sale_price INTEGER,
  last_sale_date TEXT,
  
  -- FlipScore
  flipscore INTEGER CHECK(flipscore >= 0 AND flipscore <= 1000),
  flipscore_breakdown TEXT, -- JSON with component scores
  flipscore_calculated_at TEXT,
  
  -- Analysis metadata
  analysis_version TEXT,
  last_analyzed_at TEXT,
  analysis_count INTEGER DEFAULT 0,
  
  -- Categorization
  industries TEXT, -- JSON array
  keywords TEXT, -- JSON array
  use_cases TEXT, -- JSON array
  
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_domains_full ON domains(full_domain);
CREATE INDEX idx_domains_flipscore ON domains(flipscore DESC);
CREATE INDEX idx_domains_extension ON domains(extension);
CREATE VIRTUAL TABLE domains_fts USING fts5(name, full_domain, keywords, content=domains);

-- Detailed analysis results
CREATE TABLE analysis_results (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  
  -- Score components (JSON with detailed breakdown)
  seo_analysis TEXT NOT NULL,
  brandability_analysis TEXT NOT NULL,
  marketability_analysis TEXT NOT NULL,
  technical_analysis TEXT NOT NULL,
  trend_analysis TEXT NOT NULL,
  
  -- AI-generated content
  ai_summary TEXT,
  ai_recommendations TEXT, -- JSON array
  ai_value_proposition TEXT,
  ai_target_industries TEXT, -- JSON array
  ai_comparable_domains TEXT, -- JSON array with sale prices
  
  -- Competitive analysis
  competitor_domains TEXT, -- JSON array
  market_position TEXT, -- 'leader', 'challenger', 'follower', 'niche'
  
  -- Risk assessment
  risk_factors TEXT, -- JSON array
  risk_score INTEGER CHECK(risk_score >= 0 AND risk_score <= 100),
  
  -- Processing info
  processing_time_ms INTEGER,
  data_sources TEXT, -- JSON array of sources used
  
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_analysis_domain ON analysis_results(domain_id);
CREATE INDEX idx_analysis_user ON analysis_results(user_id);

-- Brand assets generated by AI
CREATE TABLE brand_assets (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  
  -- Brand identity
  brand_name TEXT,
  taglines TEXT, -- JSON array of tagline options
  brand_story TEXT,
  voice_tone TEXT, -- JSON with personality traits
  
  -- Visual identity
  color_palette TEXT, -- JSON with primary, secondary, accent colors
  typography TEXT, -- JSON with font recommendations
  logo_concepts TEXT, -- JSON array with descriptions
  
  -- Generated assets (R2 keys)
  logo_svg_key TEXT,
  logo_png_key TEXT,
  favicon_key TEXT,
  social_media_kit_key TEXT,
  brand_guidelines_key TEXT,
  
  -- Generation metadata
  ai_model TEXT,
  generation_params TEXT, -- JSON
  
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_brand_assets_domain ON brand_assets(domain_id);

-- ROI calculations and projections
CREATE TABLE roi_calculations (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  
  -- Investment inputs
  acquisition_cost INTEGER NOT NULL,
  development_cost INTEGER DEFAULT 0,
  marketing_budget INTEGER DEFAULT 0,
  holding_period_months INTEGER DEFAULT 12,
  
  -- Scenarios (JSON with optimistic, realistic, pessimistic)
  sale_scenarios TEXT NOT NULL,
  rental_scenarios TEXT,
  development_scenarios TEXT,
  
  -- Projections
  projected_roi_percent REAL,
  projected_profit INTEGER,
  break_even_months INTEGER,
  
  -- Risk assessment
  risk_level TEXT CHECK(risk_level IN ('low', 'medium', 'high', 'very_high')),
  risk_factors TEXT, -- JSON array
  confidence_score INTEGER CHECK(confidence_score >= 0 AND confidence_score <= 100),
  
  -- Recommendations
  recommended_strategy TEXT,
  action_items TEXT, -- JSON array
  
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_roi_domain ON roi_calculations(domain_id);
CREATE INDEX idx_roi_user ON roi_calculations(user_id);

-- Market trends and intelligence
CREATE TABLE market_trends (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  
  -- Trend identification
  trend_type TEXT NOT NULL CHECK(trend_type IN ('keyword', 'industry', 'extension', 'pricing', 'technology')),
  identifier TEXT NOT NULL, -- keyword, industry name, TLD, etc.
  
  -- Trend data
  current_value REAL,
  previous_value REAL,
  change_percent REAL,
  trend_direction TEXT CHECK(trend_direction IN ('up', 'down', 'stable')),
  
  -- Time series data (JSON array of {date, value} objects)
  historical_data TEXT,
  
  -- Analysis
  momentum_score INTEGER CHECK(momentum_score >= -100 AND momentum_score <= 100),
  volatility_score INTEGER CHECK(volatility_score >= 0 AND volatility_score <= 100),
  
  -- Forecasting
  forecast_30d TEXT, -- JSON with prediction and confidence
  forecast_90d TEXT,
  forecast_365d TEXT,
  
  -- Metadata
  data_source TEXT,
  sample_size INTEGER,
  
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  
  UNIQUE(trend_type, identifier, period_start)
);

CREATE INDEX idx_trends_type ON market_trends(trend_type);
CREATE INDEX idx_trends_identifier ON market_trends(identifier);

-- User saved items (favorites, searches, reports)
CREATE TABLE user_saved (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Item type and reference
  item_type TEXT NOT NULL CHECK(item_type IN ('domain', 'search', 'report', 'comparison')),
  item_id TEXT, -- References other tables based on type
  
  -- For saved searches
  search_query TEXT,
  search_filters TEXT, -- JSON
  
  -- Metadata
  title TEXT,
  notes TEXT,
  tags TEXT, -- JSON array
  
  -- Notifications
  notify_on_change INTEGER DEFAULT 0,
  notify_on_price_drop INTEGER DEFAULT 0,
  
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_saved_user ON user_saved(user_id);
CREATE INDEX idx_saved_type ON user_saved(item_type);

-- Generated reports
CREATE TABLE reports (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  
  -- Report type and scope
  report_type TEXT NOT NULL CHECK(report_type IN ('single_domain', 'comparison', 'portfolio', 'market')),
  title TEXT NOT NULL,
  
  -- Report content
  domain_ids TEXT, -- JSON array
  analysis_ids TEXT, -- JSON array
  
  -- Generated files (R2 keys)
  pdf_key TEXT,
  html_key TEXT,
  json_key TEXT,
  
  -- White-label options
  custom_branding TEXT, -- JSON with logo, colors, company name
  
  -- Access control
  is_public INTEGER DEFAULT 0,
  access_token TEXT UNIQUE,
  password_hash TEXT,
  
  -- Tracking
  view_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  last_accessed_at TEXT,
  expires_at TEXT,
  
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_reports_user ON reports(user_id);
CREATE INDEX idx_reports_token ON reports(access_token);

-- Audit log for compliance
CREATE TABLE audit_log (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  
  -- Action details
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  
  -- Request context
  ip_address TEXT,
  user_agent TEXT,
  request_id TEXT,
  
  -- Changes (JSON with before/after for updates)
  changes TEXT,
  
  -- Result
  status TEXT CHECK(status IN ('success', 'failure', 'error')),
  error_message TEXT,
  
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_action ON audit_log(action);
CREATE INDEX idx_audit_created ON audit_log(created_at);

-- Integration queue for TLD.BUILDERS and TLD.CAPITAL
CREATE TABLE integration_queue (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  
  -- Target system
  target TEXT NOT NULL CHECK(target IN ('tld_builders', 'tld_capital')),
  
  -- Payload
  domain_id TEXT REFERENCES domains(id) ON DELETE CASCADE,
  payload TEXT NOT NULL, -- JSON
  
  -- Processing status
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'completed', 'failed', 'retrying')),
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  
  -- Response tracking
  last_attempt_at TEXT,
  last_response TEXT, -- JSON
  error_message TEXT,
  
  -- Scheduling
  scheduled_for TEXT DEFAULT (datetime('now')),
  completed_at TEXT,
  
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_queue_status ON integration_queue(status, scheduled_for);
CREATE INDEX idx_queue_target ON integration_queue(target);
```

---

## 3. Type Definitions

```typescript
// src/types/domain.ts
export interface Domain {
  id: string;
  name: string;
  extension: string;
  fullDomain: string;
  registrar?: string;
  registeredAt?: string;
  expiresAt?: string;
  isAvailable?: boolean;
  estimatedValueMin?: number;
  estimatedValueMax?: number;
  lastSalePrice?: number;
  lastSaleDate?: string;
  flipscore?: number;
  flipscoreBreakdown?: FlipScoreBreakdown;
  flipscoreCalculatedAt?: string;
  industries?: string[];
  keywords?: string[];
  useCases?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FlipScoreBreakdown {
  seo: SEOScore;
  brandability: BrandabilityScore;
  marketability: MarketabilityScore;
  technical: TechnicalScore;
  trends: TrendScore;
  total: number;
}

export interface SEOScore {
  score: number;
  maxScore: number;
  factors: {
    keywordValue: number;
    searchVolume: number;
    competition: number;
    commercialIntent: number;
    exactMatchPotential: number;
  };
  keywords: KeywordData[];
  recommendations: string[];
}

export interface KeywordData {
  keyword: string;
  searchVolume: number;
  cpc: number;
  competition: 'low' | 'medium' | 'high';
  trend: 'rising' | 'stable' | 'declining';
}

export interface BrandabilityScore {
  score: number;
  maxScore: number;
  factors: {
    memorability: number;
    pronounceability: number;
    length: number;
    uniqueness: number;
    spelling: number;
    emotionalAppeal: number;
  };
  phonetics: {
    syllables: number;
    pronunciation: string;
    rhymePattern?: string;
  };
  recommendations: string[];
}

export interface MarketabilityScore {
  score: number;
  maxScore: number;
  factors: {
    commercialIntent: number;
    industryDemand: number;
    targetAudience: number;
    competitiveLandscape: number;
    monetizationPotential: number;
  };
  targetIndustries: IndustryMatch[];
  comparableSales: ComparableSale[];
  recommendations: string[];
}

export interface IndustryMatch {
  industry: string;
  relevanceScore: number;
  marketSize: string;
  growthRate: number;
}

export interface ComparableSale {
  domain: string;
  salePrice: number;
  saleDate: string;
  similarityScore: number;
  source: string;
}

export interface TechnicalScore {
  score: number;
  maxScore: number;
  factors: {
    extensionAuthority: number;
    domainAge: number;
    backlinks: number;
    socialSignals: number;
    dnsHealth: number;
  };
  whoisData?: WhoisData;
  backlinkProfile?: BacklinkProfile;
  recommendations: string[];
}

export interface WhoisData {
  registrar: string;
  createdDate: string;
  expiryDate: string;
  updatedDate: string;
  nameservers: string[];
  status: string[];
  dnssec: boolean;
}

export interface BacklinkProfile {
  totalBacklinks: number;
  referringDomains: number;
  domainAuthority: number;
  topReferrers: { domain: string; authority: number }[];
}

export interface TrendScore {
  score: number;
  maxScore: number;
  factors: {
    currentRelevance: number;
    growthPotential: number;
    industryMomentum: number;
    technologyAlignment: number;
    culturalResonance: number;
  };
  relatedTrends: TrendData[];
  recommendations: string[];
}

export interface TrendData {
  name: string;
  type: 'keyword' | 'industry' | 'technology';
  momentum: number;
  forecast: 'growing' | 'stable' | 'declining';
}

export interface AnalysisResult {
  id: string;
  domainId: string;
  userId?: string;
  seoAnalysis: SEOScore;
  brandabilityAnalysis: BrandabilityScore;
  marketabilityAnalysis: MarketabilityScore;
  technicalAnalysis: TechnicalScore;
  trendAnalysis: TrendScore;
  aiSummary?: string;
  aiRecommendations?: string[];
  aiValueProposition?: string;
  aiTargetIndustries?: string[];
  aiComparableDomains?: ComparableSale[];
  competitorDomains?: string[];
  marketPosition?: 'leader' | 'challenger' | 'follower' | 'niche';
  riskFactors?: string[];
  riskScore?: number;
  processingTimeMs: number;
  dataSources: string[];
  createdAt: string;
}

export interface DomainAnalysisRequest {
  domain: string;
  includeAI?: boolean;
  includeComparables?: boolean;
  includeBranding?: boolean;
  industries?: string[];
}

export interface BulkAnalysisRequest {
  domains: string[];
  priority?: 'normal' | 'high';
  webhook?: string;
}

export interface DomainSearchRequest {
  query?: string;
  extensions?: string[];
  minFlipscore?: number;
  maxFlipscore?: number;
  industries?: string[];
  minPrice?: number;
  maxPrice?: number;
  isAvailable?: boolean;
  sortBy?: 'flipscore' | 'price' | 'date' | 'relevance';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
```

```typescript
// src/types/user.ts
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  avatarUrl?: string;
  emailVerified: boolean;
  emailVerifiedAt?: string;
  status: 'active' | 'suspended' | 'deleted';
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: 'active' | 'past_due' | 'cancelled' | 'expired';
  subscriptionExpiresAt?: string;
  stripeCustomerId?: string;
  preferences: UserPreferences;
  lastLoginAt?: string;
  loginCount: number;
  createdAt: string;
  updatedAt: string;
}

export type SubscriptionTier = 'free' | 'starter' | 'professional' | 'enterprise';

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  emailNotifications?: boolean;
  weeklyDigest?: boolean;
  defaultIndustries?: string[];
  defaultExtensions?: string[];
  timezone?: string;
  language?: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  company?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  deviceInfo?: string;
}

export interface AuthResponse {
  user: Omit<User, 'preferences'>;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenPayload {
  userId: string;
  email: string;
  tier: SubscriptionTier;
  iat: number;
  exp: number;
}

export interface ApiKey {
  id: string;
  userId: string;
  name: string;
  keyPrefix: string;
  permissions: string[];
  rateLimit: number;
  lastUsedAt?: string;
  usageCount: number;
  status: 'active' | 'revoked';
  expiresAt?: string;
  createdAt: string;
}
```

```typescript
// src/types/api.ts
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ResponseMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  stack?: string;
}

export interface ResponseMeta {
  requestId: string;
  timestamp: string;
  processingTimeMs: number;
  pagination?: PaginationMeta;
  rateLimit?: RateLimitMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface RateLimitMeta {
  limit: number;
  remaining: number;
  reset: number;
}

export interface WebhookPayload {
  event: string;
  timestamp: string;
  data: Record<string, unknown>;
  signature: string;
}
```

---

## 4. Main Application Entry

```typescript
// src/app.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { timing } from 'hono/timing';
import { requestId } from 'hono/request-id';

import { AppBindings } from './config';
import { errorHandler } from './middleware/error-handler';
import { rateLimiter } from './middleware/rate-limit';

import domainRoutes from './routes/domains';
import userRoutes from './routes/users';
import brandingRoutes from './routes/branding';
import reportRoutes from './routes/reports';
import roiRoutes from './routes/roi';
import trendRoutes from './routes/trends';

const app = new Hono<{ Bindings: AppBindings }>();

// Global middleware
app.use('*', requestId());
app.use('*', timing());
app.use('*', logger());
app.use('*', secureHeaders());

app.use('*', cors({
  origin: (origin) => {
    const allowedOrigins = [
      'https://tld.express',
      'https://www.tld.express',
      'https://app.tld.express',
    ];
    if (process.env.NODE_ENV === 'development') {
      allowedOrigins.push('http://localhost:3000', 'http://localhost:5173');
    }
    return allowedOrigins.includes(origin) ? origin : null;
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-ID'],
  exposeHeaders: ['X-Request-ID', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
  credentials: true,
  maxAge: 86400,
}));

// Rate limiting
app.use('/api/*', rateLimiter);

// Health check
app.get('/health', (c) => c.json({ 
  status: 'healthy', 
  timestamp: new Date().toISOString(),
  version: '1.0.0',
}));

// API routes
app.route('/api/domains', domainRoutes);
app.route('/api/users', userRoutes);
app.route('/api/branding', brandingRoutes);
app.route('/api/reports', reportRoutes);
app.route('/api/roi', roiRoutes);
app.route('/api/trends', trendRoutes);

// Global error handler
app.onError(errorHandler);

// 404 handler
app.notFound((c) => c.json({
  success: false,
  error: {
    code: 'NOT_FOUND',
    message: `Route ${c.req.method} ${c.req.path} not found`,
  },
}, 404));

export default app;
```

```typescript
// src/index.ts
import app from './app';

export default {
  async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
    return app.fetch(request, env, ctx);
  },
};
```

---

## 5. Middleware

```typescript
// src/middleware/auth.ts
import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';
import { AppBindings } from '../config';
import { TokenPayload, SubscriptionTier } from '../types/user';

declare module 'hono' {
  interface ContextVariableMap {
    user: TokenPayload;
    requestId: string;
  }
}

export const authenticate = async (c: Context<{ Bindings: AppBindings }>, next: Next) => {
  const authHeader = c.req.header('Authorization');
  const apiKey = c.req.header('X-API-Key');

  if (apiKey) {
    return authenticateWithApiKey(c, apiKey, next);
  }

  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing or invalid authorization header',
      },
    }, 401);
  }

  const token = authHeader.slice(7);

  try {
    const payload = await verify(token, c.env.JWT_SECRET) as TokenPayload;
    
    // Check token expiration
    if (payload.exp * 1000 < Date.now()) {
      return c.json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Access token has expired',
        },
      }, 401);
    }

    c.set('user', payload);
    await next();
  } catch (error) {
    return c.json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or malformed token',
      },
    }, 401);
  }
};

async function authenticateWithApiKey(
  c: Context<{ Bindings: AppBindings }>,
  apiKey: string,
  next: Next
) {
  const keyPrefix = apiKey.slice(0, 8);
  
  const result = await c.env.DB.prepare(`
    SELECT ak.*, u.email, u.subscription_tier
    FROM api_keys ak
    JOIN users u ON ak.user_id = u.id
    WHERE ak.key_prefix = ?
    AND ak.status = 'active'
    AND (ak.expires_at IS NULL OR ak.expires_at > datetime('now'))
  `).bind(keyPrefix).first<{
    id: string;
    user_id: string;
    key_hash: string;
    permissions: string;
    rate_limit: number;
    email: string;
    subscription_tier: string;
  }>();

  if (!result) {
    return c.json({
      success: false,
      error: {
        code: 'INVALID_API_KEY',
        message: 'Invalid or expired API key',
      },
    }, 401);
  }

  // Verify full key hash
  const keyHash = await hashApiKey(apiKey);
  if (keyHash !== result.key_hash) {
    return c.json({
      success: false,
      error: {
        code: 'INVALID_API_KEY',
        message: 'Invalid API key',
      },
    }, 401);
  }

  // Update usage stats
  await c.env.DB.prepare(`
    UPDATE api_keys 
    SET last_used_at = datetime('now'), usage_count = usage_count + 1
    WHERE id = ?
  `).bind(result.id).run();

  c.set('user', {
    userId: result.user_id,
    email: result.email,
    tier: result.subscription_tier as SubscriptionTier,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  });

  await next();
}

async function hashApiKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export const requireTier = (...allowedTiers: SubscriptionTier[]) => {
  return async (c: Context<{ Bindings: AppBindings }>, next: Next) => {
    const user = c.get('user');
    
    if (!allowedTiers.includes(user.tier)) {
      return c.json({
        success: false,
        error: {
          code: 'INSUFFICIENT_TIER',
          message: `This feature requires one of: ${allowedTiers.join(', ')}`,
          details: { currentTier: user.tier, requiredTiers: allowedTiers },
        },
      }, 403);
    }

    await next();
  };
};

export const optionalAuth = async (c: Context<{ Bindings: AppBindings }>, next: Next) => {
  const authHeader = c.req.header('Authorization');
  
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const token = authHeader.slice(7);
      const payload = await verify(token, c.env.JWT_SECRET) as TokenPayload;
      if (payload.exp * 1000 >= Date.now()) {
        c.set('user', payload);
      }
    } catch {
      // Ignore invalid tokens for optional auth
    }
  }

  await next();
};
```

```typescript
// src/middleware/rate-limit.ts
import { Context, Next } from 'hono';
import { AppBindings } from '../config';

interface RateLimitInfo {
  count: number;
  resetAt: number;
}

export const rateLimiter = async (c: Context<{ Bindings: AppBindings }>, next: Next) => {
  const user = c.get('user');
  const ip = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'unknown';
  
  // Determine rate limit based on user tier
  let limit = 100; // Default free tier
  let identifier = `ip:${ip}`;
  
  if (user) {
    identifier = `user:${user.userId}`;
    switch (user.tier) {
      case 'enterprise':
        limit = 10000;
        break;
      case 'professional':
        limit = 2000;
        break;
      case 'starter':
        limit = 500;
        break;
      default:
        limit = 100;
    }
  }

  const windowMs = 60000; // 1 minute window
  const key = `ratelimit:${identifier}`;
  
  // Get current rate limit info from KV
  const cached = await c.env.CACHE.get(key, 'json') as RateLimitInfo | null;
  const now = Date.now();
  
  let info: RateLimitInfo;
  if (cached && cached.resetAt > now) {
    info = { count: cached.count + 1, resetAt: cached.resetAt };
  } else {
    info = { count: 1, resetAt: now + windowMs };
  }

  // Store updated count
  await c.env.CACHE.put(key, JSON.stringify(info), {
    expirationTtl: Math.ceil(windowMs / 1000),
  });

  // Set rate limit headers
  c.header('X-RateLimit-Limit', limit.toString());
  c.header('X-RateLimit-Remaining', Math.max(0, limit - info.count).toString());
  c.header('X-RateLimit-Reset', Math.ceil(info.resetAt / 1000).toString());

  if (info.count > limit) {
    return c.json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
        details: {
          limit,
          remaining: 0,
          resetAt: new Date(info.resetAt).toISOString(),
        },
      },
      meta: {
        requestId: c.get('requestId'),
        timestamp: new Date().toISOString(),
        rateLimit: {
          limit,
          remaining: 0,
          reset: Math.ceil(info.resetAt / 1000),
        },
      },
    }, 429);
  }

  await next();
};
```

```typescript
// src/middleware/validation.ts
import { Context, Next } from 'hono';
import { z, ZodSchema, ZodError } from 'zod';

export const validate = <T extends ZodSchema>(schema: T, target: 'body' | 'query' | 'param' = 'body') => {
  return async (c: Context, next: Next) => {
    try {
      let data: unknown;
      
      switch (target) {
        case 'body':
          data = await c.req.json();
          break;
        case 'query':
          data = Object.fromEntries(new URL(c.req.url).searchParams);
          break;
        case 'param':
          data = c.req.param();
          break;
      }

      const validated = schema.parse(data);
      c.set('validated', validated);
      await next();
    } catch (error) {
      if (error instanceof ZodError) {
        return c.json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Request validation failed',
            details: {
              errors: error.errors.map(e => ({
                path: e.path.join('.'),
                message: e.message,
                code: e.code,
              })),
            },
          },
        }, 400);
      }
      throw error;
    }
  };
};
```

```typescript
// src/middleware/error-handler.ts
import { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { AppBindings } from '../config';

export const errorHandler = async (err: Error, c: Context<{ Bindings: AppBindings }>) => {
  console.error('Error:', err);

  const requestId = c.get('requestId') || 'unknown';
  const timestamp = new Date().toISOString();

  // Log to audit
  try {
    await c.env.DB.prepare(`
      INSERT INTO audit_log (action, resource_type, resource_id, status, error_message, request_id)
      VALUES ('error', 'api', ?, 'error', ?, ?)
    `).bind(c.req.path, err.message, requestId).run();
  } catch (logError) {
    console.error('Failed to log error:', logError);
  }

  if (err instanceof HTTPException) {
    return c.json({
      success: false,
      error: {
        code: 'HTTP_ERROR',
        message: err.message,
      },
      meta: { requestId, timestamp },
    }, err.status);
  }

  // Don't expose internal errors in production
  const isProduction = c.env.ENVIRONMENT === 'production';
  
  return c.json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: isProduction ? 'An internal error occurred' : err.message,
      stack: isProduction ? undefined : err.stack,
    },
    meta: { requestId, timestamp },
  }, 500);
};
```

---

## 6. FlipScore Engine

```typescript
// src/services/flipscore/index.ts
import { config } from '../../config';
import { 
  FlipScoreBreakdown, 
  Domain, 
  DomainAnalysisRequest,
  AnalysisResult 
} from '../../types/domain';
import { calculateSEOScore, SEOAnalyzer } from './seo';
import { calculateBrandabilityScore, BrandabilityAnalyzer } from './brandability';
import { calculateMarketabilityScore, MarketabilityAnalyzer } from './marketability';
import { calculateTechnicalScore, TechnicalAnalyzer } from './technical';
import { calculateTrendScore, TrendAnalyzer } from './trends';

export interface FlipScoreContext {
  db: D1Database;
  cache: KVNamespace;
  openrouterKey: string;
}

export class FlipScoreEngine {
  private seoAnalyzer: SEOAnalyzer;
  private brandabilityAnalyzer: BrandabilityAnalyzer;
  private marketabilityAnalyzer: MarketabilityAnalyzer;
  private technicalAnalyzer: TechnicalAnalyzer;
  private trendAnalyzer: TrendAnalyzer;

  constructor(private ctx: FlipScoreContext) {
    this.seoAnalyzer = new SEOAnalyzer(ctx);
    this.brandabilityAnalyzer = new BrandabilityAnalyzer(ctx);
    this.marketabilityAnalyzer = new MarketabilityAnalyzer(ctx);
    this.technicalAnalyzer = new TechnicalAnalyzer(ctx);
    this.trendAnalyzer = new TrendAnalyzer(ctx);
  }

  async analyzeDomain(request: DomainAnalysisRequest): Promise<{
    domain: Domain;
    analysis: AnalysisResult;
    flipscore: FlipScoreBreakdown;
  }> {
    const startTime = Date.now();
    const domainParts = this.parseDomain(request.domain);
    
    // Check cache first
    const cacheKey = `analysis:${request.domain}`;
    const cached = await this.ctx.cache.get(cacheKey, 'json');
    if (cached && !request.includeAI) {
      return cached as any;
    }

    // Run all analyses in parallel
    const [seo, brandability, marketability, technical, trends] = await Promise.all([
      this.seoAnalyzer.analyze(domainParts),
      this.brandabilityAnalyzer.analyze(domainParts),
      this.marketabilityAnalyzer.analyze(domainParts, request.industries),
      this.technicalAnalyzer.analyze(request.domain),
      this.trendAnalyzer.analyze(domainParts, request.industries),
    ]);

    // Calculate total FlipScore
    const totalScore = seo.score + brandability.score + marketability.score + 
                       technical.score + trends.score;

    const flipscore: FlipScoreBreakdown = {
      seo,
      brandability,
      marketability,
      technical,
      trends,
      total: Math.min(totalScore, config.flipscore.maxScore),
    };

    // Estimate value based on FlipScore
    const valueEstimate = this.estimateValue(flipscore);

    const domain: Domain = {
      id: crypto.randomUUID(),
      name: domainParts.name,
      extension: domainParts.extension,
      fullDomain: request.domain.toLowerCase(),
      flipscore: flipscore.total,
      flipscoreBreakdown: flipscore,
      flipscoreCalculatedAt: new Date().toISOString(),
      estimatedValueMin: valueEstimate.min,
      estimatedValueMax: valueEstimate.max,
      industries: marketability.targetIndustries.map(i => i.industry),
      keywords: seo.keywords.map(k => k.keyword),
      useCases: this.generateUseCases(flipscore),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const analysis: AnalysisResult = {
      id: crypto.randomUUID(),
      domainId: domain.id,
      seoAnalysis: seo,
      brandabilityAnalysis: brandability,
      marketabilityAnalysis: marketability,
      technicalAnalysis: technical,
      trendAnalysis: trends,
      riskFactors: this.identifyRisks(flipscore),
      riskScore: this.calculateRiskScore(flipscore),
      processingTimeMs: Date.now() - startTime,
      dataSources: ['keyword-api', 'whois', 'marketplace-data', 'trend-analysis'],
      createdAt: new Date().toISOString(),
    };

    const result = { domain, analysis, flipscore };

    // Cache result
    await this.ctx.cache.put(cacheKey, JSON.stringify(result), {
      expirationTtl: config.cache.domainAnalysisTTL,
    });

    return result;
  }

  private parseDomain(domain: string): { name: string; extension: string; parts: string[] } {
    const normalized = domain.toLowerCase().trim();
    const lastDot = normalized.lastIndexOf('.');
    
    if (lastDot === -1) {
      return { name: normalized, extension: '', parts: [normalized] };
    }

    const name = normalized.slice(0, lastDot);
    const extension = normalized.slice(lastDot + 1);
    const parts = name.split(/[-_]/);

    return { name, extension, parts };
  }

  private estimateValue(flipscore: FlipScoreBreakdown): { min: number; max: number } {
    const score = flipscore.total;
    
    // Value estimation based on FlipScore ranges
    if (score >= 900) return { min: 50000, max: 500000 };
    if (score >= 800) return { min: 20000, max: 100000 };
    if (score >= 700) return { min: 5000, max: 30000 };
    if (score >= 600) return { min: 2000, max: 10000 };
    if (score >= 500) return { min: 500, max: 3000 };
    if (score >= 400) return { min: 200, max: 1000 };
    if (score >= 300) return { min: 50, max: 300 };
    return { min: 10, max: 100 };
  }

  private generateUseCases(flipscore: FlipScoreBreakdown): string[] {
    const useCases: string[] = [];
    
    if (flipscore.brandability.score > 200) {
      useCases.push('Brand Development', 'Startup Naming');
    }
    if (flipscore.marketability.score > 150) {
      useCases.push('E-commerce', 'Lead Generation');
    }
    if (flipscore.seo.score > 200) {
      useCases.push('SEO Campaign', 'Content Marketing');
    }
    if (flipscore.technical.score > 100) {
      useCases.push('Domain Investment', 'Portfolio Addition');
    }
    
    return useCases;
  }

  private identifyRisks(flipscore: FlipScoreBreakdown): string[] {
    const risks: string[] = [];
    
    if (flipscore.seo.score < 100) {
      risks.push('Low search visibility potential');
    }
    if (flipscore.brandability.score < 100) {
      risks.push('Difficult to brand or remember');
    }
    if (flipscore.marketability.score < 80) {
      risks.push('Limited commercial appeal');
    }
    if (flipscore.trends.score < 60) {
      risks.push('Declining market relevance');
    }
    
    return risks;
  }

  private calculateRiskScore(flipscore: FlipScoreBreakdown): number {
    // Inverse relationship with total score
    const baseRisk = 100 - (flipscore.total / 10);
    
    // Additional risk factors
    let riskModifier = 0;
    if (flipscore.trends.factors.growthPotential < 50) riskModifier += 10;
    if (flipscore.marketability.comparableSales.length < 3) riskModifier += 5;
    
    return Math.min(100, Math.max(0, baseRisk + riskModifier));
  }
}
```

```typescript
// src/services/flipscore/seo.ts
import { config } from '../../config';
import { SEOScore, KeywordData } from '../../types/domain';
import { FlipScoreContext } from './index';

export class SEOAnalyzer {
  private readonly maxScore = config.flipscore.weights.seo;

  constructor(private ctx: FlipScoreContext) {}

  async analyze(domain: { name: string; extension: string; parts: string[] }): Promise<SEOScore> {
    const keywords = await this.extractKeywords(domain);
    const factors = await this.calculateFactors(domain, keywords);
    
    const score = this.calculateScore(factors);
    const recommendations = this.generateRecommendations(factors, keywords);

    return {
      score,
      maxScore: this.maxScore,
      factors,
      keywords,
      recommendations,
    };
  }

  private async extractKeywords(domain: { name: string; parts: string[] }): Promise<KeywordData[]> {
    const keywords: KeywordData[] = [];
    
    // Analyze domain name and parts
    const potentialKeywords = [domain.name, ...domain.parts].filter(k => k.length > 2);
    
    for (const keyword of potentialKeywords) {
      // In production, this would call a keyword API
      const keywordData = await this.lookupKeyword(keyword);
      if (keywordData) {
        keywords.push(keywordData);
      }
    }

    return keywords;
  }

  private async lookupKeyword(keyword: string): Promise<KeywordData | null> {
    // Check cache first
    const cacheKey = `keyword:${keyword}`;
    const cached = await this.ctx.cache.get(cacheKey, 'json') as KeywordData | null;
    if (cached) return cached;

    // Simulate keyword data (in production, call actual API)
    const keywordData: KeywordData = {
      keyword,
      searchVolume: this.estimateSearchVolume(keyword),
      cpc: this.estimateCPC(keyword),
      competition: this.estimateCompetition(keyword),
      trend: this.estimateTrend(keyword),
    };

    // Cache for 24 hours
    await this.ctx.cache.put(cacheKey, JSON.stringify(keywordData), {
      expirationTtl: 86400,
    });

    return keywordData;
  }

  private estimateSearchVolume(keyword: string): number {
    // Heuristic based on keyword characteristics
    const length = keyword.length;
    const hasNumbers = /\d/.test(keyword);
    
    let baseVolume = 10000;
    if (length < 5) baseVolume *= 2;
    if (length > 10) baseVolume /= 2;
    if (hasNumbers) baseVolume /= 3;
    
    return Math.floor(baseVolume * (0.5 + Math.random()));
  }

  private estimateCPC(keyword: string): number {
    // Commercial keywords tend to have higher CPC
    const commercialIndicators = ['buy', 'shop', 'best', 'cheap', 'deal', 'sale'];
    const hasCommercialIntent = commercialIndicators.some(i => keyword.includes(i));
    
    const baseCPC = hasCommercialIntent ? 5.0 : 1.5;
    return Math.round((baseCPC + Math.random() * 3) * 100) / 100;
  }

  private estimateCompetition(keyword: string): 'low' | 'medium' | 'high' {
    const length = keyword.length;
    if (length < 5) return 'high';
    if (length > 12) return 'low';
    return 'medium';
  }

  private estimateTrend(keyword: string): 'rising' | 'stable' | 'declining' {
    // Would use actual trend data in production
    const trends = ['rising', 'stable', 'stable', 'declining'] as const;
    return trends[Math.floor(Math.random() * trends.length)];
  }

  private async calculateFactors(
    domain: { name: string; extension: string },
    keywords: KeywordData[]
  ): Promise<SEOScore['factors']> {
    const avgSearchVolume = keywords.reduce((sum, k) => sum + k.searchVolume, 0) / Math.max(1, keywords.length);
    const avgCPC = keywords.reduce((sum, k) => sum + k.cpc, 0) / Math.max(1, keywords.length);
    
    return {
      keywordValue: Math.min(100, avgCPC * 15),
      searchVolume: Math.min(100, avgSearchVolume / 500),
      competition: this.competitionScore(keywords),
      commercialIntent: avgCPC > 3 ? 100 : avgCPC * 30,
      exactMatchPotential: domain.name.length <= 8 ? 100 : Math.max(0, 100 - (domain.name.length - 8) * 10),
    };
  }

  private competitionScore(keywords: KeywordData[]): number {
    const competitionMap = { low: 100, medium: 60, high: 30 };
    const avgScore = keywords.reduce((sum, k) => sum + competitionMap[k.competition], 0) / Math.max(1, keywords.length);
    return avgScore;
  }

  private calculateScore(factors: SEOScore['factors']): number {
    const weights = {
      keywordValue: 0.25,
      searchVolume: 0.25,
      competition: 0.20,
      commercialIntent: 0.15,
      exactMatchPotential: 0.15,
    };

    const weightedSum = Object.entries(factors).reduce((sum, [key, value]) => {
      return sum + value * weights[key as keyof typeof weights];
    }, 0);

    return Math.round((weightedSum / 100) * this.maxScore);
  }

  private generateRecommendations(factors: SEOScore['factors'], keywords: KeywordData[]): string[] {
    const recommendations: string[] = [];

    if (factors.keywordValue < 50) {
      recommendations.push('Consider pairing with high-value keywords in content strategy');
    }
    if (factors.searchVolume < 40) {
      recommendations.push('Focus on long-tail keyword variations to capture niche traffic');
    }
    if (factors.competition > 70) {
      recommendations.push('High competition - differentiate with unique value proposition');
    }
    if (factors.exactMatchPotential < 60) {
      recommendations.push('Domain length may impact type-in traffic; focus on brand building');
    }

    const risingKeywords = keywords.filter(k => k.trend === 'rising');
    if (risingKeywords.length > 0) {
      recommendations.push(`Leverage rising trends: ${risingKeywords.map(k => k.keyword).join(', ')}`);
    }

    return recommendations;
  }
}

export const calculateSEOScore = async (
  ctx: FlipScoreContext,
  domain: { name: string; extension: string; parts: string[] }
): Promise<SEOScore> => {
  const analyzer = new SEOAnalyzer(ctx);
  return analyzer.analyze(domain);
};
```

```typescript
// src/services/flipscore/brandability.ts
import { config } from '../../config';
import { BrandabilityScore } from '../../types/domain';
import { FlipScoreContext } from './index';

export class BrandabilityAnalyzer {
  private readonly maxScore = config.flipscore.weights.brandability;
  
  // Common phonetic patterns for memorable names
  private readonly memorablePatterns = [
    /^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/i, // CVC
    /^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz][aeiou]$/i, // CVCV
  ];

  constructor(private ctx: FlipScoreContext) {}

  async analyze(domain: { name: string; extension: string; parts: string[] }): Promise<BrandabilityScore> {
    const { name } = domain;
    const factors = this.calculateFactors(name);
    const phonetics = this.analyzePhonetics(name);
    const score = this.calculateScore(factors);
    const recommendations = this.generateRecommendations(name, factors);

    return {
      score,
      maxScore: this.maxScore,
      factors,
      phonetics,
      recommendations,
    };
  }

  private calculateFactors(name: string): BrandabilityScore['factors'] {
    return {
      memorability: this.scoreMemorability(name),
      pronounceability: this.scorePronounceability(name),
      length: this.scoreLength(name),
      uniqueness: this.scoreUniqueness(name),
      spelling: this.scoreSpelling(name),
      emotionalAppeal: this.scoreEmotionalAppeal(name),
    };
  }

  private scoreMemorability(name: string): number {
    let score = 50;

    // Short names are more memorable
    if (name.length <= 6) score += 25;
    else if (name.length <= 10) score += 10;
    else score -= 15;

    // Patterns that are memorable
    if (this.memorablePatterns.some(p => p.test(name))) score += 15;

    // Repetition aids memory
    if (/(.)\1/.test(name)) score += 5;

    // Alliteration
    if (/^(.)[^a-z]*\1/i.test(name)) score += 10;

    return Math.min(100, Math.max(0, score));
  }

  private scorePronounceability(name: string): number {
    let score = 70;

    // Consecutive consonants are hard to pronounce
    const consonantClusters = name.match(/[bcdfghjklmnpqrstvwxyz]{3,}/gi) || [];
    score -= consonantClusters.length * 15;

    // Numbers and special chars reduce pronounceability
    if (/\d/.test(name)) score -= 20;
    if (/[^a-z0-9]/i.test(name)) score -= 25;

    // Common syllable patterns are easy
    const syllables = this.countSyllables(name);
    if (syllables <= 3) score += 15;
    else if (syllables > 5) score -= 20;

    return Math.min(100, Math.max(0, score));
  }

  private scoreLength(name: string): number {
    const length = name.length;
    
    // Optimal length is 5-8 characters
    if (length >= 5 && length <= 8) return 100;
    if (length >= 4 && length <= 10) return 80;
    if (length >= 3 && length <= 12) return 60;
    if (length <= 2) return 70; // Very short can be premium
    return Math.max(0, 100 - (length - 12) * 5);
  }

  private scoreUniqueness(name: string): number {
    let score = 60;

    // Unique character combinations
    const uniqueChars = new Set(name.toLowerCase()).size;
    const uniqueRatio = uniqueChars / name.length;
    score += uniqueRatio * 20;

    // Avoid common words
    const commonWords = ['the', 'and', 'for', 'you', 'are', 'was', 'not', 'but'];
    if (commonWords.includes(name.toLowerCase())) score -= 30;

    // Made-up words can be more unique
    if (!/^[aeiou]/i.test(name) && !/[aeiou]$/i.test(name)) score += 10;

    return Math.min(100, Math.max(0, score));
  }

  private scoreSpelling(name: string): number {
    let score = 80;

    // Phonetic spelling matches actual spelling
    const hasWeirdSpelling = /(?:ph|ough|ight|tion|sion)/i.test(name);
    if (hasWeirdSpelling) score -= 15;

    // Double letters can cause confusion
    const doubleLetters = (name.match(/(.)\1/g) || []).length;
    score -= doubleLetters * 5;

    // Unusual letter combinations
    const unusualCombos = /(?:xz|qx|zx|qw|zq)/i.test(name);
    if (unusualCombos) score -= 20;

    // All lowercase letters = easy to type
    if (/^[a-z]+$/.test(name)) score += 10;

    return Math.min(100, Math.max(0, score));
  }

  private scoreEmotionalAppeal(name: string): number {
    let score = 50;

    // Positive word associations
    const positivePatterns = [
      /joy|happy|bright|sun|star|gold|crown|prime|ultra|super|pro|elite/i,
    ];
    if (positivePatterns.some(p => p.test(name))) score += 25;

    // Action words
    const actionPatterns = [/go|fly|run|jump|grow|boost|launch|spark/i];
    if (actionPatterns.some(p => p.test(name))) score += 15;

    // Tech/innovation words
    const techPatterns = [/tech|lab|hub|io|ai|cloud|byte|pixel|cyber/i];
    if (techPatterns.some(p => p.test(name))) score += 10;

    // Vowel-heavy names sound friendly
    const vowelRatio = (name.match(/[aeiou]/gi) || []).length / name.length;
    if (vowelRatio > 0.4) score += 10;

    return Math.min(100, Math.max(0, score));
  }

  private analyzePhonetics(name: string): BrandabilityScore['phonetics'] {
    const syllables = this.countSyllables(name);
    const pronunciation = this.generatePronunciation(name);

    return {
      syllables,
      pronunciation,
      rhymePattern: this.findRhymePattern(name),
    };
  }

  private countSyllables(word: string): number {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;
    
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    
    const matches = word.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
  }

  private generatePronunciation(name: string): string {
    // Simple phonetic approximation
    return name
      .toLowerCase()
      .replace(/ph/g, 'f')
      .replace(/ck/g, 'k')
      .replace(/ee/g, 'ē')
      .replace(/oo/g, 'ū')
      .split('')
      .join('-');
  }

  private findRhymePattern(name: string): string | undefined {
    const lastTwo = name.slice(-2).toLowerCase();
    const rhymeEndings: Record<string, string> = {
      'ly': '-ly (adverb ending)',
      'er': '-er (comparative)',
      'fy': '-fy (verb ending)',
      'io': '-io (tech ending)',
    };
    return rhymeEndings[lastTwo];
  }

  private calculateScore(factors: BrandabilityScore['factors']): number {
    const weights = {
      memorability: 0.25,
      pronounceability: 0.20,
      length: 0.15,
      uniqueness: 0.15,
      spelling: 0.15,
      emotionalAppeal: 0.10,
    };

    const weightedSum = Object.entries(factors).reduce((sum, [key, value]) => {
      return sum + value * weights[key as keyof typeof weights];
    }, 0);

    return Math.round((weightedSum / 100) * this.maxScore);
  }

  private generateRecommendations(name: string, factors: BrandabilityScore['factors']): string[] {
    const recommendations: string[] = [];

    if (factors.memorability < 50) {
      recommendations.push('Consider creating a memorable tagline to reinforce brand recall');
    }
    if (factors.pronounceability < 50) {
      recommendations.push('Develop a phonetic guide for consistent pronunciation across markets');
    }
    if (factors.length < 60) {
      recommendations.push('Create a shortened version or acronym for casual use');
    }
    if (factors.spelling < 60) {
      recommendations.push('Register common misspellings as protective domains');
    }
    if (factors.emotionalAppeal < 50) {
      recommendations.push('Pair with evocative imagery and messaging to build emotional connection');
    }

    if (factors.uniqueness > 80) {
      recommendations.push('Excellent uniqueness - prioritize trademark registration');
    }

    return recommendations;
  }
}

export const calculateBrandabilityScore = async (
  ctx: FlipScoreContext,
  domain: { name: string; extension: string; parts: string[] }
): Promise<BrandabilityScore> => {
  const analyzer = new BrandabilityAnalyzer(ctx);
  return analyzer.analyze(domain);
};
```

```typescript
// src/services/flipscore/marketability.ts
import { config } from '../../config';
import { MarketabilityScore, IndustryMatch, ComparableSale } from '../../types/domain';
import { FlipScoreContext } from './index';

export class MarketabilityAnalyzer {
  private readonly maxScore = config.flipscore.weights.marketability;

  private readonly industryKeywords: Record<string, string[]> = {
    'Technology': ['tech', 'ai', 'cloud', 'data', 'code', 'dev', 'app', 'soft', 'cyber', 'digital'],
    'Finance': ['pay', 'fin', 'bank', 'invest', 'trade', 'capital', 'fund', 'money', 'credit'],
    'Healthcare': ['health', 'med', 'care', 'life', 'bio', 'pharma', 'clinic', 'therapy'],
    'E-commerce': ['shop', 'store', 'buy', 'deal', 'market', 'cart', 'sale', 'retail'],
    'Real Estate': ['home', 'house', 'property', 'land', 'estate', 'realty', 'build'],
    'Education': ['learn', 'edu', 'study', 'course', 'school', 'academy', 'class'],
    'Entertainment': ['play', 'game', 'fun', 'stream', 'media', 'video', 'music'],
    'Travel': ['trip', 'travel', 'tour', 'fly', 'hotel', 'book', 'vacation'],
  };

  constructor(private ctx: FlipScoreContext) {}

  async analyze(
    domain: { name: string; extension: string; parts: string[] },
    requestedIndustries?: string[]
  ): Promise<MarketabilityScore> {
    const industries = this.matchIndustries(domain, requestedIndustries);
    const comparables = await this.findComparableSales(domain);
    const factors = this.calculateFactors(domain, industries, comparables);
    const score = this.calculateScore(factors);
    const recommendations = this.generateRecommendations(factors, industries);

    return {
      score,
      maxScore: this.maxScore,
      factors,
      targetIndustries: industries,
      comparableSales: comparables,
      recommendations,
    };
  }

  private matchIndustries(
    domain: { name: string; parts: string[] },
    requestedIndustries?: string[]
  ): IndustryMatch[] {
    const matches: IndustryMatch[] = [];
    const nameLower = domain.name.toLowerCase();
    const partsLower = domain.parts.map(p => p.toLowerCase());

    for (const [industry, keywords] of Object.entries(this.industryKeywords)) {
      if (requestedIndustries && !requestedIndustries.includes(industry)) continue;

      let relevanceScore = 0;
      
      for (const keyword of keywords) {
        if (nameLower.includes(keyword)) {
          relevanceScore += keyword.length / nameLower.length * 100;
        }
        if (partsLower.some(p => p === keyword)) {
          relevanceScore += 50;
        }
      }

      if (relevanceScore > 0) {
        matches.push({
          industry,
          relevanceScore: Math.min(100, Math.round(relevanceScore)),
          marketSize: this.getMarketSize(industry),
          growthRate: this.getGrowthRate(industry),
        });
      }
    }

    // Sort by relevance and take top 5
    return matches
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);
  }

  private getMarketSize(industry: string): string {
    const sizes: Record<string, string> = {
      'Technology': '$5.3T',
      'Finance': '$26.5T',
      'Healthcare': '$12.2T',
      'E-commerce': '$6.3T',
      'Real Estate': '$9.5T',
      'Education': '$6.0T',
      'Entertainment': '$2.6T',
      'Travel': '$1.8T',
    };
    return sizes[industry] || '$1B+';
  }

  private getGrowthRate(industry: string): number {
    const rates: Record<string, number> = {
      'Technology': 15.2,
      'Finance': 8.5,
      'Healthcare': 12.8,
      'E-commerce': 14.7,
      'Real Estate': 5.2,
      'Education': 9.3,
      'Entertainment': 11.5,
      'Travel': 6.8,
    };
    return rates[industry] || 5.0;
  }

  private async findComparableSales(
    domain: { name: string; extension: string }
  ): Promise<ComparableSale[]> {
    // In production, this would query marketplace APIs
    const cacheKey = `comparables:${domain.name}:${domain.extension}`;
    const cached = await this.ctx.cache.get(cacheKey, 'json') as ComparableSale[] | null;
    if (cached) return cached;

    // Generate simulated comparable sales
    const comparables = this.simulateComparables(domain);
    
    await this.ctx.cache.put(cacheKey, JSON.stringify(comparables), {
      expirationTtl: 86400,
    });

    return comparables;
  }

  private simulateComparables(domain: { name: string; extension: string }): ComparableSale[] {
    const length = domain.name.length;
    const basePrice = length <= 5 ? 15000 : length <= 8 ? 5000 : 1000;
    
    return [
      {
        domain: `similar${domain.name.slice(-3)}.${domain.extension}`,
        salePrice: Math.round(basePrice * (0.8 + Math.random() * 0.4)),
        saleDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        similarityScore: Math.round(70 + Math.random() * 20),
        source: 'NameBio',
      },
      {
        domain: `${domain.name.slice(0, 3)}hub.${domain.extension}`,
        salePrice: Math.round(basePrice * (0.6 + Math.random() * 0.6)),
        saleDate: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        similarityScore: Math.round(60 + Math.random() * 25),
        source: 'Sedo',
      },
      {
        domain: `get${domain.name}.com`,
        salePrice: Math.round(basePrice * (0.5 + Math.random() * 0.5)),
        saleDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        similarityScore: Math.round(55 + Math.random() * 30),
        source: 'GoDaddy Auctions',
      },
    ];
  }

  private calculateFactors(
    domain: { name: string; extension: string },
    industries: IndustryMatch[],
    comparables: ComparableSale[]
  ): MarketabilityScore['factors'] {
    const avgIndustryRelevance = industries.reduce((sum, i) => sum + i.relevanceScore, 0) / Math.max(1, industries.length);
    const avgSalePrice = comparables.reduce((sum, c) => sum + c.salePrice, 0) / Math.max(1, comparables.length);
    const avgGrowthRate = industries.reduce((sum, i) => sum + i.growthRate, 0) / Math.max(1, industries.length);

    return {
      commercialIntent: this.scoreCommercialIntent(domain.name),
      industryDemand: Math.min(100, avgIndustryRelevance),
      targetAudience: industries.length > 0 ? 70 + industries.length * 6 : 40,
      competitiveLandscape: Math.min(100, 50 + comparables.length * 15),
      monetizationPotential: Math.min(100, avgSalePrice / 200 + avgGrowthRate * 3),
    };
  }

  private scoreCommercialIntent(name: string): number {
    let score = 40;
    
    const commercialTerms = ['shop', 'buy', 'store', 'deal', 'sale', 'pro', 'premium', 'best'];
    for (const term of commercialTerms) {
      if (name.toLowerCase().includes(term)) score += 15;
    }

    const actionTerms = ['get', 'find', 'try', 'start', 'join', 'go'];
    for (const term of actionTerms) {
      if (name.toLowerCase().startsWith(term)) score += 10;
    }

    return Math.min(100, score);
  }

  private calculateScore(factors: MarketabilityScore['factors']): number {
    const weights = {
      commercialIntent: 0.25,
      industryDemand: 0.25,
      targetAudience: 0.20,
      competitiveLandscape: 0.15,
      monetizationPotential: 0.15,
    };

    const weightedSum = Object.entries(factors).reduce((sum, [key, value]) => {
      return sum + value * weights[key as keyof typeof weights];
    }, 0);

    return Math.round((weightedSum / 100) * this.maxScore);
  }

  private generateRecommendations(
    factors: MarketabilityScore['factors'],
    industries: IndustryMatch[]
  ): string[] {
    const recommendations: string[] = [];

    if (factors.commercialIntent < 50) {
      recommendations.push('Add commercial context through landing page copy and CTA optimization');
    }

    if (industries.length === 0) {
      recommendations.push('Domain is industry-agnostic; position as versatile brand platform');
    } else if (industries.length > 3) {
      recommendations.push('Multi-industry appeal detected; consider niche focus for premium positioning');
    }

    const topIndustry = industries[0];
    if (topIndustry && topIndustry.growthRate > 10) {
      recommendations.push(`Strong alignment with high-growth ${topIndustry.industry} sector (${topIndustry.growthRate}% CAGR)`);
    }

    if (factors.monetizationPotential > 70) {
      recommendations.push('High monetization potential; consider development or premium listing');
    } else if (factors.monetizationPotential < 40) {
      recommendations.push('Consider bundling with related domains to increase package value');
    }

    return recommendations;
  }
}

export const calculateMarketabilityScore = async (
  ctx: FlipScoreContext,
  domain: { name: string; extension: string; parts: string[] },
  industries?: string[]
): Promise<MarketabilityScore> => {
  const analyzer = new MarketabilityAnalyzer(ctx);
  return analyzer.analyze(domain, industries);
};
```

```typescript
// src/services/flipscore/technical.ts
import { config } from '../../config';
import { TechnicalScore, WhoisData, BacklinkProfile } from '../../types/domain';
import { FlipScoreContext } from './index';

export class TechnicalAnalyzer {
  private readonly maxScore = config.flipscore.weights.technical;

  private readonly extensionAuthority: Record<string, number> = {
    'com': 100, 'net': 80, 'org': 75, 'io': 85, 'co': 80,
    'ai': 90, 'app': 75, 'dev': 80, 'tech': 70, 'xyz': 50,
    'info': 45, 'biz': 40, 'online': 35, 'site': 30,
  };

  constructor(private ctx: FlipScoreContext) {}

  async analyze(fullDomain: string): Promise<TechnicalScore> {
    const extension = fullDomain.split('.').pop() || '';
    const whoisData = await this.fetchWhoisData(fullDomain);
    const backlinkProfile = await this.analyzeBacklinks(fullDomain);
    const factors = this.calculateFactors(extension, whoisData, backlinkProfile);
    const score = this.calculateScore(factors);
    const recommendations = this.generateRecommendations(factors, extension);

    return {
      score,
      maxScore: this.maxScore,
      factors,
      whoisData,
      backlinkProfile,
      recommendations,
    };
  }

  private async fetchWhoisData(domain: string): Promise<WhoisData | undefined> {
    const cacheKey = `whois:${domain}`;
    const cached = await this.ctx.cache.get(cacheKey, 'json') as WhoisData | null;
    if (cached) return cached;

    // In production, call actual WHOIS API
    // Simulate WHOIS data for now
    const whois: WhoisData = {
      registrar: 'Simulated Registrar',
      createdDate: new Date(Date.now() - Math.random() * 10 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + Math.random() * 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      updatedDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      nameservers: ['ns1.example.com', 'ns2.example.com'],
      status: ['clientTransferProhibited'],
      dnssec: false,
    };

    await this.ctx.cache.put(cacheKey, JSON.stringify(whois), {
      expirationTtl: 86400,
    });

    return whois;
  }

  private async analyzeBacklinks(domain: string): Promise<BacklinkProfile | undefined> {
    const cacheKey = `backlinks:${domain}`;
    const cached = await this.ctx.cache.get(cacheKey, 'json') as BacklinkProfile | null;
    if (cached) return cached;

    // In production, call Ahrefs, Moz, or similar API
    const profile: BacklinkProfile = {
      totalBacklinks: Math.floor(Math.random() * 1000),
      referringDomains: Math.floor(Math.random() * 100),
      domainAuthority: Math.floor(Math.random() * 50) + 10,
      topReferrers: [
        { domain: 'example1.com', authority: 45 },
        { domain: 'example2.org', authority: 38 },
      ],
    };

    await this.ctx.cache.put(cacheKey, JSON.stringify(profile), {
      expirationTtl: 86400,
    });

    return profile;
  }

  private calculateFactors(
    extension: string,
    whois?: WhoisData,
    backlinks?: BacklinkProfile
  ): TechnicalScore['factors'] {
    const extAuthority = this.extensionAuthority[extension] || 30;
    
    let ageScore = 20;
    if (whois?.createdDate) {
      const years = (Date.now() - new Date(whois.createdDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
      ageScore = Math.min(100, years * 10);
    }

    let backlinkScore = 30;
    if (backlinks) {
      backlinkScore = Math.min(100, backlinks.domainAuthority * 1.5 + backlinks.referringDomains * 0.5);
    }

    return {
      extensionAuthority: extAuthority,
      domainAge: ageScore,
      backlinks: backlinkScore,
      socialSignals: 50, // Would be from social API
      dnsHealth: whois?.dnssec ? 100 : 70,
    };
  }

  private calculateScore(factors: TechnicalScore['factors']): number {
    const weights = {
      extensionAuthority: 0.35,
      domainAge: 0.25,
      backlinks: 0.20,
      socialSignals: 0.10,
      dnsHealth: 0.10,
    };

    const weightedSum = Object.entries(factors).reduce((sum, [key, value]) => {
      return sum + value * weights[key as keyof typeof weights];
    }, 0);

    return Math.round((weightedSum / 100) * this.maxScore);
  }

  private generateRecommendations(factors: TechnicalScore['factors'], extension: string): string[] {
    const recommendations: string[] = [];

    if (factors.extensionAuthority < 50) {
      recommendations.push(`Consider .com or .io variant for higher authority (current: .${extension})`);
    }

    if (factors.domainAge < 30) {
      recommendations.push('New domain - build authority through quality content and backlinks');
    } else if (factors.domainAge > 70) {
      recommendations.push('Aged domain - leverage existing authority in SEO strategy');
    }

    if (factors.backlinks < 40) {
      recommendations.push('Limited backlink profile - develop link building strategy');
    }

    if (factors.dnsHealth < 100) {
      recommendations.push('Enable DNSSEC for improved security posture');
    }

    return recommendations;
  }
}

export const calculateTechnicalScore = async (
  ctx: FlipScoreContext,
  domain: string
): Promise<TechnicalScore> => {
  const analyzer = new TechnicalAnalyzer(ctx);
  return analyzer.analyze(domain);
};
```

```typescript
// src/services/flipscore/trends.ts
import { config } from '../../config';
import { TrendScore, TrendData } from '../../types/domain';
import { FlipScoreContext } from './index';

export class TrendAnalyzer {
  private readonly maxScore = config.flipscore.weights.trends;

  private readonly trendingKeywords: Record<string, { momentum: number; type: TrendData['type'] }> = {
    'ai': { momentum: 95, type: 'technology' },
    'crypto': { momentum: 60, type: 'technology' },
    'web3': { momentum: 55, type: 'technology' },
    'saas': { momentum: 85, type: 'technology' },
    'fintech': { momentum: 80, type: 'industry' },
    'healthtech': { momentum: 75, type: 'industry' },
    'remote': { momentum: 70, type: 'keyword' },
    'green': { momentum: 78, type: 'keyword' },
    'sustainable': { momentum: 82, type: 'keyword' },
    'cloud': { momentum: 88, type: 'technology' },
  };

  constructor(private ctx: FlipScoreContext) {}

  async analyze(
    domain: { name: string; extension: string; parts: string[] },
    industries?: string[]
  ): Promise<TrendScore> {
    const relatedTrends = this.findRelatedTrends(domain);
    const factors = await this.calculateFactors(domain, relatedTrends, industries);
    const score = this.calculateScore(factors);
    const recommendations = this.generateRecommendations(factors, relatedTrends);

    return {
      score,
      maxScore: this.maxScore,
      factors,
      relatedTrends,
      recommendations,
    };
  }

  private findRelatedTrends(domain: { name: string; parts: string[] }): TrendData[] {
    const trends: TrendData[] = [];
    const nameLower = domain.name.toLowerCase();

    for (const [keyword, data] of Object.entries(this.trendingKeywords)) {
      if (nameLower.includes(keyword) || domain.parts.some(p => p.toLowerCase() === keyword)) {
        trends.push({
          name: keyword,
          type: data.type,
          momentum: data.momentum,
          forecast: data.momentum > 70 ? 'growing' : data.momentum > 40 ? 'stable' : 'declining',
        });
      }
    }

    return trends.sort((a, b) => b.momentum - a.momentum).slice(0, 5);
  }

  private async calculateFactors(
    domain: { name: string; extension: string },
    trends: TrendData[],
    industries?: string[]
  ): Promise<TrendScore['factors']> {
    const avgMomentum = trends.reduce((sum, t) => sum + t.momentum, 0) / Math.max(1, trends.length);
    const growingTrends = trends.filter(t => t.forecast === 'growing').length;
    const techTrends = trends.filter(t => t.type === 'technology').length;

    return {
      currentRelevance: Math.min(100, avgMomentum + growingTrends * 10),
      growthPotential: Math.min(100, avgMomentum * 0.8 + growingTrends * 15),
      industryMomentum: industries?.length ? 60 + industries.length * 8 : 40,
      technologyAlignment: Math.min(100, techTrends * 25 + 30),
      culturalResonance: this.scoreCulturalResonance(domain.name),
    };
  }

  private scoreCulturalResonance(name: string): number {
    let score = 50;

    // Modern, startup-friendly patterns
    if (/^[a-z]+ly$/i.test(name)) score += 15; // Ends in -ly
    if (/^[a-z]+ify$/i.test(name)) score += 10; // Ends in -ify
    if (/^[a-z]+hub$/i.test(name)) score += 8; // Ends in hub
    if (/^get[a-z]+$/i.test(name)) score += 12; // Starts with get
    if (/^[a-z]+\.io$/i.test(name)) score += 10; // .io domains

    // Short, punchy names
    if (name.length <= 5) score += 15;

    return Math.min(100, score);
  }

  private calculateScore(factors: TrendScore['factors']): number {
    const weights = {
      currentRelevance: 0.30,
      growthPotential: 0.30,
      industryMomentum: 0.15,
      technologyAlignment: 0.15,
      culturalResonance: 0.10,
    };

    const weightedSum = Object.entries(factors).reduce((sum, [key, value]) => {
      return sum + value * weights[key as keyof typeof weights];
    }, 0);

    return Math.round((weightedSum / 100) * this.maxScore);
  }

  private generateRecommendations(factors: TrendScore['factors'], trends: TrendData[]): string[] {
    const recommendations: string[] = [];

    if (trends.length === 0) {
      recommendations.push('Domain lacks trending keyword alignment; position as evergreen brand');
    }

    const growingTrends = trends.filter(t => t.forecast === 'growing');
    if (growingTrends.length > 0) {
      recommendations.push(`Capitalize on growing trends: ${growingTrends.map(t => t.name).join(', ')}`);
    }

    if (factors.growthPotential > 70) {
      recommendations.push('Strong growth trajectory - consider development or premium positioning');
    } else if (factors.growthPotential < 40) {
      recommendations.push('Monitor market trends; consider pivoting positioning strategy');
    }

    if (factors.technologyAlignment > 70) {
      recommendations.push('Strong tech sector alignment - target startup and enterprise buyers');
    }

    if (factors.culturalResonance > 70) {
      recommendations.push('Modern naming pattern detected - appeals to startup ecosystem');
    }

    return recommendations;
  }
}

export const calculateTrendScore = async (
  ctx: FlipScoreContext,
  domain: { name: string; extension: string; parts: string[] },
  industries?: string[]
): Promise<TrendScore> => {
  const analyzer = new TrendAnalyzer(ctx);
  return analyzer.analyze(domain, industries);
};
```

---

## 7. API Routes

```typescript
// src/routes/domains.ts
import { Hono } from 'hono';
import { z } from 'zod';
import { AppBindings } from '../config';
import { authenticate, optionalAuth, requireTier } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { FlipScoreEngine } from '../services/flipscore';
import { AIService } from '../services/ai';

const app = new Hono<{ Bindings: AppBindings }>();

// Validation schemas
const analyzeSchema = z.object({
  domain: z.string().min(1).max(253).regex(/^[a-zA-Z0-9][a-zA-Z0-9-_.]+\.[a-zA-Z]{2,}$/),
  includeAI: z.boolean().optional().default(true),
  includeComparables: z.boolean().optional().default(true),
  includeBranding: z.boolean().optional().default(false),
  industries: z.array(z.string()).optional(),
});

const bulkAnalyzeSchema = z.object({
  domains: z.array(z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9-_.]+\.[a-zA-Z]{2,}$/)).min(1).max(50),
  priority: z.enum(['normal', 'high']).optional().default('normal'),
  webhook: z.string().url().optional(),
});

const searchSchema = z.object({
  query: z.string().optional(),
  extensions: z.array(z.string()).optional(),
  minFlipscore: z.coerce.number().min(0).max(1000).optional(),
  maxFlipscore: z.coerce.number().min(0).max(1000).optional(),
  industries: z.array(z.string()).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().optional(),
  isAvailable: z.coerce.boolean().optional(),
  sortBy: z.enum(['flipscore', 'price', 'date', 'relevance']).optional().default('flipscore'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
});

// POST /api/domains/analyze - Comprehensive domain analysis
app.post('/analyze', optionalAuth, validate(analyzeSchema), async (c) => {
  const startTime = Date.now();
  const data = c.get('validated') as z.infer<typeof analyzeSchema>;
  const user = c.get('user');
  
  const engine = new FlipScoreEngine({
    db: c.env.DB,
    cache: c.env.CACHE,
    openrouterKey: c.env.OPENROUTER_API_KEY,
  });

  try {
    const result = await engine.analyzeDomain(data);

    // Store in database
    await c.env.DB.prepare(`
      INSERT INTO domains (id, name, extension, full_domain, flipscore, flipscore_breakdown, 
        flipscore_calculated_at, estimated_value_min, estimated_value_max, industries, keywords, 
        use_cases, last_analyzed_at, analysis_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 1)
      ON CONFLICT(full_domain) DO UPDATE SET
        flipscore = excluded.flipscore,
        flipscore_breakdown = excluded.flipscore_breakdown,
        flipscore_calculated_at = excluded.flipscore_calculated_at,
        estimated_value_min = excluded.estimated_value_min,
        estimated_value_max = excluded.estimated_value_max,
        industries = excluded.industries,
        keywords = excluded.keywords,
        use_cases = excluded.use_cases,
        last_analyzed_at = excluded.last_analyzed_at,
        analysis_count = analysis_count + 1,
        updated_at = datetime('now')
    `).bind(
      result.domain.id,
      result.domain.name,
      result.domain.extension,
      result.domain.fullDomain,
      result.flipscore.total,
      JSON.stringify(result.flipscore),
      result.domain.flipscoreCalculatedAt,
      result.domain.estimatedValueMin,
      result.domain.estimatedValueMax,
      JSON.stringify(result.domain.industries),
      JSON.stringify(result.domain.keywords),
      JSON.stringify(result.domain.useCases),
    ).run();

    // Store analysis result
    await c.env.DB.prepare(`
      INSERT INTO analysis_results (id, domain_id, user_id, seo_analysis, brandability_analysis,
        marketability_analysis, technical_analysis, trend_analysis, risk_factors, risk_score,
        processing_time_ms, data_sources)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      result.analysis.id,
      result.domain.id,
      user?.userId || null,
      JSON.stringify(result.analysis.seoAnalysis),
      JSON.stringify(result.analysis.brandabilityAnalysis),
      JSON.stringify(result.analysis.marketabilityAnalysis),
      JSON.stringify(result.analysis.technicalAnalysis),
      JSON.stringify(result.analysis.trendAnalysis),
      JSON.stringify(result.analysis.riskFactors),
      result.analysis.riskScore,
      result.analysis.processingTimeMs,
      JSON.stringify(result.analysis.dataSources),
    ).run();

    // Get AI enhancements if requested
    if (data.includeAI && user) {
      const aiService = new AIService(c.env.OPENROUTER_API_KEY);
      const aiEnhancements = await aiService.enhanceAnalysis(result.domain, result.flipscore);
      
      // Update analysis with AI content
      await c.env.DB.prepare(`
        UPDATE analysis_results SET
          ai_summary = ?,
          ai_recommendations = ?,
          ai_value_proposition = ?,
          ai_target_industries = ?,
          ai_comparable_domains = ?
        WHERE id = ?
      `).bind(
        aiEnhancements.summary,
        JSON.stringify(aiEnhancements.recommendations),
        aiEnhancements.valueProposition,
        JSON.stringify(aiEnhancements.targetIndustries),
        JSON.stringify(aiEnhancements.comparableDomains),
        result.analysis.id,
      ).run();

      Object.assign(result.analysis, aiEnhancements);
    }

    // Log audit event
    await c.env.DB.prepare(`
      INSERT INTO audit_log (action, resource_type, resource_id, user_id, status, request_id)
      VALUES ('analyze_domain', 'domain', ?, ?, 'success', ?)
    `).bind(result.domain.id, user?.userId || null, c.get('requestId')).run();

    return c.json({
      success: true,
      data: {
        domain: result.domain,
        analysis: result.analysis,
        flipscore: result.flipscore,
      },
      meta: {
        requestId: c.get('requestId'),
        timestamp: new Date().toISOString(),
        processingTimeMs: Date.now() - startTime,
      },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    throw error;
  }
});

// GET /api/domains/:id - Retrieve domain analysis
app.get('/:id', optionalAuth, async (c) => {
  const id = c.req.param('id');
  
  const domain = await c.env.DB.prepare(`
    SELECT d.*, ar.id as analysis_id, ar.seo_analysis, ar.brandability_analysis,
           ar.marketability_analysis, ar.technical_analysis, ar.trend_analysis,
           ar.ai_summary, ar.ai_recommendations, ar.ai_value_proposition,
           ar.risk_factors, ar.risk_score, ar.processing_time_ms
    FROM domains d
    LEFT JOIN analysis_results ar ON d.id = ar.domain_id
    WHERE d.id = ? OR d.full_domain = ?
    ORDER BY ar.created_at DESC
    LIMIT 1
  `).bind(id, id).first();

  if (!domain) {
    return c.json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Domain not found',
      },
    }, 404);
  }

  return c.json({
    success: true,
    data: {
      domain: {
        id: domain.id,
        name: domain.name,
        extension: domain.extension,
        fullDomain: domain.full_domain,
        flipscore: domain.flipscore,
        flipscoreBreakdown: JSON.parse(domain.flipscore_breakdown as string || '{}'),
        estimatedValueMin: domain.estimated_value_min,
        estimatedValueMax: domain.estimated_value_max,
        industries: JSON.parse(domain.industries as string || '[]'),
        keywords: JSON.parse(domain.keywords as string || '[]'),
        useCases: JSON.parse(domain.use_cases as string || '[]'),
        lastAnalyzedAt: domain.last_analyzed_at,
        analysisCount: domain.analysis_count,
      },
      analysis: domain.analysis_id ? {
        id: domain.analysis_id,
        seoAnalysis: JSON.parse(domain.seo_analysis as string || '{}'),
        brandabilityAnalysis: JSON.parse(domain.brandability_analysis as string || '{}'),
        marketabilityAnalysis: JSON.parse(domain.marketability_analysis as string || '{}'),
        technicalAnalysis: JSON.parse(domain.technical_analysis as string || '{}'),
        trendAnalysis: JSON.parse(domain.trend_analysis as string || '{}'),
        aiSummary: domain.ai_summary,
        aiRecommendations: JSON.parse(domain.ai_recommendations as string || '[]'),
        aiValueProposition: domain.ai_value_proposition,
        riskFactors: JSON.parse(domain.risk_factors as string || '[]'),
        riskScore: domain.risk_score,
        processingTimeMs: domain.processing_time_ms,
      } : null,
    },
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  });
});

// POST /api/domains/bulk-analyze - Bulk domain analysis
app.post('/bulk-analyze', authenticate, requireTier('starter', 'professional', 'enterprise'), validate(bulkAnalyzeSchema), async (c) => {
  const data = c.get('validated') as z.infer<typeof bulkAnalyzeSchema>;
  const user = c.get('user');
  
  // Check tier limits
  const tierLimits: Record<string, number> = {
    starter: 10,
    professional: 25,
    enterprise: 50,
  };
  
  const maxDomains = tierLimits[user.tier] || 10;
  if (data.domains.length > maxDomains) {
    return c.json({
      success: false,
      error: {
        code: 'LIMIT_EXCEEDED',
        message: `Your tier allows up to ${maxDomains} domains per bulk request`,
        details: { limit: maxDomains, requested: data.domains.length },
      },
    }, 400);
  }

  // Create batch job
  const batchId = crypto.randomUUID();
  
  // Queue domains for processing
  const engine = new FlipScoreEngine({
    db: c.env.DB,
    cache: c.env.CACHE,
    openrouterKey: c.env.OPENROUTER_API_KEY,
  });

  const results: { domain: string; status: 'pending' | 'completed' | 'failed'; result?: any }[] = [];
  
  // Process in parallel with concurrency limit
  const concurrency = data.priority === 'high' ? 5 : 3;
  
  for (let i = 0; i < data.domains.length; i += concurrency) {
    const batch = data.domains.slice(i, i + concurrency);
    const batchResults = await Promise.allSettled(
      batch.map(domain => engine.analyzeDomain({ domain }))
    );
    
    batchResults.forEach((result, idx) => {
      results.push({
        domain: batch[idx],
        status: result.status === 'fulfilled' ? 'completed' : 'failed',
        result: result.status === 'fulfilled' ? result.value : undefined,
      });
    });
  }

  // Send webhook if provided
  if (data.webhook) {
    // Queue webhook notification
    await c.env.DB.prepare(`
      INSERT INTO integration_queue (target, domain_id, payload, status)
      VALUES ('webhook', NULL, ?, 'pending')
    `).bind(JSON.stringify({
      url: data.webhook,
      event: 'bulk_analysis_complete',
      batchId,
      results: results.map(r => ({
        domain: r.domain,
        status: r.status,
        flipscore: r.result?.flipscore?.total,
      })),
    })).run();
  }

  const completed = results.filter(r => r.status === 'completed').length;
  const failed = results.filter(r => r.status === 'failed').length;

  return c.json({
    success: true,
    data: {
      batchId,
      summary: {
        total: data.domains.length,
        completed,
        failed,
        pending: 0,
      },
      results: results.map(r => ({
        domain: r.domain,
        status: r.status,
        domainId: r.result?.domain?.id,
        flipscore: r.result?.flipscore?.total,
        estimatedValue: r.result?.domain ? {
          min: r.result.domain.estimatedValueMin,
          max: r.result.domain.estimatedValueMax,
        } : undefined,
      })),
    },
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  });
});

// GET /api/domains/search - Search domain database
app.get('/search', optionalAuth, validate(searchSchema, 'query'), async (c) => {
  const params = c.get('validated') as z.infer<typeof searchSchema>;
  
  let query = `
    SELECT d.*, 
           (SELECT COUNT(*) FROM analysis_results ar WHERE ar.domain_id = d.id) as analysis_count
    FROM domains d
    WHERE 1=1
  `;
  const bindings: any[] = [];

  // Text search
  if (params.query) {
    query += ` AND (d.name LIKE ? OR d.full_domain LIKE ? OR d.keywords LIKE ?)`;
    const searchTerm = `%${params.query}%`;
    bindings.push(searchTerm, searchTerm, searchTerm);
  }

  // Extension filter
  if (params.extensions?.length) {
    query += ` AND d.extension IN (${params.extensions.map(() => '?').join(',')})`;
    bindings.push(...params.extensions);
  }

  // FlipScore range
  if (params.minFlipscore !== undefined) {
    query += ` AND d.flipscore >= ?`;
    bindings.push(params.minFlipscore);
  }
  if (params.maxFlipscore !== undefined) {
    query += ` AND d.flipscore <= ?`;
    bindings.push(params.maxFlipscore);
  }

  // Price range
  if (params.minPrice !== undefined) {
    query += ` AND d.estimated_value_min >= ?`;
    bindings.push(params.minPrice);
  }
  if (params.maxPrice !== undefined) {
    query += ` AND d.estimated_value_max <= ?`;
    bindings.push(params.maxPrice);
  }

  // Industries filter
  if (params.industries?.length) {
    const industryConditions = params.industries.map(() => `d.industries LIKE ?`).join(' OR ');
    query += ` AND (${industryConditions})`;
    bindings.push(...params.industries.map(i => `%"${i}"%`));
  }

  // Availability filter
  if (params.isAvailable !== undefined) {
    query += ` AND d.is_available = ?`;
    bindings.push(params.isAvailable ? 1 : 0);
  }

  // Get total count
  const countQuery = query.replace('SELECT d.*,', 'SELECT COUNT(*) as total FROM domains d WHERE 1=1 AND').split('WHERE 1=1')[1];
  const countResult = await c.env.DB.prepare(`SELECT COUNT(*) as total FROM domains d WHERE 1=1 ${countQuery || ''}`).bind(...bindings).first<{ total: number }>();
  const total = countResult?.total || 0;

  // Add sorting
  const sortColumn = {
    flipscore: 'd.flipscore',
    price: 'd.estimated_value_max',
    date: 'd.created_at',
    relevance: 'd.analysis_count',
  }[params.sortBy];
  
  query += ` ORDER BY ${sortColumn} ${params.sortOrder.toUpperCase()}`;

  // Add pagination
  const offset = (params.page - 1) * params.limit;
  query += ` LIMIT ? OFFSET ?`;
  bindings.push(params.limit, offset);

  const results = await c.env.DB.prepare(query).bind(...bindings).all();

  const domains = results.results.map((d: any) => ({
    id: d.id,
    name: d.name,
    extension: d.extension,
    fullDomain: d.full_domain,
    flipscore: d.flipscore,
    estimatedValueMin: d.estimated_value_min,
    estimatedValueMax: d.estimated_value_max,
    industries: JSON.parse(d.industries || '[]'),
    keywords: JSON.parse(d.keywords || '[]'),
    isAvailable: d.is_available,
    lastAnalyzedAt: d.last_analyzed_at,
    analysisCount: d.analysis_count,
  }));

  return c.json({
    success: true,
    data: domains,
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit),
        hasNext: params.page * params.limit < total,
        hasPrev: params.page > 1,
      },
    },
  });
});

export default app;
```

```typescript
// src/routes/users.ts
import { Hono } from 'hono';
import { z } from 'zod';
import { sign, verify } from 'hono/jwt';
import { AppBindings } from '../config';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { hashPassword, verifyPassword } from '../services/auth/password';

const app = new Hono<{ Bindings: AppBindings }>();

const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(72).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
    'Password must contain uppercase, lowercase, and number'),
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  company: z.string().max(200).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  deviceInfo: z.string().optional(),
});

const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  company: z.string().max(200).optional(),
  preferences: z.object({
    theme: z.enum(['light', 'dark', 'system']).optional(),
    emailNotifications: z.boolean().optional(),
    weeklyDigest: z.boolean().optional(),
    defaultIndustries: z.array(z.string()).optional(),
    defaultExtensions: z.array(z.string()).optional(),
    timezone: z.string().optional(),
    language: z.string().optional(),
  }).optional(),
});

// POST /api/users/register
app.post('/register', validate(registerSchema), async (c) => {
  const data = c.get('validated') as z.infer<typeof registerSchema>;
  
  // Check if email exists
  const existing = await c.env.DB.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).bind(data.email.toLowerCase()).first();

  if (existing) {
    return c.json({
      success: false,
      error: {
        code: 'EMAIL_EXISTS',
        message: 'An account with this email already exists',
      },
    }, 409);
  }

  // Hash password
  const passwordHash = await hashPassword(data.password);
  
  // Create user
  const userId = crypto.randomUUID();
  await c.env.DB.prepare(`
    INSERT INTO users (id, email, password_hash, first_name, last_name, company)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    userId,
    data.email.toLowerCase(),
    passwordHash,
    data.firstName || null,
    data.lastName || null,
    data.company || null
  ).run();

  // Generate tokens
  const accessToken = await sign({
    userId,
    email: data.email.toLowerCase(),
    tier: 'free',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
  }, c.env.JWT_SECRET);

  const refreshToken = await sign({
    userId,
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 604800, // 7 days
  }, c.env.JWT_REFRESH_SECRET);

  // Store refresh token
  const refreshTokenHash = await hashToken(refreshToken);
  await c.env.DB.prepare(`
    INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address)
    VALUES (?, ?, datetime('now', '+7 days'), ?)
  `).bind(
    userId,
    refreshTokenHash,
    c.req.header('CF-Connecting-IP') || 'unknown'
  ).run();

  // Log registration
  await c.env.DB.prepare(`
    INSERT INTO audit_log (action, resource_type, resource_id, user_id, status, ip_address)
    VALUES ('register', 'user', ?, ?, 'success', ?)
  `).bind(userId, userId, c.req.header('CF-Connecting-IP')).run();

  return c.json({
    success: true,
    data: {
      user: {
        id: userId,
        email: data.email.toLowerCase(),
        firstName: data.firstName,
        lastName: data.lastName,
        company: data.company,
        subscriptionTier: 'free',
        subscriptionStatus: 'active',
        emailVerified: false,
        createdAt: new Date().toISOString(),
      },
      accessToken,
      refreshToken,
      expiresIn: 3600,
    },
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  }, 201);
});

// POST /api/users/login
app.post('/login', validate(loginSchema), async (c) => {
  const data = c.get('validated') as z.infer<typeof loginSchema>;
  
  const user = await c.env.DB.prepare(`
    SELECT id, email, password_hash, first_name, last_name, company,
           subscription_tier, subscription_status, email_verified, status, preferences
    FROM users WHERE email = ? AND status = 'active'
  `).bind(data.email.toLowerCase()).first<{
    id: string;
    email: string;
    password_hash: string;
    first_name: string | null;
    last_name: string | null;
    company: string | null;
    subscription_tier: string;
    subscription_status: string;
    email_verified: number;
    status: string;
    preferences: string;
  }>();

  if (!user) {
    return c.json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      },
    }, 401);
  }

  const validPassword = await verifyPassword(data.password, user.password_hash);
  if (!validPassword) {
    await c.env.DB.prepare(`
      INSERT INTO audit_log (action, resource_type, resource_id, user_id, status, ip_address)
      VALUES ('login_failed', 'user', ?, ?, 'failure', ?)
    `).bind(user.id, user.id, c.req.header('CF-Connecting-IP')).run();

    return c.json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      },
    }, 401);
  }

  // Generate tokens
  const accessToken = await sign({
    userId: user.id,
    email: user.email,
    tier: user.subscription_tier,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  }, c.env.JWT_SECRET);

  const refreshToken = await sign({
    userId: user.id,
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 604800,
  }, c.env.JWT_REFRESH_SECRET);

  // Store refresh token
  const refreshTokenHash = await hashToken(refreshToken);
  await c.env.DB.prepare(`
    INSERT INTO refresh_tokens (user_id, token_hash, device_info, expires_at, ip_address)
    VALUES (?, ?, ?, datetime('now', '+7 days'), ?)
  `).bind(
    user.id,
    refreshTokenHash,
    data.deviceInfo || null,
    c.req.header('CF-Connecting-IP') || 'unknown'
  ).run();

  // Update login stats
  await c.env.DB.prepare(`
    UPDATE users SET last_login_at = datetime('now'), login_count = login_count + 1
    WHERE id = ?
  `).bind(user.id).run();

  // Log successful login
  await c.env.DB.prepare(`
    INSERT INTO audit_log (action, resource_type, resource_id, user_id, status, ip_address)
    VALUES ('login', 'user', ?, ?, 'success', ?)
  `).bind(user.id, user.id, c.req.header('CF-Connecting-IP')).run();

  return c.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        company: user.company,
        subscriptionTier: user.subscription_tier,
        subscriptionStatus: user.subscription_status,
        emailVerified: Boolean(user.email_verified),
      },
      accessToken,
      refreshToken,
      expiresIn: 3600,
    },
    meta: {
      requestId: c.get('requestId'),
      timestamp: new Date().toISOString(),
    },
  });
});

// POST /api/users/refresh
app.post('/refresh', async (c) => {
  const body = await c.req.json();
  const { refreshToken } = body;

  if (!refreshToken) {
    return c.json({
      success: false,
      error: {
        code: 'MISSING_TOKEN',
        message: 'Refresh token is required',
      },
    }, 400);
  }

  try {
    const payload = await verify(refreshToken, c.env.JWT_REFRESH_SECRET);
    
    // Verify token exists and not revoked
    const tokenHash = await hashToken(refreshToken);
    const storedToken = await c.env.DB.prepare(`
      SELECT rt.*, u.email, u.subscription_tier
      FROM refresh_tokens rt
      JOIN users u ON rt.user_id = u.id
      WHERE rt.token_hash = ? AND rt.revoked = 0 AND rt.expires_at > datetime('now')
    `).bind(tokenHash).first
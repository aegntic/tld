# TLD.CAPITAL Backend Architecture

## Complete Implementation

I'll deliver a comprehensive backend system for automated marketing and sales of domain properties built by TLD.BUILDERS.

---

## Project Structure

```
tld-capital/
├── src/
│   ├── index.ts                    # Main application entry
│   ├── config/
│   │   ├── index.ts                # Configuration management
│   │   └── constants.ts            # System constants
│   ├── api/
│   │   ├── routes/
│   │   │   ├── index.ts            # Route aggregator
│   │   │   ├── campaigns.ts        # Campaign endpoints
│   │   │   ├── assets.ts           # Asset generation endpoints
│   │   │   ├── promotion.ts        # Promotion endpoints
│   │   │   ├── marketplace.ts      # Marketplace endpoints
│   │   │   ├── buyers.ts           # Buyer research endpoints
│   │   │   ├── outreach.ts         # Outreach endpoints
│   │   │   ├── transactions.ts     # Transaction endpoints
│   │   │   └── analytics.ts        # Analytics endpoints
│   │   └── middleware/
│   │       ├── auth.ts             # Authentication
│   │       ├── validation.ts       # Request validation
│   │       ├── rateLimit.ts        # Rate limiting
│   │       ├── cors.ts             # CORS handling
│   │       └── errorHandler.ts     # Error handling
│   ├── services/
│   │   ├── campaign/
│   │   │   ├── CampaignService.ts
│   │   │   └── CampaignOrchestrator.ts
│   │   ├── assets/
│   │   │   ├── AssetGenerationEngine.ts
│   │   │   ├── PitchDeckGenerator.ts
│   │   │   ├── MarketingContentGenerator.ts
│   │   │   └── BrandAssetCreator.ts
│   │   ├── promotion/
│   │   │   ├── PromotionService.ts
│   │   │   ├── SocialMediaManager.ts
│   │   │   ├── AdvertisingManager.ts
│   │   │   └── ABTestingEngine.ts
│   │   ├── marketplace/
│   │   │   ├── MarketplaceHub.ts
│   │   │   ├── ListingManager.ts
│   │   │   ├── TransactionManager.ts
│   │   │   └── platforms/
│   │   │       ├── FlippaAdapter.ts
│   │   │       ├── SedoAdapter.ts
│   │   │       ├── GoDaddyAdapter.ts
│   │   │       └── AfternicAdapter.ts
│   │   ├── buyers/
│   │   │   ├── BuyerIntelligenceEngine.ts
│   │   │   ├── ResearchManager.ts
│   │   │   ├── LeadScoringEngine.ts
│   │   │   └── OutreachManager.ts
│   │   ├── ai/
│   │   │   ├── OpenRouterClient.ts
│   │   │   ├── ContentGenerator.ts
│   │   │   └── IntelligenceAnalyzer.ts
│   │   ├── analytics/
│   │   │   ├── AnalyticsService.ts
│   │   │   ├── ROICalculator.ts
│   │   │   └── PerformanceTracker.ts
│   │   └── integrations/
│   │       ├── TLDBuildersConnector.ts
│   │       ├── EscrowService.ts
│   │       └── EmailService.ts
│   ├── database/
│   │   ├── schema.sql              # D1 schema
│   │   ├── migrations/
│   │   │   ├── 001_initial.sql
│   │   │   ├── 002_assets.sql
│   │   │   ├── 003_marketplace.sql
│   │   │   └── 004_analytics.sql
│   │   └── repositories/
│   │       ├── CampaignRepository.ts
│   │       ├── AssetRepository.ts
│   │       ├── ListingRepository.ts
│   │       ├── ProspectRepository.ts
│   │       ├── TransactionRepository.ts
│   │       └── AnalyticsRepository.ts
│   ├── types/
│   │   ├── index.ts
│   │   ├── campaign.ts
│   │   ├── assets.ts
│   │   ├── marketplace.ts
│   │   ├── buyers.ts
│   │   └── analytics.ts
│   ├── utils/
│   │   ├── validation.ts
│   │   ├── encryption.ts
│   │   ├── compliance.ts
│   │   └── helpers.ts
│   └── workers/
│       ├── campaign-launcher.ts
│       ├── asset-generator.ts
│       ├── outreach-sender.ts
│       └── analytics-aggregator.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/
│   └── openapi.yaml
├── wrangler.toml
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 1. Configuration & Entry Point

```typescript
// src/config/index.ts
export interface Env {
  // Cloudflare Bindings
  DB: D1Database;
  STORAGE: R2Bucket;
  CACHE: KVNamespace;
  QUEUE: Queue;
  
  // API Keys
  OPENROUTER_API_KEY: string;
  FLIPPA_API_KEY: string;
  SEDO_API_KEY: string;
  GODADDY_API_KEY: string;
  AFTERNIC_API_KEY: string;
  
  // Email Services
  SENDGRID_API_KEY: string;
  
  // Escrow Services
  ESCROW_API_KEY: string;
  
  // Social Media
  TWITTER_API_KEY: string;
  TWITTER_API_SECRET: string;
  LINKEDIN_CLIENT_ID: string;
  LINKEDIN_CLIENT_SECRET: string;
  
  // Security
  JWT_SECRET: string;
  ENCRYPTION_KEY: string;
  
  // Environment
  ENVIRONMENT: 'development' | 'staging' | 'production';
  TLD_BUILDERS_WEBHOOK_SECRET: string;
}

export const config = {
  api: {
    version: 'v1',
    basePath: '/api',
    rateLimit: {
      windowMs: 60000, // 1 minute
      max: 100,
    },
  },
  campaign: {
    maxBudget: 100000,
    minBudget: 100,
    launchTimeoutMs: 600000, // 10 minutes
  },
  assets: {
    maxPitchDeckPages: 25,
    maxEmailTemplates: 10,
    supportedFormats: ['pdf', 'pptx', 'png', 'jpg'],
  },
  marketplace: {
    platforms: ['flippa', 'sedo', 'godaddy', 'afternic'],
    syncIntervalMs: 300000, // 5 minutes
  },
  outreach: {
    maxDailyEmails: 500,
    cooldownHours: 24,
    maxSequenceSteps: 7,
  },
  analytics: {
    retentionDays: 365,
    aggregationIntervalMs: 60000, // 1 minute
  },
} as const;
```

```typescript
// src/config/constants.ts
export const CAMPAIGN_STATUS = {
  DRAFT: 'draft',
  PREPARING: 'preparing',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  SOLD: 'sold',
} as const;

export const ASSET_TYPES = {
  PITCH_DECK: 'pitch_deck',
  SOCIAL_POST: 'social_post',
  EMAIL_TEMPLATE: 'email_template',
  AD_CREATIVE: 'ad_creative',
  BRAND_ASSET: 'brand_asset',
} as const;

export const MARKETPLACE_PLATFORMS = {
  FLIPPA: 'flippa',
  SEDO: 'sedo',
  GODADDY: 'godaddy',
  AFTERNIC: 'afternic',
} as const;

export const PROSPECT_STATUS = {
  IDENTIFIED: 'identified',
  RESEARCHED: 'researched',
  QUALIFIED: 'qualified',
  CONTACTED: 'contacted',
  ENGAGED: 'engaged',
  NEGOTIATING: 'negotiating',
  CONVERTED: 'converted',
  DECLINED: 'declined',
} as const;

export const OUTREACH_STATUS = {
  SCHEDULED: 'scheduled',
  SENT: 'sent',
  OPENED: 'opened',
  CLICKED: 'clicked',
  REPLIED: 'replied',
  BOUNCED: 'bounced',
  UNSUBSCRIBED: 'unsubscribed',
} as const;

export const TRANSACTION_STATUS = {
  INITIATED: 'initiated',
  ESCROW_FUNDED: 'escrow_funded',
  DOMAIN_TRANSFERRED: 'domain_transferred',
  COMPLETED: 'completed',
  DISPUTED: 'disputed',
  REFUNDED: 'refunded',
} as const;

export const SOCIAL_PLATFORMS = {
  TWITTER: 'twitter',
  LINKEDIN: 'linkedin',
  FACEBOOK: 'facebook',
  INSTAGRAM: 'instagram',
} as const;

export const AD_PLATFORMS = {
  GOOGLE: 'google',
  FACEBOOK: 'facebook',
  LINKEDIN: 'linkedin',
  TWITTER: 'twitter',
} as const;
```

```typescript
// src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { timing } from 'hono/timing';
import { Env } from './config';
import { apiRoutes } from './api/routes';
import { errorHandler } from './api/middleware/errorHandler';
import { rateLimiter } from './api/middleware/rateLimit';
import { authMiddleware } from './api/middleware/auth';

const app = new Hono<{ Bindings: Env }>();

// Global middleware
app.use('*', timing());
app.use('*', logger());
app.use('*', secureHeaders());
app.use('*', cors({
  origin: ['https://tld.capital', 'https://tld.builders'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposeHeaders: ['X-Request-ID', 'X-RateLimit-Remaining'],
  maxAge: 86400,
  credentials: true,
}));

// Rate limiting
app.use('/api/*', rateLimiter);

// Authentication (except health check)
app.use('/api/*', authMiddleware);

// Health check
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.route('/api', apiRoutes);

// Error handling
app.onError(errorHandler);

// 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  }, 404);
});

export default app;
```

---

## 2. Database Schema

```sql
-- src/database/schema.sql

-- Enable foreign key support
PRAGMA foreign_keys = ON;

-- ============================================
-- CAMPAIGNS
-- ============================================
CREATE TABLE campaigns (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    project_id TEXT NOT NULL UNIQUE,
    domain_name TEXT NOT NULL,
    campaign_type TEXT NOT NULL CHECK (campaign_type IN ('flip', 'premium', 'portfolio', 'auction')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preparing', 'active', 'paused', 'completed', 'sold')),
    
    -- Pricing
    asking_price REAL NOT NULL,
    min_acceptable_price REAL,
    reserve_price REAL,
    buy_now_price REAL,
    
    -- Budget
    total_budget REAL NOT NULL DEFAULT 0,
    spent_budget REAL NOT NULL DEFAULT 0,
    daily_budget_limit REAL,
    
    -- Target audience
    target_industries TEXT, -- JSON array
    target_company_sizes TEXT, -- JSON array
    target_geographies TEXT, -- JSON array
    target_keywords TEXT, -- JSON array
    
    -- Website data from TLD.BUILDERS
    website_data TEXT NOT NULL, -- JSON blob
    brand_assets TEXT, -- JSON blob
    seo_metadata TEXT, -- JSON blob
    performance_metrics TEXT, -- JSON blob
    
    -- Dates
    launch_date DATETIME,
    end_date DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    created_by TEXT NOT NULL,
    notes TEXT,
    tags TEXT -- JSON array
);

CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_project_id ON campaigns(project_id);
CREATE INDEX idx_campaigns_created_at ON campaigns(created_at);

-- ============================================
-- ASSETS
-- ============================================
CREATE TABLE assets (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    asset_type TEXT NOT NULL CHECK (asset_type IN ('pitch_deck', 'social_post', 'email_template', 'ad_creative', 'brand_asset')),
    
    -- Content
    title TEXT NOT NULL,
    content TEXT, -- For text-based assets
    r2_key TEXT, -- For file-based assets
    file_format TEXT,
    file_size INTEGER,
    
    -- Versioning
    version INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Metadata
    metadata TEXT, -- JSON blob
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_assets_campaign_id ON assets(campaign_id);
CREATE INDEX idx_assets_type ON assets(asset_type);

-- ============================================
-- SOCIAL CAMPAIGNS
-- ============================================
CREATE TABLE social_campaigns (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('twitter', 'linkedin', 'facebook', 'instagram')),
    
    -- Campaign details
    campaign_name TEXT NOT NULL,
    objective TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'paused', 'completed')),
    
    -- Budget
    budget REAL NOT NULL DEFAULT 0,
    spent REAL NOT NULL DEFAULT 0,
    
    -- Scheduling
    start_date DATETIME,
    end_date DATETIME,
    posting_schedule TEXT, -- JSON cron patterns
    
    -- Targeting
    targeting_criteria TEXT, -- JSON blob
    
    -- Performance
    impressions INTEGER NOT NULL DEFAULT 0,
    clicks INTEGER NOT NULL DEFAULT 0,
    engagements INTEGER NOT NULL DEFAULT 0,
    conversions INTEGER NOT NULL DEFAULT 0,
    
    -- Platform-specific data
    platform_campaign_id TEXT,
    platform_data TEXT, -- JSON blob
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_social_campaigns_campaign_id ON social_campaigns(campaign_id);
CREATE INDEX idx_social_campaigns_platform ON social_campaigns(platform);
CREATE INDEX idx_social_campaigns_status ON social_campaigns(status);

-- ============================================
-- SOCIAL POSTS
-- ============================================
CREATE TABLE social_posts (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    social_campaign_id TEXT NOT NULL REFERENCES social_campaigns(id) ON DELETE CASCADE,
    asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
    
    -- Content
    content TEXT NOT NULL,
    media_urls TEXT, -- JSON array
    
    -- Scheduling
    scheduled_at DATETIME,
    published_at DATETIME,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
    
    -- Platform response
    platform_post_id TEXT,
    platform_url TEXT,
    
    -- Performance
    impressions INTEGER NOT NULL DEFAULT 0,
    clicks INTEGER NOT NULL DEFAULT 0,
    likes INTEGER NOT NULL DEFAULT 0,
    shares INTEGER NOT NULL DEFAULT 0,
    comments INTEGER NOT NULL DEFAULT 0,
    
    -- A/B testing
    variant_id TEXT,
    is_control BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_social_posts_campaign_id ON social_posts(social_campaign_id);
CREATE INDEX idx_social_posts_scheduled ON social_posts(scheduled_at);
CREATE INDEX idx_social_posts_status ON social_posts(status);

-- ============================================
-- AD CAMPAIGNS
-- ============================================
CREATE TABLE ad_campaigns (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('google', 'facebook', 'linkedin', 'twitter')),
    
    -- Campaign details
    campaign_name TEXT NOT NULL,
    campaign_type TEXT NOT NULL,
    objective TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'active', 'paused', 'completed')),
    
    -- Budget
    daily_budget REAL NOT NULL,
    total_budget REAL NOT NULL,
    spent REAL NOT NULL DEFAULT 0,
    
    -- Bidding
    bid_strategy TEXT NOT NULL,
    max_cpc REAL,
    max_cpm REAL,
    target_cpa REAL,
    
    -- Targeting
    targeting TEXT NOT NULL, -- JSON blob
    keywords TEXT, -- JSON array (for search ads)
    audiences TEXT, -- JSON array
    
    -- Scheduling
    start_date DATETIME NOT NULL,
    end_date DATETIME,
    schedule TEXT, -- JSON blob (dayparting)
    
    -- Performance
    impressions INTEGER NOT NULL DEFAULT 0,
    clicks INTEGER NOT NULL DEFAULT 0,
    conversions INTEGER NOT NULL DEFAULT 0,
    cost REAL NOT NULL DEFAULT 0,
    
    -- Platform data
    platform_campaign_id TEXT,
    platform_data TEXT, -- JSON blob
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ad_campaigns_campaign_id ON ad_campaigns(campaign_id);
CREATE INDEX idx_ad_campaigns_platform ON ad_campaigns(platform);
CREATE INDEX idx_ad_campaigns_status ON ad_campaigns(status);

-- ============================================
-- MARKETPLACE LISTINGS
-- ============================================
CREATE TABLE marketplace_listings (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('flippa', 'sedo', 'godaddy', 'afternic')),
    
    -- Listing details
    listing_type TEXT NOT NULL CHECK (listing_type IN ('fixed_price', 'auction', 'make_offer')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    
    -- Pricing
    asking_price REAL NOT NULL,
    reserve_price REAL,
    buy_now_price REAL,
    minimum_offer REAL,
    
    -- Auction specific
    auction_start DATETIME,
    auction_end DATETIME,
    starting_bid REAL,
    current_bid REAL,
    bid_count INTEGER NOT NULL DEFAULT 0,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'active', 'sold', 'expired', 'cancelled')),
    
    -- Platform data
    platform_listing_id TEXT,
    platform_url TEXT,
    platform_data TEXT, -- JSON blob
    
    -- Performance
    views INTEGER NOT NULL DEFAULT 0,
    watchers INTEGER NOT NULL DEFAULT 0,
    inquiries INTEGER NOT NULL DEFAULT 0,
    offers_received INTEGER NOT NULL DEFAULT 0,
    
    -- Dates
    listed_at DATETIME,
    expires_at DATETIME,
    sold_at DATETIME,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_listings_campaign_id ON marketplace_listings(campaign_id);
CREATE INDEX idx_listings_platform ON marketplace_listings(platform);
CREATE INDEX idx_listings_status ON marketplace_listings(status);

-- ============================================
-- LISTING OFFERS
-- ============================================
CREATE TABLE listing_offers (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    listing_id TEXT NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
    
    -- Offer details
    offer_amount REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    message TEXT,
    
    -- Buyer info
    buyer_name TEXT,
    buyer_email TEXT,
    buyer_platform_id TEXT,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'countered', 'expired', 'withdrawn')),
    counter_amount REAL,
    counter_message TEXT,
    
    -- Dates
    expires_at DATETIME,
    responded_at DATETIME,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_offers_listing_id ON listing_offers(listing_id);
CREATE INDEX idx_offers_status ON listing_offers(status);

-- ============================================
-- PROSPECTS (Potential Buyers)
-- ============================================
CREATE TABLE prospects (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    
    -- Company info
    company_name TEXT NOT NULL,
    company_domain TEXT,
    industry TEXT,
    company_size TEXT,
    annual_revenue TEXT,
    employee_count INTEGER,
    location TEXT,
    
    -- Contact info (encrypted)
    contact_name TEXT,
    contact_title TEXT,
    contact_email_encrypted TEXT,
    contact_phone_encrypted TEXT,
    contact_linkedin TEXT,
    
    -- Research data
    acquisition_history TEXT, -- JSON array
    technology_stack TEXT, -- JSON array
    recent_funding TEXT, -- JSON blob
    news_mentions TEXT, -- JSON array
    social_signals TEXT, -- JSON blob
    
    -- Scoring
    lead_score INTEGER NOT NULL DEFAULT 0,
    fit_score INTEGER NOT NULL DEFAULT 0,
    intent_score INTEGER NOT NULL DEFAULT 0,
    engagement_score INTEGER NOT NULL DEFAULT 0,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'identified' CHECK (status IN (
        'identified', 'researched', 'qualified', 'contacted', 
        'engaged', 'negotiating', 'converted', 'declined'
    )),
    
    -- Source
    source TEXT NOT NULL,
    source_data TEXT, -- JSON blob
    
    -- GDPR compliance
    consent_obtained BOOLEAN NOT NULL DEFAULT FALSE,
    consent_date DATETIME,
    gdpr_data TEXT, -- JSON blob
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_prospects_campaign_id ON prospects(campaign_id);
CREATE INDEX idx_prospects_status ON prospects(status);
CREATE INDEX idx_prospects_lead_score ON prospects(lead_score DESC);

-- ============================================
-- OUTREACH SEQUENCES
-- ============================================
CREATE TABLE outreach_sequences (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    
    -- Sequence details
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
    
    -- Configuration
    steps TEXT NOT NULL, -- JSON array of step configurations
    delay_between_steps INTEGER NOT NULL DEFAULT 24, -- hours
    max_attempts INTEGER NOT NULL DEFAULT 3,
    
    -- Performance
    total_enrolled INTEGER NOT NULL DEFAULT 0,
    total_completed INTEGER NOT NULL DEFAULT 0,
    total_replied INTEGER NOT NULL DEFAULT 0,
    total_converted INTEGER NOT NULL DEFAULT 0,
    
    -- Compliance
    unsubscribe_rate REAL NOT NULL DEFAULT 0,
    bounce_rate REAL NOT NULL DEFAULT 0,
    spam_complaint_rate REAL NOT NULL DEFAULT 0,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sequences_campaign_id ON outreach_sequences(campaign_id);
CREATE INDEX idx_sequences_status ON outreach_sequences(status);

-- ============================================
-- OUTREACH EMAILS
-- ============================================
CREATE TABLE outreach_emails (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    sequence_id TEXT NOT NULL REFERENCES outreach_sequences(id) ON DELETE CASCADE,
    prospect_id TEXT NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
    
    -- Email details
    step_number INTEGER NOT NULL,
    subject TEXT NOT NULL,
    body_html TEXT NOT NULL,
    body_text TEXT NOT NULL,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN (
        'scheduled', 'sent', 'delivered', 'opened', 'clicked', 
        'replied', 'bounced', 'unsubscribed', 'spam'
    )),
    
    -- Scheduling
    scheduled_at DATETIME NOT NULL,
    sent_at DATETIME,
    
    -- Tracking
    opens INTEGER NOT NULL DEFAULT 0,
    clicks INTEGER NOT NULL DEFAULT 0,
    reply_received BOOLEAN NOT NULL DEFAULT FALSE,
    reply_sentiment TEXT,
    
    -- Email service data
    email_provider_id TEXT,
    tracking_data TEXT, -- JSON blob
    
    -- Errors
    error_message TEXT,
    retry_count INTEGER NOT NULL DEFAULT 0,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_emails_sequence_id ON outreach_emails(sequence_id);
CREATE INDEX idx_emails_prospect_id ON outreach_emails(prospect_id);
CREATE INDEX idx_emails_scheduled ON outreach_emails(scheduled_at);
CREATE INDEX idx_emails_status ON outreach_emails(status);

-- ============================================
-- TRANSACTIONS
-- ============================================
CREATE TABLE transactions (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id),
    listing_id TEXT REFERENCES marketplace_listings(id),
    prospect_id TEXT REFERENCES prospects(id),
    
    -- Transaction details
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('direct', 'marketplace', 'auction')),
    sale_price REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    
    -- Status
    status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN (
        'initiated', 'escrow_funded', 'domain_transferred', 
        'completed', 'disputed', 'refunded'
    )),
    
    -- Parties
    seller_id TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_email TEXT NOT NULL,
    buyer_company TEXT,
    
    -- Escrow
    escrow_provider TEXT,
    escrow_transaction_id TEXT,
    escrow_funded_at DATETIME,
    escrow_released_at DATETIME,
    
    -- Domain transfer
    domain_name TEXT NOT NULL,
    transfer_auth_code TEXT,
    transfer_initiated_at DATETIME,
    transfer_completed_at DATETIME,
    
    -- Financials
    platform_fee REAL NOT NULL DEFAULT 0,
    escrow_fee REAL NOT NULL DEFAULT 0,
    net_proceeds REAL NOT NULL DEFAULT 0,
    commission_rate REAL NOT NULL DEFAULT 0.10,
    commission_amount REAL NOT NULL DEFAULT 0,
    
    -- Documents
    invoice_url TEXT,
    contract_url TEXT,
    
    -- Dates
    completed_at DATETIME,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_campaign_id ON transactions(campaign_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at);

-- ============================================
-- ANALYTICS EVENTS
-- ============================================
CREATE TABLE analytics_events (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    
    -- Event details
    event_type TEXT NOT NULL,
    event_category TEXT NOT NULL,
    event_action TEXT NOT NULL,
    event_label TEXT,
    event_value REAL,
    
    -- Source
    source TEXT NOT NULL,
    source_id TEXT,
    platform TEXT,
    
    -- Context
    user_agent TEXT,
    ip_hash TEXT, -- Hashed for privacy
    country TEXT,
    device_type TEXT,
    
    -- Session
    session_id TEXT,
    referrer TEXT,
    
    -- Custom data
    properties TEXT, -- JSON blob
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_campaign_id ON analytics_events(campaign_id);
CREATE INDEX idx_events_type ON analytics_events(event_type);
CREATE INDEX idx_events_created ON analytics_events(created_at);

-- Partition-like index for time-based queries
CREATE INDEX idx_events_campaign_time ON analytics_events(campaign_id, created_at);

-- ============================================
-- CAMPAIGN METRICS (Aggregated)
-- ============================================
CREATE TABLE campaign_metrics (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Traffic
    website_visits INTEGER NOT NULL DEFAULT 0,
    unique_visitors INTEGER NOT NULL DEFAULT 0,
    page_views INTEGER NOT NULL DEFAULT 0,
    avg_session_duration REAL NOT NULL DEFAULT 0,
    bounce_rate REAL NOT NULL DEFAULT 0,
    
    -- Social
    social_impressions INTEGER NOT NULL DEFAULT 0,
    social_engagements INTEGER NOT NULL DEFAULT 0,
    social_clicks INTEGER NOT NULL DEFAULT 0,
    social_shares INTEGER NOT NULL DEFAULT 0,
    
    -- Ads
    ad_impressions INTEGER NOT NULL DEFAULT 0,
    ad_clicks INTEGER NOT NULL DEFAULT 0,
    ad_spend REAL NOT NULL DEFAULT 0,
    ad_conversions INTEGER NOT NULL DEFAULT 0,
    
    -- Marketplace
    listing_views INTEGER NOT NULL DEFAULT 0,
    listing_inquiries INTEGER NOT NULL DEFAULT 0,
    offers_received INTEGER NOT NULL DEFAULT 0,
    
    -- Outreach
    emails_sent INTEGER NOT NULL DEFAULT 0,
    emails_opened INTEGER NOT NULL DEFAULT 0,
    emails_clicked INTEGER NOT NULL DEFAULT 0,
    emails_replied INTEGER NOT NULL DEFAULT 0,
    
    -- ROI
    total_spend REAL NOT NULL DEFAULT 0,
    total_revenue REAL NOT NULL DEFAULT 0,
    roi_percentage REAL NOT NULL DEFAULT 0,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(campaign_id, date)
);

CREATE INDEX idx_metrics_campaign_id ON campaign_metrics(campaign_id);
CREATE INDEX idx_metrics_date ON campaign_metrics(date);

-- ============================================
-- AUDIT LOG
-- ============================================
CREATE TABLE audit_log (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    
    -- Action details
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    
    -- Actor
    actor_id TEXT NOT NULL,
    actor_type TEXT NOT NULL,
    actor_ip TEXT,
    
    -- Changes
    old_values TEXT, -- JSON blob
    new_values TEXT, -- JSON blob
    
    -- Context
    request_id TEXT,
    user_agent TEXT,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_actor ON audit_log(actor_id);
CREATE INDEX idx_audit_created ON audit_log(created_at);

-- ============================================
-- COMPLIANCE RECORDS
-- ============================================
CREATE TABLE compliance_records (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    
    -- Compliance type
    compliance_type TEXT NOT NULL CHECK (compliance_type IN ('gdpr', 'can_spam', 'ccpa', 'marketplace')),
    
    -- Record details
    action TEXT NOT NULL,
    subject_email TEXT,
    subject_id TEXT,
    
    -- Details
    details TEXT, -- JSON blob
    
    -- Verification
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at DATETIME,
    verified_by TEXT,
    
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_compliance_campaign ON compliance_records(campaign_id);
CREATE INDEX idx_compliance_type ON compliance_records(compliance_type);

-- ============================================
-- TRIGGERS
-- ============================================

-- Update timestamps
CREATE TRIGGER update_campaigns_timestamp 
    AFTER UPDATE ON campaigns
BEGIN
    UPDATE campaigns SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_assets_timestamp 
    AFTER UPDATE ON assets
BEGIN
    UPDATE assets SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_social_campaigns_timestamp 
    AFTER UPDATE ON social_campaigns
BEGIN
    UPDATE social_campaigns SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_listings_timestamp 
    AFTER UPDATE ON marketplace_listings
BEGIN
    UPDATE marketplace_listings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_prospects_timestamp 
    AFTER UPDATE ON prospects
BEGIN
    UPDATE prospects SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_transactions_timestamp 
    AFTER UPDATE ON transactions
BEGIN
    UPDATE transactions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
```

---

## 3. Type Definitions

```typescript
// src/types/index.ts
export * from './campaign';
export * from './assets';
export * from './marketplace';
export * from './buyers';
export * from './analytics';

// Common types
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    requestId: string;
    timestamp: string;
    processingTime: number;
  };
}

export interface WebhookPayload {
  event: string;
  timestamp: string;
  data: unknown;
  signature: string;
}
```

```typescript
// src/types/campaign.ts
import { CAMPAIGN_STATUS } from '../config/constants';

export type CampaignStatus = typeof CAMPAIGN_STATUS[keyof typeof CAMPAIGN_STATUS];

export type CampaignType = 'flip' | 'premium' | 'portfolio' | 'auction';

export interface Campaign {
  id: string;
  projectId: string;
  domainName: string;
  campaignType: CampaignType;
  status: CampaignStatus;
  
  // Pricing
  askingPrice: number;
  minAcceptablePrice?: number;
  reservePrice?: number;
  buyNowPrice?: number;
  
  // Budget
  totalBudget: number;
  spentBudget: number;
  dailyBudgetLimit?: number;
  
  // Target audience
  targetIndustries: string[];
  targetCompanySizes: string[];
  targetGeographies: string[];
  targetKeywords: string[];
  
  // Website data
  websiteData: WebsiteData;
  brandAssets?: BrandAssets;
  seoMetadata?: SeoMetadata;
  performanceMetrics?: PerformanceMetrics;
  
  // Dates
  launchDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Metadata
  createdBy: string;
  notes?: string;
  tags: string[];
}

export interface WebsiteData {
  url: string;
  title: string;
  description: string;
  industry: string;
  niche: string;
  features: string[];
  technologies: string[];
  pageCount: number;
  hasEcommerce: boolean;
  hasSubscription: boolean;
  monetization: MonetizationData;
  traffic: TrafficData;
  content: ContentData;
}

export interface MonetizationData {
  model: string;
  revenue?: number;
  revenueFrequency?: string;
  profitMargin?: number;
  customerCount?: number;
  churnRate?: number;
}

export interface TrafficData {
  monthlyVisitors?: number;
  uniqueVisitors?: number;
  pageViews?: number;
  bounceRate?: number;
  avgSessionDuration?: number;
  topCountries?: string[];
  trafficSources?: Record<string, number>;
}

export interface ContentData {
  articles?: number;
  products?: number;
  pages?: number;
  images?: number;
  videos?: number;
  lastUpdated?: Date;
}

export interface BrandAssets {
  logo?: string;
  favicon?: string;
  colorPalette: string[];
  fonts: string[];
  styleGuide?: string;
}

export interface SeoMetadata {
  domainAge?: number;
  domainAuthority?: number;
  backlinks?: number;
  referringDomains?: number;
  organicKeywords?: number;
  organicTraffic?: number;
}

export interface PerformanceMetrics {
  pageSpeedScore?: number;
  mobileScore?: number;
  accessibilityScore?: number;
  seoScore?: number;
  bestPracticesScore?: number;
}

export interface CreateCampaignInput {
  projectId: string;
  domainName: string;
  campaignType: CampaignType;
  askingPrice: number;
  minAcceptablePrice?: number;
  reservePrice?: number;
  buyNowPrice?: number;
  totalBudget: number;
  dailyBudgetLimit?: number;
  targetIndustries?: string[];
  targetCompanySizes?: string[];
  targetGeographies?: string[];
  targetKeywords?: string[];
  websiteData: WebsiteData;
  brandAssets?: BrandAssets;
  seoMetadata?: SeoMetadata;
  performanceMetrics?: PerformanceMetrics;
  notes?: string;
  tags?: string[];
}

export interface UpdateCampaignInput {
  status?: CampaignStatus;
  askingPrice?: number;
  minAcceptablePrice?: number;
  reservePrice?: number;
  buyNowPrice?: number;
  totalBudget?: number;
  dailyBudgetLimit?: number;
  targetIndustries?: string[];
  targetCompanySizes?: string[];
  targetGeographies?: string[];
  targetKeywords?: string[];
  launchDate?: Date;
  endDate?: Date;
  notes?: string;
  tags?: string[];
}

export interface CampaignFilters {
  status?: CampaignStatus | CampaignStatus[];
  campaignType?: CampaignType | CampaignType[];
  minPrice?: number;
  maxPrice?: number;
  createdAfter?: Date;
  createdBefore?: Date;
  tags?: string[];
}
```

```typescript
// src/types/assets.ts
import { ASSET_TYPES } from '../config/constants';

export type AssetType = typeof ASSET_TYPES[keyof typeof ASSET_TYPES];

export interface Asset {
  id: string;
  campaignId: string;
  assetType: AssetType;
  title: string;
  content?: string;
  r2Key?: string;
  fileFormat?: string;
  fileSize?: number;
  version: number;
  isActive: boolean;
  metadata: AssetMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssetMetadata {
  dimensions?: { width: number; height: number };
  duration?: number;
  pageCount?: number;
  wordCount?: number;
  language?: string;
  tone?: string;
  targetAudience?: string;
  keywords?: string[];
  generationPrompt?: string;
  aiModel?: string;
}

export interface PitchDeckConfig {
  includeFinancials: boolean;
  includeTrafficData: boolean;
  includeSeoMetrics: boolean;
  includeCompetitorAnalysis: boolean;
  includeGrowthProjections: boolean;
  style: 'professional' | 'modern' | 'minimal' | 'bold';
  colorScheme?: string[];
  maxPages: number;
}

export interface PitchDeckSlide {
  type: 'cover' | 'overview' | 'problem' | 'solution' | 'market' | 
        'business_model' | 'traction' | 'financials' | 'team' | 
        'roadmap' | 'investment' | 'contact';
  title: string;
  content: PitchDeckContent[];
  notes?: string;
}

export interface PitchDeckContent {
  type: 'text' | 'heading' | 'bullet' | 'image' | 'chart' | 'table' | 'quote';
  content: string | ChartData | TableData;
  style?: Record<string, string>;
}

export interface ChartData {
  type: 'bar' | 'line' | 'pie' | 'area';
  data: { label: string; value: number }[];
  options?: Record<string, unknown>;
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface SocialPostConfig {
  platforms: ('twitter' | 'linkedin' | 'facebook' | 'instagram')[];
  tone: 'professional' | 'casual' | 'enthusiastic' | 'informative';
  includeHashtags: boolean;
  includeEmojis: boolean;
  includeCTA: boolean;
  postCount: number;
  themes: string[];
}

export interface EmailTemplateConfig {
  purpose: 'cold_outreach' | 'follow_up' | 'negotiation' | 'closing';
  tone: 'formal' | 'professional' | 'friendly';
  personalization: 'high' | 'medium' | 'low';
  includeUnsubscribe: boolean;
  sequencePosition?: number;
}

export interface AdCreativeConfig {
  platform: 'google' | 'facebook' | 'linkedin' | 'twitter';
  format: 'image' | 'video' | 'carousel' | 'text';
  dimensions: { width: number; height: number };
  variants: number;
}

export interface GenerateAssetsInput {
  campaignId: string;
  assetTypes: AssetType[];
  pitchDeckConfig?: PitchDeckConfig;
  socialPostConfig?: SocialPostConfig;
  emailTemplateConfig?: EmailTemplateConfig;
  adCreativeConfig?: AdCreativeConfig;
}
```

```typescript
// src/types/marketplace.ts
import { MARKETPLACE_PLATFORMS } from '../config/constants';

export type MarketplacePlatform = typeof MARKETPLACE_PLATFORMS[keyof typeof MARKETPLACE_PLATFORMS];

export type ListingType = 'fixed_price' | 'auction' | 'make_offer';

export type ListingStatus = 'draft' | 'pending' | 'active' | 'sold' | 'expired' | 'cancelled';

export interface MarketplaceListing {
  id: string;
  campaignId: string;
  platform: MarketplacePlatform;
  listingType: ListingType;
  title: string;
  description: string;
  category?: string;
  
  // Pricing
  askingPrice: number;
  reservePrice?: number;
  buyNowPrice?: number;
  minimumOffer?: number;
  
  // Auction
  auctionStart?: Date;
  auctionEnd?: Date;
  startingBid?: number;
  currentBid?: number;
  bidCount: number;
  
  // Status
  status: ListingStatus;
  
  // Platform data
  platformListingId?: string;
  platformUrl?: string;
  platformData?: Record<string, unknown>;
  
  // Performance
  views: number;
  watchers: number;
  inquiries: number;
  offersReceived: number;
  
  // Dates
  listedAt?: Date;
  expiresAt?: Date;
  soldAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListingOffer {
  id: string;
  listingId: string;
  offerAmount: number;
  currency: string;
  message?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPlatformId?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'countered' | 'expired' | 'withdrawn';
  counterAmount?: number;
  counterMessage?: string;
  expiresAt?: Date;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateListingInput {
  campaignId: string;
  platform: MarketplacePlatform;
  listingType: ListingType;
  title?: string;
  description?: string;
  category?: string;
  askingPrice: number;
  reservePrice?: number;
  buyNowPrice?: number;
  minimumOffer?: number;
  auctionDuration?: number; // days
  startingBid?: number;
}

export interface ListingDescription {
  summary: string;
  highlights: string[];
  businessModel: string;
  traffic: string;
  revenue: string;
  technology: string;
  growth: string;
  includes: string[];
}

export interface PlatformCredentials {
  apiKey?: string;
  apiSecret?: string;
  accessToken?: string;
  refreshToken?: string;
  accountId?: string;
  sellerId?: string;
}

export interface MarketplaceSync {
  platform: MarketplacePlatform;
  listingId: string;
  lastSyncAt: Date;
  syncStatus: 'success' | 'failed' | 'pending';
  error?: string;
  changes?: MarketplaceSyncChange[];
}

export interface MarketplaceSyncChange {
  field: string;
  oldValue: unknown;
  newValue: unknown;
  timestamp: Date;
}
```

```typescript
// src/types/buyers.ts
import { PROSPECT_STATUS, OUTREACH_STATUS } from '../config/constants';

export type ProspectStatus = typeof PROSPECT_STATUS[keyof typeof PROSPECT_STATUS];
export type OutreachStatus = typeof OUTREACH_STATUS[keyof typeof OUTREACH_STATUS];

export interface Prospect {
  id: string;
  campaignId: string;
  
  // Company info
  companyName: string;
  companyDomain?: string;
  industry?: string;
  companySize?: string;
  annualRevenue?: string;
  employeeCount?: number;
  location?: string;
  
  // Contact info
  contactName?: string;
  contactTitle?: string;
  contactEmail?: string; // Decrypted
  contactPhone?: string; // Decrypted
  contactLinkedin?: string;
  
  // Research data
  acquisitionHistory: AcquisitionRecord[];
  technologyStack: string[];
  recentFunding?: FundingInfo;
  newsMentions: NewsMention[];
  socialSignals?: SocialSignals;
  
  // Scoring
  leadScore: number;
  fitScore: number;
  intentScore: number;
  engagementScore: number;
  
  // Status
  status: ProspectStatus;
  
  // Source
  source: string;
  sourceData?: Record<string, unknown>;
  
  // GDPR
  consentObtained: boolean;
  consentDate?: Date;
  gdprData?: GdprData;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface AcquisitionRecord {
  company: string;
  domain?: string;
  date?: Date;
  price?: number;
  source: string;
}

export interface FundingInfo {
  round?: string;
  amount?: number;
  date?: Date;
  investors?: string[];
  source: string;
}

export interface NewsMention {
  title: string;
  url: string;
  date: Date;
  source: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  relevance: number;
}

export interface SocialSignals {
  twitterFollowers?: number;
  linkedinFollowers?: number;
  recentActivity?: string[];
  engagement?: number;
}

export interface GdprData {
  legalBasis: string;
  processingPurpose: string;
  dataCategories: string[];
  retentionPeriod: number;
  thirdPartySharing: boolean;
}

export interface LeadScoringCriteria {
  // Fit criteria (0-100)
  industryMatch: number;
  companySizeMatch: number;
  budgetMatch: number;
  geographyMatch: number;
  
  // Intent signals (0-100)
  acquisitionHistory: number;
  recentFunding: number;
  expansionSignals: number;
  
  // Engagement (0-100)
  websiteVisits: number;
  emailEngagement: number;
  socialEngagement: number;
}

export interface OutreachSequence {
  id: string;
  campaignId: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  steps: OutreachStep[];
  delayBetweenSteps: number; // hours
  maxAttempts: number;
  
  // Performance
  totalEnrolled: number;
  totalCompleted: number;
  totalReplied: number;
  totalConverted: number;
  
  // Compliance
  unsubscribeRate: number;
  bounceRate: number;
  spamComplaintRate: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface OutreachStep {
  stepNumber: number;
  type: 'email' | 'linkedin' | 'call';
  templateId?: string;
  subject: string;
  body: string;
  delayHours: number;
  sendTime?: { hour: number; minute: number };
  sendDays?: number[]; // 0 = Sunday
  condition?: OutreachCondition;
}

export interface OutreachCondition {
  type: 'opened' | 'clicked' | 'replied' | 'not_opened' | 'not_replied';
  stepNumber: number;
}

export interface OutreachEmail {
  id: string;
  sequenceId: string;
  prospectId: string;
  stepNumber: number;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  status: OutreachStatus;
  scheduledAt: Date;
  sentAt?: Date;
  opens: number;
  clicks: number;
  replyReceived: boolean;
  replySentiment?: 'positive' | 'neutral' | 'negative';
  emailProviderId?: string;
  trackingData?: Record<string, unknown>;
  errorMessage?: string;
  retryCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BuyerResearchConfig {
  maxProspects: number;
  industries: string[];
  companySizes: string[];
  geographies: string[];
  minAcquisitionHistory: number;
  includeCompetitors: boolean;
  includeFundedStartups: boolean;
  includePrivateEquity: boolean;
  includeStrategicBuyers: boolean;
}

export interface CreateOutreachSequenceInput {
  campaignId: string;
  name: string;
  description?: string;
  steps: Omit<OutreachStep, 'stepNumber'>[];
  delayBetweenSteps?: number;
  maxAttempts?: number;
}
```

```typescript
// src/types/analytics.ts
export interface AnalyticsEvent {
  id: string;
  campaignId: string;
  eventType: string;
  eventCategory: string;
  eventAction: string;
  eventLabel?: string;
  eventValue?: number;
  source: string;
  sourceId?: string;
  platform?: string;
  userAgent?: string;
  ipHash?: string;
  country?: string;
  deviceType?: string;
  sessionId?: string;
  referrer?: string;
  properties?: Record<string, unknown>;
  createdAt: Date;
}

export interface CampaignMetrics {
  id: string;
  campaignId: string;
  date: Date;
  
  // Traffic
  websiteVisits: number;
  uniqueVisitors: number;
  pageViews: number;
  avgSessionDuration: number;
  bounceRate: number;
  
  // Social
  socialImpressions: number;
  socialEngagements: number;
  socialClicks: number;
  socialShares: number;
  
  // Ads
  adImpressions: number;
  adClicks: number;
  adSpend: number;
  adConversions: number;
  
  // Marketplace
  listingViews: number;
  listingInquiries: number;
  offersReceived: number;
  
  // Outreach
  emailsSent: number;
  emailsOpened: number;
  emailsClicked: number;
  emailsReplied: number;
  
  // ROI
  totalSpend: number;
  totalRevenue: number;
  roiPercentage: number;
}

export interface CampaignAnalytics {
  campaign: CampaignSummary;
  metrics: MetricsSummary;
  performance: PerformanceBreakdown;
  funnel: FunnelAnalysis;
  roi: ROIAnalysis;
  recommendations: Recommendation[];
}

export interface CampaignSummary {
  id: string;
  name: string;
  status: string;
  daysActive: number;
  askingPrice: number;
  currentHighestOffer?: number;
}

export interface MetricsSummary {
  totalImpressions: number;
  totalClicks: number;
  totalEngagements: number;
  totalLeads: number;
  totalOffers: number;
  conversionRate: number;
  avgCostPerLead: number;
  avgCostPerOffer: number;
}

export interface PerformanceBreakdown {
  byPlatform: Record<string, PlatformPerformance>;
  byChannel: Record<string, ChannelPerformance>;
  byTimeOfDay: Record<string, number>;
  byDayOfWeek: Record<string, number>;
}

export interface PlatformPerformance {
  impressions: number;
  clicks: number;
  engagements: number;
  conversions: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpa: number;
}

export interface ChannelPerformance {
  visits: number;
  leads: number;
  offers: number;
  conversionRate: number;
}

export interface FunnelAnalysis {
  stages: FunnelStage[];
  dropoffPoints: DropoffPoint[];
  conversionPath: ConversionPath[];
}

export interface FunnelStage {
  name: string;
  count: number;
  percentage: number;
  avgTimeSpent: number;
}

export interface DropoffPoint {
  fromStage: string;
  toStage: string;
  dropoffRate: number;
  count: number;
}

export interface ConversionPath {
  path: string[];
  count: number;
  avgValue: number;
}

export interface ROIAnalysis {
  totalInvestment: number;
  totalReturn: number;
  netProfit: number;
  roiPercentage: number;
  breakEvenPrice: number;
  projectedROI: number;
  
  // Breakdown
  investmentBreakdown: Record<string, number>;
  returnBreakdown: Record<string, number>;
  
  // Projections
  projections: ROIProjection[];
}

export interface ROIProjection {
  scenario: 'conservative' | 'moderate' | 'optimistic';
  projectedSalePrice: number;
  projectedROI: number;
  probability: number;
  timeframe: number; // days
}

export interface Recommendation {
  type: 'budget' | 'targeting' | 'content' | 'timing' | 'platform';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  expectedImpact: string;
  action: string;
}

export interface AnalyticsQuery {
  campaignId: string;
  startDate: Date;
  endDate: Date;
  granularity: 'hour' | 'day' | 'week' | 'month';
  metrics: string[];
  dimensions?: string[];
  filters?: Record<string, unknown>;
}

export interface TimeSeriesData {
  timestamp: Date;
  metrics: Record<string, number>;
}

export interface TrackEventInput {
  campaignId: string;
  eventType: string;
  eventCategory: string;
  eventAction: string;
  eventLabel?: string;
  eventValue?: number;
  source: string;
  sourceId?: string;
  platform?: string;
  properties?: Record<string, unknown>;
}
```

---

## 4. API Routes

```typescript
// src/api/routes/index.ts
import { Hono } from 'hono';
import { Env } from '../../config';
import campaignRoutes from './campaigns';
import assetRoutes from './assets';
import promotionRoutes from './promotion';
import marketplaceRoutes from './marketplace';
import buyerRoutes from './buyers';
import outreachRoutes from './outreach';
import transactionRoutes from './transactions';
import analyticsRoutes from './analytics';
import webhookRoutes from './webhooks';

export const apiRoutes = new Hono<{ Bindings: Env }>();

// Mount routes
apiRoutes.route('/campaigns', campaignRoutes);
apiRoutes.route('/assets', assetRoutes);
apiRoutes.route('/promotion', promotionRoutes);
apiRoutes.route('/marketplace', marketplaceRoutes);
apiRoutes.route('/buyers', buyerRoutes);
apiRoutes.route('/outreach', outreachRoutes);
apiRoutes.route('/transactions', transactionRoutes);
apiRoutes.route('/analytics', analyticsRoutes);
apiRoutes.route('/webhooks', webhookRoutes);

// API info
apiRoutes.get('/', (c) => {
  return c.json({
    name: 'TLD.CAPITAL API',
    version: '1.0.0',
    documentation: 'https://docs.tld.capital/api',
    endpoints: {
      campaigns: '/api/campaigns',
      assets: '/api/assets',
      promotion: '/api/promotion',
      marketplace: '/api/marketplace',
      buyers: '/api/buyers',
      outreach: '/api/outreach',
      transactions: '/api/transactions',
      analytics: '/api/analytics',
    },
  });
});
```

```typescript
// src/api/routes/campaigns.ts
import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { z } from 'zod';
import { Env } from '../../config';
import { CampaignService } from '../../services/campaign/CampaignService';
import { CampaignOrchestrator } from '../../services/campaign/CampaignOrchestrator';

const campaigns = new Hono<{ Bindings: Env }>();

// Validation schemas
const createCampaignSchema = z.object({
  projectId: z.string().min(1),
  domainName: z.string().min(1),
  campaignType: z.enum(['flip', 'premium', 'portfolio', 'auction']),
  askingPrice: z.number().positive(),
  minAcceptablePrice: z.number().positive().optional(),
  reservePrice: z.number().positive().optional(),
  buyNowPrice: z.number().positive().optional(),
  totalBudget: z.number().positive(),
  dailyBudgetLimit: z.number().positive().optional(),
  targetIndustries: z.array(z.string()).optional(),
  targetCompanySizes: z.array(z.string()).optional(),
  targetGeographies: z.array(z.string()).optional(),
  targetKeywords: z.array(z.string()).optional(),
  websiteData: z.object({
    url: z.string().url(),
    title: z.string(),
    description: z.string(),
    industry: z.string(),
    niche: z.string(),
    features: z.array(z.string()),
    technologies: z.array(z.string()),
    pageCount: z.number(),
    hasEcommerce: z.boolean(),
    hasSubscription: z.boolean(),
    monetization: z.object({
      model: z.string(),
      revenue: z.number().optional(),
      revenueFrequency: z.string().optional(),
    }),
    traffic: z.object({
      monthlyVisitors: z.number().optional(),
      uniqueVisitors: z.number().optional(),
    }).optional(),
    content: z.object({
      articles: z.number().optional(),
      products: z.number().optional(),
      pages: z.number().optional(),
    }).optional(),
  }),
  brandAssets: z.object({
    logo: z.string().optional(),
    colorPalette: z.array(z.string()),
    fonts: z.array(z.string()),
  }).optional(),
  seoMetadata: z.object({
    domainAge: z.number().optional(),
    domainAuthority: z.number().optional(),
    backlinks: z.number().optional(),
  }).optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

const updateCampaignSchema = z.object({
  status: z.enum(['draft', 'preparing', 'active', 'paused', 'completed', 'sold']).optional(),
  askingPrice: z.number().positive().optional(),
  minAcceptablePrice: z.number().positive().optional(),
  reservePrice: z.number().positive().optional(),
  buyNowPrice: z.number().positive().optional(),
  totalBudget: z.number().positive().optional(),
  dailyBudgetLimit: z.number().positive().optional(),
  targetIndustries: z.array(z.string()).optional(),
  targetCompanySizes: z.array(z.string()).optional(),
  targetGeographies: z.array(z.string()).optional(),
  targetKeywords: z.array(z.string()).optional(),
  launchDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

// Create campaign
campaigns.post(
  '/',
  validator('json', (value, c) => {
    const result = createCampaignSchema.safeParse(value);
    if (!result.success) {
      return c.json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: result.error.flatten(),
        },
      }, 400);
    }
    return result.data;
  }),
  async (c) => {
    const data = c.req.valid('json');
    const userId = c.get('userId');
    
    const service = new CampaignService(c.env);
    const campaign = await service.create({
      ...data,
      createdBy: userId,
    });
    
    return c.json({
      success: true,
      data: campaign,
    }, 201);
  }
);

// Get all campaigns
campaigns.get('/', async (c) => {
  const { page = '1', limit = '20', status, type, minPrice, maxPrice } = c.req.query();
  
  const service = new CampaignService(c.env);
  const result = await service.list({
    page: parseInt(page),
    limit: Math.min(parseInt(limit), 100),
    filters: {
      status: status?.split(',') as any,
      campaignType: type?.split(',') as any,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    },
  });
  
  return c.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

// Get campaign by ID
campaigns.get('/:id', async (c) => {
  const { id } = c.req.param();
  
  const service = new CampaignService(c.env);
  const campaign = await service.getById(id);
  
  if (!campaign) {
    return c.json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Campaign not found',
      },
    }, 404);
  }
  
  return c.json({
    success: true,
    data: campaign,
  });
});

// Update campaign
campaigns.patch(
  '/:id',
  validator('json', (value, c) => {
    const result = updateCampaignSchema.safeParse(value);
    if (!result.success) {
      return c.json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: result.error.flatten(),
        },
      }, 400);
    }
    return result.data;
  }),
  async (c) => {
    const { id } = c.req.param();
    const data = c.req.valid('json');
    
    const service = new CampaignService(c.env);
    const campaign = await service.update(id, data);
    
    if (!campaign) {
      return c.json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Campaign not found',
        },
      }, 404);
    }
    
    return c.json({
      success: true,
      data: campaign,
    });
  }
);

// Delete campaign
campaigns.delete('/:id', async (c) => {
  const { id } = c.req.param();
  
  const service = new CampaignService(c.env);
  const deleted = await service.delete(id);
  
  if (!deleted) {
    return c.json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Campaign not found',
      },
    }, 404);
  }
  
  return c.json({
    success: true,
    data: { deleted: true },
  });
});

// Generate assets for campaign
campaigns.post('/:id/generate-assets', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const orchestrator = new CampaignOrchestrator(c.env);
  const assets = await orchestrator.generateAssets(id, {
    assetTypes: body.assetTypes || ['pitch_deck', 'social_post', 'email_template'],
    pitchDeckConfig: body.pitchDeckConfig,
    socialPostConfig: body.socialPostConfig,
    emailTemplateConfig: body.emailTemplateConfig,
    adCreativeConfig: body.adCreativeConfig,
  });
  
  return c.json({
    success: true,
    data: assets,
  });
});

// Launch promotion for campaign
campaigns.post('/:id/launch-promotion', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const orchestrator = new CampaignOrchestrator(c.env);
  const result = await orchestrator.launchPromotion(id, {
    platforms: body.platforms || ['twitter', 'linkedin'],
    budget: body.budget,
    schedule: body.schedule,
    targeting: body.targeting,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// List on marketplace
campaigns.post('/:id/list-marketplace', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const orchestrator = new CampaignOrchestrator(c.env);
  const listings = await orchestrator.createMarketplaceListings(id, {
    platforms: body.platforms || ['flippa', 'sedo'],
    listingType: body.listingType || 'fixed_price',
    auctionDuration: body.auctionDuration,
  });
  
  return c.json({
    success: true,
    data: listings,
  });
});

// Research potential buyers
campaigns.post('/:id/research-buyers', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const orchestrator = new CampaignOrchestrator(c.env);
  const prospects = await orchestrator.researchBuyers(id, {
    maxProspects: body.maxProspects || 50,
    industries: body.industries,
    companySizes: body.companySizes,
    geographies: body.geographies,
    includeCompetitors: body.includeCompetitors ?? true,
    includeFundedStartups: body.includeFundedStartups ?? true,
    includePrivateEquity: body.includePrivateEquity ?? true,
    includeStrategicBuyers: body.includeStrategicBuyers ?? true,
  });
  
  return c.json({
    success: true,
    data: prospects,
  });
});

// Initiate outreach
campaigns.post('/:id/initiate-outreach', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const orchestrator = new CampaignOrchestrator(c.env);
  const sequence = await orchestrator.initiateOutreach(id, {
    sequenceName: body.sequenceName || 'Default Sequence',
    prospectIds: body.prospectIds,
    templateType: body.templateType || 'cold_outreach',
    steps: body.steps,
    delayBetweenSteps: body.delayBetweenSteps || 48,
  });
  
  return c.json({
    success: true,
    data: sequence,
  });
});

// Get campaign analytics
campaigns.get('/:id/analytics', async (c) => {
  const { id } = c.req.param();
  const { startDate, endDate, granularity = 'day' } = c.req.query();
  
  const orchestrator = new CampaignOrchestrator(c.env);
  const analytics = await orchestrator.getAnalytics(id, {
    startDate: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    endDate: endDate ? new Date(endDate) : new Date(),
    granularity: granularity as 'hour' | 'day' | 'week' | 'month',
  });
  
  return c.json({
    success: true,
    data: analytics,
  });
});

export default campaigns;
```

```typescript
// src/api/routes/transactions.ts
import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { z } from 'zod';
import { Env } from '../../config';
import { TransactionManager } from '../../services/marketplace/TransactionManager';

const transactions = new Hono<{ Bindings: Env }>();

const createTransactionSchema = z.object({
  campaignId: z.string(),
  listingId: z.string().optional(),
  prospectId: z.string().optional(),
  transactionType: z.enum(['direct', 'marketplace', 'auction']),
  salePrice: z.number().positive(),
  currency: z.string().default('USD'),
  buyerName: z.string(),
  buyerEmail: z.string().email(),
  buyerCompany: z.string().optional(),
  escrowProvider: z.string().optional(),
});

const updateTransactionSchema = z.object({
  status: z.enum([
    'initiated', 'escrow_funded', 'domain_transferred',
    'completed', 'disputed', 'refunded'
  ]).optional(),
  escrowTransactionId: z.string().optional(),
  transferAuthCode: z.string().optional(),
});

// Create transaction
transactions.post(
  '/',
  validator('json', (value, c) => {
    const result = createTransactionSchema.safeParse(value);
    if (!result.success) {
      return c.json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: result.error.flatten(),
        },
      }, 400);
    }
    return result.data;
  }),
  async (c) => {
    const data = c.req.valid('json');
    const userId = c.get('userId');
    
    const manager = new TransactionManager(c.env);
    const transaction = await manager.createTransaction({
      ...data,
      sellerId: userId,
    });
    
    return c.json({
      success: true,
      data: transaction,
    }, 201);
  }
);

// Get transaction by ID
transactions.get('/:id', async (c) => {
  const { id } = c.req.param();
  
  const manager = new TransactionManager(c.env);
  const transaction = await manager.getTransaction(id);
  
  if (!transaction) {
    return c.json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Transaction not found',
      },
    }, 404);
  }
  
  return c.json({
    success: true,
    data: transaction,
  });
});

// Update transaction
transactions.patch(
  '/:id',
  validator('json', (value, c) => {
    const result = updateTransactionSchema.safeParse(value);
    if (!result.success) {
      return c.json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: result.error.flatten(),
        },
      }, 400);
    }
    return result.data;
  }),
  async (c) => {
    const { id } = c.req.param();
    const data = c.req.valid('json');
    
    const manager = new TransactionManager(c.env);
    const transaction = await manager.updateTransaction(id, data);
    
    return c.json({
      success: true,
      data: transaction,
    });
  }
);

// Fund escrow
transactions.post('/:id/fund-escrow', async (c) => {
  const { id } = c.req.param();
  
  const manager = new TransactionManager(c.env);
  const result = await manager.fundEscrow(id);
  
  return c.json({
    success: true,
    data: result,
  });
});

// Initiate domain transfer
transactions.post('/:id/transfer-domain', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const manager = new TransactionManager(c.env);
  const result = await manager.initiateDomainTransfer(id, {
    authCode: body.authCode,
    registrar: body.registrar,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// Complete transaction
transactions.post('/:id/complete', async (c) => {
  const { id } = c.req.param();
  
  const manager = new TransactionManager(c.env);
  const result = await manager.completeTransaction(id);
  
  return c.json({
    success: true,
    data: result,
  });
});

// Dispute transaction
transactions.post('/:id/dispute', async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  
  const manager = new TransactionManager(c.env);
  const result = await manager.disputeTransaction(id, {
    reason: body.reason,
    evidence: body.evidence,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// Get transactions list
transactions.get('/', async (c) => {
  const { page = '1', limit = '20', status, campaignId } = c.req.query();
  
  const manager = new TransactionManager(c.env);
  const result = await manager.listTransactions({
    page: parseInt(page),
    limit: Math.min(parseInt(limit), 100),
    filters: {
      status: status?.split(',') as any,
      campaignId,
    },
  });
  
  return c.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export default transactions;
```

---

## 5. Core Services

```typescript
// src/services/campaign/CampaignService.ts
import { Env } from '../../config';
import { CampaignRepository } from '../../database/repositories/CampaignRepository';
import {
  Campaign,
  CreateCampaignInput,
  UpdateCampaignInput,
  CampaignFilters,
  PaginationParams,
  PaginatedResponse,
} from '../../types';
import { CAMPAIGN_STATUS } from '../../config/constants';

export class CampaignService {
  private repository: CampaignRepository;
  private env: Env;

  constructor(env: Env) {
    this.env = env;
    this.repository = new CampaignRepository(env.DB);
  }

  async create(input: CreateCampaignInput & { createdBy: string }): Promise<Campaign> {
    // Validate unique project ID
    const existing = await this.repository.findByProjectId(input.projectId);
    if (existing) {
      throw new Error('Campaign already exists for this project');
    }

    // Validate pricing logic
    if (input.minAcceptablePrice && input.minAcceptablePrice > input.askingPrice) {
      throw new Error('Minimum acceptable price cannot exceed asking price');
    }

    if (input.reservePrice && input.reservePrice > input.askingPrice) {
      throw new Error('Reserve price cannot exceed asking price');
    }

    const campaign = await this.repository.create({
      ...input,
      status: CAMPAIGN_STATUS.DRAFT,
      spentBudget: 0,
      tags: input.tags || [],
    });

    // Track creation event
    await this.trackEvent(campaign.id, 'campaign_created', {
      campaignType: campaign.campaignType,
      askingPrice: campaign.askingPrice,
      totalBudget: campaign.totalBudget,
    });

    return campaign;
  }

  async getById(id: string): Promise<Campaign | null> {
    return this.repository.findById(id);
  }

  async getByProjectId(projectId: string): Promise<Campaign | null> {
    return this.repository.findByProjectId(projectId);
  }

  async update(id: string, input: UpdateCampaignInput): Promise<Campaign | null> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      return null;
    }

    // Validate status transitions
    if (input.status) {
      this.validateStatusTransition(existing.status, input.status);
    }

    const campaign = await this.repository.update(id, input);

    // Track update event
    await this.trackEvent(id, 'campaign_updated', {
      changes: Object.keys(input),
    });

    return campaign;
  }

  async delete(id: string): Promise<boolean> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      return false;
    }

    // Only allow deletion of draft or completed campaigns
    if (!['draft', 'completed', 'sold'].includes(existing.status)) {
      throw new Error('Cannot delete active campaign');
    }

    return this.repository.delete(id);
  }

  async list(params: {
    page: number;
    limit: number;
    filters?: CampaignFilters;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Campaign>> {
    return this.repository.list(params);
  }

  async updateBudget(id: string, spent: number): Promise<void> {
    const campaign = await this.repository.findById(id);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    const newSpent = campaign.spentBudget + spent;
    
    // Check if budget exceeded
    if (newSpent > campaign.totalBudget) {
      // Pause campaign if budget exceeded
      await this.repository.update(id, {
        spentBudget: newSpent,
        status: CAMPAIGN_STATUS.PAUSED,
      });
      
      await this.trackEvent(id, 'budget_exceeded', {
        totalBudget: campaign.totalBudget,
        spentBudget: newSpent,
      });
    } else {
      await this.repository.update(id, { spentBudget: newSpent });
    }
  }

  async markAsSold(id: string, salePrice: number): Promise<Campaign> {
    const campaign = await this.repository.findById(id);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    const updated = await this.repository.update(id, {
      status: CAMPAIGN_STATUS.SOLD,
    });

    await this.trackEvent(id, 'campaign_sold', {
      askingPrice: campaign.askingPrice,
      salePrice,
      roi: ((salePrice - campaign.spentBudget) / campaign.spentBudget * 100).toFixed(2),
    });

    return updated!;
  }

  private validateStatusTransition(current: string, next: string): void {
    const validTransitions: Record<string, string[]> = {
      draft: ['preparing', 'active'],
      preparing: ['active', 'paused', 'draft'],
      active: ['paused', 'completed', 'sold'],
      paused: ['active', 'completed'],
      completed: ['sold'],
      sold: [],
    };

    if (!validTransitions[current]?.includes(next)) {
      throw new Error(`Invalid status transition from ${current} to ${next}`);
    }
  }

  private async trackEvent(
    campaignId: string,
    eventType: string,
    properties: Record<string, unknown>
  ): Promise<void> {
    await this.env.DB.prepare(`
      INSERT INTO analytics_events (
        id, campaign_id, event_type, event_category, event_action,
        source, properties, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).bind(
      crypto.randomUUID(),
      campaignId,
      eventType,
      'campaign',
      eventType,
      'system',
      JSON.stringify(properties)
    ).run();
  }
}
```

```typescript
// src/services/campaign/CampaignOrchestrator.ts
import { Env } from '../../config';
import { CampaignService } from './CampaignService';
import { AssetGenerationEngine } from '../assets/AssetGenerationEngine';
import { PromotionService } from '../promotion/PromotionService';
import { MarketplaceHub } from '../marketplace/MarketplaceHub';
import { BuyerIntelligenceEngine } from '../buyers/BuyerIntelligenceEngine';
import { OutreachManager } from '../buyers/OutreachManager';
import { AnalyticsService } from '../analytics/AnalyticsService';
import {
  Campaign,
  GenerateAssetsInput,
  Asset,
  MarketplaceListing,
  Prospect,
  OutreachSequence,
  CampaignAnalytics,
} from '../../types';
import { CAMPAIGN_STATUS } from '../../config/constants';

export class CampaignOrchestrator {
  private campaignService: CampaignService;
  private assetEngine: AssetGenerationEngine;
  private promotionService: PromotionService;
  private marketplaceHub: MarketplaceHub;
  private buyerIntelligence: BuyerIntelligenceEngine;
  private outreachManager: OutreachManager;
  private analyticsService: AnalyticsService;

  constructor(private env: Env) {
    this.campaignService = new CampaignService(env);
    this.assetEngine = new AssetGenerationEngine(env);
    this.promotionService = new PromotionService(env);
    this.marketplaceHub = new MarketplaceHub(env);
    this.buyerIntelligence = new BuyerIntelligenceEngine(env);
    this.outreachManager = new OutreachManager(env);
    this.analyticsService = new AnalyticsService(env);
  }

  /**
   * Full campaign launch orchestration
   * Target: < 10 minutes execution time
   */
  async launchCampaign(campaignId: string, options: {
    generateAssets?: boolean;
    launchPromotion?: boolean;
    createListings?: boolean;
    researchBuyers?: boolean;
    initiateOutreach?: boolean;
  } = {}): Promise<{
    campaign: Campaign;
    assets?: Asset[];
    listings?: MarketplaceListing[];
    prospects?: Prospect[];
    sequence?: OutreachSequence;
  }> {
    const startTime = Date.now();
    const results: any = {};

    // Update status to preparing
    await this.campaignService.update(campaignId, {
      status: CAMPAIGN_STATUS.PREPARING,
    });

    try {
      // Get campaign data
      const campaign = await this.campaignService.getById(campaignId);
      if (!campaign) {
        throw new Error('Campaign not found');
      }
      results.campaign = campaign;

      // Run tasks in parallel where possible
      const tasks: Promise<void>[] = [];

      if (options.generateAssets !== false) {
        tasks.push(
          this.generateAssets(campaignId, {
            assetTypes: ['pitch_deck', 'social_post', 'email_template'],
          }).then(assets => { results.assets = assets; })
        );
      }

      if (options.researchBuyers !== false) {
        tasks.push(
          this.researchBuyers(campaignId, {
            maxProspects: 50,
            industries: campaign.targetIndustries,
            companySizes: campaign.targetCompanySizes,
            geographies: campaign.targetGeographies,
          }).then(prospects => { results.prospects = prospects; })
        );
      }

      // Wait for initial tasks
      await Promise.all(tasks);

      // Sequential tasks that depend on assets
      if (options.createListings !== false) {
        results.listings = await this.createMarketplaceListings(campaignId, {
          platforms: ['flippa', 'sedo'],
          listingType: campaign.campaignType === 'auction' ? 'auction' : 'fixed_price',
        });
      }

      if (options.launchPromotion !== false && results.assets) {
        await this.launchPromotion(campaignId, {
          platforms: ['twitter', 'linkedin'],
          budget: campaign.dailyBudgetLimit || campaign.totalBudget * 0.1,
        });
      }

      if (options.initiateOutreach !== false && results.prospects?.length > 0) {
        results.sequence = await this.initiateOutreach(campaignId, {
          sequenceName: 'Automated Launch Sequence',
          prospectIds: results.prospects.slice(0, 25).map((p: Prospect) => p.id),
        });
      }

      // Update status to active
      await this.campaignService.update(campaignId, {
        status: CAMPAIGN_STATUS.ACTIVE,
        launchDate: new Date(),
      });

      // Log timing
      const duration = Date.now() - startTime;
      console.log(`Campaign ${campaignId} launched in ${duration}ms`);

      // Verify < 10 minute requirement
      if (duration > 600000) {
        console.warn(`Campaign launch exceeded 10 minute target: ${duration}ms`);
      }

      return results;
    } catch (error) {
      // Rollback on failure
      await this.campaignService.update(campaignId, {
        status: CAMPAIGN_STATUS.DRAFT,
      });
      throw error;
    }
  }

  async generateAssets(
    campaignId: string,
    config: Omit<GenerateAssetsInput, 'campaignId'>
  ): Promise<Asset[]> {
    const campaign = await this.campaignService.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    return this.assetEngine.generateAll({
      campaignId,
      campaign,
      ...config,
    });
  }

  async launchPromotion(
    campaignId: string,
    options: {
      platforms?: string[];
      budget?: number;
      schedule?: any;
      targeting?: any;
    }
  ): Promise<{
    socialCampaigns: any[];
    adCampaigns: any[];
  }> {
    const campaign = await this.campaignService.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    return this.promotionService.launch(campaign, options);
  }

  async createMarketplaceListings(
    campaignId: string,
    options: {
      platforms?: string[];
      listingType?: 'fixed_price' | 'auction' | 'make_offer';
      auctionDuration?: number;
    }
  ): Promise<MarketplaceListing[]> {
    const campaign = await this.campaignService.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    return this.marketplaceHub.createListings(campaign, options);
  }

  async researchBuyers(
    campaignId: string,
    config: {
      maxProspects?: number;
      industries?: string[];
      companySizes?: string[];
      geographies?: string[];
      minAcquisitionHistory?: number;
      includeCompetitors?: boolean;
      includeFundedStartups?: boolean;
      includePrivateEquity?: boolean;
      includeStrategicBuyers?: boolean;
    }
  ): Promise<Prospect[]> {
    const campaign = await this.campaignService.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    return this.buyerIntelligence.researchBuyers(campaign, config);
  }

  async initiateOutreach(
    campaignId: string,
    options: {
      sequenceName?: string;
      prospectIds?: string[];
      templateType?: string;
      steps?: any[];
      delayBetweenSteps?: number;
    }
  ): Promise<OutreachSequence> {
    const campaign = await this.campaignService.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    return this.outreachManager.createAndLaunchSequence(campaign, options);
  }

  async getAnalytics(
    campaignId: string,
    options: {
      startDate: Date;
      endDate: Date;
      granularity?: 'hour' | 'day' | 'week' | 'month';
    }
  ): Promise<CampaignAnalytics> {
    const campaign = await this.campaignService.getById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    return this.analyticsService.getCampaignAnalytics(campaign, options);
  }
}
```

---

## 6. Asset Generation Engine

```typescript
// src/services/assets/AssetGenerationEngine.ts
import { Env } from '../../config';
import { OpenRouterClient } from '../ai/OpenRouterClient';
import { PitchDeckGenerator } from './PitchDeckGenerator';
import { MarketingContentGenerator } from './MarketingContentGenerator';
import { AssetRepository } from '../../database/repositories/AssetRepository';
import {
  Asset,
  Campaign,
  GenerateAssetsInput,
  PitchDeckConfig,
  SocialPostConfig,
  EmailTemplateConfig,
  AdCreativeConfig,
} from '../../types';
import { ASSET_TYPES } from '../../config/constants';

export class AssetGenerationEngine {
  private ai: OpenRouterClient;
  private pitchDeckGenerator: PitchDeckGenerator;
  private contentGenerator: MarketingContentGenerator;
  private repository: AssetRepository;

  constructor(private env: Env) {
    this.ai = new OpenRouterClient(env);
    this.pitchDeckGenerator = new PitchDeckGenerator(env);
    this.contentGenerator = new MarketingContentGenerator(env);
    this.repository = new AssetRepository(env.DB);
  }

  async generateAll(input: GenerateAssetsInput & { campaign: Campaign }): Promise<Asset[]> {
    const { campaign, assetTypes } = input;
    const assets: Asset[] = [];

    const tasks = assetTypes.map(async (type) => {
      switch (type) {
        case ASSET_TYPES.PITCH_DECK:
          return this.generatePitchDeck(campaign, input.pitchDeckConfig);
        case ASSET_TYPES.SOCIAL_POST:
          return this.generateSocialPosts(campaign, input.socialPostConfig);
        case ASSET_TYPES.EMAIL_TEMPLATE:
          return this.generateEmailTemplates(campaign, input.emailTemplateConfig);
        case ASSET_TYPES.AD_CREATIVE:
          return this.generateAdCreatives(campaign, input.adCreativeConfig);
        default:
          return null;
      }
    });

    const results = await Promise.all(tasks);
    results.forEach(result => {
      if (result) {
        if (Array.isArray(result)) {
          assets.push(...result);
        } else {
          assets.push(result);
        }
      }
    });

    return assets;
  }

  async generatePitchDeck(
    campaign: Campaign,
    config?: PitchDeckConfig
  ): Promise<Asset> {
    const defaultConfig: PitchDeckConfig = {
      includeFinancials: true,
      includeTrafficData: true,
      includeSeoMetrics: true,
      includeCompetitorAnalysis: true,
      includeGrowthProjections: true,
      style: 'professional',
      maxPages: 15,
      ...config,
    };

    const pitchDeck = await this.pitchDeckGenerator.generate(campaign, defaultConfig);

    // Store PDF in R2
    const r2Key = `campaigns/${campaign.id}/pitch-deck-v${Date.now()}.pdf`;
    await this.env.STORAGE.put(r2Key, pitchDeck.pdfBuffer, {
      httpMetadata: {
        contentType: 'application/pdf',
      },
    });

    // Save asset record
    const asset = await this.repository.create({
      campaignId: campaign.id,
      assetType: ASSET_TYPES.PITCH_DECK,
      title: `${campaign.domainName} Investment Pitch`,
      r2Key,
      fileFormat: 'pdf',
      fileSize: pitchDeck.pdfBuffer.byteLength,
      metadata: {
        pageCount: pitchDeck.slideCount,
        style: defaultConfig.style,
        generationPrompt: pitchDeck.prompt,
        aiModel: 'claude-3-opus',
      },
    });

    return asset;
  }

  async generateSocialPosts(
    campaign: Campaign,
    config?: SocialPostConfig
  ): Promise<Asset[]> {
    const defaultConfig: SocialPostConfig = {
      platforms: ['twitter', 'linkedin'],
      tone: 'professional',
      includeHashtags: true,
      includeEmojis: false,
      includeCTA: true,
      postCount: 10,
      themes: ['value_proposition', 'urgency', 'social_proof', 'benefits'],
      ...config,
    };

    const posts = await this.contentGenerator.generateSocialPosts(campaign, defaultConfig);

    const assets: Asset[] = [];
    for (const post of posts) {
      const asset = await this.repository.create({
        campaignId: campaign.id,
        assetType: ASSET_TYPES.SOCIAL_POST,
        title: `${post.platform} - ${post.theme}`,
        content: JSON.stringify(post),
        metadata: {
          platform: post.platform,
          theme: post.theme,
          hashtags: post.hashtags,
          characterCount: post.content.length,
        },
      });
      assets.push(asset);
    }

    return assets;
  }

  async generateEmailTemplates(
    campaign: Campaign,
    config?: EmailTemplateConfig
  ): Promise<Asset[]> {
    const templates = await this.contentGenerator.generateEmailTemplates(campaign, {
      purposes: ['cold_outreach', 'follow_up', 'negotiation', 'closing'],
      tone: config?.tone || 'professional',
      personalization: config?.personalization || 'high',
      includeUnsubscribe: true,
    });

    const assets: Asset[] = [];
    for (const template of templates) {
      const asset = await this.repository.create({
        campaignId: campaign.id,
        assetType: ASSET_TYPES.EMAIL_TEMPLATE,
        title: `Email: ${template.purpose}`,
        content: JSON.stringify(template),
        metadata: {
          purpose: template.purpose,
          subject: template.subject,
          wordCount: template.body.split(' ').length,
          personalizationVariables: template.variables,
        },
      });
      assets.push(asset);
    }

    return assets;
  }

  async generateAdCreatives(
    campaign: Campaign,
    config?: AdCreativeConfig
  ): Promise<Asset[]> {
    const creatives = await this.contentGenerator.generateAdCreatives(campaign, {
      platforms: ['google', 'facebook', 'linkedin'],
      formats: ['text', 'image'],
      variants: 3,
      ...config,
    });

    const assets: Asset[] = [];
    for (const creative of creatives) {
      const asset = await this.repository.create({
        campaignId: campaign.id,
        assetType: ASSET_TYPES.AD_CREATIVE,
        title: `${creative.platform} Ad - ${creative.format}`,
        content: JSON.stringify(creative),
        metadata: {
          platform: creative.platform,
          format: creative.format,
          dimensions: creative.dimensions,
          variant: creative.variant,
        },
      });
      assets.push(asset);
    }

    return assets;
  }
}
```

```typescript
// src/services/assets/PitchDeckGenerator.ts
import { Env } from '../../config';
import { OpenRouterClient } from '../ai/OpenRouterClient';
import {
  Campaign,
  PitchDeckConfig,
  PitchDeckSlide,
} from '../../types';

export class PitchDeckGenerator {
  private ai: OpenRouterClient;

  constructor(private env: Env) {
    this.ai = new OpenRouterClient(env);
  }

  async generate(
    campaign: Campaign,
    config: PitchDeckConfig
  ): Promise<{ pdfBuffer: ArrayBuffer; slideCount: number; prompt: string }> {
    // Generate slide content with AI
    const slides = await this.generateSlides(campaign, config);

    // Generate PDF (using a PDF generation library)
    const pdfBuffer = await this.renderToPdf(slides, campaign, config);

    return {
      pdfBuffer,
      slideCount: slides.length,
      prompt: this.buildPrompt(campaign, config),
    };
  }

  private async generateSlides(
    campaign: Campaign,
    config: PitchDeckConfig
  ): Promise<PitchDeckSlide[]> {
    const prompt = this.buildPrompt(campaign, config);

    const response = await this.ai.chat({
      model: 'anthropic/claude-3-opus',
      messages: [
        {
          role: 'system',
          content: `You are an expert pitch deck creator specializing in website and domain acquisitions. 
Create compelling, data-driven presentations that highlight value and growth potential.
Output slides as JSON array following the PitchDeckSlide schema.`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result.slides;
  }

  private buildPrompt(campaign: Campaign, config: PitchDeckConfig): string {
    const { websiteData, seoMetadata, performanceMetrics } = campaign;

    return `Create a ${config.style} pitch deck for the sale of ${campaign.domainName}.

**Website Overview:**
- URL: ${websiteData.url}
- Industry: ${websiteData.industry}
- Niche: ${websiteData.niche}
- Title: ${websiteData.title}
- Description: ${websiteData.description}

**Key Features:**
${websiteData.features.map(f => `- ${f}`).join('\n')}

**Technology Stack:**
${websiteData.technologies.map(t => `- ${t}`).join('\n')}

**Monetization:**
- Model: ${websiteData.monetization.model}
${websiteData.monetization.revenue ? `- Monthly Revenue: $${websiteData.monetization.revenue}` : ''}
${websiteData.monetization.profitMargin ? `- Profit Margin: ${websiteData.monetization.profitMargin}%` : ''}

${config.includeTrafficData && websiteData.traffic ? `
**Traffic Metrics:**
- Monthly Visitors: ${websiteData.traffic.monthlyVisitors?.toLocaleString()}
- Unique Visitors: ${websiteData.traffic.uniqueVisitors?.toLocaleString()}
- Bounce Rate: ${websiteData.traffic.bounceRate}%
` : ''}

${config.includeSeoMetrics && seoMetadata ? `
**SEO Metrics:**
- Domain Age: ${seoMetadata.domainAge} years
- Domain Authority: ${seoMetadata.domainAuthority}
- Backlinks: ${seoMetadata.backlinks?.toLocaleString()}
- Organic Keywords: ${seoMetadata.organicKeywords?.toLocaleString()}
` : ''}

**Asking Price:** $${campaign.askingPrice.toLocaleString()}
${campaign.buyNowPrice ? `**Buy Now Price:** $${campaign.buyNowPrice.toLocaleString()}` : ''}

**Required Slides:**
1. Cover slide with compelling hook
2. Executive summary
3. Problem/Opportunity
4. Solution/Value proposition
5. Market size and potential
${config.includeFinancials ? '6. Revenue model and financials\n7. Financial projections' : ''}
${config.includeTrafficData ? '8. Traffic and engagement metrics' : ''}
${config.includeSeoMetrics ? '9. SEO and organic growth potential' : ''}
${config.includeCompetitorAnalysis ? '10. Competitive landscape' : ''}
${config.includeGrowthProjections ? '11. Growth opportunities and roadmap' : ''}
12. Investment terms and next steps
13. Contact information

Generate ${config.maxPages} slides maximum in a ${config.style} tone.
Include specific data points, projections, and compelling visuals descriptions.`;
  }

  private async renderToPdf(
    slides: PitchDeckSlide[],
    campaign: Campaign,
    config: PitchDeckConfig
  ): Promise<ArrayBuffer> {
    // PDF generation implementation
    // Using a library like pdf-lib or pdfmake
    
    // For now, return a placeholder
    // In production, this would generate an actual PDF
    const pdfContent = JSON.stringify({ slides, campaign: campaign.id });
    return new TextEncoder().encode(pdfContent).buffer;
  }
}
```

```typescript
// src/services/assets/MarketingContentGenerator.ts
import { Env } from '../../config';
import { OpenRouterClient } from '../ai/OpenRouterClient';
import { Campaign, SocialPostConfig } from '../../types';

interface SocialPost {
  platform: string;
  theme: string;
  content: string;
  hashtags: string[];
  mediaPrompt?: string;
}

interface EmailTemplate {
  purpose: string;
  subject: string;
  body: string;
  bodyHtml: string;
  variables: string[];
}

interface AdCreative {
  platform: string;
  format: string;
  headline: string;
  description: string;
  callToAction: string;
  dimensions?: { width: number; height: number };
  variant: number;
}

export class MarketingContentGenerator {
  private ai: OpenRouterClient;

  constructor(private env: Env) {
    this.ai = new OpenRouterClient(env);
  }

  async generateSocialPosts(
    campaign: Campaign,
    config: SocialPostConfig
  ): Promise<SocialPost[]> {
    const posts: SocialPost[] = [];

    for (const platform of config.platforms) {
      for (const theme of config.themes) {
        const count = Math.ceil(config.postCount / (config.platforms.length * config.themes.length));
        
        const response = await this.ai.chat({
          model: 'anthropic/claude-3-sonnet',
          messages: [
            {
              role: 'system',
              content: `You are an expert social media marketer specializing in domain and website sales.
Create engaging posts that drive traffic and generate leads.
Adapt content for ${platform} character limits and best practices.`,
            },
            {
              role: 'user',
              content: this.buildSocialPrompt(campaign, platform, theme, config, count),
            },
          ],
          response_format: { type: 'json_object' },
        });

        const result = JSON.parse(response.choices[0].message.content);
        posts.push(...result.posts.map((p: any) => ({
          platform,
          theme,
          content: p.content,
          hashtags: p.hashtags || [],
          mediaPrompt: p.mediaPrompt,
        })));
      }
    }

    return posts;
  }

  async generateEmailTemplates(
    campaign: Campaign,
    config: {
      purposes: string[];
      tone: string;
      personalization: string;
      includeUnsubscribe: boolean;
    }
  ): Promise<EmailTemplate[]> {
    const templates: EmailTemplate[] = [];

    for (const purpose of config.purposes) {
      const response = await this.ai.chat({
        model: 'anthropic/claude-3-opus',
        messages: [
          {
            role: 'system',
            content: `You are an expert B2B email copywriter specializing in M&A and domain acquisitions.
Create compelling, personalized emails that drive responses.
Follow CAN-SPAM compliance guidelines.`,
          },
          {
            role: 'user',
            content: this.buildEmailPrompt(campaign, purpose, config),
          },
        ],
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(response.choices[0].message.content);
      templates.push({
        purpose,
        subject: result.subject,
        body: result.bodyText,
        bodyHtml: result.bodyHtml,
        variables: result.variables || [],
      });
    }

    return templates;
  }

  async generateAdCreatives(
    campaign: Campaign,
    config: {
      platforms: string[];
      formats: string[];
      variants: number;
    }
  ): Promise<AdCreative[]> {
    const creatives: AdCreative[] = [];

    for (const platform of config.platforms) {
      for (const format of config.formats) {
        for (let variant = 1; variant <= config.variants; variant++) {
          const response = await this.ai.chat({
            model: 'anthropic/claude-3-sonnet',
            messages: [
              {
                role: 'system',
                content: `You are an expert digital advertising copywriter.
Create high-converting ad copy for ${platform} ${format} ads.
Follow platform-specific guidelines and character limits.`,
              },
              {
                role: 'user',
                content: this.buildAdPrompt(campaign, platform, format, variant),
              },
            ],
            response_format: { type: 'json_object' },
          });

          const result = JSON.parse(response.choices[0].message.content);
          creatives.push({
            platform,
            format,
            headline: result.headline,
            description: result.description,
            callToAction: result.callToAction,
            dimensions: result.dimensions,
            variant,
          });
        }
      }
    }

    return creatives;
  }

  private buildSocialPrompt(
    campaign: Campaign,
    platform: string,
    theme: string,
    config: SocialPostConfig,
    count: number
  ): string {
    const characterLimits: Record<string, number> = {
      twitter: 280,
      linkedin: 3000,
      facebook: 500,
      instagram: 2200,
    };

    return `Create ${count} ${platform} posts for selling ${campaign.domainName}.

**Website:** ${campaign.websiteData.url}
**Industry:** ${campaign.websiteData.industry}
**Value Proposition:** ${campaign.websiteData.description}
**Asking Price:** $${campaign.askingPrice.toLocaleString()}

**Theme:** ${theme}
**Tone:** ${config.tone}
**Character Limit:** ${characterLimits[platform]}
${config.includeHashtags ? '**Include relevant hashtags**' : ''}
${config.includeEmojis ? '**Include appropriate emojis**' : ''}
${config.includeCTA ? '**Include clear call-to-action**' : ''}

Output as JSON: { "posts": [{ "content": "...", "hashtags": [...], "mediaPrompt": "..." }] }`;
  }

  private buildEmailPrompt(
    campaign: Campaign,
    purpose: string,
    config: { tone: string; personalization: string; includeUnsubscribe: boolean }
  ): string {
    const purposeInstructions: Record<string, string> = {
      cold_outreach: 'Initial contact with potential buyer. Focus on value proposition and relevance to their business.',
      follow_up: 'Follow up after initial contact. Reference previous communication and provide additional value.',
      negotiation: 'During negotiation phase. Address concerns and highlight key benefits.',
      closing: 'Final push to close the deal. Create urgency and reinforce value.',
    };

    return `Create a ${purpose} email template for selling ${campaign.domainName}.

**Purpose:** ${purposeInstructions[purpose]}
**Tone:** ${config.tone}
**Personalization Level:** ${config.personalization}

**Website Details:**
- URL: ${campaign.websiteData.url}
- Industry: ${campaign.websiteData.industry}
- Description: ${campaign.websiteData.description}
- Key Features: ${campaign.websiteData.features.slice(0, 5).join(', ')}

**Pricing:**
- Asking Price: $${campaign.askingPrice.toLocaleString()}
${campaign.buyNowPrice ? `- Buy Now: $${campaign.buyNowPrice.toLocaleString()}` : ''}

**Personalization Variables to include:**
- {{company_name}} - Prospect's company name
- {{contact_name}} - Contact's first name
- {{industry}} - Their industry
- {{relevant_benefit}} - Benefit most relevant to them

${config.includeUnsubscribe ? 'Include CAN-SPAM compliant unsubscribe link.' : ''}

Output as JSON: {
  "subject": "...",
  "bodyText": "...",
  "bodyHtml": "...",
  "variables": ["company_name", "contact_name", ...]
}`;
  }

  private buildAdPrompt(
    campaign: Campaign,
    platform: string,
    format: string,
    variant: number
  ): string {
    const platformSpecs: Record<string, { headline: number; description: number }> = {
      google: { headline: 30, description: 90 },
      facebook: { headline: 40, description: 125 },
      linkedin: { headline: 70, description: 100 },
      twitter: { headline: 50, description: 200 },
    };

    const specs = platformSpecs[platform];

    return `Create a ${platform} ${format} ad (variant ${variant}) for selling ${campaign.domainName}.

**Website:** ${campaign.websiteData.url}
**Industry:** ${campaign.websiteData.industry}
**Value Proposition:** ${campaign.websiteData.description}
**Asking Price:** $${campaign.askingPrice.toLocaleString()}

**Character Limits:**
- Headline: ${specs.headline} characters
- Description: ${specs.description} characters

**Variant Focus:**
${variant === 1 ? 'Value proposition and benefits' : ''}
${variant === 2 ? 'Urgency and scarcity' : ''}
${variant === 3 ? 'Social proof and credibility' : ''}

Output as JSON: {
  "headline": "...",
  "description": "...",
  "callToAction": "...",
  "dimensions": { "width": 1200, "height": 628 }
}`;
  }
}
```

---

## 7. Marketplace Integration Hub

```typescript
// src/services/marketplace/MarketplaceHub.ts
import { Env } from '../../config';
import { ListingManager } from './ListingManager';
import { FlippaAdapter } from './platforms/FlippaAdapter';
import { SedoAdapter } from './platforms/SedoAdapter';
import { GoDaddyAdapter } from './platforms/GoDaddyAdapter';
import { AfternicAdapter } from './platforms/AfternicAdapter';
import { ListingRepository } from '../../database/repositories/ListingRepository';
import {
  Campaign,
  MarketplaceListing,
  CreateListingInput,
  MarketplacePlatform,
} from '../../types';
import { MARKETPLACE_PLATFORMS } from '../../config/constants';

export class MarketplaceHub {
  private listingManager: ListingManager;
  private adapters: Map<MarketplacePlatform, PlatformAdapter>;
  private repository: ListingRepository;

  constructor(private env: Env) {
    this.listingManager = new ListingManager(env);
    this.repository = new ListingRepository(env.DB);
    
    this.adapters = new Map([
      [MARKETPLACE_PLATFORMS.FLIPPA, new FlippaAdapter(env)],
      [MARKETPLACE_PLATFORMS.SEDO, new SedoAdapter(env)],
      [MARKETPLACE_PLATFORMS.GODADDY, new GoDaddyAdapter(env)],
      [MARKETPLACE_PLATFORMS.AFTERNIC, new AfternicAdapter(env)],
    ]);
  }

  async createListings(
    campaign: Campaign,
    options: {
      platforms?: string[];
      listingType?: 'fixed_price' | 'auction' | 'make_offer';
      auctionDuration?: number;
    }
  ): Promise<MarketplaceListing[]> {
    const platforms = options.platforms || Object.values(MARKETPLACE_PLATFORMS);
    const listings: MarketplaceListing[] = [];

    // Generate optimized listing content
    const listingContent = await this.listingManager.generateListingContent(campaign);

    for (const platform of platforms) {
      try {
        const adapter = this.adapters.get(platform as MarketplacePlatform);
        if (!adapter) {
          console.warn(`No adapter for platform: ${platform}`);
          continue;
        }

        // Create listing in database
        const listing = await this.repository.create({
          campaignId: campaign.id,
          platform: platform as MarketplacePlatform,
          listingType: options.listingType || 'fixed_price',
          title: listingContent.title,
          description: listingContent.description,
          category: listingContent.category,
          askingPrice: campaign.askingPrice,
          reservePrice: campaign.reservePrice,
          buyNowPrice: campaign.buyNowPrice,
          minimumOffer: campaign.minAcceptablePrice,
          auctionDuration: options.auctionDuration,
        });

        // Submit to platform
        const platformResult = await adapter.createListing({
          ...listing,
          websiteData: campaign.websiteData,
          seoMetadata: campaign.seoMetadata,
          brandAssets: campaign.brandAssets,
        });

        // Update with platform data
        const updatedListing = await this.repository.update(listing.id, {
          platformListingId: platformResult.listingId,
          platformUrl: platformResult.url,
          platformData: platformResult.data,
          status: 'active',
          listedAt: new Date(),
        });

        listings.push(updatedListing!);

        // Track event
        await this.trackListingEvent(campaign.id, platform, 'listing_created', {
          listingId: listing.id,
          platformListingId: platformResult.listingId,
        });
      } catch (error) {
        console.error(`Failed to create listing on ${platform}:`, error);
        // Continue with other platforms
      }
    }

    return listings;
  }

  async syncListings(campaignId: string): Promise<void> {
    const listings = await this.repository.findByCampaignId(campaignId);

    for (const listing of listings) {
      if (listing.status !== 'active') continue;

      try {
        const adapter = this.adapters.get(listing.platform);
        if (!adapter || !listing.platformListingId) continue;

        const platformData = await adapter.getListingStatus(listing.platformListingId);

        await this.repository.update(listing.id, {
          views: platformData.views,
          watchers: platformData.watchers,
          inquiries: platformData.inquiries,
          offersReceived: platformData.offers?.length || 0,
          currentBid: platformData.currentBid,
          bidCount: platformData.bidCount,
          status: platformData.status,
          platformData: platformData,
        });

        // Process new offers
        if (platformData.offers) {
          for (const offer of platformData.offers) {
            await this.processOffer(listing.id, offer);
          }
        }
      } catch (error) {
        console.error(`Failed to sync listing ${listing.id}:`, error);
      }
    }
  }

  async updateListing(
    listingId: string,
    updates: Partial<CreateListingInput>
  ): Promise<MarketplaceListing | null> {
    const listing = await this.repository.findById(listingId);
    if (!listing) return null;

    // Update in database
    const updated = await this.repository.update(listingId, updates);

    // Update on platform
    if (listing.platformListingId) {
      const adapter = this.adapters.get(listing.platform);
      if (adapter) {
        await adapter.updateListing(listing.platformListingId, updates);
      }
    }

    return updated;
  }

  async cancelListing(listingId: string): Promise<boolean> {
    const listing = await this.repository.findById(listingId);
    if (!listing) return false;

    // Cancel on platform
    if (listing.platformListingId) {
      const adapter = this.adapters.get(listing.platform);
      if (adapter) {
        await adapter.cancelListing(listing.platformListingId);
      }
    }

    // Update status
    await this.repository.update(listingId, { status: 'cancelled' });

    return true;
  }

  async respondToOffer(
    offerId: string,
    response: 'accept' | 'reject' | 'counter',
    counterAmount?: number,
    message?: string
  ): Promise<void> {
    const offer = await this.repository.getOffer(offerId);
    if (!offer) throw new Error('Offer not found');

    const listing = await this.repository.findById(offer.listingId);
    if (!listing) throw new Error('Listing not found');

    // Respond on platform
    const adapter = this.adapters.get(listing.platform);
    if (adapter && listing.platformListingId) {
      await adapter.respondToOffer(listing.platformListingId, offer.id, {
        response,
        counterAmount,
        message,
      });
    }

    // Update offer
    await this.repository.updateOffer(offerId, {
      status: response === 'accept' ? 'accepted' : 
              response === 'reject' ? 'rejected' : 'countered',
      counterAmount,
      counterMessage: message,
      respondedAt: new Date(),
    });

    // If accepted, mark listing
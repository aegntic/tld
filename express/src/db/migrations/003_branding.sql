-- TLD.EXPRESS Database Schema - Migration 003: Branding & ROI
-- Run: wrangler d1 migrations apply tld-express-db

-- ============ Brand Assets Table ============

CREATE TABLE IF NOT EXISTS brand_assets (
    id TEXT PRIMARY KEY,
    domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    
    -- Brand identity
    brand_name TEXT,
    taglines TEXT,                      -- JSON array of taglines
    brand_story TEXT,
    voice_tone TEXT,                    -- JSON: tone, personality, style
    
    -- Visual identity
    colors TEXT,                        -- JSON: primary, secondary, accent, palette[]
    typography TEXT,                    -- JSON: headings, body, recommendations
    logo_concepts TEXT,                 -- JSON: text descriptions
    
    -- Generated files (R2 keys)
    r2_logo_key TEXT,
    r2_brandguide_key TEXT,
    r2_social_kit_key TEXT,
    
    -- Metadata
    ai_model TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_brand_assets_domain ON brand_assets(domain_id);
CREATE INDEX IF NOT EXISTS idx_brand_assets_user ON brand_assets(user_id);

-- ============ ROI Calculations Table ============

CREATE TABLE IF NOT EXISTS roi_calculations (
    id TEXT PRIMARY KEY,
    domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    
    -- Investment inputs
    acquisition_cost INTEGER NOT NULL,
    holding_cost_monthly INTEGER DEFAULT 0,
    development_cost INTEGER DEFAULT 0,
    marketing_cost INTEGER DEFAULT 0,
    
    -- Time parameters
    holding_period_months INTEGER DEFAULT 12,
    
    -- Scenarios (JSON: conservative, moderate, aggressive)
    scenarios TEXT NOT NULL,
    
    -- Calculated projections (JSON)
    projections TEXT,                   -- ROI%, break-even, net profit per scenario
    
    -- Comparable data used
    comparables_used TEXT,              -- JSON array of comparable sales
    
    -- Metadata
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_roi_domain ON roi_calculations(domain_id);
CREATE INDEX IF NOT EXISTS idx_roi_user ON roi_calculations(user_id);

-- ============ Market Trends Table ============

CREATE TABLE IF NOT EXISTS market_trends (
    id TEXT PRIMARY KEY,
    trend_type TEXT NOT NULL CHECK(
        trend_type IN ('keyword', 'industry', 'extension', 'pattern')
    ),
    identifier TEXT NOT NULL,           -- Keyword, industry name, etc.
    
    -- Trend data
    current_value REAL,                 -- Current metric value
    historical_data TEXT,               -- JSON: date, value pairs
    forecasts TEXT,                     -- JSON: short/mid/long term predictions
    
    -- Metadata
    momentum TEXT CHECK(
        momentum IN ('rising', 'stable', 'declining')
    ),
    confidence REAL,                    -- 0-1
    data_sources TEXT,                  -- JSON array
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    expires_at TEXT                     -- When data becomes stale
);

CREATE INDEX IF NOT EXISTS idx_trends_type ON market_trends(trend_type);
CREATE INDEX IF NOT EXISTS idx_trends_identifier ON market_trends(identifier);
CREATE INDEX IF NOT EXISTS idx_trends_momentum ON market_trends(momentum);
CREATE UNIQUE INDEX IF NOT EXISTS idx_trends_unique ON market_trends(trend_type, identifier);

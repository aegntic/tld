-- TLD.EXPRESS Database Schema - Migration 001: Users & Auth
-- Run: wrangler d1 migrations apply tld-express-db

-- ============ Users Table ============

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    
    -- Subscription
    subscription_tier TEXT DEFAULT 'free' CHECK(
        subscription_tier IN ('free', 'starter', 'pro', 'enterprise')
    ),
    subscription_status TEXT DEFAULT 'active' CHECK(
        subscription_status IN ('active', 'canceled', 'past_due', 'trialing')
    ),
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    current_period_start TEXT,
    current_period_end TEXT,
    
    -- Usage tracking
    daily_analyses INTEGER DEFAULT 0,
    daily_analyses_reset TEXT,
    total_analyses INTEGER DEFAULT 0,
    saved_domains_count INTEGER DEFAULT 0,
    
    -- Preferences (JSON)
    preferences TEXT DEFAULT '{}',
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    last_login_at TEXT,
    email_verified_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_subscription ON users(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON users(stripe_customer_id);

-- ============ Refresh Tokens Table ============

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    device_info TEXT,           -- JSON: userAgent, ip, platform, browser
    expires_at TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires ON refresh_tokens(expires_at);

-- ============ API Keys Table ============

CREATE TABLE IF NOT EXISTS api_keys (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    key_prefix TEXT NOT NULL,       -- First 8 chars for display
    key_hash TEXT NOT NULL,         -- Full hashed key
    permissions TEXT DEFAULT '{}',  -- JSON: analyze, bulk, branding, roi, export
    rate_limit INTEGER DEFAULT 100, -- Requests per hour
    last_used_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    expires_at TEXT,
    revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON api_keys(key_prefix);

-- TLD.CAPITAL Database Schema

-- Campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    project_id TEXT,
    campaign_type TEXT DEFAULT 'flip' CHECK(campaign_type IN ('flip', 'premium', 'portfolio', 'auction')),
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'pending', 'launching', 'active', 'paused', 'sold', 'expired')),
    pricing TEXT DEFAULT '{}',
    target_audience TEXT DEFAULT '{}',
    website_data TEXT DEFAULT '{}',
    budget_total REAL DEFAULT 0,
    budget_spent REAL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_domain ON campaigns(domain);

-- Assets table (pitch decks, social posts, emails)
CREATE TABLE IF NOT EXISTS assets (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK(type IN ('pitch_deck', 'social_post', 'email_template', 'ad_creative', 'video')),
    title TEXT,
    content TEXT,
    r2_key TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assets_campaign ON assets(campaign_id);

-- Marketplace listings
CREATE TABLE IF NOT EXISTS marketplace_listings (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK(platform IN ('flippa', 'sedo', 'godaddy', 'afternic', 'direct')),
    listing_type TEXT DEFAULT 'fixed' CHECK(listing_type IN ('fixed', 'auction', 'make_offer')),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'sold', 'expired', 'withdrawn')),
    listing_id TEXT,
    asking_price REAL,
    reserve_price REAL,
    views INTEGER DEFAULT 0,
    watchers INTEGER DEFAULT 0,
    inquiries INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    expires_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_listings_campaign ON marketplace_listings(campaign_id);
CREATE INDEX IF NOT EXISTS idx_listings_platform ON marketplace_listings(platform);

-- Listing offers
CREATE TABLE IF NOT EXISTS listing_offers (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
    offer_amount REAL NOT NULL,
    buyer_name TEXT,
    buyer_email TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'countered', 'accepted', 'rejected', 'expired')),
    notes TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_offers_listing ON listing_offers(listing_id);

-- Prospects (potential buyers)
CREATE TABLE IF NOT EXISTS prospects (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    company_name TEXT,
    contact_name TEXT,
    contact_email TEXT,
    contact_linkedin TEXT,
    industry TEXT,
    company_size TEXT,
    funding_stage TEXT,
    lead_score INTEGER DEFAULT 0,
    fit_score INTEGER DEFAULT 0,
    intent_score INTEGER DEFAULT 0,
    status TEXT DEFAULT 'identified' CHECK(status IN ('identified', 'researched', 'contacted', 'responded', 'qualified', 'negotiating', 'converted', 'lost')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_prospects_campaign ON prospects(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prospects_score ON prospects(lead_score DESC);

-- Outreach sequences
CREATE TABLE IF NOT EXISTS outreach_sequences (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    steps TEXT NOT NULL,
    active BOOLEAN DEFAULT 1,
    created_at TEXT NOT NULL
);

-- Outreach emails
CREATE TABLE IF NOT EXISTS outreach_emails (
    id TEXT PRIMARY KEY,
    sequence_id TEXT NOT NULL REFERENCES outreach_sequences(id) ON DELETE CASCADE,
    prospect_id TEXT NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced')),
    sent_at TEXT,
    opened_at TEXT,
    clicked_at TEXT,
    replied_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_emails_prospect ON outreach_emails(prospect_id);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id),
    listing_id TEXT REFERENCES marketplace_listings(id),
    prospect_id TEXT REFERENCES prospects(id),
    type TEXT NOT NULL CHECK(type IN ('direct', 'marketplace', 'auction')),
    status TEXT DEFAULT 'initiated' CHECK(status IN ('initiated', 'negotiating', 'agreed', 'escrow', 'transferring', 'completed', 'cancelled')),
    sale_price REAL,
    commission REAL,
    created_at TEXT NOT NULL,
    completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_transactions_campaign ON transactions(campaign_id);

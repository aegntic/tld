-- TLD.EXPRESS Database Schema - Migration 002: Domains
-- Run: wrangler d1 migrations apply tld-express-db

-- ============ Domains Table ============

CREATE TABLE IF NOT EXISTS domains (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    
    -- Domain identification
    name TEXT NOT NULL,                 -- Domain without extension
    extension TEXT NOT NULL,            -- TLD extension
    full_domain TEXT NOT NULL,          -- Complete domain
    
    -- FlipScore summary
    flipscore INTEGER,                  -- 0-1000 total score
    flipscore_grade TEXT CHECK(
        flipscore_grade IN ('ELITE', 'STRONG', 'WORKABLE', 'WEAK')
    ),
    confidence REAL,                    -- 0-1
    
    -- FlipScore breakdown (JSON)
    seo_score TEXT,                     -- SEOScore JSON
    brandability_score TEXT,            -- BrandabilityScore JSON
    marketability_score TEXT,           -- MarketabilityScore JSON
    technical_score TEXT,               -- TechnicalScore JSON
    trend_score TEXT,                   -- TrendScore JSON
    
    -- Value estimates
    estimated_value_min INTEGER,
    estimated_value_mid INTEGER,
    estimated_value_max INTEGER,
    
    -- AI-generated content
    summary TEXT,
    recommendations TEXT,               -- JSON array
    ai_insights TEXT,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    analyzed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_domains_full_domain ON domains(full_domain);
CREATE INDEX IF NOT EXISTS idx_domains_flipscore ON domains(flipscore DESC);
CREATE INDEX IF NOT EXISTS idx_domains_grade ON domains(flipscore_grade);
CREATE INDEX IF NOT EXISTS idx_domains_user ON domains(user_id);
CREATE INDEX IF NOT EXISTS idx_domains_extension ON domains(extension);

-- ============ FTS5 Virtual Table for Domain Search ============

CREATE VIRTUAL TABLE IF NOT EXISTS domains_fts USING fts5(
    name,
    full_domain,
    summary,
    content='domains',
    content_rowid='rowid'
);

-- Trigger to keep FTS in sync
CREATE TRIGGER IF NOT EXISTS domains_ai AFTER INSERT ON domains BEGIN
    INSERT INTO domains_fts(rowid, name, full_domain, summary)
    VALUES (NEW.rowid, NEW.name, NEW.full_domain, NEW.summary);
END;

CREATE TRIGGER IF NOT EXISTS domains_ad AFTER DELETE ON domains BEGIN
    INSERT INTO domains_fts(domains_fts, rowid, name, full_domain, summary)
    VALUES ('delete', OLD.rowid, OLD.name, OLD.full_domain, OLD.summary);
END;

CREATE TRIGGER IF NOT EXISTS domains_au AFTER UPDATE ON domains BEGIN
    INSERT INTO domains_fts(domains_fts, rowid, name, full_domain, summary)
    VALUES ('delete', OLD.rowid, OLD.name, OLD.full_domain, OLD.summary);
    INSERT INTO domains_fts(rowid, name, full_domain, summary)
    VALUES (NEW.rowid, NEW.name, NEW.full_domain, NEW.summary);
END;

-- ============ Analysis Results Table ============

CREATE TABLE IF NOT EXISTS analysis_results (
    id TEXT PRIMARY KEY,
    domain_id TEXT NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    
    -- Full FlipScore breakdown (complete JSON)
    flipscore_breakdown TEXT NOT NULL,
    
    -- AI-generated analysis
    summary TEXT,
    value_proposition TEXT,
    recommendations TEXT,               -- JSON array
    target_buyers TEXT,                 -- JSON array
    comparable_sales TEXT,              -- JSON array
    
    -- Metadata
    model_version TEXT,                 -- Algorithm version
    ai_model TEXT,                      -- AI model used
    processing_time_ms INTEGER,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_analysis_domain ON analysis_results(domain_id);
CREATE INDEX IF NOT EXISTS idx_analysis_user ON analysis_results(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_created ON analysis_results(created_at DESC);

-- TLD.EXPRESS Database Schema - Migration 004: Utility Tables
-- Run: wrangler d1 migrations apply tld-express-db

-- ============ User Saved Items Table ============

CREATE TABLE IF NOT EXISTS user_saved (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK(
        item_type IN ('favorite', 'search', 'report', 'watchlist')
    ),
    
    -- Reference
    domain_id TEXT REFERENCES domains(id) ON DELETE CASCADE,
    
    -- Saved data (for searches, custom data)
    title TEXT,
    data TEXT,                          -- JSON: search params, filters, etc.
    notes TEXT,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_user_saved_user ON user_saved(user_id);
CREATE INDEX IF NOT EXISTS idx_user_saved_type ON user_saved(item_type);
CREATE INDEX IF NOT EXISTS idx_user_saved_domain ON user_saved(domain_id);

-- ============ Reports Table ============

CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Report type
    report_type TEXT NOT NULL CHECK(
        report_type IN ('single_domain', 'portfolio', 'comparative', 'market')
    ),
    title TEXT,
    
    -- Domains included
    domain_ids TEXT,                    -- JSON array of domain IDs
    
    -- Generated files (R2 keys)
    r2_pdf_key TEXT,
    r2_docx_key TEXT,
    r2_json_key TEXT,
    
    -- Status
    status TEXT DEFAULT 'pending' CHECK(
        status IN ('pending', 'generating', 'completed', 'failed')
    ),
    error_message TEXT,
    
    -- Metadata
    parameters TEXT,                    -- JSON: custom report params
    processing_time_ms INTEGER,
    file_size_bytes INTEGER,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT,
    expires_at TEXT                     -- When files are auto-deleted
);

CREATE INDEX IF NOT EXISTS idx_reports_user ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(report_type);

-- ============ Audit Log Table ============

CREATE TABLE IF NOT EXISTS audit_log (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    
    -- Action details
    action TEXT NOT NULL,               -- e.g., 'domain.analyze', 'user.login'
    resource_type TEXT,                 -- e.g., 'domain', 'user', 'report'
    resource_id TEXT,
    
    -- Change tracking
    changes TEXT,                       -- JSON: { before, after }
    
    -- Request context
    ip_address TEXT,
    user_agent TEXT,
    request_id TEXT,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_log(action);
CREATE INDEX IF NOT EXISTS idx_audit_resource ON audit_log(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at DESC);

-- ============ Integration Queue Table ============

CREATE TABLE IF NOT EXISTS integration_queue (
    id TEXT PRIMARY KEY,
    
    -- Target system
    target TEXT NOT NULL CHECK(
        target IN ('builders', 'capital')
    ),
    
    -- Event details
    event TEXT NOT NULL,                -- e.g., 'domain.approved', 'analysis.complete'
    payload TEXT NOT NULL,              -- JSON payload
    
    -- Processing status
    status TEXT DEFAULT 'pending' CHECK(
        status IN ('pending', 'processing', 'completed', 'failed')
    ),
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 3,
    last_error TEXT,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    processed_at TEXT,
    next_retry_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_queue_status ON integration_queue(status);
CREATE INDEX IF NOT EXISTS idx_queue_target ON integration_queue(target);
CREATE INDEX IF NOT EXISTS idx_queue_retry ON integration_queue(next_retry_at);

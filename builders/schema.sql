-- TLD.BUILDERS Database Schema

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'planning', 'building', 'deploying', 'completed', 'failed')),
    template TEXT DEFAULT 'default',
    branding TEXT DEFAULT '{}',
    express_data TEXT DEFAULT '{}',
    website_data TEXT DEFAULT '{}',
    deployed_url TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_domain ON projects(domain);

-- Plans table (generated build plans)
CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    strategy TEXT NOT NULL,
    timeline TEXT,
    features TEXT,
    created_at TEXT NOT NULL
);

-- Builds table
CREATE TABLE IF NOT EXISTS builds (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'queued' CHECK(status IN ('queued', 'running', 'completed', 'failed')),
    current_phase TEXT,
    progress INTEGER DEFAULT 0,
    phase_status TEXT DEFAULT '{}',
    error_message TEXT,
    created_at TEXT NOT NULL,
    completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_builds_project ON builds(project_id);
CREATE INDEX IF NOT EXISTS idx_builds_status ON builds(status);

-- Content table (generated content sections)
CREATE TABLE IF NOT EXISTS content (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK(type IN ('hero', 'features', 'pricing', 'testimonials', 'faq', 'cta', 'about', 'footer')),
    headline TEXT,
    body TEXT,
    items TEXT,
    r2_key TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_content_project ON content(project_id);

-- Deployments table
CREATE TABLE IF NOT EXISTS deployments (
    id TEXT PRIMARY KEY,
    build_id TEXT NOT NULL REFERENCES builds(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK(platform IN ('vercel', 'netlify', 'cloudflare')),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'deploying', 'live', 'failed')),
    deployment_url TEXT,
    deployment_id TEXT,
    dns_records TEXT,
    created_at TEXT NOT NULL,
    deployed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_deployments_build ON deployments(build_id);

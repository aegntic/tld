# TLD.EXPRESS - Hyper-Detailed Build Tasks

> **Protocol**: Ultrathink + Sequential Thinking | **Spec**: 3,268 lines | **Est**: 8-10 hrs

---

## 1. Project Initialization

### 1.1 Create Directory Structure
```
□ 1.1.1: mkdir -p express/src/{config,routes,services,middleware,schemas,db,types,utils}
□ 1.1.2: mkdir -p express/src/services/{flipscore,ai,auth,reports,integrations}
□ 1.1.3: mkdir -p express/src/db/{migrations,seeds,queries}
□ 1.1.4: mkdir -p express/tests/{unit,integration,e2e}
□ 1.1.5: mkdir -p express/docs
   Verify: tree express/src shows complete structure
```

### 1.2 Initialize Package
```
□ 1.2.1: cd express && npm init -y
□ 1.2.2: Set name="tld-express-backend", version="1.0.0"
□ 1.2.3: npm install hono @hono/zod-validator zod drizzle-orm nanoid jose date-fns pino
□ 1.2.4: npm install -D typescript @cloudflare/workers-types wrangler vitest @vitest/coverage-v8
□ 1.2.5: Create tsconfig.json (strict, ES2022, paths aliases)
   Verify: tsc --noEmit passes
```

### 1.3 Create Wrangler Config
```
□ 1.3.1: Create express/wrangler.toml
□ 1.3.2: Configure D1 binding: DB = "tld-express-db"
□ 1.3.3: Configure R2 binding: STORAGE = "tld-express-storage"
□ 1.3.4: Configure KV binding: CACHE = "tld-express-cache"
□ 1.3.5: Set environment variables list
□ 1.3.6: Add routes for api.tld.express
   Verify: wrangler dev starts without errors
```

---

## 2. Type Definitions

### 2.1 Core Types
```
□ 2.1.1: Create types/index.ts - barrel export
□ 2.1.2: Create types/domain.ts
   - Domain interface (id, name, extension, fullDomain, flipscore, etc.)
   - FlipScoreBreakdown interface
   - SEOScore, BrandabilityScore, MarketabilityScore, TechnicalScore, TrendScore
   - KeywordData, ComparableSale, IndustryMatch
□ 2.1.3: Create types/user.ts
   - User interface (id, email, subscription, preferences)
   - SubscriptionTier enum
   - UserPreferences interface
□ 2.1.4: Create types/api.ts
   - ApiResponse<T> wrapper
   - PaginationParams, PaginationMeta
   - Error codes enum
   Verify: All types compile without errors
```

---

## 3. Database Schema

### 3.1 Users & Auth Tables
```
□ 3.1.1: Create db/migrations/001_users.sql
   - users table (id, email, password_hash, profile fields, subscription fields)
   - Indexes on email, subscription
□ 3.1.2: Add refresh_tokens table
   - Foreign key to users
   - token_hash, device_info, expires_at
□ 3.1.3: Add api_keys table
   - user_id FK, key_hash, key_prefix, permissions JSON, rate_limit
   Verify: SQL syntax valid
```

### 3.2 Domain Tables
```
□ 3.2.1: Create db/migrations/002_domains.sql
   - domains table (id, name, extension, fullDomain, flipscore fields)
   - FlipScore breakdown as JSON
   - Indexes on fullDomain, flipscore DESC
□ 3.2.2: Add FTS5 virtual table for domain search
□ 3.2.3: Add analysis_results table
   - domain_id FK, user_id FK
   - All score components as JSON columns
   - AI-generated fields (summary, recommendations)
   Verify: Foreign keys correct
```

### 3.3 Brand & ROI Tables
```
□ 3.3.1: Create db/migrations/003_branding.sql
   - brand_assets table (domain_id, brand_name, taglines, colors, typography)
   - R2 keys for generated files
□ 3.3.2: Add roi_calculations table
   - domain_id FK, user_id FK
   - Investment inputs, scenarios JSON, projections
□ 3.3.3: Add market_trends table
   - trend_type, identifier, historical_data JSON, forecasts
   Verify: All tables created
```

### 3.4 Utility Tables
```
□ 3.4.1: Create db/migrations/004_utility.sql
   - user_saved table (favorites, searches, reports)
   - reports table (type, domain_ids, generated files)
   - audit_log table (action, resource, changes)
   - integration_queue table (for BUILDERS/CAPITAL webhooks)
□ 3.4.2: Run all migrations
   Command: wrangler d1 migrations apply tld-express-db
   Verify: All 4 migrations applied
```

---

## 4. Configuration

### 4.1 Environment Config
```
□ 4.1.1: Create config/index.ts
   - Zod schema for env validation
   - AppBindings interface (DB, STORAGE, CACHE)
   - config object with flipscore weights, cache TTLs, limits
□ 4.1.2: Create config/constants.ts
   - Subscription tiers enum
   - FlipScore thresholds (Elite: 8.5+, Strong: 7.0-8.4, etc.)
   Verify: Config imports cleanly
```

---

## 5. FlipScore Engine (Core Feature)

### 5.1 SEO Scoring Module
```
□ 5.1.1: Create services/flipscore/seo.ts
□ 5.1.2: Implement calculateSEOScore(domain: string): SEOScore
   - keywordValue: Extract keywords, check commercial value
   - searchVolume: Estimate based on keyword data
   - competition: Analyze SERPs density
   - commercialIntent: Buyer intent signals
   - exactMatchPotential: Domain = search query potential
□ 5.1.3: Weight: 250/1000 points max
□ 5.1.4: Return factors breakdown + recommendations
   Verify: Unit test for "example.com" returns valid score
```

### 5.2 Brandability Module
```
□ 5.2.1: Create services/flipscore/brandability.ts
□ 5.2.2: Implement calculateBrandabilityScore(domain: string): BrandabilityScore
   - memorability: Length, uniqueness, simplicity
   - pronounceability: Phonetic analysis, syllable count
   - length: Penalize >15 chars, bonus for <8
   - uniqueness: Not dictionary word, distinctive
   - spelling: Easy to spell correctly
   - emotionalAppeal: Positive associations
□ 5.2.3: Weight: 250/1000 points max
□ 5.2.4: Include phonetics data (syllables, pronunciation)
   Verify: "google.com" scores high, "xyzqwerty123.com" scores low
```

### 5.3 Marketability Module
```
□ 5.3.1: Create services/flipscore/marketability.ts
□ 5.3.2: Implement calculateMarketabilityScore(domain: string): MarketabilityScore
   - commercialIntent: Industry demand signals
   - industryDemand: Target industry growth
   - targetAudience: Addressable market size
   - competitiveLandscape: Existing players
   - monetizationPotential: Revenue paths
□ 5.3.3: Weight: 200/1000 points max
□ 5.3.4: Include targetIndustries[] and comparableSales[]
   Verify: Returns valid industry matches
```

### 5.4 Technical Module
```
□ 5.4.1: Create services/flipscore/technical.ts
□ 5.4.2: Implement calculateTechnicalScore(domain: string): TechnicalScore
   - extensionAuthority: .com > .io > .net > others
   - domainAge: Older = more valuable
   - backlinks: External link profile
   - socialSignals: Social media presence
   - dnsHealth: Clean DNS, no blacklists
□ 5.4.3: Weight: 150/1000 points max
□ 5.4.4: Include WHOIS data and backlink profile
   Verify: Handles domains with/without history
```

### 5.5 Trends Module
```
□ 5.5.1: Create services/flipscore/trends.ts
□ 5.5.2: Implement calculateTrendScore(domain: string): TrendScore
   - currentRelevance: Today's market fit
   - growthPotential: Future trajectory
   - industryMomentum: Sector growth rate
   - technologyAlignment: AI, crypto, etc.
   - culturalResonance: Zeitgeist fit
□ 5.5.3: Weight: 150/1000 points max
□ 5.5.4: Include relatedTrends[] with forecasts
   Verify: "ai-agents.com" trends high
```

### 5.6 FlipScore Aggregator
```
□ 5.6.1: Create services/flipscore/index.ts
□ 5.6.2: Implement calculateFlipScore(domain: string): FlipScoreBreakdown
   - Call all 5 modules
   - Apply weights from config
   - Sum to total (max 1000)
   - Add grade tier (Elite/Strong/Workable/Weak)
□ 5.6.3: Cache results in KV (1 hour TTL)
□ 5.6.4: Store in DB for history
   Verify: Full score calculation works end-to-end
```

---

## 6. AI Services

### 6.1 OpenRouter Client
```
□ 6.1.1: Create services/ai/index.ts
□ 6.1.2: Implement OpenRouterClient class
   - constructor(apiKey: string)
   - chat(messages: Message[], model?: string): Promise<string>
   - Model selection logic (cost vs quality)
□ 6.1.3: Rate limiting and retry logic
   Verify: API call succeeds with test prompt
```

### 6.2 Domain Analysis AI
```
□ 6.2.1: Create services/ai/domain-analysis.ts
□ 6.2.2: Implement generateDomainAnalysis(domain: string, flipscore: FlipScoreBreakdown)
   - Prompt template for comprehensive analysis
   - Extract: summary, recommendations, value proposition
   - Target industries, comparable sales estimates
□ 6.2.3: Parse structured response
   Verify: Returns valid AnalysisResult
```

### 6.3 Brand Generator AI
```
□ 6.3.1: Create services/ai/brand-generator.ts
□ 6.3.2: Implement generateBrandAssets(domain: string, analysis: AnalysisResult)
   - Generate: taglines (5), brand story, voice/tone
   - Color palette with hex codes
   - Typography recommendations
   - Logo concepts (text descriptions)
□ 6.3.3: Store generated assets to R2
   Verify: Complete brand package generated
```

---

## 7. API Routes

### 7.1 Domain Routes
```
□ 7.1.1: Create routes/domains.ts
□ 7.1.2: POST /api/v1/domains/analyze - Single domain analysis
□ 7.1.3: POST /api/v1/domains/bulk - Bulk analysis (up to 50)
□ 7.1.4: GET /api/v1/domains/:id - Get domain by ID
□ 7.1.5: GET /api/v1/domains/search - Search with filters
□ 7.1.6: DELETE /api/v1/domains/:id - Delete saved domain
   Verify: All endpoints respond correctly
```

### 7.2 User Routes
```
□ 7.2.1: Create routes/users.ts
□ 7.2.2: POST /api/v1/auth/register
□ 7.2.3: POST /api/v1/auth/login
□ 7.2.4: POST /api/v1/auth/refresh
□ 7.2.5: GET /api/v1/users/me
□ 7.2.6: PATCH /api/v1/users/me
□ 7.2.7: POST /api/v1/users/api-keys
   Verify: Auth flow works
```

### 7.3 Brand & Report Routes
```
□ 7.3.1: Create routes/branding.ts
□ 7.3.2: POST /api/v1/branding/generate
□ 7.3.3: GET /api/v1/branding/:domainId
□ 7.3.4: Create routes/reports.ts
□ 7.3.5: POST /api/v1/reports/generate
□ 7.3.6: GET /api/v1/reports/:id
□ 7.3.7: GET /api/v1/reports/:id/download
   Verify: Reports generate and download
```

### 7.4 ROI & Trends Routes
```
□ 7.4.1: Create routes/roi.ts
□ 7.4.2: POST /api/v1/roi/calculate
□ 7.4.3: GET /api/v1/roi/:domainId
□ 7.4.4: Create routes/trends.ts
□ 7.4.5: GET /api/v1/trends - Market trends
□ 7.4.6: GET /api/v1/trends/:keyword - Specific trend
   Verify: ROI calculations return valid projections
```

---

## 8. Middleware

### 8.1 Auth Middleware
```
□ 8.1.1: Create middleware/auth.ts
□ 8.1.2: JWT verification using jose
□ 8.1.3: Extract user from token, attach to context
□ 8.1.4: Handle API key authentication
   Verify: Protected routes require auth
```

### 8.2 Rate Limiting
```
□ 8.2.1: Create middleware/rate-limit.ts
□ 8.2.2: Per-user limits based on subscription tier
□ 8.2.3: Use KV for distributed rate limiting
   Verify: Exceeding limit returns 429
```

### 8.3 Error Handling
```
□ 8.3.1: Create middleware/error-handler.ts
□ 8.3.2: Global error catch
□ 8.3.3: Structured error responses
□ 8.3.4: Log errors with context
   Verify: Errors return proper JSON
```

---

## 9. App Entry Point

### 9.1 Main Application
```
□ 9.1.1: Create src/index.ts
□ 9.1.2: Initialize Hono app
□ 9.1.3: Mount all middleware
□ 9.1.4: Mount all route groups
□ 9.1.5: Add health check endpoint
□ 9.1.6: Add 404 handler
   Verify: wrangler dev serves all routes
```

---

## 10. Testing & Deployment

### 10.1 Unit Tests
```
□ 10.1.1: Test FlipScore modules
□ 10.1.2: Test AI services (mocked)
□ 10.1.3: Test auth utilities
   Verify: npm test passes, >80% coverage
```

### 10.2 Integration Tests
```
□ 10.2.1: Test full analysis flow
□ 10.2.2: Test auth flow
□ 10.2.3: Test rate limiting
   Verify: All integration tests pass
```

### 10.3 Deploy
```
□ 10.3.1: wrangler deploy --env production
□ 10.3.2: Verify api.tld.express responds
□ 10.3.3: Set production secrets
   Verify: Production endpoint live
```

---

**Total Steps**: ~95 | **Parallelizable**: Steps 5.1-5.5, Steps 7.1-7.4

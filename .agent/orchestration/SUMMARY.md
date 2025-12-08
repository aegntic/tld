# TLD Site Build - Orchestrated Execution Plan

**Goal**: Build out TLD.EXPRESS, TLD.BUILDERS, and TLD.CAPITAL backends using multi-agent orchestration.

---

## Build Order (Dependencies)

```
1. TLD.EXPRESS (standalone - domain analysis)
      │
      ▼
2. TLD.BUILDERS (consumes EXPRESS data - website generation)
      │
      ▼
3. TLD.CAPITAL (consumes BUILDERS output - marketing/sales)
```

---

## Agent Assignments

| Site | Lead Agent | Parallel Agents | Spec File |
|------|------------|-----------------|-----------|
| **EXPRESS** | Antigravity | Gemini (FlipScore logic) | `TLD-express-backendprompt.md` |
| **BUILDERS** | Antigravity | Claude subagents (components) | `TLD-builders-backendprompt.md` |
| **CAPITAL** | Antigravity | Claude subagents (services) | `TLD-capital-backendprompt.md` |

---

## Phase 1: Build TLD.EXPRESS

**Spec**: 3,268 lines covering FlipScore engine, domain analysis, ROI calculations

### Tasks:
```
□ 1.1 Initialize express/ project structure
      Command: Create Cloudflare Worker with Hono
      
□ 1.2 Implement database schema
      File: express/src/db/migrations/001_initial_schema.sql
      Tables: users, domains, analysis_results, brand_assets, roi_calculations
      
□ 1.3 Build FlipScore engine
      Files: express/src/services/flipscore/*.ts
      Modules: seo.ts, brandability.ts, marketability.ts, technical.ts, trends.ts
      
□ 1.4 Create API routes
      Files: express/src/routes/*.ts
      Endpoints: /domains, /users, /branding, /reports, /roi, /trends
      
□ 1.5 Integrate OpenRouter AI
      File: express/src/services/ai/index.ts
      Functions: domain-analysis, brand-generator, recommendations
```

---

## Phase 2: Build TLD.BUILDERS

**Spec**: 3,758 lines covering website generation, templates, deployment

### Tasks:
```
□ 2.1 Initialize builders/ project structure
      Command: Create Cloudflare Worker with Hono + R2 + Queues
      
□ 2.2 Implement database schema
      Tables: projects, plans, builds, deployments, content, templates
      
□ 2.3 Build core services
      Files: builders/src/services/*.ts
      - BuildOrchestrator.ts
      - ScaffoldingService.ts
      - ComponentGenerator.ts
      - PageBuilder.ts
      - ContentGenerator.ts
      
□ 2.4 Create deployment adapters
      Files: builders/src/services/deployment/*.ts
      Platforms: Vercel, Netlify, Cloudflare Pages
      
□ 2.5 Connect to EXPRESS
      Webhook: Receive domain analysis → trigger build
```

---

## Phase 3: Build TLD.CAPITAL

**Spec**: 3,799 lines covering campaigns, marketplace, outreach, transactions

### Tasks:
```
□ 3.1 Initialize capital/ project structure
      Command: Create Cloudflare Worker with Hono + D1 + R2
      
□ 3.2 Implement database schema
      Tables: campaigns, assets, social_campaigns, marketplace_listings, 
              prospects, outreach_sequences, transactions
      
□ 3.3 Build campaign services
      Files: capital/src/services/campaign/*.ts
      - CampaignService.ts
      - CampaignOrchestrator.ts
      
□ 3.4 Build marketplace integrations
      Files: capital/src/services/marketplace/platforms/*.ts
      Platforms: Flippa, Sedo, GoDaddy, Afternic
      
□ 3.5 Build buyer intelligence
      Files: capital/src/services/buyers/*.ts
      - BuyerIntelligenceEngine.ts
      - LeadScoringEngine.ts
      - OutreachManager.ts
      
□ 3.6 Connect to BUILDERS
      Webhook: Build complete → auto-launch campaign
```

---

## Execution Strategy

### Using Available Agents:

1. **Antigravity** (me): 
   - Create project structures
   - Write database schemas
   - Coordinate file creation

2. **Claude Code subagents** (parallel):
   - Generate service implementations from specs
   - Write multiple files simultaneously

3. **Gemini CLI**:
   - Complex logic (FlipScore algorithm)
   - Deep analysis of specs

### Command Pattern:
```bash
# Start EXPRESS build
antigravity: /build express --spec TLD-express-backendprompt.md

# Parallel service generation
claude --parallel-subagents \
  --task "Implement FlipScore modules: seo, brandability, marketability"
```

---

## Ready to Build?

Approve to start **Phase 1: TLD.EXPRESS** immediately.

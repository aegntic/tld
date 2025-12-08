# TLD.CAPITAL - Hyper-Detailed Build Tasks

> **Protocol**: Ultrathink + Sequential Thinking | **Spec**: 3,799 lines | **Est**: 10-12 hrs

---

## 1. Project Initialization

### 1.1 Create Directory Structure
```
□ 1.1.1: mkdir -p capital/src/{config,api/routes,api/middleware}
□ 1.1.2: mkdir -p capital/src/services/{campaign,assets,promotion,marketplace,buyers,ai,analytics,integrations}
□ 1.1.3: mkdir -p capital/src/services/marketplace/platforms
□ 1.1.4: mkdir -p capital/src/{database/repositories,types,utils,workers}
□ 1.1.5: mkdir -p capital/tests/{unit,integration,e2e}
   Verify: Structure complete
```

### 1.2 Initialize Package
```
□ 1.2.1: cd capital && npm init -y
□ 1.2.2: npm install hono @hono/zod-validator zod drizzle-orm nanoid jose date-fns
□ 1.2.3: npm install -D typescript @cloudflare/workers-types wrangler vitest
□ 1.2.4: Create tsconfig.json
   Verify: tsc compiles
```

### 1.3 Wrangler Config
```
□ 1.3.1: Create wrangler.toml
□ 1.3.2: D1: DB = "tld-capital-db"
□ 1.3.3: R2: STORAGE bucket for assets
□ 1.3.4: KV: CACHE namespace
□ 1.3.5: Queue: QUEUE for async tasks
□ 1.3.6: Secrets: OPENROUTER_API_KEY, FLIPPA_API_KEY, SEDO_API_KEY, GODADDY_API_KEY, AFTERNIC_API_KEY, SENDGRID_API_KEY
   Verify: wrangler dev starts
```

---

## 2. Type Definitions

### 2.1 Campaign Types
```
□ 2.1.1: Create types/campaign.ts
   - Campaign (id, projectId, domain, type, status, pricing, budget, targets)
   - CampaignType enum (flip, premium, portfolio, auction)
   - CampaignStatus enum (draft→sold)
   Verify: Types compile
```

### 2.2 Asset Types
```
□ 2.2.1: Create types/assets.ts
   - Asset (id, campaignId, type, content, r2Key)
   - AssetType enum (pitch_deck, social_post, email_template, ad_creative)
   Verify: Types compile
```

### 2.3 Marketplace Types
```
□ 2.3.1: Create types/marketplace.ts
   - MarketplaceListing (id, platform, status, pricing, offers)
   - ListingOffer (amount, buyerInfo, status)
   - Platform enum (flippa, sedo, godaddy, afternic)
   Verify: Types compile
```

### 2.4 Buyer Types
```
□ 2.4.1: Create types/buyers.ts
   - Prospect (companyInfo, contactInfo, scores, status)
   - OutreachSequence (steps, performance)
   - OutreachEmail (status, tracking)
   Verify: Types compile
```

---

## 3. Database Schema

### 3.1 Campaign Tables
```
□ 3.1.1: Create database/migrations/001_campaigns.sql
   - campaigns table (id, project_id, domain_name, campaign_type, status)
   - Pricing fields (asking, min, reserve, buy_now)
   - Budget fields (total, spent, daily_limit)
   - Target audience JSON (industries, geo, company_size)
   - Website data JSON (from BUILDERS)
□ 3.1.2: Create indexes on status, project_id
   Verify: Table created
```

### 3.2 Asset Tables
```
□ 3.2.1: Create database/migrations/002_assets.sql
   - assets table (campaign_id FK, type, title, content, r2_key)
   - social_campaigns table (campaign_id, platform, status, budget, performance)
   - social_posts table (social_campaign_id FK, content, scheduled_at, metrics)
   - ad_campaigns table (campaign_id, platform, targeting, budget, performance)
   Verify: Foreign keys correct
```

### 3.3 Marketplace Tables
```
□ 3.3.1: Create database/migrations/003_marketplace.sql
   - marketplace_listings table (campaign_id, platform, listing_type, status)
   - Pricing and auction fields
   - Performance metrics (views, watchers, inquiries)
   - listing_offers table (listing_id FK, offer_amount, buyer_info, status)
   Verify: Tables created
```

### 3.4 Buyer Tables
```
□ 3.4.1: Create database/migrations/004_buyers.sql
   - prospects table (campaign_id FK, company_info, contact_encrypted)
   - Scoring fields (lead_score, fit_score, intent_score)
   - GDPR compliance fields
   - outreach_sequences table (campaign_id FK, steps JSON, performance)
   - outreach_emails table (sequence_id FK, prospect_id FK, status, tracking)
   Verify: Encryption fields noted
```

### 3.5 Transaction Tables
```
□ 3.5.1: Create database/migrations/005_transactions.sql
   - transactions table (campaign_id FK, listing_id, prospect_id)
   - Type (direct, marketplace, auction), status, sale_price
   - Escrow tracking, commission calculations
   Verify: All tables created
```

### 3.6 Run Migrations
```
□ 3.6.1: wrangler d1 migrations apply tld-capital-db
   Verify: All 5 migrations applied
```

---

## 4. Campaign Services

### 4.1 CampaignService
```
□ 4.1.1: Create services/campaign/CampaignService.ts
□ 4.1.2: Implement createCampaign(projectData: ProjectData): Promise<Campaign>
   - Receive website data from BUILDERS
   - Set initial pricing based on FlipScore
   - Identify target audience from domain analysis
□ 4.1.3: Implement updateCampaign(id, updates): Promise<Campaign>
□ 4.1.4: Implement getCampaignStatus(id): Promise<CampaignStatus>
   Verify: Campaign CRUD works
```

### 4.2 CampaignOrchestrator
```
□ 4.2.1: Create services/campaign/CampaignOrchestrator.ts
□ 4.2.2: Implement launchCampaign(campaignId): Promise<void>
   - Generate all assets (parallel)
   - Create marketplace listings (parallel)
   - Start buyer research
   - Queue outreach sequences
□ 4.2.3: Implement pauseCampaign(id): Promise<void>
□ 4.2.4: Implement completeCampaign(id, outcome): Promise<void>
   Verify: Full campaign lifecycle
```

---

## 5. Asset Generation

### 5.1 AssetGenerationEngine
```
□ 5.1.1: Create services/assets/AssetGenerationEngine.ts
□ 5.1.2: Implement generateAllAssets(campaign: Campaign): Promise<Asset[]>
   - Pitch deck
   - Social media posts
   - Email templates
   - Ad creatives
□ 5.1.3: Parallel generation using AI
   Verify: All asset types generated
```

### 5.2 PitchDeckGenerator
```
□ 5.2.1: Create services/assets/PitchDeckGenerator.ts
□ 5.2.2: 10-slide structure:
   1. Cover (domain, logo)
   2. Problem statement
   3. Solution/opportunity
   4. Market size
   5. Unique value proposition
   6. FlipScore breakdown
   7. Revenue potential
   8. Target buyers
   9. Comparable sales
   10. CTA/pricing
□ 5.2.3: Generate PDF, store in R2
   Verify: PDF downloads correctly
```

### 5.3 MarketingContentGenerator
```
□ 5.3.1: Create services/assets/MarketingContentGenerator.ts
□ 5.3.2: Generate platform-specific social posts:
   - Twitter/X (280 chars)
   - LinkedIn (professional)
   - Facebook
   - Instagram (image-focused)
□ 5.3.3: A/B test variants (2-3 per platform)
   Verify: Posts match platform limits
```

### 5.4 EmailTemplateGenerator
```
□ 5.4.1: Create services/assets/EmailTemplateGenerator.ts
□ 5.4.2: Multi-step sequence:
   - Step 1: Introduction
   - Step 2: Value proposition
   - Step 3: Social proof
   - Step 4: Limited urgency
   - Step 5: Final offer
□ 5.4.3: Personalization tokens
   Verify: Emails render with tokens
```

---

## 6. Promotion Services

### 6.1 SocialMediaManager
```
□ 6.1.1: Create services/promotion/SocialMediaManager.ts
□ 6.1.2: Schedule posts across platforms
□ 6.1.3: Track engagement metrics
□ 6.1.4: Auto-repost top performers
   Verify: Posts scheduled correctly
```

### 6.2 AdvertisingManager
```
□ 6.2.1: Create services/promotion/AdvertisingManager.ts
□ 6.2.2: Create campaigns on:
   - Google Ads
   - Facebook Ads
   - LinkedIn Ads
□ 6.2.3: Budget allocation and optimization
   Verify: Ads created (mocked)
```

### 6.3 ABTestingEngine
```
□ 6.3.1: Create services/promotion/ABTestingEngine.ts
□ 6.3.2: Test variants for:
   - Headlines
   - CTAs
   - Pricing display
□ 6.3.3: Statistical significance calculation
   Verify: Winner selection works
```

---

## 7. Marketplace Services

### 7.1 MarketplaceHub
```
□ 7.1.1: Create services/marketplace/MarketplaceHub.ts
□ 7.1.2: Implement createListings(campaign: Campaign): Promise<Listing[]>
   - List on all configured platforms
   - Sync pricing across platforms
□ 7.1.3: Implement syncListings(): Promise<void>
   - Pull updates from platforms
   - Update local records
   Verify: Multi-platform listing
```

### 7.2 Platform Adapters

#### 7.2.1 Flippa Adapter
```
□ 7.2.1.1: Create services/marketplace/platforms/FlippaAdapter.ts
□ 7.2.1.2: createListing(domain, details): Promise<ListingId>
□ 7.2.1.3: updateListing(id, updates)
□ 7.2.1.4: getOffers(listingId): Promise<Offer[]>
□ 7.2.1.5: acceptOffer(offerId)
   Verify: Flippa API integration
```

#### 7.2.2 Sedo Adapter
```
□ 7.2.2.1: Create services/marketplace/platforms/SedoAdapter.ts
□ 7.2.2.2: Same interface as Flippa
   Verify: Sedo integration
```

#### 7.2.3 GoDaddy Adapter
```
□ 7.2.3.1: Create services/marketplace/platforms/GoDaddyAdapter.ts
   Verify: GoDaddy integration
```

#### 7.2.4 Afternic Adapter
```
□ 7.2.4.1: Create services/marketplace/platforms/AfternicAdapter.ts
   Verify: Afternic integration
```

### 7.3 TransactionManager
```
□ 7.3.1: Create services/marketplace/TransactionManager.ts
□ 7.3.2: Implement initiateTransaction(offer: Offer): Promise<Transaction>
□ 7.3.3: Implement trackEscrow(txId): Promise<EscrowStatus>
□ 7.3.4: Implement completeTransaction(txId): Promise<void>
   Verify: Transaction lifecycle
```

---

## 8. Buyer Intelligence

### 8.1 BuyerIntelligenceEngine
```
□ 8.1.1: Create services/buyers/BuyerIntelligenceEngine.ts
□ 8.1.2: Implement identifyBuyers(campaign: Campaign): Promise<Prospect[]>
   - Industry matching
   - Company size filtering
   - Acquisition history analysis
□ 8.1.3: Return top 100 qualified prospects
   Verify: Buyer list generated
```

### 8.2 LeadScoringEngine
```
□ 8.2.1: Create services/buyers/LeadScoringEngine.ts
□ 8.2.2: Scoring factors:
   - Fit score (0-100): Industry match, size, budget
   - Intent score (0-100): Recent acquisitions, funding
   - Engagement score (0-100): Opens, clicks, replies
□ 8.2.3: Composite lead score calculation
   Verify: Scores computed correctly
```

### 8.3 ResearchManager
```
□ 8.3.1: Create services/buyers/ResearchManager.ts
□ 8.3.2: Gather data:
   - LinkedIn company info
   - Crunchbase funding
   - News mentions
   - Domain portfolio
□ 8.3.3: Store in prospect record
   Verify: Research data populated
```

### 8.4 OutreachManager
```
□ 8.4.1: Create services/buyers/OutreachManager.ts
□ 8.4.2: Implement startSequence(prospectId, sequenceId): Promise<void>
□ 8.4.3: Implement processStep(emailId): Promise<void>
   - Send email via SendGrid
   - Track opens/clicks
   - Handle replies
□ 8.4.4: Implement stopSequence(prospectId): Promise<void>
   Verify: Emails send and track
```

---

## 9. API Routes

### 9.1 Campaign Routes
```
□ 9.1.1: Create api/routes/campaigns.ts
□ 9.1.2: POST /api/v1/campaigns - Create
□ 9.1.3: GET /api/v1/campaigns/:id - Get
□ 9.1.4: POST /api/v1/campaigns/:id/launch - Launch
□ 9.1.5: POST /api/v1/campaigns/:id/pause - Pause
□ 9.1.6: GET /api/v1/campaigns/:id/analytics - Performance
   Verify: All endpoints work
```

### 9.2 Asset Routes
```
□ 9.2.1: Create api/routes/assets.ts
□ 9.2.2: POST /api/v1/assets/generate
□ 9.2.3: GET /api/v1/assets/:id
□ 9.2.4: GET /api/v1/assets/:id/download
   Verify: Assets accessible
```

### 9.3 Marketplace Routes
```
□ 9.3.1: Create api/routes/marketplace.ts
□ 9.3.2: POST /api/v1/listings - Create
□ 9.3.3: GET /api/v1/listings - List all
□ 9.3.4: GET /api/v1/listings/:id/offers - Get offers
□ 9.3.5: POST /api/v1/offers/:id/accept - Accept offer
   Verify: Listing management works
```

### 9.4 Buyer Routes
```
□ 9.4.1: Create api/routes/buyers.ts
□ 9.4.2: POST /api/v1/buyers/research - Start research
□ 9.4.3: GET /api/v1/campaigns/:id/prospects - List
□ 9.4.4: POST /api/v1/outreach/start - Start sequence
   Verify: Buyer workflow works
```

### 9.5 Transaction Routes
```
□ 9.5.1: Create api/routes/transactions.ts
□ 9.5.2: POST /api/v1/transactions - Initiate
□ 9.5.3: GET /api/v1/transactions/:id - Status
□ 9.5.4: POST /api/v1/transactions/:id/complete - Complete
   Verify: Transaction flow works
```

---

## 10. BUILDERS Integration

### 10.1 TLDBuildersConnector
```
□ 10.1.1: Create services/integrations/TLDBuildersConnector.ts
□ 10.1.2: Receive webhook when build completes
□ 10.1.3: Extract website URL, assets, brand data
□ 10.1.4: Auto-create campaign
   Verify: BUILDERS → CAPITAL flow
```

---

## 11. App Entry Point

```
□ 11.1.1: Create src/index.ts
□ 11.1.2: Mount all routes and middleware
□ 11.1.3: Add webhook handlers
□ 11.1.4: Export worker handlers
   Verify: wrangler dev works
```

---

## 12. Testing & Deployment

```
□ 12.1.1: Unit tests for scoring engine
□ 12.1.2: Integration test: campaign launch → listings → outreach
□ 12.1.3: E2E test: BUILDERS webhook → sold transaction
□ 12.2.1: wrangler deploy --env production
□ 12.2.2: Verify api.tld.capital responds
   Verify: Production live
```

---

**Total Steps**: ~120 | **Parallelizable**: Asset generation (5.1-5.4), Platform adapters (7.2.x)

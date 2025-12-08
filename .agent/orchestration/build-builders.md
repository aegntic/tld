# TLD.BUILDERS - Hyper-Detailed Build Tasks

> **Protocol**: Ultrathink + Sequential Thinking | **Spec**: 3,758 lines | **Est**: 10-12 hrs

---

## 1. Project Initialization

### 1.1 Create Directory Structure
```
□ 1.1.1: mkdir -p builders/src/{config,api/routes,api/middleware,api/validators}
□ 1.1.2: mkdir -p builders/src/services/{project,build,content,deployment,ai}
□ 1.1.3: mkdir -p builders/src/services/deployment/{adapters}
□ 1.1.4: mkdir -p builders/src/{db/repositories,storage,queue,templates,types,utils}
□ 1.1.5: mkdir -p builders/tests/{unit,integration,e2e}
   Verify: Complete structure exists
```

### 1.2 Initialize Package
```
□ 1.2.1: cd builders && npm init -y
□ 1.2.2: npm install hono @hono/zod-validator zod drizzle-orm nanoid jose date-fns mustache marked sanitize-html
□ 1.2.3: npm install -D typescript @cloudflare/workers-types wrangler vitest
□ 1.2.4: Create tsconfig.json with path aliases (@services/*, @db/*, etc.)
   Verify: tsc compiles
```

### 1.3 Wrangler Config
```
□ 1.3.1: Create wrangler.toml
□ 1.3.2: D1: DB = "tld-builders-db"
□ 1.3.3: R2: ASSETS, TEMPLATES, BUILDS buckets
□ 1.3.4: KV: CACHE namespace
□ 1.3.5: Queues: BUILD_QUEUE, DEPLOY_QUEUE (with consumers)
□ 1.3.6: Durable Objects: BUILD_STATE
□ 1.3.7: Secrets: OPENROUTER_API_KEY, VERCEL_API_TOKEN, NETLIFY_API_TOKEN
   Verify: wrangler dev starts
```

---

## 2. Type Definitions

### 2.1 Core Types
```
□ 2.1.1: Create types/index.ts - Env, AppContext, AuthenticatedUser, ApiResponse
□ 2.1.2: Create types/api.ts
   - CreateProjectRequest/Response
   - ProjectStatus enum (pending→completed)
   - BuildPhase enum (init→deploy)
   - PhaseStatus, BuildError interfaces
□ 2.1.3: Create types/build.ts
   - ImplementationStrategy, TemplateSelection
   - FeatureList, IntegrationList, CustomizationList
   - BrandingOptions, LayoutOptions
   - BuildTimeline, ResourceEstimate
□ 2.1.4: Create types/external.ts
   - TLDExpressData (from EXPRESS webhook)
   - VercelDeployment, NetlifyDeployment types
   Verify: All types compile
```

---

## 3. Database Schema

### 3.1 Project Tables
```
□ 3.1.1: Create db/migrations/001_projects.sql
   - projects table (id, domain, user_id, status, website_data JSON)
   - Indexes on status, user_id
□ 3.1.2: Add plans table
   - project_id FK, strategy JSON, timeline JSON
   - Template selection, features list
□ 3.1.3: Add builds table
   - project_id FK, status, current_phase, progress
   - Phase status tracking JSON
   Verify: FK constraints correct
```

### 3.2 Content & Deployment Tables
```
□ 3.2.1: Create db/migrations/002_content.sql
   - content table (project_id, type, headline, body, items JSON)
   - R2 keys for generated assets
□ 3.2.2: Add deployments table
   - build_id FK, platform (vercel/netlify/cloudflare)
   - status, urls JSON, dns_records JSON
□ 3.2.3: Add templates table
   - id, name, category, complexity, base_files JSON
   Verify: All tables created
```

### 3.3 Run Migrations
```
□ 3.3.1: wrangler d1 migrations apply tld-builders-db
   Verify: Schema applied
```

---

## 4. Build Orchestrator (Core)

### 4.1 BuildOrchestrator Service
```
□ 4.1.1: Create services/build/BuildOrchestrator.ts
□ 4.1.2: Implement startBuild(projectId: string): Promise<Build>
   - Validate project exists
   - Create build record
   - Push to BUILD_QUEUE
□ 4.1.3: Implement processBuild(build: Build): Promise<void>
   - Execute phases sequentially
   - Update progress after each phase
   - Handle failures with retry
□ 4.1.4: Define phase handlers:
   - initialization → scaffolding → components → pages → content → assets → optimization → packaging
   Verify: Build progresses through phases
```

### 4.2 ScaffoldingService
```
□ 4.2.1: Create services/build/ScaffoldingService.ts
□ 4.2.2: Implement scaffold(project: Project, template: Template): Promise<FileTree>
   - Load template from R2
   - Apply project-specific variables
   - Generate directory structure
   - Return manifest of files
   Verify: Scaffold creates valid structure
```

### 4.3 ComponentGenerator
```
□ 4.3.1: Create services/build/ComponentGenerator.ts
□ 4.3.2: Implement generateComponents(project: Project, plan: Plan): Promise<Component[]>
   - Hero section component
   - Features grid component
   - Pricing table component
   - CTA section component
   - Footer component
□ 4.3.3: Apply branding (colors, fonts) from project data
   Verify: Components render correctly
```

### 4.4 PageBuilder
```
□ 4.4.1: Create services/build/PageBuilder.ts
□ 4.4.2: Implement buildPages(project: Project, components: Component[]): Promise<Page[]>
   - Assemble components into pages
   - Apply layout templates
   - Generate routes
□ 4.4.3: SEO optimization (meta tags, OG tags)
   Verify: Pages have valid HTML
```

### 4.5 AssetProcessor
```
□ 4.5.1: Create services/build/AssetProcessor.ts
□ 4.5.2: Implement processAssets(project: Project): Promise<Asset[]>
   - Generate favicon from logo
   - Optimize images
   - Bundle CSS/JS
□ 4.5.3: Upload processed assets to R2
   Verify: Assets accessible via URLs
```

---

## 5. Content Generation

### 5.1 ContentGenerator Service
```
□ 5.1.1: Create services/content/ContentGenerator.ts
□ 5.1.2: Implement generateContent(type: ContentType, context: object): Promise<Content>
   - Types: hero, features, testimonials, pricing, faq, cta, about, blog, legal
□ 5.1.3: Use OpenRouter for AI generation
□ 5.1.4: Apply brand voice from project settings
   Verify: Content matches brand
```

### 5.2 SEOOptimizer
```
□ 5.2.1: Create services/content/SEOOptimizer.ts
□ 5.2.2: Implement optimize(page: Page, keywords: string[]): Promise<Page>
   - Title tag optimization
   - Meta description
   - Header hierarchy (H1→H6)
   - Internal linking suggestions
   Verify: SEO score >80
```

### 5.3 CopyWriter
```
□ 5.3.1: Create services/content/CopyWriter.ts
□ 5.3.2: Implement generateCopy(section: string, style: string): Promise<string>
   - Landing page copy
   - Call-to-action text
   - Button labels
   - Form placeholders
   Verify: Copy is conversion-focused
```

---

## 6. Deployment Services

### 6.1 DeploymentService
```
□ 6.1.1: Create services/deployment/DeploymentService.ts
□ 6.1.2: Implement deploy(build: Build, platform: Platform): Promise<Deployment>
   - Package build output
   - Call platform adapter
   - Track deployment progress
   - Return deployment URLs
   Verify: Deployment creates live URL
```

### 6.2 Vercel Adapter
```
□ 6.2.1: Create services/deployment/adapters/VercelAdapter.ts
□ 6.2.2: Implement deploy(projectName: string, files: FileTree): Promise<DeploymentResult>
   - Use Vercel REST API
   - Create project if not exists
   - Upload files
   - Trigger deployment
□ 6.2.3: Implement getStatus(deploymentId: string): Promise<Status>
   Verify: Vercel deployment succeeds
```

### 6.3 Netlify Adapter
```
□ 6.3.1: Create services/deployment/adapters/NetlifyAdapter.ts
□ 6.3.2: Match Vercel adapter interface
   Verify: Netlify deployment works
```

### 6.4 Cloudflare Pages Adapter
```
□ 6.4.1: Create services/deployment/adapters/CloudflareAdapter.ts
□ 6.4.2: Use Cloudflare Pages API
   Verify: CF Pages deployment works
```

### 6.5 DNS Manager
```
□ 6.5.1: Create services/deployment/DNSManager.ts
□ 6.5.2: Implement generateDNSRecords(domain: string, platform: Platform): DNSRecord[]
□ 6.5.3: Verify DNS propagation
   Verify: DNS records correct
```

---

## 7. API Routes

### 7.1 Project Routes
```
□ 7.1.1: Create api/routes/projects.ts
□ 7.1.2: POST /api/v1/projects - Create project
□ 7.1.3: GET /api/v1/projects/:id - Get project
□ 7.1.4: GET /api/v1/projects/:id/status - Build status
□ 7.1.5: POST /api/v1/projects/:id/build - Trigger build
□ 7.1.6: DELETE /api/v1/projects/:id - Delete project
   Verify: All CRUD works
```

### 7.2 Template Routes
```
□ 7.2.1: Create api/routes/templates.ts
□ 7.2.2: GET /api/v1/templates - List templates
□ 7.2.3: GET /api/v1/templates/:id - Template details
□ 7.2.4: GET /api/v1/templates/:id/preview - Preview template
   Verify: Templates listable
```

### 7.3 Content Routes
```
□ 7.3.1: Create api/routes/content.ts
□ 7.3.2: POST /api/v1/content/generate - Generate section
□ 7.3.3: PUT /api/v1/content/:id - Update content
   Verify: Content generation works
```

### 7.4 Webhook Routes
```
□ 7.4.1: Create api/routes/webhooks.ts
□ 7.4.2: POST /webhooks/express - Receive from TLD.EXPRESS
□ 7.4.3: POST /webhooks/deploy-status - Platform callbacks
   Verify: Webhooks trigger correctly
```

---

## 8. Queue Processing

### 8.1 Build Queue Consumer
```
□ 8.1.1: Create queue/BuildQueue.ts
□ 8.1.2: Implement queue handler for BUILD_QUEUE
□ 8.1.3: Process up to 10 builds concurrently
□ 8.1.4: Handle failures → retry up to 3x → dead letter queue
   Verify: Queue processes reliably
```

### 8.2 Deploy Queue Consumer
```
□ 8.2.1: Create queue/DeployQueue.ts
□ 8.2.2: Process deployments in order
□ 8.2.3: Notify TLD.CAPITAL on completion
   Verify: Deployments complete
```

---

## 9. App Entry Point

### 9.1 Main Application
```
□ 9.1.1: Create src/index.ts
□ 9.1.2: Mount routes, middleware
□ 9.1.3: Export queue handlers
□ 9.1.4: Export Durable Object class
   Verify: wrangler dev works
```

---

## 10. EXPRESS Integration

### 10.1 TLD.EXPRESS Connector
```
□ 10.1.1: Create services/integration/TLDExpressClient.ts
□ 10.1.2: Fetch domain analysis from EXPRESS
□ 10.1.3: Map FlipScore data to project settings
   Verify: Data flows from EXPRESS
```

### 10.2 Webhook Handler
```
□ 10.2.1: When EXPRESS sends approved domain:
   - Create project
   - Set brand assets from EXPRESS
   - Auto-start build
   Verify: End-to-end flow works
```

---

## 11. Testing & Deployment

### 11.1 Tests
```
□ 11.1.1: Unit tests for BuildOrchestrator
□ 11.1.2: Integration test: full build pipeline
□ 11.1.3: E2E test: EXPRESS webhook → deployed site
   Verify: All tests pass
```

### 11.2 Deploy
```
□ 11.2.1: wrangler deploy --env production
□ 11.2.2: Verify api.tld.builders responds
   Verify: Production live
```

---

**Total Steps**: ~110 | **Parallelizable**: Steps 4.2-4.5, Steps 5.1-5.3, Steps 6.2-6.4

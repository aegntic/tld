# TLD.BUILDERS - Complete Backend Architecture

## Executive Summary

I've designed a comprehensive backend architecture for TLD.BUILDERS that transforms domain analysis from TLD.EXPRESS into fully deployable, conversion-optimized websites. The system leverages **Cloudflare's edge infrastructure** for global performance, **Hono.js** for lightweight API handling, and **OpenRouter AI** for intelligent content generation.

---

## Project Structure

```
tld-builders/
├── src/
│   ├── index.ts                    # Application entry point
│   ├── app.ts                      # Hono app configuration
│   ├── config/
│   │   ├── index.ts                # Configuration management
│   │   ├── constants.ts            # Application constants
│   │   └── env.ts                  # Environment validation
│   ├── api/
│   │   ├── routes/
│   │   │   ├── index.ts            # Route aggregator
│   │   │   ├── projects.ts         # Project endpoints
│   │   │   ├── templates.ts        # Template endpoints
│   │   │   ├── content.ts          # Content generation
│   │   │   ├── webhooks.ts         # External webhooks
│   │   │   └── health.ts           # Health checks
│   │   ├── middleware/
│   │   │   ├── auth.ts             # JWT authentication
│   │   │   ├── rateLimit.ts        # Rate limiting
│   │   │   ├── validation.ts       # Request validation
│   │   │   ├── logging.ts          # Request logging
│   │   │   └── errors.ts           # Error handling
│   │   └── validators/
│   │       ├── project.ts          # Project schemas
│   │       ├── content.ts          # Content schemas
│   │       └── common.ts           # Shared schemas
│   ├── services/
│   │   ├── project/
│   │   │   ├── ProjectService.ts   # Project management
│   │   │   ├── PlanningService.ts  # AI planning
│   │   │   └── StatusService.ts    # Status tracking
│   │   ├── build/
│   │   │   ├── BuildOrchestrator.ts    # Build coordination
│   │   │   ├── ScaffoldingService.ts   # Code scaffolding
│   │   │   ├── ComponentGenerator.ts   # Component generation
│   │   │   ├── PageBuilder.ts          # Page assembly
│   │   │   └── AssetProcessor.ts       # Asset handling
│   │   ├── content/
│   │   │   ├── ContentGenerator.ts     # AI content
│   │   │   ├── SEOOptimizer.ts         # SEO optimization
│   │   │   ├── CopyWriter.ts           # Marketing copy
│   │   │   └── ImageGenerator.ts       # AI images
│   │   ├── deployment/
│   │   │   ├── DeploymentService.ts    # Deployment orchestration
│   │   │   ├── VercelAdapter.ts        # Vercel integration
│   │   │   ├── NetlifyAdapter.ts       # Netlify integration
│   │   │   ├── CloudflareAdapter.ts    # CF Pages integration
│   │   │   └── DNSManager.ts           # DNS configuration
│   │   ├── ai/
│   │   │   ├── OpenRouterClient.ts     # OpenRouter API
│   │   │   ├── PromptEngine.ts         # Prompt management
│   │   │   └── ResponseParser.ts       # AI response parsing
│   │   └── integration/
│   │       ├── TLDExpressClient.ts     # TLD.EXPRESS API
│   │       └── TLDCapitalClient.ts     # TLD.CAPITAL API
│   ├── db/
│   │   ├── schema.ts               # Drizzle schema
│   │   ├── migrations/             # Database migrations
│   │   ├── repositories/
│   │   │   ├── ProjectRepository.ts
│   │   │   ├── PlanRepository.ts
│   │   │   ├── BuildRepository.ts
│   │   │   ├── DeploymentRepository.ts
│   │   │   ├── ContentRepository.ts
│   │   │   └── TemplateRepository.ts
│   │   └── client.ts               # Database client
│   ├── storage/
│   │   ├── R2Client.ts             # R2 storage client
│   │   ├── TemplateStorage.ts      # Template management
│   │   └── AssetStorage.ts         # Asset management
│   ├── queue/
│   │   ├── BuildQueue.ts           # Build job queue
│   │   ├── DeployQueue.ts          # Deployment queue
│   │   └── JobProcessor.ts         # Queue processing
│   ├── templates/
│   │   ├── base/                   # Base templates
│   │   ├── components/             # Reusable components
│   │   └── layouts/                # Page layouts
│   ├── utils/
│   │   ├── crypto.ts               # Encryption utilities
│   │   ├── logger.ts               # Logging utility
│   │   ├── timing.ts               # Performance timing
│   │   └── helpers.ts              # General helpers
│   └── types/
│       ├── index.ts                # Type exports
│       ├── api.ts                  # API types
│       ├── database.ts             # Database types
│       ├── build.ts                # Build types
│       └── external.ts             # External API types
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── scripts/
│   ├── migrate.ts
│   ├── seed.ts
│   └── deploy.ts
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── deploy.yml
│       └── security.yml
├── wrangler.toml
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── drizzle.config.ts
└── README.md
```

---

## 1. Core Configuration

### `package.json`

```json
{
  "name": "tld-builders",
  "version": "1.0.0",
  "description": "Automated website generation platform for TLD ecosystem",
  "type": "module",
  "engines": {
    "node": ">=20.0.0"
  },
  "scripts": {
    "dev": "wrangler dev",
    "build": "tsc && wrangler deploy --dry-run",
    "deploy": "wrangler deploy",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "vitest run --config vitest.e2e.config.ts",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix",
    "format": "prettier --write 'src/**/*.ts'",
    "typecheck": "tsc --noEmit",
    "db:generate": "drizzle-kit generate:sqlite",
    "db:migrate": "wrangler d1 migrations apply tld-builders-db",
    "db:studio": "drizzle-kit studio",
    "security:audit": "npm audit --audit-level=high",
    "prepare": "husky install"
  },
  "dependencies": {
    "hono": "^4.0.0",
    "@hono/zod-validator": "^0.2.0",
    "drizzle-orm": "^0.29.0",
    "zod": "^3.22.0",
    "jose": "^5.2.0",
    "nanoid": "^5.0.0",
    "date-fns": "^3.0.0",
    "pino": "^8.17.0",
    "openai": "^4.28.0",
    "mustache": "^4.2.0",
    "marked": "^11.1.0",
    "sanitize-html": "^2.11.0",
    "sharp": "^0.33.0"
  },
  "devDependencies": {
    "@cloudflare/workers-types": "^4.20240117.0",
    "@types/mustache": "^4.2.5",
    "@types/sanitize-html": "^2.9.5",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "drizzle-kit": "^0.20.0",
    "eslint": "^8.56.0",
    "eslint-config-airbnb-base": "^15.0.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-import": "^2.29.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.2.0",
    "miniflare": "^3.20240129.0",
    "prettier": "^3.2.0",
    "typescript": "^5.3.0",
    "vitest": "^1.2.0",
    "wrangler": "^3.25.0",
    "@vitest/coverage-v8": "^1.2.0"
  },
  "lint-staged": {
    "*.ts": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "types": ["@cloudflare/workers-types", "node"],
    "strict": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noImplicitThis": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "baseUrl": "./src",
    "paths": {
      "@/*": ["./*"],
      "@api/*": ["./api/*"],
      "@services/*": ["./services/*"],
      "@db/*": ["./db/*"],
      "@utils/*": ["./utils/*"],
      "@types/*": ["./types/*"]
    },
    "resolveJsonModule": true,
    "isolatedModules": true,
    "allowSyntheticDefaultImports": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### `wrangler.toml`

```toml
name = "tld-builders"
main = "src/index.ts"
compatibility_date = "2024-01-15"
compatibility_flags = ["nodejs_compat"]

[vars]
ENVIRONMENT = "development"
API_VERSION = "v1"
BUILD_TIMEOUT_MS = "300000"
MAX_CONCURRENT_BUILDS = "50"

# D1 Database binding
[[d1_databases]]
binding = "DB"
database_name = "tld-builders-db"
database_id = "your-database-id"

# R2 Storage binding
[[r2_buckets]]
binding = "ASSETS"
bucket_name = "tld-builders-assets"

[[r2_buckets]]
binding = "TEMPLATES"
bucket_name = "tld-builders-templates"

[[r2_buckets]]
binding = "BUILDS"
bucket_name = "tld-builders-builds"

# KV Namespace for caching
[[kv_namespaces]]
binding = "CACHE"
id = "your-kv-id"

# Queue for build jobs
[[queues.producers]]
queue = "build-queue"
binding = "BUILD_QUEUE"

[[queues.producers]]
queue = "deploy-queue"
binding = "DEPLOY_QUEUE"

[[queues.consumers]]
queue = "build-queue"
max_batch_size = 10
max_batch_timeout = 30
max_retries = 3
dead_letter_queue = "build-dlq"

[[queues.consumers]]
queue = "deploy-queue"
max_batch_size = 5
max_batch_timeout = 30
max_retries = 3
dead_letter_queue = "deploy-dlq"

# Durable Objects for state management
[[durable_objects.bindings]]
name = "BUILD_STATE"
class_name = "BuildStateDO"

# Rate limiting
[[unsafe.bindings]]
name = "RATE_LIMITER"
type = "ratelimit"
namespace_id = "1001"
simple = { limit = 100, period = 60 }

# Secrets (set via wrangler secret put)
# OPENROUTER_API_KEY
# JWT_SECRET
# JWT_REFRESH_SECRET
# TLD_EXPRESS_API_KEY
# TLD_CAPITAL_API_KEY
# VERCEL_API_TOKEN
# NETLIFY_API_TOKEN
# ENCRYPTION_KEY

[env.staging]
vars = { ENVIRONMENT = "staging" }

[env.production]
vars = { ENVIRONMENT = "production" }
routes = [
  { pattern = "api.tld.builders", custom_domain = true }
]

# Cron triggers for maintenance
[triggers]
crons = [
  "0 */6 * * *",  # Cleanup every 6 hours
  "0 0 * * *"     # Daily reports
]
```

---

## 2. Type Definitions

### `src/types/index.ts`

```typescript
/**
 * TLD.BUILDERS Core Type Definitions
 * @module types
 */

export * from './api';
export * from './database';
export * from './build';
export * from './external';

/**
 * Environment bindings for Cloudflare Workers
 */
export interface Env {
  // Database
  DB: D1Database;
  
  // Storage
  ASSETS: R2Bucket;
  TEMPLATES: R2Bucket;
  BUILDS: R2Bucket;
  
  // Cache
  CACHE: KVNamespace;
  
  // Queues
  BUILD_QUEUE: Queue;
  DEPLOY_QUEUE: Queue;
  
  // Durable Objects
  BUILD_STATE: DurableObjectNamespace;
  
  // Rate Limiting
  RATE_LIMITER: RateLimit;
  
  // Environment Variables
  ENVIRONMENT: 'development' | 'staging' | 'production';
  API_VERSION: string;
  BUILD_TIMEOUT_MS: string;
  MAX_CONCURRENT_BUILDS: string;
  
  // Secrets
  OPENROUTER_API_KEY: string;
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  TLD_EXPRESS_API_KEY: string;
  TLD_CAPITAL_API_KEY: string;
  VERCEL_API_TOKEN: string;
  NETLIFY_API_TOKEN: string;
  ENCRYPTION_KEY: string;
}

/**
 * Application context available in request handlers
 */
export interface AppContext {
  env: Env;
  executionCtx: ExecutionContext;
  requestId: string;
  startTime: number;
  user?: AuthenticatedUser;
}

/**
 * Authenticated user from JWT
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  organizationId?: string;
  permissions: Permission[];
  iat: number;
  exp: number;
}

export type UserRole = 'admin' | 'developer' | 'user' | 'viewer';

export type Permission = 
  | 'projects:create'
  | 'projects:read'
  | 'projects:update'
  | 'projects:delete'
  | 'builds:execute'
  | 'deployments:create'
  | 'templates:manage'
  | 'admin:all';

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ResponseMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  stack?: string;
}

export interface ResponseMeta {
  requestId: string;
  timestamp: string;
  duration: number;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Pagination request parameters
 */
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
```

### `src/types/api.ts`

```typescript
/**
 * API Request/Response Types
 * @module types/api
 */

import type { z } from 'zod';
import type { 
  createProjectSchema,
  generatePlanSchema,
  buildProjectSchema,
  deployProjectSchema,
  generateContentSchema
} from '@/api/validators/project';

// Project API Types
export type CreateProjectRequest = z.infer<typeof createProjectSchema>;

export interface CreateProjectResponse {
  projectId: string;
  domain: string;
  status: ProjectStatus;
  createdAt: string;
  estimatedBuildTime: number;
}

export interface ProjectStatusResponse {
  projectId: string;
  domain: string;
  status: ProjectStatus;
  currentPhase: BuildPhase;
  progress: number;
  phases: PhaseStatus[];
  startedAt?: string;
  completedAt?: string;
  error?: BuildError;
}

export interface PhaseStatus {
  phase: BuildPhase;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  progress: number;
  startedAt?: string;
  completedAt?: string;
  duration?: number;
  details?: Record<string, unknown>;
}

export type ProjectStatus = 
  | 'pending'
  | 'planning'
  | 'generating'
  | 'building'
  | 'deploying'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type BuildPhase =
  | 'initialization'
  | 'planning'
  | 'scaffolding'
  | 'components'
  | 'pages'
  | 'content'
  | 'assets'
  | 'optimization'
  | 'packaging'
  | 'deployment';

export interface BuildError {
  phase: BuildPhase;
  code: string;
  message: string;
  recoverable: boolean;
  retryCount: number;
}

// Plan API Types
export type GeneratePlanRequest = z.infer<typeof generatePlanSchema>;

export interface GeneratePlanResponse {
  planId: string;
  projectId: string;
  strategy: ImplementationStrategy;
  timeline: BuildTimeline;
  resources: ResourceEstimate;
  createdAt: string;
}

export interface ImplementationStrategy {
  approach: 'minimal' | 'standard' | 'comprehensive' | 'enterprise';
  template: TemplateSelection;
  features: FeatureList;
  integrations: IntegrationList;
  customizations: CustomizationList;
}

export interface TemplateSelection {
  id: string;
  name: string;
  category: TemplateCategory;
  complexity: number;
  estimatedBuildTime: number;
}

export type TemplateCategory = 
  | 'landing'
  | 'portfolio'
  | 'ecommerce'
  | 'saas'
  | 'blog'
  | 'documentation'
  | 'dashboard'
  | 'marketplace';

export interface FeatureList {
  core: string[];
  optional: string[];
  premium: string[];
}

export interface IntegrationList {
  analytics: string[];
  payments: string[];
  marketing: string[];
  crm: string[];
}

export interface CustomizationList {
  branding: BrandingOptions;
  layout: LayoutOptions;
  components: ComponentOptions;
}

export interface BrandingOptions {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontHeading: string;
  fontBody: string;
  logoUrl?: string;
}

export interface LayoutOptions {
  headerStyle: 'fixed' | 'static' | 'transparent';
  footerStyle: 'minimal' | 'standard' | 'expanded';
  sidebarEnabled: boolean;
  maxWidth: 'narrow' | 'standard' | 'wide' | 'full';
}

export interface ComponentOptions {
  heroStyle: string;
  ctaStyle: string;
  cardStyle: string;
  formStyle: string;
}

export interface BuildTimeline {
  totalMinutes: number;
  phases: PhaseTimeline[];
}

export interface PhaseTimeline {
  phase: BuildPhase;
  estimatedMinutes: number;
  dependencies: BuildPhase[];
}

export interface ResourceEstimate {
  storageBytes: number;
  computeUnits: number;
  aiTokens: number;
  estimatedCost: number;
}

// Build API Types
export type BuildProjectRequest = z.infer<typeof buildProjectSchema>;

export interface BuildProjectResponse {
  buildId: string;
  projectId: string;
  status: ProjectStatus;
  queuePosition?: number;
  estimatedStartTime?: string;
  webhookUrl?: string;
}

// Deploy API Types
export type DeployProjectRequest = z.infer<typeof deployProjectSchema>;

export interface DeployProjectResponse {
  deploymentId: string;
  projectId: string;
  platform: DeploymentPlatform;
  status: DeploymentStatus;
  urls: DeploymentUrls;
  dnsRecords?: DNSRecord[];
}

export type DeploymentPlatform = 'vercel' | 'netlify' | 'cloudflare';

export type DeploymentStatus = 
  | 'queued'
  | 'building'
  | 'deploying'
  | 'propagating'
  | 'live'
  | 'failed'
  | 'cancelled';

export interface DeploymentUrls {
  preview: string;
  production?: string;
  custom?: string;
}

export interface DNSRecord {
  type: 'A' | 'AAAA' | 'CNAME' | 'TXT';
  name: string;
  value: string;
  ttl: number;
  priority?: number;
}

// Preview API Types
export interface PreviewResponse {
  previewUrl: string;
  expiresAt: string;
  screenshots: ScreenshotSet;
  lighthouse?: LighthouseScores;
}

export interface ScreenshotSet {
  desktop: string;
  tablet: string;
  mobile: string;
}

export interface LighthouseScores {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

// Content API Types
export type GenerateContentRequest = z.infer<typeof generateContentSchema>;

export interface GenerateContentResponse {
  contentId: string;
  type: ContentType;
  content: GeneratedContent;
  metadata: ContentMetadata;
}

export type ContentType = 
  | 'hero'
  | 'features'
  | 'testimonials'
  | 'pricing'
  | 'faq'
  | 'cta'
  | 'about'
  | 'blog'
  | 'legal';

export interface GeneratedContent {
  headline?: string;
  subheadline?: string;
  body?: string;
  items?: ContentItem[];
  cta?: CTAContent;
}

export interface ContentItem {
  title: string;
  description: string;
  icon?: string;
  image?: string;
  link?: string;
}

export interface CTAContent {
  primary: {
    text: string;
    url: string;
  };
  secondary?: {
    text: string;
    url: string;
  };
}

export interface ContentMetadata {
  wordCount: number;
  readingTime: number;
  keywords: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  aiModel: string;
  tokensUsed: number;
}

// Template API Types
export interface TemplateListResponse {
  templates: TemplateSummary[];
  categories: TemplateCategoryInfo[];
}

export interface TemplateSummary {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  thumbnail: string;
  features: string[];
  complexity: number;
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateCategoryInfo {
  id: TemplateCategory;
  name: string;
  description: string;
  count: number;
  icon: string;
}

// Webhook Types
export interface WebhookPayload {
  event: WebhookEvent;
  timestamp: string;
  signature: string;
  data: Record<string, unknown>;
}

export type WebhookEvent = 
  | 'domain.analyzed'
  | 'project.created'
  | 'build.started'
  | 'build.completed'
  | 'build.failed'
  | 'deployment.started'
  | 'deployment.completed'
  | 'deployment.failed';
```

### `src/types/database.ts`

```typescript
/**
 * Database Types and Interfaces
 * @module types/database
 */

import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import type { 
  projects, 
  plans, 
  builds, 
  deployments, 
  content, 
  templates,
  auditLogs 
} from '@/db/schema';

// Inferred types from schema
export type Project = InferSelectModel<typeof projects>;
export type NewProject = InferInsertModel<typeof projects>;

export type Plan = InferSelectModel<typeof plans>;
export type NewPlan = InferInsertModel<typeof plans>;

export type Build = InferSelectModel<typeof builds>;
export type NewBuild = InferInsertModel<typeof builds>;

export type Deployment = InferSelectModel<typeof deployments>;
export type NewDeployment = InferInsertModel<typeof deployments>;

export type Content = InferSelectModel<typeof content>;
export type NewContent = InferInsertModel<typeof content>;

export type Template = InferSelectModel<typeof templates>;
export type NewTemplate = InferInsertModel<typeof templates>;

export type AuditLog = InferSelectModel<typeof auditLogs>;
export type NewAuditLog = InferInsertModel<typeof auditLogs>;

// Extended types with relations
export interface ProjectWithRelations extends Project {
  plan?: Plan;
  builds: Build[];
  deployments: Deployment[];
  content: Content[];
}

export interface BuildWithLogs extends Build {
  logs: BuildLog[];
  metrics: BuildMetrics;
}

export interface BuildLog {
  id: string;
  buildId: string;
  phase: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}

export interface BuildMetrics {
  duration: number;
  phaseTimings: Record<string, number>;
  resourceUsage: {
    cpu: number;
    memory: number;
    storage: number;
  };
  aiTokens: number;
  filesGenerated: number;
  totalSize: number;
}

// Query filters
export interface ProjectFilters {
  userId?: string;
  organizationId?: string;
  status?: string[];
  domain?: string;
  templateId?: string;
  createdAfter?: Date;
  createdBefore?: Date;
}

export interface BuildFilters {
  projectId?: string;
  status?: string[];
  phase?: string;
  startedAfter?: Date;
  startedBefore?: Date;
}

export interface DeploymentFilters {
  projectId?: string;
  platform?: string;
  status?: string[];
  environment?: string;
}

// Repository interfaces
export interface IRepository<T, TNew, TFilters> {
  findById(id: string): Promise<T | null>;
  findMany(filters: TFilters, pagination: PaginationParams): Promise<T[]>;
  count(filters: TFilters): Promise<number>;
  create(data: TNew): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}

interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
```

### `src/types/build.ts`

```typescript
/**
 * Build Pipeline Types
 * @module types/build
 */

import type { BuildPhase, ImplementationStrategy } from './api';

/**
 * Build job configuration
 */
export interface BuildJob {
  id: string;
  projectId: string;
  planId: string;
  strategy: ImplementationStrategy;
  priority: BuildPriority;
  createdAt: Date;
  startedAt?: Date;
  timeout: number;
  retryCount: number;
  maxRetries: number;
}

export type BuildPriority = 'low' | 'normal' | 'high' | 'urgent';

/**
 * Build context passed between phases
 */
export interface BuildContext {
  job: BuildJob;
  project: ProjectData;
  plan: PlanData;
  workspace: WorkspaceInfo;
  artifacts: ArtifactRegistry;
  variables: BuildVariables;
  logger: BuildLogger;
}

export interface ProjectData {
  id: string;
  domain: string;
  userId: string;
  empireReport: EmpireReport;
  template: TemplateConfig;
  customizations: Record<string, unknown>;
}

export interface EmpireReport {
  domain: string;
  analysis: DomainAnalysis;
  recommendations: Recommendation[];
  scores: DomainScores;
  metadata: Record<string, unknown>;
}

export interface DomainAnalysis {
  industry: string;
  keywords: string[];
  competitors: string[];
  targetAudience: AudienceProfile;
  valueProposition: string;
  uniqueSellingPoints: string[];
}

export interface AudienceProfile {
  demographics: {
    ageRange: string;
    gender: string;
    income: string;
    location: string[];
  };
  psychographics: {
    interests: string[];
    painPoints: string[];
    goals: string[];
    values: string[];
  };
  behavior: {
    channels: string[];
    purchaseDrivers: string[];
    objections: string[];
  };
}

export interface Recommendation {
  type: 'template' | 'feature' | 'content' | 'integration';
  priority: 'required' | 'recommended' | 'optional';
  title: string;
  description: string;
  impact: number;
  effort: number;
}

export interface DomainScores {
  brandability: number;
  memorability: number;
  marketPotential: number;
  competitiveAdvantage: number;
  overall: number;
}

export interface PlanData {
  id: string;
  strategy: ImplementationStrategy;
  pages: PagePlan[];
  components: ComponentPlan[];
  content: ContentPlan[];
  assets: AssetPlan[];
}

export interface PagePlan {
  route: string;
  name: string;
  template: string;
  sections: SectionPlan[];
  seo: SEOPlan;
  conversion: ConversionPlan;
}

export interface SectionPlan {
  id: string;
  type: string;
  component: string;
  props: Record<string, unknown>;
  content: ContentReference;
  order: number;
}

export interface ContentReference {
  type: 'static' | 'generated' | 'dynamic';
  source: string;
  fallback?: unknown;
}

export interface SEOPlan {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  structuredData?: Record<string, unknown>;
}

export interface ConversionPlan {
  primaryCTA: CTAConfig;
  secondaryCTA?: CTAConfig;
  trackingEvents: TrackingEvent[];
  goals: ConversionGoal[];
}

export interface CTAConfig {
  text: string;
  url: string;
  style: 'primary' | 'secondary' | 'ghost';
  position: 'header' | 'hero' | 'inline' | 'footer' | 'sticky';
}

export interface TrackingEvent {
  name: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
}

export interface ConversionGoal {
  id: string;
  name: string;
  type: 'pageview' | 'click' | 'form' | 'purchase' | 'custom';
  target: string;
  value?: number;
}

export interface ComponentPlan {
  name: string;
  type: 'layout' | 'section' | 'ui' | 'form' | 'utility';
  variants: string[];
  props: PropDefinition[];
  dependencies: string[];
}

export interface PropDefinition {
  name: string;
  type: string;
  required: boolean;
  default?: unknown;
  description: string;
}

export interface ContentPlan {
  id: string;
  page: string;
  section: string;
  type: string;
  prompt: string;
  constraints: ContentConstraints;
}

export interface ContentConstraints {
  minWords?: number;
  maxWords?: number;
  tone: string;
  keywords: string[];
  avoidWords?: string[];
  includeElements?: string[];
}

export interface AssetPlan {
  id: string;
  type: 'image' | 'icon' | 'video' | 'font' | 'document';
  source: 'generate' | 'stock' | 'upload' | 'url';
  specification: AssetSpecification;
}

export interface AssetSpecification {
  format: string;
  dimensions?: { width: number; height: number };
  quality?: number;
  optimization: boolean;
  altText?: string;
}

export interface WorkspaceInfo {
  id: string;
  path: string;
  tempPath: string;
  outputPath: string;
  created: Date;
}

export interface ArtifactRegistry {
  files: Map<string, FileArtifact>;
  assets: Map<string, AssetArtifact>;
  content: Map<string, ContentArtifact>;
  metadata: Map<string, unknown>;
}

export interface FileArtifact {
  path: string;
  type: 'source' | 'compiled' | 'config' | 'asset';
  size: number;
  hash: string;
  created: Date;
}

export interface AssetArtifact {
  id: string;
  type: string;
  url: string;
  size: number;
  metadata: Record<string, unknown>;
}

export interface ContentArtifact {
  id: string;
  type: string;
  content: string;
  tokens: number;
  model: string;
}

export interface BuildVariables {
  environment: Record<string, string>;
  runtime: Record<string, unknown>;
  secrets: Map<string, string>;
}

export interface BuildLogger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, error?: Error, meta?: Record<string, unknown>): void;
}

/**
 * Phase executor interface
 */
export interface PhaseExecutor {
  phase: BuildPhase;
  execute(context: BuildContext): Promise<PhaseResult>;
  validate(context: BuildContext): Promise<ValidationResult>;
  rollback(context: BuildContext): Promise<void>;
}

export interface PhaseResult {
  success: boolean;
  phase: BuildPhase;
  duration: number;
  artifacts: string[];
  metrics: Record<string, number>;
  warnings: string[];
  errors: string[];
  nextPhase?: BuildPhase;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  fatal: boolean;
}

export interface ValidationWarning {
  code: string;
  message: string;
  suggestion: string;
}

/**
 * Template configuration
 */
export interface TemplateConfig {
  id: string;
  name: string;
  version: string;
  framework: 'next' | 'astro' | 'remix' | 'nuxt';
  styling: 'tailwind' | 'css' | 'scss' | 'styled';
  features: TemplateFeatures;
  structure: TemplateStructure;
}

export interface TemplateFeatures {
  ssr: boolean;
  ssg: boolean;
  api: boolean;
  auth: boolean;
  cms: boolean;
  analytics: boolean;
  forms: boolean;
  payments: boolean;
  i18n: boolean;
  darkMode: boolean;
}

export interface TemplateStructure {
  pages: string[];
  layouts: string[];
  components: string[];
  styles: string[];
  assets: string[];
  config: string[];
}
```

### `src/types/external.ts`

```typescript
/**
 * External API Types
 * @module types/external
 */

/**
 * TLD.EXPRESS API Types
 */
export interface TLDExpressWebhookPayload {
  event: 'domain.analyzed';
  timestamp: string;
  signature: string;
  data: {
    domainId: string;
    domain: string;
    userId: string;
    organizationId?: string;
    empireReport: EmpireReportPayload;
    preferences?: UserPreferences;
  };
}

export interface EmpireReportPayload {
  id: string;
  domain: string;
  createdAt: string;
  analysis: {
    industry: string;
    niche: string;
    keywords: string[];
    competitors: Competitor[];
    marketSize: MarketData;
    targetAudience: AudienceData;
    brandAnalysis: BrandData;
    seoAnalysis: SEOData;
  };
  recommendations: RecommendationData[];
  scores: ScoreData;
  rawData: Record<string, unknown>;
}

export interface Competitor {
  domain: string;
  name: string;
  traffic: number;
  keywords: string[];
  strengths: string[];
  weaknesses: string[];
}

export interface MarketData {
  totalAddressable: number;
  serviceable: number;
  targetable: number;
  growth: number;
  trends: string[];
}

export interface AudienceData {
  primary: AudienceSegment;
  secondary: AudienceSegment[];
  behaviors: BehaviorData;
}

export interface AudienceSegment {
  name: string;
  size: number;
  demographics: Record<string, string>;
  interests: string[];
  painPoints: string[];
}

export interface BehaviorData {
  channels: string[];
  devices: string[];
  purchasePatterns: string[];
  contentPreferences: string[];
}

export interface BrandData {
  nameScore: number;
  memorability: number;
  pronunciation: number;
  uniqueness: number;
  associations: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface SEOData {
  difficulty: number;
  opportunity: number;
  primaryKeywords: KeywordData[];
  longTailKeywords: KeywordData[];
  contentGaps: string[];
}

export interface KeywordData {
  keyword: string;
  volume: number;
  difficulty: number;
  cpc: number;
  intent: 'informational' | 'navigational' | 'transactional' | 'commercial';
}

export interface RecommendationData {
  id: string;
  category: string;
  priority: number;
  title: string;
  description: string;
  implementation: string;
  impact: number;
  effort: number;
  dependencies: string[];
}

export interface ScoreData {
  overall: number;
  brandability: number;
  marketPotential: number;
  competitiveAdvantage: number;
  contentOpportunity: number;
  technicalFeasibility: number;
}

export interface UserPreferences {
  template?: string;
  style?: string;
  features?: string[];
  budget?: string;
  timeline?: string;
  platform?: string;
}

/**
 * TLD.CAPITAL API Types
 */
export interface TLDCapitalTransferPayload {
  projectId: string;
  domain: string;
  userId: string;
  deployment: DeploymentData;
  analytics: AnalyticsSetup;
  marketing: MarketingAssets;
}

export interface DeploymentData {
  platform: string;
  url: string;
  customDomain?: string;
  ssl: boolean;
  cdn: boolean;
  performance: PerformanceMetrics;
}

export interface PerformanceMetrics {
  lighthouse: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };
  webVitals: {
    lcp: number;
    fid: number;
    cls: number;
    ttfb: number;
  };
}

export interface AnalyticsSetup {
  provider: string;
  trackingId: string;
  events: EventConfig[];
  goals: GoalConfig[];
}

export interface EventConfig {
  name: string;
  trigger: string;
  properties: Record<string, string>;
}

export interface GoalConfig {
  id: string;
  name: string;
  type: string;
  target: string;
  value: number;
}

export interface MarketingAssets {
  logo: AssetData;
  socialImages: SocialImages;
  copyPacks: CopyPack[];
  emailTemplates: EmailTemplate[];
}

export interface AssetData {
  url: string;
  format: string;
  dimensions: { width: number; height: number };
}

export interface SocialImages {
  og: AssetData;
  twitter: AssetData;
  facebook: AssetData;
  linkedin: AssetData;
  instagram: AssetData;
}

export interface CopyPack {
  platform: string;
  headlines: string[];
  descriptions: string[];
  ctas: string[];
  hashtags: string[];
}

export interface EmailTemplate {
  type: string;
  subject: string;
  preheader: string;
  body: string;
  cta: { text: string; url: string };
}

/**
 * OpenRouter API Types
 */
export interface OpenRouterRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stop?: string[];
  stream?: boolean;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Choice[];
  usage: Usage;
}

export interface Choice {
  index: number;
  message: ChatMessage;
  finish_reason: 'stop' | 'length' | 'content_filter';
}

export interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

/**
 * Deployment Platform Types
 */
export interface VercelDeployment {
  id: string;
  url: string;
  name: string;
  state: 'QUEUED' | 'BUILDING' | 'READY' | 'ERROR' | 'CANCELED';
  createdAt: number;
  buildingAt?: number;
  ready?: number;
  alias?: string[];
  meta?: Record<string, string>;
}

export interface NetlifyDeployment {
  id: string;
  site_id: string;
  deploy_url: string;
  deploy_ssl_url: string;
  state: 'new' | 'pending_review' | 'accepted' | 'rejected' | 'enqueued' | 'building' | 'uploading' | 'uploaded' | 'preparing' | 'prepared' | 'processing' | 'ready' | 'error' | 'retrying';
  created_at: string;
  updated_at: string;
  published_at?: string;
  commit_url?: string;
}

export interface CloudflareDeployment {
  id: string;
  project_name: string;
  url: string;
  environment: 'preview' | 'production';
  deployment_trigger: {
    type: 'ad_hoc' | 'ci' | 'api';
    metadata: Record<string, unknown>;
  };
  stages: DeploymentStage[];
  created_on: string;
  modified_on: string;
}

export interface DeploymentStage {
  name: string;
  status: 'idle' | 'active' | 'success' | 'failure' | 'skipped';
  started_on?: string;
  ended_on?: string;
}
```

---

## 3. Database Schema

### `src/db/schema.ts`

```typescript
/**
 * Database Schema Definition using Drizzle ORM
 * @module db/schema
 */

import { 
  sqliteTable, 
  text, 
  integer, 
  real,
  blob,
  index,
  uniqueIndex
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

/**
 * Projects table - Core entity for site generation
 */
export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  domain: text('domain').notNull(),
  userId: text('user_id').notNull(),
  organizationId: text('organization_id'),
  empireReportId: text('empire_report_id'),
  empireReport: text('empire_report', { mode: 'json' }),
  templateId: text('template_id').references(() => templates.id),
  customizations: text('customizations', { mode: 'json' }),
  status: text('status', { 
    enum: ['pending', 'planning', 'generating', 'building', 'deploying', 'completed', 'failed', 'cancelled'] 
  }).notNull().default('pending'),
  priority: text('priority', { 
    enum: ['low', 'normal', 'high', 'urgent'] 
  }).notNull().default('normal'),
  estimatedBuildTime: integer('estimated_build_time'),
  actualBuildTime: integer('actual_build_time'),
  errorMessage: text('error_message'),
  errorCode: text('error_code'),
  retryCount: integer('retry_count').notNull().default(0),
  maxRetries: integer('max_retries').notNull().default(3),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  startedAt: text('started_at'),
  completedAt: text('completed_at'),
}, (table) => ({
  userIdx: index('projects_user_idx').on(table.userId),
  orgIdx: index('projects_org_idx').on(table.organizationId),
  domainIdx: uniqueIndex('projects_domain_idx').on(table.domain),
  statusIdx: index('projects_status_idx').on(table.status),
  createdIdx: index('projects_created_idx').on(table.createdAt),
}));

/**
 * Plans table - AI-generated implementation strategies
 */
export const plans = sqliteTable('plans', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  version: integer('version').notNull().default(1),
  strategy: text('strategy', { mode: 'json' }).notNull(),
  pages: text('pages', { mode: 'json' }).notNull(),
  components: text('components', { mode: 'json' }).notNull(),
  contentPlan: text('content_plan', { mode: 'json' }).notNull(),
  assetPlan: text('asset_plan', { mode: 'json' }).notNull(),
  timeline: text('timeline', { mode: 'json' }).notNull(),
  resourceEstimate: text('resource_estimate', { mode: 'json' }).notNull(),
  aiModel: text('ai_model').notNull(),
  tokensUsed: integer('tokens_used').notNull(),
  generationTime: integer('generation_time'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  projectIdx: index('plans_project_idx').on(table.projectId),
  activeIdx: index('plans_active_idx').on(table.isActive),
}));

/**
 * Builds table - Execution records for site generation
 */
export const builds = sqliteTable('builds', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  planId: text('plan_id').notNull().references(() => plans.id),
  buildNumber: integer('build_number').notNull(),
  status: text('status', { 
    enum: ['queued', 'running', 'completed', 'failed', 'cancelled'] 
  }).notNull().default('queued'),
  currentPhase: text('current_phase', { 
    enum: ['initialization', 'planning', 'scaffolding', 'components', 'pages', 'content', 'assets', 'optimization', 'packaging', 'deployment'] 
  }),
  progress: real('progress').notNull().default(0),
  phaseProgress: text('phase_progress', { mode: 'json' }),
  workspaceId: text('workspace_id'),
  workspacePath: text('workspace_path'),
  outputPath: text('output_path'),
  artifactUrl: text('artifact_url'),
  artifactSize: integer('artifact_size'),
  artifactHash: text('artifact_hash'),
  filesGenerated: integer('files_generated').notNull().default(0),
  linesOfCode: integer('lines_of_code').notNull().default(0),
  aiTokensUsed: integer('ai_tokens_used').notNull().default(0),
  duration: integer('duration'),
  errorMessage: text('error_message'),
  errorStack: text('error_stack'),
  errorPhase: text('error_phase'),
  logs: text('logs', { mode: 'json' }),
  metrics: text('metrics', { mode: 'json' }),
  metadata: text('metadata', { mode: 'json' }),
  queuedAt: text('queued_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  startedAt: text('started_at'),
  completedAt: text('completed_at'),
}, (table) => ({
  projectIdx: index('builds_project_idx').on(table.projectId),
  statusIdx: index('builds_status_idx').on(table.status),
  queuedIdx: index('builds_queued_idx').on(table.queuedAt),
  projectBuildIdx: uniqueIndex('builds_project_build_idx').on(table.projectId, table.buildNumber),
}));

/**
 * Deployments table - Production deployment records
 */
export const deployments = sqliteTable('deployments', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  buildId: text('build_id').notNull().references(() => builds.id),
  platform: text('platform', { 
    enum: ['vercel', 'netlify', 'cloudflare'] 
  }).notNull(),
  environment: text('environment', { 
    enum: ['preview', 'staging', 'production'] 
  }).notNull(),
  status: text('status', { 
    enum: ['queued', 'building', 'deploying', 'propagating', 'live', 'failed', 'cancelled', 'superseded'] 
  }).notNull().default('queued'),
  platformDeploymentId: text('platform_deployment_id'),
  previewUrl: text('preview_url'),
  productionUrl: text('production_url'),
  customDomain: text('custom_domain'),
  sslEnabled: integer('ssl_enabled', { mode: 'boolean' }).notNull().default(true),
  cdnEnabled: integer('cdn_enabled', { mode: 'boolean' }).notNull().default(true),
  dnsRecords: text('dns_records', { mode: 'json' }),
  lighthouseScores: text('lighthouse_scores', { mode: 'json' }),
  webVitals: text('web_vitals', { mode: 'json' }),
  errorMessage: text('error_message'),
  errorCode: text('error_code'),
  duration: integer('duration'),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  deployedAt: text('deployed_at'),
}, (table) => ({
  projectIdx: index('deployments_project_idx').on(table.projectId),
  platformIdx: index('deployments_platform_idx').on(table.platform),
  statusIdx: index('deployments_status_idx').on(table.status),
  envIdx: index('deployments_env_idx').on(table.environment),
}));

/**
 * Content table - AI-generated content pieces
 */
export const content = sqliteTable('content', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  buildId: text('build_id').references(() => builds.id),
  page: text('page').notNull(),
  section: text('section').notNull(),
  type: text('type', { 
    enum: ['hero', 'features', 'testimonials', 'pricing', 'faq', 'cta', 'about', 'blog', 'legal', 'meta', 'custom'] 
  }).notNull(),
  contentData: text('content_data', { mode: 'json' }).notNull(),
  prompt: text('prompt'),
  constraints: text('constraints', { mode: 'json' }),
  wordCount: integer('word_count'),
  readingTime: integer('reading_time'),
  keywords: text('keywords', { mode: 'json' }),
  sentiment: text('sentiment', { enum: ['positive', 'neutral', 'negative'] }),
  aiModel: text('ai_model'),
  tokensUsed: integer('tokens_used'),
  version: integer('version').notNull().default(1),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  projectIdx: index('content_project_idx').on(table.projectId),
  pageIdx: index('content_page_idx').on(table.page),
  typeIdx: index('content_type_idx').on(table.type),
  activeIdx: index('content_active_idx').on(table.isActive),
}));

/**
 * Templates table - Reusable site frameworks
 */
export const templates = sqliteTable('templates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  category: text('category', { 
    enum: ['landing', 'portfolio', 'ecommerce', 'saas', 'blog', 'documentation', 'dashboard', 'marketplace'] 
  }).notNull(),
  framework: text('framework', { 
    enum: ['next', 'astro', 'remix', 'nuxt'] 
  }).notNull(),
  styling: text('styling', { 
    enum: ['tailwind', 'css', 'scss', 'styled'] 
  }).notNull(),
  version: text('version').notNull().default('1.0.0'),
  features: text('features', { mode: 'json' }).notNull(),
  structure: text('structure', { mode: 'json' }).notNull(),
  defaultConfig: text('default_config', { mode: 'json' }).notNull(),
  previewImages: text('preview_images', { mode: 'json' }),
  thumbnailUrl: text('thumbnail_url'),
  demoUrl: text('demo_url'),
  repositoryUrl: text('repository_url'),
  complexity: integer('complexity').notNull().default(5),
  estimatedBuildTime: integer('estimated_build_time').notNull(),
  popularity: integer('popularity').notNull().default(0),
  rating: real('rating').default(0),
  ratingCount: integer('rating_count').default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  isPremium: integer('is_premium', { mode: 'boolean' }).notNull().default(false),
  price: real('price').default(0),
  author: text('author'),
  license: text('license').default('MIT'),
  tags: text('tags', { mode: 'json' }),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  categoryIdx: index('templates_category_idx').on(table.category),
  frameworkIdx: index('templates_framework_idx').on(table.framework),
  activeIdx: index('templates_active_idx').on(table.isActive),
  popularityIdx: index('templates_popularity_idx').on(table.popularity),
}));

/**
 * Assets table - Generated and stored assets
 */
export const assets = sqliteTable('assets', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  buildId: text('build_id').references(() => builds.id),
  type: text('type', { 
    enum: ['image', 'icon', 'video', 'font', 'document', 'other'] 
  }).notNull(),
  name: text('name').notNull(),
  originalName: text('original_name'),
  mimeType: text('mime_type').notNull(),
  size: integer('size').notNull(),
  width: integer('width'),
  height: integer('height'),
  duration: integer('duration'),
  storageKey: text('storage_key').notNull(),
  publicUrl: text('public_url'),
  cdnUrl: text('cdn_url'),
  hash: text('hash').notNull(),
  altText: text('alt_text'),
  caption: text('caption'),
  isOptimized: integer('is_optimized', { mode: 'boolean' }).notNull().default(false),
  optimizationDetails: text('optimization_details', { mode: 'json' }),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  projectIdx: index('assets_project_idx').on(table.projectId),
  typeIdx: index('assets_type_idx').on(table.type),
  hashIdx: index('assets_hash_idx').on(table.hash),
}));

/**
 * Audit logs table - Comprehensive activity tracking
 */
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  organizationId: text('organization_id'),
  action: text('action').notNull(),
  resourceType: text('resource_type').notNull(),
  resourceId: text('resource_id'),
  changes: text('changes', { mode: 'json' }),
  previousState: text('previous_state', { mode: 'json' }),
  newState: text('new_state', { mode: 'json' }),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  requestId: text('request_id'),
  duration: integer('duration'),
  status: text('status', { enum: ['success', 'failure', 'partial'] }).notNull(),
  errorMessage: text('error_message'),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdx: index('audit_user_idx').on(table.userId),
  actionIdx: index('audit_action_idx').on(table.action),
  resourceIdx: index('audit_resource_idx').on(table.resourceType, table.resourceId),
  createdIdx: index('audit_created_idx').on(table.createdAt),
}));

/**
 * API Keys table - API access management
 */
export const apiKeys = sqliteTable('api_keys', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  organizationId: text('organization_id'),
  name: text('name').notNull(),
  keyHash: text('key_hash').notNull(),
  keyPrefix: text('key_prefix').notNull(),
  permissions: text('permissions', { mode: 'json' }).notNull(),
  rateLimit: integer('rate_limit').notNull().default(1000),
  usageCount: integer('usage_count').notNull().default(0),
  lastUsedAt: text('last_used_at'),
  expiresAt: text('expires_at'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdx: index('apikeys_user_idx').on(table.userId),
  keyHashIdx: uniqueIndex('apikeys_hash_idx').on(table.keyHash),
  prefixIdx: index('apikeys_prefix_idx').on(table.keyPrefix),
}));

/**
 * Webhooks table - Webhook endpoint management
 */
export const webhooks = sqliteTable('webhooks', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  organizationId: text('organization_id'),
  url: text('url').notNull(),
  events: text('events', { mode: 'json' }).notNull(),
  secret: text('secret').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  failureCount: integer('failure_count').notNull().default(0),
  lastTriggeredAt: text('last_triggered_at'),
  lastSuccessAt: text('last_success_at'),
  lastFailureAt: text('last_failure_at'),
  lastFailureReason: text('last_failure_reason'),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdx: index('webhooks_user_idx').on(table.userId),
  activeIdx: index('webhooks_active_idx').on(table.isActive),
}));

/**
 * Usage metrics table - Resource tracking
 */
export const usageMetrics = sqliteTable('usage_metrics', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  organizationId: text('organization_id'),
  period: text('period').notNull(),
  projectsCreated: integer('projects_created').notNull().default(0),
  buildsExecuted: integer('builds_executed').notNull().default(0),
  deploymentsCreated: integer('deployments_created').notNull().default(0),
  aiTokensUsed: integer('ai_tokens_used').notNull().default(0),
  storageUsedBytes: integer('storage_used_bytes').notNull().default(0),
  bandwidthUsedBytes: integer('bandwidth_used_bytes').notNull().default(0),
  apiCallsCount: integer('api_calls_count').notNull().default(0),
  computeTimeMs: integer('compute_time_ms').notNull().default(0),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userPeriodIdx: uniqueIndex('usage_user_period_idx').on(table.userId, table.period),
  periodIdx: index('usage_period_idx').on(table.period),
}));
```

### `src/db/migrations/0001_initial.sql`

```sql
-- TLD.BUILDERS Database Schema Migration
-- Version: 0001_initial
-- Created: 2024-01-20

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  domain TEXT NOT NULL,
  user_id TEXT NOT NULL,
  organization_id TEXT,
  empire_report_id TEXT,
  empire_report TEXT,
  template_id TEXT,
  customizations TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'planning', 'generating', 'building', 'deploying', 'completed', 'failed', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  estimated_build_time INTEGER,
  actual_build_time INTEGER,
  error_message TEXT,
  error_code TEXT,
  retry_count INTEGER NOT NULL DEFAULT 0,
  max_retries INTEGER NOT NULL DEFAULT 3,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  started_at TEXT,
  completed_at TEXT
);

CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_projects_org ON projects(organization_id);
CREATE UNIQUE INDEX idx_projects_domain ON projects(domain);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created ON projects(created_at);

-- Plans table
CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  strategy TEXT NOT NULL,
  pages TEXT NOT NULL,
  components TEXT NOT NULL,
  content_plan TEXT NOT NULL,
  asset_plan TEXT NOT NULL,
  timeline TEXT NOT NULL,
  resource_estimate TEXT NOT NULL,
  ai_model TEXT NOT NULL,
  tokens_used INTEGER NOT NULL,
  generation_time INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_plans_project ON plans(project_id);
CREATE INDEX idx_plans_active ON plans(is_active);

-- Templates table
CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('landing', 'portfolio', 'ecommerce', 'saas', 'blog', 'documentation', 'dashboard', 'marketplace')),
  framework TEXT NOT NULL CHECK (framework IN ('next', 'astro', 'remix', 'nuxt')),
  styling TEXT NOT NULL CHECK (styling IN ('tailwind', 'css', 'scss', 'styled')),
  version TEXT NOT NULL DEFAULT '1.0.0',
  features TEXT NOT NULL,
  structure TEXT NOT NULL,
  default_config TEXT NOT NULL,
  preview_images TEXT,
  thumbnail_url TEXT,
  demo_url TEXT,
  repository_url TEXT,
  complexity INTEGER NOT NULL DEFAULT 5,
  estimated_build_time INTEGER NOT NULL,
  popularity INTEGER NOT NULL DEFAULT 0,
  rating REAL DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  is_premium INTEGER NOT NULL DEFAULT 0,
  price REAL DEFAULT 0,
  author TEXT,
  license TEXT DEFAULT 'MIT',
  tags TEXT,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_framework ON templates(framework);
CREATE INDEX idx_templates_active ON templates(is_active);
CREATE INDEX idx_templates_popularity ON templates(popularity);

-- Builds table
CREATE TABLE IF NOT EXISTS builds (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES plans(id),
  build_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
  current_phase TEXT CHECK (current_phase IN ('initialization', 'planning', 'scaffolding', 'components', 'pages', 'content', 'assets', 'optimization', 'packaging', 'deployment')),
  progress REAL NOT NULL DEFAULT 0,
  phase_progress TEXT,
  workspace_id TEXT,
  workspace_path TEXT,
  output_path TEXT,
  artifact_url TEXT,
  artifact_size INTEGER,
  artifact_hash TEXT,
  files_generated INTEGER NOT NULL DEFAULT 0,
  lines_of_code INTEGER NOT NULL DEFAULT 0,
  ai_tokens_used INTEGER NOT NULL DEFAULT 0,
  duration INTEGER,
  error_message TEXT,
  error_stack TEXT,
  error_phase TEXT,
  logs TEXT,
  metrics TEXT,
  metadata TEXT,
  queued_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  started_at TEXT,
  completed_at TEXT
);

CREATE INDEX idx_builds_project ON builds(project_id);
CREATE INDEX idx_builds_status ON builds(status);
CREATE INDEX idx_builds_queued ON builds(queued_at);
CREATE UNIQUE INDEX idx_builds_project_number ON builds(project_id, build_number);

-- Deployments table
CREATE TABLE IF NOT EXISTS deployments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  build_id TEXT NOT NULL REFERENCES builds(id),
  platform TEXT NOT NULL CHECK (platform IN ('vercel', 'netlify', 'cloudflare')),
  environment TEXT NOT NULL CHECK (environment IN ('preview', 'staging', 'production')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'building', 'deploying', 'propagating', 'live', 'failed', 'cancelled', 'superseded')),
  platform_deployment_id TEXT,
  preview_url TEXT,
  production_url TEXT,
  custom_domain TEXT,
  ssl_enabled INTEGER NOT NULL DEFAULT 1,
  cdn_enabled INTEGER NOT NULL DEFAULT 1,
  dns_records TEXT,
  lighthouse_scores TEXT,
  web_vitals TEXT,
  error_message TEXT,
  error_code TEXT,
  duration INTEGER,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deployed_at TEXT
);

CREATE INDEX idx_deployments_project ON deployments(project_id);
CREATE INDEX idx_deployments_platform ON deployments(platform);
CREATE INDEX idx_deployments_status ON deployments(status);
CREATE INDEX idx_deployments_env ON deployments(environment);

-- Content table
CREATE TABLE IF NOT EXISTS content (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  build_id TEXT REFERENCES builds(id),
  page TEXT NOT NULL,
  section TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('hero', 'features', 'testimonials', 'pricing', 'faq', 'cta', 'about', 'blog', 'legal', 'meta', 'custom')),
  content_data TEXT NOT NULL,
  prompt TEXT,
  constraints TEXT,
  word_count INTEGER,
  reading_time INTEGER,
  keywords TEXT,
  sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  ai_model TEXT,
  tokens_used INTEGER,
  version INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_content_project ON content(project_id);
CREATE INDEX idx_content_page ON content(page);
CREATE INDEX idx_content_type ON content(type);
CREATE INDEX idx_content_active ON content(is_active);

-- Assets table
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  build_id TEXT REFERENCES builds(id),
  type TEXT NOT NULL CHECK (type IN ('image', 'icon', 'video', 'font', 'document', 'other')),
  name TEXT NOT NULL,
  original_name TEXT,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  duration INTEGER,
  storage_key TEXT NOT NULL,
  public_url TEXT,
  cdn_url TEXT,
  hash TEXT NOT NULL,
  alt_text TEXT,
  caption TEXT,
  is_optimized INTEGER NOT NULL DEFAULT 0,
  optimization_details TEXT,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_assets_project ON assets(project_id);
CREATE INDEX idx_assets_type ON assets(type);
CREATE INDEX idx_assets_hash ON assets(hash);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  organization_id TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  changes TEXT,
  previous_state TEXT,
  new_state TEXT,
  ip_address TEXT,
  user_agent TEXT,
  request_id TEXT,
  duration INTEGER,
  status TEXT NOT NULL CHECK (status IN ('success', 'failure', 'partial')),
  error_message TEXT,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- API Keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  organization_id TEXT,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  permissions TEXT NOT NULL,
  rate_limit INTEGER NOT NULL DEFAULT 1000,
  usage_count INTEGER NOT NULL DEFAULT 0,
  last_used_at TEXT,
  expires_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_apikeys_user ON api_keys(user_id);
CREATE UNIQUE INDEX idx_apikeys_hash ON api_keys(key_hash);
CREATE INDEX idx_apikeys_prefix ON api_keys(key_prefix);

-- Webhooks table
CREATE TABLE IF NOT EXISTS webhooks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  organization_id TEXT,
  url TEXT NOT NULL,
  events TEXT NOT NULL,
  secret TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  failure_count INTEGER NOT NULL DEFAULT 0,
  last_triggered_at TEXT,
  last_success_at TEXT,
  last_failure_at TEXT,
  last_failure_reason TEXT,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_webhooks_user ON webhooks(user_id);
CREATE INDEX idx_webhooks_active ON webhooks(is_active);

-- Usage metrics table
CREATE TABLE IF NOT EXISTS usage_metrics (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  organization_id TEXT,
  period TEXT NOT NULL,
  projects_created INTEGER NOT NULL DEFAULT 0,
  builds_executed INTEGER NOT NULL DEFAULT 0,
  deployments_created INTEGER NOT NULL DEFAULT 0,
  ai_tokens_used INTEGER NOT NULL DEFAULT 0,
  storage_used_bytes INTEGER NOT NULL DEFAULT 0,
  bandwidth_used_bytes INTEGER NOT NULL DEFAULT 0,
  api_calls_count INTEGER NOT NULL DEFAULT 0,
  compute_time_ms INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_usage_user_period ON usage_metrics(user_id, period);
CREATE INDEX idx_usage_period ON usage_metrics(period);

-- Add foreign key for templates after table creation
-- (SQLite limitation with circular references)

-- Triggers for updated_at
CREATE TRIGGER update_projects_timestamp 
AFTER UPDATE ON projects
BEGIN
  UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_plans_timestamp 
AFTER UPDATE ON plans
BEGIN
  UPDATE plans SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_templates_timestamp 
AFTER UPDATE ON templates
BEGIN
  UPDATE templates SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_deployments_timestamp 
AFTER UPDATE ON deployments
BEGIN
  UPDATE deployments SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_content_timestamp 
AFTER UPDATE ON content
BEGIN
  UPDATE content SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_apikeys_timestamp 
AFTER UPDATE ON api_keys
BEGIN
  UPDATE api_keys SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_webhooks_timestamp 
AFTER UPDATE ON webhooks
BEGIN
  UPDATE webhooks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER update_usage_timestamp 
AFTER UPDATE ON usage_metrics
BEGIN
  UPDATE usage_metrics SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
```

### `src/db/client.ts`

```typescript
/**
 * Database Client Configuration
 * @module db/client
 */

import { drizzle } from 'drizzle-orm/d1';
import type { D1Database } from '@cloudflare/workers-types';
import * as schema from './schema';

export type Database = ReturnType<typeof createDatabase>;

/**
 * Creates a Drizzle ORM database instance
 */
export function createDatabase(d1: D1Database) {
  return drizzle(d1, { 
    schema,
    logger: process.env.NODE_ENV === 'development'
  });
}

/**
 * Database connection wrapper with transaction support
 */
export class DatabaseClient {
  private db: Database;

  constructor(d1: D1Database) {
    this.db = createDatabase(d1);
  }

  get instance() {
    return this.db;
  }

  /**
   * Execute operations within a transaction
   */
  async transaction<T>(
    callback: (tx: Database) => Promise<T>
  ): Promise<T> {
    // D1 doesn't support true transactions yet, but we prepare for it
    return callback(this.db);
  }

  /**
   * Health check for database connectivity
   */
  async healthCheck(): Promise<{ ok: boolean; latency: number }> {
    const start = Date.now();
    try {
      await this.db.run(sql`SELECT 1`);
      return { ok: true, latency: Date.now() - start };
    } catch {
      return { ok: false, latency: Date.now() - start };
    }
  }
}

import { sql } from 'drizzle-orm';
```

---

## 4. API Routes & Validators

### `src/api/validators/project.ts`

```typescript
/**
 * Project API Request Validators
 * @module api/validators/project
 */

import { z } from 'zod';

/**
 * Domain validation pattern
 */
const domainPattern = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

/**
 * Create project request schema
 */
export const createProjectSchema = z.object({
  domain: z.string()
    .min(3, 'Domain must be at least 3 characters')
    .max(253, 'Domain must be at most 253 characters')
    .regex(domainPattern, 'Invalid domain format'),
  
  empireReportId: z.string().uuid().optional(),
  
  empireReport: z.object({
    domain: z.string(),
    analysis: z.object({
      industry: z.string(),
      niche: z.string().optional(),
      keywords: z.array(z.string()),
      competitors: z.array(z.object({
        domain: z.string(),
        name: z.string().optional(),
      })).optional(),
      targetAudience: z.record(z.unknown()).optional(),
      brandAnalysis: z.record(z.unknown()).optional(),
    }),
    recommendations: z.array(z.object({
      id: z.string(),
      category: z.string(),
      priority: z.number(),
      title: z.string(),
      description: z.string(),
    })).optional(),
    scores: z.object({
      overall: z.number().min(0).max(100),
      brandability: z.number().min(0).max(100).optional(),
      marketPotential: z.number().min(0).max(100).optional(),
    }),
  }).optional(),
  
  templateId: z.string().optional(),
  
  customizations: z.object({
    branding: z.object({
      primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      fontHeading: z.string().optional(),
      fontBody: z.string().optional(),
      logoUrl: z.string().url().optional(),
    }).optional(),
    layout: z.object({
      headerStyle: z.enum(['fixed', 'static', 'transparent']).optional(),
      footerStyle: z.enum(['minimal', 'standard', 'expanded']).optional(),
      maxWidth: z.enum(['narrow', 'standard', 'wide', 'full']).optional(),
    }).optional(),
    features: z.array(z.string()).optional(),
  }).optional(),
  
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
  
  metadata: z.record(z.unknown()).optional(),
});

/**
 * Generate plan request schema
 */
export const generatePlanSchema = z.object({
  approach: z.enum(['minimal', 'standard', 'comprehensive', 'enterprise']).optional(),
  
  focusAreas: z.array(z.enum([
    'conversion',
    'seo',
    'performance',
    'accessibility',
    'branding',
    'content',
  ])).optional(),
  
  constraints: z.object({
    maxPages: z.number().int().min(1).max(50).optional(),
    maxBuildTime: z.number().int().min(60).max(1800).optional(),
    maxTokens: z.number().int().min(1000).max(100000).optional(),
    excludeFeatures: z.array(z.string()).optional(),
  }).optional(),
  
  preferences: z.object({
    contentTone: z.enum(['professional', 'casual', 'friendly', 'formal', 'playful']).optional(),
    designStyle: z.enum(['minimal', 'modern', 'classic', 'bold', 'elegant']).optional(),
    colorScheme: z.enum(['light', 'dark', 'auto']).optional(),
  }).optional(),
});

/**
 * Build project request schema
 */
export const buildProjectSchema = z.object({
  planId: z.string().uuid().optional(),
  
  options: z.object({
    skipCache: z.boolean().optional(),
    debugMode: z.boolean().optional(),
    dryRun: z.boolean().optional(),
    parallel: z.boolean().optional(),
  }).optional(),
  
  webhookUrl: z.string().url().optional(),
  
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
});

/**
 * Deploy project request schema
 */
export const deployProjectSchema = z.object({
  buildId: z.string().uuid().optional(),
  
  platform: z.enum(['vercel', 'netlify', 'cloudflare']),
  
  environment: z.enum(['preview', 'staging', 'production']),
  
  customDomain: z.string()
    .regex(domainPattern, 'Invalid domain format')
    .optional(),
  
  options: z.object({
    setupDns: z.boolean().optional(),
    enableSsl: z.boolean().optional(),
    enableCdn: z.boolean().optional(),
    redirectWww: z.boolean().optional(),
  }).optional(),
});

/**
 * Project status query schema
 */
export const projectStatusQuerySchema = z.object({
  includePhases: z.coerce.boolean().optional(),
  includeLogs: z.coerce.boolean().optional(),
  includeMetrics: z.coerce.boolean().optional(),
});

/**
 * Project list query schema
 */
export const projectListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.string().transform(s => s.split(',')).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'domain', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().min(1).max(100).optional(),
});
```

### `src/api/validators/content.ts`

```typescript
/**
 * Content API Request Validators
 * @module api/validators/content
 */

import { z } from 'zod';

/**
 * Generate content request schema
 */
export const generateContentSchema = z.object({
  projectId: z.string().uuid(),
  
  type: z.enum([
    'hero',
    'features',
    'testimonials',
    'pricing',
    'faq',
    'cta',
    'about',
    'blog',
    'legal',
    'meta',
    'custom',
  ]),
  
  page: z.string().min(1).max(100),
  
  section: z.string().min(1).max(100),
  
  context: z.object({
    industry: z.string().optional(),
    targetAudience: z.string().optional(),
    tone: z.enum(['professional', 'casual', 'friendly', 'formal', 'playful']).optional(),
    keywords: z.array(z.string()).optional(),
    competitors: z.array(z.string()).optional(),
    uniqueSellingPoints: z.array(z.string()).optional(),
  }).optional(),
  
  constraints: z.object({
    minWords: z.number().int().min(10).max(5000).optional(),
    maxWords: z.number().int().min(10).max(5000).optional(),
    includeKeywords: z.array(z.string()).optional(),
    avoidWords: z.array(z.string()).optional(),
    includeElements: z.array(z.string()).optional(),
    format: z.enum(['plain', 'markdown', 'html']).optional(),
  }).optional(),
  
  examples: z.array(z.object({
    type: z.string(),
    content: z.string(),
    rating: z.number().min(1).max(5).optional(),
  })).optional(),
  
  previousContent: z.string().optional(),
  
  regenerate: z.boolean().optional(),
});

/**
 * Batch content generation schema
 */
export const batchContentSchema = z.object({
  projectId: z.string().uuid(),
  
  items: z.array(z.object({
    type: z.enum([
      'hero', 'features', 'testimonials', 'pricing',
      'faq', 'cta', 'about', 'blog', 'legal', 'meta', 'custom',
    ]),
    page: z.string(),
    section: z.string(),
    priority: z.number().int().min(1).max(10).optional(),
  })).min(1).max(50),
  
  sharedContext: z.object({
    industry: z.string().optional(),
    targetAudience: z.string().optional(),
    tone: z.enum(['professional', 'casual', 'friendly', 'formal', 'playful']).optional(),
    keywords: z.array(z.string()).optional(),
  }).optional(),
});

/**
 * Content optimization schema
 */
export const optimizeContentSchema = z.object({
  contentId: z.string().uuid(),
  
  optimizations: z.array(z.enum([
    'seo',
    'readability',
    'conversion',
    'accessibility',
    'grammar',
    'tone',
  ])).min(1),
  
  targetKeywords: z.array(z.string()).optional(),
  
  targetReadingLevel: z.number().int().min(5).max(18).optional(),
});
```

### `src/api/routes/projects.ts`

```typescript
/**
 * Project API Routes
 * @module api/routes/projects
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { nanoid } from 'nanoid';
import type { Env, AppContext } from '@/types';
import { 
  createProjectSchema,
  generatePlanSchema,
  buildProjectSchema,
  deployProjectSchema,
  projectStatusQuerySchema,
  projectListQuerySchema
} from '@/api/validators/project';
import { ProjectService } from '@/services/project/ProjectService';
import { PlanningService } from '@/services/project/PlanningService';
import { BuildOrchestrator } from '@/services/build/BuildOrchestrator';
import { DeploymentService } from '@/services/deployment/DeploymentService';
import { ProjectRepository } from '@/db/repositories/ProjectRepository';
import { createSuccessResponse, createErrorResponse } from '@/utils/response';
import { requireAuth, requirePermission } from '@/api/middleware/auth';
import { auditLog } from '@/api/middleware/logging';

const projects = new Hono<{ Bindings: Env; Variables: AppContext }>();

/**
 * Create a new project from domain analysis
 * @route POST /api/projects
 */
projects.post(
  '/',
  requireAuth(),
  requirePermission('projects:create'),
  zValidator('json', createProjectSchema),
  auditLog('project.create'),
  async (c) => {
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const projectService = new ProjectService(c.env);
      
      const project = await projectService.createProject({
        ...data,
        userId: user.id,
        organizationId: user.organizationId,
      });

      // Queue initial planning if empire report provided
      if (data.empireReport || data.empireReportId) {
        await c.env.BUILD_QUEUE.send({
          type: 'plan',
          projectId: project.id,
          priority: data.priority || 'normal',
        });
      }

      return c.json(createSuccessResponse({
        projectId: project.id,
        domain: project.domain,
        status: project.status,
        createdAt: project.createdAt,
        estimatedBuildTime: project.estimatedBuildTime,
      }, { requestId }), 201);

    } catch (error) {
      return c.json(createErrorResponse(
        'PROJECT_CREATE_FAILED',
        error instanceof Error ? error.message : 'Failed to create project',
        { requestId }
      ), 500);
    }
  }
);

/**
 * List projects with filtering and pagination
 * @route GET /api/projects
 */
projects.get(
  '/',
  requireAuth(),
  requirePermission('projects:read'),
  zValidator('query', projectListQuerySchema),
  async (c) => {
    const query = c.req.valid('query');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const projectRepo = new ProjectRepository(c.env.DB);
      
      const filters = {
        userId: user.role === 'admin' ? undefined : user.id,
        organizationId: user.organizationId,
        status: query.status,
      };

      const [projects, total] = await Promise.all([
        projectRepo.findMany(filters, {
          page: query.page,
          limit: query.limit,
          sortBy: query.sortBy,
          sortOrder: query.sortOrder,
        }),
        projectRepo.count(filters),
      ]);

      return c.json(createSuccessResponse(
        projects,
        {
          requestId,
          pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit),
            hasNext: query.page * query.limit < total,
            hasPrev: query.page > 1,
          },
        }
      ));

    } catch (error) {
      return c.json(createErrorResponse(
        'PROJECT_LIST_FAILED',
        error instanceof Error ? error.message : 'Failed to list projects',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Get project by ID
 * @route GET /api/projects/:id
 */
projects.get(
  '/:id',
  requireAuth(),
  requirePermission('projects:read'),
  async (c) => {
    const projectId = c.req.param('id');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const projectRepo = new ProjectRepository(c.env.DB);
      const project = await projectRepo.findById(projectId);

      if (!project) {
        return c.json(createErrorResponse(
          'PROJECT_NOT_FOUND',
          'Project not found',
          { requestId }
        ), 404);
      }

      // Authorization check
      if (user.role !== 'admin' && project.userId !== user.id) {
        return c.json(createErrorResponse(
          'FORBIDDEN',
          'Access denied',
          { requestId }
        ), 403);
      }

      return c.json(createSuccessResponse(project, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'PROJECT_FETCH_FAILED',
        error instanceof Error ? error.message : 'Failed to fetch project',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Get project build status
 * @route GET /api/projects/:id/status
 */
projects.get(
  '/:id/status',
  requireAuth(),
  requirePermission('projects:read'),
  zValidator('query', projectStatusQuerySchema),
  async (c) => {
    const projectId = c.req.param('id');
    const query = c.req.valid('query');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const projectService = new ProjectService(c.env);
      const status = await projectService.getProjectStatus(projectId, {
        includePhases: query.includePhases,
        includeLogs: query.includeLogs,
        includeMetrics: query.includeMetrics,
        userId: user.role === 'admin' ? undefined : user.id,
      });

      if (!status) {
        return c.json(createErrorResponse(
          'PROJECT_NOT_FOUND',
          'Project not found',
          { requestId }
        ), 404);
      }

      return c.json(createSuccessResponse(status, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'STATUS_FETCH_FAILED',
        error instanceof Error ? error.message : 'Failed to fetch status',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Generate implementation plan
 * @route POST /api/projects/:id/generate-plan
 */
projects.post(
  '/:id/generate-plan',
  requireAuth(),
  requirePermission('projects:update'),
  zValidator('json', generatePlanSchema),
  auditLog('project.plan'),
  async (c) => {
    const projectId = c.req.param('id');
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const planningService = new PlanningService(c.env);
      
      const plan = await planningService.generatePlan(projectId, {
        ...data,
        userId: user.id,
      });

      return c.json(createSuccessResponse({
        planId: plan.id,
        projectId: plan.projectId,
        strategy: plan.strategy,
        timeline: plan.timeline,
        resources: plan.resourceEstimate,
        createdAt: plan.createdAt,
      }, { requestId }), 201);

    } catch (error) {
      return c.json(createErrorResponse(
        'PLAN_GENERATION_FAILED',
        error instanceof Error ? error.message : 'Failed to generate plan',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Execute site build
 * @route POST /api/projects/:id/build
 */
projects.post(
  '/:id/build',
  requireAuth(),
  requirePermission('builds:execute'),
  zValidator('json', buildProjectSchema),
  auditLog('project.build'),
  async (c) => {
    const projectId = c.req.param('id');
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const buildOrchestrator = new BuildOrchestrator(c.env);
      
      const build = await buildOrchestrator.queueBuild(projectId, {
        ...data,
        userId: user.id,
      });

      return c.json(createSuccessResponse({
        buildId: build.id,
        projectId: build.projectId,
        status: build.status,
        queuePosition: build.queuePosition,
        estimatedStartTime: build.estimatedStartTime,
        webhookUrl: data.webhookUrl,
      }, { requestId }), 202);

    } catch (error) {
      return c.json(createErrorResponse(
        'BUILD_QUEUE_FAILED',
        error instanceof Error ? error.message : 'Failed to queue build',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Get build preview
 * @route GET /api/projects/:id/preview
 */
projects.get(
  '/:id/preview',
  requireAuth(),
  requirePermission('projects:read'),
  async (c) => {
    const projectId = c.req.param('id');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const projectService = new ProjectService(c.env);
      const preview = await projectService.getPreview(projectId, {
        userId: user.role === 'admin' ? undefined : user.id,
      });

      if (!preview) {
        return c.json(createErrorResponse(
          'PREVIEW_NOT_AVAILABLE',
          'Preview not available for this project',
          { requestId }
        ), 404);
      }

      return c.json(createSuccessResponse(preview, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'PREVIEW_FETCH_FAILED',
        error instanceof Error ? error.message : 'Failed to fetch preview',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Deploy project to production
 * @route POST /api/projects/:id/deploy
 */
projects.post(
  '/:id/deploy',
  requireAuth(),
  requirePermission('deployments:create'),
  zValidator('json', deployProjectSchema),
  auditLog('project.deploy'),
  async (c) => {
    const projectId = c.req.param('id');
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const deploymentService = new DeploymentService(c.env);
      
      const deployment = await deploymentService.deploy(projectId, {
        ...data,
        userId: user.id,
      });

      return c.json(createSuccessResponse({
        deploymentId: deployment.id,
        projectId: deployment.projectId,
        platform: deployment.platform,
        status: deployment.status,
        urls: {
          preview: deployment.previewUrl,
          production: deployment.productionUrl,
          custom: deployment.customDomain,
        },
        dnsRecords: deployment.dnsRecords,
      }, { requestId }), 202);

    } catch (error) {
      return c.json(createErrorResponse(
        'DEPLOYMENT_FAILED',
        error instanceof Error ? error.message : 'Failed to deploy',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Cancel project build
 * @route POST /api/projects/:id/cancel
 */
projects.post(
  '/:id/cancel',
  requireAuth(),
  requirePermission('projects:update'),
  auditLog('project.cancel'),
  async (c) => {
    const projectId = c.req.param('id');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const buildOrchestrator = new BuildOrchestrator(c.env);
      await buildOrchestrator.cancelBuild(projectId, user.id);

      return c.json(createSuccessResponse({
        projectId,
        status: 'cancelled',
        cancelledAt: new Date().toISOString(),
      }, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'CANCEL_FAILED',
        error instanceof Error ? error.message : 'Failed to cancel',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Delete project
 * @route DELETE /api/projects/:id
 */
projects.delete(
  '/:id',
  requireAuth(),
  requirePermission('projects:delete'),
  auditLog('project.delete'),
  async (c) => {
    const projectId = c.req.param('id');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const projectService = new ProjectService(c.env);
      await projectService.deleteProject(projectId, user.id);

      return c.json(createSuccessResponse({
        projectId,
        deleted: true,
        deletedAt: new Date().toISOString(),
      }, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'DELETE_FAILED',
        error instanceof Error ? error.message : 'Failed to delete project',
        { requestId }
      ), 500);
    }
  }
);

export default projects;
```

### `src/api/routes/templates.ts`

```typescript
/**
 * Template API Routes
 * @module api/routes/templates
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import type { Env, AppContext } from '@/types';
import { TemplateRepository } from '@/db/repositories/TemplateRepository';
import { createSuccessResponse, createErrorResponse } from '@/utils/response';
import { requireAuth, requirePermission } from '@/api/middleware/auth';

const templates = new Hono<{ Bindings: Env; Variables: AppContext }>();

const templateQuerySchema = z.object({
  category: z.enum([
    'landing', 'portfolio', 'ecommerce', 'saas',
    'blog', 'documentation', 'dashboard', 'marketplace'
  ]).optional(),
  framework: z.enum(['next', 'astro', 'remix', 'nuxt']).optional(),
  styling: z.enum(['tailwind', 'css', 'scss', 'styled']).optional(),
  search: z.string().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sortBy: z.enum(['popularity', 'rating', 'createdAt', 'name']).default('popularity'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * List available templates
 * @route GET /api/templates
 */
templates.get(
  '/',
  zValidator('query', templateQuerySchema),
  async (c) => {
    const query = c.req.valid('query');
    const requestId = c.get('requestId');

    try {
      const templateRepo = new TemplateRepository(c.env.DB);
      
      const filters = {
        category: query.category,
        framework: query.framework,
        styling: query.styling,
        isActive: true,
      };

      const [templateList, total] = await Promise.all([
        templateRepo.findMany(filters, {
          page: query.page,
          limit: query.limit,
          sortBy: query.sortBy,
          sortOrder: query.sortOrder,
        }),
        templateRepo.count(filters),
      ]);

      // Get category statistics
      const categories = await templateRepo.getCategoryStats();

      return c.json(createSuccessResponse({
        templates: templateList.map(t => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          description: t.description,
          category: t.category,
          framework: t.framework,
          thumbnail: t.thumbnailUrl,
          features: t.features,
          complexity: t.complexity,
          popularity: t.popularity,
          rating: t.rating,
          isPremium: t.isPremium,
          price: t.price,
          createdAt: t.createdAt,
        })),
        categories,
      }, {
        requestId,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.ceil(total / query.limit),
          hasNext: query.page * query.limit < total,
          hasPrev: query.page > 1,
        },
      }));

    } catch (error) {
      return c.json(createErrorResponse(
        'TEMPLATE_LIST_FAILED',
        error instanceof Error ? error.message : 'Failed to list templates',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Get template details
 * @route GET /api/templates/:id
 */
templates.get(
  '/:id',
  async (c) => {
    const templateId = c.req.param('id');
    const requestId = c.get('requestId');

    try {
      const templateRepo = new TemplateRepository(c.env.DB);
      const template = await templateRepo.findById(templateId);

      if (!template) {
        return c.json(createErrorResponse(
          'TEMPLATE_NOT_FOUND',
          'Template not found',
          { requestId }
        ), 404);
      }

      // Increment popularity counter
      await templateRepo.incrementPopularity(templateId);

      return c.json(createSuccessResponse({
        ...template,
        features: template.features,
        structure: template.structure,
        defaultConfig: template.defaultConfig,
        previewImages: template.previewImages,
      }, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'TEMPLATE_FETCH_FAILED',
        error instanceof Error ? error.message : 'Failed to fetch template',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Get template preview
 * @route GET /api/templates/:id/preview
 */
templates.get(
  '/:id/preview',
  async (c) => {
    const templateId = c.req.param('id');
    const requestId = c.get('requestId');

    try {
      const templateRepo = new TemplateRepository(c.env.DB);
      const template = await templateRepo.findById(templateId);

      if (!template) {
        return c.json(createErrorResponse(
          'TEMPLATE_NOT_FOUND',
          'Template not found',
          { requestId }
        ), 404);
      }

      return c.json(createSuccessResponse({
        demoUrl: template.demoUrl,
        previewImages: template.previewImages,
        structure: template.structure,
      }, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'PREVIEW_FETCH_FAILED',
        error instanceof Error ? error.message : 'Failed to fetch preview',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Admin: Create template
 * @route POST /api/templates
 */
templates.post(
  '/',
  requireAuth(),
  requirePermission('templates:manage'),
  async (c) => {
    // Template creation logic for admins
    const requestId = c.get('requestId');
    
    return c.json(createErrorResponse(
      'NOT_IMPLEMENTED',
      'Template creation via API coming soon',
      { requestId }
    ), 501);
  }
);

export default templates;
```

### `src/api/routes/content.ts`

```typescript
/**
 * Content Generation API Routes
 * @module api/routes/content
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { Env, AppContext } from '@/types';
import { 
  generateContentSchema,
  batchContentSchema,
  optimizeContentSchema
} from '@/api/validators/content';
import { ContentGenerator } from '@/services/content/ContentGenerator';
import { SEOOptimizer } from '@/services/content/SEOOptimizer';
import { ContentRepository } from '@/db/repositories/ContentRepository';
import { createSuccessResponse, createErrorResponse } from '@/utils/response';
import { requireAuth, requirePermission } from '@/api/middleware/auth';
import { auditLog } from '@/api/middleware/logging';

const content = new Hono<{ Bindings: Env; Variables: AppContext }>();

/**
 * Generate AI content
 * @route POST /api/content/generate
 */
content.post(
  '/generate',
  requireAuth(),
  requirePermission('projects:update'),
  zValidator('json', generateContentSchema),
  auditLog('content.generate'),
  async (c) => {
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const contentGenerator = new ContentGenerator(c.env);
      
      const generated = await contentGenerator.generate({
        ...data,
        userId: user.id,
      });

      return c.json(createSuccessResponse({
        contentId: generated.id,
        type: generated.type,
        content: generated.contentData,
        metadata: {
          wordCount: generated.wordCount,
          readingTime: generated.readingTime,
          keywords: generated.keywords,
          sentiment: generated.sentiment,
          aiModel: generated.aiModel,
          tokensUsed: generated.tokensUsed,
        },
      }, { requestId }), 201);

    } catch (error) {
      return c.json(createErrorResponse(
        'CONTENT_GENERATION_FAILED',
        error instanceof Error ? error.message : 'Failed to generate content',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Batch generate content
 * @route POST /api/content/batch
 */
content.post(
  '/batch',
  requireAuth(),
  requirePermission('projects:update'),
  zValidator('json', batchContentSchema),
  auditLog('content.batch'),
  async (c) => {
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const contentGenerator = new ContentGenerator(c.env);
      
      const results = await contentGenerator.batchGenerate({
        ...data,
        userId: user.id,
      });

      return c.json(createSuccessResponse({
        projectId: data.projectId,
        generated: results.successful.length,
        failed: results.failed.length,
        items: results.successful.map(item => ({
          contentId: item.id,
          type: item.type,
          page: item.page,
          section: item.section,
        })),
        errors: results.failed.map(item => ({
          type: item.type,
          page: item.page,
          error: item.error,
        })),
        totalTokens: results.totalTokens,
      }, { requestId }), 201);

    } catch (error) {
      return c.json(createErrorResponse(
        'BATCH_GENERATION_FAILED',
        error instanceof Error ? error.message : 'Failed to batch generate content',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Optimize existing content
 * @route POST /api/content/optimize
 */
content.post(
  '/optimize',
  requireAuth(),
  requirePermission('projects:update'),
  zValidator('json', optimizeContentSchema),
  auditLog('content.optimize'),
  async (c) => {
    const data = c.req.valid('json');
    const user = c.get('user');
    const requestId = c.get('requestId');

    try {
      const seoOptimizer = new SEOOptimizer(c.env);
      
      const optimized = await seoOptimizer.optimize({
        ...data,
        userId: user.id,
      });

      return c.json(createSuccessResponse({
        contentId: data.contentId,
        optimizations: optimized.appliedOptimizations,
        before: optimized.before,
        after: optimized.after,
        improvements: optimized.improvements,
      }, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'CONTENT_OPTIMIZATION_FAILED',
        error instanceof Error ? error.message : 'Failed to optimize content',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Get content by ID
 * @route GET /api/content/:id
 */
content.get(
  '/:id',
  requireAuth(),
  requirePermission('projects:read'),
  async (c) => {
    const contentId = c.req.param('id');
    const requestId = c.get('requestId');

    try {
      const contentRepo = new ContentRepository(c.env.DB);
      const contentItem = await contentRepo.findById(contentId);

      if (!contentItem) {
        return c.json(createErrorResponse(
          'CONTENT_NOT_FOUND',
          'Content not found',
          { requestId }
        ), 404);
      }

      return c.json(createSuccessResponse(contentItem, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'CONTENT_FETCH_FAILED',
        error instanceof Error ? error.message : 'Failed to fetch content',
        { requestId }
      ), 500);
    }
  }
);

/**
 * List content for a project
 * @route GET /api/content/project/:projectId
 */
content.get(
  '/project/:projectId',
  requireAuth(),
  requirePermission('projects:read'),
  async (c) => {
    const projectId = c.req.param('projectId');
    const requestId = c.get('requestId');

    try {
      const contentRepo = new ContentRepository(c.env.DB);
      const contentItems = await contentRepo.findByProject(projectId);

      return c.json(createSuccessResponse({
        projectId,
        content: contentItems,
        count: contentItems.length,
      }, { requestId }));

    } catch (error) {
      return c.json(createErrorResponse(
        'CONTENT_LIST_FAILED',
        error instanceof Error ? error.message : 'Failed to list content',
        { requestId }
      ), 500);
    }
  }
);

export default content;
```

### `src/api/routes/webhooks.ts`

```typescript
/**
 * Webhook API Routes
 * @module api/routes/webhooks
 */

import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import type { Env, AppContext } from '@/types';
import type { TLDExpressWebhookPayload } from '@/types/external';
import { ProjectService } from '@/services/project/ProjectService';
import { verifyWebhookSignature } from '@/utils/crypto';
import { createSuccessResponse, createErrorResponse } from '@/utils/response';

const webhooks = new Hono<{ Bindings: Env; Variables: AppContext }>();

const tldExpressWebhookSchema = z.object({
  event: z.literal('domain.analyzed'),
  timestamp: z.string(),
  signature: z.string(),
  data: z.object({
    domainId: z.string(),
    domain: z.string(),
    userId: z.string(),
    organizationId: z.string().optional(),
    empireReport: z.object({
      id: z.string(),
      domain: z.string(),
      createdAt: z.string(),
      analysis: z.record(z.unknown()),
      recommendations: z.array(z.record(z.unknown())).optional(),
      scores: z.record(z.number()),
      rawData: z.record(z.unknown()).optional(),
    }),
    preferences: z.record(z.unknown()).optional(),
  }),
});

/**
 * Receive domain analysis from TLD.EXPRESS
 * @route POST /api/webhooks/tld-express
 */
webhooks.post(
  '/tld-express',
  zValidator('json', tldExpressWebhookSchema),
  async (c) => {
    const payload = c.req.valid('json') as TLDExpressWebhookPayload;
    const requestId = c.get('requestId');

    try {
      // Verify webhook signature
      const rawBody = await c.req.text();
      const isValid = await verifyWebhookSignature(
        rawBody,
        payload.signature,
        c.env.TLD_EXPRESS_API_KEY
      );

      if (!isValid) {
        return c.json(createErrorResponse(
          'INVALID_SIGNATURE',
          'Webhook signature verification failed',
          { requestId }
        ), 401);
      }

      // Process the webhook
      const projectService = new ProjectService(c.env);
      
      const project = await projectService.createFromWebhook({
        domain: payload.data.domain,
        userId: payload.data.userId,
        organizationId: payload.data.organizationId,
        empireReport: payload.data.empireReport,
        preferences: payload.data.preferences,
      });

      // Queue planning job
      await c.env.BUILD_QUEUE.send({
        type: 'plan',
        projectId: project.id,
        priority: 'normal',
        source: 'tld-express-webhook',
      });

      return c.json(createSuccessResponse({
        received: true,
        projectId: project.id,
        domain: project.domain,
        status: project.status,
      }, { requestId }), 202);

    } catch (error) {
      console.error('Webhook processing error:', error);
      return c.json(createErrorResponse(
        'WEBHOOK_PROCESSING_FAILED',
        error instanceof Error ? error.message : 'Failed to process webhook',
        { requestId }
      ), 500);
    }
  }
);

/**
 * Webhook health
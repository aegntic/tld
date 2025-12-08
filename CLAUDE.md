# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TLD.EXPRESS is a domain discovery and flipping platform built with Next.js 16 and deployed on Cloudflare Pages. The platform analyzes domains for investment potential using AI-powered valuation through OpenRouter integration.

## Architecture

This is a monorepo with three main packages:

- **`express/`** - Main Next.js application (primary focus)
- **`builders/`** - Future concept-to-site pipeline (placeholder)
- **`capital/`** - Future investment services (placeholder)

### Key Technologies

- **Frontend**: Next.js 16 with App Router, React 19, TypeScript 5
- **Backend**: Cloudflare D1 database with serverless functions
- **AI**: OpenRouter integration using `@ai-sdk/openai` and Vercel AI SDK
- **Styling**: Tailwind CSS v4, GSAP animations, Framer Motion
- **Authentication**: NextAuth v5 (beta)
- **Deployment**: Cloudflare Pages + Workers with Wrangler

### Core Features

1. **Domain Analysis**: AI-powered domain scoring (0-100) with reasoning
2. **Branding Studio**: Automated brand identity generation
3. **ROI Calculator**: Investment return projections
4. **User Authentication**: NextAuth-based user system
5. **Database**: Cloudflare D1 for users and domain data

## Development Commands

### Main Express Application (express/)

```bash
# Development
npm run dev              # Start development server on localhost:3000
npm run build            # Build for production
npm start               # Start production server
npm run lint            # Run ESLint

# Cloudflare development
wrangler dev            # Test Cloudflare Workers locally
wrangler deploy         # Deploy to Cloudflare Pages
```

### Database Management

```bash
# D1 database operations
wrangler d1 execute tld-express-db --file=schema.sql    # Apply schema
wrangler d1 migrations list tld-express-db             # List migrations
wrangler d1 migrations apply tld-express-db            # Apply migrations
```

## Key Files and Structure

### Database Schema
- **`express/schema.sql`** - D1 database schema with users and domains tables
- **Database**: Cloudflare D1 with ID `7db53b08-e1df-4281-a2d2-0de59d4dbf29`

### Core Application Files
- **`express/src/app/layout.tsx`** - Root layout with Inter and Space Grotesk fonts
- **`express/src/lib/types.ts`** - TypeScript interfaces for TLDUser, Domain, AnalysisResult
- **`express/src/lib/ai-client.ts`** - OpenRouter integration with Grok models
- **`express/src/lib/auth.ts`** - NextAuth configuration
- **`express/wrangler.toml`** - Cloudflare Workers configuration

### API Routes
- **`/api/auth/[...nextauth]/route.ts`** - Authentication endpoints
- **`/api/analyze/route.ts`** - Domain analysis AI integration
- **`/api/domains/route.ts`** - Domain CRUD operations
- **`/api/stripe/route.ts`** - Payment processing
- **`/api/register/route.ts`** - User registration

### Key Components
- **`DomainAnalysis.tsx`** - Domain scoring and analysis display
- **`BrandingStudio.tsx`** - Brand identity generation
- **`ROICalculator.tsx`** - Investment return calculations
- **`DataStream.tsx`** - Real-time data visualization

## AI Integration

The platform uses OpenRouter with two model tiers:

- **Ranking Model** (`x-ai/grok-4.1-fast`): Quick domain scoring (0-100)
- **Premium Model** (`x-ai/grok-code-fast-1`): Deep analysis and "Beastmode" strategy

API key is configured in `wrangler.toml` under `OPENROUTER_API_KEY`.

## Environment Configuration

### Required Environment Variables (wrangler.toml)
- `OPENROUTER_API_KEY` - OpenRouter API access
- `NEXTAUTH_SECRET` - Authentication secret
- `NEXTAUTH_URL` - Production URL (https://tld.express)

## Deployment

The application is configured for Cloudflare Pages with serverless functions:

1. **Build**: `npm run build` creates optimized Next.js build
2. **Deploy**: `wrangler deploy` publishes to Cloudflare Pages
3. **Database**: D1 database automatically provisions with schema

## Development Notes

- TypeScript is strictly enforced with `tsconfig.json`
- ESLint configuration extends Next.js standards
- Images are unoptimized for Cloudflare compatibility
- Trailing slashes are enabled for consistent routing
- The app uses CSS custom properties for theming support
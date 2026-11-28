# TLD.

TLD. is a monorepo for a domain-investing ecosystem that covers the domain-name
lifecycle in three stages: **TLD.EXPRESS** (discover and score domains),
**TLD.BUILDERS** (generate sites for acquired domains), and **TLD.CAPITAL**
(market, list, and sell them). The original vision and design documents live in
the numbered strategy docs ([01_CORE_BUSINESS_STRATEGY.md](01_CORE_BUSINESS_STRATEGY.md),
[02_TECHNICAL_ARCHITECTURE.md](02_TECHNICAL_ARCHITECTURE.md),
[04_AGENT_SYSTEM.md](04_AGENT_SYSTEM.md)) and the older top-level overview in
[README_TLD.md](README_TLD.md).

## The three subprojects

| Folder | Service | Stack | State |
|---|---|---|---|
| [express/](express/) | TLD.EXPRESS — domain scoring ("FlipScore"), AI domain analysis, Empire Reports, web UI | Next.js 16 + React 19 + Tailwind 4, NextAuth beta, Stripe, Drizzle/D1; separate Hono API worker | Most complete; 76 tests passing |
| [builders/](builders/) | TLD.BUILDERS — project/build API for generating websites from domain concepts | Hono on Cloudflare Workers, D1 + R2 + Queues, Mustache templates | API skeleton (~250 LOC), no tests |
| [capital/](capital/) | TLD.CAPITAL — campaign, listing, and sales-automation API | Hono on Cloudflare Workers, D1 + R2 + Queues | API skeleton (~290 LOC), no tests |

### TLD.EXPRESS (express/)

- **FlipScore** domain rating (0–100) built from brandability, SEO, marketability,
  technical, and trend services ([src/services/flipscore/](express/src/services/flipscore/)).
- **AI analysis** via the Vercel AI SDK (`ai` + `@ai-sdk/openai`) pointed at
  OpenRouter (Grok models): domain ranking and a "Beastmode" business-concept
  strategy ([src/lib/ai-client.ts](express/src/lib/ai-client.ts)).
- **Web UI**: landing, login, register, dashboard, and sales pages
  ([src/app/](express/src/app/)) with NextAuth beta and a Stripe API route.
- **Two server entries**: Next.js app-router API routes (`src/app/api/*`) and a
  standalone Hono worker (`src/entry.worker.ts`, targeted by [wrangler.toml](express/wrangler.toml)).
- **Tests**: 4 Vitest files (76 tests) under [tests/](express/tests/) — verified passing.

### TLD.BUILDERS / TLD.CAPITAL (builders/, capital/)

Each is a single Hono worker file ([builders/src/entry.worker.ts](builders/src/entry.worker.ts),
[capital/src/entry.worker.ts](capital/src/entry.worker.ts)) with a handful of
REST endpoints (projects/builds and campaigns/listings respectively), a
[SQL schema](builders/schema.sql), and Cloudflare bindings (D1, R2, Queues).
They wire into marketplace platforms (Flippa, Sedo, GoDaddy, Afternic,
SendGrid) only as typed placeholders — no integration is implemented yet.

## Requirements

- Node.js 20+ and npm (express has a `package-lock.json`; builders/capital ship lockfiles too)
- For the workers: a Cloudflare account with D1, R2, and Queues (the
  `wrangler.toml` database IDs in builders/ and capital/ are literal
  `placeholder-...` strings, so `wrangler dev`/`deploy` there need real resources first)
- `OPENROUTER_API_KEY` for the AI features in express

## Install & run

TLD.EXPRESS (verified in this repo: install, test, typecheck):

```bash
cd express
npm ci
npm run dev        # Next.js dev server on http://localhost:3000
npm test           # Vitest: 76 tests
npm run typecheck  # tsc --noEmit
npm run lint
```

Builders and capital follow the same shape per [builders/package.json](builders/package.json):

```bash
cd builders   # or capital
npm install
npm run dev       # wrangler dev (needs real Cloudflare bindings configured)
npm run typecheck
```

## Project layout

```
01..06_*.md              strategy / architecture / assessment docs
README_TLD.md            original top-level overview (its express/builders links
                         predate this layout and point inside express/)
.agent/orchestration/    the multi-agent orchestration records used to build this repo
express/                 TLD.EXPRESS (Next.js app + Hono worker + Vitest tests)
builders/                TLD.BUILDERS (Cloudflare Worker skeleton)
capital/                 TLD.CAPITAL (Cloudflare Worker skeleton)
shared/                  empty (placeholder)
```

## Status & limitations

- Built in a single agent-orchestrated push (`.agent/orchestration/`); the only
  commit is `feat(express): 100% complete - deployed and verified`.
- Only express has a runnable product surface and tests; builders and capital
  are API skeletons without tests, and no end-to-end pipeline links the three
  stages yet.
- Workers use placeholder Cloudflare resource IDs (builders/capital); the
  marketplace and deployment integrations (Vercel/Netlify, Sedo/GoDaddy/
  Afternic/Flippa/SendGrid) are declared as env bindings but not implemented.
- Note: `express/wrangler.toml` currently contains committed `OPENROUTER_API_KEY`
  and `NEXTAUTH_SECRET` values — rotate and move them to secrets before any real use.

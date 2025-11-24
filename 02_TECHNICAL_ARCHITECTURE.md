# TLD.Express Technical Architecture

*Complete technical implementation framework for the Unltd-Pro-Team workflow engine*

---

## Overview

This document defines the "Unltd-Pro-Team" proprietary flow, leveraging Anthropic's Claude Code architecture. It packages our domain-flipping expertise into a reusable, black-boxed system using Plugins, Skills, Agents, Hooks, and MCP (Model Context Protocol).

**Version:** v1.0.3

---

## System Architecture

### Core Plugin: `unltd-pro-domain-flip`

**Description:** A complete OS for high-end domain flipping.
**Capabilities:**
- **Slash Commands**: Shortcuts for complex workflows
- **Subagents**: Specialized personas with distinct system prompts
- **Hooks**: Enforced quality control (no typos, corporate email)
- **MCP**: Real-time domain data fetching

### Directory Structure

```
.claude/
├── settings.json           # Global config & permissions
├── commands/               # Custom slash commands
│   ├── flip.md             # /flip - Main entry point
│   ├── analyze.md          # /analyze - ROI & Market analysis
│   └── legal.md            # /legal - Contract generation
├── agents/                 # Subagent definitions
│   ├── visionary.md        # Beastmode protocol
│   ├── analyst.md          # ROI & Data
│   ├── creative.md         # Branding
│   ├── closer.md           # Sales & Outreach
│   └── networker.md        # Retention
├── skills/                 # Specialized Skills (Dynamic Context)
│   ├── skill_beastmode.md  # 10x Thinking Patterns
│   ├── skill_valuation.md  # Financial Modeling Logic
│   ├── skill_legalese.md   # Contract Clause Library
│   └── skill_design.md     # Color Theory & Typography
├── plugins/                # Custom Plugin Modules
│   ├── plugin_market_pulse.md # Real-time trend analysis
│   └── plugin_competitor_spy.md # Competitor tracking
├── hooks/                  # Lifecycle hooks
│   ├── pre_tool_use.js     # Validation (Email, Typos)
│   └── post_tool_use.js    # Logging & Quality Check
└── mcp/                    # Model Context Protocol
    └── domain_intel.json   # MCP Server Config
```

---

## Slash Commands (Entry Points)

### `/flip [domain]`

**Description:** Initiates the full end-to-end flipping workflow.
**Workflow:**
1. Calls `Visionary` to generate "Beastmode" strategy
2. Calls `Analyst` to compute ROI
3. Calls `Creative` for branding
4. Calls `Closer` for outreach copy

**Prompt Template:**
```
Act as the Orchestrator. Take the input domain '$ARGUMENTS' and run the full Unltd-Pro-Team flow. Stop after each phase for user approval.
```

### `/analyze [domain]`

**Description:** Runs deep market analysis and ROI calculation.
**Prompt Template:**
```
Act as the Analyst. Use the `domain_intel` MCP tool to fetch data for '$ARGUMENTS'. Calculate ROI using the logic in `roi_calculator_logic.md`.
```

### `/legal [client_name]`

**Description:** Generates a lease agreement.
**Prompt Template:**
```
Act as the Closer. Draft a lease agreement for '$ARGUMENTS' using the template in `domain_lease_license_agreement.md`. Ensure all legal clauses are present.
```

---

## Agent System Definitions

### Core Agent Structure

**Visionary Agent:**
- **System Prompt:** Imported from agent definitions
- **Tools:** Web Search, Image Generation
- **Focus:** "Beastmode" thinking - expands domains into empires

**Analyst Agent:**
- **System Prompt:** Data-driven and analytical
- **Tools:** `domain_intel` MCP, Calculator
- **Constraints:** Professional tone, data-backed recommendations

**Creative Agent:**
- **System Prompt:** Branding and visual design focused
- **Tools:** Image generation, color theory, typography
- **Output:** Logos, color palettes, taglines, UI concepts

**Closer Agent:**
- **System Prompt:** Sales and negotiation expertise
- **Constraints:** Professional tone only, no typos, use `sales@tld.express`
- **Output:** Outreach copy, legal documents, deal structuring

**Networker Agent:**
- **System Prompt:** Relationship management and retention
- **Tools:** CRM integration, follow-up automation
- **Goal:** Turn one-time buyers into recurring partners

---

## Plugin Architecture

### Plugin 1: Market Pulse

**Description:** Provides real-time trend analysis to validate domain relevance.
**Capabilities:**
- **Trend Spotting:** Scans news APIs for keywords related to the domain
- **Velocity Check:** Measures how fast a niche is growing (e.g., "AI Agents" vs "NFTs")
- **Integration:** Used by the Analyst agent to adjust valuation multipliers

### Plugin 2: Competitor Spy

**Description:** Analyzes potential buyers' existing portfolios.
**Capabilities:**
- **Portfolio Scan:** Checks if a target buyer owns similar domains
- **Gap Analysis:** Identifies missing assets in a buyer's brand strategy
- **Integration:** Used by the Visionary agent to craft the "Empire" pitch

---

## Quality Control Hooks

### PreToolUse Hook (Quality Control)

**File:** `.claude/hooks/pre_tool_use.js`

**Function:** Enforces communication standards and blocks unsafe actions.

**Key Validations:**
1. **Block Intentional Typos:** Prevents deliberate misspellings
2. **Enforce Corporate Email:** All emails must come from `@tld.express` addresses
3. **Validate Legal Documents:** Ensures required clauses in lease agreements

**Implementation:**
```javascript
module.exports = async function ({ tool, input, context }) {
  // Block Intentional Typos
  if (JSON.stringify(input).match(/intentional.*typo/i)) {
    return {
      action: "block",
      message: "BLOCKED: Intentional typos are forbidden by Communication Standards v1.0.3.",
    }
  }

  // Enforce Corporate Email
  if (tool === "send_email" || tool === "draft_email") {
    if (!input.from || !input.from.endsWith("@tld.express")) {
      return {
        action: "block",
        message: "BLOCKED: All emails must be sent from a verified @tld.express address.",
      }
    }
  }

  // Validate Lease Agreement Terms
  if (tool === "write_to_file" && input.path.includes("Lease")) {
    const content = input.content || ""
    if (!content.includes("Governing Law") || !content.includes("Late Fee")) {
      return {
        action: "block",
        message: "BLOCKED: Lease agreement missing required clauses (Governing Law, Late Fee).",
      }
    }
  }

  return { action: "allow" }
}
```

### PostToolUse Hook (Logging)

**File:** `.claude/hooks/post_tool_use.js`

**Function:** Logs actions for audit trail.

**Implementation:**
```javascript
const fs = require("fs")
const path = require("path")

module.exports = async function ({ tool, input, result, context }) {
  const logEntry = `
---
Timestamp: ${new Date().toISOString()}
Tool: ${tool}
Input Summary: ${JSON.stringify(input).substring(0, 100)}...
Result Status: ${result.status}
---
`

  // Append to project log
  fs.appendFileSync(path.join(process.cwd(), "project_log.md"), logEntry)

  return { action: "continue" }
}
```

---

## MCP Configuration (Model Context Protocol)

### Domain Intelligence Server

**File:** `.claude/mcp/domain_intel.json`

**Configuration:**
```json
{
  "mcpServers": {
    "domain_intel": {
      "command": "node",
      "args": ["./mcp-servers/domain-intel/index.js"],
      "env": {
        "GODADDY_API_KEY": "${GODADDY_API_KEY}",
        "NAMECHEAP_API_KEY": "${NAMECHEAP_API_KEY}"
      },
      "permissions": {
        "network": ["api.godaddy.com", "api.namecheap.com"]
      }
    }
  }
}
```

### Available Tools

#### `get_whois`
- **Description:** Retrieves WHOIS registration data for a domain
- **Parameters:** `domain` (string)
- **Returns:** JSON object with registrar, creation date, expiry date

#### `get_valuation`
- **Description:** Estimates the market value of a domain
- **Parameters:** `domain` (string)
- **Returns:** JSON object with `estimated_value` (USD) and `confidence_score`

#### `check_availability`
- **Description:** Checks if a domain is available for registration
- **Parameters:** `domain` (string)
- **Returns:** Boolean `available`

### MCP Server Implementation Stub

**File:** `mcp-servers/domain-intel/index.js`

```javascript
#!/usr/bin/env node

/**
 * Domain Intel MCP Server (Stub)
 * Connects to GoDaddy/Namecheap APIs.
 */

const { Server } = require("@modelcontextprotocol/sdk/server/index.js")
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js")

const server = new Server(
  {
    name: "domain-intel",
    version: "1.0.3",
  },
  {
    capabilities: {
      tools: {},
    },
  },
)

server.setRequestHandler("call_tool", async (request) => {
  const { name, arguments } = request.params

  if (name === "get_whois") {
    return {
      content: [{ type: "text", text: JSON.stringify({ registrar: "GoDaddy", created: "2020-01-01" }) }],
    }
  }

  // ... other tools ...

  throw new Error("Tool not found")
})

const transport = new StdioServerTransport()
await server.connect(transport)
```

---

## Frontend Design System: "Void Luxury"

**Version:** v2.0.0

### Design Philosophy
- **Concept:** "Void Luxury" / "Stealth Wealth"
- **Vibe:** Exclusive, automated, surgical, infinite
- **Metaphor:** A bioluminescent dashboard floating in deep space
- **Motion:** Fluid, organic, "alive" - elements breathe and react

### Color Palette

#### Backgrounds
- **Void Black:** `#050505` (Infinite depth)
- **Deep Navy:** `#02040A` (Subtle volume)
- **Panel Surface:** `rgba(17, 17, 17, 0.6)` (Glassmorphism)

#### Accents (Bioluminescence)
- **Gold Value:** `#FFD700` (Wealth, ROI, Success)
- **Cyan Data:** `#00F0FF` (Activity, Connectivity, Agents)
- **Magenta Alert:** `#FF00FF` (Critical Actions, Warnings)
- **Neon Lime:** `#CCFF00` (Growth, Positive Delta)
- **Silver Structure:** `#C0C0C0` (Skeleton, Inactive states)

### Typography
- **Headings:** `Inter` or `Space Grotesk`. Uppercase, wide tracking
- **Data/Code:** `JetBrains Mono`. Crisp, technical, small
- **Body:** `Inter`. High legibility, low contrast for secondary text

### UI Components

#### The "Void" Card
- **Material:** Dark glass (`backdrop-filter: blur(12px)`)
- **Border:** 1px solid `rgba(192, 192, 192, 0.1)` (Silver)
- **Hover:** "Lift" effect (`transform: translateY(-4px)`), border brightens to Cyan or Gold
- **Shadow:** Deep, soft ambient shadow (`box-shadow: 0 20px 50px rgba(0,0,0,0.8)`)

#### Data Visualization
- **Charts:** Minimal lines with glowing accent colors
- **Progress Bars:** Animated fill with gradient matching success state
- **Status Indicators:** Pulsing dots for active processes

---

## Technical Implementation Stack

### Development Environment
- **Frontend Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS with custom design system tokens
- **State Management:** Zustand (lightweight)
- **Icons:** Lucide React
- **Animations:** Framer Motion

### Backend Services
- **AI Core:** LangChain.js with local LLMs or HuggingFace Inference API
- **Database:** Supabase (Free Tier)
- **File Storage:** Vercel Blob (for generated assets)
- **Email:** Resend (transactional)

### Deployment Architecture
- **Frontend:** Vercel (Free Tier)
- **API Routes:** Vercel Serverless Functions
- **Database:** Supabase (Free Tier)
- **Asset Hosting:** Vercel Blob + CDN
- **Domain:** tld.express

### Security & Performance
- **Authentication:** NextAuth.js with GitHub/Google OAuth
- **Rate Limiting:** Upstash Redis
- **Caching:** Vercel Edge Cache
- **Monitoring:** Vercel Analytics + custom error tracking

---

## Component Library

### Core Components

#### Domain Card Component
```jsx
export function DomainCard({ domain, valuation, trends }) {
  return (
    <div className="void-card hover-lift">
      <div className="flex justify-between items-start">
        <h3 className="text-gold">{domain}</h3>
        <span className="text-cyan">${valuation}</span>
      </div>
      <div className="data-visualization">
        <TrendChart data={trends} />
      </div>
    </div>
  )
}
```

#### Agent Status Component
```jsx
export function AgentStatus({ agents }) {
  return (
    <div className="agent-grid">
      {agents.map(agent => (
        <div key={agent.id} className={`agent-status ${agent.status}`}>
          <div className="status-dot pulse-cyan" />
          <span className="text-silver">{agent.name}</span>
        </div>
      ))}
    </div>
  )
}
```

#### ROI Calculator Component
```jsx
export function ROICalculator({ domain, acquisitionCost }) {
  const [roi, setROI] = useState(null)

  return (
    <div className="roi-calculator void-card">
      <h4 className="text-gold">ROI Projection</h4>
      <ROIChart data={roi} />
      <div className="roi-metrics">
        <Metric label="Quick Flip" value={roi?.flip} />
        <Metric label="Rental Yield" value={roi?.rental} />
        <Metric label="Break-even" value={roi?.breakEven} />
      </div>
    </div>
  )
}
```

---

## Integration Patterns

### MCP Integration Pattern
```javascript
// Domain Intel MCP Usage
const domainData = await useMCPTool('domain_intel', 'get_whois', { domain })
const valuation = await useMCPTool('domain_intel', 'get_valuation', { domain })
```

### Agent Communication Pattern
```javascript
// Agent Workflow Orchestration
async function runFlipWorkflow(domain) {
  const visionary = await callAgent('visionary', { domain })
  const analyst = await callAgent('analyst', { domain, strategy: visionary.output })
  const creative = await callAgent('creative', { domain, vision: visionary.output })
  const closer = await callAgent('closer', { domain, assets: creative.output })

  return compileEmpireReport({ visionary, analyst, creative, closer })
}
```

### Quality Control Pattern
```javascript
// Pre-tool validation
const validation = await runHook('pre_tool_use', { tool: 'send_email', input })
if (validation.action === 'block') {
  throw new Error(validation.message)
}
```

---

## Testing & Quality Assurance

### Unit Testing
- Jest for component testing
- Testing Library for user behavior testing
- MCP server testing with mock APIs

### Integration Testing
- End-to-end workflow testing
- Agent communication validation
- Hook enforcement verification

### Performance Monitoring
- Core Web Vitals tracking
- MCP response time monitoring
- Agent workflow completion time

---

## Deployment & Distribution

### Plugin Distribution
1. **Zip the `.claude` directory** with all configurations
2. **Create installation guide** with `claude plugin install` instructions
3. **Publish to internal registry** for team distribution
4. **Version control** with semantic versioning

### Continuous Deployment
- **GitHub Actions** for automated testing and deployment
- **Vercel Preview** deployments for PR testing
- **Supabase Migrations** for database schema updates

---

## Monitoring & Maintenance

### System Health Monitoring
- **Agent Performance Metrics**
- **MCP Service Availability**
- **User Workflow Success Rates**
- **Quality Control Hook Effectiveness**

### Maintenance Procedures
- **Daily:** Automated backup and health checks
- **Weekly:** Performance review and optimization
- **Monthly:** Plugin updates and dependency security scans
- **Quarterly:** Architecture review and scalability planning

---

*This document represents the complete technical architecture for the TLD.Express platform, combining the Unltd-Pro-Team workflow engine with modern web technologies and quality control systems.*
# TLD Multi-Agent Orchestration - Hyper-Detailed Task List

> **Protocol**: All tasks use **Sequential Thinking** - break down → execute → validate → next

---

## Phase 1: Project Foundation

### 1.1 Initialize Orchestrator Project
**Agent**: Any | **Est**: 30min | **Deps**: None

```
□ Step 1.1.1: Create directory structure
  Command: mkdir -p orchestrator/src/{config,api/routes,services,db,types}
  Verify: ls -la orchestrator/src shows all directories

□ Step 1.1.2: Initialize npm project
  Command: cd orchestrator && npm init -y
  Verify: package.json exists with name "tld-orchestrator"

□ Step 1.1.3: Install core dependencies
  Command: npm install hono @hono/zod-validator zod nanoid drizzle-orm
  Verify: node_modules folder populated, package.json has dependencies

□ Step 1.1.4: Install dev dependencies
  Command: npm install -D typescript @cloudflare/workers-types wrangler vitest
  Verify: devDependencies in package.json

□ Step 1.1.5: Create tsconfig.json
  File: orchestrator/tsconfig.json
  Content: Standard strict TS config with ES2022 target
  Verify: tsc --noEmit runs without errors

□ Step 1.1.6: Create wrangler.toml
  File: orchestrator/wrangler.toml
  Content: Worker config with D1, KV, Queue bindings
  Verify: wrangler dev starts without config errors
```

---

### 1.2 Define TypeScript Interfaces
**Agent**: Any | **Est**: 45min | **Deps**: 1.1

```
□ Step 1.2.1: Create Agent interface
  File: orchestrator/src/types/agent.ts
  Fields: id, name, platform, capabilities[], status, lastHeartbeat
  Verify: tsc compiles without errors

□ Step 1.2.2: Create ContextEntry interface
  File: orchestrator/src/types/context.ts
  Fields: key, value, owner, ttl, visibility, timestamps
  Verify: Import works in other files

□ Step 1.2.3: Create Task interface
  File: orchestrator/src/types/task.ts
  Fields: id, type, priority, status, assignedAgent, dependencies[], payload, result
  Verify: All TaskType enum values defined

□ Step 1.2.4: Create Workflow interfaces
  File: orchestrator/src/types/workflow.ts
  Fields: Workflow{id, name, trigger, steps[]}, WorkflowStep{id, taskType, agent, inputs, outputs}
  Verify: Circular dependencies avoided

□ Step 1.2.5: Create index barrel export
  File: orchestrator/src/types/index.ts
  Content: export * from './agent', './context', './task', './workflow'
  Verify: import { Agent, Task } from './types' works
```

---

### 1.3 Create Database Schema
**Agent**: Any | **Est**: 30min | **Deps**: 1.2

```
□ Step 1.3.1: Create agents table SQL
  File: orchestrator/src/db/schema.sql
  Table: agents (id TEXT PK, name, platform, capabilities JSON, status, last_heartbeat, timestamps)
  Verify: SQL syntax valid

□ Step 1.3.2: Add context_entries table
  Table: context_entries (key TEXT PK, value JSON, owner_agent_id FK, visibility, ttl_seconds, expires_at, timestamps)
  Indexes: owner_agent_id, expires_at
  Verify: Foreign key to agents defined

□ Step 1.3.3: Add tasks table
  Table: tasks (id TEXT PK, type, priority, status, assigned_agent_id FK, dependencies JSON, payload JSON, result JSON, workflow_id, timestamps)
  Indexes: status+priority, assigned_agent_id, workflow_id
  Verify: All status enum values match TypeScript

□ Step 1.3.4: Add workflows table
  Table: workflows (id TEXT PK, name UNIQUE, trigger_pattern, steps JSON, timestamps)
  Verify: Trigger pattern supports regex

□ Step 1.3.5: Add audit_log table
  Table: audit_log (id TEXT PK, agent_id FK, action, resource_type, resource_id, payload JSON, created_at)
  Indexes: agent_id, created_at
  Verify: Partition-friendly for time-series queries

□ Step 1.3.6: Run migration
  Command: wrangler d1 execute tld-orchestrator-db --file=src/db/schema.sql
  Verify: wrangler d1 execute "SELECT name FROM sqlite_master" shows all tables
```

---

## Phase 2: Core Services

### 2.1 Implement Context Store Service
**Agent**: Any | **Est**: 1hr | **Deps**: 1.3

```
□ Step 2.1.1: Create ContextStore class skeleton
  File: orchestrator/src/services/ContextStore.ts
  Methods: write(), read(), delete(), subscribe(), cleanup()
  Verify: Class compiles with stub implementations

□ Step 2.1.2: Implement write() method
  Logic: 
    1. Validate key format (alphanumeric + dots)
    2. Check owner agent exists
    3. Calculate expires_at from ttl
    4. Upsert to D1
    5. Publish to KV for fast reads
  Verify: Unit test passes for write + read roundtrip

□ Step 2.1.3: Implement read() method
  Logic:
    1. Try KV first (cache hit)
    2. Fall back to D1 (cache miss)
    3. Check visibility permissions
    4. Return null if expired
  Verify: Cache invalidation works correctly

□ Step 2.1.4: Implement delete() method
  Logic:
    1. Verify owner or admin
    2. Remove from D1
    3. Remove from KV
    4. Log to audit_log
  Verify: Deleted entries not readable

□ Step 2.1.5: Implement cleanup() scheduled task
  Logic:
    1. Query expired entries
    2. Batch delete from D1
    3. Batch delete from KV
  Cron: Every 5 minutes
  Verify: Expired entries removed within 10 minutes
```

---

### 2.2 Implement Task Queue Service
**Agent**: Any | **Est**: 1.5hr | **Deps**: 2.1

```
□ Step 2.2.1: Create TaskQueue class skeleton
  File: orchestrator/src/services/TaskQueue.ts
  Methods: submit(), claim(), complete(), fail(), getStatus(), getNext()
  Verify: Class compiles

□ Step 2.2.2: Implement submit() method
  Logic:
    1. Validate task payload against TaskType schema
    2. Verify dependencies exist (if provided)
    3. Generate task ID with nanoid
    4. Insert to D1 with status='pending'
    5. If dependencies empty, add to Cloudflare Queue
  Verify: Task appears in DB with correct status

□ Step 2.2.3: Implement claim() method
  Logic:
    1. Agent provides its ID and capabilities
    2. Query next eligible task (matching type, status='pending', deps satisfied)
    3. Atomic update: status='assigned', assigned_agent_id
    4. Return task to agent
  Verify: Race condition prevented with transaction

□ Step 2.2.4: Implement complete() method
  Logic:
    1. Verify agent owns task
    2. Update status='completed', result=payload
    3. Check if other tasks were waiting on this (dependencies)
    4. Unblock dependent tasks → add to queue
  Verify: Downstream tasks trigger correctly

□ Step 2.2.5: Implement fail() method
  Logic:
    1. Verify agent owns task
    2. Update status='failed', result={error}
    3. Optionally retry (if retries < max)
    4. Notify workflow engine if part of workflow
  Verify: Retry logic respects max attempts

□ Step 2.2.6: Implement getNext() for queue consumer
  Logic:
    1. Batch dequeue from Cloudflare Queue
    2. Route to appropriate agent based on task.type
  Verify: Tasks distributed across agents
```

---

### 2.3 Implement Agent Registry Service
**Agent**: Any | **Est**: 45min | **Deps**: 1.3

```
□ Step 2.3.1: Create AgentRegistry class skeleton
  File: orchestrator/src/services/AgentRegistry.ts
  Methods: register(), heartbeat(), getAgent(), getAvailable(), deregister()
  Verify: Class compiles

□ Step 2.3.2: Implement register() method
  Logic:
    1. Validate agent name is one of 6 known agents
    2. Validate platform assignment
    3. Upsert to D1 with status='idle'
  Verify: Duplicate registration updates existing record

□ Step 2.3.3: Implement heartbeat() method
  Logic:
    1. Update last_heartbeat timestamp
    2. Optionally update status
    3. Set TTL in KV for fast "is alive" checks
  Verify: Heartbeat updates timestamp within 1s

□ Step 2.3.4: Implement getAvailable() method
  Logic:
    1. Query agents WHERE status='idle' AND last_heartbeat > (now - 30s)
    2. Filter by capabilities if task type provided
    3. Return sorted by last_heartbeat (oldest first for fairness)
  Verify: Stale agents excluded

□ Step 2.3.5: Implement health check cron
  Logic:
    1. Query agents WHERE last_heartbeat < (now - 60s)
    2. Update status='offline'
    3. Reassign any claimed tasks back to pending
  Cron: Every 30 seconds
  Verify: Offline agents marked correctly
```

---

### 2.4 Implement Workflow Engine Service
**Agent**: Any | **Est**: 2hr | **Deps**: 2.1, 2.2, 2.3

```
□ Step 2.4.1: Create WorkflowEngine class skeleton
  File: orchestrator/src/services/WorkflowEngine.ts
  Methods: execute(), stepComplete(), abort(), getStatus()
  Verify: Class compiles

□ Step 2.4.2: Seed default workflows
  Workflow: /flip {domain}
  Steps:
    1. visionary → domain_analysis
    2. (parallel) analyst → roi_calculation, creative → brand_creation
    3. closer → sales_materials
  Verify: Workflow inserted to DB

□ Step 2.4.3: Implement execute() method
  Logic:
    1. Parse trigger pattern, extract arguments
    2. Create workflow instance ID
    3. Write initial context (domain, timestamp, user)
    4. Submit first step as task
    5. Return workflow instance ID
  Verify: First task appears in queue

□ Step 2.4.4: Implement stepComplete() callback
  Logic:
    1. Mark step complete in workflow instance
    2. Write outputs to context
    3. Determine next steps (respect parallel groups)
    4. Submit next tasks
    5. If all steps done, mark workflow complete
  Verify: Parallel steps submitted together

□ Step 2.4.5: Implement abort() method
  Logic:
    1. Mark workflow as aborted
    2. Cancel pending tasks
    3. Clean up context (optional)
  Verify: In-flight tasks stop cleanly

□ Step 2.4.6: Add workflow instance tracking
  Table: workflow_instances (id, workflow_id, status, current_step, context snapshot, timestamps)
  Verify: Can resume from last checkpoint
```

---

## Phase 3: API Layer

### 3.1 Create API Routes
**Agent**: Any | **Est**: 1hr | **Deps**: Phase 2

```
□ Step 3.1.1: Create Hono app entry point
  File: orchestrator/src/index.ts
  Content: Initialize Hono, add middleware, mount routes
  Verify: wrangler dev shows "Listening on..."

□ Step 3.1.2: Create context routes
  File: orchestrator/src/api/routes/context.ts
  Endpoints:
    POST /context/write - Write entry
    GET /context/read/:key - Read entry
    DELETE /context/:key - Delete entry
  Verify: curl tests pass for all endpoints

□ Step 3.1.3: Create task routes
  File: orchestrator/src/api/routes/tasks.ts
  Endpoints:
    POST /tasks - Submit task
    GET /tasks/:id - Get task status
    POST /tasks/:id/claim - Agent claims task
    POST /tasks/:id/complete - Mark complete
    POST /tasks/:id/fail - Mark failed
  Verify: Full task lifecycle works via API

□ Step 3.1.4: Create agent routes
  File: orchestrator/src/api/routes/agents.ts
  Endpoints:
    POST /agents/register - Register agent
    POST /agents/:id/heartbeat - Send heartbeat
    GET /agents - List all agents
    GET /agents/available - List available agents
  Verify: Agent registration and heartbeat work

□ Step 3.1.5: Create workflow routes
  File: orchestrator/src/api/routes/workflows.ts
  Endpoints:
    POST /workflows/execute - Start workflow
    GET /workflows/:id - Get workflow status
    POST /workflows/:id/abort - Abort workflow
  Verify: /flip workflow executes end-to-end
```

---

## Phase 4: Platform Integration

### 4.1 Connect TLD.EXPRESS
**Agent**: Any | **Est**: 1hr | **Deps**: Phase 3

```
□ Step 4.1.1: Create EXPRESS connector client
  File: express/src/services/integration/OrchestratorClient.ts
  Methods: writeContext(), readContext(), submitTask()
  Verify: Import works in EXPRESS codebase

□ Step 4.1.2: Hook FlipScore completion to context write
  Location: express/src/services/flipscore/index.ts
  Logic: After FlipScore calculated, write to shared context
  Key: domains.{domain}.flipscore
  Verify: FlipScore appears in orchestrator context

□ Step 4.1.3: Hook buyer list to context write
  Location: express/src/services/buyers/BuyerIntelligenceEngine.ts
  Key: domains.{domain}.buyers
  Verify: Buyer list visible to other platforms
```

### 4.2 Connect TLD.BUILDERS
**Agent**: Any | **Est**: 1hr | **Deps**: 4.1

```
□ Step 4.2.1: Create BUILDERS connector client
  File: builders/src/services/integration/OrchestratorClient.ts
  Verify: Can read context from orchestrator

□ Step 4.2.2: Create webhook handler for build requests
  Endpoint: POST /webhooks/orchestrator
  Logic: Receive task, start build, report back
  Verify: Build triggers from orchestrator task

□ Step 4.2.3: Write build completion to context
  Key: domains.{domain}.website
  Fields: previewUrl, status, lighthouse scores
  Verify: CAPITAL can read website status
```

### 4.3 Connect TLD.CAPITAL
**Agent**: Any | **Est**: 1hr | **Deps**: 4.2

```
□ Step 4.3.1: Create CAPITAL connector client
  File: capital/src/services/integrations/OrchestratorClient.ts
  Verify: Can read context from orchestrator

□ Step 4.3.2: Auto-trigger campaign on website complete
  Logic: When domains.{domain}.website.status = 'deployed'
    → Create campaign task
  Verify: Campaign starts without manual trigger

□ Step 4.3.3: Write transaction updates to context
  Key: domains.{domain}.transactions[]
  Verify: Full pipeline visibility in context
```

---

## Phase 5: Sequential Thinking Integration

### 5.1 Add Sequential Thinking Protocol to All Agents
**Agent**: Orchestrator | **Est**: 2hr | **Deps**: Phase 4

```
□ Step 5.1.1: Define SequentialThinking interface
  File: orchestrator/src/types/thinking.ts
  Fields: 
    - ThoughtStep{ id, description, status, input, output, duration }
    - ThinkingTrace{ steps[], totalDuration, conclusion }
  Verify: Types compile

□ Step 5.1.2: Create ThinkingLogger utility
  File: orchestrator/src/utils/ThinkingLogger.ts
  Methods: startStep(), completeStep(), failStep(), getTrace()
  Storage: Append to context key: thinking.{task_id}
  Verify: Trace visible in context after task

□ Step 5.1.3: Wrap all agent tasks with thinking protocol
  Pattern:
    1. Log "Starting {task_type} for {domain}"
    2. Log each sub-step with input/output
    3. Log conclusion and duration
  Verify: Every task has thinking trace

□ Step 5.1.4: Create thinking trace viewer endpoint
  Endpoint: GET /tasks/:id/thinking
  Response: Full ThinkingTrace with timing
  Verify: Can debug any task's reasoning

□ Step 5.1.5: Add thinking summary to workflow completion
  Logic: Aggregate all step traces into workflow summary
  Verify: /flip workflow shows complete thought chain
```

---

## Verification Checklist

```
□ Unit tests pass: npm test (>80% coverage)
□ Integration test: Full /flip workflow completes
□ Load test: 10 concurrent workflows
□ Context Store: Read latency <50ms (KV hit)
□ Task Queue: Claim latency <100ms
□ Agent Registry: Heartbeat processed <1s
□ Workflow Engine: Step transition <200ms
□ EXPRESS integration: FlipScore → Context
□ BUILDERS integration: Context → Build → Context
□ CAPITAL integration: Context → Campaign
□ Thinking traces: Visible for all tasks
□ Audit log: All actions logged
```

---

*Total Estimated Time: 15-20 hours across all phases*

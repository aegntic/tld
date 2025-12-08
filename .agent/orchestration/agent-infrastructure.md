# Agent Infrastructure - December 2025

## Available AI Execution Environments

| Tool | Model | Capabilities | Best For |
|------|-------|--------------|----------|
| **Antigravity** | Opus 4.5 | Full orchestration, planning, file access | CEO Orchestrator |
| **Claude Code** | GLM-4.6 | **Parallel subagents**, code execution | Parallel task execution |
| **Gemini CLI** | Gemini 3 Pro | Strong reasoning, long context | Deep analysis, Ultrathink |
| **OpenCode** | OpenRouter (any) | Flexible model selection | Specialized tasks |

---

## Agent-to-Tool Mapping

| TLD Agent | Execution Tool | Rationale |
|-----------|---------------|-----------|
| **Orchestrator** | Antigravity (Opus 4.5) | Central coordination, workflow control |
| **Visionary** | Gemini CLI | Deep strategic thinking, 100-year projections |
| **Analyst** | Claude Code subagent | ROI calculations, parallel buyer research |
| **Creative** | OpenCode + image gen | Brand assets, visual design prompts |
| **Closer** | Claude Code subagent | Sales copy, legal docs (parallelizable) |
| **Networker** | Claude Code subagent | Retention workflows, follow-up sequences |

---

## Parallel Execution Pattern

Claude Code (GLM-4.6) supports spawning parallel subagents. For `/flip` workflow:

```
Antigravity (Orchestrator)
    │
    ├──► Gemini CLI: Visionary (strategy)
    │         └──► writes to shared context
    │
    └──► Claude Code: spawn 3 parallel subagents
              ├── Subagent 1: Analyst (ROI)
              ├── Subagent 2: Creative (brand)  
              └── Subagent 3: Closer (sales prep)
                    └──► all write to shared context
```

---

## Shared Context Location

All agents read/write to:
```
/home/ae/AE/01_Laboratory/tld/.agent/orchestration/context/
├── domains/
│   └── {domain}/
│       ├── analysis.json      # FlipScore, metrics
│       ├── vision.json        # Visionary output
│       ├── roi.json           # Analyst output
│       ├── brand.json         # Creative output
│       ├── sales.json         # Closer output
│       └── thinking/          # Sequential thinking traces
│           └── {agent}_{timestamp}.json
├── agents/
│   └── {agent}/
│       ├── status.json        # online/busy/idle
│       └── memory.json        # learned patterns
└── workflows/
    └── {workflow_id}/
        ├── state.json         # current step, status
        └── outputs/           # step outputs
```

---

## Execution Commands

### Spawn Visionary via Gemini CLI
```bash
gemini-cli --model gemini-3-pro \
  --prompt "Act as Visionary agent. Domain: {domain}. Apply Beastmode protocol..."
```

### Spawn Analyst Subagent via Claude Code
```bash
claude --subagent \
  --name "analyst" \
  --task "Calculate ROI for {domain}. Read vision from context. Write to roi.json"
```

### Parallel Subagent Group
```bash
claude --parallel-subagents \
  --agents "analyst,creative,closer" \
  --context-dir ".agent/orchestration/context/domains/{domain}"
```

---

## Task Assignment Protocol

1. **Antigravity** receives `/flip {domain}` command
2. **Antigravity** writes initial context: `domains/{domain}/input.json`
3. **Antigravity** invokes **Gemini CLI** for Visionary thinking
4. **Gemini** writes `vision.json`, signals completion
5. **Antigravity** spawns **Claude Code** with 3 parallel subagents
6. **Subagents** read vision, write their outputs in parallel
7. **Antigravity** aggregates outputs into Empire Report
8. **Antigravity** presents results to user

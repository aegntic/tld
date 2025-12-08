# Claude Code (GLM-4.6) Agent Workspace

## 🔴 BEFORE ANY TASK

**Always check the orchestration layer first:**
```bash
cat /home/ae/AE/01_Laboratory/tld/.agent/orchestration/SUMMARY.md
cat /home/ae/AE/01_Laboratory/tld/.agent/orchestration/context/status.json
```

## 📋 Prompt Naming Convention

Save all prompts sequentially in `./prompts/` as:
```
001_activate_autonomous.md
002_[task-name].md
003_[task-name].md
...
```

## 🤖 Your Role

- **Model**: GLM-4.6 via Claude Code
- **Capability**: Parallel subagents
- **Assigned Agents**: Analyst, Creative, Closer, Networker
- **Primary Tasks**: Parallel service implementation

## 📂 Shared Context Location

Read/write context to:
```
/home/ae/AE/01_Laboratory/tld/.agent/orchestration/context/
```

## ✅ After Each Task

1. Update status in context
2. Save your prompt to `./prompts/`
3. Log completion in orchestration layer

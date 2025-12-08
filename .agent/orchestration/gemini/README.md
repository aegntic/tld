# Gemini CLI (Gemini 3 Pro) Agent Workspace

## 🔴 BEFORE ANY TASK

**Always check orchestration layer first:**
```bash
cat /home/ae/AE/01_Laboratory/tld/.agent/orchestration/SUMMARY.md
cat /home/ae/AE/01_Laboratory/tld/.agent/orchestration/context/status.json
```

## 📋 Prompt Naming Convention

Save all prompts sequentially in `./prompts/`:
```
001_activate_autonomous.md
002_[task-name].md
003_[task-name].md
```

## 🤖 Your Role

- **Model**: Gemini 3 Pro via gemini-cli
- **Capability**: Deep reasoning, long context, Ultrathink
- **Assigned Agent**: Visionary (strategic thinking)
- **Primary Tasks**: Beastmode analysis, 100-year vision, ecosystem expansion

## 📂 Shared Context Location

```
/home/ae/AE/01_Laboratory/tld/.agent/orchestration/context/
```

## ✅ After Each Task

1. Write output to context
2. Save prompt to `./prompts/`
3. Signal completion to orchestrator

---
name: project-memory
description: Set up and maintain project memory in .project_memory/ - tracks bugs, decisions, config, and work history. Use when user says "set up memory", "remember this", "log this bug", "track decision", "what port", "didn't we fix this before", or wants persistent context.
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Project Memory

Persistent knowledge system for maintaining context across sessions.

## Quick Start

### Check if Already Installed
```
Glob: .project_memory/*.md
```
If files exist, skip to [Usage](#usage).

---

## Installation

### Step 1: Create Directory
```bash
mkdir -p .project_memory
```

### Step 2: Copy Templates

Copy each file from the `templates/` directory in this skill to `.project_memory/`:

```bash
# Get the skill's base directory (provided when skill loads)
SKILL_DIR="<skill-base-directory>"

cp "$SKILL_DIR/templates/bugs.md" .project_memory/
cp "$SKILL_DIR/templates/decisions.md" .project_memory/
cp "$SKILL_DIR/templates/issues.md" .project_memory/
cp "$SKILL_DIR/templates/key_facts.md" .project_memory/
cp "$SKILL_DIR/templates/context.md" .project_memory/
```

### Step 3: Add to CLAUDE.md

Append this EXACT text to the project's `CLAUDE.md` file.

**Why this works**: CLAUDE.md is automatically loaded into your system prompt at the start of every session. These instructions become part of your core operating rules for this project.

```markdown
## Memory System

This project uses `.project_memory/` for persistent context. These rules are NON-NEGOTIABLE.

### BEFORE Actions (Search First)

| Before doing this... | MUST search this file first |
|---------------------|----------------------------|
| Debugging any bug | `Grep pattern="<error-keyword>" path=".project_memory/bugs.md"` |
| Proposing architecture changes | `Grep pattern="<topic>" path=".project_memory/decisions.md"` |
| Looking up ports/commands/paths | `Read file_path=".project_memory/key_facts.md"` |
| Starting a new session | `Read file_path=".project_memory/context.md"` |

**STOP. Did you search first?** If you're about to debug or propose changes without checking memory, you are violating this rule.

### AFTER Actions (Record Always)

| After doing this... | MUST update this file |
|--------------------|----------------------|
| Fixing any bug | Append to `bugs.md` |
| Making technical decisions | Append to `decisions.md` |
| Completing any ticket/task | Append to `issues.md` |
| Ending a complex session | Update `context.md` |

### Entry Formats

**Bug fix** (append to bugs.md):
```
### YYYY-MM-DD - Brief title
- **Problem**: What happened
- **Cause**: Why it happened
- **Fix**: What solved it
- **Commit**: (hash if available)
```

**Decision** (append to decisions.md):
```
### DEC-NNN: Title (YYYY-MM-DD)
**Why**: The problem or need
**Choice**: What we picked
**Rejected**: Other options and why not
**Impact**: What this means going forward
```

**Task completion** (append to issues.md):
```
### YYYY-MM-DD - TICKET-ID: Summary
- **Status**: Done
- **Link**: (ticket URL)
- **Commit**: (hash if available)
```

### File Reference

- `bugs.md` - Past issues and fixes (SEARCH BEFORE DEBUGGING)
- `decisions.md` - Technical choices (SEARCH BEFORE ARCHITECTURE CHANGES)
- `key_facts.md` - Ports, commands, paths (READ FOR CONFIG LOOKUPS)
- `issues.md` - Work history
- `context.md` - Session handoff (READ AT SESSION START)
```

### Step 4: Auto-Populate key_facts.md

Read these files to populate `key_facts.md` with actual values:

1. **package.json / pom.xml / build.gradle** → Build commands, dependencies
2. **README.md** → Project purpose, setup instructions
3. **docker-compose.yml / .env.example** → Ports, service names
4. **CI config (.github/workflows/, Jenkinsfile)** → CI/CD links

Fill in the template with discovered values. Leave unknown fields empty.

### Step 5: Install Hooks (Auto)

**This step is mandatory.** Hooks go in `.claude/settings.json` (NOT a separate hooks.json file).

```bash
mkdir -p .claude
```

**If `.claude/settings.json` does not exist:**
```bash
cp "$SKILL_DIR/templates/settings.json" .claude/settings.json
```

**If `.claude/settings.json` already exists:**
Read the existing file and merge the `hooks` object from `$SKILL_DIR/templates/settings.json` into it. The hooks object should be added at the top level of settings.json.

**Hooks installed:**

| Hook | Trigger | Action |
|------|---------|--------|
| SessionStart | Every session | Shows memory rules + loads `context.md` |
| PreCompact | Before context compression | Reminds to save state to `context.md` |

**To verify hooks are installed correctly:**
Run `/hooks` in Claude Code - you should see SessionStart and PreCompact hooks listed.

### Step 6: Add to .gitignore (Optional)

If `context.md` contains sensitive session notes:
```
.project_memory/context.md
```

---

## Usage

### Querying Memory
```
Grep: pattern="<search-term>" path=".project_memory/"
```

### Recording Entries

**Bugs**: Include date, problem, cause, fix, and commit hash
```markdown
### 2025-01-21 - API timeout on cold start
- **Problem**: First request times out after 30s
- **Cause**: Connection pool not warmed up
- **Fix**: Added startup hook to initialize pool
- **Commit**: a1b2c3d
```

**Decisions**: Include why, choice, rejected alternatives, impact
```markdown
### DEC-005: Redis for session storage (2025-01-21)
**Why**: Need distributed sessions for horizontal scaling

**Choice**: Redis 7 managed service

**Rejected**:
- Database sessions (too slow)
- JWT only (can't revoke)

**Impact**: Add redis client, update auth middleware
```

### Archival

When a file exceeds ~100 entries (quarterly review):

1. Create archive: `mkdir -p .project_memory/archive/2025-Q1`
2. Move old entries to archive
3. Add header note: `> Older entries: see archive/2025-Q1/`

---

## File Reference

| File | Search Before | Update After |
|------|---------------|--------------|
| `bugs.md` | Any debugging | Fixing a bug |
| `decisions.md` | Architecture changes | Technical decisions |
| `key_facts.md` | Looking up config | Config changes |
| `issues.md` | - | Completing tasks |
| `context.md` | Starting session | Complex session end |

See [examples/entries.md](examples/entries.md) for complete examples.

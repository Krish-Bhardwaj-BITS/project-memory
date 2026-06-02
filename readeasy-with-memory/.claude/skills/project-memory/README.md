# Project Memory

A persistent knowledge system for AI coding assistants that maintains context across sessions.

## Installation Options

### Option 1: Global Install (Shared Across All Projects)

Installs the skill to `~/.claude/skills/` so it's available in all your projects.

```bash
git clone https://github.tools.sap/SAP-Signavio-T-A/cc-project-memory.git
cd cc-project-memory
./install.sh
```

**Verify:**
```bash
ls ~/.claude/skills/project-memory
```

### Option 2: Local Install (Project-Specific)

Installs the skill to `.claude/skills/` within your current project directory. The skill is contained within the project and won't affect other projects.

```bash
# Navigate to YOUR project first
cd /path/to/your/project

# Then run the local installer
/path/to/cc-project-memory/install-local.sh
```

**Verify:**
```bash
ls .claude/skills/project-memory
```

### When to Use Each Option

| Scenario | Recommended Option |
|----------|-------------------|
| Personal workflow, want memory in all projects | Global (`install.sh`) |
| Team project, want skill versioned with repo | Local (`install-local.sh`) |
| Testing/experimenting with the skill | Local (`install-local.sh`) |
| Different skill versions per project | Local (`install-local.sh`) |

## What It Does

Creates a `.project_memory/` directory in your project with structured files for:

| File | Purpose |
|------|---------|
| `bugs.md` | Problem → Cause → Fix log (prevents re-solving bugs) |
| `decisions.md` | Technical choices with rationale (prevents decision churn) |
| `issues.md` | Completed work history |
| `key_facts.md` | Quick reference for ports, commands, paths |
| `context.md` | Session handoff notes |

## Usage

After installing the skill:

1. Open Claude Code in any project
2. Run `/project-memory`
3. The skill sets up:
   - `.project_memory/` directory with template files
   - `.claude/settings.json` with hooks (SessionStart, PreCompact)
   - `CLAUDE.md` instructions for enforcement

## How It Works

### Enforcement Layers

| Layer | How | When |
|-------|-----|------|
| **CLAUDE.md** | Instructions loaded into system prompt | Every session |
| **SessionStart hook** | Shows rules + loads context.md | Session start |
| **PreCompact hook** | Reminds to save state | Before context compression |

### Workflow

```
Session starts
    ↓
Hook shows: "BEFORE: search bugs.md, decisions.md"
    ↓
CLAUDE.md rules enforced throughout session
    ↓
Before context compacts → Hook reminds to save context.md
    ↓
Next session → context.md loaded automatically
```

## File Structure

After running `/project-memory` in a project:

```
your-project/
├── .claude/
│   └── settings.json       # Hooks configuration
├── .project_memory/
│   ├── bugs.md             # Bug fixes log
│   ├── decisions.md        # Technical decisions
│   ├── issues.md           # Work history
│   ├── key_facts.md        # Project config
│   └── context.md          # Session handoff
└── CLAUDE.md               # (updated with memory rules)
```

## Maintenance

### Archival (Quarterly)

When files exceed ~100 entries:

1. Create `archive/YYYY-Q#/` directory
2. Move old entries, keeping recent 3 months active
3. Update file headers with archive reference

### Pruning

Remove entries that are:
- No longer relevant (deprecated features)
- Superseded by newer decisions
- Project-specific but project is archived

## License

MIT

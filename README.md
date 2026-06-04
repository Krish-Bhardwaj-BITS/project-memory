# Project Memory — Persistent Knowledge System for Claude Code

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A structured memory skill for [Claude Code](https://claude.ai/code) that maintains context across sessions — tracking bugs, decisions, configuration, and work history so AI coding assistants never lose institutional knowledge when a session ends.

---

## What Problem Does This Solve?

When you use an AI coding assistant like Claude Code, **it forgets everything when the session ends**. This causes developers to:

- Re-debug the same issues repeatedly
- Re-justify architectural decisions
- Re-lookup project configuration and ports
- Lose work-in-progress context and have to rebuild it from scratch

**Project Memory** solves this by creating a structured `.project_memory/` knowledge base in your project, enforced through `CLAUDE.md` rules and Claude Code hooks.

---

## Repository Structure

```
project-memory/
├── project-memory/                    # The Claude Code skill
│   ├── install.sh                     # Global install (~/.claude/skills/)
│   ├── install-local.sh               # Local install (.claude/skills/ in project)
│   ├── SKILL.md                       # Skill instructions loaded by Claude
│   ├── metadata.json                  # Skill metadata
│   └── templates/                     # Memory file templates
│       ├── bugs.md
│       ├── decisions.md
│       ├── issues.md
│       ├── key_facts.md
│       ├── context.md
│       └── settings.json              # Hooks configuration template
│
├── readeasy/                          # Base ReadEasy Chrome extension
├── readeasy-with-memory/              # ReadEasy built WITH project memory
│   ├── .claude/settings.json          # SessionStart + PreCompact hooks
│   ├── .project_memory/               # Populated memory files (10 bugs, 10 decisions, etc.)
│   ├── CLAUDE.md                      # Memory enforcement rules
│   └── src/
│
├── readeasy-without-memory/           # Same extension built WITHOUT project memory
│   └── src/
│
├── FINAL_REPORT.md                    # Comparative case study report
├── PROJECT_MEMORY_PRESENTATION.html   # Presentation slides
└── LICENSE
```

---

## The Skill: How It Works

Running `/project-memory` in Claude Code sets up three enforcement layers:

| Layer | How | When |
|-------|-----|------|
| **CLAUDE.md** | Instructions loaded into system prompt | Every session |
| **SessionStart hook** | Shows memory rules + loads `context.md` | Session start |
| **PreCompact hook** | Reminds to save state | Before context compression |

### The Five Memory Files

| File | Purpose | When to Use |
|------|---------|-------------|
| `bugs.md` | Problem → Cause → Fix log | **BEFORE debugging** — search to avoid re-solving |
| `decisions.md` | Technical choices with rationale | **BEFORE architecture changes** — check prior decisions |
| `key_facts.md` | Quick reference (ports, paths, schemas) | **BEFORE config lookups** — instant access |
| `issues.md` | Completed work history | **AFTER finishing tasks** — track progress |
| `context.md` | Session handoff notes | **AT SESSION START** — resume where you left off |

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

---

## Installation

### Option 1: Global Install (all projects)

```bash
cd project-memory
./install.sh
```

Installs the skill to `~/.claude/skills/` — available in every project.

**Verify:**
```bash
ls ~/.claude/skills/project-memory
```

### Option 2: Local Install (project-specific)

```bash
# Navigate to YOUR project first
cd /path/to/your/project

# Then run the local installer
/path/to/project-memory/install-local.sh
```

Installs to `.claude/skills/` inside your project — versioned with the repo, isolated from other projects.

**Verify:**
```bash
ls .claude/skills/project-memory
```

### When to Use Each Option

| Scenario | Recommended |
|----------|-------------|
| Personal workflow, want memory in all projects | Global (`install.sh`) |
| Team project, want skill versioned with repo | Local (`install-local.sh`) |
| Testing/experimenting | Local (`install-local.sh`) |
| Different skill versions per project | Local (`install-local.sh`) |

---

## Usage

After installing the skill, open Claude Code in any project and run:

```
/project-memory
```

This sets up:
- `.project_memory/` directory with all five template files
- `.claude/settings.json` with SessionStart and PreCompact hooks
- `CLAUDE.md` with memory enforcement rules

### Querying Memory

```
Grep: pattern="<search-term>" path=".project_memory/"
```

### Entry Formats

**Bug fix** (append to `bugs.md`):
```markdown
### YYYY-MM-DD - Brief title
- **Problem**: What happened
- **Cause**: Why it happened
- **Fix**: What solved it
- **Commit**: (hash if available)
```

**Decision** (append to `decisions.md`):
```markdown
### DEC-NNN: Title (YYYY-MM-DD)
**Why**: The problem or need
**Choice**: What we picked
**Rejected**: Other options and why not
**Impact**: What this means going forward
```

**Task completion** (append to `issues.md`):
```markdown
### YYYY-MM-DD - TICKET-ID: Summary
- **Status**: Done
- **Link**: (ticket URL)
- **Commit**: (hash if available)
```

### Archival (Quarterly)

When a file exceeds ~100 entries:

```bash
mkdir -p .project_memory/archive/YYYY-Q#
```

Move older entries to the archive folder and add a header note referencing it.

---

## Case Study: ReadEasy Chrome Extension

This repo includes a comparative experiment — the same Chrome extension built **with** and **without** Project Memory.

### Results

| Metric | With Memory | Without Memory |
|--------|-------------|----------------|
| Bug re-discovery | 0 instances | 5 instances |
| Decision debates | 0 instances | 4 instances |
| Config lookup time | ~30 sec avg | ~5 min avg |
| Session cold-start | ~1 min | ~15 min |
| **Estimated time saved** | — | **~13+ hours** |

- **Setup time**: ~15 minutes
- **Estimated savings**: ~13+ hours over the project lifecycle
- **ROI**: ~52x

See [FINAL_REPORT.md](FINAL_REPORT.md) for the full breakdown.

### About ReadEasy

ReadEasy is a free, open-source Chrome extension that transforms any webpage into something easier to read. Built for people with dyslexia, low vision, color blindness, and ADHD — and anyone who wants a cleaner reading experience.

**10 features, zero dependencies, 100% local:**

1. **Read Aloud (TTS)** — sentence-by-sentence with visual highlighting
2. **Dyslexia Mode** — custom fonts (OpenDyslexic, Atkinson Hyperlegible), spacing, tint
3. **Color Blindness Filters** — simulates and corrects protanopia, deuteranopia, tritanopia
4. **Reading Ruler** — cursor-following focus overlay
5. **Reader Mode** — article extraction, clutter removal, three themes
6. **Text Simplifier** — 250+ word local dictionary (no AI, no API)
7. **Dictionary** — double-click definitions via Free Dictionary API
8. **Keyboard Navigation** — skip links, visible focus rings, j/k/h navigation
9. **Bionic Reading** — bold word prefixes for faster scanning
10. **Settings Sync** — preferences saved across all your devices via Chrome

**Install ReadEasy (Developer Mode):**

```bash
git clone https://github.com/Krish-Bhardwaj-BITS/project-memory.git
```

1. Open Chrome → `chrome://extensions`
2. Toggle **Developer mode** (top-right)
3. Click **Load unpacked** → select `readeasy-with-memory/` or `readeasy-without-memory/`
4. Pin the ReadEasy icon to your toolbar

---

## When to Use Project Memory

| Project Type | Recommendation |
|--------------|----------------|
| Quick scripts (< 100 lines) | Skip — overhead not worth it |
| Single-session tasks | Skip — no cross-session benefit |
| Multi-file projects (> 5 files) | **Use** — architecture decisions accumulate |
| Team projects | **Use** — knowledge sharing across developers |
| Long-running projects (> 1 week) | **Use** — session continuity essential |
| Complex integrations (APIs, services) | **Use** — configuration reference invaluable |

---

## Contributing

PRs welcome. Found a bug or have a feature idea? [Open an issue](../../issues/new).

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.

---

## Acknowledgements

- [Claude Code](https://claude.ai/code) and the Anthropic team for the hooks and skills system
- [OpenDyslexic](https://opendyslexic.org/) and [Atkinson Hyperlegible](https://brailleinstitute.org/freefont) for accessible fonts
- [Free Dictionary API](https://dictionaryapi.dev) for free, no-key dictionary lookups
- The [W3C Web Accessibility Initiative](https://www.w3.org/WAI/) for WCAG guidelines
- Mozilla's Readability project for reader-mode heuristic inspiration

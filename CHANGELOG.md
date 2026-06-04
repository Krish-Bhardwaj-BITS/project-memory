# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [1.0.0] - 2026-05-30

### Added

#### Project Memory Skill
- Initial release of the `project-memory` Claude Code skill
- Five structured memory files: `bugs.md`, `decisions.md`, `key_facts.md`, `issues.md`, `context.md`
- `install.sh` — global install to `~/.claude/skills/`
- `install-local.sh` — local install to `.claude/skills/` within a project (new in this release)
- `SKILL.md` — skill instructions with enforcement rules loaded into every Claude session
- `CLAUDE.md` template with BEFORE/AFTER action rules
- SessionStart hook — displays memory rules and loads `context.md` at session start
- PreCompact hook — reminds to save session state before context compression
- File templates for all five memory categories

#### ReadEasy Chrome Extension (Case Study)
- `readeasy-with-memory/` — full extension built using the project memory skill
  - 10 bugs logged, 10 architectural decisions recorded, full key facts reference
  - `.project_memory/` populated with real development history
- `readeasy-without-memory/` — identical extension built without project memory (control group)
- `readeasy/` — base extension with full documentation

#### ReadEasy Features
- Read Aloud (TTS) with sentence-level highlighting via Web Speech API
- Dyslexia-friendly mode (OpenDyslexic, Atkinson Hyperlegible, custom spacing)
- Contrast & color adjuster with color-blindness simulation filters (SVG matrices)
- Reading ruler / focus mode overlay
- Reader mode with article extraction and three themes
- Text simplifier with 250+ word local dictionary (no AI, no API)
- Dictionary on double-click via Free Dictionary API
- Keyboard navigation enhancer (skip links, j/k/h navigation)
- Bionic reading (bold word prefixes)
- Settings persistence via `chrome.storage.sync`

#### Documentation & Research
- `FINAL_REPORT.md` — comparative case study: with vs. without project memory
- `PROJECT_MEMORY_PRESENTATION.html` — presentation of findings
- Quantified results: ~13+ hours saved, ~52x ROI over project lifecycle

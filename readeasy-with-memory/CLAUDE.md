# ReadEasy Chrome Extension

Accessibility reading assistant that transforms webpages into readable, accessible content.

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

## Quick Reference

- **Test Extension**: Load unpacked at chrome://extensions
- **Reload After Changes**: Click refresh icon on extension card
- **Debug Popup**: Right-click extension icon → Inspect popup
- **Debug Service Worker**: chrome://extensions → Service Worker link
- **Feature Pattern**: IIFE on `window.READEASY.<name>` with `on()`, `off()`, `toggle()`, `isOn()`
- **Message Pattern**: Add to `messages.js`, add case to `content.js` router

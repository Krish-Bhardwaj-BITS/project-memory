# Work History

Log of completed tickets, tasks, and significant changes.

> Older entries archived to: (none yet)

---

## Completed

### 2026-05-30 - INIT: Project scaffolding and manifest setup
- **Status**: Done
- **Commit**: Initial
- **Notes**: Created manifest.json with MV3 configuration, set up directory structure (src/features, src/popup, src/lib, src/styles), configured permissions and keyboard shortcuts

### 2026-05-30 - FEAT-001: Message architecture and content script router
- **Status**: Done
- **Commit**: Initial
- **Notes**: Implemented message constants in lib/messages.js, created content.js with switch router for all feature commands, added settings persistence with chrome.storage.sync

### 2026-05-30 - FEAT-002: Text-to-Speech with sentence highlighting
- **Status**: Done
- **Commit**: Initial
- **Notes**: Web Speech API integration, TreeWalker for text extraction, Range-based highlighting with fallback for cross-element text

### 2026-05-30 - FEAT-003: Dyslexia mode with font/spacing controls
- **Status**: Done
- **Commit**: Initial
- **Notes**: Font selection (OpenDyslexic, Atkinson, Comic Sans, Arial), adjustable letter/word spacing and line height, background tint option

### 2026-05-30 - FEAT-004: Contrast and color blindness filters
- **Status**: Done
- **Commit**: Initial
- **Notes**: Live sliders for contrast/brightness/saturation, invert and grayscale toggles, SVG color matrix filters for protanopia/deuteranopia/tritanopia

### 2026-05-30 - FEAT-005: Reading ruler overlay
- **Status**: Done
- **Commit**: Initial
- **Notes**: Cursor-following focus band, configurable height, dims content above and below focus area

### 2026-05-30 - FEAT-006: Reader mode article extraction
- **Status**: Done
- **Commit**: Initial
- **Notes**: Content scoring algorithm (semantic tags, text density, link ratio), clutter removal, clean reading shell with close button

### 2026-05-30 - FEAT-007: Text simplifier with local dictionary
- **Status**: Done
- **Commit**: Initial
- **Notes**: ~100 word mappings (complex → simple), preserves case, excludes code/inputs, stores original for revert

### 2026-05-30 - FEAT-008: Dictionary popup on double-click
- **Status**: Done
- **Commit**: Initial
- **Notes**: Free Dictionary API integration, viewport-aware positioning, pronunciation button with TTS, response caching

### 2026-05-30 - FEAT-009: Keyboard navigation enhancements
- **Status**: Done
- **Commit**: Initial
- **Notes**: Skip to main link, j/k paragraph navigation, h for headings, / for search focus, enhanced focus indicators

### 2026-05-30 - FEAT-010: Bionic reading mode
- **Status**: Done
- **Commit**: Initial
- **Notes**: Bold first half of each word, excludes code blocks and inputs, stores original text for clean revert

### 2026-05-30 - UI: Popup interface with tabbed layout
- **Status**: Done
- **Commit**: Initial
- **Notes**: Three tabs (Reading, Visual, Tools), toggle switches for features, sliders with live preview, settings auto-persist

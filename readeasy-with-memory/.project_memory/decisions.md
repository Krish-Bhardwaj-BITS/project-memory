# Technical Decisions

Record of significant architectural and technical choices. Check here before proposing changes.

> Older entries archived to: (none yet)

---

## History

### DEC-001: Global namespace `window.READEASY` (2026-05-30)
**Why**: Features need cross-module communication; each feature file needs to register itself and be accessible from content.js message router.

**Choice**: Single global namespace `window.READEASY` where each feature registers as a property (e.g., `window.READEASY.tts`, `window.READEASY.ruler`).

**Rejected**:
- ES modules (Chrome MV3 content scripts don't support ES modules without bundler)
- Separate window globals per feature (naming collision risk, harder to manage)
- CustomEvents (limited to same context, more boilerplate)

**Impact**: All features must use IIFE pattern and register on `window.READEASY`. Shared utilities like `toast()` also go here.

---

### DEC-002: Message-driven architecture with constants (2026-05-30)
**Why**: Popup, background, and content scripts run in different contexts; need reliable communication protocol.

**Choice**: Centralized message constants in `src/lib/messages.js`, single switch router in `content.js`, standardized `{ cmd, opts }` format.

**Rejected**:
- Direct function calls (impossible across extension contexts)
- String literals inline (typo-prone, hard to refactor)
- Multiple message handlers per feature (harder to debug, race conditions)

**Impact**: All new features must add constants to `messages.js` and cases to the content.js router. New commands follow pattern `feature:action`.

---

### DEC-003: No build step, pure vanilla JS (2026-05-30)
**Why**: Keep extension simple, enable instant reload development, no toolchain dependencies.

**Choice**: Plain JavaScript, no bundler, no transpiler, no npm dependencies. Reload at chrome://extensions to test.

**Rejected**:
- Webpack/Vite (complexity, build step, node_modules bloat)
- React/Vue (overkill for popup UI, adds 50KB+ to extension)
- TypeScript (requires build step, team doesn't need type safety for this scope)

**Impact**: Use only browser-native APIs. Check MDN compatibility before using features. No npm install needed.

---

### DEC-004: SVG color matrix filters for color blindness (2026-05-30)
**Why**: Need accurate color blindness simulation using Brettel/Vienot research matrices.

**Choice**: Inject inline SVG with `<feColorMatrix>` filters, reference via CSS `filter: url(#id)`.

**Rejected**:
- Canvas pixel manipulation (slow, requires repainting entire page)
- WebGL shaders (complex setup, overkill)
- CSS hue-rotate hacks (inaccurate, not based on vision science)

**Impact**: Must call `ensureSVG()` before applying filter. SVG lives in `<body>`, hidden with `width:0;height:0`.

---

### DEC-005: Local text simplification with curated dictionary (2026-05-30)
**Why**: Simplify complex words without external API calls, preserve privacy, work offline.

**Choice**: ~100-word curated dictionary mapping complex → simple words, regex replacement with case preservation.

**Rejected**:
- OpenAI/Claude API (costs money, privacy concerns, requires internet)
- Local LLM (multi-MB download, slow inference)
- No simplification (reduces accessibility value)

**Impact**: Dictionary is static in `simplifier.js`. To add words, edit the `dictionary` object. Deterministic results.

---

### DEC-006: Content scoring algorithm for reader mode (2026-05-30)
**Why**: Extract main article content from any webpage without external library.

**Choice**: Custom heuristic scoring: +points for article/main tags, text length, paragraph count; -points for nav/footer/sidebar classes, high link density.

**Rejected**:
- Mozilla Readability.js (30KB library, overkill)
- Manual CSS selectors per site (breaks constantly, not scalable)
- Full page with hidden elements (doesn't improve readability)

**Impact**: Reader mode may fail on unusual page structures. Algorithm tuned for news articles and blog posts.

---

### DEC-007: Sentence-by-sentence TTS with Range highlighting (2026-05-30)
**Why**: Help readers track position while listening; word-by-word too jumpy, paragraph too coarse.

**Choice**: Regex sentence splitter, TreeWalker for text nodes, Range API for creating highlight `<mark>` elements.

**Rejected**:
- Word-by-word (too fast, distracting)
- Paragraph-by-paragraph (user loses place within long paragraphs)
- No highlighting (reduces accessibility value)

**Impact**: Range.surroundContents can fail on cross-element text - must use try-catch fallback.

---

### DEC-008: chrome.storage.sync for settings persistence (2026-05-30)
**Why**: Settings should follow user across devices logged into same Chrome account.

**Choice**: `chrome.storage.sync` API with single `readeasySettings` key containing all feature states.

**Rejected**:
- localStorage (per-device only, lost on extension update)
- chrome.storage.local (per-device, no sync)
- Custom backend (complexity, privacy concerns, maintenance burden)

**Impact**: 8KB storage limit - sufficient for settings. All settings in one object, saved on every change.

---

### DEC-009: CSS class toggles instead of inline styles (2026-05-30)
**Why**: Clean reversion when features turn off, no style pollution, easier specificity management.

**Choice**: Features add/remove classes on `<html>` element (e.g., `readeasy-dyslexia-active`). Feature CSS in `overlay.css`.

**Rejected**:
- Inline styles (hard to remove, `!important` wars, pollutes elements)
- Separate stylesheet per feature (more HTTP requests, harder to manage z-index)

**Impact**: All feature styles must use class-based selectors. Z-index hierarchy defined in CSS custom properties.

---

### DEC-010: Z-index hierarchy with CSS custom properties (2026-05-30)
**Why**: Multiple overlays (reader, ruler, dictionary, toast) must stack correctly without conflicts.

**Choice**: Defined hierarchy in `:root` variables, highest z-index for skip link (2147483647), decreasing for others.

**Rejected**:
- Arbitrary z-index per feature (inevitable conflicts)
- All same z-index (overlays cover each other unpredictably)

**Impact**: New overlays must be assigned z-index from hierarchy. Reader mode gets lowest overlay z-index so dictionary/ruler work on top.

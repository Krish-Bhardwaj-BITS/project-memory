# Resolved Issues

Solutions to problems encountered in this project. Search here before debugging.

> Older entries archived to: (none yet)

---

## Log

### 2026-05-30 - Range.surroundContents fails on cross-element text
- **Problem**: TTS sentence highlighting crashes with "Failed to execute 'surroundContents'" error on some pages
- **Cause**: Sentence spans multiple DOM elements (e.g., text node inside `<p>` continues into `<a>` tag)
- **Fix**: Wrapped `range.surroundContents()` in try-catch, fallback to scrolling parent element into view (tts.js line 60-66)
- **Commit**: Initial build

### 2026-05-30 - Content script not loaded on popup open
- **Problem**: Popup buttons do nothing when clicked, no errors in console
- **Cause**: Content scripts only inject on page navigation, not on already-open tabs
- **Fix**: Added `ensureContent()` function in popup.js that uses `chrome.scripting.executeScript` to inject on demand (popup.js line 8-32)
- **Commit**: Initial build

### 2026-05-30 - Manifest V3 service worker import error
- **Problem**: `ReferenceError: MSG is not defined` in background.js
- **Cause**: Service workers use `importScripts()` not ES modules, and message constants weren't loaded
- **Fix**: Changed first line of background.js to `importScripts('lib/messages.js');`
- **Commit**: Initial build

### 2026-05-30 - Bionic reading breaks code blocks
- **Problem**: Code snippets become unreadable with bolded prefixes, breaking syntax
- **Cause**: TreeWalker visited all text nodes including `<pre>`, `<code>`, `<kbd>`, `<samp>` elements
- **Fix**: Added tag exclusion list in `shouldSkip()` function (bionic.js line 8-15)
- **Commit**: Initial build

### 2026-05-30 - Dictionary popup positioned offscreen
- **Problem**: Definition popup appears partially outside viewport, unreadable
- **Cause**: Naive positioning used click coordinates directly without boundary check
- **Fix**: Added viewport bounds detection and position adjustment in `showPopup()` (dictionary.js line 47-56)
- **Commit**: Initial build

### 2026-05-30 - SVG color blindness filter not applying
- **Problem**: Selecting protanopia/deuteranopia filter has no visible effect
- **Cause**: CSS filter URL `url(#readeasy-protanopia)` referenced SVG filter before it was injected into DOM
- **Fix**: Call `ensureSVG()` at start of `apply()` function to guarantee SVG exists first (contrast.js line 52)
- **Commit**: Initial build

### 2026-05-30 - SPA navigation resets all settings
- **Problem**: Settings like dyslexia mode disappear after navigating in React/Vue apps
- **Cause**: SPAs don't trigger full page reload, content script only applied settings once on initial load
- **Fix**: Added `setTimeout(applyStoredSettings, 500)` after initial apply to catch SPA hydration (content.js line 117)
- **Commit**: Initial build

### 2026-05-30 - Reader mode hides extension overlays
- **Problem**: Dictionary popup and reading ruler disappear when reader mode is active
- **Cause**: Reader shell CSS set `position: fixed` covering entire viewport, blocking other overlays
- **Fix**: Set proper z-index hierarchy in CSS variables (overlay.css line 3-9), reader shell gets lower z-index than other overlays
- **Commit**: Initial build

### 2026-05-30 - Text simplifier modifies code and form inputs
- **Problem**: Code examples and user text inputs get simplified, breaking functionality
- **Cause**: TreeWalker didn't exclude `<textarea>` and `<input>` elements
- **Fix**: Added TEXTAREA and INPUT to exclusion list in `acceptNode` filter (simplifier.js line 99)
- **Commit**: Initial build

### 2026-05-30 - Message channel closed before async response
- **Problem**: "The message port closed before a response was received" warning flooding console
- **Cause**: Message handler returned before async operations completed
- **Fix**: Added `return true;` at end of message handler to keep channel open for async responses (content.js line 106)
- **Commit**: Initial build

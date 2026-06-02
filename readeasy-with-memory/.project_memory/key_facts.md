# Project Reference

Quick lookup for project configuration and resources.

> **Warning**: Store references only. No passwords, tokens, API keys, or secrets.

---

## Project

- **Name**: ReadEasy
- **Description**: Accessibility reading assistant Chrome extension - transforms webpages into readable, accessible content
- **Main Branch**: main
- **Language/Framework**: Vanilla JavaScript, Chrome Extension Manifest V3

## Build & Test

- **Install**: Load unpacked at chrome://extensions (no npm needed)
- **Build**: None (no build step)
- **Test**: Manual testing in Chrome
- **Lint**: None configured

## Local Development

- **Server Port**: N/A (browser extension)
- **Reload**: Click refresh icon at chrome://extensions after changes
- **Debug**: Right-click extension icon → Inspect popup / chrome://extensions → Service Worker

## Key Paths

- **Entry Point**: manifest.json
- **Content Script**: src/content.js
- **Background Service Worker**: src/background.js  
- **Popup UI**: src/popup/popup.html
- **Feature Modules**: src/features/*.js
- **Injected Styles**: src/styles/overlay.css
- **Message Constants**: src/lib/messages.js

## Chrome Extension Specifics

- **Manifest Version**: 3
- **Permissions**: activeTab, scripting, storage
- **Host Permissions**: <all_urls>
- **Service Worker Lifecycle**: Event-driven, terminates after 30s idle
- **Content Script Injection**: document_idle

## Message Protocol

- **Format**: `{ cmd: 'feature:action', opts: {...} }`
- **Constants File**: src/lib/messages.js
- **Router**: switch statement in src/content.js (line 33-105)
- **Async Pattern**: `return true;` to keep channel open

## Z-Index Hierarchy (overlay stacking order)

| Component | Z-Index | CSS Variable |
|-----------|---------|--------------|
| Reader shell | 2147483630 | --readeasy-z-reader |
| Reading ruler | 2147483640 | --readeasy-z-ruler |
| Dictionary popup | 2147483645 | --readeasy-z-dictionary |
| Toast notifications | 2147483646 | --readeasy-z-toast |
| Skip link | 2147483647 | --readeasy-z-skip |

## External APIs

- **Dictionary**: https://api.dictionaryapi.dev/api/v2/entries/en/{word} (free, no auth)
- **TTS**: Web Speech API (browser-native, no external calls)
- **Fonts**: System fonts only (OpenDyslexic, Comic Sans, Arial)

## Keyboard Shortcuts

| Shortcut | Action | Message |
|----------|--------|---------|
| Ctrl+Shift+R | Toggle Read Aloud | TTS_START |
| Ctrl+Shift+L | Toggle Reading Ruler | RULER_TOGGLE |
| Ctrl+Shift+M | Toggle Reader Mode | READER_TOGGLE |

## Storage Schema

```javascript
chrome.storage.sync.get('readeasySettings')
// Returns:
{
  dyslexia: { enabled, font, letterSpacing, wordSpacing, lineHeight, bgTint, fgColor },
  contrast: { contrast, brightness, saturate, invert, grayscale, cbMode },
  ruler: { enabled, height },
  dictionary: { enabled },
  keyboard: { enabled },
  simplifier: { enabled },
  bionic: { enabled },
  tts: { rate, voiceName }
}
```

---

## Team Conventions

- **Feature Pattern**: IIFE registering on `window.READEASY.<feature>` with `on()`, `off()`, `toggle()`, `isOn()` methods
- **Message Pattern**: Add constant to messages.js, add case to content.js router
- **Styling Pattern**: Use CSS classes, define in overlay.css, use z-index from hierarchy

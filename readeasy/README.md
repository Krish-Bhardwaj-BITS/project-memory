# ReadEasy — Accessibility Reading Assistant

> A free, open-source Chrome extension that **transforms any webpage into something easier to read**. Built for people with dyslexia, low vision, color blindness, ADHD, cognitive disabilities, and non-native English readers — and useful for everyone who's tired of squinting at small text on cluttered pages.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Privacy: 100% local](https://img.shields.io/badge/Privacy-100%25%20local-green.svg)](#privacy)

ReadEasy is **not** another scanner that reports problems. It actively **fixes pages in real time** — speaking text aloud, reflowing layouts, simplifying language, and adjusting colors so that a webpage that wasn't designed for you suddenly works.

---

## Why ReadEasy?

Roughly **15% of the world** lives with some form of disability:
- ~10% of people have **dyslexia** — they read best with specific fonts and spacing.
- ~8% of men and 0.5% of women are **color-blind** — they need colors shifted to distinguish them.
- ~2.2 billion people have a **visual impairment** of some kind.
- And nearly everyone benefits from less clutter, simpler language, and the ability to *listen* instead of read.

Commercial assistive software costs hundreds of dollars (JAWS: $1200, ZoomText: $700+). Free alternatives are scattered across many extensions, none doing all the things readers actually need.

**ReadEasy bundles 9 functional reading aids into one extension. 100% local. No accounts. No subscriptions.**

---

## Features

All features are **functional** — they actually transform the page, not just report on it.

### 🔊 1. Read aloud (Text-to-Speech)
- Reads any page sentence-by-sentence with the active sentence visually highlighted.
- Reads selected text only, on demand.
- Pause / resume / stop controls; adjustable speed (0.5×–2.5×); choose any installed system voice.
- Built on the [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) — **works offline**, no API key.
- Shortcut: <kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>.

### 👁 2. Dyslexia-friendly mode
- Switches the entire page to a dyslexia-friendly font (OpenDyslexic, Atkinson Hyperlegible, Comic Sans, or Verdana).
- Adjustable letter spacing, word spacing, and line height — all live previews.
- Soft cream background tint to reduce glare.
- One toggle, applied to every site you visit (or just the current one).

### 🎨 3. Contrast & color adjuster
- Live sliders for contrast, brightness, and saturation.
- One-click invert (true dark mode for any page).
- Grayscale mode for distraction-free reading.
- **Color-blindness filters**: simulate Protanopia, Deuteranopia, Tritanopia, or *daltonize* the page (shift colors to make red/green distinguishable). Implemented with standard W3C-spec SVG color matrices.

### 🎯 4. Reading ruler / focus mode
- A horizontal highlighted band follows your cursor; everything outside dims.
- Scientifically shown to help readers with dyslexia, ADHD, and low vision focus on one line at a time.
- Adjustable height; toggleable per-page.
- Shortcut: <kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>.

### 📖 5. Reader mode (declutter)
- Strips ads, sidebars, popups, and navigation. Shows just the article in clean typography.
- Three themes: light, sepia, dark.
- Built-in font-size controls and a "Read aloud" button right in the reader bar.
- Uses a content-extraction heuristic (similar to Mozilla's Readability) — scores every block by text length, link density, and class names; picks the article block.
- Shortcut: <kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>.

### ✂️ 6. Text simplifier
- Replace complex words with simpler ones, expand abbreviations, and split long sentences.
- Curated **250+ word dictionary** (formal/academic → plain English): *"facilitate"* → *"help"*, *"approximately"* → *"about"*, *"i.e."* → *"that is"*, etc.
- Works on selected text or the whole page.
- **100% local** — no AI, no API, no internet required. Genuinely useful for ESL learners and readers with cognitive disabilities.
- Original text is preserved in `data-readeasy-original` and can be reverted with one click.

### 📚 7. Dictionary on double-click
- Double-click any word → instant inline popup with definitions.
- Powered by [Free Dictionary API](https://dictionaryapi.dev) (no API key, free for non-commercial use).
- "🔊 Pronounce" button speaks the word using TTS.
- Results cached in-memory per session for speed.

### ⌨️ 8. Keyboard navigation enhancer
- Injects a "Skip to main content" link (the WCAG-recommended a11y feature most sites lack).
- Strong, visible focus rings on every focused element.
- <kbd>j</kbd> / <kbd>k</kbd> to jump between paragraphs.
- <kbd>h</kbd> / <kbd>Shift+h</kbd> to jump between headings.
- Disabled when you're typing in an input.

### ⚡ 9. Bionic reading
- Bolds the first half of every word so the eye latches onto each prefix faster.
- Particularly helpful for readers with ADHD or anyone scanning long articles.
- Toggleable; reverts cleanly with no DOM residue.

### ⚙️ 10. Settings persistence
- All settings save automatically via `chrome.storage.sync` — your preferences follow you across devices on the same Google account.
- Settings auto-apply when you load a page, so dyslexia mode/contrast/etc. are on the moment a page loads.

---

## Privacy

**ReadEasy is private by design.** It does not contain analytics, telemetry, or tracking of any kind. It does not have a backend.

- ✅ Read-aloud uses your **local browser's** speech synthesis.
- ✅ The text simplifier runs entirely on-device — no AI, no server.
- ✅ Settings are saved in **your own** Chrome sync storage.
- ⚠️ **Only exception:** the dictionary feature (double-click definitions) sends the word you double-clicked to `api.dictionaryapi.dev` for the definition. This is opt-in — disabled by default — and the API itself collects no personal data per their [docs](https://dictionaryapi.dev). If you don't want any external requests, simply leave the dictionary feature off.

---

## Installation (Developer Mode)

ReadEasy isn't on the Chrome Web Store yet. Install in 30 seconds:

```bash
git clone https://github.com/<your-username>/readeasy.git
```

1. Open Chrome (or Edge / Brave / Arc) → `chrome://extensions`.
2. Toggle **Developer mode** (top-right).
3. Click **Load unpacked** → pick the cloned `readeasy/` folder.
4. Pin the ReadEasy icon to your toolbar.

That's it. Open any webpage and click the icon.

---

## Usage

The popup has four tabs:

| Tab | What's there |
|---|---|
| **🔊 Read** | Read whole page or selection aloud. Speed slider, voice picker, pause/resume/stop. |
| **👁 Vision** | Dyslexia mode (font, spacing, tint) + contrast/brightness/saturation/color-blind filters. |
| **🎯 Focus** | Reading ruler, reader mode, keyboard navigation. |
| **🛠 Tools** | Text simplifier (page or selection), dictionary popup. |

### Keyboard shortcuts

| Action | Shortcut |
|---|---|
| Read aloud (toggle) | <kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> |
| Reading ruler (toggle) | <kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd> |
| Reader mode (toggle) | <kbd>⌘/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd> |
| Next / prev paragraph | <kbd>j</kbd> / <kbd>k</kbd> *(when keyboard nav enabled)* |
| Next / prev heading | <kbd>h</kbd> / <kbd>Shift</kbd>+<kbd>h</kbd> *(when keyboard nav enabled)* |

---

## Architecture

```
readeasy/
├── manifest.json                  # Chrome Manifest V3 config
├── src/
│   ├── content.js                 # Message router + settings auto-apply
│   ├── background.js              # Service worker — keyboard shortcuts
│   ├── lib/
│   │   └── messages.js            # Shared message constants
│   ├── features/                  # One file per feature, all self-contained
│   │   ├── tts.js                 # Read-aloud + sentence highlighting
│   │   ├── ruler.js               # Reading ruler overlay
│   │   ├── dyslexia.js            # Font/spacing/tint mode
│   │   ├── simplifier.js          # Local text simplifier (250-word dictionary)
│   │   ├── reader.js              # Article extraction + clean shell
│   │   ├── contrast.js            # CSS filter + SVG color matrices
│   │   ├── dictionary.js          # Free Dictionary API popup
│   │   └── keyboard.js            # Skip link + j/k/h navigation
│   ├── popup/
│   │   ├── popup.html             # Tabbed popup UI
│   │   ├── popup.css
│   │   └── popup.js               # UI ↔ content-script bridge + settings
│   └── styles/
│       └── overlay.css            # Styles injected into target pages
├── icons/                         # 16/48/128 px PNG icons
├── LICENSE                        # MIT
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── README.md
```

### How it works

- The content script registers a single `chrome.runtime.onMessage` listener that dispatches commands to feature modules (each registered on `window.READEASY.<name>`).
- The popup talks to the content script via `chrome.tabs.sendMessage`. If the content script isn't loaded (e.g. on a freshly opened tab), the popup uses `chrome.scripting.executeScript` to inject it on demand.
- Settings live in `chrome.storage.sync` and auto-apply on every page load, so your accessibility preferences "stick" across the web.
- The service worker handles global keyboard shortcuts and forwards them to the active tab.

**Zero dependencies.** Pure HTML, CSS, and vanilla JavaScript — no bundler, no React, no build step.

---

## Roadmap

- [ ] Chrome Web Store + Firefox Add-ons release
- [ ] Bionic-reading style bold-prefix mode
- [ ] OCR for image text (using Tesseract.js)
- [ ] Per-domain settings overrides
- [ ] Speech-to-text (dictate into form fields)
- [ ] Translation alongside dictionary lookup
- [ ] i18n: tooltips and popup in Hindi, Spanish, Arabic, etc.

See [open issues](../../issues) for `good first issue` tasks.

---

## Contributing

PRs welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md). Found a bug? [Open an issue](../../issues/new).

## License

[MIT](LICENSE) — free to use, modify, and distribute.

## Acknowledgements

- The [W3C Web Accessibility Initiative](https://www.w3.org/WAI/) for the WCAG guidelines that this extension helps users meet.
- [OpenDyslexic](https://opendyslexic.org/) and the [Atkinson Hyperlegible](https://brailleinstitute.org/freefont) project for accessible fonts.
- [Free Dictionary API](https://dictionaryapi.dev) for free, no-key dictionary lookups.
- The Brettel/Viénot color-blindness simulation matrices.
- Mozilla's Readability project for inspiration on the reader-mode heuristic.

---

**Built with care for an inclusive web.** 🌍

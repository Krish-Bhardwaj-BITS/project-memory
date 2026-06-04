# Contributing to Project Memory

Thank you for your interest in contributing! This repo contains two things you can contribute to:

1. **The `project-memory` skill** — the persistent knowledge system for Claude Code
2. **ReadEasy** — the Chrome extension used as the case study

---

## Ways to Contribute

- **Report bugs** — open an issue with steps to reproduce
- **Suggest features** — new memory file types, hook behaviors, extension features
- **Improve documentation** — typo fixes, clearer explanations
- **Expand the simplifier dictionary** — add hard→simple word pairs in `readeasy/src/features/simplifier.js`
- **Translate** — once i18n lands on ReadEasy, translations for tooltips and popup labels

---

## Development Setup

### Project Memory Skill

No build step — plain shell scripts and markdown files.

```bash
git clone https://github.com/Krish-Bhardwaj-BITS/project-memory.git
cd project-memory/project-memory

# Test local install in a scratch project
mkdir /tmp/test-project && cd /tmp/test-project
/path/to/project-memory/install-local.sh
```

### ReadEasy Chrome Extension

```bash
cd readeasy-with-memory   # or readeasy-without-memory
```

1. Open Chrome → `chrome://extensions` → toggle **Developer mode**
2. Click **Load unpacked** → select the extension folder
3. Make changes in `src/`
4. Click the refresh icon on the extension card, then reload the test page

No build step — pure HTML, CSS, and vanilla JavaScript.

---

## Pull Request Process

1. Fork the repo and create a branch: `git checkout -b feat/your-thing`
2. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`
3. For ReadEasy changes, test on at least 3 sites: a news article, a documentation page, and a SPA
4. Open a PR against `main` — fill in the PR template describing what changed and why

---

## Adding a New Feature to ReadEasy

1. Create `src/features/myfeature.js` exposing methods on `window.READEASY.myfeature`
2. Add it to the `content_scripts` array in `manifest.json`
3. Add message constants in `src/lib/messages.js`
4. Handle them in `src/content.js`'s message router
5. Add UI controls to `src/popup/popup.html` and wire them in `src/popup/popup.js`
6. Persist settings via `setSetting`/`getSetting` in `popup.js`, apply in `loadAndApply()` in `content.js`
7. Update the README Features section

---

## Code Style

- 2-space indentation
- `const` / `let`, never `var`
- No external dependencies — keep the extension lightweight and offline-capable
- Prefer pure functions and one-feature-per-file

---

## Code of Conduct

Be kind. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

---

Thank you for helping make AI coding assistants smarter and the web more accessible!

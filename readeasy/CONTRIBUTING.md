# Contributing to ReadEasy

Thank you for considering contributing! ReadEasy aims to make the web more readable for everyone, and every contribution helps.

## Ways to contribute

- 🐛 **Report bugs** — open an issue with steps to reproduce and the affected URL.
- 💡 **Suggest features** — new reading aids, especially for disabilities not yet covered.
- 📝 **Improve documentation** — typo fixes are real contributions.
- 🌍 **Translate** — once i18n lands, translations for tooltips and popup labels.
- 📖 **Expand the simplifier dictionary** — add hard→simple word pairs in `src/features/simplifier.js`.

## Development setup

1. Fork and clone the repo.
2. Open Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → pick the cloned folder.
3. Make changes in `src/`.
4. After each edit: click the refresh icon on the extension card, then reload the test page.

There's no build step — pure HTML/CSS/JS.

## Architecture overview

Each user-facing feature lives in its own file under `src/features/` and exposes a small API on `window.READEASY.<featureName>`. The content script (`src/content.js`) routes messages from the popup to the right feature.

To add a new feature:

1. Create `src/features/myfeature.js` exposing methods on `window.READEASY.myfeature`.
2. Add it to the `content_scripts.js` array in `manifest.json` (and to the `executeScript` files list in `src/popup/popup.js`).
3. Add message constants in `src/lib/messages.js`.
4. Handle them in `src/content.js`'s message router.
5. Add UI controls to `src/popup/popup.html` and wiring in `src/popup/popup.js`.
6. Persist any settings via the `setSetting`/`getSetting` helpers in `popup.js`, and apply them in `loadAndApply()` in `content.js`.
7. Update the README's Features section.

## Pull request process

1. Branch: `git checkout -b feat/your-thing`.
2. Use Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`.
3. Test on at least 3 sites: a news article, a documentation page, and a SPA (e.g. Twitter).
4. Open a PR against `main` describing what changed and why.

## Code style

- 2-space indentation.
- `const` / `let`, never `var`.
- No external dependencies — keep the extension lightweight and offline-capable wherever possible.
- Prefer pure functions and one-feature-per-file.

## Code of Conduct

Be kind. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

Thank you! 💙

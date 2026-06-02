# Pull Request: Add bionic reading mode

**Branch:** `feat/bionic-reading` → `main`

## Summary

Adds a 10th feature to ReadEasy: **bionic reading**. This visually emphasises the first half of every word in the article, which helps the eye latch onto each word's prefix and skim long pages faster — particularly helpful for readers with ADHD or anyone reading on a deadline.

## Why this matters

Bionic reading was popularised in 2022 as a no-software intervention for ADHD readers. The idea: by bolding word prefixes, the brain's predictive language model fills in the rest faster than it would by reading every character. It's free, it's simple, and it's a perfect addition to ReadEasy's reading-aid toolkit.

## What changed

| File | Change |
|---|---|
| `src/features/bionic.js` | **New** — 60-line self-contained module exposing `window.READEASY.bionic.{on,off,toggle,isOn}` |
| `manifest.json` | Adds `bionic.js` to the `content_scripts.js` array |
| `src/lib/messages.js` | New `BIONIC_TOGGLE` message constant |
| `src/content.js` | Routes `BIONIC_TOGGLE` to the bionic module |
| `src/popup/popup.html` | New "Bionic reading" card in the Tools tab |
| `src/popup/popup.js` | Wires the toggle button + adds `bionic.js` to popup-side script injection |
| `README.md` | Adds feature to the Features section; updates "9 features" → "10 features" wording |

## Implementation notes

- Walks visible text nodes inside `article`/`main`/`[role="main"]` (or `body` as fallback) using `TreeWalker`.
- Skips `script`, `style`, `code`, `pre`, `kbd`, `tt`, `textarea`, `input`, and any node already inside a previous bionic wrapper.
- Stores the original `textContent` in `data-readeasy-original` so revert is exact.
- For each word matched by `[A-Za-z]+`, bolds the first `Math.ceil(length/2)` characters.

## How to test

1. Reload the unpacked extension at `chrome://extensions`.
2. Visit any long-form article (e.g. a Wikipedia page or news article).
3. Open the ReadEasy popup → **🛠 Tools** tab → click **Toggle bionic reading**.
4. Confirm: the first half of each word becomes bold, including across nested inline elements.
5. Click again to revert; confirm the page text returns to its exact original.
6. Verify code blocks, `<pre>` text, and form inputs are **not** modified.

## Checklist

- [x] No external dependencies
- [x] Follows existing one-feature-per-file pattern (`src/features/*.js`)
- [x] Reverts cleanly — no leftover `<b>` or `<span>` wrappers
- [x] Skips code/pre/inputs to avoid breaking interactive content
- [x] README and popup UI updated
- [x] All JS files pass `node --check`

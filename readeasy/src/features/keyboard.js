/* Keyboard nav helpers:
   - Visible focus outlines on every focused element
   - "Skip to main content" link injected at the top
   - j / k to jump between paragraphs
   - h to jump between headings
   All keyed off whether a text input is focused. */

window.READEASY = window.READEASY || {};

(() => {
  let enabled = false;
  let skipLink = null;
  let onKey = null;
  let paragraphs = [];
  let headings = [];
  let pIndex = -1;
  let hIndex = -1;

  function injectSkipLink() {
    if (skipLink) return;
    skipLink = document.createElement('a');
    skipLink.className = 'readeasy-skip-link';
    skipLink.textContent = 'Skip to main content';
    skipLink.href = '#';
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      const main = document.querySelector('main, [role="main"], article, h1');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus();
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  function removeSkipLink() {
    if (skipLink) { skipLink.remove(); skipLink = null; }
  }

  function rebuild() {
    paragraphs = Array.from(document.querySelectorAll('p, li')).filter(el => {
      const t = el.innerText && el.innerText.trim();
      return t && t.length > 30;
    });
    headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  }

  function focusEl(el) {
    if (!el) return;
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: false });
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function handleKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTypingTarget(document.activeElement)) return;
    if (!paragraphs.length || !headings.length) rebuild();

    if (e.key === 'j') {
      e.preventDefault();
      pIndex = Math.min(paragraphs.length - 1, pIndex + 1);
      focusEl(paragraphs[pIndex]);
    } else if (e.key === 'k') {
      e.preventDefault();
      pIndex = Math.max(0, pIndex - 1);
      focusEl(paragraphs[pIndex]);
    } else if (e.key === 'h') {
      e.preventDefault();
      hIndex = (hIndex + 1) % headings.length;
      focusEl(headings[hIndex]);
    } else if (e.key === 'H') {
      e.preventDefault();
      hIndex = (hIndex - 1 + headings.length) % headings.length;
      focusEl(headings[hIndex]);
    }
  }

  function on() {
    if (enabled) return;
    rebuild();
    injectSkipLink();
    document.documentElement.classList.add('readeasy-focus-ring');
    onKey = handleKey;
    document.addEventListener('keydown', onKey);
    enabled = true;
  }

  function off() {
    if (!enabled) return;
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('readeasy-focus-ring');
    removeSkipLink();
    enabled = false;
  }

  function toggle() { enabled ? off() : on(); }
  function isOn() { return enabled; }

  window.READEASY.keyboard = { on, off, toggle, isOn };
})();

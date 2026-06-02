/* Dyslexia-friendly mode — injects a stylesheet that:
   - Swaps to a more legible font stack
   - Increases letter, word, and line spacing
   - Applies a low-glare background tint
   All adjustable; toggleable; per-domain persistent through settings.js. */

window.READEASY = window.READEASY || {};

(() => {
  const STYLE_ID = 'readeasy-dyslexia-style';

  const DEFAULTS = {
    enabled: false,
    font: 'opendyslexic',          // 'opendyslexic' | 'comic' | 'verdana' | 'atkinson' | 'system'
    letterSpacing: 0.05,           // em
    wordSpacing: 0.16,             // em
    lineHeight: 1.7,
    bgTint: '#fdf6e3',             // soft cream
    fgColor: '#1a1a1a',
  };

  const FONT_STACKS = {
    opendyslexic: '"OpenDyslexic", "Comic Sans MS", Verdana, sans-serif',
    comic: '"Comic Sans MS", "Comic Sans", cursive',
    verdana: 'Verdana, Geneva, sans-serif',
    atkinson: '"Atkinson Hyperlegible", Verdana, sans-serif',
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  };

  let state = { ...DEFAULTS };

  function buildCSS(s) {
    const fontStack = FONT_STACKS[s.font] || FONT_STACKS.opendyslexic;
    return `
      /* Optional OpenDyslexic web font from CDN */
      @import url('https://fonts.cdnfonts.com/css/opendyslexic');

      html.readeasy-dyslexia, html.readeasy-dyslexia body {
        background-color: ${s.bgTint} !important;
        color: ${s.fgColor} !important;
      }
      html.readeasy-dyslexia *,
      html.readeasy-dyslexia *::before,
      html.readeasy-dyslexia *::after {
        font-family: ${fontStack} !important;
        letter-spacing: ${s.letterSpacing}em !important;
        word-spacing: ${s.wordSpacing}em !important;
        line-height: ${s.lineHeight} !important;
      }
      html.readeasy-dyslexia code,
      html.readeasy-dyslexia pre,
      html.readeasy-dyslexia kbd,
      html.readeasy-dyslexia tt {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
        letter-spacing: normal !important;
      }
    `;
  }

  function apply(partial = {}) {
    state = { ...state, ...partial };
    const existing = document.getElementById(STYLE_ID);
    if (existing) existing.remove();
    if (!state.enabled) {
      document.documentElement.classList.remove('readeasy-dyslexia');
      return;
    }
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = buildCSS(state);
    document.head.appendChild(style);
    document.documentElement.classList.add('readeasy-dyslexia');
  }

  function get() { return { ...state }; }

  window.READEASY.dyslexia = { apply, get };
})();

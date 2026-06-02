// Dyslexia Mode - Font and spacing adjustments for easier reading
window.READEASY = window.READEASY || {};

window.READEASY.dyslexia = (() => {
  let active = false;
  const CLASS = 'readeasy-dyslexia-active';

  const defaults = {
    enabled: false,
    font: 'OpenDyslexic',
    letterSpacing: 0.12,
    wordSpacing: 0.16,
    lineHeight: 1.8,
    bgTint: '#faf8f0',
    fgColor: '#333333'
  };

  function apply(settings = {}) {
    const s = { ...defaults, ...settings };

    if (!s.enabled) {
      reset();
      return;
    }

    const style = document.getElementById('readeasy-dyslexia-style') || createStyleEl();

    style.textContent = `
      .${CLASS} {
        font-family: "${s.font}", "Comic Sans MS", "Arial", sans-serif !important;
        letter-spacing: ${s.letterSpacing}em !important;
        word-spacing: ${s.wordSpacing}em !important;
        line-height: ${s.lineHeight} !important;
        background-color: ${s.bgTint} !important;
        color: ${s.fgColor} !important;
      }
      .${CLASS} * {
        font-family: inherit !important;
        letter-spacing: inherit !important;
        word-spacing: inherit !important;
        line-height: inherit !important;
      }
      .${CLASS} p, .${CLASS} li, .${CLASS} td, .${CLASS} span, .${CLASS} div {
        max-width: 70ch;
      }
    `;

    document.documentElement.classList.add(CLASS);
    active = true;
  }

  function reset() {
    document.documentElement.classList.remove(CLASS);
    const style = document.getElementById('readeasy-dyslexia-style');
    if (style) style.remove();
    active = false;
  }

  function createStyleEl() {
    const style = document.createElement('style');
    style.id = 'readeasy-dyslexia-style';
    document.head.appendChild(style);
    return style;
  }

  function isOn() {
    return active;
  }

  return { apply, reset, isOn };
})();

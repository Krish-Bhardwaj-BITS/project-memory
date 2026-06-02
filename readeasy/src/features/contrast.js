/* Contrast & color filters — applied to <html> via CSS filter property,
   so they affect the entire visible page including images. Color-blindness
   simulations and corrections use the standard Brettel/Viénot matrices
   delivered as inline SVG <filter> definitions. */

window.READEASY = window.READEASY || {};

(() => {
  const STYLE_ID = 'readeasy-contrast-style';
  const SVG_ID = 'readeasy-color-filters';

  const DEFAULTS = {
    contrast: 1.0,        // 1.0–2.5
    brightness: 1.0,      // 0.5–1.5
    saturate: 1.0,        // 0–2
    invert: false,
    grayscale: false,
    cbMode: 'none',       // none | protanopia | deuteranopia | tritanopia | daltonize
  };

  let state = { ...DEFAULTS };

  // Standard color-blindness simulation matrices (Machado et al. 2009)
  const CB_MATRICES = {
    protanopia:   '0.567 0.433 0     0 0  0.558 0.442 0     0 0  0     0.242 0.758 0 0  0 0 0 1 0',
    deuteranopia: '0.625 0.375 0     0 0  0.7   0.3   0     0 0  0     0.3   0.7   0 0  0 0 0 1 0',
    tritanopia:   '0.95  0.05  0     0 0  0     0.433 0.567 0 0  0     0.475 0.525 0 0  0 0 0 1 0',
    // Daltonize: shift colors away from the confusing axis to help the user distinguish them
    daltonize:    '1     0     0     0 0  -0.4  1.2   0.2   0 0  0     0.7   0.3   0 0  0 0 0 1 0',
  };

  function ensureSVG() {
    if (document.getElementById(SVG_ID)) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', SVG_ID);
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'fixed';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.pointerEvents = 'none';
    let defs = '';
    for (const [k, v] of Object.entries(CB_MATRICES)) {
      defs += `<filter id="readeasy-cb-${k}"><feColorMatrix type="matrix" values="${v}"/></filter>`;
    }
    svg.innerHTML = `<defs>${defs}</defs>`;
    document.documentElement.appendChild(svg);
  }

  function buildFilter(s) {
    const parts = [];
    if (s.contrast !== 1) parts.push(`contrast(${s.contrast})`);
    if (s.brightness !== 1) parts.push(`brightness(${s.brightness})`);
    if (s.saturate !== 1) parts.push(`saturate(${s.saturate})`);
    if (s.invert) parts.push('invert(1) hue-rotate(180deg)');
    if (s.grayscale) parts.push('grayscale(1)');
    if (s.cbMode && s.cbMode !== 'none') parts.push(`url(#readeasy-cb-${s.cbMode})`);
    return parts.join(' ');
  }

  function apply(partial = {}) {
    state = { ...state, ...partial };
    ensureSVG();
    const existing = document.getElementById(STYLE_ID);
    if (existing) existing.remove();
    const filter = buildFilter(state);
    if (!filter) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    // Apply to <html> rather than <body> so iframes / fixed elements are covered too
    style.textContent = `html { filter: ${filter} !important; }`;
    document.head.appendChild(style);
  }

  function reset() {
    state = { ...DEFAULTS };
    const existing = document.getElementById(STYLE_ID);
    if (existing) existing.remove();
  }

  function get() { return { ...state }; }

  window.READEASY.contrast = { apply, reset, get };
})();

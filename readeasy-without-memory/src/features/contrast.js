// Contrast & Color - Visual adjustments including color blindness simulation
window.READEASY = window.READEASY || {};

window.READEASY.contrast = (() => {
  let active = false;

  const defaults = {
    contrast: 100,
    brightness: 100,
    saturate: 100,
    invert: false,
    grayscale: false,
    cbMode: 'none' // protanopia, deuteranopia, tritanopia, none
  };

  // Color blindness matrices (Brettel/Vienot simulation)
  const cbMatrices = {
    protanopia: `
      0.567, 0.433, 0,     0, 0
      0.558, 0.442, 0,     0, 0
      0,     0.242, 0.758, 0, 0
      0,     0,     0,     1, 0
    `,
    deuteranopia: `
      0.625, 0.375, 0,   0, 0
      0.7,   0.3,   0,   0, 0
      0,     0.3,   0.7, 0, 0
      0,     0,     0,   1, 0
    `,
    tritanopia: `
      0.95, 0.05,  0,     0, 0
      0,    0.433, 0.567, 0, 0
      0,    0.475, 0.525, 0, 0
      0,    0,     0,     1, 0
    `
  };

  function ensureSVG() {
    if (document.getElementById('readeasy-cb-filters')) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'readeasy-cb-filters';
    svg.setAttribute('style', 'position:absolute;width:0;height:0;');
    svg.innerHTML = `
      <defs>
        <filter id="readeasy-protanopia">
          <feColorMatrix type="matrix" values="${cbMatrices.protanopia}"/>
        </filter>
        <filter id="readeasy-deuteranopia">
          <feColorMatrix type="matrix" values="${cbMatrices.deuteranopia}"/>
        </filter>
        <filter id="readeasy-tritanopia">
          <feColorMatrix type="matrix" values="${cbMatrices.tritanopia}"/>
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  function apply(settings = {}) {
    const s = { ...defaults, ...settings };

    ensureSVG();

    const filters = [];

    if (s.contrast !== 100) filters.push(`contrast(${s.contrast}%)`);
    if (s.brightness !== 100) filters.push(`brightness(${s.brightness}%)`);
    if (s.saturate !== 100) filters.push(`saturate(${s.saturate}%)`);
    if (s.invert) filters.push('invert(1)');
    if (s.grayscale) filters.push('grayscale(1)');
    if (s.cbMode && s.cbMode !== 'none') {
      filters.push(`url(#readeasy-${s.cbMode})`);
    }

    if (filters.length > 0) {
      document.documentElement.style.filter = filters.join(' ');
      active = true;
    } else {
      reset();
    }
  }

  function reset() {
    document.documentElement.style.filter = '';
    active = false;
  }

  function isOn() {
    return active;
  }

  return { apply, reset, isOn };
})();

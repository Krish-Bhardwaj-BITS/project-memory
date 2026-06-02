// Reading Ruler - Focus overlay that follows cursor
window.READEASY = window.READEASY || {};

window.READEASY.ruler = (() => {
  let active = false;
  let rulerEl = null;
  let overlayTop = null;
  let overlayBottom = null;
  let height = 100;

  function createElements() {
    if (rulerEl) return;

    rulerEl = document.createElement('div');
    rulerEl.className = 'readeasy-ruler';
    rulerEl.innerHTML = `
      <div class="readeasy-ruler-top"></div>
      <div class="readeasy-ruler-focus"></div>
      <div class="readeasy-ruler-bottom"></div>
    `;
    document.body.appendChild(rulerEl);

    overlayTop = rulerEl.querySelector('.readeasy-ruler-top');
    overlayBottom = rulerEl.querySelector('.readeasy-ruler-bottom');
  }

  function updatePosition(e) {
    if (!active || !rulerEl) return;

    const y = e.clientY;
    const halfHeight = height / 2;

    overlayTop.style.height = `${Math.max(0, y - halfHeight)}px`;
    overlayBottom.style.top = `${y + halfHeight}px`;
    overlayBottom.style.height = `${window.innerHeight - y - halfHeight}px`;
  }

  function on() {
    if (active) return;

    createElements();
    rulerEl.style.display = 'block';
    document.addEventListener('mousemove', updatePosition, { passive: true });
    active = true;
  }

  function off() {
    if (!active) return;

    if (rulerEl) rulerEl.style.display = 'none';
    document.removeEventListener('mousemove', updatePosition);
    active = false;
  }

  function toggle() {
    if (active) {
      off();
    } else {
      on();
    }
    return active;
  }

  function setHeight(h) {
    height = h;
  }

  function isOn() {
    return active;
  }

  return { on, off, toggle, setHeight, isOn };
})();

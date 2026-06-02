/* Reading ruler — a horizontal highlighted band that follows the cursor.
   Surrounds the band with two dim overlays so the user focuses on one line. */

window.READEASY = window.READEASY || {};

(() => {
  const RULER = {
    enabled: false,
    height: 56,
    overlay: null,
    bar: null,
    top: null,
    bot: null,
    onMove: null,
    onScroll: null,
    onResize: null,
  };

  function build() {
    if (RULER.overlay) return;
    const overlay = document.createElement('div');
    overlay.className = 'readeasy-ruler-overlay';

    const top = document.createElement('div');
    top.className = 'readeasy-ruler-dim-top';

    const bar = document.createElement('div');
    bar.className = 'readeasy-ruler-bar';
    bar.style.height = RULER.height + 'px';

    const bot = document.createElement('div');
    bot.className = 'readeasy-ruler-dim-bot';

    overlay.append(top, bar, bot);
    document.body.appendChild(overlay);

    RULER.overlay = overlay;
    RULER.bar = bar;
    RULER.top = top;
    RULER.bot = bot;
  }

  function position(y) {
    if (!RULER.bar) return;
    const h = RULER.height;
    const top = Math.max(0, Math.min(window.innerHeight - h, y - h / 2));
    RULER.top.style.top = '0px';
    RULER.top.style.height = top + 'px';
    RULER.bar.style.top = top + 'px';
    RULER.bot.style.top = (top + h) + 'px';
    RULER.bot.style.height = (window.innerHeight - top - h) + 'px';
  }

  function on(opts = {}) {
    if (RULER.enabled) return;
    RULER.height = Math.max(20, parseInt(opts.height, 10) || 56);
    build();
    position(window.innerHeight / 2);
    RULER.onMove = (e) => position(e.clientY);
    RULER.onScroll = () => position(window.innerHeight / 2);
    RULER.onResize = () => position(window.innerHeight / 2);
    document.addEventListener('mousemove', RULER.onMove, { passive: true });
    window.addEventListener('resize', RULER.onResize);
    RULER.enabled = true;
  }

  function off() {
    if (!RULER.enabled) return;
    document.removeEventListener('mousemove', RULER.onMove);
    window.removeEventListener('resize', RULER.onResize);
    if (RULER.overlay) RULER.overlay.remove();
    RULER.overlay = null;
    RULER.bar = null;
    RULER.top = null;
    RULER.bot = null;
    RULER.enabled = false;
  }

  function setHeight(h) {
    RULER.height = Math.max(20, parseInt(h, 10) || 56);
    if (RULER.bar) RULER.bar.style.height = RULER.height + 'px';
  }

  function isOn() { return RULER.enabled; }

  window.READEASY.ruler = { on, off, setHeight, isOn };
})();

/* Reader mode — extracts the main article and renders it in a clean shell.
   Uses a heuristic similar to Mozilla's Readability:
   - Score each block element by text length / link density
   - Pick the highest-scoring block as the article
   - Clone it into a clean container with our typography
   - Hide everything else via a body-class toggle. */

window.READEASY = window.READEASY || {};

(() => {
  const SHELL_ID = 'readeasy-reader-shell';
  let active = false;

  const NEGATIVE = /comment|meta|footer|footnote|nav|sidebar|advert|ad-|promo|share|social|related|recommended|breadcrumb|cookie|subscribe|signup|newsletter/i;
  const POSITIVE = /article|body|content|entry|main|page|post|story|text/i;

  function score(el) {
    if (!el || el.nodeType !== 1) return 0;
    const tag = el.tagName.toLowerCase();
    const id = el.id || '';
    const cls = (typeof el.className === 'string') ? el.className : '';
    let s = 0;
    if (NEGATIVE.test(id) || NEGATIVE.test(cls)) s -= 30;
    if (POSITIVE.test(id) || POSITIVE.test(cls)) s += 25;
    if (tag === 'article') s += 30;
    if (tag === 'main') s += 20;
    if (el.getAttribute('role') === 'main') s += 20;

    const text = el.innerText || '';
    const len = text.length;
    if (len < 200) return s - 10;
    s += Math.min(len / 80, 50);

    // Link density penalty
    const linkText = Array.from(el.querySelectorAll('a')).reduce((acc, a) => acc + (a.innerText || '').length, 0);
    const linkDensity = len ? linkText / len : 1;
    s -= linkDensity * 30;

    // Reward paragraphs
    const ps = el.querySelectorAll('p').length;
    s += Math.min(ps * 2, 20);

    return s;
  }

  function pickArticle() {
    const candidates = document.querySelectorAll('article, main, [role="main"], section, div');
    let best = document.body;
    let bestScore = score(document.body);
    for (const el of candidates) {
      const s = score(el);
      if (s > bestScore) { best = el; bestScore = s; }
    }
    return best;
  }

  function pickTitle() {
    const og = document.querySelector('meta[property="og:title"]');
    if (og && og.content) return og.content;
    const h1 = document.querySelector('h1');
    if (h1) return h1.innerText.trim();
    return document.title;
  }

  function cleanClone(source) {
    const clone = source.cloneNode(true);
    clone.querySelectorAll('script,style,noscript,iframe,form,button,input,nav,aside,footer').forEach(n => n.remove());
    clone.querySelectorAll('[role="navigation"],[role="banner"],[role="complementary"]').forEach(n => n.remove());
    clone.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
    // Strip inline styles
    clone.querySelectorAll('*').forEach(el => {
      el.removeAttribute('style');
      el.removeAttribute('class');
    });
    return clone;
  }

  function on() {
    if (active) return;
    const article = pickArticle();
    const title = pickTitle();
    const cleaned = cleanClone(article);

    const shell = document.createElement('div');
    shell.className = 'readeasy-reader-shell';
    shell.id = SHELL_ID;

    const bar = document.createElement('div');
    bar.className = 'readeasy-reader-bar';
    bar.innerHTML = `
      <button data-act="exit">← Exit reader</button>
      <button data-act="font-down" class="muted">A−</button>
      <button data-act="font-up" class="muted">A+</button>
      <button data-act="theme-light" class="muted">Light</button>
      <button data-act="theme-sepia" class="muted">Sepia</button>
      <button data-act="theme-dark" class="muted">Dark</button>
      <button data-act="read">▶ Read aloud</button>
    `;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'exit') off();
      else if (act === 'font-up') bumpFont(1);
      else if (act === 'font-down') bumpFont(-1);
      else if (act === 'theme-light') setTheme('light');
      else if (act === 'theme-sepia') setTheme('sepia');
      else if (act === 'theme-dark') setTheme('dark');
      else if (act === 'read' && window.READEASY.tts) window.READEASY.tts.readPage();
    });

    const content = document.createElement('div');
    content.className = 'readeasy-reader-content';
    const h1 = document.createElement('h1');
    h1.textContent = title;
    content.appendChild(h1);
    content.appendChild(cleaned);

    shell.append(bar, content);
    document.body.appendChild(shell);
    document.documentElement.classList.add('readeasy-reader-on');
    active = true;
    setTheme('light');
  }

  function off() {
    if (!active) return;
    if (window.READEASY.tts) window.READEASY.tts.stop();
    const shell = document.getElementById(SHELL_ID);
    if (shell) shell.remove();
    document.documentElement.classList.remove('readeasy-reader-on');
    active = false;
  }

  function toggle() { active ? off() : on(); }

  function setTheme(theme) {
    const root = document.documentElement;
    if (theme === 'sepia') {
      root.style.setProperty('--readeasy-reader-bg', '#f4ecd8');
      root.style.setProperty('--readeasy-reader-fg', '#3a2f1d');
    } else if (theme === 'dark') {
      root.style.setProperty('--readeasy-reader-bg', '#1a1a1a');
      root.style.setProperty('--readeasy-reader-fg', '#e8e8e8');
    } else {
      root.style.setProperty('--readeasy-reader-bg', '#fafaf7');
      root.style.setProperty('--readeasy-reader-fg', '#1a1a1a');
    }
  }

  let fontSize = 19;
  function bumpFont(dir) {
    fontSize = Math.max(14, Math.min(28, fontSize + dir * 2));
    document.documentElement.style.setProperty('--readeasy-reader-size', fontSize + 'px');
  }

  window.READEASY.reader = { on, off, toggle, isOn: () => active };
})();

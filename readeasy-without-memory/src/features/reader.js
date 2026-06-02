// Reader Mode - Extract article content and remove clutter
window.READEASY = window.READEASY || {};

window.READEASY.reader = (() => {
  let active = false;
  let originalHTML = null;
  let readerShell = null;

  function scoreElement(el) {
    let score = 0;

    // Semantic tags get bonus points
    const tag = el.tagName.toLowerCase();
    if (tag === 'article') score += 30;
    if (tag === 'main') score += 25;
    if (['section', 'div'].includes(tag)) score += 5;

    // ID/class hints
    const idClass = (el.id + ' ' + el.className).toLowerCase();
    if (/article|content|post|entry|story|text/.test(idClass)) score += 25;
    if (/sidebar|nav|footer|header|menu|comment|ad|social|related/.test(idClass)) score -= 25;

    // Text density
    const text = el.textContent || '';
    const textLength = text.trim().length;
    const linkText = Array.from(el.querySelectorAll('a')).reduce((sum, a) => sum + (a.textContent || '').length, 0);
    const linkDensity = textLength > 0 ? linkText / textLength : 0;

    if (textLength > 500) score += 20;
    if (textLength > 1000) score += 10;
    if (linkDensity < 0.25) score += 15;
    if (linkDensity > 0.5) score -= 20;

    // Paragraph count
    const paragraphs = el.querySelectorAll('p');
    score += Math.min(paragraphs.length * 3, 30);

    return score;
  }

  function findArticle() {
    const candidates = document.querySelectorAll('article, main, section, div');
    let best = null;
    let bestScore = -Infinity;

    candidates.forEach(el => {
      const score = scoreElement(el);
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    });

    return best;
  }

  function extractContent() {
    const article = findArticle();
    if (!article) return null;

    // Clone and clean
    const clone = article.cloneNode(true);

    // Remove unwanted elements
    const removals = clone.querySelectorAll(
      'script, style, iframe, nav, footer, header, aside, .ad, .ads, .advertisement, ' +
      '.social, .share, .comments, .related, [role="navigation"], [role="banner"], [role="contentinfo"]'
    );
    removals.forEach(el => el.remove());

    // Get title
    const title = document.querySelector('h1')?.textContent ||
                  document.querySelector('title')?.textContent ||
                  'Article';

    return { title, content: clone.innerHTML };
  }

  function on() {
    if (active) return;

    originalHTML = document.body.innerHTML;

    const extracted = extractContent();
    if (!extracted) {
      window.READEASY.toast?.('Could not find article content');
      return;
    }

    readerShell = document.createElement('div');
    readerShell.className = 'readeasy-reader-shell';
    readerShell.innerHTML = `
      <div class="readeasy-reader-container">
        <button class="readeasy-reader-close" aria-label="Close reader mode">&times;</button>
        <h1 class="readeasy-reader-title">${extracted.title}</h1>
        <div class="readeasy-reader-content">${extracted.content}</div>
      </div>
    `;

    // Hide original content
    document.body.style.overflow = 'hidden';
    document.body.appendChild(readerShell);

    // Close button handler
    readerShell.querySelector('.readeasy-reader-close').addEventListener('click', off);

    active = true;
  }

  function off() {
    if (!active) return;

    if (readerShell && readerShell.parentNode) {
      readerShell.remove();
    }
    document.body.style.overflow = '';
    readerShell = null;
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

  function isOn() {
    return active;
  }

  return { on, off, toggle, isOn };
})();

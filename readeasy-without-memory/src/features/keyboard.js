// Keyboard Navigation - Enhanced keyboard accessibility
window.READEASY = window.READEASY || {};

window.READEASY.keyboard = (() => {
  let active = false;
  let skipLink = null;

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return true;
    if (el.isContentEditable) return true;
    if (el.closest('[contenteditable="true"]')) return true;
    return false;
  }

  function createSkipLink() {
    if (skipLink) return;

    skipLink = document.createElement('a');
    skipLink.className = 'readeasy-skip-link';
    skipLink.href = '#main';
    skipLink.textContent = 'Skip to main content';
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      const main = document.querySelector('main, [role="main"], #main, .main, article');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus();
        main.scrollIntoView({ behavior: 'smooth' });
      }
    });
    document.body.prepend(skipLink);
  }

  function getHeadings() {
    return Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  }

  function getParagraphs() {
    return Array.from(document.querySelectorAll('p, article, section > div'));
  }

  function navigateToElement(elements, direction) {
    const currentIndex = elements.findIndex(el => el === document.activeElement);
    let nextIndex;

    if (direction === 'next') {
      nextIndex = currentIndex < elements.length - 1 ? currentIndex + 1 : 0;
    } else {
      nextIndex = currentIndex > 0 ? currentIndex - 1 : elements.length - 1;
    }

    const target = elements[nextIndex];
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus();
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleKeyDown(e) {
    // Skip if typing in input
    if (isTypingTarget(document.activeElement)) return;

    // j/k - Navigate paragraphs
    if (e.key === 'j' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      navigateToElement(getParagraphs(), 'next');
    }
    if (e.key === 'k' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      navigateToElement(getParagraphs(), 'prev');
    }

    // h/H - Navigate headings
    if (e.key === 'h' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      navigateToElement(getHeadings(), e.shiftKey ? 'prev' : 'next');
    }

    // / - Focus search (if exists)
    if (e.key === '/' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const search = document.querySelector('input[type="search"], input[name="search"], input[name="q"], #search');
      if (search) {
        e.preventDefault();
        search.focus();
      }
    }

    // Escape - Clear focus
    if (e.key === 'Escape') {
      document.activeElement?.blur();
    }
  }

  function addFocusStyles() {
    const style = document.getElementById('readeasy-keyboard-style') || document.createElement('style');
    style.id = 'readeasy-keyboard-style';
    style.textContent = `
      .readeasy-keyboard-active *:focus {
        outline: 3px solid #4A90D9 !important;
        outline-offset: 2px !important;
      }
      .readeasy-keyboard-active *:focus:not(:focus-visible) {
        outline: none !important;
      }
      .readeasy-keyboard-active *:focus-visible {
        outline: 3px solid #4A90D9 !important;
        outline-offset: 2px !important;
      }
    `;
    if (!style.parentNode) document.head.appendChild(style);
  }

  function on() {
    if (active) return;

    createSkipLink();
    addFocusStyles();
    document.documentElement.classList.add('readeasy-keyboard-active');
    document.addEventListener('keydown', handleKeyDown);
    active = true;
  }

  function off() {
    if (!active) return;

    document.documentElement.classList.remove('readeasy-keyboard-active');
    document.removeEventListener('keydown', handleKeyDown);
    if (skipLink) {
      skipLink.remove();
      skipLink = null;
    }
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

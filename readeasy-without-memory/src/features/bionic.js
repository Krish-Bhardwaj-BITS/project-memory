// Bionic Reading - Bold word prefixes for faster scanning
window.READEASY = window.READEASY || {};

window.READEASY.bionic = (() => {
  let active = false;

  function shouldSkip(node) {
    const parent = node.parentElement;
    if (!parent) return true;

    const tag = parent.tagName;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'KBD', 'SAMP'].includes(tag)) {
      return true;
    }

    if (parent.closest('code, pre, .readeasy-bionic')) return true;
    if (parent.classList.contains('readeasy-bionic')) return true;

    return false;
  }

  function bionicWord(word) {
    if (word.length <= 1) return word;

    // Bold first half of word (rounded up)
    const boldLength = Math.ceil(word.length / 2);
    const boldPart = word.slice(0, boldLength);
    const normalPart = word.slice(boldLength);

    return `<b>${boldPart}</b>${normalPart}`;
  }

  function processTextNode(node) {
    const text = node.textContent;
    if (!text.trim()) return;

    // Split into words and non-words (preserve whitespace and punctuation)
    const parts = text.split(/(\s+)/);
    const processed = parts.map(part => {
      // If it's whitespace, keep as is
      if (/^\s+$/.test(part)) return part;
      // If it's a word, apply bionic
      if (/^[a-zA-Z]+$/.test(part)) return bionicWord(part);
      // Mixed content (word with punctuation)
      return part.replace(/([a-zA-Z]+)/g, (match) => bionicWord(match));
    }).join('');

    const span = document.createElement('span');
    span.className = 'readeasy-bionic';
    span.setAttribute('data-original', text);
    span.innerHTML = processed;

    node.parentNode.replaceChild(span, node);
  }

  function on() {
    if (active) return;

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          if (shouldSkip(node)) return NodeFilter.FILTER_REJECT;
          if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      nodes.push(node);
    }

    nodes.forEach(processTextNode);
    active = true;
  }

  function off() {
    if (!active) return;

    document.querySelectorAll('.readeasy-bionic').forEach(el => {
      const original = el.getAttribute('data-original');
      el.parentNode.replaceChild(document.createTextNode(original), el);
    });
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

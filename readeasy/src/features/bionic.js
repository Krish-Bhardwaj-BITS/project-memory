/* Bionic reading — bolds the first half of every word. The eye latches onto
   bold prefixes faster than full words, which can help readers with ADHD or
   anyone scanning long articles. Toggleable; reverts cleanly. */

window.READEASY = window.READEASY || {};

(() => {
  const MARK = 'data-readeasy-bionic';
  let active = false;

  function bionicizeWord(word) {
    if (word.length <= 1) return word;
    const cut = Math.ceil(word.length / 2);
    return `<b>${word.slice(0, cut)}</b>${word.slice(cut)}`;
  }

  function bionicizeText(text) {
    return text.replace(/[A-Za-z]+/g, (m) => bionicizeWord(m));
  }

  function shouldSkip(node) {
    let p = node.parentElement;
    while (p) {
      const tag = p.tagName;
      if (!tag) return true;
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'KBD', 'TT'].includes(tag)) return true;
      if (p.hasAttribute && p.hasAttribute(MARK)) return true;
      p = p.parentElement;
    }
    return false;
  }

  function on() {
    if (active) return;
    const root = document.querySelector('article, main, [role="main"]') || document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
        if (shouldSkip(node)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (const node of nodes) {
      const wrapper = document.createElement('span');
      wrapper.setAttribute(MARK, '');
      wrapper.setAttribute('data-readeasy-original', node.textContent);
      wrapper.innerHTML = bionicizeText(node.textContent);
      node.parentNode.replaceChild(wrapper, node);
    }
    active = true;
    if (window.READEASY.toast) window.READEASY.toast(`Bionic reading on (${nodes.length} blocks).`);
  }

  function off() {
    if (!active) return;
    document.querySelectorAll(`[${MARK}]`).forEach(el => {
      const orig = el.getAttribute('data-readeasy-original');
      const text = document.createTextNode(orig);
      el.parentNode.replaceChild(text, el);
    });
    active = false;
  }

  function toggle() { active ? off() : on(); }
  function isOn() { return active; }

  window.READEASY.bionic = { on, off, toggle, isOn };
})();

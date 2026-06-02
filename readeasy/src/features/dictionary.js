/* Dictionary on double-click — fetches from the free api.dictionaryapi.dev
   service (no key, free for non-commercial use). Shows results in a small
   popup positioned next to the clicked word. Includes a "speak" button
   that plays the word using TTS. */

window.READEASY = window.READEASY || {};

(() => {
  const API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
  let enabled = false;
  let popup = null;
  let cache = new Map();

  function isWord(s) {
    return /^[A-Za-z][A-Za-z\-']*$/.test(s) && s.length > 1 && s.length < 40;
  }

  async function lookup(word) {
    const key = word.toLowerCase();
    if (cache.has(key)) return cache.get(key);
    try {
      const res = await fetch(API + encodeURIComponent(key));
      if (!res.ok) {
        cache.set(key, null);
        return null;
      }
      const data = await res.json();
      cache.set(key, data);
      return data;
    } catch (e) {
      return null;
    }
  }

  function closePopup() {
    if (popup) { popup.remove(); popup = null; }
  }

  function renderPopup(word, data, x, y) {
    closePopup();
    popup = document.createElement('div');
    popup.className = 'readeasy-dict-popup';
    popup.innerHTML = `
      <button class="readeasy-dict-close" aria-label="Close">×</button>
      <h3>${escapeHtml(word)}</h3>
      <div class="readeasy-dict-body"></div>
      <button class="readeasy-dict-speak">🔊 Pronounce</button>
    `;
    const body = popup.querySelector('.readeasy-dict-body');

    if (!data || !Array.isArray(data) || !data[0]) {
      body.textContent = `No definition found for "${word}".`;
    } else {
      const entry = data[0];
      const meanings = entry.meanings || [];
      const html = meanings.slice(0, 3).map(m => {
        const defs = (m.definitions || []).slice(0, 2).map(d => `<li>${escapeHtml(d.definition)}</li>`).join('');
        return `
          <div class="readeasy-dict-pos">${escapeHtml(m.partOfSpeech || '')}</div>
          <ol>${defs}</ol>
        `;
      }).join('');
      body.innerHTML = html || `<em>No definitions available.</em>`;
    }

    popup.querySelector('.readeasy-dict-close').addEventListener('click', closePopup);
    popup.querySelector('.readeasy-dict-speak').addEventListener('click', () => {
      const u = new SpeechSynthesisUtterance(word);
      u.rate = 0.9;
      speechSynthesis.speak(u);
    });

    document.body.appendChild(popup);
    // Position; flip if it would overflow viewport
    const pw = 360;
    const ph = popup.offsetHeight;
    let left = window.scrollX + x + 8;
    let top = window.scrollY + y + 8;
    if (left + pw > window.scrollX + window.innerWidth) left = window.scrollX + window.innerWidth - pw - 8;
    if (top + ph > window.scrollY + window.innerHeight) top = window.scrollY + y - ph - 8;
    popup.style.left = left + 'px';
    popup.style.top = top + 'px';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  async function onDblClick(e) {
    if (e.target.closest('.readeasy-dict-popup')) return;
    const sel = window.getSelection();
    const word = sel ? sel.toString().trim() : '';
    if (!isWord(word)) return;
    e.preventDefault();
    renderPopup(word, null, e.clientX, e.clientY);
    const data = await lookup(word);
    renderPopup(word, data, e.clientX, e.clientY);
  }

  function onClickOutside(e) {
    if (popup && !popup.contains(e.target)) closePopup();
  }

  function on() {
    if (enabled) return;
    document.addEventListener('dblclick', onDblClick);
    document.addEventListener('mousedown', onClickOutside);
    enabled = true;
  }

  function off() {
    if (!enabled) return;
    document.removeEventListener('dblclick', onDblClick);
    document.removeEventListener('mousedown', onClickOutside);
    closePopup();
    enabled = false;
  }

  function toggle() { enabled ? off() : on(); }
  function isOn() { return enabled; }

  window.READEASY.dictionary = { on, off, toggle, isOn };
})();

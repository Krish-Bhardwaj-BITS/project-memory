// Dictionary - Double-click word definitions
window.READEASY = window.READEASY || {};

window.READEASY.dictionary = (() => {
  let active = false;
  let popup = null;
  const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
  const cache = new Map();

  function createPopup() {
    if (popup) return popup;

    popup = document.createElement('div');
    popup.className = 'readeasy-dictionary-popup';
    popup.innerHTML = `
      <div class="readeasy-dictionary-header">
        <span class="readeasy-dictionary-word"></span>
        <button class="readeasy-dictionary-close">&times;</button>
        <button class="readeasy-dictionary-speak" title="Pronounce">🔊</button>
      </div>
      <div class="readeasy-dictionary-content"></div>
    `;
    document.body.appendChild(popup);

    popup.querySelector('.readeasy-dictionary-close').addEventListener('click', hidePopup);
    popup.querySelector('.readeasy-dictionary-speak').addEventListener('click', () => {
      const word = popup.querySelector('.readeasy-dictionary-word').textContent;
      if (word) {
        const utterance = new SpeechSynthesisUtterance(word);
        speechSynthesis.speak(utterance);
      }
    });

    return popup;
  }

  function showPopup(x, y, word, definition) {
    createPopup();

    popup.querySelector('.readeasy-dictionary-word').textContent = word;
    popup.querySelector('.readeasy-dictionary-content').innerHTML = definition;

    // Position popup
    const rect = popup.getBoundingClientRect();
    let left = x;
    let top = y + 20;

    // Viewport bounds check
    if (left + 300 > window.innerWidth) {
      left = window.innerWidth - 320;
    }
    if (top + 200 > window.innerHeight) {
      top = y - 220;
    }
    if (left < 10) left = 10;
    if (top < 10) top = 10;

    popup.style.left = `${left}px`;
    popup.style.top = `${top}px`;
    popup.style.display = 'block';
  }

  function hidePopup() {
    if (popup) {
      popup.style.display = 'none';
    }
  }

  async function lookupWord(word) {
    word = word.toLowerCase().trim();

    if (cache.has(word)) {
      return cache.get(word);
    }

    try {
      const response = await fetch(API_URL + encodeURIComponent(word));
      if (!response.ok) {
        return '<p class="readeasy-dictionary-error">Word not found</p>';
      }

      const data = await response.json();
      const entry = data[0];

      let html = '';
      if (entry.phonetic) {
        html += `<p class="readeasy-dictionary-phonetic">${entry.phonetic}</p>`;
      }

      entry.meanings?.slice(0, 3).forEach(meaning => {
        html += `<p class="readeasy-dictionary-pos">${meaning.partOfSpeech}</p>`;
        meaning.definitions?.slice(0, 2).forEach(def => {
          html += `<p class="readeasy-dictionary-def">${def.definition}</p>`;
          if (def.example) {
            html += `<p class="readeasy-dictionary-example">"${def.example}"</p>`;
          }
        });
      });

      cache.set(word, html);
      return html;
    } catch (e) {
      return '<p class="readeasy-dictionary-error">Error fetching definition</p>';
    }
  }

  async function handleDblClick(e) {
    const selection = window.getSelection();
    const word = selection.toString().trim();

    if (!word || word.includes(' ') || word.length > 30) {
      hidePopup();
      return;
    }

    const definition = await lookupWord(word);
    showPopup(e.clientX, e.clientY, word, definition);
  }

  function handleClickOutside(e) {
    if (popup && !popup.contains(e.target)) {
      hidePopup();
    }
  }

  function on() {
    if (active) return;

    document.addEventListener('dblclick', handleDblClick);
    document.addEventListener('click', handleClickOutside);
    active = true;
  }

  function off() {
    if (!active) return;

    document.removeEventListener('dblclick', handleDblClick);
    document.removeEventListener('click', handleClickOutside);
    hidePopup();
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

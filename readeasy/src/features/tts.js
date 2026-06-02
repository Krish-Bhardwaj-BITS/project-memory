/* Text-to-speech with sentence-by-sentence highlighting.
   Walks visible text in the page, splits into sentences, speaks each one,
   highlighting the corresponding text node range. */

window.READEASY = window.READEASY || {};

(() => {
  const TTS = {
    queue: [],          // [{ text, node, startOffset, endOffset }]
    index: 0,
    rate: 1.0,
    voiceName: null,
    activeUtter: null,
    activeRange: null,
    activeMark: null,
    paused: false,
    speaking: false,
  };

  function getReadableRoot() {
    return document.querySelector('article, main, [role="main"]') || document.body;
  }

  function isVisible(node) {
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function collectTextNodes(root) {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const t = node.textContent;
        if (!t || !t.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') return NodeFilter.FILTER_REJECT;
        if (!isVisible(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) out.push(n);
    return out;
  }

  function splitIntoSentences(textNodes) {
    // Build a queue of sentence chunks. Each chunk maps to a single text node range.
    const queue = [];
    const sentenceRe = /[^.!?…]+[.!?…]+["')\]]?|\S[^.!?…]*$/g;
    for (const node of textNodes) {
      const text = node.textContent;
      let match;
      sentenceRe.lastIndex = 0;
      while ((match = sentenceRe.exec(text)) !== null) {
        const s = match[0].trim();
        if (s.length < 2) continue;
        queue.push({
          text: s,
          node,
          startOffset: match.index,
          endOffset: match.index + match[0].length,
        });
      }
    }
    return queue;
  }

  function highlightSentence(item) {
    clearHighlight();
    if (!item || !item.node || !item.node.parentElement) return;
    try {
      const range = document.createRange();
      range.setStart(item.node, item.startOffset);
      range.setEnd(item.node, item.endOffset);
      const mark = document.createElement('mark');
      mark.className = 'readeasy-tts-active';
      range.surroundContents(mark);
      TTS.activeMark = mark;
      mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {
      // Range can fail if sentence spans elements; fall back to scrolling parent
      try { item.node.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
    }
  }

  function clearHighlight() {
    if (TTS.activeMark && TTS.activeMark.parentNode) {
      const parent = TTS.activeMark.parentNode;
      while (TTS.activeMark.firstChild) parent.insertBefore(TTS.activeMark.firstChild, TTS.activeMark);
      parent.removeChild(TTS.activeMark);
      parent.normalize();
    }
    TTS.activeMark = null;
  }

  function pickVoice() {
    const voices = speechSynthesis.getVoices();
    if (TTS.voiceName) {
      const v = voices.find(v => v.name === TTS.voiceName);
      if (v) return v;
    }
    return voices.find(v => v.default) || voices[0];
  }

  function speakNext() {
    if (TTS.index >= TTS.queue.length) {
      stop();
      return;
    }
    const item = TTS.queue[TTS.index];
    highlightSentence(item);
    const utter = new SpeechSynthesisUtterance(item.text);
    utter.rate = TTS.rate;
    const v = pickVoice();
    if (v) utter.voice = v;
    utter.onend = () => {
      TTS.index += 1;
      if (TTS.speaking && !TTS.paused) speakNext();
    };
    utter.onerror = () => {
      TTS.index += 1;
      if (TTS.speaking && !TTS.paused) speakNext();
    };
    TTS.activeUtter = utter;
    speechSynthesis.speak(utter);
  }

  function readPage() {
    stop();
    const root = getReadableRoot();
    const nodes = collectTextNodes(root);
    TTS.queue = splitIntoSentences(nodes);
    TTS.index = 0;
    if (!TTS.queue.length) {
      toast('Nothing to read on this page.');
      return;
    }
    TTS.speaking = true;
    TTS.paused = false;
    speakNext();
  }

  function readSelection() {
    const sel = window.getSelection();
    if (!sel || !sel.toString().trim()) {
      toast('Select some text first.');
      return;
    }
    stop();
    const text = sel.toString();
    // Single utterance for selections — keeps it simple
    TTS.queue = [{ text, node: null, startOffset: 0, endOffset: 0 }];
    TTS.index = 0;
    TTS.speaking = true;
    TTS.paused = false;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = TTS.rate;
    const v = pickVoice();
    if (v) utter.voice = v;
    utter.onend = () => stop();
    utter.onerror = () => stop();
    TTS.activeUtter = utter;
    speechSynthesis.speak(utter);
  }

  function pause() {
    if (TTS.speaking && !TTS.paused) {
      speechSynthesis.pause();
      TTS.paused = true;
    }
  }

  function resume() {
    if (TTS.speaking && TTS.paused) {
      speechSynthesis.resume();
      TTS.paused = false;
    }
  }

  function stop() {
    speechSynthesis.cancel();
    clearHighlight();
    TTS.speaking = false;
    TTS.paused = false;
    TTS.queue = [];
    TTS.index = 0;
    TTS.activeUtter = null;
  }

  function setRate(rate) {
    TTS.rate = Math.max(0.5, Math.min(3.0, parseFloat(rate) || 1.0));
    if (TTS.speaking) {
      const restartFrom = TTS.index;
      const queue = TTS.queue;
      stop();
      TTS.queue = queue;
      TTS.index = restartFrom;
      TTS.speaking = true;
      speakNext();
    }
  }

  function setVoice(name) {
    TTS.voiceName = name || null;
  }

  function getVoices() {
    return speechSynthesis.getVoices().map(v => ({
      name: v.name, lang: v.lang, default: v.default
    }));
  }

  function toast(msg) {
    if (window.READEASY.toast) window.READEASY.toast(msg);
  }

  // Toggle pause/resume/play
  function toggleReadAloud() {
    if (TTS.speaking) {
      if (TTS.paused) resume(); else pause();
    } else {
      const sel = window.getSelection();
      if (sel && sel.toString().trim()) readSelection();
      else readPage();
    }
  }

  window.READEASY.tts = {
    readPage, readSelection, pause, resume, stop,
    setRate, setVoice, getVoices, toggleReadAloud,
    status: () => ({
      speaking: TTS.speaking, paused: TTS.paused,
      total: TTS.queue.length, index: TTS.index,
      rate: TTS.rate, voiceName: TTS.voiceName,
    }),
  };
})();

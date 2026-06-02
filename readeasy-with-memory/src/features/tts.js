// TTS - Text-to-Speech with sentence highlighting
window.READEASY = window.READEASY || {};

window.READEASY.tts = (() => {
  let isReading = false;
  let currentUtterance = null;
  let sentences = [];
  let currentIndex = 0;
  let rate = 1.0;
  let voiceName = null;
  let highlightEl = null;

  function getSentences(root = document.body) {
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE'].includes(tag)) {
            return NodeFilter.FILTER_REJECT;
          }
          if (node.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      textNodes.push(node);
    }

    const fullText = textNodes.map(n => n.textContent).join(' ');
    const sentenceRegex = /[^.!?]*[.!?]+/g;
    const matches = fullText.match(sentenceRegex) || [fullText];

    return matches.map(s => s.trim()).filter(s => s.length > 0);
  }

  function highlightSentence(text) {
    removeHighlight();

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.includes(text.substring(0, 30))) {
        try {
          const range = document.createRange();
          range.selectNodeContents(node);

          highlightEl = document.createElement('mark');
          highlightEl.className = 'readeasy-tts-highlight';
          range.surroundContents(highlightEl);

          highlightEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (e) {
          // Range spans multiple elements - fallback to parent scroll
          node.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        break;
      }
    }
  }

  function removeHighlight() {
    if (highlightEl && highlightEl.parentNode) {
      const text = highlightEl.textContent;
      highlightEl.parentNode.replaceChild(document.createTextNode(text), highlightEl);
      highlightEl = null;
    }
    document.querySelectorAll('.readeasy-tts-highlight').forEach(el => {
      const text = el.textContent;
      el.parentNode.replaceChild(document.createTextNode(text), el);
    });
  }

  function speakNext() {
    if (currentIndex >= sentences.length) {
      stop();
      return;
    }

    const text = sentences[currentIndex];
    highlightSentence(text);

    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.rate = rate;

    if (voiceName) {
      const voices = speechSynthesis.getVoices();
      const voice = voices.find(v => v.name === voiceName);
      if (voice) currentUtterance.voice = voice;
    }

    currentUtterance.onend = () => {
      currentIndex++;
      if (isReading) speakNext();
    };

    currentUtterance.onerror = (e) => {
      if (e.error !== 'canceled') {
        currentIndex++;
        if (isReading) speakNext();
      }
    };

    speechSynthesis.speak(currentUtterance);
  }

  function start(root) {
    if (isReading) stop();

    sentences = getSentences(root);
    currentIndex = 0;
    isReading = true;
    speakNext();
  }

  function stop() {
    isReading = false;
    speechSynthesis.cancel();
    removeHighlight();
    currentIndex = 0;
  }

  function pause() {
    speechSynthesis.pause();
  }

  function resume() {
    speechSynthesis.resume();
  }

  function setRate(r) {
    rate = r;
  }

  function setVoice(name) {
    voiceName = name;
  }

  function getVoices() {
    return speechSynthesis.getVoices().map(v => ({
      name: v.name,
      lang: v.lang,
      default: v.default
    }));
  }

  function isOn() {
    return isReading;
  }

  return { start, stop, pause, resume, setRate, setVoice, getVoices, isOn };
})();

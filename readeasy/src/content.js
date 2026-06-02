/* Content script — dispatches messages from popup/background to feature modules,
   shows a transient toast helper, and applies stored settings on page load. */

(() => {
  const MSG = window.READEASY.MSG;
  const R = window.READEASY;

  // ---------- Toast helper ----------
  let toastTimer = null;
  R.toast = function toast(msg) {
    document.querySelectorAll('.readeasy-toast').forEach(el => el.remove());
    const el = document.createElement('div');
    el.className = 'readeasy-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 2200);
  };

  // ---------- Settings ----------
  const DEFAULT_SETTINGS = {
    dyslexia: { enabled: false, font: 'opendyslexic', letterSpacing: 0.05, wordSpacing: 0.16, lineHeight: 1.7, bgTint: '#fdf6e3', fgColor: '#1a1a1a' },
    contrast: { contrast: 1.0, brightness: 1.0, saturate: 1.0, invert: false, grayscale: false, cbMode: 'none' },
    ruler:    { enabled: false, height: 56 },
    dictionary: { enabled: false },
    keyboard: { enabled: false },
    tts:      { rate: 1.0, voiceName: null },
  };

  function loadAndApply() {
    chrome.storage.sync.get(['readeasySettings'], ({ readeasySettings }) => {
      const s = { ...DEFAULT_SETTINGS, ...(readeasySettings || {}) };
      if (s.dyslexia?.enabled && R.dyslexia) R.dyslexia.apply(s.dyslexia);
      if (R.contrast) R.contrast.apply(s.contrast);
      if (s.ruler?.enabled && R.ruler) R.ruler.on(s.ruler);
      if (s.dictionary?.enabled && R.dictionary) R.dictionary.on();
      if (s.keyboard?.enabled && R.keyboard) R.keyboard.on();
      if (R.tts) {
        if (s.tts?.rate) R.tts.setRate(s.tts.rate);
        if (s.tts?.voiceName) R.tts.setVoice(s.tts.voiceName);
      }
    });
  }

  // Apply settings on load (and re-apply after small delay for SPA hydration)
  loadAndApply();
  setTimeout(loadAndApply, 500);

  // ---------- Message router ----------
  chrome.runtime.onMessage.addListener((req, _sender, sendResponse) => {
    try {
      switch (req.cmd) {
        case MSG.PING:
          sendResponse({ ok: true });
          break;

        // TTS
        case MSG.TTS_READ_PAGE:        R.tts.readPage(); sendResponse({ ok: true }); break;
        case MSG.TTS_READ_SELECTION:   R.tts.readSelection(); sendResponse({ ok: true }); break;
        case MSG.TTS_PAUSE:            R.tts.pause(); sendResponse({ ok: true }); break;
        case MSG.TTS_RESUME:           R.tts.resume(); sendResponse({ ok: true }); break;
        case MSG.TTS_STOP:             R.tts.stop(); sendResponse({ ok: true }); break;
        case MSG.TTS_SET_RATE:         R.tts.setRate(req.rate); sendResponse({ ok: true }); break;
        case MSG.TTS_SET_VOICE:        R.tts.setVoice(req.voiceName); sendResponse({ ok: true }); break;
        case MSG.TTS_GET_VOICES:       sendResponse({ voices: R.tts.getVoices() }); break;
        case MSG.TTS_STATUS:           sendResponse(R.tts.status()); break;

        // Ruler
        case MSG.RULER_ON:             R.ruler.on(req.opts || {}); sendResponse({ ok: true }); break;
        case MSG.RULER_OFF:            R.ruler.off(); sendResponse({ ok: true }); break;

        // Dyslexia
        case MSG.DYSLEXIA_SET:         R.dyslexia.apply(req.opts || {}); sendResponse({ ok: true }); break;

        // Simplifier
        case MSG.SIMPLIFY_SELECTION:   R.simplifier.simplifySelection(); sendResponse({ ok: true }); break;
        case MSG.SIMPLIFY_PAGE:        R.simplifier.simplifyPage(); sendResponse({ ok: true }); break;
        case MSG.SIMPLIFY_REVERT:      R.simplifier.revert(); sendResponse({ ok: true }); break;

        // Reader
        case MSG.READER_TOGGLE:        R.reader.toggle(); sendResponse({ ok: true, on: R.reader.isOn() }); break;
        case MSG.READER_OFF:           R.reader.off(); sendResponse({ ok: true }); break;

        // Contrast
        case MSG.CONTRAST_SET:         R.contrast.apply(req.opts || {}); sendResponse({ ok: true }); break;

        // Dictionary
        case MSG.DICT_TOGGLE:          R.dictionary.toggle(); sendResponse({ ok: true, on: R.dictionary.isOn() }); break;

        // Keyboard
        case MSG.KEYBOARD_TOGGLE:      R.keyboard.toggle(); sendResponse({ ok: true, on: R.keyboard.isOn() }); break;

        // Bionic
        case MSG.BIONIC_TOGGLE:        R.bionic.toggle(); sendResponse({ ok: true, on: R.bionic.isOn() }); break;

        // Settings
        case MSG.SETTINGS_APPLY:       loadAndApply(); sendResponse({ ok: true }); break;

        default:
          sendResponse({ ok: false, error: 'unknown command' });
      }
    } catch (err) {
      console.warn('ReadEasy error:', err);
      sendResponse({ ok: false, error: err.message });
    }
    return true; // keep channel open
  });

  // Surface a one-time toast so user knows extension is active
  // (only when explicitly triggered — not on every page load)
})();

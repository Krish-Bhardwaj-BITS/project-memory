// Content Script - Message router and settings management
const R = window.READEASY;

const DEFAULT_SETTINGS = {
  dyslexia: { enabled: false, font: 'OpenDyslexic', letterSpacing: 0.12, wordSpacing: 0.16, lineHeight: 1.8, bgTint: '#faf8f0', fgColor: '#333333' },
  contrast: { contrast: 100, brightness: 100, saturate: 100, invert: false, grayscale: false, cbMode: 'none' },
  ruler: { enabled: false, height: 100 },
  dictionary: { enabled: false },
  keyboard: { enabled: false },
  simplifier: { enabled: false },
  bionic: { enabled: false },
  tts: { rate: 1.0, voiceName: null }
};

// Toast notification helper
R.toast = (message, duration = 3000) => {
  const existing = document.querySelector('.readeasy-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'readeasy-toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('readeasy-toast-visible'), 10);
  setTimeout(() => {
    toast.classList.remove('readeasy-toast-visible');
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

// Apply stored settings on page load
function applyStoredSettings() {
  chrome.storage.sync.get('readeasySettings', (result) => {
    const settings = { ...DEFAULT_SETTINGS, ...result.readeasySettings };

    // Apply each feature's settings
    if (settings.dyslexia?.enabled) R.dyslexia.apply(settings.dyslexia);
    if (settings.contrast) R.contrast.apply(settings.contrast);
    if (settings.ruler?.enabled) R.ruler.on();
    if (settings.dictionary?.enabled) R.dictionary.on();
    if (settings.keyboard?.enabled) R.keyboard.on();
    if (settings.simplifier?.enabled) R.simplifier.on();
    if (settings.bionic?.enabled) R.bionic.on();
    if (settings.tts) {
      R.tts.setRate(settings.tts.rate || 1.0);
      if (settings.tts.voiceName) R.tts.setVoice(settings.tts.voiceName);
    }
  });
}

// Message handler
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  const { cmd, opts } = req;

  switch (cmd) {
    // TTS
    case MSG.TTS_START:
      R.tts.start();
      sendResponse({ ok: true });
      break;
    case MSG.TTS_STOP:
      R.tts.stop();
      sendResponse({ ok: true });
      break;
    case MSG.TTS_PAUSE:
      R.tts.pause();
      sendResponse({ ok: true });
      break;
    case MSG.TTS_RESUME:
      R.tts.resume();
      sendResponse({ ok: true });
      break;
    case MSG.TTS_GET_VOICES:
      sendResponse({ voices: R.tts.getVoices() });
      break;
    case MSG.TTS_SET_RATE:
      R.tts.setRate(opts.rate);
      sendResponse({ ok: true });
      break;
    case MSG.TTS_SET_VOICE:
      R.tts.setVoice(opts.voiceName);
      sendResponse({ ok: true });
      break;

    // Dyslexia
    case MSG.DYSLEXIA_APPLY:
      R.dyslexia.apply(opts);
      sendResponse({ ok: true });
      break;
    case MSG.DYSLEXIA_RESET:
      R.dyslexia.reset();
      sendResponse({ ok: true });
      break;

    // Contrast
    case MSG.CONTRAST_APPLY:
      R.contrast.apply(opts);
      sendResponse({ ok: true });
      break;
    case MSG.CONTRAST_RESET:
      R.contrast.reset();
      sendResponse({ ok: true });
      break;

    // Ruler
    case MSG.RULER_ON:
      R.ruler.on();
      sendResponse({ ok: true });
      break;
    case MSG.RULER_OFF:
      R.ruler.off();
      sendResponse({ ok: true });
      break;
    case MSG.RULER_TOGGLE:
      sendResponse({ active: R.ruler.toggle() });
      break;
    case MSG.RULER_SET_HEIGHT:
      R.ruler.setHeight(opts.height);
      sendResponse({ ok: true });
      break;

    // Reader
    case MSG.READER_ON:
      R.reader.on();
      sendResponse({ ok: true });
      break;
    case MSG.READER_OFF:
      R.reader.off();
      sendResponse({ ok: true });
      break;
    case MSG.READER_TOGGLE:
      sendResponse({ active: R.reader.toggle() });
      break;

    // Simplifier
    case MSG.SIMPLIFIER_ON:
      R.simplifier.on();
      sendResponse({ ok: true });
      break;
    case MSG.SIMPLIFIER_OFF:
      R.simplifier.off();
      sendResponse({ ok: true });
      break;

    // Dictionary
    case MSG.DICTIONARY_ON:
      R.dictionary.on();
      sendResponse({ ok: true });
      break;
    case MSG.DICTIONARY_OFF:
      R.dictionary.off();
      sendResponse({ ok: true });
      break;

    // Keyboard
    case MSG.KEYBOARD_ON:
      R.keyboard.on();
      sendResponse({ ok: true });
      break;
    case MSG.KEYBOARD_OFF:
      R.keyboard.off();
      sendResponse({ ok: true });
      break;

    // Bionic
    case MSG.BIONIC_ON:
      R.bionic.on();
      sendResponse({ ok: true });
      break;
    case MSG.BIONIC_OFF:
      R.bionic.off();
      sendResponse({ ok: true });
      break;

    // State
    case MSG.GET_STATE:
      sendResponse({
        tts: R.tts.isOn(),
        dyslexia: R.dyslexia.isOn(),
        contrast: R.contrast.isOn(),
        ruler: R.ruler.isOn(),
        reader: R.reader.isOn(),
        simplifier: R.simplifier.isOn(),
        dictionary: R.dictionary.isOn(),
        keyboard: R.keyboard.isOn(),
        bionic: R.bionic.isOn()
      });
      break;

    case MSG.APPLY_SETTINGS:
      applyStoredSettings();
      sendResponse({ ok: true });
      break;

    default:
      sendResponse({ error: 'Unknown command' });
  }

  return true; // Keep message channel open for async responses
});

// Apply settings on load
applyStoredSettings();

// Re-apply after SPA navigation (React/Vue hydration)
setTimeout(applyStoredSettings, 500);

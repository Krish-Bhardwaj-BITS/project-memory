// Popup UI Controller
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

let settings = { ...DEFAULT_SETTINGS };

// Ensure content script is loaded
async function ensureContent() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return null;

  try {
    await chrome.tabs.sendMessage(tab.id, { cmd: MSG.GET_STATE });
    return tab.id;
  } catch (e) {
    // Inject content script
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: [
        'src/lib/messages.js',
        'src/features/tts.js',
        'src/features/dyslexia.js',
        'src/features/contrast.js',
        'src/features/ruler.js',
        'src/features/reader.js',
        'src/features/simplifier.js',
        'src/features/dictionary.js',
        'src/features/keyboard.js',
        'src/features/bionic.js',
        'src/content.js'
      ]
    });
    await chrome.scripting.insertCSS({
      target: { tabId: tab.id },
      files: ['src/styles/overlay.css']
    });
    return tab.id;
  }
}

// Send message to content script
async function sendMsg(cmd, opts = {}) {
  const tabId = await ensureContent();
  if (!tabId) return null;
  return chrome.tabs.sendMessage(tabId, { cmd, opts });
}

// Save settings to storage
function saveSettings() {
  chrome.storage.sync.set({ readeasySettings: settings });
}

// Load settings from storage
async function loadSettings() {
  const result = await chrome.storage.sync.get('readeasySettings');
  settings = { ...DEFAULT_SETTINGS, ...result.readeasySettings };
  updateUI();
}

// Update UI to reflect current settings
function updateUI() {
  // Dyslexia
  document.getElementById('dyslexia-enabled').checked = settings.dyslexia.enabled;
  document.getElementById('dyslexia-font').value = settings.dyslexia.font;
  document.getElementById('letter-spacing').value = settings.dyslexia.letterSpacing;
  document.getElementById('letter-spacing-value').textContent = settings.dyslexia.letterSpacing + 'em';
  document.getElementById('line-height').value = settings.dyslexia.lineHeight;
  document.getElementById('line-height-value').textContent = settings.dyslexia.lineHeight;
  document.getElementById('dyslexia-settings').classList.toggle('collapsed', !settings.dyslexia.enabled);

  // Contrast
  document.getElementById('contrast').value = settings.contrast.contrast;
  document.getElementById('contrast-value').textContent = settings.contrast.contrast + '%';
  document.getElementById('brightness').value = settings.contrast.brightness;
  document.getElementById('brightness-value').textContent = settings.contrast.brightness + '%';
  document.getElementById('saturate').value = settings.contrast.saturate;
  document.getElementById('saturate-value').textContent = settings.contrast.saturate + '%';
  document.getElementById('invert').checked = settings.contrast.invert;
  document.getElementById('grayscale').checked = settings.contrast.grayscale;
  document.getElementById('cb-mode').value = settings.contrast.cbMode;

  // Ruler
  document.getElementById('ruler-enabled').checked = settings.ruler.enabled;
  document.getElementById('ruler-height').value = settings.ruler.height;
  document.getElementById('ruler-height-value').textContent = settings.ruler.height + 'px';
  document.getElementById('ruler-settings').classList.toggle('collapsed', !settings.ruler.enabled);

  // Features
  document.getElementById('dictionary-enabled').checked = settings.dictionary.enabled;
  document.getElementById('keyboard-enabled').checked = settings.keyboard.enabled;
  document.getElementById('simplifier-enabled').checked = settings.simplifier.enabled;
  document.getElementById('bionic-enabled').checked = settings.bionic.enabled;

  // TTS
  document.getElementById('tts-rate').value = settings.tts.rate;
  document.getElementById('tts-rate-value').textContent = settings.tts.rate + 'x';
}

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`panel-${tab.dataset.tab}`).classList.add('active');
  });
});

// TTS Controls
document.getElementById('tts-start').addEventListener('click', () => sendMsg(MSG.TTS_START));
document.getElementById('tts-stop').addEventListener('click', () => sendMsg(MSG.TTS_STOP));
document.getElementById('tts-rate').addEventListener('input', (e) => {
  settings.tts.rate = parseFloat(e.target.value);
  document.getElementById('tts-rate-value').textContent = settings.tts.rate + 'x';
  sendMsg(MSG.TTS_SET_RATE, { rate: settings.tts.rate });
  saveSettings();
});

// Dyslexia Controls
document.getElementById('dyslexia-enabled').addEventListener('change', (e) => {
  settings.dyslexia.enabled = e.target.checked;
  document.getElementById('dyslexia-settings').classList.toggle('collapsed', !e.target.checked);
  if (e.target.checked) {
    sendMsg(MSG.DYSLEXIA_APPLY, settings.dyslexia);
  } else {
    sendMsg(MSG.DYSLEXIA_RESET);
  }
  saveSettings();
});

document.getElementById('dyslexia-font').addEventListener('change', (e) => {
  settings.dyslexia.font = e.target.value;
  sendMsg(MSG.DYSLEXIA_APPLY, settings.dyslexia);
  saveSettings();
});

document.getElementById('letter-spacing').addEventListener('input', (e) => {
  settings.dyslexia.letterSpacing = parseFloat(e.target.value);
  document.getElementById('letter-spacing-value').textContent = settings.dyslexia.letterSpacing + 'em';
  sendMsg(MSG.DYSLEXIA_APPLY, settings.dyslexia);
  saveSettings();
});

document.getElementById('line-height').addEventListener('input', (e) => {
  settings.dyslexia.lineHeight = parseFloat(e.target.value);
  document.getElementById('line-height-value').textContent = settings.dyslexia.lineHeight;
  sendMsg(MSG.DYSLEXIA_APPLY, settings.dyslexia);
  saveSettings();
});

// Contrast Controls
['contrast', 'brightness', 'saturate'].forEach(prop => {
  document.getElementById(prop).addEventListener('input', (e) => {
    settings.contrast[prop] = parseInt(e.target.value);
    document.getElementById(`${prop}-value`).textContent = settings.contrast[prop] + '%';
    sendMsg(MSG.CONTRAST_APPLY, settings.contrast);
    saveSettings();
  });
});

document.getElementById('invert').addEventListener('change', (e) => {
  settings.contrast.invert = e.target.checked;
  sendMsg(MSG.CONTRAST_APPLY, settings.contrast);
  saveSettings();
});

document.getElementById('grayscale').addEventListener('change', (e) => {
  settings.contrast.grayscale = e.target.checked;
  sendMsg(MSG.CONTRAST_APPLY, settings.contrast);
  saveSettings();
});

document.getElementById('cb-mode').addEventListener('change', (e) => {
  settings.contrast.cbMode = e.target.value;
  sendMsg(MSG.CONTRAST_APPLY, settings.contrast);
  saveSettings();
});

document.getElementById('reset-visual').addEventListener('click', () => {
  settings.contrast = { ...DEFAULT_SETTINGS.contrast };
  settings.ruler = { ...DEFAULT_SETTINGS.ruler };
  sendMsg(MSG.CONTRAST_RESET);
  sendMsg(MSG.RULER_OFF);
  updateUI();
  saveSettings();
});

// Ruler Controls
document.getElementById('ruler-enabled').addEventListener('change', (e) => {
  settings.ruler.enabled = e.target.checked;
  document.getElementById('ruler-settings').classList.toggle('collapsed', !e.target.checked);
  sendMsg(e.target.checked ? MSG.RULER_ON : MSG.RULER_OFF);
  saveSettings();
});

document.getElementById('ruler-height').addEventListener('input', (e) => {
  settings.ruler.height = parseInt(e.target.value);
  document.getElementById('ruler-height-value').textContent = settings.ruler.height + 'px';
  sendMsg(MSG.RULER_SET_HEIGHT, { height: settings.ruler.height });
  saveSettings();
});

// Reader Mode
document.getElementById('reader-toggle').addEventListener('click', () => {
  sendMsg(MSG.READER_TOGGLE);
});

// Dictionary
document.getElementById('dictionary-enabled').addEventListener('change', (e) => {
  settings.dictionary.enabled = e.target.checked;
  sendMsg(e.target.checked ? MSG.DICTIONARY_ON : MSG.DICTIONARY_OFF);
  saveSettings();
});

// Keyboard
document.getElementById('keyboard-enabled').addEventListener('change', (e) => {
  settings.keyboard.enabled = e.target.checked;
  sendMsg(e.target.checked ? MSG.KEYBOARD_ON : MSG.KEYBOARD_OFF);
  saveSettings();
});

// Simplifier
document.getElementById('simplifier-enabled').addEventListener('change', (e) => {
  settings.simplifier.enabled = e.target.checked;
  sendMsg(e.target.checked ? MSG.SIMPLIFIER_ON : MSG.SIMPLIFIER_OFF);
  saveSettings();
});

// Bionic
document.getElementById('bionic-enabled').addEventListener('change', (e) => {
  settings.bionic.enabled = e.target.checked;
  sendMsg(e.target.checked ? MSG.BIONIC_ON : MSG.BIONIC_OFF);
  saveSettings();
});

// Initialize
loadSettings();

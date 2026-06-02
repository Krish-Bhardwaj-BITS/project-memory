/* Popup logic — wires UI controls to the content script via chrome.tabs.sendMessage,
   persists every setting to chrome.storage.sync, and reloads them on next launch. */

const MSG = {
  TTS_READ_PAGE: 'tts:readPage', TTS_READ_SELECTION: 'tts:readSelection',
  TTS_PAUSE: 'tts:pause', TTS_RESUME: 'tts:resume', TTS_STOP: 'tts:stop',
  TTS_SET_RATE: 'tts:setRate', TTS_SET_VOICE: 'tts:setVoice',
  TTS_GET_VOICES: 'tts:getVoices',
  RULER_ON: 'ruler:on', RULER_OFF: 'ruler:off',
  DYSLEXIA_SET: 'dyslexia:set',
  SIMPLIFY_SELECTION: 'simplify:selection', SIMPLIFY_PAGE: 'simplify:page', SIMPLIFY_REVERT: 'simplify:revert',
  READER_TOGGLE: 'reader:toggle',
  CONTRAST_SET: 'contrast:set',
  DICT_TOGGLE: 'dict:toggle',
  KEYBOARD_TOGGLE: 'keyboard:toggle',
  BIONIC_TOGGLE: 'bionic:toggle',
  PING: 'ping',
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

// ---------- Tab switching ----------
$$('.tab').forEach(t => {
  t.addEventListener('click', () => {
    $$('.tab').forEach(x => x.classList.remove('active'));
    $$('.panel').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    $(`.panel[data-panel="${t.dataset.tab}"]`).classList.add('active');
  });
});

// ---------- Tab interaction with content script ----------
async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function ensureContent(tabId) {
  try {
    const r = await chrome.tabs.sendMessage(tabId, { cmd: MSG.PING });
    if (r?.ok) return true;
  } catch (_) { /* fallthrough */ }
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [
        'src/lib/messages.js',
        'src/features/tts.js',
        'src/features/ruler.js',
        'src/features/dyslexia.js',
        'src/features/simplifier.js',
        'src/features/reader.js',
        'src/features/contrast.js',
        'src/features/dictionary.js',
        'src/features/keyboard.js',
        'src/features/bionic.js',
        'src/content.js',
      ],
    });
    await chrome.scripting.insertCSS({ target: { tabId }, files: ['src/styles/overlay.css'] });
    return true;
  } catch (e) {
    return false;
  }
}

async function send(payload) {
  const tab = await activeTab();
  if (!tab?.id) return null;
  if (!(await ensureContent(tab.id))) return null;
  try {
    return await chrome.tabs.sendMessage(tab.id, payload);
  } catch (e) {
    return null;
  }
}

// ---------- Settings persistence ----------
const SETTINGS_KEY = 'readeasySettings';
let settings = {};

async function loadSettings() {
  const data = await chrome.storage.sync.get([SETTINGS_KEY]);
  settings = data[SETTINGS_KEY] || {};
  applySettingsToUI();
}

function saveSettings() {
  chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
}

function setSetting(path, value) {
  const parts = path.split('.');
  let cur = settings;
  for (let i = 0; i < parts.length - 1; i++) {
    cur[parts[i]] = cur[parts[i]] || {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
  saveSettings();
}

function getSetting(path, fallback) {
  const parts = path.split('.');
  let cur = settings;
  for (const p of parts) {
    if (cur == null) return fallback;
    cur = cur[p];
  }
  return cur === undefined ? fallback : cur;
}

function applySettingsToUI() {
  // TTS
  $('#rate').value = getSetting('tts.rate', 1.0);
  updateLabel('rate-label', $('#rate').value, 'x');

  // Dyslexia
  $('#dys-enable').checked = !!getSetting('dyslexia.enabled', false);
  $('#dys-font').value = getSetting('dyslexia.font', 'opendyslexic');
  $('#dys-letter').value = getSetting('dyslexia.letterSpacing', 0.05);
  updateLabel('dys-letter-label', $('#dys-letter').value, 'em');
  $('#dys-line').value = getSetting('dyslexia.lineHeight', 1.7);
  updateLabel('dys-line-label', $('#dys-line').value, '');
  $('#dys-bg').value = getSetting('dyslexia.bgTint', '#fdf6e3');

  // Contrast
  $('#ct').value = getSetting('contrast.contrast', 1.0);
  updateLabel('ct-label', $('#ct').value, '%', 100);
  $('#br').value = getSetting('contrast.brightness', 1.0);
  updateLabel('br-label', $('#br').value, '%', 100);
  $('#sa').value = getSetting('contrast.saturate', 1.0);
  updateLabel('sa-label', $('#sa').value, '%', 100);
  $('#invert').checked = !!getSetting('contrast.invert', false);
  $('#grayscale').checked = !!getSetting('contrast.grayscale', false);
  $('#cb').value = getSetting('contrast.cbMode', 'none');

  // Ruler
  $('#ruler-enable').checked = !!getSetting('ruler.enabled', false);

  // Dictionary
  $('#dict-enable').checked = !!getSetting('dictionary.enabled', false);

  // Keyboard
  $('#kbd-enable').checked = !!getSetting('keyboard.enabled', false);
}

function updateLabel(id, value, unit, mult = 1) {
  const el = document.getElementById(id);
  if (!el) return;
  const v = parseFloat(value);
  if (unit === '%') el.textContent = Math.round(v * mult) + '%';
  else if (unit === 'x') el.textContent = v.toFixed(1) + '×';
  else if (unit === 'em') el.textContent = v.toFixed(2) + 'em';
  else el.textContent = v.toFixed(1);
}

// ---------- Wire up UI ----------

// TTS
$('#tts-page').addEventListener('click', () => send({ cmd: MSG.TTS_READ_PAGE }));
$('#tts-selection').addEventListener('click', () => send({ cmd: MSG.TTS_READ_SELECTION }));
$('#tts-pause').addEventListener('click', () => send({ cmd: MSG.TTS_PAUSE }));
$('#tts-resume').addEventListener('click', () => send({ cmd: MSG.TTS_RESUME }));
$('#tts-stop').addEventListener('click', () => send({ cmd: MSG.TTS_STOP }));

$('#rate').addEventListener('input', (e) => {
  const r = parseFloat(e.target.value);
  updateLabel('rate-label', r, 'x');
  setSetting('tts.rate', r);
  send({ cmd: MSG.TTS_SET_RATE, rate: r });
});

async function loadVoices() {
  const res = await send({ cmd: MSG.TTS_GET_VOICES });
  const voices = res?.voices || [];
  const sel = $('#voice');
  sel.innerHTML = '<option value="">Default</option>';
  voices.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.name;
    opt.textContent = `${v.name} (${v.lang})`;
    if (v.name === getSetting('tts.voiceName', null)) opt.selected = true;
    sel.appendChild(opt);
  });
}
$('#voice').addEventListener('change', (e) => {
  setSetting('tts.voiceName', e.target.value || null);
  send({ cmd: MSG.TTS_SET_VOICE, voiceName: e.target.value || null });
});

// Dyslexia
function pushDyslexia() {
  const opts = {
    enabled: $('#dys-enable').checked,
    font: $('#dys-font').value,
    letterSpacing: parseFloat($('#dys-letter').value),
    lineHeight: parseFloat($('#dys-line').value),
    bgTint: $('#dys-bg').value,
  };
  Object.entries(opts).forEach(([k, v]) => setSetting(`dyslexia.${k}`, v));
  send({ cmd: MSG.DYSLEXIA_SET, opts });
}
['dys-enable', 'dys-font', 'dys-letter', 'dys-line', 'dys-bg'].forEach(id => {
  $('#' + id).addEventListener('input', () => {
    if (id === 'dys-letter') updateLabel('dys-letter-label', $('#dys-letter').value, 'em');
    if (id === 'dys-line') updateLabel('dys-line-label', $('#dys-line').value, '');
    pushDyslexia();
  });
});

// Contrast
function pushContrast() {
  const opts = {
    contrast: parseFloat($('#ct').value),
    brightness: parseFloat($('#br').value),
    saturate: parseFloat($('#sa').value),
    invert: $('#invert').checked,
    grayscale: $('#grayscale').checked,
    cbMode: $('#cb').value,
  };
  Object.entries(opts).forEach(([k, v]) => setSetting(`contrast.${k}`, v));
  send({ cmd: MSG.CONTRAST_SET, opts });
}
['ct', 'br', 'sa', 'invert', 'grayscale', 'cb'].forEach(id => {
  $('#' + id).addEventListener('input', () => {
    if (id === 'ct') updateLabel('ct-label', $('#ct').value, '%', 100);
    if (id === 'br') updateLabel('br-label', $('#br').value, '%', 100);
    if (id === 'sa') updateLabel('sa-label', $('#sa').value, '%', 100);
    pushContrast();
  });
});

$('#ct-reset').addEventListener('click', () => {
  $('#ct').value = 1.0; $('#br').value = 1.0; $('#sa').value = 1.0;
  $('#invert').checked = false; $('#grayscale').checked = false; $('#cb').value = 'none';
  ['ct-label', 'br-label', 'sa-label'].forEach(l => updateLabel(l, 1.0, '%', 100));
  pushContrast();
});

// Ruler
$('#ruler-enable').addEventListener('change', (e) => {
  setSetting('ruler.enabled', e.target.checked);
  send({ cmd: e.target.checked ? MSG.RULER_ON : MSG.RULER_OFF });
});

// Reader
$('#reader-toggle').addEventListener('click', () => send({ cmd: MSG.READER_TOGGLE }));

// Simplifier
$('#simp-page').addEventListener('click', () => send({ cmd: MSG.SIMPLIFY_PAGE }));
$('#simp-sel').addEventListener('click', () => send({ cmd: MSG.SIMPLIFY_SELECTION }));
$('#simp-revert').addEventListener('click', () => send({ cmd: MSG.SIMPLIFY_REVERT }));

// Dictionary
$('#dict-enable').addEventListener('change', async (e) => {
  setSetting('dictionary.enabled', e.target.checked);
  const res = await send({ cmd: MSG.DICT_TOGGLE });
  if (res && typeof res.on === 'boolean' && res.on !== e.target.checked) e.target.checked = res.on;
});

// Keyboard
$('#kbd-enable').addEventListener('change', async (e) => {
  setSetting('keyboard.enabled', e.target.checked);
  const res = await send({ cmd: MSG.KEYBOARD_TOGGLE });
  if (res && typeof res.on === 'boolean' && res.on !== e.target.checked) e.target.checked = res.on;
});

// Bionic
$('#bionic-toggle').addEventListener('click', () => send({ cmd: MSG.BIONIC_TOGGLE }));

// ---------- Init ----------
(async () => {
  await loadSettings();
  await loadVoices();
})();

/* Service worker — handles keyboard shortcuts and forwards them to the
   active tab's content script. */

const MSG = {
  TTS_READ_PAGE: 'tts:readPage',
  RULER_ON: 'ruler:on',
  RULER_OFF: 'ruler:off',
  READER_TOGGLE: 'reader:toggle',
  PING: 'ping',
};

async function sendToActive(payload) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, payload);
  } catch (err) {
    // content script not loaded (e.g. chrome:// pages) — silently ignore
  }
}

const rulerState = new Map();

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-read-aloud') {
    sendToActive({ cmd: MSG.TTS_READ_PAGE });
  } else if (command === 'toggle-ruler') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const isOn = rulerState.get(tab.id) || false;
    sendToActive({ cmd: isOn ? MSG.RULER_OFF : MSG.RULER_ON });
    rulerState.set(tab.id, !isOn);
  } else if (command === 'toggle-reader-mode') {
    sendToActive({ cmd: MSG.READER_TOGGLE });
  }
});

chrome.tabs.onRemoved.addListener((tabId) => rulerState.delete(tabId));

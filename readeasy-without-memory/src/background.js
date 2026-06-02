// Background Service Worker - Keyboard shortcuts and tab management
importScripts('lib/messages.js');

// Handle keyboard commands
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    switch (command) {
      case 'toggle-tts':
        chrome.tabs.sendMessage(tab.id, { cmd: MSG.TTS_START });
        break;
      case 'toggle-ruler':
        chrome.tabs.sendMessage(tab.id, { cmd: MSG.RULER_TOGGLE });
        break;
      case 'toggle-reader':
        chrome.tabs.sendMessage(tab.id, { cmd: MSG.READER_TOGGLE });
        break;
    }
  } catch (e) {
    // Content script not loaded - inject it first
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

    // Retry the command
    chrome.tabs.sendMessage(tab.id, { cmd: command === 'toggle-tts' ? MSG.TTS_START : command === 'toggle-ruler' ? MSG.RULER_TOGGLE : MSG.READER_TOGGLE });
  }
});

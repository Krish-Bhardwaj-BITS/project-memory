/* Shared message constants — keeps content script and popup in sync */
window.READEASY = window.READEASY || {};
window.READEASY.MSG = {
  // Text to Speech
  TTS_READ_PAGE: 'tts:readPage',
  TTS_READ_SELECTION: 'tts:readSelection',
  TTS_PAUSE: 'tts:pause',
  TTS_RESUME: 'tts:resume',
  TTS_STOP: 'tts:stop',
  TTS_SET_RATE: 'tts:setRate',
  TTS_SET_VOICE: 'tts:setVoice',
  TTS_GET_VOICES: 'tts:getVoices',
  TTS_STATUS: 'tts:status',

  // Reading ruler
  RULER_ON: 'ruler:on',
  RULER_OFF: 'ruler:off',

  // Dyslexia mode
  DYSLEXIA_SET: 'dyslexia:set',

  // Simplifier
  SIMPLIFY_SELECTION: 'simplify:selection',
  SIMPLIFY_PAGE: 'simplify:page',
  SIMPLIFY_REVERT: 'simplify:revert',

  // Reader mode
  READER_TOGGLE: 'reader:toggle',
  READER_OFF: 'reader:off',

  // Contrast / color filters
  CONTRAST_SET: 'contrast:set',

  // Dictionary
  DICT_TOGGLE: 'dict:toggle',

  // Keyboard nav
  KEYBOARD_TOGGLE: 'keyboard:toggle',

  // Bionic reading
  BIONIC_TOGGLE: 'bionic:toggle',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_APPLY: 'settings:apply',
  PING: 'ping',
};

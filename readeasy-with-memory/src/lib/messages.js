// Message constants for communication between popup, background, and content scripts
const MSG = {
  // TTS
  TTS_START: 'tts:start',
  TTS_STOP: 'tts:stop',
  TTS_PAUSE: 'tts:pause',
  TTS_RESUME: 'tts:resume',
  TTS_GET_VOICES: 'tts:getVoices',
  TTS_SET_RATE: 'tts:setRate',
  TTS_SET_VOICE: 'tts:setVoice',

  // Dyslexia
  DYSLEXIA_APPLY: 'dyslexia:apply',
  DYSLEXIA_RESET: 'dyslexia:reset',

  // Contrast
  CONTRAST_APPLY: 'contrast:apply',
  CONTRAST_RESET: 'contrast:reset',

  // Ruler
  RULER_ON: 'ruler:on',
  RULER_OFF: 'ruler:off',
  RULER_TOGGLE: 'ruler:toggle',
  RULER_SET_HEIGHT: 'ruler:setHeight',

  // Reader
  READER_ON: 'reader:on',
  READER_OFF: 'reader:off',
  READER_TOGGLE: 'reader:toggle',

  // Simplifier
  SIMPLIFIER_ON: 'simplifier:on',
  SIMPLIFIER_OFF: 'simplifier:off',

  // Dictionary
  DICTIONARY_ON: 'dictionary:on',
  DICTIONARY_OFF: 'dictionary:off',

  // Keyboard
  KEYBOARD_ON: 'keyboard:on',
  KEYBOARD_OFF: 'keyboard:off',

  // Bionic
  BIONIC_ON: 'bionic:on',
  BIONIC_OFF: 'bionic:off',

  // Settings
  GET_STATE: 'state:get',
  APPLY_SETTINGS: 'settings:apply'
};

// Make available in both content and background contexts
if (typeof window !== 'undefined') {
  window.MSG = MSG;
}

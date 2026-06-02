// Text Simplifier - Replace complex words with simpler alternatives
window.READEASY = window.READEASY || {};

window.READEASY.simplifier = (() => {
  let active = false;

  // Dictionary of complex → simple word mappings
  const dictionary = {
    'approximately': 'about',
    'sufficient': 'enough',
    'insufficient': 'not enough',
    'utilize': 'use',
    'utilization': 'use',
    'facilitate': 'help',
    'implement': 'do',
    'implementation': 'doing',
    'commence': 'start',
    'terminate': 'end',
    'terminate': 'stop',
    'acquire': 'get',
    'additional': 'more',
    'adjacent': 'next to',
    'anticipate': 'expect',
    'apparent': 'clear',
    'appropriate': 'right',
    'approximately': 'about',
    'assistance': 'help',
    'attempt': 'try',
    'beneficial': 'helpful',
    'capability': 'ability',
    'component': 'part',
    'comprehensive': 'complete',
    'consequently': 'so',
    'considerable': 'much',
    'constitute': 'make up',
    'demonstrate': 'show',
    'determine': 'find out',
    'diminish': 'reduce',
    'discontinue': 'stop',
    'eliminate': 'remove',
    'endeavor': 'try',
    'equivalent': 'equal',
    'establish': 'set up',
    'evaluate': 'check',
    'excessive': 'too much',
    'exclusively': 'only',
    'expedite': 'speed up',
    'facilitate': 'help',
    'fundamental': 'basic',
    'generate': 'make',
    'identical': 'same',
    'immediately': 'now',
    'indicate': 'show',
    'individual': 'person',
    'initial': 'first',
    'initiate': 'start',
    'inquire': 'ask',
    'magnitude': 'size',
    'maintain': 'keep',
    'majority': 'most',
    'mandatory': 'required',
    'manufacture': 'make',
    'methodology': 'method',
    'modify': 'change',
    'monitor': 'watch',
    'numerous': 'many',
    'objective': 'goal',
    'obtain': 'get',
    'operate': 'run',
    'optimal': 'best',
    'optimum': 'best',
    'option': 'choice',
    'participate': 'take part',
    'perceive': 'see',
    'permit': 'let',
    'personnel': 'people',
    'portion': 'part',
    'possess': 'have',
    'previously': 'before',
    'primary': 'main',
    'principal': 'main',
    'prioritize': 'rank',
    'probability': 'chance',
    'proceed': 'go on',
    'proficient': 'skilled',
    'prohibit': 'ban',
    'provide': 'give',
    'purchase': 'buy',
    'regarding': 'about',
    'relocate': 'move',
    'remainder': 'rest',
    'remuneration': 'pay',
    'request': 'ask',
    'require': 'need',
    'requirement': 'need',
    'residence': 'home',
    'retain': 'keep',
    'retrieve': 'get back',
    'revise': 'change',
    'selection': 'choice',
    'significant': 'important',
    'similar': 'like',
    'simultaneously': 'at the same time',
    'solely': 'only',
    'solicit': 'ask for',
    'straightforward': 'simple',
    'strategy': 'plan',
    'subsequent': 'later',
    'subsequently': 'later',
    'substantial': 'large',
    'sufficient': 'enough',
    'supplement': 'add to',
    'terminate': 'end',
    'transmit': 'send',
    'transparent': 'clear',
    'ultimate': 'final',
    'unavailable': 'not available',
    'undertake': 'do',
    'uniform': 'same',
    'validate': 'confirm',
    'verification': 'proof',
    'verify': 'check',
    'whereas': 'while',
    'whereby': 'by which'
  };

  function processTextNode(node) {
    const text = node.textContent;
    let newText = text;
    let changed = false;

    for (const [complex, simple] of Object.entries(dictionary)) {
      const regex = new RegExp(`\\b${complex}\\b`, 'gi');
      if (regex.test(newText)) {
        newText = newText.replace(regex, (match) => {
          changed = true;
          // Preserve case
          if (match[0] === match[0].toUpperCase()) {
            return simple.charAt(0).toUpperCase() + simple.slice(1);
          }
          return simple;
        });
      }
    }

    if (changed) {
      const span = document.createElement('span');
      span.className = 'readeasy-simplified';
      span.setAttribute('data-original', text);
      span.textContent = newText;
      node.parentNode.replaceChild(span, node);
    }
  }

  function on() {
    if (active) return;

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT'].includes(tag)) {
            return NodeFilter.FILTER_REJECT;
          }
          if (parent.closest('.readeasy-simplified')) return NodeFilter.FILTER_REJECT;
          if (node.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      nodes.push(node);
    }

    nodes.forEach(processTextNode);
    active = true;
  }

  function off() {
    if (!active) return;

    document.querySelectorAll('.readeasy-simplified').forEach(el => {
      const original = el.getAttribute('data-original');
      el.parentNode.replaceChild(document.createTextNode(original), el);
    });
    active = false;
  }

  function toggle() {
    if (active) {
      off();
    } else {
      on();
    }
    return active;
  }

  function isOn() {
    return active;
  }

  return { on, off, toggle, isOn };
})();

/* Local text simplifier — no API calls.
   Strategies:
   1) Replace common "hard" words with simpler equivalents from a dictionary
   2) Expand common abbreviations (e.g. -> for example, etc. -> and so on)
   3) Split overly long sentences at conjunctions
   4) Remove parenthetical asides
   The result is a "good-enough" plain-language version that helps non-native
   speakers and readers with cognitive disabilities. */

window.READEASY = window.READEASY || {};

(() => {
  // Curated dictionary — hard word -> simpler word.
  // ~250 entries covering common formal/academic vocabulary.
  const SIMPLE = {
    "abundant": "lots of", "accomplish": "do", "accurate": "correct", "acquire": "get",
    "additional": "more", "adequate": "enough", "adjacent": "next to", "advantageous": "helpful",
    "adverse": "bad", "advise": "tell", "aforementioned": "earlier", "aggregate": "total",
    "alleviate": "ease", "allocate": "give", "alteration": "change", "ameliorate": "improve",
    "anticipate": "expect", "apparent": "clear", "applicable": "fitting", "approximately": "about",
    "ascertain": "find out", "assistance": "help", "attempt": "try", "attribute": "feature",
    "authentic": "real", "beneficial": "helpful", "cease": "stop", "circumvent": "avoid",
    "commence": "start", "compensate": "pay back", "comprise": "include", "concerning": "about",
    "conclude": "end", "consequently": "so", "consolidate": "combine", "constitute": "make up",
    "construct": "build", "contemplate": "think about", "contribute": "give", "convene": "meet",
    "demonstrate": "show", "designate": "name", "determine": "decide", "deviate": "differ",
    "diminish": "reduce", "disclose": "show", "discontinue": "stop", "disseminate": "spread",
    "distinguish": "tell apart", "elaborate": "explain", "eliminate": "remove", "elucidate": "explain",
    "emphasize": "stress", "encounter": "meet", "endeavor": "try", "enumerate": "list",
    "equivalent": "equal", "establish": "set up", "evident": "clear", "exemplify": "show",
    "expedite": "speed up", "facilitate": "help", "feasible": "possible", "finalize": "finish",
    "formulate": "make", "fundamental": "basic", "furthermore": "also", "generate": "make",
    "henceforth": "from now on", "hereinafter": "later", "however": "but", "identical": "same",
    "illustrate": "show", "imminent": "near", "implement": "do", "incidence": "rate",
    "incorporate": "include", "indicate": "show", "individual": "person", "initial": "first",
    "initiate": "start", "innovative": "new", "inquire": "ask", "instigate": "start",
    "intend": "plan", "investigate": "look into", "irrespective": "no matter", "jeopardize": "risk",
    "justify": "explain", "leverage": "use", "magnitude": "size", "maintain": "keep",
    "manifest": "show", "methodology": "method", "modify": "change", "necessitate": "need",
    "negligible": "tiny", "nevertheless": "still", "notify": "tell", "numerous": "many",
    "obligation": "duty", "observe": "see", "obtain": "get", "ongoing": "continuing",
    "operate": "run", "optimum": "best", "optional": "not required", "originate": "begin",
    "paramount": "most important", "participate": "take part", "perceive": "see", "permit": "let",
    "perpetuate": "keep going", "pertaining": "about", "portion": "part", "possess": "own",
    "preceding": "before", "prerequisite": "need", "previously": "before", "prioritize": "rank",
    "procure": "get", "prohibit": "ban", "proliferate": "grow", "promptly": "quickly",
    "proximity": "nearness", "purchase": "buy", "regarding": "about", "reimburse": "pay back",
    "reiterate": "repeat", "remainder": "rest", "remunerate": "pay", "render": "make",
    "represent": "stand for", "request": "ask for", "require": "need", "reside": "live",
    "respective": "own", "restitution": "payback", "retain": "keep", "scrutinize": "examine",
    "select": "pick", "signify": "mean", "subsequent": "next", "substantial": "large",
    "substantiate": "prove", "sufficient": "enough", "supplement": "add to", "synthesize": "combine",
    "terminate": "end", "transmit": "send", "transparent": "clear", "ultimate": "final",
    "undertake": "start", "utilize": "use", "vacate": "leave", "validate": "confirm",
    "verify": "check", "vicinity": "area", "viewpoint": "view", "vital": "important",
    "voluntary": "by choice", "warrant": "deserve", "whereupon": "then", "whilst": "while",
    "wholly": "fully", "yield": "give", "abandon": "leave", "abrupt": "sudden",
    "accelerate": "speed up", "accumulate": "build up", "adequately": "enough", "adjacent": "next",
    "advantageously": "helpfully", "albeit": "although", "alternative": "other", "amplify": "increase",
    "approximate": "rough", "ascertain": "check", "assemble": "gather", "augment": "increase",
    "behold": "see", "bestow": "give", "burgeoning": "growing", "capacity": "limit",
    "characterize": "describe", "coalesce": "merge", "cohesive": "unified", "collaborate": "work together",
    "commensurate": "matching", "componentize": "split up", "comprehensive": "complete", "consequence": "result",
    "considerable": "large", "conspicuous": "obvious", "contradict": "disagree", "convey": "tell",
    "credible": "believable", "cumulative": "growing", "curtail": "reduce", "decisive": "clear",
    "deficient": "lacking", "delineate": "describe", "denote": "show", "deteriorate": "worsen",
    "devoid": "without", "discrepancy": "difference", "dispatch": "send", "duplicate": "copy",
    "earnest": "sincere", "ebbing": "fading", "edifice": "building", "egregious": "very bad",
    "elapse": "pass", "embellish": "decorate", "embrace": "accept", "emergent": "new",
    "encompass": "include", "engender": "cause", "enhance": "improve", "ensure": "make sure",
    "entirely": "fully", "epitome": "best example", "erudite": "learned", "espouse": "support",
    "evaluate": "judge", "exacerbate": "worsen", "exhibit": "show", "expedient": "useful",
    "explicit": "clear", "extensive": "large", "extraneous": "extra", "facilitate": "help",
    "fluctuate": "vary", "forsake": "abandon", "fortify": "strengthen", "fragment": "piece",
    "garner": "gather", "gauge": "measure", "harness": "use", "hinder": "slow",
    "hypothesize": "guess", "illegible": "unreadable", "illuminate": "light up", "imperceptible": "tiny",
    "impart": "give", "impede": "block", "imperative": "vital", "impose": "force",
    "indispensable": "needed", "induce": "cause", "infringe": "break", "inhibit": "block",
    "innumerable": "countless", "insufficient": "not enough", "intermittent": "stop-start",
    "interpret": "explain", "intervene": "step in", "intrinsic": "natural", "judicious": "wise",
    "lateral": "sideways", "lenient": "easy", "literal": "exact", "lucrative": "profitable",
    "manuscript": "written work", "matriculate": "enroll", "meager": "small", "mediate": "settle",
    "mitigate": "reduce", "monitor": "watch", "mundane": "ordinary", "necessitates": "needs",
    "nominal": "small", "nullify": "cancel", "obstruct": "block", "occasion": "time",
    "omit": "leave out", "ostensibly": "supposedly", "outstanding": "great", "overarching": "main",
    "paradigm": "model", "parameter": "limit", "partake": "take part", "pertinent": "relevant",
    "phenomenon": "event", "plausible": "believable", "postpone": "delay", "predominant": "main",
    "preliminary": "early", "presume": "assume", "procurement": "buying", "profound": "deep",
    "proliferation": "growth", "prosperity": "wealth", "qualitative": "describing", "quantitative": "counting",
    "rectify": "fix", "redundant": "extra", "reinforce": "strengthen", "relinquish": "give up",
    "rescind": "cancel", "reservation": "booking", "respectively": "in order", "rigorous": "strict",
    "salutary": "good", "sanction": "approve", "saturate": "soak", "scarcely": "barely",
    "schism": "split", "secondary": "less important", "sequential": "in order", "simulate": "fake",
    "spectacular": "amazing", "sporadic": "irregular", "stipulate": "require", "strenuous": "hard",
    "subsequent": "later", "subsequently": "later", "sufficient": "enough", "summarize": "sum up",
    "superfluous": "extra", "supplant": "replace", "tangible": "real", "tedious": "boring",
    "tentative": "unsure", "terminate": "end", "transient": "brief", "ubiquitous": "everywhere",
    "unanimous": "agreed", "uniform": "same", "unprecedented": "never before", "validate": "confirm",
    "verbose": "wordy", "viable": "workable", "voluminous": "huge", "wherein": "where"
  };

  const ABBREV = {
    "i.e.": "that is", "e.g.": "for example", "etc.": "and so on", "viz.": "namely",
    "vs.": "versus", "vs": "versus", "approx.": "about", "approx": "about",
    "info": "information", "max.": "maximum", "min.": "minimum",
  };

  const ORIG_ATTR = 'data-readeasy-original';

  function simplifyText(input) {
    if (!input || !input.trim()) return input;
    let out = input;

    // Expand abbreviations
    for (const [from, to] of Object.entries(ABBREV)) {
      const re = new RegExp(`\\b${from.replace('.', '\\.')}`, 'gi');
      out = out.replace(re, to);
    }

    // Remove parenthetical asides longer than 3 words
    out = out.replace(/\s*\(([^)]{15,})\)/g, '');

    // Replace hard words (case-insensitive, preserving capitalization of first char)
    out = out.replace(/\b([A-Za-z]+)\b/g, (m, word) => {
      const lower = word.toLowerCase();
      const repl = SIMPLE[lower];
      if (!repl) return word;
      // preserve initial capitalization
      if (word[0] === word[0].toUpperCase()) {
        return repl[0].toUpperCase() + repl.slice(1);
      }
      return repl;
    });

    // Split long sentences at " and ", " but ", " however " when the sentence is >25 words
    out = out.replace(/[^.!?]+[.!?]+/g, (sentence) => {
      const words = sentence.trim().split(/\s+/);
      if (words.length <= 25) return sentence;
      return sentence
        .replace(/, however,?\s+/gi, '. However, ')
        .replace(/\s+and\s+(?=[A-Z])/g, '. And ')
        .replace(/;\s+/g, '. ');
    });

    return out;
  }

  function simplifySelection() {
    const sel = window.getSelection();
    if (!sel || !sel.toString().trim()) {
      if (window.READEASY.toast) window.READEASY.toast('Select some text first.');
      return 0;
    }
    const range = sel.getRangeAt(0);
    const original = sel.toString();
    const simplified = simplifyText(original);
    if (simplified === original) {
      if (window.READEASY.toast) window.READEASY.toast('Already simple — no changes.');
      return 0;
    }
    const span = document.createElement('span');
    span.className = 'readeasy-simplified';
    span.setAttribute(ORIG_ATTR, original);
    span.title = `Original: ${original}`;
    span.textContent = simplified;
    range.deleteContents();
    range.insertNode(span);
    sel.removeAllRanges();
    return 1;
  }

  function simplifyPage() {
    const root = document.querySelector('article, main, [role="main"]') || document.body;
    const paras = root.querySelectorAll('p');
    let count = 0;
    paras.forEach(p => {
      if (p.querySelector('.readeasy-simplified')) return;
      const text = p.textContent;
      if (text.split(/\s+/).length < 12) return;
      const simplified = simplifyText(text);
      if (simplified === text) return;
      p.setAttribute(ORIG_ATTR, text);
      p.classList.add('readeasy-simplified');
      p.title = `Click to see original`;
      p.textContent = simplified;
      count++;
    });
    if (window.READEASY.toast) {
      window.READEASY.toast(count ? `Simplified ${count} paragraph${count === 1 ? '' : 's'}.` : 'No paragraphs needed simplifying.');
    }
    return count;
  }

  function revert() {
    document.querySelectorAll(`.readeasy-simplified[${ORIG_ATTR}]`).forEach(el => {
      el.textContent = el.getAttribute(ORIG_ATTR);
      el.classList.remove('readeasy-simplified');
      el.removeAttribute(ORIG_ATTR);
      el.removeAttribute('title');
    });
  }

  window.READEASY.simplifier = { simplifyText, simplifySelection, simplifyPage, revert };
})();

// Sample mode for Docs Chat: answers in place of the Claude API when no API key is set.
// respond(body) gets the exact request the app would send to messages.create() and returns
// { text } with a cited answer. Citations use the excerpt numbers in the request ([1], [2] ...),
// which is what the page turns into clickable source buttons. See lib/claude.js (useDemo).
//
// - Questions about the built-in Tenant Handbook get hand-written answers. Every fact is tied to a
//   phrase from the handbook, and is only kept (and cited) when that phrase is in one of the
//   excerpts the search returned, so citations always point at the right page.
// - Any other question (or an uploaded document) gets a keyword-matched answer built from the
//   excerpt sentences that share the most words with the question, each cited with its excerpt.
const { tokenize } = require('./lib/search');
const { TOPICS } = require('./sample-mode/handbook-answers');

const SAMPLE_DOC = 'Tenant Handbook (sample).md';

/**
 * An excerpt as the request lists it: "[n] (document, page p)" and its text.
 * @typedef {{ n: number, doc: string, page: number, text: string }} Excerpt
 * @typedef {import('./sample-mode/handbook-answers').Topic} Topic
 * @typedef {import('./sample-mode/handbook-answers').AnswerLine} AnswerLine
 */

// ---------- Reading the request ----------
/** The text of the newest message. @param {ClaudeRequest} body */
function lastUserText(body) {
  const msgs = Array.isArray(body?.messages) ? body.messages : [];
  const last = msgs[msgs.length - 1];
  if (!last) return '';
  if (typeof last.content === 'string') return last.content;
  return (last.content || []).flatMap((b) => (b && b.type === 'text' ? [b.text] : [])).join('\n');
}

/** The question asked before this one (for follow-ups), or "". @param {ClaudeRequest} body */
function prevUserQuestion(body) {
  const msgs = Array.isArray(body?.messages) ? body.messages.slice(0, -1) : [];
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    const { role, content } = msgs[i];
    if (role === 'user' && typeof content === 'string') return content;
  }
  return '';
}

/**
 * The question and the excerpts in the request server.js sends.
 * @param {ClaudeRequest} body
 */
function parseRequest(body) {
  const text = lastUserText(body);
  const qi = text.lastIndexOf('\n\nQUESTION:');
  const question = (qi >= 0 ? text.slice(qi + '\n\nQUESTION:'.length) : text).trim();
  const ctx = (qi >= 0 ? text.slice(0, qi) : '').replace(/^DOCUMENT EXCERPTS:\s*/, '');
  /** @type {Excerpt[]} */
  const excerpts = [];
  if (!/^NO RELEVANT EXCERPTS FOUND/.test(ctx.trim())) {
    const heads = [...ctx.matchAll(/^\[(\d+)\] \((.*), (?:page|section) (\d+)(?:, lines? [\d–]+)?\)$/gm)];
    heads.forEach((m, i) => {
      // matchAll always gives each match its index.
      const start = /** @type {number} */ (m.index) + m[0].length;
      const end = i + 1 < heads.length ? /** @type {number} */ (heads[i + 1].index) : ctx.length;
      excerpts.push({ n: Number(m[1]), doc: m[2], page: Number(m[3]), text: ctx.slice(start, end).trim() });
    });
  }
  return { question, excerpts };
}

/** @param {unknown} s */
const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

/** The handbook topics the question is about, best first. @param {string} q */
function rankTopics(q) {
  const lq = norm(q);
  return TOPICS.map((t, i) => ({ t, i, score: t.match.filter((re) => re.test(lq)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i);
}

// Put the citations before the closing full stop: "... the 5th [1]."
/** @param {string} text @param {number[]} ns  excerpt numbers */
const withCites = (text, ns) => {
  const c = ns.map((n) => `[${n}]`).join(' ');
  return /[.]$/.test(text) ? `${text.slice(0, -1)} ${c}.` : `${text} ${c}`;
};

/**
 * The excerpts (by number) that hold one of the line's phrases.
 * @param {AnswerLine} line
 * @param {Excerpt[]} excerpts
 */
function citeLine(line, excerpts) {
  /** @type {number[]} */
  const ns = [];
  for (const needle of line.needles) {
    const nd = norm(needle);
    const ex = excerpts.find((e) => norm(e.text).includes(nd));
    if (ex && !ns.includes(ex.n)) ns.push(ex.n);
  }
  return ns;
}

/**
 * The hand-written answer for a topic, keeping only lines the excerpts back up, or null.
 * @param {Topic} topic
 * @param {string} q
 * @param {Excerpt[]} excerpts
 * @param {number} score  how many of the topic's patterns the question matched
 */
function topicAnswer(topic, q, excerpts, score) {
  const sampleEx = excerpts.filter((e) => e.doc === SAMPLE_DOC);
  if (!sampleEx.length) return null;
  let lines = [...topic.lines];
  const special = topic.lead && topic.lead(norm(q));
  // A question-specific lead replaces the default one, and drops details it already covers.
  if (special) lines = [special, ...lines.slice(1).filter((l) => !l.needles.some((n) => special.needles.includes(n)))];
  /** @type {string[]} */
  const kept = [];
  for (const line of lines) {
    const ns = citeLine(line, sampleEx);
    if (!ns.length) continue;
    let text = line.text;
    // If the lead sentence's page wasn't returned, promote the first detail to the lead.
    if (!kept.length && text.startsWith('- ')) text = `${text.slice(2).replace(/^./, (c) => c.toUpperCase())}.`;
    kept.push(withCites(text, ns));
  }
  if (!kept.length) return null;
  // A single weak keyword match ("company car") only counts when the topic's main answer was found.
  if (score < 2 && !citeLine(lines[0], sampleEx).length) return null;
  const [lead, ...rest] = kept;
  return rest.length ? `${lead}\n\n${rest.join('\n')}` : lead;
}

// ---------- Keyword-matched answers (uploaded documents, other questions) ----------
/** @param {string} text */
function cleanExcerptText(text) {
  // Markdown headings were merged into the next sentence when the page was chunked
  // ("## 4. Maintenance requests Submit routine ..."): drop the heading words.
  return String(text)
    .replace(/#{1,6}\s+(?:\d+\.\s+)?(?:\S+\s+)+?(?=[A-Z"“(-])/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** @param {Excerpt} ex */
function sentencesOf(ex) {
  return cleanExcerptText(ex.text)
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])|\s+-\s+|\s+•\s+/)
    .map((s) => s.trim().replace(/^[-•*]\s*/, ''))
    .filter((s) => s.length > 12)
    .map((s, i) => ({ n: ex.n, i, text: s.length > 320 ? `${s.slice(0, 317).replace(/\s+\S*$/, '')}…` : s }));
}

/** @param {string} s */
const boldNumbers = (s) =>
  s.replace(
    /(?:JMD|USD|US\$|J\$|TTD|BBD|\$|£|€)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:%|percent|business days|days?|hours?|weeks?|months?|years?|kg|minutes?)(?![\w])/g,
    (m) => `**${m}**`,
  );
/** @param {string} s */
const endWithStop = (s) => (/[.!?…:]$/.test(s) ? s : `${s}.`);

/**
 * How many of the question's words the best-matching sentence shares.
 * @param {string} q
 * @param {Excerpt[]} excerpts
 */
function bestMatch(q, excerpts) {
  const qt = [...new Set(tokenize(q))];
  let best = 0;
  for (const ex of excerpts) {
    for (const sn of sentencesOf(ex)) {
      const st = new Set(tokenize(sn.text));
      best = Math.max(best, qt.filter((t) => st.has(t)).length);
    }
  }
  return best;
}

/**
 * An answer built from the excerpt sentences that share the most words with the question, or null.
 * @param {string} q
 * @param {Excerpt[]} excerpts
 */
function extractive(q, excerpts) {
  const qt = [...new Set(tokenize(q))];
  const wantsNumber =
    /how much|how many|cost|price|fee|charge|amount|allowance|rate|salary|\bpay\b|percent|\bjmd\b|\$/i.test(q);
  const wantsTime = /when|what time|how long|deadline|hours|days|date|by when|until/i.test(q);
  /** @type {{ n: number, i: number, text: string, matched: number, score: number }[]} */
  const scored = [];
  for (const ex of excerpts) {
    for (const s of sentencesOf(ex)) {
      const st = new Set(tokenize(s.text));
      const matched = qt.filter((t) => st.has(t)).length;
      if (!matched) continue;
      let score = matched;
      if (wantsNumber && /\d/.test(s.text)) score += 0.6;
      if (wantsTime && /\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|a\.m\.|p\.m\./i.test(s.text))
        score += 0.4;
      score -= ex.n * 0.01; // prefer the search's best excerpts on ties
      scored.push({ ...s, matched, score });
    }
  }
  const need = qt.length <= 2 ? qt.length : 2;
  const good = scored.filter((s) => s.matched >= need).sort((a, b) => b.score - a.score);
  if (!good.length) return null;
  const lead = good[0];
  const extra = good
    .slice(1)
    .filter((s) => s.text !== lead.text && s.score >= Math.max(need, lead.score - 1.5))
    .slice(0, 3)
    .sort((a, b) => a.n - b.n || a.i - b.i);
  const leadText = withCites(endWithStop(boldNumbers(lead.text)), [lead.n]);
  if (!extra.length) return leadText;
  return `${leadText}\n\nRelated details:\n${extra.map((s) => `- ${boldNumbers(s.text).replace(/[.]$/, '')} [${s.n}]`).join('\n')}`;
}

/**
 * "I couldn't find that", pointing to a contact when an excerpt names one.
 * @param {string} q
 * @param {Excerpt[]} excerpts
 */
function notFound(q, excerpts) {
  const subject = q.replace(/[?.!]+$/, '').trim();
  let text = `I couldn't find that in your documents, so I won't guess. None of the sections I searched answer "${subject.length > 80 ? `${subject.slice(0, 77)}…` : subject}".`;
  // Point to a contact if one of the excerpts names one, as the instructions ask.
  for (const ex of excerpts) {
    const s = sentencesOf(ex).find((x) => /@|\bemail\b|\bphone\b|\bwhatsapp\b|\bcontact\b/i.test(x.text));
    if (s) return `${text}\n\nThe document does list a contact you could ask: ${withCites(endWithStop(s.text), [s.n])}`;
  }
  text += '\n\nTry rephrasing with words the document is likely to use, or upload the document that covers it.';
  return text;
}

module.exports = {
  /** @param {ClaudeRequest} body */
  respond(body) {
    const { question, excerpts } = parseRequest(body);
    const q = question || '';
    if (!excerpts.length) return { text: notFound(q, []) };

    // Hand-written answer for the sample handbook, when the question is about one of its topics.
    // When an uploaded document matches the question better than the sample handbook, answer from it.
    const uploadedWins =
      bestMatch(
        q,
        excerpts.filter((e) => e.doc !== SAMPLE_DOC),
      ) >
      bestMatch(
        q,
        excerpts.filter((e) => e.doc === SAMPLE_DOC),
      );
    let topics = uploadedWins ? [] : rankTopics(q);
    // Short follow-ups ("what about pets?", "and for a cat?") borrow the topic of the previous question.
    if (
      !topics.length &&
      !uploadedWins &&
      /^(and|what about|how about|what if|also|so|ok(ay)?)\b/i.test(q) &&
      tokenize(q).length <= 3
    ) {
      topics = rankTopics(prevUserQuestion(body)).map((x) => ({ ...x, score: 1 }));
    }
    for (const { t, score } of topics) {
      const ans = topicAnswer(t, q, excerpts, score);
      if (ans) return { text: ans };
    }
    const ans = extractive(q, excerpts);
    return { text: ans || notFound(q, excerpts) };
  },
};

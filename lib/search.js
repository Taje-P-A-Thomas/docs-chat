// Document chunking + BM25 keyword retrieval. No vector database needed, so it deploys anywhere.
const STOP = new Set(
  'a an and are as at be but by can do does for from has have how i if in is it its me my no not of on or our so that the their them then there these they this to was we were what when where which who why will with you your'.split(
    ' ',
  ),
);

const tokenize = (text) =>
  String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => t.replace(/(ing|ed|es|s)$/, '')); // light stemming

/** Split pages of text into ~targetChars chunks on paragraph/sentence boundaries, keeping page numbers. */
function chunkPages(pages, { targetChars = 900, overlap = 150 } = {}) {
  const chunks = [];
  pages.forEach((pageText, i) => {
    const page = i + 1;
    const paras = pageText
      .replace(/\r/g, '')
      .split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z])/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    let buf = '';
    for (const p of paras) {
      if (buf && buf.length + p.length > targetChars) {
        chunks.push({ page, text: buf });
        buf = `${buf.slice(-overlap).replace(/^\S*\s/, '')} ${p}`;
      } else {
        buf = buf ? `${buf} ${p}` : p;
      }
    }
    if (buf.trim()) chunks.push({ page, text: buf.trim() });
  });
  return chunks;
}

class BM25Index {
  constructor(k1 = 1.4, b = 0.75) {
    this.k1 = k1;
    this.b = b;
    this.docs = [];
    this.df = new Map();
    this.avgLen = 0;
  }

  add(items) {
    for (const item of items) {
      const tokens = tokenize(item.text);
      const tf = new Map();
      tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
      this.docs.push({ ...item, tf, len: tokens.length });
    }
    this.avgLen = this.docs.reduce((s, d) => s + d.len, 0) / (this.docs.length || 1);
  }

  search(query, k = 6) {
    const q = [...new Set(tokenize(query))];
    const N = this.docs.length;
    const scored = this.docs.map((d) => {
      let score = 0;
      for (const t of q) {
        const f = d.tf.get(t);
        if (!f) continue;
        const idf = Math.log(1 + (N - this.df.get(t) + 0.5) / (this.df.get(t) + 0.5));
        score += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * d.len) / this.avgLen)));
      }
      return { doc: d, score };
    });
    return scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
}

module.exports = { chunkPages, BM25Index, tokenize };

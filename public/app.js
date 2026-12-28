// The page's own elements (all in index.html).
const thread = /** @type {HTMLElement} */ (document.getElementById('thread'));
const form = /** @type {HTMLFormElement} */ (document.getElementById('form'));
const qEl = /** @type {HTMLTextAreaElement} */ (document.getElementById('q'));
const askBtn = /** @type {HTMLButtonElement} */ (document.getElementById('askBtn'));
const docsEl = /** @type {HTMLElement} */ (document.getElementById('docs'));
const fileEl = /** @type {HTMLInputElement} */ (document.getElementById('file'));
const drop = /** @type {HTMLElement} */ (document.getElementById('drop'));
const uploadStatus = /** @type {HTMLElement} */ (document.getElementById('uploadStatus'));
/** The questions and answers so far, sent with each question for follow-ups. @type {{ role: 'user' | 'assistant', content: string }[]} */
const history = [];

/**
 * What the API sends back (server.js).
 * @typedef {{ id: string, name: string, pages: number, unit: 'page' | 'section', chunks: number, sample: boolean }} DocInfo
 * @typedef {{ answer: string, sources: Source[] }} Answer
 */
let busy = false;

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
/** @type {string} */
let sessionId;
try {
  sessionId = sessionStorage.getItem('docs-session') || newId();
  sessionStorage.setItem('docs-session', sessionId);
} catch {
  sessionId = newId();
}

/** "3 pages" / "1 section". @param {{ pages: number, unit: string }} d */
const countOf = (d) => `${d.pages} ${d.unit === 'section' ? 'section' : 'page'}${d.pages === 1 ? '' : 's'}`;
/** @param {unknown} s */
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      /** @type {Record<string, string>} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );

/** @param {DocInfo[]} docs */
function renderDocs(docs) {
  docsEl.innerHTML =
    docs
      .map(
        (d) => `
    <li><span>${d.sample ? '📘' : '📄'}</span><span class="name" title="${esc(d.name)}">${esc(d.name)}</span>
    <span class="muted small">${countOf(d)}</span><button data-id="${esc(d.id)}" title="Remove" aria-label="Remove ${esc(d.name)}">✕</button></li>`,
      )
      .join('') || '<li class="muted">No documents. Upload one to start.</li>';
}
async function loadDocs() {
  const res = await fetch(`/api/docs?sessionId=${encodeURIComponent(sessionId)}`);
  renderDocs((await res.json()).docs || []);
}
docsEl.addEventListener('click', async (e) => {
  const id = /** @type {HTMLElement} */ (e.target).dataset?.id;
  if (!id) return;
  const res = await fetch(`/api/docs/${encodeURIComponent(id)}?sessionId=${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
  renderDocs((await res.json()).docs || []);
});

/** @param {File | undefined} file */
async function uploadFile(file) {
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) {
    uploadStatus.textContent = '⚠️ File too large (max 4 MB).';
    return;
  }
  uploadStatus.textContent = `Reading ${file.name}...`;
  const fd = new FormData();
  fd.append('sessionId', sessionId);
  fd.append('file', file);
  try {
    const res = await fetch(`/api/upload?sessionId=${encodeURIComponent(sessionId)}`, { method: 'POST', body: fd });
    const data = await res
      .json()
      .catch(() => ({ error: res.status === 413 ? 'File too large (max 4 MB).' : 'Upload failed. Please try again.' }));
    if (!res.ok) throw new Error(data.error);
    uploadStatus.textContent = `✅ Added ${data.doc.name} (${countOf(data.doc)}, ${data.doc.chunks} passages indexed)`;
    loadDocs();
  } catch (e) {
    uploadStatus.textContent = `⚠️ ${/** @type {Error} */ (e).message}`;
  }
  fileEl.value = '';
}
fileEl.addEventListener('change', () => uploadFile(/** @type {FileList} */ (fileEl.files)[0]));
['dragenter', 'dragover'].forEach((t) =>
  drop.addEventListener(t, (e) => {
    e.preventDefault();
    drop.classList.add('over');
  }),
);
['dragleave', 'drop'].forEach((t) =>
  drop.addEventListener(t, (e) => {
    e.preventDefault();
    drop.classList.remove('over');
  }),
);
drop.addEventListener('drop', (e) => uploadFile(/** @type {DataTransfer} */ (e.dataTransfer).files[0]));

// Answers can use simple markdown: **bold**, "- " or "1. " lists, blank lines between paragraphs.
// Everything is escaped first and only fixed tags are added, so no HTML from an answer ever runs.
/** @param {string} s */
const mdInline = (s) =>
  s
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
/** @param {string | null | undefined} src */
const md = (src) => {
  let out = '';
  /** @type {'ul' | 'ol' | null} */
  let list = null;
  /** @type {string[]} */
  let para = [];
  const flush = () => {
    if (para.length) {
      out += `<p>${para.map(mdInline).join('<br>')}</p>`;
      para = [];
    }
  };
  const close = () => {
    if (list) {
      out += `</${list}>`;
      list = null;
    }
  };
  for (const raw of esc(src ?? '')
    .replace(/\r/g, '')
    .split('\n')) {
    const line = raw.trim();
    const m = line.match(/^(?:([-*•])|(\d{1,2})[.)])\s+(.+)$/);
    if (m) {
      flush();
      const tag = m[1] ? 'ul' : 'ol';
      if (list !== tag) {
        close();
        out += `<${tag}>`;
        list = tag;
      }
      out += `<li>${mdInline(m[3])}</li>`;
      continue;
    }
    close();
    if (!line) {
      flush();
      continue;
    }
    const h = line.match(/^#{1,6}\s+(.+)$/);
    para.push(h ? `**${h[1].replace(/\*\*/g, '')}**` : line);
  }
  flush();
  close();
  return out;
};
/** @param {string} text @param {string} id */
function formatAnswer(text, id) {
  // Citation markers [n] become buttons that jump to the excerpt they came from.
  return md(text).replace(
    /\[(\d+)\]/g,
    `<button class="cite" data-target="${id}-src-$1" aria-label="Show source $1">$1</button>`,
  );
}

/** @param {string} text */
function addQuestion(text) {
  const welcome = thread.querySelector('.welcome');
  if (welcome) {
    // Keep the sample questions available: move the chips into a row above the question box.
    const chips = document.getElementById('suggest');
    const bar = document.getElementById('suggestBar');
    if (chips && bar) {
      bar.appendChild(chips);
      bar.hidden = false;
    }
    welcome.remove();
  }
  const el = document.createElement('div');
  el.className = 'q';
  el.textContent = text;
  thread.appendChild(el);
}
function addThinking() {
  const el = document.createElement('div');
  el.className = 'thinking';
  el.innerHTML = '<span class="spinner dark"></span> Searching your documents...';
  thread.appendChild(el);
  thread.scrollTop = thread.scrollHeight;
  return el;
}
/** @param {Answer} data */
function addAnswer(data) {
  const id = `a${Date.now()}`;
  const el = document.createElement('div');
  el.className = 'a';
  const cited = data.sources.filter((s) => s.cited);
  const shown = cited.length ? cited : data.sources.slice(0, 3);
  el.innerHTML = `<div class="body">${formatAnswer(data.answer, id)}</div>
    ${
      shown.length
        ? `<details class="sources" ${cited.length ? 'open' : ''}><summary>Sources (${shown.length})</summary>
      ${shown.map((s) => `<div class="src" id="${id}-src-${s.n}"><div class="src-head">[${s.n}] ${esc(s.doc)} · ${esc(s.unit || 'page')} ${s.page}${s.lines ? (s.lines[0] === s.lines[1] ? ` · line ${s.lines[0]}` : ` · lines ${s.lines[0]}–${s.lines[1]}`) : ''}</div>${esc(s.text.length > 420 ? `${s.text.slice(0, 420)}...` : s.text)}</div>`).join('')}
    </details>`
        : ''
    }`;
  thread.appendChild(el);
  thread.scrollTop = thread.scrollHeight;
}
thread.addEventListener('click', (e) => {
  const target = /** @type {HTMLElement} */ (e.target).dataset?.target;
  if (!target) return;
  const src = document.getElementById(target);
  if (!src) return;
  /** @type {HTMLDetailsElement} */ (src.closest('details')).open = true;
  src.scrollIntoView({ behavior: 'smooth', block: 'center' });
  src.classList.add('flash');
  setTimeout(() => src.classList.remove('flash'), 1200);
});

/** @param {string} question */
async function ask(question) {
  question = question.trim();
  if (!question || busy) return;
  busy = true;
  askBtn.disabled = true;
  addQuestion(question);
  qEl.value = '';
  const thinking = addThinking();
  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId, question, history }),
    });
    /** @type {Answer & { error?: string }} */
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    thinking.remove();
    addAnswer(data);
    history.push({ role: 'user', content: question }, { role: 'assistant', content: data.answer });
  } catch (e) {
    thinking.innerHTML = `<div class="error-banner">⚠️ ${esc(/** @type {Error} */ (e).message)}</div>`;
  } finally {
    busy = false;
    askBtn.disabled = false;
    qEl.focus();
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  ask(qEl.value);
});
qEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    ask(qEl.value);
  }
});
qEl.addEventListener('input', () => {
  qEl.style.height = 'auto';
  qEl.style.height = `${qEl.scrollHeight}px`;
});
document.getElementById('suggest')?.addEventListener('click', (e) => {
  const clicked = /** @type {HTMLElement} */ (e.target);
  if (clicked.tagName === 'BUTTON') ask(/** @type {string} */ (clicked.textContent));
});
loadDocs();

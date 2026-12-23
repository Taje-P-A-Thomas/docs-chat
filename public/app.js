const thread = document.getElementById('thread');
const form = document.getElementById('form');
const qEl = document.getElementById('q');
const askBtn = document.getElementById('askBtn');
const docsEl = document.getElementById('docs');
const fileEl = document.getElementById('file');
const drop = document.getElementById('drop');
const uploadStatus = document.getElementById('uploadStatus');
const history = [];
let busy = false;

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
let sessionId;
try { sessionId = sessionStorage.getItem('docs-session') || newId(); sessionStorage.setItem('docs-session', sessionId); }
catch { sessionId = newId(); }

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderDocs(docs) {
  docsEl.innerHTML = docs.map((d) => `
    <li><span>${d.sample ? '📘' : '📄'}</span><span class="name" title="${esc(d.name)}">${esc(d.name)}</span>
    <span class="muted small">${d.pages}p</span><button data-id="${esc(d.id)}" title="Remove">✕</button></li>`).join('')
    || '<li class="muted">No documents. Upload one to start.</li>';
}
async function loadDocs() {
  const res = await fetch(`/api/docs?sessionId=${encodeURIComponent(sessionId)}`);
  renderDocs((await res.json()).docs || []);
}
docsEl.addEventListener('click', async (e) => {
  const id = e.target.dataset?.id;
  if (!id) return;
  const res = await fetch(`/api/docs/${encodeURIComponent(id)}?sessionId=${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
  renderDocs((await res.json()).docs || []);
});

async function uploadFile(file) {
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) { uploadStatus.textContent = '⚠️ File too large (max 4 MB).'; return; }
  uploadStatus.textContent = `Reading ${file.name}...`;
  const fd = new FormData();
  fd.append('sessionId', sessionId);
  fd.append('file', file);
  try {
    const res = await fetch(`/api/upload?sessionId=${encodeURIComponent(sessionId)}`, { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({ error: res.status === 413 ? 'File too large (max 4 MB).' : 'Upload failed. Please try again.' }));
    if (!res.ok) throw new Error(data.error);
    uploadStatus.textContent = `✅ Added ${data.doc.name} (${data.doc.pages} pages, ${data.doc.chunks} sections indexed)`;
    loadDocs();
  } catch (e) {
    uploadStatus.textContent = `⚠️ ${e.message}`;
  }
  fileEl.value = '';
}
fileEl.addEventListener('change', () => uploadFile(fileEl.files[0]));
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => uploadFile(e.dataTransfer.files[0]));

function formatAnswer(text, id) {
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(\d+)\]/g, `<button class="cite" data-target="${id}-src-$1">$1</button>`);
}

function addQuestion(text) {
  const welcome = thread.querySelector('.welcome');
  if (welcome) {
    // Keep the sample questions available: move the chips into a row above the question box.
    const chips = document.getElementById('suggest');
    const bar = document.getElementById('suggestBar');
    if (chips && bar) { bar.appendChild(chips); bar.hidden = false; }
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
function addAnswer(data) {
  const id = `a${Date.now()}`;
  const el = document.createElement('div');
  el.className = 'a';
  const cited = data.sources.filter((s) => s.cited);
  const shown = cited.length ? cited : data.sources.slice(0, 3);
  el.innerHTML = `<div class="body">${formatAnswer(data.answer, id)}</div>
    ${shown.length ? `<details class="sources" ${cited.length ? 'open' : ''}><summary>Sources (${shown.length})</summary>
      ${shown.map((s) => `<div class="src" id="${id}-src-${s.n}"><div class="src-head">[${s.n}] ${esc(s.doc)} · page ${s.page}</div>${esc(s.text.length > 420 ? `${s.text.slice(0, 420)}...` : s.text)}</div>`).join('')}
    </details>` : ''}`;
  thread.appendChild(el);
  thread.scrollTop = thread.scrollHeight;
}
thread.addEventListener('click', (e) => {
  const target = e.target.dataset?.target;
  if (!target) return;
  const src = document.getElementById(target);
  if (!src) return;
  src.closest('details').open = true;
  src.scrollIntoView({ behavior: 'smooth', block: 'center' });
  src.classList.add('flash');
  setTimeout(() => src.classList.remove('flash'), 1200);
});

async function ask(question) {
  question = question.trim();
  if (!question || busy) return;
  busy = true; askBtn.disabled = true;
  addQuestion(question);
  qEl.value = '';
  const thinking = addThinking();
  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId, question, history }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    thinking.remove();
    addAnswer(data);
    history.push({ role: 'user', content: question }, { role: 'assistant', content: data.answer });
  } catch (e) {
    thinking.innerHTML = `<div class="error-banner">⚠️ ${esc(e.message)}</div>`;
  } finally {
    busy = false; askBtn.disabled = false; qEl.focus();
  }
}

form.addEventListener('submit', (e) => { e.preventDefault(); ask(qEl.value); });
qEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(qEl.value); } });
qEl.addEventListener('input', () => { qEl.style.height = 'auto'; qEl.style.height = `${qEl.scrollHeight}px`; });
document.getElementById('suggest')?.addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });
loadDocs();

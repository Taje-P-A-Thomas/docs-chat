// End-to-end smoke test for this app against a fake Claude API and a Postgres test database.
// Run: TEST_DATABASE_URL=postgres://user:pass@localhost:5432/aip_test npm test
// (skipped when TEST_DATABASE_URL is not set; CI provides a Postgres service).
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { SKIP, req, exportsVercelApp, setup } = require('./helpers');

// Minimal valid one-page PDF with real text, built by hand so the test needs no extra packages.
/** @param {string[]} lines */
function makePdf(lines) {
  const content = `BT /F1 12 Tf 72 720 Td 16 TL ${lines.map((l) => `(${l.replace(/[()\\]/g, '\\$&')}) Tj T*`).join(' ')} ET`;
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  /** @type {number[]} */
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

test('exports its Express app and does not listen when VERCEL is set', () => {
  assert.equal(exportsVercelApp(), 'app');
});

describe('Docs chat', { skip: SKIP }, () => {
  /** @type {Awaited<ReturnType<typeof setup>>} */
  let h;
  /** @type {number} */
  let P;
  before(async () => {
    h = await setup({ dashboard: true });
    ({ port: P } = await h.startApp());
  });
  after(() => h && h.stop());

  test('serves its page, base.css, app.js and /health', async () => {
    const page = await req(P, '/');
    assert.equal(page.status, 200);
    assert.match(page.data, /<!DOCTYPE html>/);
    assert.match(page.data, /Designed and Developed by <strong>Tajé Pierre André Thomas<\/strong>/);
    assert.equal((await req(P, '/base.css')).status, 200);
    assert.equal((await req(P, '/app.js')).status, 200);
  });

  test('sample handbook is loaded', async () => {
    const r = await req(P, '/api/docs?sessionId=d1');
    assert.equal(r.data.docs.length, 1);
    assert.ok(r.data.docs[0].chunks > 10);
  });

  test('ask: retrieval finds the rent section and citations are marked', async () => {
    const r = await req(P, '/api/ask', {
      method: 'POST',
      body: { sessionId: 'd1', question: 'When is rent due and what is the late fee?' },
    });
    assert.equal(r.status, 200);
    assert.match(r.data.sources[0].text, /Rent is due on the 1st/);
    assert.ok(r.data.sources.find((/** @type {Source} */ s) => s.n === 1).cited);
    assert.match(h.mock.lastCall().body.messages.at(-1).content, /DOCUMENT EXCERPTS/);
  });

  test('upload a PDF, it is indexed and searchable', async () => {
    const fd = new FormData();
    fd.append('sessionId', 'd1');
    const pdf = makePdf([
      'Island Cart Staff Policy',
      'Uniform allowance is JMD 12,000 per year.',
      'Overtime must be approved by a supervisor.',
    ]);
    fd.append('file', new Blob([pdf], { type: 'application/pdf' }), 'staff-policy.pdf');
    const r = await req(P, '/api/upload?sessionId=d1', { method: 'POST', form: fd });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.equal(r.data.doc.pages, 1);
    const a = await req(P, '/api/ask', {
      method: 'POST',
      body: { sessionId: 'd1', question: 'How much is the uniform allowance?' },
    });
    assert.equal(a.data.sources[0].doc, 'staff-policy.pdf');
    assert.match(a.data.sources[0].text, /12,000/);
  });

  test('upload a text file, then remove it', async () => {
    const fd = new FormData();
    fd.append('file', new Blob(['Price list. Fade JMD 2,500.'], { type: 'text/plain' }), 'prices.txt');
    const r = await req(P, '/api/upload?sessionId=d1', { method: 'POST', form: fd });
    assert.equal(r.status, 200);
    const del = await req(P, `/api/docs/${r.data.doc.id}?sessionId=d1`, { method: 'DELETE' });
    assert.equal(del.data.docs.length, 2);
  });

  test('uploaded documents are there on another instance', async () => {
    const { port } = await h.startApp();
    const r = await req(port, '/api/docs?sessionId=d1');
    assert.deepEqual(
      r.data.docs.map((/** @type {{ name: string }} */ d) => d.name),
      ['Tenant Handbook (sample).md', 'staff-policy.pdf'],
    );
    const a = await req(port, '/api/ask', {
      method: 'POST',
      body: { sessionId: 'd1', question: 'How much is the uniform allowance?' },
    });
    assert.equal(a.data.sources[0].doc, 'staff-policy.pdf');
  });

  test('files over 4 MB are refused with a clear message', async () => {
    const fd = new FormData();
    fd.append('file', new Blob([Buffer.alloc(4 * 1024 * 1024 + 10, 97)], { type: 'text/plain' }), 'big.txt');
    const r = await req(P, '/api/upload?sessionId=d1', { method: 'POST', form: fd });
    assert.equal(r.status, 413);
    assert.match(r.data.error, /4 MB/);
  });

  test('rejects unsupported and broken files', async () => {
    const fd = new FormData();
    fd.append('file', new Blob(['MZ'], { type: 'application/octet-stream' }), 'virus.exe');
    assert.equal((await req(P, '/api/upload?sessionId=d1', { method: 'POST', form: fd })).status, 400);
    const fd2 = new FormData();
    fd2.append('file', new Blob(['not a pdf'], { type: 'application/pdf' }), 'broken.pdf');
    assert.equal((await req(P, '/api/upload?sessionId=d1', { method: 'POST', form: fd2 })).status, 422);
  });

  test('follow-up questions send valid history', async () => {
    const history = [
      { role: 'user', content: 'rent?' },
      { role: 'assistant', content: 'The 1st.' },
      { role: 'user', content: 'dangling' },
    ];
    const r = await req(P, '/api/ask', {
      method: 'POST',
      body: { sessionId: 'd1', question: 'what about pets?', history },
    });
    assert.equal(r.status, 200, JSON.stringify(r.data));
  });

  test('text uploads cite sections, not page 1 for everything', async () => {
    const fd = new FormData();
    const text = `# Pets\n\n${'Cats are allowed with a deposit. '.repeat(60)}\n\n# Parking\n\n${'Each unit has one parking space. '.repeat(60)}`;
    fd.append('file', new Blob([text], { type: 'text/plain' }), 'rules.txt');
    const r = await req(P, '/api/upload?sessionId=d9', { method: 'POST', form: fd });
    assert.equal(r.data.doc.unit, 'section');
    assert.ok(r.data.doc.pages >= 2);
    const a = await req(P, '/api/ask', {
      method: 'POST',
      body: { sessionId: 'd9', question: 'Is there parking space?' },
    });
    const top = a.data.sources.find((/** @type {Source} */ x) => x.doc === 'rules.txt');
    assert.equal(top.unit, 'section');
    assert.ok(top.page >= 2);
    // The parking section starts on line 5 of the file, so the citation points there, not at line 1.
    assert.ok(Array.isArray(top.lines) && top.lines[0] >= 5 && top.lines[1] >= top.lines[0], JSON.stringify(top.lines));
  });

  test('reports questions to the dashboard', async () => {
    const events = await h.dashboardEvents('docs-chat');
    assert.ok(events.length >= 1);
  });

  test('every Claude request used the configured model', () => {
    assert.ok(h.mock.calls.length > 3);
    assert.ok(h.mock.calls.every((c) => c.body.model === 'claude-sonnet-5-5'));
  });
});

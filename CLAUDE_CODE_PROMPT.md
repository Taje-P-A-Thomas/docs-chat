# Claude Code prompt: Chat With Your Documents

Paste everything below the line into Claude Code to rebuild this app from scratch, or open this folder in Claude Code and use it as the spec when you ask for changes.

---

Build a Node 20+ Express app: "chat with your documents" (retrieval-augmented generation) for small businesses.
- Frontend (plain HTML/CSS/JS): document list with upload (drag and drop) and remove, a chat panel, and a sources panel showing the cited passages with document name and page.
- Backend: multer memory upload (PDF via unpdf's extractText, plus TXT/MD/CSV), max 3 uploads per session and 4 MB per file (Vercel's request limit). Keep each session's documents in a saved session. Pass unpdf a fresh Uint8Array copy of the buffer (pdf.js ignores Buffer byteOffset).
- Chunk pages into ~900-character overlapping chunks, index with a small BM25 implementation, send the top 6 chunks to Claude numbered [1]..[n], and require citations. If the answer isn't in the excerpts, say so.
- Ship a sample tenant handbook (fictional apartment complex in Kingston) preloaded for every session.
- Use @anthropic-ai/sdk with ANTHROPIC_API_KEY and CLAUDE_MODEL. Report doc_uploaded and doc_question events to the dashboard (DASHBOARD_URL, DASHBOARD_KEY). Rate limit, GET /health.
- Footer: "Designed and Developed by Tajé Pierre André Thomas · AI automation portfolio".

Project conventions:
- No frontend framework or build step. Static files are served from /public.
- Shared helpers live in lib/ (claude.js, store.js, ratelimit.js, dashboard.js) and the shared stylesheets in public/ (base.css, controls.css, visuals.css, status.css, footer-and-access.css). In the full portfolio they are copied from _shared/ by `npm run sync`, so edit them there.
- Deploys to Vercel as one Express function: server.js does `module.exports = app` and only calls app.listen when VERCEL isn't set. Static files live in public/ (served by Vercel's CDN). Data goes to Postgres (Neon) through lib/store.js and DATABASE_URL; no files are written at runtime.
- Write a smoke test that runs the app against a mock of the Claude Messages API (set ANTHROPIC_BASE_URL to the mock) so it can be tested with no API key.
- Keep demo data fictional. Never commit API keys.

# Chat With Your Documents

![CI](https://github.com/Taje-P-A-Thomas/docs-chat/actions/workflows/ci.yml/badge.svg)

Upload a PDF or text file and ask questions in plain English. Every answer cites the exact passage it came from, and Claude says so when the answer isn't in the documents. A sample tenant handbook (Lignum Vitae Court, fictional) is loaded so visitors can try it straight away.

Part of Tajé Thomas's AI portfolio. Powered by Claude.

**Live demo:** https://taje-docs-chat.vercel.app  
**Portfolio pillar:** AI & Software Systems  
**More of my work:** [all projects](https://github.com/Taje-P-A-Thomas?tab=repositories)

![Screenshot](docs/screenshot.jpg)

## How it works

- Files are split into overlapping chunks and indexed with BM25 keyword search (no vector database needed).
- The top passages go to Claude with numbered markers; the answer cites them as [1], [2], and the page shows each source with its page number.
- Each visitor's uploads are kept with their session in Postgres for 2 hours, then removed (max 3 files, 4 MB each, the most Vercel accepts in one request). The original files are not kept, only their text.
- Supports PDF, TXT, MD and CSV. Scanned PDFs need OCR first.
- Answers show bullet lists and bold properly (escaped first, so no HTML from an answer runs).
- PDF citations give the real page. Text files have no pages, so they're cut into numbered sections (or split on the file's own page breaks) and citations name the section and the exact lines ("section 3 · lines 41–68") instead of "page 1".

## Demo mode and shared interface

- **Works without a key.** `GET /api/ai-status` tells the page whether `ANTHROPIC_API_KEY` is set. Without it, the header shows "Demo mode", a short note explains that the AI steps are paused, and any AI button opens a friendly explanation instead of a bare error.
- **All 11 apps menu** in the header links every live demo in the portfolio.
- **Look and feel:** a slow-moving light in the hero, cards that fade in and light up under the pointer, phone-safe layouts, and a footer linking the other apps. The shared files are `public/ui.js` and the stylesheets `public/base.css`, `controls.css`, `visuals.css`, `status.css` and `footer-and-access.css`, loaded in that order.

## Quality pass (December 22, 2026)

Every page scores 99 to 100 in Google Lighthouse for performance, accessibility, best practices and SEO on phone and desktop. The font is self-hosted, each page has a description, share preview and its own icon, the app menu works by keyboard with a "Skip to the app" link, unknown addresses get a friendly 404 page, and `vercel.json` adds security headers.

## Run it locally

```bash
npm install
cp .env.example .env   # then add your ANTHROPIC_API_KEY
export $(grep -v '^#' .env | xargs)   # or set the variables another way
npm start
```

Open http://localhost:3002

## Settings

See `.env.example`. `ANTHROPIC_API_KEY` and `DATABASE_URL` are required.

## API

- `GET /api/docs?sessionId=`
- `POST /api/upload?sessionId=` (multipart field `file`)
- `DELETE /api/docs/:id?sessionId=`
- `POST /api/ask` {sessionId, question, history?}
- `GET /health`

## Deploy

Import this repository into Vercel as a new project and leave **Root Directory** empty. Add `ANTHROPIC_API_KEY` (your Claude key) and `DATABASE_URL` (a Neon pooled connection string), then deploy. The app creates its own tables on the first visit. Optional: `CLAUDE_MODEL`, `RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MIN`.

## Rebuild or extend it with Claude Code

`CLAUDE_CODE_PROMPT.md` has the prompt that describes this app, ready to paste into Claude Code.

## Built with

| | |
|---|---|
| **Languages** | JavaScript, HTML, CSS, SQL |
| **Tools** | Node.js 24, Express 5, Anthropic SDK (Claude API), Neon Postgres (pg), Vercel Functions, Multer uploads, unpdf (PDF text), BM25 keyword search |
| **Architecture** | Upload (Multer) → PDF and text extraction (unpdf) and chunking → BM25 search picks the best passages → Claude answers with numbered sources → Neon Postgres (documents and chat sessions) |

## Checks

- `npm run lint`, `npm run typecheck` and `npm run format:check`: ESLint, the JSDoc type check (TypeScript) and Prettier
- `npm test`: unit tests, plus the end-to-end smoke test when `TEST_DATABASE_URL` points at an empty Postgres database (CI runs it on Postgres 16)

## Licence

All rights reserved. Copyright (c) 2026 Tajé Pierre André Thomas. The code is published so people can read it; copying, modifying, distributing or using it needs his written permission. See [LICENSE](LICENSE).

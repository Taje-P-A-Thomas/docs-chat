// The docs chat's documents and sessions (server.js). Global names for the JSDoc comments; only
// used by the type check (npm run typecheck).

/** A piece of a document's text, about 900 characters, with the page (or section) it is on. */
interface DocChunk {
  page: number;
  text: string;
  /** For a text file: the first and last line of the section the chunk is in. */
  lines?: [number, number];
}

/** A document a visitor uploaded, or the built-in sample. */
interface SavedDoc {
  id: string;
  name: string;
  /** How many pages (or sections). */
  pages: number;
  /** What a "page" is: a real page, or a numbered section of a text file. */
  unit: 'page' | 'section';
  chunks: DocChunk[];
  sample?: boolean;
}

/** One browser's documents, saved for two hours. The sample is saved as { id: 'sample' }. */
interface DocsSession {
  docs: (SavedDoc | { id: 'sample'; sample?: undefined })[];
  lastSeen?: number;
}

/** A chunk in the search index, with the document it came from. */
interface IndexedChunk extends DocChunk {
  docId: string;
  docName: string;
  unit: 'page' | 'section';
  chunkNo: number;
}

/** An excerpt sent to Claude and shown under the answer. */
interface Source {
  n: number;
  doc: string;
  page: number;
  unit: 'page' | 'section';
  /** For a text file: the first and last line the excerpt's section covers. */
  lines?: [number, number];
  text: string;
  score: number;
  cited?: boolean;
}

// =====================================================================
// Retrieval engine — keyword-based TF-IDF search over the corpus.
// In production this would use Pinecone or pgvector; for the demo
// we keep it pure TypeScript so no external dependency is required.
// =====================================================================

import { CORPUS, type CorpusChunk } from "./corpus";

// --- Tokenizer ---

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then", "else", "of", "to", "in",
  "on", "at", "by", "for", "with", "about", "against", "between", "into", "through",
  "during", "before", "after", "above", "below", "from", "up", "down", "out", "over",
  "under", "again", "further", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "should", "could",
  "can", "may", "might", "must", "shall", "this", "that", "these", "those", "i",
  "you", "he", "she", "it", "we", "they", "them", "their", "his", "her", "its",
  "our", "your", "my", "me", "him", "us", "as", "so", "than", "too", "very",
  "just", "also", "only", "no", "not", "any", "all", "each", "every", "both",
  "few", "more", "most", "other", "some", "such", "what", "which", "who", "whom",
  "whose", "when", "where", "why", "how", "find", "give", "tell", "show", "list",
  "every", "thing", "things", "much", "many",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));
}

// --- Build term frequencies + document frequencies ---

interface IndexedChunk extends CorpusChunk {
  terms: Map<string, number>; // term -> count in this chunk
  magnitude: number;
}

const INDEXED: IndexedChunk[] = CORPUS.map((c) => {
  const tokens = tokenize(c.text);
  const terms = new Map<string, number>();
  for (const t of tokens) terms.set(t, (terms.get(t) || 0) + 1);
  let magnitude = 0;
  for (const v of terms.values()) magnitude += v * v;
  return { ...c, terms, magnitude: Math.sqrt(magnitude) };
});

// Document frequency: how many chunks contain each term
const DF = new Map<string, number>();
for (const c of INDEXED) {
  for (const term of c.terms.keys()) {
    DF.set(term, (DF.get(term) || 0) + 1);
  }
}
const N = INDEXED.length;

// --- Retrieval ---

export interface RetrievalResult {
  chunk: CorpusChunk;
  score: number;
}

/**
 * Retrieve the top-K chunks matching the query.
 * Returns chunks sorted by cosine similarity (TF-IDF weighted).
 */
export function retrieve(query: string, k: number = 6): RetrievalResult[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  // Build query vector
  const queryTf = new Map<string, number>();
  for (const t of queryTokens) queryTf.set(t, (queryTf.get(t) || 0) + 1);

  const results: RetrievalResult[] = [];

  for (const chunk of INDEXED) {
    let dot = 0;
    for (const [term, qf] of queryTf) {
      const cf = chunk.terms.get(term);
      if (!cf) continue;
      const df = DF.get(term) || 1;
      const idf = Math.log((N + 1) / df) + 1;
      dot += qf * idf * cf * idf;
    }

    // Cosine similarity (simplified — query magnitude constant across chunks)
    if (dot > 0 && chunk.magnitude > 0) {
      const score = dot / chunk.magnitude;
      results.push({ chunk, score });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, k);
}

/**
 * Find all chunks that mention a specific term (verbatim).
 * Used for "find every time X is mentioned" questions.
 */
export function findMentions(term: string): CorpusChunk[] {
  const lower = term.toLowerCase().trim();
  if (!lower) return [];
  return CORPUS.filter((c) => c.text.toLowerCase().includes(lower));
}

// =====================================================================
// Answer engine — uses Groq Llama 3.3 if GROQ_API_KEY is set,
// otherwise falls back to smart extractive answers.
// =====================================================================

import { retrieve, findMentions, type RetrievalResult } from "./retrieval";
import type { CorpusChunk } from "./corpus";

export interface Citation {
  index: number;
  filename: string;
  page: number;
  documentType: string;
  snippet: string;
}

export interface AnswerResult {
  answer: string;
  citations: Citation[];
  retrieval: RetrievalResult[];
  mode: "llm" | "extractive";
}

// ----------------------------------------------------------------------
// LLM mode (Groq)
// ----------------------------------------------------------------------

export async function answerWithLLM(question: string): Promise<AnswerResult> {
  const results = retrieve(question, 8);
  const citations = buildCitations(results.map((r) => r.chunk));

  const context = results
    .map((r, i) => {
      return `[${i + 1}] SOURCE: ${r.chunk.filename}, page ${r.chunk.page}, type=${r.chunk.documentType}
${r.chunk.text}`;
    })
    .join("\n\n---\n\n");

  const systemPrompt = `You are a research assistant helping a documentary researcher.
Answer the user's question using ONLY the provided research materials.

OUTPUT FORMAT:
- Use markdown for structure (bold, lists, headings where appropriate)
- Cite every claim using bracketed numbers like [1], [2], [3] that map to the source numbers
- For "interesting facts" or "quotes", use a numbered or bulleted list with brief context
- For "conflicting accounts", explicitly say "Source X says... but Source Y says..."
- For "strongest sources", rank them and explain why each is reliable
- For "find every mention", list each occurrence with its source
- Be specific and quote directly when possible
- If materials contain conflicting accounts, surface both — don't pick one
- If you cannot answer from the materials, say so honestly — do not invent facts
- Keep answers focused and information-dense, no filler

You will be given numbered source excerpts. Use them as your only source of truth.`;

  const userPrompt = `RESEARCH MATERIALS (numbered sources):

${context}

USER QUESTION:
${question}

Answer the question using only the materials above. Use bracketed numbers [1], [2], etc. to cite sources. List sources at the bottom.`;

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return extractiveAnswer(question);
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 1500,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("[query] Groq API failed:", res.status, errText);
    return extractiveAnswer(question);
  }

  const completion = await res.json();
  const answerText = completion.choices?.[0]?.message?.content || "No answer generated.";

  return {
    answer: answerText,
    citations,
    retrieval: results,
    mode: "llm",
  };
}

// ----------------------------------------------------------------------
// Extractive fallback (no API key)
// ----------------------------------------------------------------------

function buildCitations(chunks: CorpusChunk[]): Citation[] {
  return chunks.map((chunk, i) => ({
    index: i + 1,
    filename: chunk.filename,
    page: chunk.page,
    documentType: chunk.documentType,
    snippet: chunk.text.length > 220 ? chunk.text.substring(0, 220) + "..." : chunk.text,
  }));
}

function extractiveAnswer(question: string): AnswerResult {
  const q = question.toLowerCase().trim();

  // Pattern 1: "find every time X is mentioned" / "every mention of X"
  const mentionMatch = q.match(/(?:find|show|list)\s+(?:every|all|each)?\s*(?:time|mention|occurrence)?\s*(?:of|about|when)?\s+(?:the word\s+)?["']?([a-z\s]+?)["']?\s+(?:is|are)?\s+(?:mentioned|used|referenced)/);
  if (mentionMatch) {
    const term = mentionMatch[1].trim().replace(/["'?.!]/g, "");
    return answerMentions(term);
  }

  // Pattern 2: "interesting facts about X" / "5 facts about X"
  if (q.includes("interesting facts") || q.includes("facts about") || q.match(/\d+\s+facts/)) {
    return answerFacts(question);
  }

  // Pattern 3: "summarize" / "summary of"
  if (q.includes("summarize") || q.includes("summary") || q.includes("overview")) {
    return answerSummary(question);
  }

  // Pattern 4: "conflicting accounts"
  if (q.includes("conflict") || q.includes("disagree") || q.includes("disput")) {
    return answerConflicts(question);
  }

  // Pattern 5: "strongest sources" / "best sources"
  if (q.includes("strongest source") || q.includes("best source") || q.includes("most reliable")) {
    return answerStrongestSources(question);
  }

  // Pattern 6: "quotes" / "what quotes" / "documentary quotes"
  if (q.includes("quote")) {
    return answerQuotes(question);
  }

  // Pattern 7: "when did" / "where did" / "who" — biographical
  if (q.match(/^(when|where|who|what|how|why|did|was|were|is|are)\b/)) {
    return answerBiographical(question);
  }

  // Default: general retrieval
  return answerGeneral(question);
}

function answerMentions(term: string): AnswerResult {
  const chunks = findMentions(term);
  if (chunks.length === 0) {
    return {
      answer: `No mentions of "${term}" were found in the indexed research materials.`,
      citations: [],
      retrieval: [],
      mode: "extractive",
    };
  }

  const lines = chunks.map((c, i) => {
    const sentence = extractSentenceContaining(c.text, term);
    return `[${i + 1}] **${c.filename}** (page ${c.page}):\n${sentence}`;
  });

  return {
    answer: `Found **${chunks.length} mention${chunks.length === 1 ? "" : "s"}** of "${term}" in the research materials:\n\n${lines.join("\n\n")}`,
    citations: buildCitations(chunks),
    retrieval: chunks.map((chunk, i) => ({ chunk, score: 1 - i * 0.05 })),
    mode: "extractive",
  };
}

function answerFacts(question: string): AnswerResult {
  const results = retrieve(question, 8);
  const facts: string[] = [];
  const usedSources: string[] = [];

  // Extract sentences with strong factual indicators
  const factualPatterns = /\b(born|died|invented|patented|married|founded|built|discovered|claimed|received|paid|promised|offered|cost|worth|million|billion|first|last|only|never|always|largest|smallest|oldest|youngest)\b/i;

  for (const r of results) {
    const sentences = r.chunk.text.split(/(?<=[.!?])\s+/);
    for (const s of sentences) {
      if (facts.length >= 5) break;
      if (s.length < 30 || s.length > 300) continue;
      if (factualPatterns.test(s)) {
        let sourceNum: number;
        const existingIdx = usedSources.indexOf(r.chunk.id);
        if (existingIdx === -1) {
          usedSources.push(r.chunk.id);
          sourceNum = usedSources.length;
        } else {
          sourceNum = existingIdx + 1;
        }
        facts.push(`• ${s.trim()} [${sourceNum}]`);
      }
    }
    if (facts.length >= 5) break;
  }

  if (facts.length === 0) {
    // Fallback: just take first sentences of top chunks
    for (const r of results.slice(0, 5)) {
      const s = r.chunk.text.split(/(?<=[.!?])\s+/)[0];
      if (s) facts.push(`• ${s.trim()} [${usedSources.length + 1}]`);
      usedSources.push(r.chunk.id);
    }
  }

  return {
    answer: `Here are the most striking facts I found in the research materials:\n\n${facts.join("\n")}\n\n_Sources cited by bracketed numbers. Click any citation to see the original passage._`,
    citations: buildCitations(results.slice(0, usedSources.length).map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function answerSummary(question: string): AnswerResult {
  const results = retrieve(question, 6);
  const sentences: string[] = [];

  for (const r of results.slice(0, 5)) {
    const s = r.chunk.text.split(/(?<=[.!?])\s+/)[0];
    if (s && s.length > 40) {
      sentences.push(`${s.trim()} [${sentences.length + 1}]`);
    }
  }

  return {
    answer: `Based on the research materials, here's what we know:\n\n${sentences.join(" ")}\n\n_This summary draws from ${results.length} source passages. See citations below for the original materials._`,
    citations: buildCitations(results.map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function answerConflicts(question: string): AnswerResult {
  const results = retrieve(question, 8);

  // Look for tension words
  const tensionWords = /\b(disputed|claimed|alleged|reportedly|denied|contradict|however|but\s+\w+ disputed|biographers|never|myth|false|untrue|contested|disagree)\b/i;

  const conflicts: { chunk: CorpusChunk; sentence: string }[] = [];
  for (const r of results) {
    const sentences = r.chunk.text.split(/(?<=[.!?])\s+/);
    for (const s of sentences) {
      if (tensionWords.test(s) && s.length > 40 && s.length < 400) {
        conflicts.push({ chunk: r.chunk, sentence: s.trim() });
      }
    }
  }

  if (conflicts.length === 0) {
    return {
      answer: `I scanned the research materials for conflicting accounts but didn't find explicit contradictions on this topic. The materials may agree, or the conflicts may be implicit (different sources giving different emphases without directly disputing each other).`,
      citations: buildCitations(results.slice(0, 4).map((r) => r.chunk)),
      retrieval: results,
      mode: "extractive",
    };
  }

  const lines = conflicts.slice(0, 5).map((c, i) => {
    const srcIdx = results.findIndex((r) => r.chunk.id === c.chunk.id) + 1;
    return `[${srcIdx}] **${c.chunk.filename}** (page ${c.chunk.page}):\n${c.sentence}`;
  });

  return {
    answer: `I found ${conflicts.length} passage${conflicts.length === 1 ? "" : "s"} in the materials that flag disputed claims, conflicting testimony, or contested history:\n\n${lines.join("\n\n")}\n\n_These are the most explicit conflicts. A documentary researcher should treat each as a "he-said-she-said" and seek corroboration._`,
    citations: buildCitations(results.map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function answerStrongestSources(question: string): AnswerResult {
  const results = retrieve(question, 8);

  // Rank sources by type (transcripts + letters = primary; books = secondary; articles = tertiary)
  const typeRank: Record<string, number> = { transcript: 4, letter: 4, notes: 3, book: 3, pdf: 2, article: 2 };
  const ranked = results.map((r) => ({ ...r, typeRank: typeRank[r.chunk.documentType] || 1 }));
  ranked.sort((a, b) => b.typeRank - a.typeRank || b.score - a.score);

  const top = ranked.slice(0, 5);
  const lines = top.map((r, i) => {
    const typeLabel = r.chunk.documentType === "transcript" ? "primary (interview)" :
                      r.chunk.documentType === "letter" ? "primary (correspondence)" :
                      r.chunk.documentType === "notes" ? "primary (lab notes)" :
                      r.chunk.documentType === "book" ? "secondary (history)" :
                      r.chunk.documentType === "article" ? "contemporary press" : "reference";
    return `[${i + 1}] **${r.chunk.filename}** (page ${r.chunk.page}) — ${typeLabel}
${r.chunk.text.substring(0, 180)}...`;
  });

  return {
    answer: `Strongest supporting sources on this topic, ranked by primary-source value:\n\n${lines.join("\n\n")}\n\n_Ranking prioritizes interviews and correspondence (primary sources) over articles and books._`,
    citations: buildCitations(top.map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function answerQuotes(question: string): AnswerResult {
  const results = retrieve(question, 6);
  const quotePattern = /[""']([^""']{20,400})[""']/g;
  const quotes: { text: string; chunk: CorpusChunk }[] = [];

  for (const r of results) {
    let m: RegExpExecArray | null;
    while ((m = quotePattern.exec(r.chunk.text)) !== null) {
      quotes.push({ text: m[1].trim(), chunk: r.chunk });
    }
  }

  if (quotes.length === 0) {
    return {
      answer: `I scanned the indexed materials for direct quotations but didn't find any that would fit a documentary narration on this topic. Try a different question — or check the quotes-collection file directly.`,
      citations: buildCitations(results.slice(0, 3).map((r) => r.chunk)),
      retrieval: results,
      mode: "extractive",
    };
  }

  const lines = quotes.slice(0, 6).map((q, i) => {
    const srcIdx = results.findIndex((r) => r.chunk.id === q.chunk.id) + 1;
    return `[${srcIdx}] "${q.text}"\n— from **${q.chunk.filename}** (page ${q.chunk.page})`;
  });

  return {
    answer: `Here are direct quotes from the research materials that could work well in a documentary:\n\n${lines.join("\n\n")}`,
    citations: buildCitations(results.map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function answerBiographical(question: string): AnswerResult {
  const results = retrieve(question, 5);
  const sentences: string[] = [];
  for (const r of results.slice(0, 4)) {
    const s = r.chunk.text.split(/(?<=[.!?])\s+/)[0];
    if (s && s.length > 40) {
      sentences.push(`${s.trim()} [${sentences.length + 1}]`);
    }
  }
  return {
    answer: sentences.length > 0
      ? `Based on the research materials:\n\n${sentences.join(" ")}`
      : `I couldn't find a direct answer to that in the indexed materials. Try rephrasing the question or asking about a specific topic, event, or person mentioned in the source files.`,
    citations: buildCitations(results.map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function answerGeneral(question: string): AnswerResult {
  const results = retrieve(question, 5);
  if (results.length === 0) {
    return {
      answer: `I couldn't find any research materials matching that question. Try asking about Tesla, Edison, Westinghouse, Wardenclyffe, Niagara Falls, alternating current, or any topic in the indexed files (see sidebar).`,
      citations: [],
      retrieval: [],
      mode: "extractive",
    };
  }

  const sentences = results.slice(0, 4).map((r, i) => {
    const s = r.chunk.text.split(/(?<=[.!?])\s+/)[0];
    return `• ${s.trim()} [${i + 1}]`;
  });

  return {
    answer: `Here's what the research materials say about that:\n\n${sentences.join("\n")}\n\n_See the cited sources below for the full passages._`,
    citations: buildCitations(results.map((r) => r.chunk)),
    retrieval: results,
    mode: "extractive",
  };
}

function extractSentenceContaining(text: string, term: string): string {
  const sentences = text.split(/(?<=[.!?])\s+/);
  for (const s of sentences) {
    if (s.toLowerCase().includes(term.toLowerCase())) {
      return s.trim();
    }
  }
  return text.substring(0, 200) + "...";
}

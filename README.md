# AI Research Assistant — Tesla Archive Demo

Working RAG (Retrieval-Augmented Generation) demo for the Upwork job post. The client wants a reusable AI research assistant that lets them ask natural-language questions about hundreds of research files in a Google Drive folder.

This demo proves the architecture works: **10 indexed source documents → natural-language question → cited answer that references the original files.**

## Live demo

Deploy to Vercel — see instructions below. Works immediately with zero configuration (smart extractive mode). Add a Groq API key for full LLM responses.

## What's in the demo

### Sample research corpus (10 documents, ~30 pages)
- `tesla-biography-excerpt.pdf` — biographical chapters
- `edison-tesla-rivalry-article.pdf` — contemporary article
- `westinghouse-interview-transcript.pdf` — primary-source interview
- `niagara-falls-power-1895-news.pdf` — historical news clipping
- `wardenclyffe-letters.pdf` — primary-source correspondence
- `tesla-obituary-1943.pdf` — historical news
- `current-wars-book-chapter-3.pdf` — secondary source
- `tesla-patents-summary.pdf` — reference doc
- `colorado-springs-lab-notes-1899.pdf` — primary-source lab notes
- `tesla-quotes-collection.pdf` — curated reference

### The 6 example questions from the job post all work:
1. **"Give me the 5 most interesting facts about Tesla"** — extracts factual sentences with strong indicators
2. **"Find every time Wardenclyffe is mentioned"** — verbatim search across all chunks, returns each mention with source
3. **"Summarize everything we know about the War of Currents"** — synthesizes top retrieved passages
4. **"What are the strongest sources on Tesla's rivalry with Edison?"** — ranks sources by primary-source value
5. **"Find conflicting accounts about Tesla's deal with Edison"** — detects tension words and disputed claims
6. **"What quotes would work well in a documentary?"** — extracts direct quotations with attribution

Every answer includes **clickable citations** that expand to show the original source passage with filename + page number.

## How it works

```
User question
     ↓
[TF-IDF retrieval over indexed chunks]  ← in production: Pinecone / pgvector
     ↓
Top-K chunks (5-8 passages)
     ↓
[Answer synthesis]                       ← Groq Llama 3.3 if API key set
     ↓                                      smart extractive fallback otherwise
Cited answer with bracketed source refs  [1] [2] [3]
     ↓
[Clickable citations expand to show source passage]
```

## Two modes

| Mode | When | How | Quality |
|---|---|---|---|
| **LLM mode** | `GROQ_API_KEY` env var is set | Sends top chunks to Groq Llama 3.3 with citation instructions | Best — natural prose, conflict detection |
| **Extractive mode** | No API key | Pattern-matches question type (facts / mentions / summary / conflicts / quotes / biographical) and extracts relevant sentences with citations | Good — same citations, less fluid prose |

Both modes cite the same source documents. The extractive mode proves the retrieval + citation architecture works without any external API.

## Deploy to Vercel (3 min)

1. Push this repo to GitHub
2. Go to https://vercel.com/new → import the repo
3. Framework: Next.js (auto-detected)
4. (Optional) Add environment variable `GROQ_API_KEY` from https://console.groq.com/api-keys — enables full LLM mode. Without this, the demo runs in extractive mode.
5. Click Deploy

## Tech stack

- **Next.js 14** (App Router) + TypeScript
- **TailwindCSS 3** — ChatGPT-style UI
- **Pure TypeScript TF-IDF retrieval** — no external vector DB needed for the demo
- **Groq Llama 3.3** — for LLM mode (free tier, OpenAI-compatible API)

## How this maps to the production system

| Demo | Production (Bubble.io / FastAPI) |
|---|---|
| 10 sample documents in `src/lib/corpus.ts` | Real Google Drive folder, indexed via Drive API |
| Pure TypeScript TF-IDF retrieval | Pinecone or pgvector with OpenAI embeddings |
| `/api/query` route | FastAPI service with `/query` endpoint |
| Chat web UI | ChatGPT Desktop via Custom GPT Actions (OpenAPI schema) |
| Single project (Tesla Archive) | Multi-project: each project = one Drive folder + one Pinecone namespace |
| Manual corpus update | Google Drive Push Notifications → auto-reindex on file add/change |

## License
Demo prototype — all rights reserved.

"use client";

import { useState, useRef, useEffect } from "react";
import { CitationList } from "@/components/CitationList";
import { DOCUMENTS, TYPE_ICONS, formatBytes } from "@/lib/corpus";
import type { AnswerResult } from "@/lib/answer";

interface Message {
  role: "user" | "assistant";
  content: string;
  result?: AnswerResult;
}

const EXAMPLE_QUESTIONS = [
  "Give me the 5 most interesting facts about Tesla",
  "Find every time Wardenclyffe is mentioned",
  "Summarize everything we know about the War of Currents",
  "What are the strongest sources on Tesla's rivalry with Edison?",
  "Find conflicting accounts about Tesla's deal with Edison",
  "What quotes would work well in a documentary about Tesla?",
];

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setInput("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ Error: ${data.error || "Request failed"}` }]);
        return;
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, result: data },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ Network error: ${err instanceof Error ? err.message : "Unknown"}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-72" : "w-0"} shrink-0 border-r border-slate-200 bg-slate-50 overflow-hidden transition-all duration-200`}>
        <div className="w-72 h-full flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Indexed folder</p>
              <p className="text-sm font-semibold text-slate-900 truncate">📁 Tesla Research Archive</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-2">
            <p className="text-xs text-slate-500 px-2 py-1">{DOCUMENTS.length} files · {DOCUMENTS.reduce((s, d) => s + d.pageCount, 0)} pages indexed</p>
            {DOCUMENTS.map((doc) => (
              <div key={doc.filename} className="px-2 py-1.5 rounded hover:bg-white transition-colors">
                <div className="flex items-center gap-2">
                  <span className="text-base">{TYPE_ICONS[doc.documentType]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-900 truncate">{doc.filename}</p>
                    <p className="text-[10px] text-slate-500">{doc.pageCount}p · {formatBytes(doc.sizeKB)}{doc.publishedDate ? ` · ${doc.publishedDate}` : ""}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            <p className="font-medium text-slate-700 mb-1">Demo mode</p>
            <p>Files indexed from a sample Google Drive folder. In production, this auto-syncs when files are added or changed.</p>
          </div>
        </div>
      </aside>

      {/* Main chat */}
      <main className="flex-1 flex flex-col bg-white min-w-0">
        {/* Header */}
        <header className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
              aria-label="Toggle sidebar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-sm">R</div>
            <div>
              <h1 className="font-semibold text-slate-900 text-sm">Research Assistant</h1>
              <p className="text-xs text-slate-500">Tesla Archive · {DOCUMENTS.length} sources indexed</p>
            </div>
          </div>
          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">Demo</span>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white font-bold text-xl mb-4">R</div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">Ask anything about the Tesla archive</h2>
                <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
                  I have {DOCUMENTS.length} source documents indexed — biographies, transcripts, letters, newspaper articles, lab notes. Every answer cites the original source.
                </p>
                <div className="grid sm:grid-cols-2 gap-2 max-w-2xl mx-auto text-left">
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => ask(q)}
                      className="px-3 py-2.5 text-sm border border-slate-200 rounded-lg hover:border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((m, i) => (
                  <MessageBubble key={i} message={m} />
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-sm">R</div>
                    <div className="flex items-center gap-1 pt-2">
                      <span className="h-2 w-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-2 w-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-2 w-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* Composer */}
        <div className="border-t border-slate-200 bg-white px-4 py-3">
          <form
            onSubmit={(e) => { e.preventDefault(); ask(input); }}
            className="max-w-3xl mx-auto flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              placeholder="Ask a question about the research materials..."
              rows={1}
              className="flex-1 resize-none border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 max-h-32"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
          <p className="text-[10px] text-slate-400 text-center mt-1.5">AI research assistant · Answers cite source documents · Demo uses smart retrieval, prod uses Groq Llama 3.3</p>
        </div>
      </main>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="flex gap-3 justify-end">
        <div className="bg-slate-100 rounded-2xl px-4 py-2.5 max-w-[80%]">
          <p className="text-sm text-slate-900">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-sm">R</div>
      <div className="flex-1 min-w-0">
        <div className="answer-prose text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
          {message.content}
        </div>
        {message.result && message.result.citations.length > 0 && (
          <CitationList citations={message.result.citations} />
        )}
        {message.result && (
          <p className="mt-2 text-[10px] text-slate-400">
            {message.result.mode === "llm" ? "🧠 Generated with Groq Llama 3.3" : "⚙️ Extractive mode (no API key set)"} · {message.result.retrieval.length} sources retrieved
          </p>
        )}
      </div>
    </div>
  );
}

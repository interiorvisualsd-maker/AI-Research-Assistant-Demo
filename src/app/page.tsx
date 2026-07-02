"use client";

import { useState, useRef, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { DocumentViewer } from "@/components/DocumentViewer";
import type { AnswerResult, Citation } from "@/lib/answer";
import { CORPUS } from "@/lib/corpus";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  result?: AnswerResult;
  timestamp: number;
}

const EXAMPLE_QUESTIONS = [
  {
    icon: "✨",
    text: "Give me the 5 most interesting facts about Tesla",
    category: "Facts",
  },
  {
    icon: "🔍",
    text: "Find every time Wardenclyffe is mentioned",
    category: "Mentions",
  },
  {
    icon: "📋",
    text: "Summarize everything we know about the War of Currents",
    category: "Summary",
  },
  {
    icon: "⚔️",
    text: "Find conflicting accounts about Tesla's deal with Edison",
    category: "Conflicts",
  },
  {
    icon: "📚",
    text: "What are the strongest sources on Tesla's rivalry with Edison?",
    category: "Sources",
  },
  {
    icon: "🎬",
    text: "What quotes would work well in a documentary about Tesla?",
    category: "Quotes",
  },
];

const SUGGESTED_FOLLOWUPS = [
  "Tell me more about Wardenclyffe",
  "What happened to Tesla's patents after his death?",
  "Who was George Westinghouse?",
  "Tell me about the Colorado Springs experiments",
];

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  // Auto-grow textarea
  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [input]);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setInput("");
    setLoading(true);
    const userMsg: Message = { id: `u${Date.now()}`, role: "user", content: trimmed, timestamp: Date.now() };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg: Message = {
          id: `a${Date.now()}`,
          role: "assistant",
          content: `⚠️ **Error:** ${data.error || "Request failed"}`,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errMsg]);
        return;
      }
      const aiMsg: Message = {
        id: `a${Date.now()}`,
        role: "assistant",
        content: data.answer,
        result: data,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg: Message = {
        id: `a${Date.now()}`,
        role: "assistant",
        content: `⚠️ **Network error:** ${err instanceof Error ? err.message : "Unknown"}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }

  const totalWords = CORPUS.reduce((s, c) => s + c.text.split(/\s+/).length, 0);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)]">
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="px-5 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-hover)] transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
              </svg>
            </button>
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-800 text-white font-bold text-sm shadow-sm">
                R
              </div>
              <div>
                <h1 className="font-semibold text-sm text-[var(--text)]">Research Assistant</h1>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Tesla Archive · {CORPUS.length} sources · {totalWords.toLocaleString()} words indexed
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setMessages([]); setInput(""); }}
              className="btn-ghost text-xs"
              disabled={messages.length === 0}
            >
              New chat
            </button>
            <span className="text-[10px] px-2 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider">
              Demo
            </span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <WelcomeScreen onAsk={ask} />
          ) : (
            <div className="max-w-3xl mx-auto px-5 py-8 space-y-8">
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  onCitationClick={setActiveCitation}
                />
              ))}
              {loading && <TypingIndicator />}
              {!loading && messages.length > 0 && messages[messages.length - 1].role === "assistant" && (
                <Followups onAsk={ask} />
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-[var(--border)] px-5 py-3">
          <form
            onSubmit={(e) => { e.preventDefault(); ask(input); }}
            className="max-w-3xl mx-auto"
          >
            <div className="relative flex items-end gap-2 surface rounded-xl shadow-sm focus-within:border-[var(--accent)] focus-within:shadow-md transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                placeholder="Ask anything about the Tesla research archive..."
                rows={1}
                className="flex-1 resize-none bg-transparent border-0 rounded-xl px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-dim)] focus:outline-none max-h-40"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="m-2 inline-flex items-center justify-center h-9 w-9 rounded-lg bg-[var(--accent)] text-[#1a1a1c] hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                aria-label="Send"
              >
                {loading ? (
                  <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-[10px] text-[var(--text-dim)] text-center mt-2">
              Research assistant retrieves relevant passages and synthesizes cited answers ·{" "}
              <kbd className="px-1 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] font-mono text-[9px]">Enter</kbd> to send ·{" "}
              <kbd className="px-1 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)] font-mono text-[9px]">Shift+Enter</kbd> for new line
            </p>
          </form>
        </div>
      </main>

      <DocumentViewer citation={activeCitation} onClose={() => setActiveCitation(null)} />
    </div>
  );
}

// ------------------------------------------------------------------
// Welcome screen
// ------------------------------------------------------------------

function WelcomeScreen({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="h-full flex items-center justify-center px-5 py-8">
      <div className="max-w-2xl w-full text-center animate-fade-in">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white font-bold text-2xl mb-5 shadow-md">
          R
        </div>
        <h2 className="text-2xl font-semibold text-[var(--text)] mb-2 tracking-tight">
          Ask anything about the Tesla archive
        </h2>
        <p className="text-sm text-[var(--text-muted)] mb-8 max-w-md mx-auto leading-relaxed">
          I have {CORPUS.length} historical source documents indexed — biographies, interviews, letters, news articles, lab notes, books.
          Every answer cites the original source.
        </p>

        <div className="grid sm:grid-cols-2 gap-2.5 text-left">
          {EXAMPLE_QUESTIONS.map((q) => (
            <button
              key={q.text}
              onClick={() => onAsk(q.text)}
              className="surface surface-hover rounded-xl p-3.5 text-left group transition-all"
            >
              <div className="flex items-start gap-3">
                <span className="text-lg">{q.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-[var(--accent)] font-medium uppercase tracking-wider mb-1">{q.category}</p>
                  <p className="text-sm text-[var(--text)] group-hover:text-white leading-snug">{q.text}</p>
                </div>
                <svg className="text-[var(--text-dim)] group-hover:text-[var(--accent)] transition-colors shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Message bubble
// ------------------------------------------------------------------

function MessageBubble({
  message,
  onCitationClick,
}: {
  message: Message;
  onCitationClick: (c: Citation) => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[85%] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl rounded-tr-sm px-4 py-2.5">
          <p className="text-sm text-[var(--text)] leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[#a88860] text-[#1a1a1c] font-bold text-sm shadow-lg">
        R
      </div>
      <div className="flex-1 min-w-0">
        <MarkdownRenderer
          content={message.content}
          citations={message.result?.citations || []}
          onCitationClick={onCitationClick}
        />
        {message.result && message.result.citations.length > 0 && (
          <CitationStrip citations={message.result.citations} onCitationClick={onCitationClick} />
        )}
        {message.result && (
          <div className="flex items-center gap-2 mt-3 text-[10px] text-[var(--text-dim)]">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border)]">
              <span className={`h-1 w-1 rounded-full ${message.result.mode === "llm" ? "bg-emerald-400" : "bg-amber-400"}`} />
              {message.result.mode === "llm" ? "Llama 3.3" : "Extractive"}
            </span>
            <span>·</span>
            <span>{message.result.retrieval.length} sources retrieved</span>
            <span>·</span>
            <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CitationStrip({
  citations,
  onCitationClick,
}: {
  citations: Citation[];
  onCitationClick: (c: Citation) => void;
}) {
  const typeIcons: Record<string, string> = {
    pdf: "📄", transcript: "🎙️", article: "📰", book: "📚", letter: "✉️", notes: "📝",
  };

  return (
    <div className="mt-4 pt-3 border-t border-[var(--border)]">
      <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        Sources cited ({citations.length})
      </p>
      <div className="flex flex-wrap gap-1.5">
        {citations.map((c) => (
          <button
            key={c.index}
            onClick={() => onCitationClick(c)}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent-border)] hover:bg-[var(--bg-subtle)] transition-all group"
            title={`${c.filename} p.${c.page}`}
          >
            <span className="text-[10px]">{typeIcons[c.documentType] || "📄"}</span>
            <span className="text-[10px] font-mono font-semibold text-[var(--accent)]">#{c.index}</span>
            <span className="text-[10px] text-[var(--text-muted)] group-hover:text-[var(--text)] max-w-[140px] truncate">{c.filename}</span>
            <span className="text-[10px] text-[var(--text-dim)]">p.{c.page}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[#a88860] text-[#1a1a1c] font-bold text-sm shadow-lg">
        R
      </div>
      <div className="flex items-center gap-1 pt-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)] typing-dot" style={{ animationDelay: "0ms" }} />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)] typing-dot" style={{ animationDelay: "200ms" }} />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)] typing-dot" style={{ animationDelay: "400ms" }} />
      </div>
    </div>
  );
}

function Followups({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5 pt-2 animate-fade-in">
      <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider mr-1 self-center">Try next</span>
      {SUGGESTED_FOLLOWUPS.map((q) => (
        <button
          key={q}
          onClick={() => onAsk(q)}
          className="text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border-hover)] transition-all"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

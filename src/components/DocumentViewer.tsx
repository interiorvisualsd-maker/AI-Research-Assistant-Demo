"use client";

import { useEffect, useState } from "react";
import type { Citation } from "@/lib/answer";
import { CORPUS, TYPE_ICONS, type DocumentType } from "@/lib/corpus";

interface DocViewerProps {
  citation: Citation | null;
  onClose: () => void;
}

export function DocumentViewer({ citation, onClose }: DocViewerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (citation) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [citation]);

  // Close on escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!citation) return null;

  // Find the full chunk this citation refers to
  const fullChunk = CORPUS.find(
    (c) => c.filename === citation.filename && c.page === citation.page
  );

  // Find all chunks from the same document
  const docChunks = CORPUS.filter((c) => c.filename === citation.filename);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-200 ${visible ? "opacity-100" : "opacity-0"}`}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-2xl transition-all duration-200"
        style={{ transform: visible ? "scale(1)" : "scale(0.96)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-2xl shrink-0">{TYPE_ICONS[citation.documentType as DocumentType] || "📄"}</div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-[var(--text)] truncate">{citation.filename}</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Page {citation.page} of {docChunks.length} · {citation.documentType} ·{" "}
                <span className="text-[var(--accent)] font-medium">Citation #{citation.index}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-hover)] transition-colors"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body — the full passage */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {fullChunk ? (
            <div className="space-y-4">
              {/* Citation badge */}
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)]">
                <span className="text-[10px] font-mono font-semibold text-[var(--accent)]">#{citation.index}</span>
                <span className="text-[10px] text-[var(--text-muted)]">Source passage cited in answer</span>
              </div>

              {/* Passage text */}
              <div className="text-[0.9375rem] leading-relaxed text-[var(--text)] whitespace-pre-wrap">
                {highlightSnippet(fullChunk.text, citation.snippet)}
              </div>

              {/* Metadata */}
              {fullChunk.publishedDate && (
                <div className="pt-4 border-t border-[var(--border)] flex items-center gap-3 text-xs text-[var(--text-muted)]">
                  <span>📅 Published {fullChunk.publishedDate}</span>
                  <span>·</span>
                  <span>{fullChunk.documentType}</span>
                  <span>·</span>
                  <span>{fullChunk.text.split(/\s+/).length} words</span>
                </div>
              )}

              {/* Other pages from this document */}
              {docChunks.length > 1 && (
                <div className="pt-4 border-t border-[var(--border)]">
                  <p className="text-xs font-medium text-[var(--text-muted)] mb-2">Other pages in this document</p>
                  <div className="flex flex-wrap gap-1.5">
                    {docChunks.map((c) => (
                      <span
                        key={c.id}
                        className={`px-2 py-1 rounded text-[10px] font-mono ${
                          c.page === citation.page
                            ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
                            : "bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]"
                        }`}
                      >
                        p.{c.page}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-[var(--text-muted)] italic">
              Original passage not found in indexed corpus.
              <pre className="mt-2 text-xs whitespace-pre-wrap text-[var(--text)]">{citation.snippet}</pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[var(--border)] flex items-center justify-between">
          <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
            Press ESC to close
          </p>
          <button onClick={onClose} className="btn-outline text-xs">Close</button>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders the passage with the cited snippet highlighted.
 */
function highlightSnippet(fullText: string, snippet: string): React.ReactNode {
  if (!snippet || snippet.endsWith("...")) {
    // Snippet is truncated — just show the full text, no highlight
    return fullText;
  }
  // Try to find the snippet in the text
  const idx = fullText.indexOf(snippet);
  if (idx === -1) return fullText;

  const before = fullText.substring(0, idx);
  const matched = fullText.substring(idx, idx + snippet.length);
  const after = fullText.substring(idx + snippet.length);

  return (
    <>
      {before}
      <mark className="bg-[var(--accent-soft)] text-[var(--text)] px-0.5 py-0.5 rounded">{matched}</mark>
      {after}
    </>
  );
}

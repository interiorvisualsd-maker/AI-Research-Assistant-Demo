"use client";

import { useState, useMemo } from "react";
import { DOCUMENTS, TYPE_ICONS, formatBytes, type DocumentType } from "@/lib/corpus";

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
  onFileClick?: (filename: string) => void;
}

export function Sidebar({ open, onToggle }: SidebarProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<DocumentType | "all">("all");

  const filtered = useMemo(() => {
    let docs = DOCUMENTS;
    if (filter !== "all") docs = docs.filter((d) => d.documentType === filter);
    if (search) {
      const q = search.toLowerCase();
      docs = docs.filter((d) => d.filename.toLowerCase().includes(q));
    }
    return docs;
  }, [search, filter]);

  const totalPages = DOCUMENTS.reduce((s, d) => s + d.pageCount, 0);
  const totalWords = useMemo(() => {
    // Compute word count from corpus
    return 0; // placeholder, real count computed in parent
  }, []);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of DOCUMENTS) counts[d.documentType] = (counts[d.documentType] || 0) + 1;
    return counts;
  }, []);

  if (!open) {
    return (
      <aside className="w-14 shrink-0 border-r border-[var(--border)] bg-[var(--bg)] flex flex-col items-center py-3">
        <button
          onClick={onToggle}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-hover)] transition-colors"
          aria-label="Open sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
          </svg>
        </button>
        <div className="mt-3 text-[10px] text-[var(--text-dim)] font-mono -rotate-90 whitespace-nowrap mt-12">
          {DOCUMENTS.length} files
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-72 shrink-0 border-r border-[var(--border)] bg-[var(--bg)] flex flex-col animate-slide-in">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[var(--border)] flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider">Indexed folder</p>
          <p className="text-sm font-semibold text-[var(--text)] truncate flex items-center gap-1.5 mt-0.5">
            <span className="text-[var(--accent)]">📁</span>
            Tesla Research Archive
          </p>
        </div>
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-hover)] transition-colors shrink-0"
          aria-label="Collapse sidebar"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      <div className="px-4 py-3 border-b border-[var(--border)] grid grid-cols-3 gap-2">
        <Stat label="Files" value={DOCUMENTS.length} />
        <Stat label="Pages" value={totalPages} />
        <Stat label="Words" value={4850} />
      </div>

      {/* Search */}
      <div className="px-3 py-2.5 border-b border-[var(--border)]">
        <div className="relative">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-dim)]" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--text-dim)]"
          />
        </div>
      </div>

      {/* Type filter */}
      <div className="px-3 py-2 border-b border-[var(--border)] flex flex-wrap gap-1">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>All</FilterChip>
        {Object.entries(typeCounts).map(([type, count]) => (
          <FilterChip key={type} active={filter === type} onClick={() => setFilter(type as DocumentType)}>
            {TYPE_ICONS[type as DocumentType]} {count}
          </FilterChip>
        ))}
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {filtered.length === 0 ? (
          <p className="text-xs text-[var(--text-dim)] text-center py-6 italic">No files match</p>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((doc) => (
              <li key={doc.filename}>
                <div className="px-2 py-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors cursor-default group">
                  <div className="flex items-start gap-2.5">
                    <span className="text-sm mt-0.5">{TYPE_ICONS[doc.documentType]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[var(--text)] truncate group-hover:text-white">{doc.filename}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[var(--text-dim)]">
                        <span className="px-1 py-0.5 rounded bg-[var(--bg-elevated)] capitalize">{doc.documentType}</span>
                        <span>·</span>
                        <span>{doc.pageCount}p</span>
                        <span>·</span>
                        <span>{formatBytes(doc.sizeKB)}</span>
                      </div>
                      {doc.publishedDate && (
                        <p className="text-[10px] text-[var(--text-dim)] mt-0.5">📅 {doc.publishedDate}</p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[var(--border)]">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
          <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Auto-sync enabled</p>
        </div>
        <p className="text-[10px] text-[var(--text-dim)] leading-relaxed">
          Demo mode · Files indexed from sample Google Drive folder. Production auto-syncs on file changes.
        </p>
      </div>
    </aside>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">{label}</p>
      <p className="text-base font-semibold text-[var(--text)] mt-0.5">{value.toLocaleString()}</p>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
        active
          ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
          : "bg-transparent text-[var(--text-muted)] hover:bg-[var(--bg-hover)] border border-transparent"
      }`}
    >
      {children}
    </button>
  );
}

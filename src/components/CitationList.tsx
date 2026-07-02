"use client";

import { useState } from "react";
import type { Citation } from "@/lib/answer";
import { TYPE_ICONS } from "@/lib/corpus";

export function CitationList({ citations }: { citations: Citation[] }) {
  const [openId, setOpenId] = useState<number | null>(null);

  if (citations.length === 0) return null;

  return (
    <div className="mt-4 border-t border-slate-200 pt-3">
      <p className="text-xs font-medium text-slate-500 mb-2">SOURCES ({citations.length})</p>
      <ul className="space-y-1">
        {citations.map((c) => (
          <li key={c.index}>
            <button
              onClick={() => setOpenId(openId === c.index ? null : c.index)}
              className="w-full text-left flex items-start gap-2 text-xs px-2 py-1.5 rounded hover:bg-slate-50 transition-colors"
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] font-medium">
                {c.index}
              </span>
              <span className="text-base leading-none">{TYPE_ICONS[c.documentType as keyof typeof TYPE_ICONS] || "📄"}</span>
              <span className="flex-1 min-w-0">
                <span className="font-medium text-slate-900">{c.filename}</span>
                <span className="text-slate-500"> · page {c.page}</span>
                {openId === c.index && (
                  <span className="block mt-1.5 text-slate-600 italic border-l-2 border-slate-200 pl-2">
                    {c.snippet}
                  </span>
                )}
              </span>
              <span className="text-slate-400 text-[10px] mt-0.5">{openId === c.index ? "▲" : "▼"}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

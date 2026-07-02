"use client";

import React from "react";
import type { Citation } from "@/lib/answer";

/**
 * Lightweight markdown renderer with citation chip support.
 * Converts [1], [2], etc. in text to clickable citation chips.
 */
export function MarkdownRenderer({
  content,
  citations,
  onCitationClick,
}: {
  content: string;
  citations: Citation[];
  onCitationClick: (citation: Citation) => void;
}) {
  const blocks = parseBlocks(content);

  return (
    <div className="answer-prose">
      {blocks.map((block, i) => {
        if (block.type === "code") {
          return (
            <pre key={i} className="bg-black/40 border border-white/5 rounded-lg p-3 my-2 overflow-x-auto text-xs font-mono">
              <code>{block.content}</code>
            </pre>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote key={i}>
              {renderInline(block.content, citations, onCitationClick)}
            </blockquote>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={i}>
              {block.items?.map((item, j) => (
                <li key={j}>{renderInline(item, citations, onCitationClick)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={i}>
              {block.items?.map((item, j) => (
                <li key={j}>{renderInline(item, citations, onCitationClick)}</li>
              ))}
            </ol>
          );
        }
        if (block.type === "heading") {
          const level = block.level || 2;
          const Tag = (`h${level}` as keyof JSX.IntrinsicElements);
          return <Tag key={i}>{renderInline(block.content, citations, onCitationClick)}</Tag>;
        }
        // paragraph
        return <p key={i}>{renderInline(block.content, citations, onCitationClick)}</p>;
      })}
    </div>
  );
}

type Block =
  | { type: "p"; content: string }
  | { type: "code"; content: string }
  | { type: "quote"; content: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "heading"; content: string; level: number };

function parseBlocks(md: string): Block[] {
  const lines = md.split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip empty
    if (!trimmed) { i++; continue; }

    // Code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({ type: "code", content: codeLines.join("\n") });
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({ type: "heading", content: headingMatch[2], level: headingMatch[1].length });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [trimmed.slice(2)];
      i++;
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "quote", content: quoteLines.join(" ") });
      continue;
    }

    // Unordered list
    if (trimmed.match(/^[-•*]\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().match(/^[-•*]\s+/)) {
        items.push(lines[i].trim().replace(/^[-•*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered list
    if (trimmed.match(/^\d+[.)]\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().match(/^\d+[.)]\s+/)) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph (collect consecutive non-empty, non-special lines)
    const paraLines: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (!next) break;
      if (next.startsWith("```") || next.startsWith("> ") || next.match(/^[-•*]\s+/) || next.match(/^(#{1,3})\s+/) || next.match(/^\d+[.)]\s+/)) break;
      paraLines.push(next);
      i++;
    }
    blocks.push({ type: "p", content: paraLines.join(" ") });
  }

  return blocks;
}

function renderInline(text: string, citations: Citation[], onCitationClick: (c: Citation) => void): React.ReactNode {
  // Split on citation patterns [1], [2], [1,2], [1-3]
  const parts = text.split(/(\[\d+(?:[-,]\d+)*\])/g);

  return parts.map((part, i) => {
    const citeMatch = part.match(/^\[(\d+(?:[-,]\d+)*)\]$/);
    if (citeMatch) {
      const nums = parseCitationRange(citeMatch[1]);
      return (
        <React.Fragment key={i}>
          {nums.map((n, j) => {
            const c = citations.find((c) => c.index === n);
            if (!c) return <sup key={j}>[{n}]</sup>;
            return (
              <button
                key={j}
                className="citation-chip"
                onClick={() => onCitationClick(c)}
                title={`${c.filename} p.${c.page}`}
              >
                {n}
              </button>
            );
          })}
        </React.Fragment>
      );
    }

    // Bold + italic
    return <span key={i}>{renderBoldItalic(part)}</span>;
  });
}

function renderBoldItalic(text: string): React.ReactNode {
  // **bold** then _italic_ then *italic*
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__|_[^_]+_|[*][^*]+[*])/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("__") && part.endsWith("__")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function parseCitationRange(s: string): number[] {
  if (s.includes("-")) {
    const [a, b] = s.split("-").map(Number);
    const out: number[] = [];
    for (let i = a; i <= b; i++) out.push(i);
    return out;
  }
  if (s.includes(",")) return s.split(",").map(Number);
  return [Number(s)];
}

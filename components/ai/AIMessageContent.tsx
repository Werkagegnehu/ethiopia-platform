'use client';

// components/ai/AIMessageContent.tsx
// Renders structured AI markdown responses with clean typography, styled headers,
// highlight badges, bulleted lists, and accent callout boxes.

import React from 'react';

interface AIMessageContentProps {
  content: string;
}

export default function AIMessageContent({ content }: AIMessageContentProps) {
  // Split into paragraphs / lines
  const lines = content.split('\n');

  return (
    <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-gray-800 dark:text-gray-200">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // Empty line
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        // Section header (### Heading)
        if (trimmed.startsWith('###')) {
          const headerText = trimmed.replace(/^###\s*/, '');
          return (
            <div
              key={idx}
              className="font-bold text-sm sm:text-base text-gray-900 dark:text-white pt-2 pb-1 border-b border-purple-100 dark:border-purple-900/50 flex items-center gap-1.5"
            >
              <span>{renderFormattedInline(headerText)}</span>
            </div>
          );
        }

        // Subheader (## Heading)
        if (trimmed.startsWith('##')) {
          const headerText = trimmed.replace(/^##\s*/, '');
          return (
            <div
              key={idx}
              className="font-extrabold text-xs uppercase tracking-wider text-purple-700 dark:text-purple-300 pt-2 pb-0.5"
            >
              {renderFormattedInline(headerText)}
            </div>
          );
        }

        // Callout / Tip block (starts with 💡 or >)
        if (trimmed.startsWith('💡') || trimmed.startsWith('>')) {
          const tipText = trimmed.replace(/^>\s*/, '');
          return (
            <div
              key={idx}
              className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-950 dark:text-amber-200 shadow-2xs my-2 text-xs"
            >
              {renderFormattedInline(tipText)}
            </div>
          );
        }

        // Bullet point (starts with • or - or *)
        if (trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const bulletContent = trimmed.replace(/^(•|-|\*)\s*/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1 my-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400 mt-1.5 flex-shrink-0" />
              <div className="flex-1">{renderFormattedInline(bulletContent)}</div>
            </div>
          );
        }

        // Numbered item (starts with e.g. 1. or 2.)
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numberedMatch) {
          const num = numberedMatch[1];
          const itemText = numberedMatch[2];
          return (
            <div key={idx} className="flex items-start gap-2 pl-1 my-1.5">
              <span className="w-5 h-5 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300 font-bold text-[11px] flex items-center justify-center flex-shrink-0 mt-0.5">
                {num}
              </span>
              <div className="flex-1">{renderFormattedInline(itemText)}</div>
            </div>
          );
        }

        // Normal paragraph line
        return (
          <p key={idx} className="m-0">
            {renderFormattedInline(line)}
          </p>
        );
      })}
    </div>
  );
}

// Inline formatting helper for bold (**text**), code (`code`), and italics (*text*)
function renderFormattedInline(text: string): React.ReactNode {
  // Regex to split on bold, code, or links
  const parts = text.split(/(\*\*.*?\*\*|`.*?`|\[.*?\]\(.*?\))/g);

  return parts.map((part, i) => {
    // Bold
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return (
        <strong key={i} className="font-bold text-gray-950 dark:text-white">
          {inner}
        </strong>
      );
    }

    // Code
    if (part.startsWith('`') && part.endsWith('`')) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded-md bg-purple-100/70 dark:bg-purple-950/70 text-purple-900 dark:text-purple-200 font-mono text-[11px] font-semibold"
        >
          {inner}
        </code>
      );
    }

    // Markdown link: [Title](URL)
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-600 dark:text-emerald-400 font-semibold underline hover:text-emerald-700"
        >
          {linkMatch[1]}
        </a>
      );
    }

    return part;
  });
}

'use client';

import * as React from 'react';
import { Info } from 'lucide-react';
import { lookupGlossary } from '@/lib/glossary';
import { cn } from '@/lib/utils';

interface Props {
  keyword: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * KeywordTooltip — wraps a keyword chip and shows its glossary definition on
 * hover/focus. If no glossary entry exists, renders children as-is.
 *
 * Uses a CSS-only tooltip (no portal) for simplicity and print-friendliness.
 */
export function KeywordTooltip({ keyword, children, className }: Props) {
  const entry = React.useMemo(() => lookupGlossary(keyword), [keyword]);
  const [show, setShow] = React.useState(false);

  if (!entry) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      <Info className="ml-1 inline size-3 shrink-0 text-muted-foreground/60" aria-hidden />
      {show && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 animate-in fade-in zoom-in-95 duration-150 rounded-lg border bg-popover p-3 text-xs shadow-lg"
        >
          <span className="mb-1 block font-semibold text-emerald-600 dark:text-emerald-400">
            {entry.category}
          </span>
          <span className="block leading-relaxed text-foreground">{entry.definition}</span>
          <span className="absolute left-1/2 top-full size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-border bg-popover" />
        </span>
      )}
    </span>
  );
}

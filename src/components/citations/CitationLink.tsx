import type React from 'react';
import { BookOpen, ExternalLink, FileText } from 'lucide-react';
import { getCitationById } from '@/data/database';
import { getAppState, openCitation } from '@/lib/appStore';
import { triggerAudioGesture } from '@/lib/audio';
import { cn } from '@/lib/cn';
import { withBase } from '@/lib/paths';
import type { CitationKind } from '@/types';

export interface CitationLinkProps {
  id: string;
  children?: React.ReactNode;
  className?: string;
  variant?: 'inline' | 'badge' | 'pill';
}

function getInlineAccent(kind: CitationKind): string {
  switch (kind) {
    case 'benchmark':
      return 'text-sky-200/95 decoration-sky-400/60 hover:text-white hover:decoration-sky-300 hover:bg-sky-500/14';
    case 'report':
      return 'text-emerald-200/95 decoration-emerald-400/60 hover:text-white hover:decoration-emerald-300 hover:bg-emerald-500/14';
    case 'recommendation':
    default:
      return 'text-amber-200/95 decoration-amber-400/60 hover:text-white hover:decoration-amber-300 hover:bg-amber-500/14';
  }
}

function getInlineSupAccent(kind: CitationKind): string {
  switch (kind) {
    case 'benchmark':
      return 'text-sky-400/85';
    case 'report':
      return 'text-emerald-400/85';
    case 'recommendation':
    default:
      return 'text-amber-400/85';
  }
}

function getBadgeAccent(kind: CitationKind): string {
  switch (kind) {
    case 'benchmark':
      return 'border-sky-500/35 bg-sky-950/55 text-sky-200 hover:border-sky-400/75 hover:bg-sky-500/20 hover:text-white';
    case 'report':
      return 'border-emerald-500/35 bg-emerald-950/55 text-emerald-200 hover:border-emerald-400/75 hover:bg-emerald-500/20 hover:text-white';
    case 'recommendation':
    default:
      return 'border-amber-500/35 bg-amber-950/45 text-amber-200 hover:border-amber-400/75 hover:bg-amber-500/20 hover:text-white';
  }
}

function getPillAccent(kind: CitationKind): string {
  switch (kind) {
    case 'benchmark':
      return 'border-sky-400/30 bg-slate-900/90 text-sky-100 hover:border-sky-400/70 hover:bg-sky-950/70';
    case 'report':
      return 'border-emerald-400/30 bg-slate-900/90 text-emerald-100 hover:border-emerald-400/70 hover:bg-emerald-950/70';
    case 'recommendation':
    default:
      return 'border-amber-400/30 bg-slate-900/90 text-amber-100 hover:border-amber-400/70 hover:bg-amber-950/60';
  }
}

/**
 * Genuine native `<a href>` citation link.
 * - ZERO `onContextMenu` hijacking: right-click always uses the browser's native menu.
 * - Modified clicks (Cmd/Ctrl/Shift/Alt/middle-click) open natively in a new tab/window.
 * - Plain left-click prevents navigation and opens BOTH the side-by-side In-App Source Viewer
 *   AND the Direct Hyperlink Mini-Modal simultaneously without disturbing scroll position.
 */
export function CitationLink({
  id,
  children,
  className,
  variant = 'inline',
}: CitationLinkProps) {
  const citation = getCitationById(id);

  if (!citation) {
    return (
      <span
        className={cn(
          'inline-flex items-center font-mono text-xs text-slate-400',
          className,
        )}
        title={`Unresolved citation: ${id}`}
      >
        {children ?? id}
      </span>
    );
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const { persona, motherWorkMode } = getAppState();
    const liveCitation = getCitationById(id, persona, motherWorkMode) ?? citation;
    triggerAudioGesture('citation-open', { id });
    openCitation(liveCitation, { x: e.clientX, y: e.clientY });
  };

  const resolvedUrl = withBase(citation.url);
  const defaultLabel = citation.recId ?? citation.label;
  const tooltip = `${citation.label} — Click to open side-by-side source window & direct link popup (right-click or Ctrl/Cmd+click to open directly)`;

  if (variant === 'badge') {
    return (
      <a
        href={resolvedUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        title={tooltip}
        data-citation-id={citation.id}
        className={cn(
          'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none tracking-tight align-baseline transition-colors cursor-pointer no-underline',
          getBadgeAccent(citation.kind),
          className,
        )}
      >
        <span>{children ?? defaultLabel}</span>
        <ExternalLink className="h-2.5 w-2.5 opacity-70 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  if (variant === 'pill') {
    const Icon =
      citation.kind === 'report'
        ? FileText
        : citation.kind === 'benchmark'
          ? BookOpen
          : ExternalLink;

    return (
      <a
        href={resolvedUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        title={tooltip}
        data-citation-id={citation.id}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-tight transition-all cursor-pointer no-underline shadow-xs',
          getPillAccent(citation.kind),
          className,
        )}
      >
        <Icon className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
        <span className="truncate max-w-[260px]">{children ?? citation.label}</span>
      </a>
    );
  }

  return (
    <a
      href={resolvedUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      title={tooltip}
      data-citation-id={citation.id}
      className={cn(
        'inline items-baseline rounded-xs px-0.5 -mx-0.5 underline decoration-dotted decoration-1 underline-offset-[3px] transition-colors cursor-pointer',
        getInlineAccent(citation.kind),
        className,
      )}
    >
      {children ?? defaultLabel}
      <sup
        className={cn(
          'ml-0.5 inline-block font-mono text-[0.68em] font-semibold leading-none no-underline select-none',
          getInlineSupAccent(citation.kind),
        )}
        aria-hidden="true"
      >
        ↗
      </sup>
    </a>
  );
}

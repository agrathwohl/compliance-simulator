import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, ExternalLink, Link2, PanelRightOpen, X } from 'lucide-react';
import {
  closeHyperlinkPopup,
  openCitationDrawer,
  useAppSelector,
} from '@/lib/appStore';
import { withBase } from '@/lib/paths';
import type { CitationKind } from '@/types';

const POPUP_MAX_WIDTH = 368;
const POPUP_EST_HEIGHT = 216;
const DRAWER_RESERVE_PX = 468;
const VIEWPORT_MARGIN = 16;

interface PopupCoords {
  left: number;
  top: number;
}

function computeClampedPosition(
  anchor: { x: number; y: number } | undefined,
  drawerOpen: boolean,
): PopupCoords {
  if (typeof window === 'undefined') {
    return { left: 24, top: 80 };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardWidth = Math.min(POPUP_MAX_WIDTH, vw - VIEWPORT_MARGIN * 2);

  // On wide viewports when the right-hand Source Viewer Window is open, prefer keeping
  // the mini-modal cleanly to the left of the drawer so both remain 100% readable at once.
  const canSitLeftOfDrawer = drawerOpen && vw >= DRAWER_RESERVE_PX + cardWidth + VIEWPORT_MARGIN * 2;
  const maxRightEdge = canSitLeftOfDrawer
    ? vw - DRAWER_RESERVE_PX - 12
    : vw - VIEWPORT_MARGIN;

  if (!anchor) {
    const dockedLeft = canSitLeftOfDrawer
      ? Math.max(VIEWPORT_MARGIN, maxRightEdge - cardWidth)
      : Math.max(VIEWPORT_MARGIN, (vw - cardWidth) / 2);
    return {
      left: Math.round(dockedLeft),
      top: 76,
    };
  }

  if (vw < 768) {
    // On small screens, dock cleanly near top of viewport above the drawer so it never gets lost.
    return {
      left: VIEWPORT_MARGIN,
      top: 72,
    };
  }

  const preferredLeft = anchor.x - 28;
  const clampedLeft = Math.max(
    VIEWPORT_MARGIN,
    Math.min(preferredLeft, maxRightEdge - cardWidth),
  );

  // Prefer opening slightly below the click; flip above if near bottom edge.
  const spaceBelow = vh - anchor.y - 20;
  const preferredTop =
    spaceBelow >= POPUP_EST_HEIGHT
      ? anchor.y + 18
      : Math.max(72, anchor.y - POPUP_EST_HEIGHT - 14);
  const clampedTop = Math.max(
    72,
    Math.min(preferredTop, vh - POPUP_EST_HEIGHT - VIEWPORT_MARGIN),
  );

  return {
    left: Math.round(clampedLeft),
    top: Math.round(clampedTop),
  };
}

function getKindMeta(kind: CitationKind): { label: string; badgeClass: string } {
  switch (kind) {
    case 'benchmark':
      return {
        label: 'EXTERNAL BENCHMARK',
        badgeClass: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
      };
    case 'report':
      return {
        label: 'LOCAL AUDIT REPORT',
        badgeClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
      };
    case 'recommendation':
    default:
      return {
        label: 'FEDERAL DIRECTIVE',
        badgeClass: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
      };
  }
}

/**
 * Floating Direct Hyperlink Mini-Modal triggered simultaneously with the side-by-side
 * Source Viewer Window whenever any citation is clicked.
 *
 * CRITICAL: Renders a 100% normal HTML `<a href target="_blank" rel="noopener noreferrer">`
 * with ZERO `onContextMenu` hijacking and ZERO `preventDefault()` on click so users can
 * natively right-click to open in a new tab, copy link address, or click directly.
 */
export function HyperlinkModal() {
  const popup = useAppSelector((s) => s.hyperlinkPopup);
  const drawerOpen = useAppSelector((s) => s.citationDrawerOpen);
  const [copied, setCopied] = useState(false);
  const [coords, setCoords] = useState<PopupCoords>(() =>
    computeClampedPosition(popup?.anchor, drawerOpen),
  );

  useEffect(() => {
    setCopied(false);
    setCoords(computeClampedPosition(popup?.anchor, drawerOpen));
  }, [popup, drawerOpen]);

  useEffect(() => {
    if (!popup) return;
    const onResize = () => {
      setCoords(computeClampedPosition(popup.anchor, drawerOpen));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [popup, drawerOpen]);

  const resolvedUrl = popup ? withBase(popup.citation.url) : '';

  const handleCopy = async () => {
    if (!popup) return;
    const fullUrl =
      resolvedUrl.startsWith('/') && typeof window !== 'undefined'
        ? `${window.location.origin}${resolvedUrl}`
        : resolvedUrl;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted/non-secure context
    }
  };

  const kindMeta = popup ? getKindMeta(popup.citation.kind) : null;
  const popupKey = popup
    ? `${popup.citation.id}-${popup.anchor?.x ?? 'dock'}-${popup.anchor?.y ?? 'dock'}`
    : 'closed';

  return (
    <AnimatePresence mode="wait">
      {popup && kindMeta && (
        <motion.div
          key={popupKey}
          role="dialog"
          aria-label={`Direct source hyperlink for ${popup.citation.title}`}
          initial={{ opacity: 0, scale: 0.94, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 6 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          style={{
            left: coords.left,
            top: coords.top,
            width: `min(${POPUP_MAX_WIDTH}px, calc(100vw - 2rem))`,
          }}
          className="fixed z-50 rounded-xl border border-amber-400/40 bg-[#090f1a]/95 p-3.5 text-slate-100 shadow-[0_20px_55px_rgba(0,0,0,0.72)] backdrop-blur-xl"
        >
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span
                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${kindMeta.badgeClass}`}
                >
                  <Link2 className="h-2.5 w-2.5" aria-hidden="true" />
                  {popup.citation.recId ?? kindMeta.label}
                </span>
                <span className="truncate font-mono text-[10px] text-slate-400">
                  {popup.citation.agencyOrOrg}
                </span>
              </div>
              <p className="text-xs font-semibold leading-snug text-ivory line-clamp-2">
                {popup.citation.title}
              </p>
            </div>
            <button
              type="button"
              onClick={closeHyperlinkPopup}
              aria-label="Close direct link popup"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Explicit Right-Click / Native Link Instruction */}
          <p className="mt-2.5 text-[11px] font-medium text-amber-300/90 flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
            Right-click link below to open in new tab, or click directly
          </p>

          {/* 100% Native Untouched HTML Hyperlink — ZERO onContextMenu, ZERO preventDefault */}
          <div className="mt-1.5 rounded-lg border border-slate-700/80 bg-slate-950/90 px-2.5 py-2">
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-1.5 font-mono text-[11px] leading-relaxed text-amber-200 underline decoration-amber-400/60 underline-offset-2 hover:text-white hover:decoration-amber-300 break-all"
            >
              <ExternalLink
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400 group-hover:text-amber-200"
                aria-hidden="true"
              />
              <span>{resolvedUrl}</span>
            </a>
          </div>

          {/* Action Bar */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-200 hover:border-amber-400/50 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied URL</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                  <span>Copy URL</span>
                </>
              )}
            </button>

            {drawerOpen ? (
              <span className="font-mono text-[10px] text-emerald-400/90">
                Source window open →
              </span>
            ) : (
              <button
                type="button"
                onClick={() => openCitationDrawer(popup.citation)}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/50 px-2 py-1 font-mono text-[10px] font-medium text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-900/60 transition-colors cursor-pointer"
              >
                <PanelRightOpen className="h-3 w-3" />
                Open Source Window
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

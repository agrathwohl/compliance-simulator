import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowLeft, BookOpen, Compass, Database, Download, FileText } from 'lucide-react';
import { FirstPersonHouseCanvas, TacticalHud } from '@/components/fps';
import { CitationLink, CitationSystemRoot } from '@/components/citations';
import { Act7Survival } from '@/components/explorer';
import {
  Act1Awakening,
  Act2Kitchen,
  Act3Gauntlet,
  Act4Office,
  Act5Clinic,
  Act6Radar,
} from '@/components/chapters';
import { CHAPTERS } from '@/data/database';
import {
  getAppState,
  setActiveChapter,
  setFreeLookMode,
  setScrollProgress,
  useAppSelector,
} from '@/lib/appStore';
import { cn } from '@/lib/cn';
import { withBase } from '@/lib/paths';
import type { ChapterId } from '@/types';

gsap.registerPlugin(ScrollTrigger);

export function StoryExperience() {
  const storyRootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const activeChapter = useAppSelector((s) => s.activeChapter);
  const scrollProgress = useAppSelector((s) => s.scrollProgress);
  const freeLookMode = useAppSelector((s) => s.freeLookMode);

  // Sync GSAP + ScrollTrigger + Lenis (with prefers-reduced-motion fallback)
  useEffect(() => {
    const rootEl = storyRootRef.current;
    if (!rootEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.08,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
        prevent: (node) =>
          Boolean(
            node.closest?.(
              'aside[aria-label="In-App Source Viewer Window"], [data-lenis-prevent]',
            ),
          ),
      });
      lenisRef.current = lenis;

      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    let lastEmittedProgress = -1;

    const ctx = gsap.context(() => {
      // Master continuous scroll progress trigger feeding 3D camera & HUD telemetry
      ScrollTrigger.create({
        trigger: rootEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = Math.round(self.progress * 1000) / 1000;
          if (Math.abs(p - lastEmittedProgress) >= 0.002) {
            lastEmittedProgress = p;
            setScrollProgress(p, { syncChapter: false });
          }
        },
      });

      // Discrete per-chapter activation + automatic matching ToolSlotId (1–6) swap
      const sections = rootEl.querySelectorAll<HTMLElement>('[data-chapter]');
      sections.forEach((sec) => {
        const chapterId = sec.dataset.chapter as ChapterId | undefined;
        if (!chapterId) return;

        ScrollTrigger.create({
          trigger: sec,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => {
            setActiveChapter(chapterId, { syncTool: true, syncProgress: false });
          },
          onEnterBack: () => {
            setActiveChapter(chapterId, { syncTool: true, syncProgress: false });
          },
        });
      });
    }, rootEl);

    // Refresh ScrollTrigger once fonts/layout settle
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
      }
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  // Pause smooth scrolling only during Free-Look 3D exploration (keep left story scrollable beside non-modal Source Viewer)
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (freeLookMode) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [freeLookMode]);

  // Escape key returns to story from Free-Look mode (if no citation modal/drawer owns Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const st = getAppState();
      if (st.freeLookMode && !st.citationDrawerOpen && !st.hyperlinkPopup) {
        setFreeLookMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const jumpToChapter = (chapterId: ChapterId) => {
    const target = document.getElementById(chapterId);
    if (!target) return;

    if (freeLookMode) {
      setFreeLookMode(false);
    }

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.start();
      lenis.scrollTo(target, { offset: -96, duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative min-h-screen w-full text-[#f4f1ea]">
      {/* Fixed Full-Bleed Real-Time 3D First-Person House Viewport */}
      <FirstPersonHouseCanvas />

      {/* Subtle Left-Side Editorial Scrim — keeps right 3D house & held tool unobstructed */}
      <div
        aria-hidden="true"
        className={cn(
          'story-rail-vignette pointer-events-none fixed inset-0 z-10 transition-opacity duration-500',
          freeLookMode ? 'opacity-0' : 'opacity-100',
        )}
      />

      {/* Tactical First-Person Citizen HUD */}
      <TacticalHud />

      {/* Floating Return-to-Story Pill during Free-Look Counter-Strike House Exploration */}
      {freeLookMode && (
        <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 px-4">
          <button
            type="button"
            onClick={() => setFreeLookMode(false)}
            className="font-hud inline-flex items-center gap-2 rounded-full border border-amber-400/65 bg-slate-950/92 px-4 py-2 text-xs font-semibold tracking-wider text-amber-200 uppercase shadow-[0_14px_40px_rgba(0,0,0,0.82)] backdrop-blur-md transition-all hover:bg-amber-500/20 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-amber-400" />
            <span>Return to Story [Esc]</span>
          </button>
        </div>
      )}

      {/* Subtle Fixed Vertical Chapter Progress Rail (Desktop XL+) */}
      <nav
        aria-label="Story Acts Navigation"
        className={cn(
          'fixed top-1/2 left-3 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 transition-all duration-500 xl:flex',
          freeLookMode ? 'pointer-events-none opacity-0 -translate-x-3' : 'opacity-100',
        )}
      >
        <div className="hud-panel flex flex-col items-center gap-2 rounded-full px-1.5 py-3">
          {/* Continuous progress hairline */}
          <div className="relative h-14 w-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="w-full rounded-full bg-amber-400 transition-all duration-150"
              style={{ height: `${Math.max(6, Math.round(scrollProgress * 100))}%` }}
            />
          </div>

          <div className="flex flex-col items-center gap-1.5 pt-1">
            {CHAPTERS.map((ch) => {
              const isActive = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.id)}
                  title={`Act ${ch.actNumber}: ${ch.shortTitle}`}
                  aria-label={`Jump to Act ${ch.actNumber}: ${ch.shortTitle}`}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'font-hud group relative flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold transition-all cursor-pointer',
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.6)]'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100',
                  )}
                >
                  {ch.actNumber}
                  <span className="pointer-events-none absolute left-9 whitespace-nowrap rounded-md border border-slate-700/80 bg-slate-950/95 px-2.5 py-1 text-[10.5px] font-medium text-slate-200 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                    Act {ch.actNumber} · {ch.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Scrollable Narrative & Act VII Survival Console */}
      <main
        ref={storyRootRef}
        className={cn(
          'relative z-20 transition-all duration-500 ease-out',
          freeLookMode ? 'pointer-events-none opacity-0 -translate-x-5' : 'opacity-100 translate-x-0',
        )}
      >
        {/* Acts I–VI: Left-Rail Editorial Story Column over Live 3D House */}
        <div className="px-4 pt-28 pb-12 sm:px-6 md:px-8 lg:pl-10 lg:pr-0 xl:pl-16">
          <div className="w-full lg:w-[53%] xl:w-[50%] max-w-[43.5rem] space-y-6 sm:space-y-10">
            <Act1Awakening />
            <Act2Kitchen />
            <Act3Gauntlet />
            <Act4Office />
            <Act5Clinic />
            <Act6Radar />
          </div>
        </div>

        {/* Act VII: Full-Width Centered Interactive Survival Dashboard Deck */}
        <div className="relative z-20">
          <Act7Survival />
        </div>

        {/* Editorial Footer & Verifiable Primary Data Archive */}
        <footer className="relative z-20 px-4 pb-28 sm:px-6 lg:px-8">
          <div className="editorial-deck mx-auto max-w-6xl rounded-2xl p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-start">
              <div className="space-y-3">
                <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-amber-400 uppercase">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Open Audit Archive · 100% Reconciled Primary Corpus</span>
                </div>
                <h2 className="text-2xl text-[#f4f1ea] sm:text-3xl">
                  Inspect Every Record, Formula &amp; Federal Source Directly
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  Every hour, dollar, percentile, and contradiction in this interactive audit
                  reconciles to <span className="font-hud text-emerald-300">0.00h / $0</span>{' '}
                  variance across all 130 recommendations (version{' '}
                  <span className="font-hud">2026.12.07</span>) and 23 authoritative external U.S.
                  benchmarks. Download the raw JSON corpus or read the complete analytical reports
                  below.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <CitationLink id="report-main-analysis" variant="pill">
                    Life-Impact Synthesis
                  </CitationLink>
                  <CitationLink id="report-quant" variant="pill">
                    Quantitative Audit
                  </CitationLink>
                  <CitationLink id="report-benchmarks" variant="pill">
                    External Benchmarks
                  </CitationLink>
                  <CitationLink id="report-qualitative" variant="pill">
                    Qualitative &amp; Legal Audit
                  </CitationLink>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="font-hud text-[10.5px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  Direct Static Downloads &amp; Raw Files
                </div>
                <div className="grid gap-2">
                  <a
                    href={withBase('/data/federal-recommendations-db.json')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-subcard group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs transition-colors hover:border-amber-400/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <Database className="h-4 w-4 text-amber-400" />
                      <div>
                        <div className="font-semibold text-[#f4f1ea] group-hover:text-amber-200">
                          federal-recommendations-db.json
                        </div>
                        <div className="font-hud text-[10px] text-slate-400">
                          All 130 Records · Structured Schema · 100% Reconciled
                        </div>
                      </div>
                    </div>
                    <Download className="h-3.5 w-3.5 text-slate-400 group-hover:text-amber-300" />
                  </a>

                  <a
                    href={withBase('/docs/federal-recommendations-life-impact-analysis.md')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-subcard group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs transition-colors hover:border-sky-400/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="h-4 w-4 text-sky-400" />
                      <div>
                        <div className="font-semibold text-[#f4f1ea] group-hover:text-sky-200">
                          federal-recommendations-life-impact-analysis.md
                        </div>
                        <div className="font-hud text-[10px] text-slate-400">
                          Complete 13-Section Synthesis Report (Markdown)
                        </div>
                      </div>
                    </div>
                    <Download className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-300" />
                  </a>

                  <div className="grid grid-cols-3 gap-1.5">
                    <a
                      href={withBase('/docs/research/swarm_quant_report.md')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-subcard font-hud flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] text-slate-300 transition-colors hover:border-amber-400/40 hover:text-amber-200"
                    >
                      <FileText className="h-3 w-3 text-amber-400" />
                      <span>Quant MD</span>
                    </a>
                    <a
                      href={withBase('/docs/research/swarm_benchmarks_report.md')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-subcard font-hud flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] text-slate-300 transition-colors hover:border-sky-400/40 hover:text-sky-200"
                    >
                      <FileText className="h-3 w-3 text-sky-400" />
                      <span>Bench MD</span>
                    </a>
                    <a
                      href={withBase('/docs/research/swarm_qualitative_report.md')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-subcard font-hud flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] text-slate-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
                    >
                      <FileText className="h-3 w-3 text-emerald-400" />
                      <span>Qual MD</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Dual In-App Source Viewer Drawer + Native Right-Click Direct Hyperlink Popup */}
      <CitationSystemRoot />
    </div>
  );
}

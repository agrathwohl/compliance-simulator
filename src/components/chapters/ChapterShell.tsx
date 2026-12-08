import React from 'react';
import { Eye, Users, Wrench } from 'lucide-react';
import {
  PERSONA_META_MAP,
  getChapterMapForPersona,
  getToolSlotsForPersona,
} from '@/data/database';
import {
  openLaunchMenu,
  setActiveTool,
  setFreeLookMode,
  useAppStore,
} from '@/lib/appStore';
import { cn } from '@/lib/cn';
import type { ChapterId, ToolSlotId } from '@/types';

interface ChapterShellProps {
  chapterId: ChapterId;
  eyebrow: string;
  headline: React.ReactNode;
  lead?: string;
  accent?: 'amber' | 'emerald' | 'crimson' | 'cyan' | 'violet';
  toolSlot?: ToolSlotId;
  children: React.ReactNode;
  className?: string;
}

const ACCENT_STYLES: Record<
  NonNullable<ChapterShellProps['accent']>,
  {
    eyebrow: string;
    borderTop: string;
    dot: string;
    pillActive: string;
  }
> = {
  amber: {
    eyebrow: 'text-amber-400',
    borderTop: 'border-t-amber-400/70',
    dot: 'bg-amber-400',
    pillActive: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
  },
  emerald: {
    eyebrow: 'text-emerald-400',
    borderTop: 'border-t-emerald-400/70',
    dot: 'bg-emerald-400',
    pillActive: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
  },
  crimson: {
    eyebrow: 'text-rose-400',
    borderTop: 'border-t-rose-500/70',
    dot: 'bg-rose-500',
    pillActive: 'border-rose-500/50 bg-rose-500/15 text-rose-200',
  },
  cyan: {
    eyebrow: 'text-sky-400',
    borderTop: 'border-t-sky-400/70',
    dot: 'bg-sky-400',
    pillActive: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  },
  violet: {
    eyebrow: 'text-violet-300',
    borderTop: 'border-t-violet-400/70',
    dot: 'bg-violet-400',
    pillActive: 'border-violet-400/50 bg-violet-500/15 text-violet-200',
  },
};

export function ChapterShell({
  chapterId,
  eyebrow,
  headline,
  lead,
  accent = 'amber',
  toolSlot,
  children,
  className,
}: ChapterShellProps) {
  const { activeChapter, activeTool, persona, motherWorkMode } = useAppStore();
  const chapterMeta = getChapterMapForPersona(persona, motherWorkMode)[chapterId];
  const toolSlots = getToolSlotsForPersona(persona);
  const resolvedToolSlot = toolSlot ?? chapterMeta.defaultTool;
  const toolMeta =
    toolSlots.find((t) => t.slot === resolvedToolSlot) ?? toolSlots[0];
  const personaMeta = PERSONA_META_MAP[persona];
  const styles = ACCENT_STYLES[accent];
  const isCurrent = activeChapter === chapterId;
  const isToolEquipped = activeTool === resolvedToolSlot;

  return (
    <section
      id={chapterId}
      data-chapter={chapterId}
      aria-labelledby={`${chapterId}-heading`}
      className={cn('scroll-mt-28 py-10 sm:py-16 lg:py-20', className)}
    >
      <article
        className={cn(
          'editorial-card relative overflow-hidden rounded-2xl border-t-2 p-5 sm:p-7 md:p-8 transition-all duration-500',
          styles.borderTop,
          isCurrent
            ? 'ring-1 ring-white/10 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.88)]'
            : 'opacity-95',
        )}
      >
        {/* Subtle top tactical telemetry bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                styles.dot,
                isCurrent && 'animate-pulse-soft shadow-[0_0_10px_currentColor]',
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'font-hud text-[11px] font-semibold tracking-[0.18em] uppercase',
                styles.eyebrow,
              )}
            >
              Act {chapterMeta.actNumber} · {eyebrow}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => openLaunchMenu()}
              className="font-hud inline-flex items-center gap-1 rounded-md border border-slate-700/70 bg-slate-900/70 px-2 py-1 text-[10px] tracking-wider text-slate-300 uppercase transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
              title={`Active Role: ${personaMeta.name} — Click or press M to switch household`}
            >
              <Users className="h-3 w-3" style={{ color: personaMeta.accentHex }} />
              <span className="hidden sm:inline">{personaMeta.name}</span>
              <span className="text-slate-500">[M]</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool(resolvedToolSlot)}
              className={cn(
                'font-hud inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] tracking-wider uppercase transition-colors cursor-pointer',
                isToolEquipped
                  ? styles.pillActive
                  : 'border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-amber-400/50 hover:text-amber-200',
              )}
              title={toolMeta.hudActionHint}
            >
              <Wrench className="h-3 w-3" />
              <span>
                [{resolvedToolSlot}] {toolMeta.shortName}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFreeLookMode(true)}
              className="font-hud inline-flex items-center gap-1 rounded-md border border-slate-700/70 bg-slate-900/70 px-2 py-1 text-[10px] tracking-wider text-slate-300 uppercase transition-colors hover:border-sky-400/60 hover:text-sky-200 cursor-pointer"
              title="Inspect this 3D room in Counter-Strike style free-look (Press F)"
            >
              <Eye className="h-3 w-3" />
              <span>Inspect Room [F]</span>
            </button>
          </div>
        </div>

        {/* Display Headline */}
        <header className="mb-6 space-y-2.5">
          <h2
            id={`${chapterId}-heading`}
            className="text-3xl leading-[1.06] text-[#f4f1ea] sm:text-4xl md:text-[2.6rem]"
          >
            {headline}
          </h2>
          {lead && (
            <p className="text-sm font-medium leading-relaxed text-slate-300/90 sm:text-[15px]">
              {lead}
            </p>
          )}
        </header>

        {/* Narrative + Interactive Visual Content */}
        <div className="space-y-5 text-[15px] leading-[1.72] text-slate-200/95 sm:text-[15.5px]">
          {children}
        </div>
      </article>
    </section>
  );
}

interface StatChipProps {
  label: string;
  value: string;
  sub?: string;
  tone?: 'amber' | 'emerald' | 'crimson' | 'cyan' | 'violet' | 'slate';
}

const TONE_VALUE: Record<NonNullable<StatChipProps['tone']>, string> = {
  amber: 'text-amber-400',
  emerald: 'text-emerald-400',
  crimson: 'text-rose-400',
  cyan: 'text-sky-400',
  violet: 'text-violet-300',
  slate: 'text-slate-100',
};

export function TelemetryStatChip({ label, value, sub, tone = 'amber' }: StatChipProps) {
  return (
    <div className="editorial-subcard rounded-xl px-3.5 py-3">
      <div className="font-hud text-[10px] tracking-[0.14em] text-slate-400 uppercase">{label}</div>
      <div className={cn('font-hud mt-1 text-lg font-semibold sm:text-xl', TONE_VALUE[tone])}>
        {value}
      </div>
      {sub && <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{sub}</div>}
    </div>
  );
}

interface CalloutProps {
  title: string;
  tone?: 'amber' | 'crimson' | 'emerald' | 'cyan' | 'violet';
  children: React.ReactNode;
}

const CALLOUT_BORDER: Record<NonNullable<CalloutProps['tone']>, string> = {
  amber: 'border-l-amber-400 bg-amber-500/[0.06]',
  crimson: 'border-l-rose-500 bg-rose-500/[0.06]',
  emerald: 'border-l-emerald-400 bg-emerald-500/[0.06]',
  cyan: 'border-l-sky-400 bg-sky-500/[0.06]',
  violet: 'border-l-violet-400 bg-violet-500/[0.06]',
};

const CALLOUT_TITLE: Record<NonNullable<CalloutProps['tone']>, string> = {
  amber: 'text-amber-300',
  crimson: 'text-rose-300',
  emerald: 'text-emerald-300',
  cyan: 'text-sky-300',
  violet: 'text-violet-300',
};

export function NarrativeCallout({ title, tone = 'amber', children }: CalloutProps) {
  return (
    <aside
      className={cn(
        'rounded-r-xl border border-slate-700/40 border-l-2 px-4 py-3.5 text-sm leading-relaxed text-slate-200',
        CALLOUT_BORDER[tone],
      )}
    >
      <div
        className={cn(
          'font-hud mb-1 text-[11px] font-semibold tracking-[0.14em] uppercase',
          CALLOUT_TITLE[tone],
        )}
      >
        {title}
      </div>
      <div>{children}</div>
    </aside>
  );
}

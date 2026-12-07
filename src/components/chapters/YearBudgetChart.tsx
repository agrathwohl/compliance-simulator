import { useMemo, useState } from 'react';
import { Clock, Layers, Tv } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { cn } from '@/lib/cn';

type ScopeMode = 'all-130' | 'baseline-107';

interface SliceDef {
  id: string;
  label: string;
  shortLabel: string;
  hours: number;
  color: string;
  trackColor: string;
  description: string;
  citationId: string;
}

const TOTAL_YEAR_HRS = 8760;
const SLEEP_HRS = 2555;
const WORK_COMMUTE_HRS = 2250; // 2,000h FT W-2 + 250h commute
const NON_WORK_WAKING_POOL = 3955; // 8,760 - 2,555 - 2,250

const ATUS_GAPS = [
  {
    id: 'tv',
    label: 'Men’s Entire Annual TV Budget vs. Waking Compliance',
    actualLabel: '986–1,026h TV',
    actualHrs: 1006,
    targetAllHrs: 1167.54,
    targetBaseHrs: 1134.56,
    note: 'Waking compliance exceeds the average U.S. man’s entire annual television budget.',
    recIds: ['REC-004', 'REC-026', 'REC-001'],
  },
  {
    id: 'nutrition',
    label: 'Nutrition & Food Safety',
    actualLabel: '175–186h ATUS',
    actualHrs: 181,
    targetAllHrs: 336.58,
    targetBaseHrs: 336.58,
    note: 'REC-004 (273.75h) + REC-031 (60.83h) + REC-040 (2.00h) = 336.58h (~1.9× male baseline).',
    recIds: ['REC-004', 'REC-031', 'REC-040'],
  },
  {
    id: 'exercise',
    label: 'Sports, Exercise & Recreation',
    actualLabel: '131–157h ATUS',
    actualHrs: 144,
    targetAllHrs: 208.0,
    targetBaseHrs: 208.0,
    note: 'REC-001 (130h) + REC-002 (78h) = 208h (+91.25h REC-003 breaks) above all recreation combined.',
    recIds: ['REC-001', 'REC-002', 'REC-003'],
  },
  {
    id: 'social',
    label: 'Social & Civic Participation',
    actualLabel: '~190h ATUS',
    actualHrs: 190,
    targetAllHrs: 192.75,
    targetBaseHrs: 192.75,
    note: 'REC-026 (182.50h) + REC-039 + REC-087 + REC-125 + REC-126 = 192.75h; solo men must schedule externally.',
    recIds: ['REC-026', 'REC-039', 'REC-087', 'REC-125', 'REC-126'],
  },
];

export function YearBudgetChart() {
  const [scope, setScope] = useState<ScopeMode>('all-130');
  const [splitHabitual, setSplitHabitual] = useState<boolean>(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const wakingCompliance = scope === 'all-130' ? 1167.54 : 1134.56;
  const activeDedicated = scope === 'all-130' ? 942.8 : 909.82;
  const habitualIntegrated = 224.74;
  const residualFree = scope === 'all-130' ? 2787.46 : 2820.44;
  const committedTotal = SLEEP_HRS + WORK_COMMUTE_HRS + wakingCompliance;
  const committedPct = ((committedTotal / TOTAL_YEAR_HRS) * 100).toFixed(2);

  const slices: SliceDef[] = useMemo(() => {
    const base: SliceDef[] = [
      {
        id: 'sleep',
        label: 'Mandated Sleep (≥7h/night)',
        shortLabel: 'Sleep Floor',
        hours: SLEEP_HRS,
        color: '#6366f1',
        trackColor: 'bg-indigo-500',
        description: 'REC-021 biological floor: 7.00h/day (29.17% of the year). 39% of ages 45–64 fall short.',
        citationId: 'REC-021',
      },
      {
        id: 'work',
        label: 'Full-Time W-2 Work + Commute',
        shortLabel: 'Work + Commute',
        hours: WORK_COMMUTE_HRS,
        color: '#475569',
        trackColor: 'bg-slate-500',
        description: '2,000h W-2 career + 250h commute (tightly aligned with ACS 54.4 min/day round-trip).',
        citationId: 'bench-census-commute-2024',
      },
    ];

    if (splitHabitual) {
      base.push(
        {
          id: 'active-compliance',
          label: `Active Dedicated Compliance (${scope === 'all-130' ? '111' : '88'} recs)`,
          shortLabel: 'Active Compliance',
          hours: activeDedicated,
          color: '#f59e0b',
          trackColor: 'bg-amber-500',
          description: 'Dedicated self-execution, clinical appointments & contractor windows that cannot run passively.',
          citationId: 'report-quant',
        },
        {
          id: 'habitual-compliance',
          label: 'Habitual Integrated (18 universal recs)',
          shortLabel: 'Habitual Integrated',
          hours: habitualIntegrated,
          color: '#10b981',
          trackColor: 'bg-emerald-500',
          description: 'Concurrent habits (sedentary breaks REC-003, handwashing REC-025, defensive driving REC-107).',
          citationId: 'REC-003',
        },
      );
    } else {
      base.push({
        id: 'waking-compliance',
        label: `Total Waking Compliance (${scope === 'all-130' ? '129' : '106'} waking recs)`,
        shortLabel: 'Waking Compliance',
        hours: wakingCompliance,
        color: '#f59e0b',
        trackColor: 'bg-amber-500',
        description: `${(wakingCompliance / 52).toFixed(2)} hrs/wk (${((wakingCompliance / NON_WORK_WAKING_POOL) * 100).toFixed(2)}% of your 3,955h non-work waking pool).`,
        citationId: 'report-main-analysis',
      });
    }

    base.push({
      id: 'residual',
      label: 'Residual Free Time (Everything Else in Life)',
      shortLabel: 'Residual Free',
      hours: residualFree,
      color: '#1e293b',
      trackColor: 'bg-slate-700',
      description: 'Must cover eating meals, showering, laundry, cleaning, mowing, errands, repairs & decompression.',
      citationId: 'bench-bls-atus-2024',
    });

    return base;
  }, [scope, splitHabitual, activeDedicated, wakingCompliance, residualFree]);

  // SVG Donut Geometry
  const radius = 74;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;

  const arcSegments = useMemo(() => {
    let offset = 0;
    return slices.map((s) => {
      const frac = s.hours / TOTAL_YEAR_HRS;
      const len = frac * circumference;
      const seg = { ...s, frac, len, dashOffset: -offset };
      offset += len;
      return seg;
    });
  }, [slices, circumference]);

  const activeSlice =
    arcSegments.find((s) => s.id === hoveredId) ??
    arcSegments.find((s) => s.id === (splitHabitual ? 'active-compliance' : 'waking-compliance')) ??
    arcSegments[0];

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-5">
      {/* Header + Scope Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Clock className="h-3.5 w-3.5" />
            <span>Interactive 8,760-Hour Year Decomposition</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Hover or tap any slice to inspect annual, weekly, and daily calendar absorption.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div
            role="group"
            aria-label="Compliance Scope"
            className="inline-flex rounded-lg border border-slate-700/70 bg-slate-950/80 p-0.5"
          >
            <button
              type="button"
              onClick={() => setScope('all-130')}
              className={cn(
                'font-hud rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                scope === 'all-130'
                  ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              All 130 (1,167.54h)
            </button>
            <button
              type="button"
              onClick={() => setScope('baseline-107')}
              className={cn(
                'font-hud rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                scope === 'baseline-107'
                  ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              Baseline 107 (1,134.56h)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSplitHabitual((v) => !v)}
            className={cn(
              'font-hud inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-colors cursor-pointer',
              splitHabitual
                ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                : 'border-slate-700/70 bg-slate-950/70 text-slate-400 hover:text-slate-200',
            )}
          >
            <Layers className="h-3 w-3" />
            <span>{splitHabitual ? 'Active / Habitual Split' : 'Combined Waking'}</span>
          </button>
        </div>
      </div>

      {/* Radial Clock + Interactive Breakdown */}
      <div className="grid gap-5 md:grid-cols-[200px_1fr] md:items-center">
        {/* Animated SVG Radial Clock */}
        <div className="relative mx-auto flex h-[196px] w-[196px] items-center justify-center">
          <svg
            viewBox="0 0 190 190"
            className="h-full w-full -rotate-90 overflow-visible"
            role="img"
            aria-label={`8,760-hour year chart: ${committedPct}% pre-committed`}
          >
            <circle
              cx="95"
              cy="95"
              r={radius}
              fill="none"
              stroke="rgba(30, 41, 59, 0.7)"
              strokeWidth={strokeWidth}
            />
            {arcSegments.map((seg) => {
              const isHighlighted = activeSlice.id === seg.id;
              return (
                <circle
                  key={seg.id}
                  cx="95"
                  cy="95"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHighlighted ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${Math.max(0, seg.len - 2)} ${circumference}`}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-500 ease-out cursor-pointer"
                  style={{
                    opacity: hoveredId && !isHighlighted ? 0.45 : 1,
                    filter: isHighlighted ? `drop-shadow(0 0 8px ${seg.color}66)` : 'none',
                  }}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setHoveredId(seg.id)}
                />
              );
            })}
          </svg>

          {/* Center Telemetry Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-hud text-[9.5px] tracking-[0.16em] text-slate-400 uppercase">
              Pre-Committed
            </span>
            <span className="font-hud text-2xl font-bold text-[#f4f1ea]">{committedPct}%</span>
            <span className="font-hud text-[10px] text-amber-300">
              {wakingCompliance.toFixed(2)}h waking
            </span>
            <span className="font-hud text-[9.5px] text-slate-400">
              {(wakingCompliance / 52).toFixed(2)}h/wk
            </span>
          </div>
        </div>

        {/* Stacked Linear Bar + Interactive Legend */}
        <div className="space-y-3">
          {/* Proportional Full-Year Stacked Bar */}
          <div className="space-y-1.5">
            <div className="font-hud flex items-center justify-between text-[10px] text-slate-400 uppercase">
              <span>0h · Jan 1</span>
              <span>8,760.00 Total Hours</span>
              <span>Dec 31</span>
            </div>
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-700/60">
              {arcSegments.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  aria-label={`${seg.label}: ${seg.hours.toFixed(2)} hours`}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setHoveredId(seg.id)}
                  className="h-full transition-all duration-500 cursor-pointer first:rounded-l-full last:rounded-r-full"
                  style={{
                    width: `${seg.frac * 100}%`,
                    backgroundColor: seg.color,
                    opacity: hoveredId && hoveredId !== seg.id ? 0.45 : 1,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Slice Rows */}
          <div className="space-y-1.5">
            {arcSegments.map((seg) => {
              const isSelected = activeSlice.id === seg.id;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setHoveredId(seg.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors cursor-pointer',
                    isSelected
                      ? 'border-amber-400/40 bg-slate-900/90'
                      : 'border-transparent bg-slate-950/40 hover:border-slate-700/60',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="truncate text-xs font-medium text-slate-200">{seg.label}</span>
                  </div>
                  <div className="font-hud flex shrink-0 items-center gap-2.5 text-[11px]">
                    <span className="font-semibold text-[#f4f1ea]">{seg.hours.toFixed(2)}h</span>
                    <span className="w-12 text-right text-slate-400">
                      {(seg.frac * 100).toFixed(1)}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Slice Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/50 bg-slate-950/75 px-3.5 py-2.5 text-xs">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeSlice.color }}
            />
            <span className="font-semibold text-slate-100">{activeSlice.label}</span>
            <span className="font-hud text-amber-300">
              ({(activeSlice.hours / 52).toFixed(2)}h/wk · {(activeSlice.hours / 365).toFixed(2)}h/day)
            </span>
          </div>
          <p className="text-slate-400">{activeSlice.description}</p>
        </div>
        <CitationLink id={activeSlice.citationId} variant="pill">
          Inspect Source
        </CitationLink>
      </div>

      {/* ATUS Male Reality Comparison */}
      <div className="space-y-3 border-t border-slate-700/40 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-sky-400 uppercase">
            <Tv className="h-3.5 w-3.5" />
            <span>Reality Check: Federal Targets vs. Actual U.S. Men (BLS ATUS)</span>
          </div>
          <CitationLink id="bench-bls-atus-2024" variant="badge">
            BLS ATUS 2023–24
          </CitationLink>
        </div>

        <div className="space-y-3">
          {ATUS_GAPS.map((item) => {
            const target = scope === 'all-130' ? item.targetAllHrs : item.targetBaseHrs;
            const isHeroRow = item.id === 'tv';
            const scaleMax = isHeroRow ? 1250 : 400;
            const actualPct = Math.min(100, (item.actualHrs / scaleMax) * 100);
            const targetPct = Math.min(100, (target / scaleMax) * 100);

            return (
              <div
                key={item.id}
                className={cn(
                  'rounded-xl border px-3 py-2.5',
                  isHeroRow
                    ? 'border-amber-500/35 bg-amber-500/[0.05]'
                    : 'border-slate-800/80 bg-slate-950/50',
                )}
              >
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1 text-xs">
                  <span className="font-medium text-slate-200">{item.label}</span>
                  <div className="font-hud flex items-center gap-2 text-[11px]">
                    <span className="text-sky-300">{item.actualLabel}</span>
                    <span className="text-slate-600">vs.</span>
                    <span className="font-semibold text-amber-300">{target.toFixed(2)}h target</span>
                  </div>
                </div>

                {/* Dual comparison bars */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-hud w-14 text-[9.5px] text-sky-400 uppercase">Actual</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900">
                      <div
                        className="h-full rounded-full bg-sky-400/80 transition-all duration-500"
                        style={{ width: `${actualPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-hud w-14 text-[9.5px] text-amber-400 uppercase">Federal</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          isHeroRow ? 'bg-rose-500' : 'bg-amber-400',
                        )}
                        style={{ width: `${Math.max(4, targetPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>{item.note}</span>
                  <div className="flex flex-wrap gap-1">
                    {item.recIds.map((rid) => (
                      <CitationLink key={rid} id={rid} variant="badge" />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="font-hud text-[11px] text-slate-400">
          Conditional delta: all 23 conditional directives add just{' '}
          <span className="text-amber-300">32.98 hrs/yr</span> (5.42 min/day, 2.82% of waking time) —{' '}
          <span className="text-slate-200">97.18%</span> of the time toll is locked into the 107-record universal+age baseline.
        </p>
      </div>
    </div>
  );
}

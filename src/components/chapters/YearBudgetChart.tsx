import { useEffect, useMemo, useState } from 'react';
import { Clock, Layers, Tv, Users } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { getTimeUseGapsForPersona } from '@/data/benchmarks';
import {
  PERSONA_META_MAP,
  getCombinedHouseholdSummary,
  getPersonaSummary,
} from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { cn } from '@/lib/cn';

type ScopeMode = 'all' | 'baseline';
type ViewMode = 'individual' | 'couple';

interface SliceDef {
  id: string;
  label: string;
  shortLabel: string;
  hours: number;
  color: string;
  description: string;
  citationId: string;
}

const SINGLE_YEAR_HRS = 8760;
const COUPLE_YEAR_HRS = 17520;
const SLEEP_SINGLE_HRS = 2555;
const FT_WORK_COMMUTE_HRS = 2250; // 2,000h FT W-2 + 250h commute
const PT_MOTHER_WORK_COMMUTE_HRS = 1165; // 1,040h paid (20h/wk) + 125h commute

export function YearBudgetChart() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPt = isMarried && motherWorkMode === 'part-time';

  const [scope, setScope] = useState<ScopeMode>('all');
  const [splitHabitual, setSplitHabitual] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<ViewMode>('individual');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Reset couple view cleanly when switching to a solo persona
  useEffect(() => {
    if (!isMarried && viewMode === 'couple') {
      setViewMode('individual');
    }
  }, [isMarried, viewMode]);

  const personaMeta = PERSONA_META_MAP[persona];
  const summary = getPersonaSummary(persona, motherWorkMode);
  const combined = getCombinedHouseholdSummary(motherWorkMode);
  const atusGaps = useMemo(
    () => getTimeUseGapsForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );

  const effectiveView: ViewMode = isMarried ? viewMode : 'individual';

  const metrics = useMemo(() => {
    if (effectiveView === 'couple') {
      const block =
        scope === 'all'
          ? combined.overall_all_records
          : combined.universal_plus_age_subset_baseline;
      const sleepHrs = block.combined_adult_sleep_hrs; // 5,110
      const workCommuteHrs =
        FT_WORK_COMMUTE_HRS + (isPt ? PT_MOTHER_WORK_COMMUTE_HRS : 0);
      const wakingCompliance = block.combined_adult_waking_hrs;
      const activeDedicated = block.combined_adult_active_dedicated_hrs;
      const habitualIntegrated = block.combined_adult_habitual_integrated_hrs;
      const nonWorkPool = COUPLE_YEAR_HRS - sleepHrs - workCommuteHrs;
      const residualFree = Math.max(0, nonWorkPool - wakingCompliance);
      const committedTotal = sleepHrs + workCommuteHrs + wakingCompliance;
      const conditionalDelta =
        combined.overall_all_records.combined_adult_waking_hrs -
        combined.universal_plus_age_subset_baseline.combined_adult_waking_hrs;
      const conditionalCount =
        combined.overall_all_records.unique_active_record_count -
        combined.universal_plus_age_subset_baseline.unique_active_record_count;

      return {
        totalYearHrs: COUPLE_YEAR_HRS,
        sleepHrs,
        workCommuteHrs,
        workLabel: isPt
          ? 'Combined Paid Work + Commute (Father FT 2,250h + Mother PT 1,165h)'
          : 'Breadwinner FT W-2 Work + Commute (2,000h + 250h · SAHM 0h)',
        workDesc: isPt
          ? 'Father FT (2,000h + 250h commute) + Mother Part-Time (1,040h paid + 125h commute) = 3,415h/yr.'
          : 'Father full-time W-2 (2,000h + 250h commute); Stay-at-Home Mother holds 0h paid W-2 constraint.',
        wakingCompliance,
        activeDedicated,
        habitualIntegrated,
        nonWorkPool,
        residualFree,
        committedTotal,
        committedPct: ((committedTotal / COUPLE_YEAR_HRS) * 100).toFixed(2),
        allRecCount: combined.overall_all_records.unique_active_record_count,
        baseRecCount: combined.universal_plus_age_subset_baseline.unique_active_record_count,
        allWakingHrs: combined.overall_all_records.combined_adult_waking_hrs,
        baseWakingHrs: combined.universal_plus_age_subset_baseline.combined_adult_waking_hrs,
        conditionalDelta,
        conditionalCount,
        fatherHrs: block.father_waking_hrs,
        motherHrs: block.mother_waking_hrs,
        fatherSharePct: block.father_waking_share_pct,
        motherSharePct: block.mother_waking_share_pct,
      };
    }

    const block =
      scope === 'all'
        ? summary.overall_all_records
        : summary.universal_plus_age_subset_baseline;
    const sleepHrs = SLEEP_SINGLE_HRS;
    const workCommuteHrs =
      persona === 'married-mother'
        ? isPt
          ? PT_MOTHER_WORK_COMMUTE_HRS
          : 0
        : FT_WORK_COMMUTE_HRS;
    const wakingCompliance = block.waking_annual_hrs;
    const activeDedicated = block.active_dedicated_waking_hrs;
    const habitualIntegrated = block.habitual_integrated_waking_hrs;
    const nonWorkPool = SINGLE_YEAR_HRS - sleepHrs - workCommuteHrs;
    const residualFree = Math.max(0, nonWorkPool - wakingCompliance);
    const committedTotal = sleepHrs + workCommuteHrs + wakingCompliance;
    const conditionalDelta =
      summary.overall_all_records.waking_annual_hrs -
      summary.universal_plus_age_subset_baseline.waking_annual_hrs;
    const conditionalCount =
      summary.overall_all_records.record_count -
      summary.universal_plus_age_subset_baseline.record_count;

    return {
      totalYearHrs: SINGLE_YEAR_HRS,
      sleepHrs,
      workCommuteHrs,
      workLabel:
        persona === 'married-mother'
          ? isPt
            ? 'Part-Time W-2 Work + Commute (1,040h + 125h)'
            : 'Paid W-2 Work + Commute (SAHM: 0h)'
          : 'Full-Time W-2 Work + Commute (2,000h + 250h)',
      workDesc:
        persona === 'married-mother'
          ? isPt
            ? '20 hrs/wk part-time W-2 job (1,040h paid + 125h commute = 1,165h/yr) earning ~$22,984 median.'
            : '0h paid W-2 work — freeing 6,205h waking pool, yet absorbing 77.8% of household unpaid labor.'
          : '2,000h W-2 career + 250h commute (tightly aligned with ACS 54.4 min/day round-trip).',
      wakingCompliance,
      activeDedicated,
      habitualIntegrated,
      nonWorkPool,
      residualFree,
      committedTotal,
      committedPct: ((committedTotal / SINGLE_YEAR_HRS) * 100).toFixed(2),
      allRecCount: summary.overall_all_records.record_count,
      baseRecCount: summary.universal_plus_age_subset_baseline.record_count,
      allWakingHrs: summary.overall_all_records.waking_annual_hrs,
      baseWakingHrs: summary.universal_plus_age_subset_baseline.waking_annual_hrs,
      conditionalDelta,
      conditionalCount,
      fatherHrs: 0,
      motherHrs: 0,
      fatherSharePct: 0,
      motherSharePct: 0,
    };
  }, [effectiveView, scope, summary, combined, persona, isPt]);

  const slices: SliceDef[] = useMemo(() => {
    const base: SliceDef[] = [
      {
        id: 'sleep',
        label:
          effectiveView === 'couple'
            ? 'Combined Adult Sleep Floor (2 × 2,555h)'
            : 'Mandated Sleep (≥7h/night)',
        shortLabel: 'Sleep Floor',
        hours: metrics.sleepHrs,
        color: '#6366f1',
        description:
          effectiveView === 'couple'
            ? 'REC-021 biological floor for two adults: 5,110.00h/yr (29.17% of the couple’s 17,520h year).'
            : 'REC-021 biological floor: 7.00h/day (29.17% of the year). 39% of ages 45–64 fall short.',
        citationId: 'REC-021',
      },
    ];

    if (metrics.workCommuteHrs > 0) {
      base.push({
        id: 'work',
        label: metrics.workLabel,
        shortLabel: 'Work + Commute',
        hours: metrics.workCommuteHrs,
        color: '#475569',
        description: metrics.workDesc,
        citationId: 'bench-census-commute-2024',
      });
    }

    const activeRecCount = scope === 'all' ? metrics.allRecCount : metrics.baseRecCount;

    if (splitHabitual) {
      base.push(
        {
          id: 'active-compliance',
          label:
            effectiveView === 'couple'
              ? `Active Dedicated Couple Compliance (${activeRecCount} recs)`
              : `Active Dedicated Compliance (${activeRecCount} recs)`,
          shortLabel: 'Active Compliance',
          hours: metrics.activeDedicated,
          color: personaMeta.accentHex,
          description:
            'Dedicated self-execution, clinical appointments, parenting & contractor windows that cannot run passively.',
          citationId: isMarried ? 'report-family-synthesis' : 'report-quant',
        },
        {
          id: 'habitual-compliance',
          label: 'Habitual Integrated Directives',
          shortLabel: 'Habitual Integrated',
          hours: metrics.habitualIntegrated,
          color: '#10b981',
          description:
            'Concurrent habits (sedentary breaks REC-003, handwashing REC-025, defensive driving REC-107, booster checks).',
          citationId: 'REC-003',
        },
      );
    } else {
      base.push({
        id: 'waking-compliance',
        label:
          effectiveView === 'couple'
            ? `Combined Adult Waking Compliance (${activeRecCount} unique recs)`
            : `Total Waking Compliance (${activeRecCount} recs)`,
        shortLabel: 'Waking Compliance',
        hours: metrics.wakingCompliance,
        color: personaMeta.accentHex,
        description: `${(metrics.wakingCompliance / 52).toFixed(2)} hrs/wk (${((metrics.wakingCompliance / metrics.nonWorkPool) * 100).toFixed(2)}% of your ${metrics.nonWorkPool.toLocaleString()}h non-work waking pool).`,
        citationId: isMarried ? 'report-family-synthesis' : 'report-main-analysis',
      });
    }

    base.push({
      id: 'residual',
      label:
        effectiveView === 'couple'
          ? 'Residual Couple Free Time (Everything Else in Family Life)'
          : 'Residual Free Time (Everything Else in Life)',
      shortLabel: 'Residual Free',
      hours: metrics.residualFree,
      color: '#1e293b',
      description: isMarried
        ? 'Must still cover eating, showering, 4-person laundry, housecleaning, mowing, unscheduled repairs & 3,651h combined secondary childcare.'
        : 'Must cover eating meals, showering, laundry, housecleaning, mowing, errands, repairs & decompression.',
      citationId: isMarried ? 'bench-family-atus-parents' : 'bench-bls-atus-2024',
    });

    return base;
  }, [effectiveView, metrics, splitHabitual, scope, personaMeta.accentHex, isMarried]);

  // SVG Donut Geometry
  const radius = 74;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;

  const arcSegments = useMemo(() => {
    let offset = 0;
    return slices.map((s) => {
      const frac = s.hours / metrics.totalYearHrs;
      const len = frac * circumference;
      const seg = { ...s, frac, len, dashOffset: -offset };
      offset += len;
      return seg;
    });
  }, [slices, circumference, metrics.totalYearHrs]);

  const activeSlice =
    arcSegments.find((s) => s.id === hoveredId) ??
    arcSegments.find((s) => s.id === (splitHabitual ? 'active-compliance' : 'waking-compliance')) ??
    arcSegments[0];

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-5">
      {/* Header + View & Scope Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Clock className="h-3.5 w-3.5" />
            <span>
              Interactive {metrics.totalYearHrs.toLocaleString()}-Hour{' '}
              {effectiveView === 'couple' ? 'Couple Combined' : personaMeta.name} Year Decomposition
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Hover or tap any slice to inspect annual, weekly, and daily calendar absorption.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isMarried && (
            <div
              role="group"
              aria-label="Individual vs Couple View"
              className="inline-flex rounded-lg border border-sky-500/40 bg-slate-950/85 p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('individual')}
                className={cn(
                  'font-hud rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                  effectiveView === 'individual'
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {persona === 'married-father' ? 'Father (8,760h)' : 'Mother (8,760h)'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('couple')}
                className={cn(
                  'font-hud inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                  effectiveView === 'couple'
                    ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                <Users className="h-3 w-3" />
                <span>Couple Combined (17,520h)</span>
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Compliance Scope"
            className="inline-flex rounded-lg border border-slate-700/70 bg-slate-950/80 p-0.5"
          >
            <button
              type="button"
              onClick={() => setScope('all')}
              className={cn(
                'font-hud rounded-md px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                scope === 'all'
                  ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              All {metrics.allRecCount} ({metrics.allWakingHrs.toFixed(1)}h)
            </button>
            <button
              type="button"
              onClick={() => setScope('baseline')}
              className={cn(
                'font-hud rounded-md px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                scope === 'baseline'
                  ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              Base {metrics.baseRecCount} ({metrics.baseWakingHrs.toFixed(1)}h)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSplitHabitual((v) => !v)}
            className={cn(
              'font-hud inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10.5px] transition-colors cursor-pointer',
              splitHabitual
                ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                : 'border-slate-700/70 bg-slate-950/70 text-slate-400 hover:text-slate-200',
            )}
          >
            <Layers className="h-3 w-3" />
            <span>{splitHabitual ? 'Active / Habitual' : 'Combined Waking'}</span>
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
            aria-label={`${metrics.totalYearHrs.toLocaleString()}-hour year chart: ${metrics.committedPct}% pre-committed`}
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
            <span className="font-hud text-2xl font-bold text-[#f4f1ea]">
              {metrics.committedPct}%
            </span>
            <span className="font-hud text-[10px] text-amber-300">
              {metrics.wakingCompliance.toFixed(2)}h waking
            </span>
            <span className="font-hud text-[9.5px] text-slate-400">
              {(metrics.wakingCompliance / 52).toFixed(2)}h/wk
            </span>
          </div>
        </div>

        {/* Stacked Linear Bar + Interactive Legend */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="font-hud flex items-center justify-between text-[10px] text-slate-400 uppercase">
              <span>0h · Jan 1</span>
              <span>{metrics.totalYearHrs.toLocaleString()}.00 Total Hours</span>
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

      {/* Couple Combined Spousal Split Bar (when Couple View is active) */}
      {effectiveView === 'couple' && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.05] px-3.5 py-2.5 space-y-2">
          <div className="font-hud flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
            <span className="font-semibold tracking-wider text-emerald-300 uppercase">
              Couple Spousal Split ({isPt ? 'Part-Time Mother Mode' : 'SAHM Mode'})
            </span>
            <span className="text-slate-300">
              <strong className="text-sky-300">
                Father {metrics.fatherHrs.toFixed(2)}h ({metrics.fatherSharePct.toFixed(1)}%)
              </strong>{' '}
              +{' '}
              <strong className="text-emerald-300">
                Mother {metrics.motherHrs.toFixed(2)}h ({metrics.motherSharePct.toFixed(1)}%)
              </strong>{' '}
              = <strong className="text-amber-300">{(metrics.wakingCompliance / 52).toFixed(2)}h/wk</strong>
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
            <div
              className="h-full bg-sky-400 transition-all duration-500"
              style={{ width: `${metrics.fatherSharePct}%` }}
            />
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${metrics.motherSharePct}%` }}
            />
          </div>
        </div>
      )}

      {/* Active Slice Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/50 bg-slate-950/75 px-3.5 py-2.5 text-xs">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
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

      {/* Persona-Aware BLS ATUS Reality Comparison */}
      <div className="space-y-3 border-t border-slate-700/40 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-sky-400 uppercase">
            <Tv className="h-3.5 w-3.5" />
            <span>Reality Check: Federal Targets vs. Actual {personaMeta.name} (BLS ATUS)</span>
          </div>
          <CitationLink
            id={persona === 'single-male' ? 'bench-bls-atus-2024' : 'bench-family-atus-parents'}
            variant="badge"
          >
            {persona === 'single-male' ? 'BLS ATUS 2023–24' : 'BLS ATUS Parents'}
          </CitationLink>
        </div>

        <div className="space-y-3">
          {atusGaps.map((item) => {
            const isHeroRow = item.id.includes('tv-buffer');
            const scaleMax = Math.max(item.actualAnnualHrsMid, item.targetAnnualHrs, 100) * 1.12;
            const actualPct = Math.min(100, (item.actualAnnualHrsMid / scaleMax) * 100);
            const targetPct = Math.min(100, (item.targetAnnualHrs / scaleMax) * 100);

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
                  <span className="font-medium text-slate-200">{item.domain}</span>
                  <div className="font-hud flex items-center gap-2 text-[11px]">
                    <span className="text-sky-300">{item.actualAnnualHrsLabel}</span>
                    <span className="text-slate-600">vs.</span>
                    <span className="font-semibold text-amber-300">
                      {item.targetAnnualHrs.toFixed(2)}h target
                    </span>
                  </div>
                </div>

                {/* Dual comparison bars */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-hud w-14 text-[9.5px] text-sky-400 uppercase">Actual</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900">
                      <div
                        className="h-full rounded-full bg-sky-400/80 transition-all duration-500"
                        style={{ width: `${Math.max(3, actualPct)}%` }}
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
                  <span>{item.gapSummary}</span>
                  <div className="flex flex-wrap gap-1">
                    {item.targetRecIds.slice(0, 5).map((rid) => (
                      <CitationLink key={rid} id={rid} variant="badge" />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="font-hud text-[11px] text-slate-400">
          Conditional delta: all {metrics.conditionalCount} conditional directives add just{' '}
          <span className="text-amber-300">{metrics.conditionalDelta.toFixed(2)} hrs/yr</span> (
          {((metrics.conditionalDelta / metrics.allWakingHrs) * 100).toFixed(2)}% of waking time) —{' '}
          <span className="text-slate-200">
            {((metrics.baseWakingHrs / metrics.allWakingHrs) * 100).toFixed(2)}%
          </span>{' '}
          of the time toll is locked into the {metrics.baseRecCount}-record universal+age baseline.
        </p>
      </div>
    </div>
  );
}

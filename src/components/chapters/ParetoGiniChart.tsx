import { useMemo, useState } from 'react';
import { BarChart3, CalendarClock, ChevronDown, ChevronUp, DollarSign, Timer } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  PERSONA_META_MAP,
  getPersonaSummary,
  getRecommendationsForPersona,
  getTopCostForPersona,
  getTopTimeForPersona,
} from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { cn } from '@/lib/cn';

type ParetoMode = 'time' | 'cost';

function computeGini(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const total = sorted.reduce((acc, v) => acc + v, 0);
  if (n === 0 || total === 0) return 0;
  let weightedSum = 0;
  for (let i = 0; i < n; i++) {
    weightedSum += (2 * (i + 1) - n - 1) * sorted[i];
  }
  return weightedSum / (n * total);
}

export function ParetoGiniChart() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const [mode, setMode] = useState<ParetoMode>('time');
  const [showAll20, setShowAll20] = useState<boolean>(false);

  const personaMeta = PERSONA_META_MAP[persona];

  const computed = useMemo(() => {
    const allRecs = getRecommendationsForPersona(persona, motherWorkMode);
    const summary = getPersonaSummary(persona, motherWorkMode);
    const wakingRecs = allRecs.filter((r) => r.time.mode !== 'biological_sleep');
    const totalWakingHrs = summary.overall_all_records.waking_annual_hrs;
    const totalAnnualUsd = summary.overall_all_records.est_annual_usd;

    const timeGini = computeGini(wakingRecs.map((r) => r.annual_hrs));
    const costGini = computeGini(allRecs.map((r) => r.est_annual_usd));

    const top20Time = getTopTimeForPersona(persona, motherWorkMode, 20);
    const top20Cost = getTopCostForPersona(persona, motherWorkMode, 20);

    // Find exact 80% cliff across full sorted arrays
    const sortedWaking = [...wakingRecs].sort(
      (a, b) => b.annual_hrs - a.annual_hrs || a.id.localeCompare(b.id),
    );
    let runTime = 0;
    let timeCliffRank = 12;
    let timeCliffPct = 80;
    let timeCliffHrs = 0;
    for (let i = 0; i < sortedWaking.length; i++) {
      runTime += sortedWaking[i].annual_hrs;
      if (runTime / totalWakingHrs >= 0.8) {
        timeCliffRank = i + 1;
        timeCliffPct = (runTime / totalWakingHrs) * 100;
        timeCliffHrs = runTime;
        break;
      }
    }

    const sortedCost = [...allRecs].sort(
      (a, b) => b.est_annual_usd - a.est_annual_usd || a.id.localeCompare(b.id),
    );
    let runCost = 0;
    let costCliffRank = 17;
    let costCliffPct = 80;
    for (let i = 0; i < sortedCost.length; i++) {
      runCost += sortedCost[i].est_annual_usd;
      if (runCost / Math.max(1, totalAnnualUsd) >= 0.8) {
        costCliffRank = i + 1;
        costCliffPct = (runCost / Math.max(1, totalAnnualUsd)) * 100;
        break;
      }
    }

    const top3TimeHrs = sortedWaking.slice(0, 3).reduce((acc, r) => acc + r.annual_hrs, 0);
    const top20TimeHrs = top20Time.reduce((acc, r) => acc + r.annual_hrs, 0);
    const top20CostUsd = top20Cost.reduce((acc, r) => acc + r.est_annual_usd, 0);
    const zeroCostCount = allRecs.filter((r) => r.est_annual_usd === 0).length;
    const highTierRecs = allRecs.filter((r) => r.implications.cost_tier === 'high');
    const highTierUsd = highTierRecs.reduce((acc, r) => acc + r.est_annual_usd, 0);

    // Episodic (non-daily, non-weekly) fragmentation metrics
    const dailyWeeklyCount = allRecs.filter(
      (r) => r.time.cadence === 'daily' || r.time.cadence === 'weekly',
    ).length;
    const dailyWeeklyWakingHrs = wakingRecs
      .filter((r) => r.time.cadence === 'daily' || r.time.cadence === 'weekly')
      .reduce((acc, r) => acc + r.annual_hrs, 0);
    const episodicRecs = allRecs.filter(
      (r) => r.time.cadence !== 'daily' && r.time.cadence !== 'weekly',
    );
    const episodicHrs = episodicRecs.reduce((acc, r) => acc + r.annual_hrs, 0);
    const episodicTriggers = episodicRecs.reduce((acc, r) => acc + r.occurrences_per_yr, 0);
    const episodicUsd = episodicRecs.reduce((acc, r) => acc + r.est_annual_usd, 0);
    const totalLegalCount = allRecs.filter(
      (r) =>
        r.classification.binding_status === 'statutory_mandatory' ||
        r.classification.binding_status === 'regulatory_conditional_mandatory',
    ).length;
    const episodicLegalCount = episodicRecs.filter(
      (r) =>
        r.classification.binding_status === 'statutory_mandatory' ||
        r.classification.binding_status === 'regulatory_conditional_mandatory',
    ).length;

    const source = mode === 'time' ? top20Time : top20Cost;
    const denom = mode === 'time' ? totalWakingHrs : Math.max(1, totalAnnualUsd);
    let running = 0;
    const rows = source.map((rec, idx) => {
      const value = mode === 'time' ? rec.annual_hrs : rec.est_annual_usd;
      running += value;
      return {
        rank: idx + 1,
        rec,
        value,
        sharePct: (value / denom) * 100,
        cumPct: (running / denom) * 100,
      };
    });

    return {
      rows,
      totalRecs: allRecs.length,
      wakingCount: wakingRecs.length,
      totalWakingHrs,
      totalAnnualUsd,
      timeGini,
      costGini,
      timeCliffRank,
      timeCliffPct,
      timeCliffHrs,
      costCliffRank,
      costCliffPct,
      top3TimeHrs,
      top20TimeHrs,
      top20TimePct: (top20TimeHrs / totalWakingHrs) * 100,
      top20CostUsd,
      top20CostPct: (top20CostUsd / Math.max(1, totalAnnualUsd)) * 100,
      zeroCostCount,
      highTierCount: highTierRecs.length,
      highTierUsd,
      highTierPct: (highTierUsd / Math.max(1, totalAnnualUsd)) * 100,
      dailyWeeklyCount,
      dailyWeeklyWakingHrs,
      episodicCount: episodicRecs.length,
      episodicHrs,
      episodicTriggers,
      episodicUsd,
      totalLegalCount,
      episodicLegalCount,
    };
  }, [persona, motherWorkMode, mode]);

  const maxValue = computed.rows[0]?.value ?? 1;
  const visibleRows = showAll20 ? computed.rows : computed.rows.slice(0, 12);

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>The Pareto Cliff · {personaMeta.name} Power-Law Concentration</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Click any <span className="text-amber-300">REC-ID</span> bar to inspect its primary
            federal source ({computed.totalRecs} active directives).
          </p>
        </div>

        <div
          role="group"
          aria-label="Pareto Metric Toggle"
          className="inline-flex rounded-lg border border-slate-700/70 bg-slate-950/80 p-0.5"
        >
          <button
            type="button"
            onClick={() => setMode('time')}
            className={cn(
              'font-hud inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              mode === 'time'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                : 'text-slate-400 hover:text-slate-200',
            )}
          >
            <Timer className="h-3 w-3" />
            <span>Time Pareto (Gini {computed.timeGini.toFixed(4)})</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('cost')}
            className={cn(
              'font-hud inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              mode === 'cost'
                ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                : 'text-slate-400 hover:text-slate-200',
            )}
          >
            <DollarSign className="h-3 w-3" />
            <span>Cost Pareto (Gini {computed.costGini.toFixed(4)})</span>
          </button>
        </div>
      </div>

      {/* Headline Concentration Telemetry Row */}
      <div className="grid grid-cols-3 gap-2">
        {mode === 'time' ? (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Gini ({computed.wakingCount} Waking)
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-amber-400">
                {computed.timeGini.toFixed(4)}
              </div>
              <div className="text-[10.5px] text-slate-400">
                Top 3 = {((computed.top3TimeHrs / computed.totalWakingHrs) * 100).toFixed(1)}% (
                {computed.top3TimeHrs.toFixed(1)}h)
              </div>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-amber-300 uppercase">
                Top {computed.timeCliffRank} · 80% Cliff
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-[#f4f1ea]">
                {computed.timeCliffPct.toFixed(2)}%
              </div>
              <div className="text-[10.5px] text-slate-300">
                {computed.timeCliffHrs.toFixed(1)}h of {computed.totalWakingHrs.toFixed(1)}h
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Top 20 Combined
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-sky-300">
                {computed.top20TimePct.toFixed(2)}%
              </div>
              <div className="text-[10.5px] text-slate-400">
                {computed.top20TimeHrs.toFixed(1)}h · {computed.wakingCount - 20} tail ={' '}
                {(computed.totalWakingHrs - computed.top20TimeHrs).toFixed(1)}h
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Gini (All {computed.totalRecs})
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-emerald-400">
                {computed.costGini.toFixed(4)}
              </div>
              <div className="text-[10.5px] text-slate-400">
                {computed.zeroCostCount} recs cost $0/yr
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-emerald-300 uppercase">
                Top {computed.highTierCount} · High Tier
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-[#f4f1ea]">
                {computed.highTierPct.toFixed(2)}%
              </div>
              <div className="text-[10.5px] text-slate-300">
                ${computed.highTierUsd.toLocaleString()} core living/ins.
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Top 20 Combined
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-amber-300">
                {computed.top20CostPct.toFixed(2)}%
              </div>
              <div className="text-[10.5px] text-slate-400">
                ${computed.top20CostUsd.toLocaleString()} · {computed.totalRecs - 20} tail = $
                {(computed.totalAnnualUsd - computed.top20CostUsd).toLocaleString()}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Horizontal Pareto Bars with Running Cumulative % */}
      <div className="space-y-1.5">
        {visibleRows.map((row) => {
          const widthPct = Math.max(2.5, (row.value / maxValue) * 100);
          const isCliffMarker =
            (mode === 'time' && row.rank === computed.timeCliffRank) ||
            (mode === 'cost' && row.rank === computed.costCliffRank);
          const isTopCore =
            (mode === 'time' && row.rank <= 6) ||
            (mode === 'cost' && row.rank <= computed.highTierCount);
          const isFamilyNew = Number(row.rec.id.replace('REC-', '')) >= 131;

          return (
            <div key={`${persona}-${mode}-${row.rec.id}`} className="space-y-1">
              <div
                className={cn(
                  'group rounded-lg border px-2.5 py-2 transition-colors',
                  isCliffMarker
                    ? 'border-amber-400/45 bg-amber-500/[0.07]'
                    : 'border-slate-800/80 bg-slate-950/50 hover:border-slate-700',
                )}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-hud w-5 shrink-0 text-[10.5px] text-slate-500">
                      #{row.rank}
                    </span>
                    <CitationLink id={row.rec.id} variant="badge" />
                    {isFamilyNew && (
                      <span className="font-hud hidden shrink-0 rounded bg-sky-500/15 px-1 py-0.5 text-[9px] font-semibold text-sky-300 sm:inline">
                        NEW
                      </span>
                    )}
                    <span className="truncate font-medium text-slate-200" title={row.rec.title}>
                      {row.rec.title}
                    </span>
                  </div>

                  <div className="font-hud flex shrink-0 items-center gap-2 text-[11px]">
                    <span
                      className={cn(
                        'font-semibold',
                        mode === 'time' ? 'text-amber-300' : 'text-emerald-300',
                      )}
                    >
                      {mode === 'time'
                        ? `${row.value.toFixed(2)}h`
                        : `$${row.value.toLocaleString()}`}
                    </span>
                    <span className="hidden w-12 text-right text-slate-400 sm:inline">
                      {row.sharePct.toFixed(1)}%
                    </span>
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300 ring-1 ring-slate-700/60">
                      Σ {row.cumPct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Proportional Value Bar */}
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-900/90">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      mode === 'time'
                        ? isTopCore
                          ? 'bg-gradient-to-r from-amber-500 to-amber-300'
                          : 'bg-amber-500/65'
                        : isTopCore
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                          : 'bg-emerald-500/65',
                    )}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>

              {isCliffMarker && (
                <div className="font-hud flex items-center gap-2 px-1 py-0.5 text-[10px] text-amber-300/90 uppercase">
                  <span className="h-px flex-1 bg-amber-400/40" />
                  <span>
                    {mode === 'time'
                      ? `${computed.timeCliffPct.toFixed(2)}% Waking Time Crossed at Rank #${computed.timeCliffRank}`
                      : `${computed.costCliffPct.toFixed(2)}% Annual Spend Crossed at Rank #${computed.costCliffRank}`}
                  </span>
                  <span className="h-px flex-1 bg-amber-400/40" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Expand Top 12 / Top 20 button */}
      <button
        type="button"
        onClick={() => setShowAll20((v) => !v)}
        className="font-hud flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/70 py-2 text-[11px] font-medium text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
      >
        {showAll20 ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Collapse to Top 12</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>
              Show Ranks #13–#20 (Full Top 20 ={' '}
              {mode === 'time'
                ? `${computed.top20TimePct.toFixed(2)}%`
                : `${computed.top20CostPct.toFixed(2)}%`}
              )
            </span>
          </>
        )}
      </button>

      {/* Long-Tail Fragmentation Inversion Strip */}
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] p-3.5 text-xs">
        <div className="font-hud mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold tracking-wider text-rose-300 uppercase">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="h-3.5 w-3.5" />
            The Long-Tail Fragmentation Trap: {computed.episodicCount} Episodic Directives
          </span>
          <CitationLink id={isMarried ? 'report-family-synthesis' : 'report-quant'} variant="badge">
            {isMarried ? 'Family Synthesis §1.3' : 'Quant Audit §2.3 & §3.3'}
          </CitationLink>
        </div>
        <p className="leading-relaxed text-slate-300">
          While {computed.dailyWeeklyCount} daily &amp; weekly routines generate{' '}
          <span className="font-hud text-amber-200">
            {((computed.dailyWeeklyWakingHrs / computed.totalWakingHrs) * 100).toFixed(2)}%
          </span>{' '}
          of waking hours ({computed.dailyWeeklyWakingHrs.toFixed(1)}h), the remaining{' '}
          <strong className="text-[#f4f1ea]">
            {computed.episodicCount} non-daily/non-weekly directives
          </strong>{' '}
          consume just{' '}
          <span className="font-hud text-slate-100">
            {computed.episodicHrs.toFixed(2)}h (
            {((computed.episodicHrs / computed.totalWakingHrs) * 100).toFixed(2)}%)
          </span>
          —yet fire{' '}
          <strong className="font-hud text-rose-300">
            {computed.episodicTriggers.toFixed(2)} discrete calendar triggers/year
          </strong>{' '}
          (<span className="font-hud">{(computed.episodicTriggers / 12).toFixed(1)}</span>{' '}
          non-routine tasks/month), absorb{' '}
          <span className="font-hud text-emerald-300">
            ${computed.episodicUsd.toLocaleString()} (
            {((computed.episodicUsd / Math.max(1, computed.totalAnnualUsd)) * 100).toFixed(1)}%)
          </span>{' '}
          of spending, and house{' '}
          <strong className="text-slate-100">
            {computed.episodicLegalCount} of {computed.totalLegalCount} legally binding mandates
          </strong>
          .
        </p>
      </div>
    </div>
  );
}

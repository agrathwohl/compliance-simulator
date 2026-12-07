import { useMemo, useState } from 'react';
import { BarChart3, CalendarClock, ChevronDown, ChevronUp, DollarSign, Timer } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { TOP_20_COST, TOP_20_WAKING_TIME } from '@/data/database';
import { cn } from '@/lib/cn';

type ParetoMode = 'time' | 'cost';

const TOTAL_WAKING_HRS = 1167.54;
const TOTAL_ANNUAL_USD = 15313;

export function ParetoGiniChart() {
  const [mode, setMode] = useState<ParetoMode>('time');
  const [showAll20, setShowAll20] = useState<boolean>(false);

  const rows = useMemo(() => {
    const source = mode === 'time' ? TOP_20_WAKING_TIME : TOP_20_COST;
    const total = mode === 'time' ? TOTAL_WAKING_HRS : TOTAL_ANNUAL_USD;
    let running = 0;

    return source.map((rec, idx) => {
      const value = mode === 'time' ? rec.time.annual_hrs : rec.implications.est_annual_usd;
      running += value;
      return {
        rank: idx + 1,
        rec,
        value,
        sharePct: (value / total) * 100,
        cumPct: (running / total) * 100,
      };
    });
  }, [mode]);

  const maxValue = rows[0]?.value ?? 1;
  const visibleRows = showAll20 ? rows : rows.slice(0, 12);

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>The Pareto Cliff · Extreme Power-Law Concentration</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Click any <span className="text-amber-300">REC-ID</span> bar to inspect its primary federal source.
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
            <span>Time Pareto (Gini 0.8467)</span>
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
            <span>Cost Pareto (Gini 0.8508)</span>
          </button>
        </div>
      </div>

      {/* Headline Concentration Telemetry Row */}
      <div className="grid grid-cols-3 gap-2">
        {mode === 'time' ? (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Gini (129 Waking)
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-amber-400">0.8467</div>
              <div className="text-[10.5px] text-slate-400">Top 3 = 50.21% (586.3h)</div>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-amber-300 uppercase">
                Top 12 · 80% Cliff
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-[#f4f1ea]">80.10%</div>
              <div className="text-[10.5px] text-slate-300">935.25h of 1,167.54h</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Top 20 Combined
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-sky-300">86.06%</div>
              <div className="text-[10.5px] text-slate-400">1,004.76h · 109 tail = 162.8h</div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Gini (All 130)
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-emerald-400">0.8508</div>
              <div className="text-[10.5px] text-slate-400">55 recs cost $0/yr</div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-emerald-300 uppercase">
                Top 4 · High Tier
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-[#f4f1ea]">62.69%</div>
              <div className="text-[10.5px] text-slate-300">$9,600 core living/ins.</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
              <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
                Top 20 Combined
              </div>
              <div className="font-hud mt-0.5 text-lg font-bold text-amber-300">82.90%</div>
              <div className="text-[10.5px] text-slate-400">$12,695 · 110 tail = $2,618</div>
            </div>
          </>
        )}
      </div>

      {/* Horizontal Pareto Bars with Running Cumulative % */}
      <div className="space-y-1.5">
        {visibleRows.map((row) => {
          const widthPct = Math.max(2.5, (row.value / maxValue) * 100);
          const isCliffMarker =
            (mode === 'time' && row.rank === 12) || (mode === 'cost' && row.rank === 17);
          const isTopCore = (mode === 'time' && row.rank <= 6) || (mode === 'cost' && row.rank <= 4);

          return (
            <div key={`${mode}-${row.rec.id}`} className="space-y-1">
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
                      {mode === 'time' ? `${row.value.toFixed(2)}h` : `$${row.value.toLocaleString()}`}
                    </span>
                    <span className="hidden w-12 text-right text-slate-400 sm:inline">
                      {row.sharePct.toFixed(1)}%
                    </span>
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300 ring-1 ring-slate-700/60">
                      Σ {row.cumPct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Proportional Value Bar + Cumulative Progress Hairline */}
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
                      ? '80.10% Waking Time Crossed at Rank #12 (9.3% of waking directives)'
                      : '80.52% Annual Direct Spend Crossed at Rank #17'}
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
            <span>Show Ranks #13–#20 (Full Top 20 = {mode === 'time' ? '86.06%' : '82.90%'})</span>
          </>
        )}
      </button>

      {/* Long-Tail Fragmentation Inversion Strip */}
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] p-3.5 text-xs">
        <div className="font-hud mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold tracking-wider text-rose-300 uppercase">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="h-3.5 w-3.5" />
            The Long-Tail Fragmentation Trap: 104 Episodic Directives
          </span>
          <CitationLink id="report-quant" variant="badge">
            Quant Audit §2.3 & §3.3
          </CitationLink>
        </div>
        <p className="leading-relaxed text-slate-300">
          While 26 daily &amp; weekly routines generate{' '}
          <span className="font-hud text-amber-200">87.11%</span> of waking hours (1,017.07h), the
          remaining <strong className="text-[#f4f1ea]">104 non-daily/non-weekly directives</strong>{' '}
          consume just <span className="font-hud text-slate-100">150.47h (12.89%)</span>—yet fire{' '}
          <strong className="font-hud text-rose-300">300.33 discrete calendar triggers/year</strong>{' '}
          (<span className="font-hud">25.03</span> non-routine tasks every month), absorb{' '}
          <span className="font-hud text-emerald-300">$9,848 (64.31%)</span> of total spending, and
          house <strong className="text-slate-100">17 of the 18 legally binding mandates</strong>.
        </p>
      </div>
    </div>
  );
}

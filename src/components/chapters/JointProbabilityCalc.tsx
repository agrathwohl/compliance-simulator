import { useMemo, useState } from 'react';
import { Check, CheckSquare, Percent, RotateCcw, Sigma, Square } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { EMPIRICAL_COMPLIANCE_RATES, JOINT_PROBABILITY_BOUNDS } from '@/data/benchmarks';
import { cn } from '@/lib/cn';

const PRESET_10_CORE = [
  'emp-veg-fruit',
  'emp-exercise',
  'emp-sleep',
  'emp-crc',
  'emp-flu-vax',
  'emp-shingrix',
  'emp-radon',
  'emp-fema-kit',
  'emp-will',
  'emp-passwords',
];

const PRESET_12_CORE = [...PRESET_10_CORE, 'emp-flood', 'emp-credit-freeze'];
const PRESET_ALL_19 = EMPIRICAL_COMPLIANCE_RATES.map((r) => r.id);

function formatOneIn(prob: number): string {
  if (prob >= 1) return '1 in 1';
  if (prob <= 0) return '∞';
  const denom = 1 / prob;
  if (denom < 10_000) return `1 in ${Math.round(denom).toLocaleString()}`;
  if (denom < 1_000_000) return `1 in ${Math.round(denom).toLocaleString()}`;
  if (denom < 1_000_000_000) return `1 in ${(denom / 1_000_000).toFixed(1)}M`;
  if (denom < 1_000_000_000_000) return `1 in ${(denom / 1_000_000_000).toFixed(1)}B`;
  return `1 in ${(denom / 1_000_000_000_000).toFixed(1)}T`;
}

function formatPct(prob: number): string {
  const pct = prob * 100;
  if (pct >= 10) return `${pct.toFixed(1)}%`;
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  if (pct >= 0.01) return `${pct.toFixed(3)}%`;
  if (pct >= 0.0001) return `${pct.toFixed(5)}%`;
  if (pct >= 0.0000001) return `${pct.toFixed(7)}%`;
  return `${pct.toExponential(2)}%`;
}

export function JointProbabilityCalc() {
  const [selectedIds, setSelectedIds] = useState<string[]>(PRESET_10_CORE);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const stats = useMemo(() => {
    const active = EMPIRICAL_COMPLIANCE_RATES.filter((r) => selectedSet.has(r.id));
    if (active.length === 0) {
      return {
        count: 0,
        independentProb: 1,
        frechetBoundPct: 100,
        bottleneck: null as (typeof EMPIRICAL_COMPLIANCE_RATES)[number] | null,
        usAdultsCount: 260_000_000,
      };
    }

    let prod = 1;
    let minItem = active[0];
    for (const item of active) {
      prod *= item.overallRatePct / 100;
      if (item.overallRatePct < minItem.overallRatePct) {
        minItem = item;
      }
    }

    return {
      count: active.length,
      independentProb: prod,
      frechetBoundPct: minItem.overallRatePct,
      bottleneck: minItem,
      usAdultsCount: prod * 260_000_000,
    };
  }, [selectedSet]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const activePreset =
    selectedIds.length === PRESET_10_CORE.length &&
    PRESET_10_CORE.every((id) => selectedSet.has(id))
      ? '10'
      : selectedIds.length === PRESET_12_CORE.length &&
          PRESET_12_CORE.every((id) => selectedSet.has(id))
        ? '12'
        : selectedIds.length === PRESET_ALL_19.length
          ? '19'
          : 'custom';

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Sigma className="h-3.5 w-3.5" />
            <span>Interactive Joint-Compliance Probability Calculator</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Check or uncheck real U.S. compliance rates to watch simultaneous odds collapse live.
          </p>
        </div>
        <CitationLink id="report-benchmarks" variant="badge">
          Benchmarks §10.2
        </CitationLink>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedIds(PRESET_10_CORE)}
          className={cn(
            'font-hud rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors cursor-pointer',
            activePreset === '10'
              ? 'border-amber-400/55 bg-amber-500/15 text-amber-200'
              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700',
          )}
        >
          10 Core Rules (1 in 126k)
        </button>
        <button
          type="button"
          onClick={() => setSelectedIds(PRESET_12_CORE)}
          className={cn(
            'font-hud rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors cursor-pointer',
            activePreset === '12'
              ? 'border-rose-400/55 bg-rose-500/15 text-rose-200'
              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700',
          )}
        >
          12 Core (+Flood &amp; Freeze: 1 in 18.6M)
        </button>
        <button
          type="button"
          onClick={() => setSelectedIds(PRESET_ALL_19)}
          className={cn(
            'font-hud rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors cursor-pointer',
            activePreset === '19'
              ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700',
          )}
        >
          All 19 Tracked (+Sodium 2%)
        </button>
        <button
          type="button"
          onClick={() => setSelectedIds([])}
          className="font-hud ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-1.5 text-[10.5px] text-slate-400 hover:text-slate-200 cursor-pointer"
          title="Clear all checkboxes"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Clear</span>
        </button>
      </div>

      {/* Live Probability Readout Deck */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/[0.08] p-3">
          <div className="font-hud text-[9.5px] tracking-wider text-rose-300 uppercase">
            Independent Odds ({stats.count} rules)
          </div>
          <div className="font-hud mt-1 text-xl font-bold text-[#f4f1ea]">
            {formatOneIn(stats.independentProb)}
          </div>
          <div className="font-hud mt-0.5 text-[10.5px] text-rose-300">
            {formatPct(stats.independentProb)}
            {stats.count > 0 && (
              <span className="text-slate-400">
                {' '}
                ·{' '}
                {stats.usAdultsCount >= 1
                  ? `~${Math.round(stats.usAdultsCount).toLocaleString()} U.S. adults`
                  : '<1 person on Earth'}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/35 bg-amber-500/[0.06] p-3">
          <div className="font-hud text-[9.5px] tracking-wider text-amber-300 uppercase">
            Fréchet Upper Bound (min pᵢ)
          </div>
          <div className="font-hud mt-1 text-xl font-bold text-amber-300">
            ≤ {stats.frechetBoundPct.toFixed(1)}%
          </div>
          <div className="mt-0.5 truncate text-[10.5px] text-slate-400">
            {stats.bottleneck
              ? `Capped by ${stats.bottleneck.domain}`
              : 'Select rules to calculate'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
            Correlated U.S. Ceiling
          </div>
          <div className="font-hud mt-1 text-xl font-bold text-sky-300">
            &lt; {JOINT_PROBABILITY_BOUNDS.realisticCorrelatedCeilingPct}%
          </div>
          <div className="mt-0.5 text-[10.5px] text-slate-400">
            ~0% across all 107–130 rules
          </div>
        </div>
      </div>

      {/* Audit Reference Ladder */}
      <div className="font-hud flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-[10px] text-slate-400">
        <span>
          Audit Benchmark Ladder:{' '}
          <strong className="text-amber-300">1 in 126,404</strong> (10 rules) →{' '}
          <strong className="text-orange-300">1 in 18.6M</strong> (12 rules) →{' '}
          <strong className="text-rose-400">1 in 86B</strong> (17 rules incl. split fruit/veg) ·
          Fréchet ceiling <strong className="text-slate-200">≤2%–4%</strong>
        </span>
      </div>

      {/* Interactive 19-Rule Compliance Checklist */}
      <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1" data-lenis-prevent>
        {EMPIRICAL_COMPLIANCE_RATES.map((item) => {
          const checked = selectedSet.has(item.id);
          const barColor =
            item.overallRatePct <= 10
              ? 'bg-rose-500'
              : item.overallRatePct <= 25
                ? 'bg-amber-500'
                : item.overallRatePct <= 50
                  ? 'bg-sky-400'
                  : 'bg-emerald-500';

          return (
            <div
              key={item.id}
              className={cn(
                'rounded-xl border px-3 py-2 transition-colors',
                checked
                  ? 'border-amber-400/35 bg-slate-900/85'
                  : 'border-slate-800/80 bg-slate-950/45 opacity-70 hover:opacity-95',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={checked}
                  className="flex min-w-0 flex-1 items-start gap-2.5 text-left cursor-pointer"
                >
                  <span className="mt-0.5 shrink-0 text-amber-400">
                    {checked ? (
                      <CheckSquare className="h-4 w-4" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-xs font-semibold text-[#f4f1ea]">{item.domain}</span>
                      <span className="font-hud text-[10px] text-slate-400">
                        ({item.surveyMeta})
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                      {item.targetCohortLabel}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-hud inline-flex items-center gap-0.5 text-xs font-bold text-amber-300">
                    {item.overallRatePct.toFixed(1)}
                    <Percent className="h-2.5 w-2.5" />
                  </span>
                  <CitationLink id={item.citationId} variant="badge">
                    Source
                  </CitationLink>
                </div>
              </div>

              {/* Rate Bar + REC-IDs */}
              <div className="mt-2 flex items-center gap-2.5 pl-6">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                  <div
                    className={cn('h-full rounded-full transition-all duration-300', barColor)}
                    style={{ width: `${Math.max(2, item.overallRatePct)}%` }}
                  />
                </div>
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

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
        <span>
          Even under generous socioeconomic correlation (ρ ≈ 0.2–0.4), orthogonal silos like radon,
          flood, sodium, Shingrix, and credit freezes drive simultaneous 107–130 rule adherence to{' '}
          <strong className="text-slate-200">empirically ~0%</strong>.
        </span>
      </div>
    </div>
  );
}

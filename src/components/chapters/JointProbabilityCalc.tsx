import { useEffect, useMemo, useState } from 'react';
import { Check, CheckSquare, Percent, RotateCcw, Sigma, Square } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  FAMILY_JOINT_PROBABILITY_BOUNDS,
  JOINT_PROBABILITY_BOUNDS,
  getEmpiricalRatesForPersona,
} from '@/data/benchmarks';
import { useAppStore } from '@/lib/appStore';
import { triggerAudioGesture } from '@/lib/audio';
import { cn } from '@/lib/cn';

const SOLO_10_CORE = [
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

const SOLO_12_CORE = [...SOLO_10_CORE, 'emp-flood', 'emp-credit-freeze'];

const FAMILY_CORE_IDS = [
  'emp-fam-mammography',
  'emp-fam-cervical',
  'emp-fam-teen-tdap-men',
  'emp-fam-hpv',
  'emp-fam-ped-flu',
  'emp-fam-youth-activity',
  'emp-fam-teen-sleep',
  'emp-fam-car-seat',
  'emp-fam-life-ins',
  'emp-fam-parent-burnout',
];

const FAMILY_EXTENDED_IDS = [
  ...FAMILY_CORE_IDS,
  'emp-fam-parent-will',
  'emp-fam-fema-kit',
  'emp-fam-529',
  'emp-fam-minor-freeze',
];

function formatOneIn(prob: number): string {
  if (prob >= 1) return '1 in 1';
  if (prob <= 0) return '∞';
  const denom = 1 / prob;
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
  const { persona } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';

  const rates = useMemo(() => getEmpiricalRatesForPersona(persona), [persona]);
  const availableIdSet = useMemo(() => new Set(rates.map((r) => r.id)), [rates]);

  const presetA = useMemo(() => {
    const raw = isMarried
      ? FAMILY_CORE_IDS
      : persona === 'single-female'
        ? [...SOLO_10_CORE, 'emp-fam-mammography', 'emp-fam-cervical']
        : SOLO_10_CORE;
    return raw.filter((id) => availableIdSet.has(id));
  }, [isMarried, persona, availableIdSet]);

  const presetB = useMemo(() => {
    const raw = isMarried
      ? FAMILY_EXTENDED_IDS
      : persona === 'single-female'
        ? [...SOLO_12_CORE, 'emp-fam-mammography', 'emp-fam-cervical']
        : SOLO_12_CORE;
    return raw.filter((id) => availableIdSet.has(id));
  }, [isMarried, persona, availableIdSet]);

  const presetAll = useMemo(() => rates.map((r) => r.id), [rates]);

  const [selectedIds, setSelectedIds] = useState<string[]>(presetA);

  // Reset checklist selection smoothly whenever persona changes
  useEffect(() => {
    setSelectedIds(isMarried ? presetB : presetA);
  }, [persona, isMarried, presetA, presetB]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const stats = useMemo(() => {
    const active = rates.filter((r) => selectedSet.has(r.id));
    if (active.length === 0) {
      return {
        count: 0,
        independentProb: 1,
        frechetBoundPct: 100,
        bottleneck: null as (typeof rates)[number] | null,
        usPopCount: isMarried ? 24_000_000 : 260_000_000,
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

    // ~24M U.S. married-couple families with own children <18 vs ~260M U.S. adults
    const popBase = isMarried ? 24_000_000 : 260_000_000;

    return {
      count: active.length,
      independentProb: prod,
      frechetBoundPct: minItem.overallRatePct,
      bottleneck: minItem,
      usPopCount: prod * popBase,
    };
  }, [rates, selectedSet, isMarried]);

  const toggleItem = (id: string) => {
    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    setSelectedIds(nextIds);
    triggerAudioGesture('probability-toggle', { count: nextIds.length });
  };

  const applyPreset = (ids: string[]) => {
    setSelectedIds(ids);
    triggerAudioGesture('probability-toggle', { count: ids.length });
  };

  const sameSet = (a: string[]) =>
    selectedIds.length === a.length && a.every((id) => selectedSet.has(id));

  const activePreset = sameSet(presetA)
    ? 'A'
    : sameSet(presetB)
      ? 'B'
      : sameSet(presetAll)
        ? 'ALL'
        : 'custom';

  const realisticCeiling = isMarried
    ? FAMILY_JOINT_PROBABILITY_BOUNDS.realisticCorrelatedCeilingPct
    : JOINT_PROBABILITY_BOUNDS.realisticCorrelatedCeilingPct;

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Sigma className="h-3.5 w-3.5" />
            <span>
              Interactive {isMarried ? 'Family-of-4' : 'Solo'} Joint-Compliance Probability Calculator
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Check or uncheck real U.S. compliance rates to watch simultaneous odds collapse live.
          </p>
        </div>
        <CitationLink
          id={isMarried ? 'report-family-benchmarks' : 'report-benchmarks'}
          variant="badge"
        >
          {isMarried ? 'Family Benchmarks §6.4' : 'Benchmarks §10.2'}
        </CitationLink>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => applyPreset(presetA)}
          className={cn(
            'font-hud rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors cursor-pointer',
            activePreset === 'A'
              ? 'border-amber-400/55 bg-amber-500/15 text-amber-200'
              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700',
          )}
        >
          {isMarried
            ? `${presetA.length} Core Family Rules (~1 in 452)`
            : persona === 'single-female'
              ? '12 Core (+Mammo & Cervical)'
              : '10 Core Rules (1 in 126k)'}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(presetB)}
          className={cn(
            'font-hud rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors cursor-pointer',
            activePreset === 'B'
              ? 'border-rose-400/55 bg-rose-500/15 text-rose-200'
              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700',
          )}
        >
          {isMarried
            ? `${presetB.length} Family (+529 & Minor Freeze ≤3%)`
            : `${presetB.length} Core (+Flood & Freeze)`}
        </button>
        <button
          type="button"
          onClick={() => applyPreset(presetAll)}
          className={cn(
            'font-hud rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors cursor-pointer',
            activePreset === 'ALL'
              ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700',
          )}
        >
          All {presetAll.length} Tracked (+Sodium 2%)
        </button>
        <button
          type="button"
          onClick={() => applyPreset([])}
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
                {stats.usPopCount >= 1
                  ? `~${Math.round(stats.usPopCount).toLocaleString()} U.S. ${isMarried ? 'families' : 'adults'}`
                  : `<1 ${isMarried ? 'family' : 'person'} on Earth`}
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
            &lt; {realisticCeiling}%
          </div>
          <div className="mt-0.5 text-[10.5px] text-slate-400">
            {isMarried ? '~0% across all 190 family rules' : '~0% across all 107–134 rules'}
          </div>
        </div>
      </div>

      {/* Audit Reference Ladder */}
      <div className="font-hud flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-[10px] text-slate-400">
        {isMarried ? (
          <span>
            Python-Verified Family Ladder:{' '}
            <strong className="text-amber-300">1 in 452</strong> (10 family rules) →{' '}
            <strong className="text-orange-300">1 in 861,506</strong> (14 family rules incl. 529 &amp;
            minor freeze) → <strong className="text-rose-400">1 in 108.9 billion</strong> (full
            4-person household) · Fréchet ceiling <strong className="text-slate-200">≤2%–3%</strong>
          </span>
        ) : (
          <span>
            Audit Benchmark Ladder:{' '}
            <strong className="text-amber-300">1 in 126,404</strong> (10 rules) →{' '}
            <strong className="text-orange-300">1 in 18.6M</strong> (12 rules) →{' '}
            <strong className="text-rose-400">1 in 86B</strong> (17 rules incl. split fruit/veg) ·
            Fréchet ceiling <strong className="text-slate-200">≤2%–4%</strong>
          </span>
        )}
      </div>

      {/* Interactive Persona-Specific Compliance Checklist */}
      <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1" data-lenis-prevent>
        {rates.map((item) => {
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
          {isMarried ? (
            <>
              Even among high-income parents clustering on 529s and wills, orthogonal silos—minor
              credit freezes (≤3%), teen sleep (23.2%), youth 60m activity (24.6%), car-seat misuse
              (46%), and mammography 40–49 (62.1%)—drive literal 190-rule family adherence to{' '}
              <strong className="text-slate-200">empirically &lt;0.01%</strong>.
            </>
          ) : (
            <>
              Even under generous socioeconomic correlation (ρ ≈ 0.2–0.4), orthogonal silos like
              radon, flood, sodium, Shingrix, and credit freezes drive simultaneous adherence to{' '}
              <strong className="text-slate-200">empirically ~0%</strong>.
            </>
          )}
        </span>
      </div>
    </div>
  );
}

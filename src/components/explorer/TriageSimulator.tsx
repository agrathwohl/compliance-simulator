import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  DollarSign,
  Layers,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { getIncomeScenario } from '@/data/benchmarks';
import {
  getPersonaSummary,
  getRecommendationsForPersona,
  getTriageTiersForPersona,
} from '@/data/database';
import {
  resetHudOverrides,
  setHudOverrides,
  useAppStore,
} from '@/lib/appStore';
import { pushTriageTelemetry } from '@/lib/audio';
import { cn } from '@/lib/cn';
import type { ResolvedRecommendation, TriageTierId } from '@/types';
import {
  formatRoleFocusCompact,
  getPersonaShortModeLabel,
  getRoleFocusChipStyle,
  isMarriedPersona,
} from './roleFormatting';

const WAKING_YEAR_HRS = 6205; // 8,760 - 2,555 sleep
const BASELINE_PTO_BANK = 14.0;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

const TIER_RISK_WEIGHTS: Record<TriageTierId, number> = {
  'tier-1': 65,
  'tier-2': 27,
  'tier-3': 7,
  'tier-4': 1,
};

const TIER_ACCENTS: Record<
  TriageTierId,
  {
    border: string;
    activeBg: string;
    badge: string;
    bar: string;
  }
> = {
  'tier-1': {
    border: 'border-red-500/45',
    activeBg: 'bg-red-950/20',
    badge: 'border-red-500/45 bg-red-950/65 text-red-200',
    bar: 'bg-red-500',
  },
  'tier-2': {
    border: 'border-emerald-500/45',
    activeBg: 'bg-emerald-950/20',
    badge: 'border-emerald-500/45 bg-emerald-950/65 text-emerald-200',
    bar: 'bg-emerald-400',
  },
  'tier-3': {
    border: 'border-amber-500/45',
    activeBg: 'bg-amber-950/20',
    badge: 'border-amber-500/45 bg-amber-950/65 text-amber-200',
    bar: 'bg-amber-400',
  },
  'tier-4': {
    border: 'border-sky-500/45',
    activeBg: 'bg-sky-950/20',
    badge: 'border-sky-500/45 bg-sky-950/65 text-sky-200',
    bar: 'bg-sky-400',
  },
};

type TierToggleMap = Record<TriageTierId, boolean>;

export function TriageSimulator() {
  const { persona, motherWorkMode, activeChapter, selectedIncomeScenarioId, hudOverrides } =
    useAppStore();

  const [enabledTiers, setEnabledTiers] = useState<TierToggleMap>({
    'tier-1': true,
    'tier-2': true,
    'tier-3': false,
    'tier-4': false,
  });
  const [includeConditional, setIncludeConditional] = useState<boolean>(true);
  const [habitStackPct, setHabitStackPct] = useState<number>(25);
  const [expandedTier, setExpandedTier] = useState<TriageTierId | null>(null);
  const [hasUserSynced, setHasUserSynced] = useState<boolean>(false);

  // When persona or work mode changes, reset local HUD sync badge since store clears overrides
  useEffect(() => {
    setHasUserSynced(false);
  }, [persona, motherWorkMode]);

  const married = isMarriedPersona(persona);
  const isSahmMother = persona === 'married-mother' && motherWorkMode === 'stay-at-home';

  const triageTiers = useMemo(
    () => getTriageTiersForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const activePersonaRecs = useMemo(
    () => getRecommendationsForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const resolvedMap = useMemo(
    () => new Map(activePersonaRecs.map((r) => [r.id, r])),
    [activePersonaRecs],
  );
  const summary = useMemo(
    () => getPersonaSummary(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const incomeScenario = useMemo(
    () => getIncomeScenario(selectedIncomeScenarioId),
    [selectedIncomeScenarioId],
  );

  const fullRecCount = summary.overall_all_records.record_count;
  const baseRecCount = summary.universal_plus_age_subset_baseline.record_count;
  const fullWakingHrs = summary.overall_all_records.waking_annual_hrs;
  const baseWakingHrs = summary.universal_plus_age_subset_baseline.waking_annual_hrs;
  const ptoAll = summary.pto_daytime_exposure.all_records;

  const tiers12Recs = triageTiers[0].recordCountAll + triageTiers[1].recordCountAll;
  const tiers12HrsAll = round2(triageTiers[0].wakingHrsAll + triageTiers[1].wakingHrsAll);
  const tiers12WkAll = round2(tiers12HrsAll / 52);
  const tiers12PctSaved = round1(((fullWakingHrs - tiers12HrsAll) / fullWakingHrs) * 100);

  const computeSimulation = (
    tiers: TierToggleMap,
    withConditional: boolean,
    stackPct: number,
  ) => {
    const scopeRecs: ResolvedRecommendation[] = triageTiers.flatMap((t) =>
      t.recIds
        .map((id) => resolvedMap.get(id))
        .filter((r): r is ResolvedRecommendation =>
          Boolean(r && (withConditional || r.applicability !== 'conditional')),
        ),
    );

    const activeRecs: ResolvedRecommendation[] = triageTiers
      .filter((t) => tiers[t.id])
      .flatMap((t) =>
        t.recIds
          .map((id) => resolvedMap.get(id))
          .filter((r): r is ResolvedRecommendation =>
            Boolean(r && (withConditional || r.applicability !== 'conditional')),
          ),
      );

    const tier3Group = triageTiers.find((t) => t.id === 'tier-3');
    const tier3WakingHrs =
      tiers['tier-3'] && tier3Group
        ? withConditional
          ? tier3Group.wakingHrsAll
          : tier3Group.wakingHrsBaseline
        : 0;

    const rawWakingHrs = round2(
      activeRecs.reduce(
        (sum, r) => sum + (r.time.mode === 'biological_sleep' ? 0 : r.annual_hrs),
        0,
      ),
    );
    const habitStackSavedHrs = round2(tier3WakingHrs * (stackPct / 100));
    const effectiveWakingHrs = round2(Math.max(0, rawWakingHrs - habitStackSavedHrs));
    const effectiveHrsPerWeek = round2(effectiveWakingHrs / 52);

    const annualUsd = activeRecs.reduce((sum, r) => sum + r.est_annual_usd, 0);

    // De-duplicate property/flood insurance already inside Census SMOC (REC-096 + REC-078 = $3,000 solo / $3,700 married father)
    const smocOverlapUsd = activeRecs.reduce((sum, r) => {
      if (r.id === 'REC-096' || r.id === 'REC-078') return sum + r.est_annual_usd;
      return sum;
    }, 0);
    const dedupAnnualUsd = Math.max(0, annualUsd - smocOverlapUsd);
    const postMortgageCashLeft = Math.round(
      incomeScenario.postMortgageCashFlowUsd - dedupAnnualUsd,
    );

    const isLegal = (r: ResolvedRecommendation) =>
      r.classification.binding_status === 'statutory_mandatory' ||
      r.classification.binding_status === 'regulatory_conditional_mandatory';
    const isClinical = (r: ResolvedRecommendation) =>
      r.classification.rec_type === 'clinical_preventive_screening' ||
      r.classification.rec_type === 'immunization' ||
      r.classification.rec_type === 'womens_preventive_health' ||
      r.classification.rec_type === 'pediatric_and_adolescent_health';

    const totalLegal = scopeRecs.filter(isLegal).length;
    const activeLegal = activeRecs.filter(isLegal).length;
    const totalClinical = scopeRecs.filter(isClinical).length;
    const activeClinical = activeRecs.filter(isClinical).length;

    const daytimeRecs = activeRecs.filter(
      (r) =>
        r.time.mode === 'clinical_or_office_visit' ||
        r.time.mode === 'contractor_or_service_visit',
    );
    const daytimeRawHrs = round2(
      daytimeRecs.reduce((sum, r) => sum + r.annual_hrs, 0),
    );
    const denomDaytimeHrs = Math.max(1, ptoAll.tier_1_mode_subtotal_hrs);
    const fullCalendarDays = Math.max(
      ptoAll.grand_total_true_daytime_8h_pto_days,
      round1((ptoAll.tier_1_true_daytime_subtotal_hrs / 8) * 1.4),
    );
    const unbundledPtoDays = round1((daytimeRawHrs / denomDaytimeHrs) * fullCalendarDays);
    const bundledPtoDays =
      tiers['tier-2'] && !tiers['tier-4']
        ? round1(Math.max(0.5, unbundledPtoDays * 0.52))
        : unbundledPtoDays;
    const ptoDaysLeft = round1(Math.max(0, BASELINE_PTO_BANK - bundledPtoDays));

    const riskCoveragePct = (Object.keys(TIER_RISK_WEIGHTS) as TriageTierId[]).reduce(
      (sum, tid) => sum + (tiers[tid] ? TIER_RISK_WEIGHTS[tid] : 0),
      0,
    );

    const scopeMaxWaking = withConditional ? fullWakingHrs : baseWakingHrs;
    const wakingSavedVsFull = round2(Math.max(0, scopeMaxWaking - effectiveWakingHrs));
    const wakingSavedPct = scopeMaxWaking > 0 ? round1((wakingSavedVsFull / scopeMaxWaking) * 100) : 0;

    const mentalLoadPct = Math.min(
      99,
      Math.max(
        8,
        Math.round(
          (activeRecs.length / Math.max(1, scopeRecs.length)) * 52 +
            (effectiveWakingHrs / Math.max(1, fullWakingHrs)) * 46,
        ),
      ),
    );

    return {
      scopeCount: scopeRecs.length,
      scopeMaxWaking,
      activeCount: activeRecs.length,
      rawWakingHrs,
      habitStackSavedHrs,
      effectiveWakingHrs,
      effectiveHrsPerWeek,
      wakingHrsRemaining: round2(Math.max(0, WAKING_YEAR_HRS - effectiveWakingHrs)),
      wakingSavedVsFull,
      wakingSavedPct,
      annualUsd,
      dedupAnnualUsd,
      smocOverlapUsd,
      postMortgageCashLeft,
      totalLegal,
      activeLegal,
      totalClinical,
      activeClinical,
      daytimeCount: daytimeRecs.length,
      daytimeRawHrs,
      unbundledPtoDays,
      bundledPtoDays,
      ptoDaysLeft,
      riskCoveragePct,
      mentalLoadPct,
    };
  };

  const sim = useMemo(
    () => computeSimulation(enabledTiers, includeConditional, habitStackPct),
    [
      enabledTiers,
      includeConditional,
      habitStackPct,
      incomeScenario,
      triageTiers,
      resolvedMap,
      fullWakingHrs,
      baseWakingHrs,
      ptoAll,
    ],
  );

  // Stream Act VII Escape Hatch triage relief (`0..1`) into the generative audio store
  // (caches cheaply when muted so enabling audio reflects the active Escape Hatch immediately,
  // while keeping Acts I–VI tension intact before the user enters Act VII or engages triage controls)
  useEffect(() => {
    const isTriageEngaged = hasUserSynced || activeChapter === 'act-7-survival';
    if (!isTriageEngaged) {
      pushTriageTelemetry(0, 0);
      return;
    }
    const triageRelief =
      fullWakingHrs > 0
        ? Math.max(0, Math.min(1, (fullWakingHrs - sim.effectiveWakingHrs) / fullWakingHrs))
        : 0;
    pushTriageTelemetry(triageRelief, sim.activeCount);
  }, [hasUserSynced, activeChapter, fullWakingHrs, sim.effectiveWakingHrs, sim.activeCount]);

  const pushToHud = (next: ReturnType<typeof computeSimulation>) => {
    setHudOverrides({
      complianceHrsSpent: next.effectiveWakingHrs,
      wakingHrsRemaining: next.wakingHrsRemaining,
      annualUsdSpent: next.annualUsd,
      postMortgageCashLeft: next.postMortgageCashLeft,
      ptoDaysLeft: next.ptoDaysLeft,
      mentalLoadPct: next.mentalLoadPct,
    });
    setHasUserSynced(true);
  };

  const applyConfig = (
    nextTiers: TierToggleMap,
    nextConditional: boolean,
    nextStackPct: number,
  ) => {
    setEnabledTiers(nextTiers);
    setIncludeConditional(nextConditional);
    setHabitStackPct(nextStackPct);
    const nextSim = computeSimulation(nextTiers, nextConditional, nextStackPct);
    pushToHud(nextSim);
  };

  const handleToggleTier = (tierId: TriageTierId) => {
    const nextTiers = { ...enabledTiers, [tierId]: !enabledTiers[tierId] };
    applyConfig(nextTiers, includeConditional, habitStackPct);
  };

  const handleResetFullCorpus = () => {
    const allOn: TierToggleMap = {
      'tier-1': true,
      'tier-2': true,
      'tier-3': true,
      'tier-4': true,
    };
    applyConfig(allOn, true, 0);
  };

  const handleReleaseHud = () => {
    resetHudOverrides();
    setHasUserSynced(false);
  };

  const isEscapeHatch =
    enabledTiers['tier-1'] &&
    enabledTiers['tier-2'] &&
    !enabledTiers['tier-3'] &&
    !enabledTiers['tier-4'];

  const hasActiveOverrides = Object.keys(hudOverrides).length > 0;

  const protocolLabel =
    persona === 'married-father'
      ? 'Father Protocol:'
      : persona === 'married-mother'
        ? 'Mother Protocol:'
        : 'Solo Protocol:';

  return (
    <div className="space-y-6">
      {/* Top Preset & Scope Control Strip */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-950/75 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400 mr-1">
              Loadouts:
            </span>
            <button
              type="button"
              onClick={() =>
                applyConfig(
                  { 'tier-1': true, 'tier-2': true, 'tier-3': false, 'tier-4': false },
                  includeConditional,
                  habitStackPct,
                )
              }
              className={cn(
                'rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium transition-all cursor-pointer',
                isEscapeHatch
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100 shadow-xs'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-emerald-400/50 hover:text-white',
              )}
            >
              Tiers 1+2 Escape Hatch ({tiers12WkAll.toFixed(2)}h/wk)
            </button>
            <button
              type="button"
              onClick={() =>
                applyConfig(
                  { 'tier-1': true, 'tier-2': true, 'tier-3': true, 'tier-4': false },
                  includeConditional,
                  30,
                )
              }
              className={cn(
                'rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium transition-all cursor-pointer',
                enabledTiers['tier-1'] &&
                  enabledTiers['tier-2'] &&
                  enabledTiers['tier-3'] &&
                  !enabledTiers['tier-4']
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-amber-400/50 hover:text-white',
              )}
            >
              T1–T3 Habit-Stacked (30%)
            </button>
            <button
              type="button"
              onClick={() =>
                applyConfig(
                  { 'tier-1': true, 'tier-2': false, 'tier-3': false, 'tier-4': false },
                  includeConditional,
                  habitStackPct,
                )
              }
              className={cn(
                'rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium transition-all cursor-pointer',
                enabledTiers['tier-1'] &&
                  !enabledTiers['tier-2'] &&
                  !enabledTiers['tier-3'] &&
                  !enabledTiers['tier-4']
                  ? 'border-red-400/70 bg-red-500/20 text-red-100'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-red-400/50 hover:text-white',
              )}
            >
              Tier 1 Law &amp; Survival Only
            </button>
          </div>

          {/* Scope Toggle + HUD Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => applyConfig(enabledTiers, true, habitStackPct)}
                className={cn(
                  'rounded-md px-2.5 py-1 transition-colors cursor-pointer',
                  includeConditional
                    ? 'bg-amber-500/25 text-amber-100 font-semibold'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                All {fullRecCount} (incl. Conditional)
              </button>
              <button
                type="button"
                onClick={() => applyConfig(enabledTiers, false, habitStackPct)}
                className={cn(
                  'rounded-md px-2.5 py-1 transition-colors cursor-pointer',
                  !includeConditional
                    ? 'bg-sky-500/25 text-sky-100 font-semibold'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {baseRecCount} Baseline (Univ + Age)
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetFullCorpus}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-1.5 font-mono text-[11px] font-medium text-amber-200 hover:border-amber-400 hover:bg-amber-500/25 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset HUD to Full {fullRecCount}</span>
            </button>

            {hasActiveOverrides && (
              <button
                type="button"
                onClick={handleReleaseHud}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-[10px] text-slate-300 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
                title="Release Tactical HUD back to scroll-linked presets"
              >
                <span>Release HUD</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Telemetry Readout Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Waking Hours / Yr */}
          <div className="rounded-xl border border-amber-500/30 bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <span>Waking Hours / Yr</span>
              <Clock className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-ivory">
              {sim.effectiveWakingHrs.toFixed(2)}
              <span className="text-xs font-normal text-slate-400 ml-1">h</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-amber-300">
              {sim.effectiveHrsPerWeek.toFixed(2)} hrs/wk
              {sim.habitStackSavedHrs > 0 && (
                <span className="text-emerald-300 ml-1">
                  (−{sim.habitStackSavedHrs.toFixed(0)}h stacked)
                </span>
              )}
            </div>
          </div>

          {/* Directives Active */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <span>Active Directives</span>
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-ivory">
              {sim.activeCount}
              <span className="text-sm font-normal text-slate-400">/{sim.scopeCount}</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-300">
              {round1((sim.activeCount / Math.max(1, sim.scopeCount)) * 100)}% of active role
            </div>
          </div>

          {/* Annual USD */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <span>{married ? 'Role Assigned USD' : 'Annual Direct USD'}</span>
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-ivory">
              ${sim.annualUsd.toLocaleString()}
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-400">
              ${sim.dedupAnnualUsd.toLocaleString()} post-SMOC dedup
            </div>
          </div>

          {/* PTO / Daytime Visits Impact */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <span>{isSahmMother ? 'Daytime Visit Load' : 'Weekday PTO Burn'}</span>
              <CalendarClock className="h-3.5 w-3.5 text-sky-400" />
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-ivory">
              {isSahmMother ? (
                <>
                  {sim.daytimeRawHrs.toFixed(1)}
                  <span className="text-xs font-normal text-slate-400 ml-1">hrs</span>
                </>
              ) : (
                <>
                  {sim.bundledPtoDays.toFixed(1)}
                  <span className="text-xs font-normal text-slate-400 ml-1">days</span>
                </>
              )}
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-400">
              {sim.daytimeCount} daytime visits (
              {isSahmMother
                ? `${round1(sim.daytimeRawHrs / 8).toFixed(1)}× 8h days`
                : `${sim.daytimeRawHrs.toFixed(1)}h raw`}
              )
            </div>
          </div>

          {/* Risk Shield Coverage */}
          <div
            className={cn(
              'rounded-xl border p-3.5',
              sim.activeLegal < sim.totalLegal
                ? 'border-red-500/50 bg-red-950/30'
                : 'border-emerald-500/40 bg-emerald-950/25',
            )}
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <span>Risk Shield</span>
              {sim.activeLegal < sim.totalLegal ? (
                <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              )}
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-ivory">
              {sim.riskCoveragePct}%
            </div>
            <div className="mt-1 font-mono text-[11px]">
              {sim.activeLegal < sim.totalLegal ? (
                <span className="text-red-300">
                  ⚠ Law gap: {sim.activeLegal}/{sim.totalLegal} legal
                </span>
              ) : (
                <span className="text-emerald-300">
                  Law {sim.activeLegal}/{sim.totalLegal} · Health {sim.activeClinical}/
                  {sim.totalClinical}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Bar & HUD Live Status */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-200">
              <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                {isEscapeHatch && includeConditional ? (
                  <>
                    <strong className="text-emerald-300">
                      {getPersonaShortModeLabel(persona, motherWorkMode)} · Tiers 1+2 Escape Hatch:
                    </strong>{' '}
                    {tiers12Recs}/{fullRecCount} directives (100% legal + preventive shield) in just{' '}
                    <strong className="font-mono text-amber-200">
                      {tiers12HrsAll.toFixed(2)}h/yr ({tiers12WkAll.toFixed(2)}h/wk)
                    </strong>{' '}
                    — reclaiming{' '}
                    <strong className="font-mono text-emerald-300">
                      {(fullWakingHrs - tiers12HrsAll).toFixed(2)}h/yr ({tiers12PctSaved}%)
                    </strong>
                    .
                  </>
                ) : (
                  <>
                    Selected loadout uses{' '}
                    <strong className="font-mono text-amber-200">
                      {sim.effectiveWakingHrs.toFixed(2)}h/yr
                    </strong>{' '}
                    vs.{' '}
                    <strong className="font-mono text-slate-300">
                      {sim.scopeMaxWaking.toFixed(2)}h/yr
                    </strong>{' '}
                    full scope — reclaiming{' '}
                    <strong className="font-mono text-emerald-300">
                      {sim.wakingSavedVsFull.toFixed(2)}h/yr ({sim.wakingSavedPct}%)
                    </strong>
                    .
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasUserSynced ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  <Radio className="h-3 w-3 animate-pulse" />
                  TACTICAL HUD LIVE-SYNCED
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => pushToHud(sim)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-950/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200 hover:border-cyan-400 hover:text-white transition-colors cursor-pointer"
                >
                  <Activity className="h-3 w-3" />
                  Sync Loadout to HUD
                </button>
              )}
            </div>
          </div>

          {/* Visual Bar */}
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-500 via-emerald-400 to-amber-400 transition-all duration-300"
              style={{
                width: `${Math.min(100, (sim.effectiveWakingHrs / Math.max(1, sim.scopeMaxWaking)) * 100)}%`,
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
            <span>0h</span>
            <span>
              Tiers 1+2 Benchmark: {tiers12HrsAll.toFixed(2)}h (
              {round1((tiers12HrsAll / Math.max(1, fullWakingHrs)) * 100)}%)
            </span>
            <span>Full Scope: {sim.scopeMaxWaking.toFixed(2)}h (100%)</span>
          </div>
        </div>
      </div>

      {/* 4 Interactive Triage Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {triageTiers.map((tier) => {
          const isEnabled = enabledTiers[tier.id];
          const accent = TIER_ACCENTS[tier.id];
          const isExpanded = expandedTier === tier.id;

          const tierRecs = tier.recIds
            .map((id) => resolvedMap.get(id))
            .filter((r): r is ResolvedRecommendation =>
              Boolean(r && (includeConditional || r.applicability !== 'conditional')),
            );

          const tierHrsRaw = includeConditional ? tier.wakingHrsAll : tier.wakingHrsBaseline;
          const tierHrsEffective =
            tier.id === 'tier-3' && isEnabled
              ? round2(tierHrsRaw * (1 - habitStackPct / 100))
              : tierHrsRaw;
          const tierHrsPerWk = round2(tierHrsEffective / 52);
          const tierUsd = includeConditional ? tier.annualUsdAll : tier.annualUsdBaseline;

          return (
            <div
              key={tier.id}
              className={cn(
                'flex flex-col rounded-2xl border transition-all duration-200 backdrop-blur-md',
                isEnabled
                  ? `${accent.border} ${accent.activeBg}`
                  : 'border-slate-800/90 bg-slate-950/50 opacity-75 hover:opacity-95',
              )}
            >
              <div className="p-4 sm:p-5 flex-1">
                {/* Header & Toggle */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                          accent.badge,
                        )}
                      >
                        Tier {tier.tierNumber}
                      </span>
                      <span className="font-mono text-xs text-slate-300">
                        {tierRecs.length} recs · {tierHrsEffective.toFixed(2)}h/yr (
                        {tierHrsPerWk.toFixed(2)}h/wk)
                      </span>
                    </div>
                    <h4 className="mt-2 font-serif text-xl text-ivory leading-snug">
                      {tier.name.replace(/^Tier \d:\s*/, '')}
                    </h4>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isEnabled}
                    onClick={() => handleToggleTier(tier.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition-all shrink-0 cursor-pointer',
                      isEnabled
                        ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200',
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        'h-3.5 w-3.5',
                        isEnabled ? 'text-emerald-300' : 'text-slate-600',
                      )}
                    />
                    <span>{isEnabled ? 'ACTIVE' : 'SKIPPED'}</span>
                  </button>
                </div>

                {/* Mandate & Role-Tailored Execution Rule */}
                <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                  {tier.operationalMandate}
                </p>
                <p className="mt-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-[11px] leading-relaxed text-slate-300">
                  <strong className="font-mono uppercase tracking-wider text-[10px] text-amber-300 mr-1.5">
                    {protocolLabel}
                  </strong>
                  {tier.soloExecutionRule}
                </p>

                {/* Metrics Strip */}
                <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-300">
                  <span>
                    Spend: <strong className="text-ivory">${tierUsd.toLocaleString()}/yr</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Waking Share: <strong className="text-ivory">{tier.pctOfWakingTime}%</strong>
                  </span>
                  {tier.includesSleepHrs && (
                    <>
                      <span>·</span>
                      <span className="text-sky-300">
                        +{tier.includesSleepHrs.toLocaleString()}h sleep (<CitationLink id="REC-021" />)
                      </span>
                    </>
                  )}
                </div>

                {/* Tier 3 Dedicated 80/20 Habit-Stacking Efficiency Slider */}
                {tier.id === 'tier-3' && (
                  <div className="mt-4 rounded-xl border border-amber-500/35 bg-amber-950/25 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="habit-stack-slider"
                        className="font-mono text-[11px] font-semibold text-amber-200"
                      >
                        80/20 Habit-Stacking Overlap Efficiency
                      </label>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-xs font-bold text-amber-200">
                        {habitStackPct}% overlap (−
                        {round2(tierHrsRaw * (habitStackPct / 100)).toFixed(1)}h/yr)
                      </span>
                    </div>
                    <input
                      id="habit-stack-slider"
                      type="range"
                      min={0}
                      max={40}
                      step={1}
                      value={habitStackPct}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const nextTiers = enabledTiers['tier-3']
                          ? enabledTiers
                          : { ...enabledTiers, 'tier-3': true };
                        applyConfig(nextTiers, includeConditional, val);
                      }}
                      className="mt-2.5 w-full accent-amber-400 cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                      <span>0% (Sequential · {tierHrsRaw.toFixed(0)}h)</span>
                      <span>20% ({married ? 'Family Batch + Youth Sports' : 'Batch-Cook + Social Run'})</span>
                      <span>40% (Max Stack · {round2(tierHrsRaw * 0.6).toFixed(0)}h)</span>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-300 leading-relaxed">
                      {married ? (
                        <>
                          Stacks Sunday batch dinners into school lunches (
                          <CitationLink id="REC-004" />, <CitationLink id="REC-146" />) and family
                          active outings covering adult fitness + youth 60-min movement + social
                          connection (<CitationLink id="REC-001" />, <CitationLink id="REC-144" />,{' '}
                          <CitationLink id="REC-026" />) instead of running{' '}
                          {tierHrsRaw.toFixed(2)}h sequentially.
                        </>
                      ) : (
                        <>
                          Stacks batch meal prep + food safety (<CitationLink id="REC-004" />,{' '}
                          <CitationLink id="REC-031" />) and running/cycling clubs for aerobic +
                          social (<CitationLink id="REC-001" />, <CitationLink id="REC-026" />)
                          instead of running {tierHrsRaw.toFixed(2)}h sequentially.
                        </>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Expandable Record List */}
              <div className="border-t border-slate-800/80 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setExpandedTier(isExpanded ? null : tier.id)}
                  className="flex w-full items-center justify-between font-mono text-[11px] text-slate-300 hover:text-amber-200 transition-colors cursor-pointer"
                >
                  <span>
                    {isExpanded ? 'Hide' : 'Inspect'} all {tierRecs.length} directives in Tier{' '}
                    {tier.tierNumber}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {isExpanded && (
                  <div
                    data-lenis-prevent
                    className="mt-3 max-h-72 overflow-y-auto overscroll-contain space-y-1.5 pr-1"
                  >
                    {tierRecs.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-start justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-950/75 px-2.5 py-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <CitationLink id={rec.id} variant="badge" />
                            {rec.applicability === 'conditional' && (
                              <span className="rounded bg-purple-950/80 border border-purple-500/40 px-1 py-0.5 font-mono text-[9px] text-purple-200">
                                [C]
                              </span>
                            )}
                            {rec.applicability === 'age_subset' && (
                              <span className="rounded bg-sky-950/80 border border-sky-500/40 px-1 py-0.5 font-mono text-[9px] text-sky-200">
                                [A]
                              </span>
                            )}
                            {married && (
                              <span
                                className={cn(
                                  'rounded border px-1 py-0.5 font-mono text-[9px]',
                                  getRoleFocusChipStyle(rec.role_focus),
                                )}
                              >
                                {formatRoleFocusCompact(rec.role_focus)}
                              </span>
                            )}
                            <span className="text-slate-100 font-medium leading-snug">
                              {rec.title}
                            </span>
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono text-[10px] text-slate-400">
                          <div className="text-amber-200">
                            {rec.time.mode === 'biological_sleep'
                              ? '2,555h sleep'
                              : `${rec.annual_hrs.toFixed(2)}h`}
                          </div>
                          {rec.est_annual_usd > 0 && (
                            <div className="text-emerald-300">
                              ${rec.est_annual_usd.toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Calendar,
  Home,
  Landmark,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  INSURANCE_DEDUP_FAMILY_USD,
  INSURANCE_DEDUP_SOLO_USD,
  PART_TIME_MOTHER_MEDIAN_USD,
  calculateTaxAndCashFlow,
  getIncomeScenariosForPersona,
} from '@/data/benchmarks';
import { getCombinedHouseholdSummary, getPersonaSummary } from '@/data/database';
import { setSelectedIncomeScenario, useAppStore } from '@/lib/appStore';
import { pushFinancialTelemetry } from '@/lib/audio';
import { cn } from '@/lib/cn';
import type { HousingPreset, TaxYearRuleSet } from '@/types';

type StateTaxMode = '4pct' | '0pct';
type ComplianceScope = 'all' | 'baseline';

interface QuickPreset {
  id: string;
  label: string;
  short: string;
  breadwinnerGross: number;
  spouseGross: number;
  scenarioId: string;
  badge?: string;
}

const MARRIED_PRESETS: QuickPreset[] = [
  {
    id: 'same-salary-shock',
    label: 'Same-Salary Shock (SAHM)',
    short: '$76,284',
    breadwinnerGross: 76284,
    spouseGross: 0,
    scenarioId: 'mfj-1e-76k-4pct',
    badge: 'CEX Insolvent',
  },
  {
    id: 'married-peak-sahm',
    label: 'Married Male Peak (SAHM)',
    short: '$86,502',
    breadwinnerGross: 86502,
    spouseGross: 0,
    scenarioId: 'mfj-1e-86k-4pct',
  },
  {
    id: 'same-salary-pt',
    label: 'Same-Salary + PT Wife',
    short: '$99,268',
    breadwinnerGross: 76284,
    spouseGross: PART_TIME_MOTHER_MEDIAN_USD,
    scenarioId: 'mfj-15e-99k-4pct',
    badge: '12% Sweet Spot',
  },
  {
    id: 'peak-15-earner',
    label: '1.5-Earner Peak (+PT Wife)',
    short: '$109,486',
    breadwinnerGross: 86502,
    spouseGross: PART_TIME_MOTHER_MEDIAN_USD,
    scenarioId: 'mfj-15e-109k-4pct',
    badge: '+$17.5k Net',
  },
];

const SINGLE_MALE_PRESETS: QuickPreset[] = [
  {
    id: 'bls-45-54',
    label: 'BLS FT Men 45–54',
    short: '$76,284',
    breadwinnerGross: 76284,
    spouseGross: 0,
    scenarioId: 'bls-men-45-54-4pct',
  },
  {
    id: 'census-ft',
    label: 'Census FT Men',
    short: '$71,090',
    breadwinnerGross: 71090,
    spouseGross: 0,
    scenarioId: 'census-ft-male-4pct',
  },
  {
    id: 'solo-hh',
    label: 'Solo Male HH',
    short: '$58,000',
    breadwinnerGross: 58000,
    spouseGross: 0,
    scenarioId: 'census-solo-male-4pct',
  },
];

const SINGLE_FEMALE_PRESETS: QuickPreset[] = [
  {
    id: 'sf-bls-45-54',
    label: 'BLS Women 45–54 (79.5%)',
    short: '$60,632',
    breadwinnerGross: 60632,
    spouseGross: 0,
    scenarioId: 'solo-female-60k-4pct',
  },
  {
    id: 'sf-census-ft',
    label: 'Census FT Women',
    short: '$57,520',
    breadwinnerGross: 57520,
    spouseGross: 0,
    scenarioId: 'solo-female-57k-4pct',
  },
  {
    id: 'sf-solo-hh',
    label: 'Female Solo HH',
    short: '$44,870',
    breadwinnerGross: 44870,
    spouseGross: 0,
    scenarioId: 'solo-female-44k-4pct',
    badge: '99.5% Stress',
  },
];

export function CashFlowWaterfall() {
  const { persona, motherWorkMode, activeChapter } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPtDefault = isMarried && motherWorkMode === 'part-time';

  const presets = isMarried
    ? MARRIED_PRESETS
    : persona === 'single-female'
      ? SINGLE_FEMALE_PRESETS
      : SINGLE_MALE_PRESETS;

  // Keep reference to getIncomeScenariosForPersona for verified scenario alignment
  const personaScenarios = useMemo(() => getIncomeScenariosForPersona(persona), [persona]);

  const [activePresetId, setActivePresetId] = useState<string>(
    isMarried
      ? isPtDefault
        ? 'same-salary-pt'
        : 'same-salary-shock'
      : presets[0].id,
  );
  const [breadwinnerGross, setBreadwinnerGross] = useState<number>(
    presets[0].breadwinnerGross,
  );
  const [spouseGross, setSpouseGross] = useState<number>(
    isMarried && isPtDefault ? PART_TIME_MOTHER_MEDIAN_USD : 0,
  );
  const [housingPreset, setHousingPreset] = useState<Exclude<HousingPreset, 'custom'>>(
    isMarried ? 'cex-family' : 'acs-mortgaged',
  );
  const [taxYear, setTaxYear] = useState<TaxYearRuleSet>('2024');
  const [stateTaxMode, setStateTaxMode] = useState<StateTaxMode>('4pct');
  const [scope, setScope] = useState<ComplianceScope>('all');
  const [hasUserInteracted, setHasUserInteracted] = useState<boolean>(false);

  // Re-sync defaults cleanly whenever persona or motherWorkMode changes
  useEffect(() => {
    setHasUserInteracted(false);
    if (isMarried) {
      const targetPreset =
        motherWorkMode === 'part-time' ? MARRIED_PRESETS[2] : MARRIED_PRESETS[0];
      setActivePresetId(targetPreset.id);
      setBreadwinnerGross(targetPreset.breadwinnerGross);
      setSpouseGross(targetPreset.spouseGross);
      setHousingPreset('cex-family');
      setSelectedIncomeScenario(targetPreset.scenarioId);
    } else if (persona === 'single-female') {
      const p = SINGLE_FEMALE_PRESETS[0];
      setActivePresetId(p.id);
      setBreadwinnerGross(p.breadwinnerGross);
      setSpouseGross(0);
      setHousingPreset('acs-mortgaged');
      setSelectedIncomeScenario(p.scenarioId);
    } else {
      const p = SINGLE_MALE_PRESETS[0];
      setActivePresetId(p.id);
      setBreadwinnerGross(p.breadwinnerGross);
      setSpouseGross(0);
      setHousingPreset('acs-mortgaged');
      setSelectedIncomeScenario(p.scenarioId);
    }
  }, [persona, motherWorkMode, isMarried]);

  // Release manual Act IV insolvency lock cleanly when returning to Act I or arriving in Act VII Escape Hatch
  useEffect(() => {
    if (activeChapter === 'act-1-awakening' || activeChapter === 'act-7-survival') {
      setHasUserInteracted(false);
    }
  }, [activeChapter]);

  const handleSelectPreset = (p: QuickPreset) => {
    setHasUserInteracted(true);
    setActivePresetId(p.id);
    setBreadwinnerGross(p.breadwinnerGross);
    setSpouseGross(p.spouseGross);
    setSelectedIncomeScenario(p.scenarioId);
  };

  // Determine exact DB compliance outlays matching the active role & spouse employment state
  const effectiveSpouseWorking = isMarried && spouseGross > 0;
  const effectiveMode = effectiveSpouseWorking ? 'part-time' : 'stay-at-home';

  const complianceAllUsd = useMemo(() => {
    if (isMarried) {
      return getCombinedHouseholdSummary(effectiveMode).overall_all_records
        .deduplicated_household_usd;
    }
    return getPersonaSummary(persona).overall_all_records.est_annual_usd;
  }, [isMarried, effectiveMode, persona]);

  const complianceBaseUsd = useMemo(() => {
    if (isMarried) {
      return getCombinedHouseholdSummary(effectiveMode).universal_plus_age_subset_baseline
        .deduplicated_household_usd;
    }
    return getPersonaSummary(persona).universal_plus_age_subset_baseline.est_annual_usd;
  }, [isMarried, effectiveMode, persona]);

  const insuranceDedupUsd = isMarried ? INSURANCE_DEDUP_FAMILY_USD : INSURANCE_DEDUP_SOLO_USD;

  const calc = useMemo(() => {
    const stateRate = stateTaxMode === '4pct' ? 4.0 : 0;
    const res = calculateTaxAndCashFlow({
      filingStatus: isMarried ? 'mfj' : 'single',
      breadwinnerGrossUsd: breadwinnerGross,
      spouseGrossUsd: isMarried ? spouseGross : 0,
      qualifyingChildren: isMarried ? 2 : 0,
      stateTaxRatePct: stateRate,
      taxYear,
      housingPreset,
      complianceAllUsd,
      complianceBaseUsd,
      insuranceDedupUsd,
      kffHealthPremiumUsd: isMarried ? 6296 : 1368,
      usdaFoodUsd: isMarried ? 13434 : persona === 'single-female' ? 3820 : 4395,
      termLifeUsd: isMarried ? 2076 : 0,
    });

    // Compare against solo-filer federal tax at identical breadwinner salary for MFJ tax shield display
    const singleCounterfactual = isMarried
      ? calculateTaxAndCashFlow({
          filingStatus: 'single',
          breadwinnerGrossUsd: breadwinnerGross,
          spouseGrossUsd: 0,
          qualifyingChildren: 0,
          stateTaxRatePct: stateRate,
          taxYear,
          housingPreset: 'acs-mortgaged',
        })
      : null;

    const activeHeadlineCompliance = scope === 'all' ? complianceAllUsd : complianceBaseUsd;
    const activeDedupCompliance =
      scope === 'all' ? res.dedupComplianceAllUsd : res.dedupComplianceBaseUsd;
    const activePctPostHousing =
      scope === 'all' ? res.dedupAllPctOfPostHousing : res.dedupBasePctOfPostHousing;
    const activePctNet = scope === 'all' ? res.headlineAllPctOfNet : res.headlineBasePctOfNet;
    const remainingCash = res.postHousingCashFlowUsd - activeDedupCompliance;
    const retirement10Pct = Math.round(res.totalGrossUsd * 0.1);
    const afterRetirementMargin = remainingCash - retirement10Pct;

    return {
      ...res,
      activeHeadlineCompliance,
      activeDedupCompliance,
      activePctPostHousing,
      activePctNet,
      remainingCash,
      retirement10Pct,
      afterRetirementMargin,
      mfjSameSalaryTaxCutUsd:
        singleCounterfactual && spouseGross === 0
          ? singleCounterfactual.fedTaxUsd - res.fedTaxUsd
          : null,
    };
  }, [
    isMarried,
    breadwinnerGross,
    spouseGross,
    stateTaxMode,
    taxYear,
    housingPreset,
    complianceAllUsd,
    complianceBaseUsd,
    insuranceDedupUsd,
    persona,
    scope,
  ]);

  // Stream normalized cash-flow strain & insolvency state into the generative audio store
  useEffect(() => {
    const rawInsolvent = calc.remainingCash < 0;
    const rawStress = rawInsolvent
      ? 1
      : Math.max(0, Math.min(1, (calc.activePctPostHousing - 25) / 70));

    const inFinancialActs =
      activeChapter === 'act-4-office' ||
      activeChapter === 'act-5-clinic' ||
      activeChapter === 'act-6-radar';

    if (hasUserInteracted || inFinancialActs) {
      pushFinancialTelemetry(rawStress, rawInsolvent);
    } else if (activeChapter === 'act-7-survival') {
      pushFinancialTelemetry(Math.min(rawStress, 0.6), false);
    } else {
      pushFinancialTelemetry(Math.min(rawStress, 0.3), false);
    }
  }, [calc.activePctPostHousing, calc.remainingCash, activeChapter, hasUserInteracted]);

  const barScale = Math.max(calc.totalGrossUsd, 1);
  const housingLabel =
    housingPreset === 'cex-family'
      ? 'Housing · BLS CEX Family w/ Kids ($34,952 incl. $3.7k ins.)'
      : housingPreset === 'acs-mortgaged'
        ? `Housing · Census ACS Mortgaged ($24,420 incl. $${insuranceDedupUsd.toLocaleString()} ins.)`
        : housingPreset === 'cex-solo'
          ? 'Housing · BLS CEX 1-Person Unit ($19,052 incl. $3.0k ins.)'
          : 'Housing · Paid-Off Free-and-Clear ($7,968 tax, ins., util.)';

  const segments = [
    {
      id: 'taxes',
      label: `Taxes (Fed $${calc.fedTaxUsd.toLocaleString()}${calc.childTaxCreditUsd > 0 ? ` after -$${calc.childTaxCreditUsd.toLocaleString()} CTC` : ''} + FICA $${calc.ficaUsd.toLocaleString()}${calc.stateTaxUsd > 0 ? ` + State $${calc.stateTaxUsd.toLocaleString()}` : ''})`,
      amount: calc.totalTaxUsd,
      pctOfGross: (calc.totalTaxUsd / barScale) * 100,
      color: 'bg-slate-500',
      textColor: 'text-slate-300',
    },
    {
      id: 'housing',
      label: housingLabel,
      amount: calc.housingAnnualUsd,
      pctOfGross: (calc.housingAnnualUsd / barScale) * 100,
      color: 'bg-sky-500',
      textColor: 'text-sky-300',
    },
    {
      id: 'compliance',
      label: `De-Duplicated Compliance (${scope === 'all' ? 'All' : 'Baseline'} − $${insuranceDedupUsd.toLocaleString()} ins.)`,
      amount: calc.activeDedupCompliance,
      pctOfGross: (calc.activeDedupCompliance / barScale) * 100,
      color: calc.activePctPostHousing >= 95 ? 'bg-rose-500' : 'bg-amber-500',
      textColor: calc.activePctPostHousing >= 95 ? 'text-rose-300' : 'text-amber-300',
    },
    {
      id: 'remaining',
      label: isMarried
        ? 'Remaining Cash (2 Autos, 401k, 529, Emergency Fund, Repairs)'
        : 'Remaining Cash (Auto, 401(k), Emergency Fund, Repairs & Life)',
      amount: calc.remainingCash,
      pctOfGross: Math.max(0, (calc.remainingCash / barScale) * 100),
      color: calc.remainingCash < 10000 ? 'bg-rose-600' : 'bg-emerald-500',
      textColor: calc.remainingCash < 10000 ? 'text-rose-300' : 'text-emerald-300',
    },
  ];

  const isInsolvent = calc.activePctPostHousing >= 95 || calc.remainingCash <= 0;
  const isTight = !isInsolvent && (calc.activePctPostHousing >= 40 || calc.afterRetirementMargin < 10000);

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Calculator className="h-3.5 w-3.5" />
            <span>
              Interactive {isMarried ? 'MFJ Family' : 'Solo'} Paycheck &amp; Cash-Flow Waterfall
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Exact IRS {taxYear === '2025-obbba' ? 'TY2025 OBBBA' : 'TY2024'}{' '}
            {isMarried ? 'MFJ + 2-Kid CTC' : 'Single-Filer'} brackets ({personaScenarios.length}{' '}
            verified benchmarks) + ${insuranceDedupUsd.toLocaleString()} insurance de-duplication.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <CitationLink
            id={isMarried ? 'bench-family-irs-mfj-obbba' : 'bench-irs-tax-2024'}
            variant="badge"
          >
            {isMarried ? 'IRS MFJ / OBBBA' : 'IRS TY2024'}
          </CitationLink>
          <CitationLink
            id={isMarried ? 'bench-family-bls-earnings-cex' : 'bench-census-acs-smoc-2024'}
            variant="badge"
          >
            {isMarried ? 'BLS CEX / ACS' : 'ACS SMOC'}
          </CitationLink>
        </div>
      </div>

      {/* Income Benchmark Presets */}
      <div className="space-y-3">
        <div
          className={cn(
            'grid gap-1.5',
            isMarried ? 'grid-cols-2' : 'grid-cols-3',
          )}
        >
          {presets.map((p) => {
            const active = activePresetId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p)}
                className={cn(
                  'rounded-xl border px-2.5 py-2 text-left transition-colors cursor-pointer',
                  active
                    ? 'border-amber-400/55 bg-amber-500/15 text-[#f4f1ea]'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700',
                )}
              >
                <div className="truncate text-[11px] font-medium leading-tight">{p.label}</div>
                <div className="mt-0.5 flex items-center justify-between gap-1.5">
                  <span className="font-hud text-xs font-semibold text-amber-300">{p.short}</span>
                  {p.badge && (
                    <span className="font-hud shrink-0 whitespace-nowrap rounded bg-slate-900/90 px-1.5 py-0.5 text-[9px] text-sky-300">
                      {p.badge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Salary Slider ($40k–$250k) + Spouse PT Income Toggle (Married) */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-950/65 px-3.5 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label
              htmlFor="custom-salary-slider"
              className="font-hud inline-flex items-center gap-1.5 text-[10.5px] tracking-wider text-slate-300 uppercase"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
              <span>
                {isMarried ? 'Breadwinner Salary' : 'Gross Annual Salary'}{' '}
                {activePresetId === 'custom' ? '(Custom)' : ''}
              </span>
            </label>
            <div className="font-hud flex items-center gap-2">
              <span className="text-sm font-bold text-[#f4f1ea]">
                ${breadwinnerGross.toLocaleString()}
                {isMarried && spouseGross > 0 && (
                  <span className="text-emerald-300"> + ${spouseGross.toLocaleString()}</span>
                )}
              </span>
              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-sky-300 ring-1 ring-slate-700/60">
                {calc.federalMarginalBracketPct}% {isMarried ? 'MFJ' : 'Single'}
              </span>
            </div>
          </div>

          <input
            id="custom-salary-slider"
            type="range"
            min={40000}
            max={250000}
            step={1000}
            value={breadwinnerGross}
            onChange={(e) => {
              setHasUserInteracted(true);
              setActivePresetId('custom');
              setBreadwinnerGross(Number(e.target.value));
            }}
            className="tactical-slider"
          />
          <div className="font-hud flex justify-between text-[10px] text-slate-500">
            <span>$40k</span>
            <span>{persona === 'single-female' ? '$60.6k median' : '$76.3k median'}</span>
            <span>$140k</span>
            <span>$250k</span>
          </div>

          {isMarried && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
              <span className="font-hud text-[10px] text-slate-400 uppercase">
                Spouse Earnings Overlay:
              </span>
              <div className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setHasUserInteracted(true);
                    setActivePresetId('custom');
                    setSpouseGross(0);
                  }}
                  className={cn(
                    'font-hud rounded-md px-2 py-0.5 text-[10px] transition-colors cursor-pointer',
                    spouseGross === 0
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                      : 'text-slate-400 hover:text-slate-200',
                  )}
                >
                  SAHM ($0)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHasUserInteracted(true);
                    setActivePresetId('custom');
                    setSpouseGross(PART_TIME_MOTHER_MEDIAN_USD);
                  }}
                  className={cn(
                    'font-hud rounded-md px-2 py-0.5 text-[10px] transition-colors cursor-pointer',
                    spouseGross === PART_TIME_MOTHER_MEDIAN_USD
                      ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200',
                  )}
                >
                  Part-Time (+$22,984)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4 Compact Control Toggles (Housing · Tax Year · State Tax · Scope) */}
        <div className="grid gap-2 sm:grid-cols-2">
          {/* Housing Preset Toggle */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <Home className="h-3 w-3 text-sky-400" />
              <span>Housing Cost Benchmark</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setHousingPreset('acs-mortgaged');
                }}
                className={cn(
                  'font-hud whitespace-nowrap rounded-md px-1 py-1 text-[9.5px] transition-colors cursor-pointer',
                  housingPreset === 'acs-mortgaged'
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                ACS $24.4k
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setHousingPreset(isMarried ? 'cex-family' : 'cex-solo');
                }}
                className={cn(
                  'font-hud whitespace-nowrap rounded-md px-1 py-1 text-[9.5px] transition-colors cursor-pointer',
                  housingPreset === 'cex-family' || housingPreset === 'cex-solo'
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {isMarried ? 'CEX $35.0k' : 'CEX $19.1k'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setHousingPreset('paid-off');
                }}
                className={cn(
                  'font-hud whitespace-nowrap rounded-md px-1 py-1 text-[9.5px] transition-colors cursor-pointer',
                  housingPreset === 'paid-off'
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Paid-Off $8k
              </button>
            </div>
          </div>

          {/* Tax Year Toggle (TY2024 vs TY2025 OBBBA) */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <Calendar className="h-3 w-3 text-emerald-400" />
              <span>IRS Tax Year Law</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setTaxYear('2024');
                }}
                title={
                  isMarried
                    ? 'TY2024: $29,200 MFJ standard deduction · $4,000 Child Tax Credit'
                    : 'TY2024: $14,600 single standard deduction'
                }
                className={cn(
                  'font-hud whitespace-nowrap rounded-md px-1.5 py-1 text-[9.5px] transition-colors cursor-pointer',
                  taxYear === '2024'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {isMarried ? 'TY24 · $4k CTC' : 'TY24 · $14.6k'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setTaxYear('2025-obbba');
                }}
                title={
                  isMarried
                    ? 'TY2025 OBBBA (P.L. 119-21): $31,500 MFJ standard deduction · $4,400 Child Tax Credit'
                    : 'TY2025 OBBBA (P.L. 119-21): $15,750 single standard deduction'
                }
                className={cn(
                  'font-hud whitespace-nowrap rounded-md px-1.5 py-1 text-[9.5px] transition-colors cursor-pointer',
                  taxYear === '2025-obbba'
                    ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {isMarried ? 'TY25 OBBBA · $4.4k' : 'OBBBA · $15.75k'}
              </button>
            </div>
          </div>

          {/* State Income Tax */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <Landmark className="h-3 w-3 text-slate-300" />
              <span>State Income Tax</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setStateTaxMode('4pct');
                }}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  stateTaxMode === '4pct'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                4.0% State Tax
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setStateTaxMode('0pct');
                }}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  stateTaxMode === '0pct'
                    ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                0% No-Tax State
              </button>
            </div>
          </div>

          {/* Compliance Scope */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <ShieldCheck className="h-3 w-3 text-amber-400" />
              <span>Compliance Scope</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setScope('all');
                }}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  scope === 'all'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                All (${(complianceAllUsd / 1000).toFixed(1)}k)
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasUserInteracted(true);
                  setScope('baseline');
                }}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  scope === 'baseline'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Base (${(complianceBaseUsd / 1000).toFixed(1)}k)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Proportional Paycheck Stack */}
      <div className="space-y-2.5 pt-1">
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-700/60">
          {segments.map((seg) => (
            <div
              key={seg.id}
              className={cn('h-full transition-all duration-500', seg.color)}
              style={{ width: `${Math.max(0, Math.min(100, seg.pctOfGross))}%` }}
              title={`${seg.label}: $${seg.amount.toLocaleString()}`}
            />
          ))}
        </div>

        {/* Waterfall Ledger Rows */}
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between rounded-lg bg-slate-950/40 px-3 py-1.5">
            <span className="font-medium text-slate-300">
              {isMarried ? 'Combined Household Gross Income' : 'Gross Annual W-2 Earnings'}
            </span>
            <span className="font-hud font-semibold text-[#f4f1ea]">
              ${calc.totalGrossUsd.toLocaleString()}
            </span>
          </div>

          {segments.map((seg) => (
            <div
              key={seg.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/70 bg-slate-950/60 px-3 py-1.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className={cn('h-2.5 w-2.5 shrink-0 rounded-sm', seg.color)} />
                <span className="truncate text-slate-300">{seg.label}</span>
              </div>
              <div className="font-hud flex shrink-0 items-center gap-2 text-[11px]">
                <span className={cn('font-semibold', seg.textColor)}>
                  {seg.id === 'remaining'
                    ? `${seg.amount < 0 ? '-' : ''}$${Math.abs(seg.amount).toLocaleString()}`
                    : `−$${seg.amount.toLocaleString()}`}
                </span>
                <span className="w-11 text-right text-slate-500">
                  {seg.pctOfGross.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Married Insight Banner (Insolvency vs 1.5-Earner Relief) OR Solo Dedup Banner */}
      {isMarried && isInsolvent ? (
        <div className="rounded-xl border border-rose-500/45 bg-rose-500/[0.09] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-rose-100">
          <div className="font-hud mb-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-rose-300 uppercase">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              Single-Earner Mathematical Insolvency ({calc.activePctPostHousing.toFixed(1)}% of
              Post-Housing Cash!)
            </span>
          </div>
          {calc.mfjSameSalaryTaxCutUsd !== null && (
            <>
              MFJ + CTC cuts federal tax{' '}
              <strong className="font-hud text-emerald-300">
                −${calc.mfjSameSalaryTaxCutUsd.toLocaleString()}/yr
              </strong>{' '}
              (leaving just ${calc.fedTaxUsd.toLocaleString()} federal tax), yet 4-person groceries,
              KFF health, term life &amp; family housing overwhelm it. Click{' '}
              <strong className="text-sky-300">Same-Salary + PT Wife</strong> above to see the 12%
              bracket rescue!
            </>
          )}
        </div>
      ) : isMarried && effectiveSpouseWorking ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.07] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-200">
          <div className="font-hud mb-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-emerald-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>1.5-Earner Tax Sweet Spot ({calc.federalMarginalBracketPct}% MFJ Bracket)</span>
          </div>
          Adding a ${spouseGross.toLocaleString()} part-time spouse at a{' '}
          <span className="font-hud text-emerald-300">23.65%</span> marginal wedge nets{' '}
          <strong className="font-hud text-emerald-300">+$17,548/yr</strong> (+$1,462/mo) inside the
          12% MFJ bracket—paying for the +$1,980 added care/ergo outlays 8.9× over while unlocking{' '}
          <CitationLink id="REC-178" variant="badge" />!
        </div>
      ) : null}

      {/* Explicit Insurance De-Duplication Banner */}
      <div className="rounded-xl border border-sky-500/30 bg-sky-500/[0.06] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-300">
        <strong className="font-hud text-[10.5px] uppercase tracking-wider text-sky-300">
          Housing Insurance De-Duplication (−${insuranceDedupUsd.toLocaleString()}/yr):{' '}
        </strong>
        Housing benchmarks already embed property &amp; flood insurance. We subtract{' '}
        <CitationLink id="REC-096" variant="badge" /> ({isMarried ? '$2,650' : '$2,100'}) +{' '}
        <CitationLink id="REC-078" variant="badge" /> ({isMarried ? '$1,050' : '$900'}) from
        headline spend (${calc.activeHeadlineCompliance.toLocaleString()}) so only{' '}
        <span className="font-hud font-semibold text-amber-200">
          ${calc.activeDedupCompliance.toLocaleString()}/yr
        </span>{' '}
        is charged against post-housing cash (
        <span className="font-hud text-slate-100">
          ${calc.postHousingCashFlowUsd.toLocaleString()}/yr
        </span>
        ).
      </div>

      {/* Live 3-KPI Readout */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5">
          <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
            After-Tax Net
          </div>
          <div className="font-hud mt-0.5 text-lg font-bold text-amber-300">
            ${calc.afterTaxNetUsd.toLocaleString()}
          </div>
          <div className="text-[10.5px] text-slate-400">
            {calc.effectiveTaxRatePct.toFixed(1)}% eff. tax · {calc.activePctNet.toFixed(1)}% net
          </div>
        </div>

        <div
          className={cn(
            'rounded-xl border px-3 py-2.5',
            isInsolvent
              ? 'border-rose-500/60 bg-rose-500/[0.12]'
              : isTight
                ? 'border-rose-500/45 bg-rose-500/[0.08]'
                : 'border-amber-500/35 bg-amber-500/[0.07]',
          )}
        >
          <div className="font-hud text-[9.5px] tracking-wider text-slate-300 uppercase">
            % Post-Housing Cash
          </div>
          <div
            className={cn(
              'font-hud mt-0.5 text-lg font-bold',
              isInsolvent || isTight ? 'text-rose-400' : 'text-amber-300',
            )}
          >
            {calc.activePctPostHousing >= 999 ? '>100%' : `${calc.activePctPostHousing.toFixed(1)}%`}
          </div>
          <div className="text-[10.5px] text-slate-400">De-duplicated burden</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5">
          <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
            Left / Month
          </div>
          <div
            className={cn(
              'font-hud mt-0.5 text-lg font-bold',
              calc.remainingCash < 12000 ? 'text-rose-400' : 'text-emerald-400',
            )}
          >
            {calc.remainingCash < 0 ? '-' : ''}$
            {Math.round(Math.abs(calc.remainingCash) / 12).toLocaleString()}
          </div>
          <div className="text-[10.5px] text-slate-400">
            After 10% 401(k): {calc.afterRetirementMargin < 0 ? '-' : ''}$
            {Math.round(Math.abs(calc.afterRetirementMargin) / 12).toLocaleString()}/mo
          </div>
        </div>
      </div>
    </div>
  );
}

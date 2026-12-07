import { useMemo, useState } from 'react';
import { Calculator, Home, Landmark, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { setSelectedIncomeScenario } from '@/lib/appStore';
import { cn } from '@/lib/cn';

type PresetId = 'bls-45-54' | 'census-ft' | 'solo-hh' | 'custom';
type HousingMode = 'mortgaged' | 'free-clear';
type StateTaxMode = '4pct' | '0pct';
type ComplianceScope = 'all-130' | 'baseline-107';

const PRESETS: Array<{
  id: Exclude<PresetId, 'custom'>;
  label: string;
  short: string;
  gross: number;
  citationId: string;
  scenario4pct: string;
  scenario0pct: string;
}> = [
  {
    id: 'bls-45-54',
    label: 'BLS FT Men 45–54',
    short: '$76,284',
    gross: 76284,
    citationId: 'bench-bls-earnings-2024',
    scenario4pct: 'bls-men-45-54-4pct',
    scenario0pct: 'bls-men-45-54-0pct',
  },
  {
    id: 'census-ft',
    label: 'Census FT Men',
    short: '$71,090',
    gross: 71090,
    citationId: 'bench-census-p60-286',
    scenario4pct: 'census-ft-male-4pct',
    scenario0pct: 'census-ft-male-0pct',
  },
  {
    id: 'solo-hh',
    label: 'Solo Male HH',
    short: '$58,000',
    gross: 58000,
    citationId: 'bench-census-p60-286',
    scenario4pct: 'census-solo-male-4pct',
    scenario0pct: 'census-solo-male-4pct',
  },
];

const SMOC_MORTGAGED = 24420; // $2,035/mo (ACS 2024)
const SMOC_FREE_CLEAR = 7968; // $664/mo (ACS 2024)
const SMOC_INSURANCE_DEDUP = 3000; // REC-096 ($2,100) + REC-078 ($900)

/** Exact IRS Rev. Proc. 2023-34 (TY2024) Single-Filer + FICA + Representative State Tax Model */
function computeTaxesTY2024(gross: number, stateTaxRatePct: number) {
  const stdDeduction = 14600;
  const taxable = Math.max(0, gross - stdDeduction);
  const brackets: Array<[number, number]> = [
    [11600, 0.1],
    [47150, 0.12],
    [100525, 0.22],
    [191950, 0.24],
    [243725, 0.32],
    [Infinity, 0.35],
  ];

  let fedExact = 0;
  let prev = 0;
  for (const [cap, rate] of brackets) {
    if (taxable > prev) {
      fedExact += (Math.min(taxable, cap) - prev) * rate;
      prev = cap;
    }
  }

  const ssTax = Math.min(gross, 168600) * 0.062;
  const medicareTax = gross * 0.0145;
  const ficaExact = ssTax + medicareTax;
  const stateExact = gross * (stateTaxRatePct / 100);
  const totalTaxExact = fedExact + ficaExact + stateExact;
  const netExact = gross - totalTaxExact;

  return {
    fed: Math.round(fedExact),
    fica: Math.round(ficaExact),
    state: Math.round(stateExact),
    totalTax: Math.round(totalTaxExact),
    net: Math.round(netExact),
    effTaxPct: (totalTaxExact / gross) * 100,
  };
}

export function CashFlowWaterfall() {
  const [preset, setPreset] = useState<PresetId>('bls-45-54');
  const [gross, setGross] = useState<number>(76284);
  const [housing, setHousing] = useState<HousingMode>('mortgaged');
  const [stateTaxMode, setStateTaxMode] = useState<StateTaxMode>('4pct');
  const [scope, setScope] = useState<ComplianceScope>('all-130');

  const handleSelectPreset = (p: (typeof PRESETS)[number]) => {
    setPreset(p.id);
    setGross(p.gross);
    setSelectedIncomeScenario(stateTaxMode === '4pct' ? p.scenario4pct : p.scenario0pct);
  };

  const handleStateTaxToggle = (next: StateTaxMode) => {
    setStateTaxMode(next);
    const activePreset = PRESETS.find((p) => p.id === preset);
    if (activePreset) {
      setSelectedIncomeScenario(next === '4pct' ? activePreset.scenario4pct : activePreset.scenario0pct);
    }
  };

  const calc = useMemo(() => {
    const stateRate = stateTaxMode === '4pct' ? 4.0 : 0;
    const tax = computeTaxesTY2024(gross, stateRate);
    const smoc = housing === 'mortgaged' ? SMOC_MORTGAGED : SMOC_FREE_CLEAR;
    const headlineCompliance = scope === 'all-130' ? 15313 : 13451;
    const dedupCompliance = headlineCompliance - SMOC_INSURANCE_DEDUP; // $12,313 or $10,451
    const postHousingCash = tax.net - smoc;
    const remainingCash = postHousingCash - dedupCompliance;
    const retirement10Pct = Math.round(gross * 0.1);
    const afterRetirementMargin = remainingCash - retirement10Pct;

    return {
      ...tax,
      smoc,
      headlineCompliance,
      dedupCompliance,
      postHousingCash,
      remainingCash,
      retirement10Pct,
      afterRetirementMargin,
      headlinePctGross: (headlineCompliance / gross) * 100,
      headlinePctNet: (headlineCompliance / Math.max(1, tax.net)) * 100,
      dedupPctPostHousing:
        postHousingCash > 0 ? (dedupCompliance / postHousingCash) * 100 : 100,
    };
  }, [gross, housing, stateTaxMode, scope]);

  const barScale = Math.max(gross, 1);
  const segments = [
    {
      id: 'taxes',
      label: `Taxes (Fed $${calc.fed.toLocaleString()} + FICA $${calc.fica.toLocaleString()}${calc.state > 0 ? ` + State $${calc.state.toLocaleString()}` : ''})`,
      amount: calc.totalTax,
      pctOfGross: (calc.totalTax / barScale) * 100,
      color: 'bg-slate-500',
      textColor: 'text-slate-300',
    },
    {
      id: 'housing',
      label:
        housing === 'mortgaged'
          ? 'Housing SMOC · Mortgaged (incl. $3,000 HO-3 + Flood ins.)'
          : 'Housing SMOC · Free-and-Clear (tax, ins., util.)',
      amount: calc.smoc,
      pctOfGross: (calc.smoc / barScale) * 100,
      color: 'bg-sky-500',
      textColor: 'text-sky-300',
    },
    {
      id: 'compliance',
      label: `De-Duplicated Federal Compliance (${scope === 'all-130' ? 'All-130' : 'Baseline-107'} − $3k SMOC ins.)`,
      amount: calc.dedupCompliance,
      pctOfGross: (calc.dedupCompliance / barScale) * 100,
      color: 'bg-amber-500',
      textColor: 'text-amber-300',
    },
    {
      id: 'remaining',
      label: 'Remaining Cash (Auto, 401(k), Emergency Fund, Repairs & Life)',
      amount: calc.remainingCash,
      pctOfGross: Math.max(0, (calc.remainingCash / barScale) * 100),
      color: calc.remainingCash < 12000 ? 'bg-rose-500' : 'bg-emerald-500',
      textColor: calc.remainingCash < 12000 ? 'text-rose-300' : 'text-emerald-300',
    },
  ];

  const isTight = calc.dedupPctPostHousing >= 35 || calc.afterRetirementMargin < 12000;

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Calculator className="h-3.5 w-3.5" />
            <span>Interactive Paycheck &amp; Cash-Flow Waterfall</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Exact IRS TY2024 single-filer brackets + Census ACS SMOC with $3,000 insurance de-duplication.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <CitationLink id="bench-irs-tax-2024" variant="badge">
            IRS TY2024
          </CitationLink>
          <CitationLink id="bench-census-acs-smoc-2024" variant="badge">
            ACS SMOC
          </CitationLink>
        </div>
      </div>

      {/* Income Benchmark Presets + Custom Slider */}
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-1.5">
          {PRESETS.map((p) => {
            const active = preset === p.id;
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
                <div className="truncate text-[11px] font-medium">{p.label}</div>
                <div className="font-hud text-xs font-semibold text-amber-300">{p.short}/yr</div>
              </button>
            );
          })}
        </div>

        {/* Custom Salary Slider ($40k–$200k) */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-950/65 px-3.5 py-2.5">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor="custom-salary-slider"
              className="font-hud inline-flex items-center gap-1.5 text-[10.5px] tracking-wider text-slate-300 uppercase"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
              <span>Gross Annual Salary {preset === 'custom' ? '(Custom)' : ''}</span>
            </label>
            <span className="font-hud text-base font-bold text-[#f4f1ea]">
              ${gross.toLocaleString()}/yr
            </span>
          </div>
          <input
            id="custom-salary-slider"
            type="range"
            min={40000}
            max={200000}
            step={1000}
            value={gross}
            onChange={(e) => {
              setPreset('custom');
              setGross(Number(e.target.value));
            }}
            className="tactical-slider"
          />
          <div className="font-hud mt-1 flex justify-between text-[10px] text-slate-500">
            <span>$40k</span>
            <span>$76.3k median</span>
            <span>$120k</span>
            <span>$200k</span>
          </div>
        </div>

        {/* 3 Toggle Controls */}
        <div className="grid gap-2 sm:grid-cols-3">
          {/* Housing SMOC Toggle */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <Home className="h-3 w-3 text-sky-400" />
              <span>Housing Status</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setHousing('mortgaged')}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  housing === 'mortgaged'
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Mortgaged $24.4k
              </button>
              <button
                type="button"
                onClick={() => setHousing('free-clear')}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  housing === 'free-clear'
                    ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Paid-Off $8.0k
              </button>
            </div>
          </div>

          {/* State Tax Toggle */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <Landmark className="h-3 w-3 text-slate-300" />
              <span>State Income Tax</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => handleStateTaxToggle('4pct')}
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
                onClick={() => handleStateTaxToggle('0pct')}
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

          {/* Compliance Scope Toggle */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
            <div className="font-hud mb-1 flex items-center gap-1 px-1 text-[9.5px] text-slate-400 uppercase">
              <ShieldCheck className="h-3 w-3 text-amber-400" />
              <span>Compliance Scope</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setScope('all-130')}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  scope === 'all-130'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                All 130 ($15.3k)
              </button>
              <button
                type="button"
                onClick={() => setScope('baseline-107')}
                className={cn(
                  'font-hud rounded-md px-1.5 py-1 text-[10px] transition-colors cursor-pointer',
                  scope === 'baseline-107'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Base 107 ($13.5k)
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
            <span className="font-medium text-slate-300">Gross Annual W-2 Earnings</span>
            <span className="font-hud font-semibold text-[#f4f1ea]">${gross.toLocaleString()}</span>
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

      {/* Explicit $3,000 SMOC Insurance De-Duplication Banner */}
      <div className="rounded-xl border border-sky-500/30 bg-sky-500/[0.06] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-300">
        <strong className="font-hud text-[10.5px] uppercase tracking-wider text-sky-300">
          SMOC Double-Count Adjustment (−$3,000/yr):{' '}
        </strong>
        Census SMOC already embeds property and flood insurance. We subtract{' '}
        <CitationLink id="REC-096" variant="badge" /> ($2,100) +{' '}
        <CitationLink id="REC-078" variant="badge" /> ($900) from headline spend ($
        {calc.headlineCompliance.toLocaleString()}) so only{' '}
        <span className="font-hud font-semibold text-amber-200">
          ${calc.dedupCompliance.toLocaleString()}/yr
        </span>{' '}
        is charged against post-housing cash flow (
        <span className="font-hud text-slate-100">${calc.postHousingCash.toLocaleString()}/yr</span>).
      </div>

      {/* Live 3-KPI Readout */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5">
          <div className="font-hud text-[9.5px] tracking-wider text-slate-400 uppercase">
            Headline % Net
          </div>
          <div className="font-hud mt-0.5 text-lg font-bold text-amber-300">
            {calc.headlinePctNet.toFixed(1)}%
          </div>
          <div className="text-[10.5px] text-slate-400">
            Net ${calc.net.toLocaleString()} ({calc.effTaxPct.toFixed(1)}% tax)
          </div>
        </div>

        <div
          className={cn(
            'rounded-xl border px-3 py-2.5',
            isTight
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
              isTight ? 'text-rose-400' : 'text-amber-300',
            )}
          >
            {calc.dedupPctPostHousing.toFixed(1)}%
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
              calc.remainingCash < 14000 ? 'text-rose-400' : 'text-emerald-400',
            )}
          >
            {calc.remainingCash < 0 ? '-' : ''}$
            {Math.round(Math.abs(calc.remainingCash) / 12).toLocaleString()}
          </div>
          <div className="text-[10.5px] text-slate-400">
            After 10% 401(k): ${Math.round(calc.afterRetirementMargin / 12).toLocaleString()}/mo
          </div>
        </div>
      </div>
    </div>
  );
}

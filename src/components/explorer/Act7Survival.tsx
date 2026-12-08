import { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  Database,
  ShieldCheck,
  Sliders,
  Users,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  PERSONA_META_MAP,
  getCombinedHouseholdSummary,
  getLegallyBindingRecsForPersona,
  getPersonaSummary,
  getTriageTiersForPersona,
} from '@/data/database';
import {
  openLaunchMenu,
  setMotherWorkMode,
  setPersona,
  useAppStore,
} from '@/lib/appStore';
import { cn } from '@/lib/cn';
import type { MotherWorkMode, PersonaId } from '@/types';
import { DatabaseExplorer } from './DatabaseExplorer';
import { MasterCalendar } from './MasterCalendar';
import { TriageSimulator } from './TriageSimulator';
import { getPersonaShortModeLabel, isMarriedPersona } from './roleFormatting';

type SurvivalTab = 'triage' | 'calendar' | 'armory';

const COMPARISON_ORDER: PersonaId[] = [
  'single-male',
  'single-female',
  'married-father',
  'married-mother',
];

function getTileAccent(persona: PersonaId): {
  active: string;
  dot: string;
  label: string;
} {
  switch (persona) {
    case 'married-father':
      return {
        active: 'border-sky-400/75 bg-sky-500/16 shadow-[0_0_24px_rgba(56,189,248,0.14)]',
        dot: 'bg-sky-400',
        label: 'text-sky-300',
      };
    case 'married-mother':
      return {
        active: 'border-emerald-400/75 bg-emerald-500/16 shadow-[0_0_24px_rgba(16,185,129,0.14)]',
        dot: 'bg-emerald-400',
        label: 'text-emerald-300',
      };
    case 'single-female':
      return {
        active: 'border-violet-400/75 bg-violet-500/16 shadow-[0_0_24px_rgba(167,139,250,0.14)]',
        dot: 'bg-violet-400',
        label: 'text-violet-300',
      };
    case 'single-male':
    default:
      return {
        active: 'border-amber-400/75 bg-amber-500/16 shadow-[0_0_24px_rgba(245,158,11,0.14)]',
        dot: 'bg-amber-400',
        label: 'text-amber-300',
      };
  }
}

/**
 * Act VII — Interactive Survival Mode Suite.
 * Bridges the 6 narrative chapters into an actionable, mathematically reconciled
 * survival console covering all 4 playable roles and all 190 U.S. federal directives.
 */
export function Act7Survival() {
  const { persona, motherWorkMode } = useAppStore();
  const [activeTab, setActiveTab] = useState<SurvivalTab>('triage');

  const married = isMarriedPersona(persona);
  const meta = PERSONA_META_MAP[persona];

  const summary = useMemo(
    () => getPersonaSummary(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const combined = useMemo(
    () => getCombinedHouseholdSummary(motherWorkMode),
    [motherWorkMode],
  );
  const triageTiers = useMemo(
    () => getTriageTiersForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const legalCount = useMemo(
    () => getLegallyBindingRecsForPersona(persona, motherWorkMode).length,
    [persona, motherWorkMode],
  );

  const comparisonCards = useMemo(() => {
    return COMPARISON_ORDER.map((id) => {
      const mode: MotherWorkMode =
        id === 'married-father' || id === 'married-mother' ? motherWorkMode : 'stay-at-home';
      const stats = getPersonaSummary(id, mode);
      const displayUsd =
        id === 'married-father' && stats.breadwinner_household_funding
          ? stats.breadwinner_household_funding.full_household_funded_all_usd
          : stats.overall_all_records.est_annual_usd;
      return {
        id,
        meta: PERSONA_META_MAP[id],
        stats,
        displayUsd,
      };
    });
  }, [motherWorkMode]);

  const activeRecCount = summary.overall_all_records.record_count;
  const wakingAnnualHrs = summary.overall_all_records.waking_annual_hrs;
  const wakingHrsPerWk = summary.overall_all_records.waking_hrs_per_week;
  const primarySpendUsd =
    persona === 'married-father' && summary.breadwinner_household_funding
      ? summary.breadwinner_household_funding.full_household_funded_all_usd
      : summary.overall_all_records.est_annual_usd;

  const tiers12Recs = triageTiers[0].recordCountAll + triageTiers[1].recordCountAll;
  const tiers12Hrs = Math.round((triageTiers[0].wakingHrsAll + triageTiers[1].wakingHrsAll) * 100) / 100;
  const tiers12Wk = Math.round((tiers12Hrs / 52) * 100) / 100;
  const tiers12Pct = Math.round((tiers12Recs / activeRecCount) * 1000) / 10;

  const survivalTabs: Array<{
    id: SurvivalTab;
    label: string;
    subtitle: string;
    icon: typeof Sliders;
  }> = [
    {
      id: 'triage',
      label: 'Triage Simulator',
      subtitle: `4 Tiers · T1+2: ${tiers12Wk.toFixed(2)}h/wk · Live HUD Sync`,
      icon: Sliders,
    },
    {
      id: 'calendar',
      label: `Master Calendar (${activeRecCount})`,
      subtitle: `8 Operational Horizons · ${meta.name}`,
      icon: Calendar,
    },
    {
      id: 'armory',
      label: `Database Armory (${activeRecCount} / 190)`,
      subtitle: 'Search · 6-Axis Filter · Role Focus',
      icon: Database,
    },
  ];

  return (
    <section
      id="act-7-survival"
      data-chapter="act-7-survival"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28"
    >
      {/* Editorial + Tactical Chapter Header */}
      <div className="rounded-3xl border border-slate-700/75 bg-[#080e1a]/88 p-6 sm:p-8 lg:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        {/* Compact 4-Persona + Combined Family Comparison Strip */}
        <div className="mb-7 rounded-2xl border border-slate-700/80 bg-slate-950/80 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-amber-300">
              <Users className="h-3.5 w-3.5 text-amber-400" />
              <span>4-Persona + Family Matrix · 1-Click Live Role Switch</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 font-mono text-[10px]">
                <Briefcase className="mx-1.5 h-3 w-3 text-slate-400 hidden sm:inline" />
                <button
                  type="button"
                  onClick={() => setMotherWorkMode('stay-at-home')}
                  className={cn(
                    'rounded-md px-2 py-1 transition-colors cursor-pointer',
                    motherWorkMode === 'stay-at-home'
                      ? 'bg-emerald-500/25 text-emerald-100 font-semibold'
                      : 'text-slate-400 hover:text-slate-200',
                  )}
                >
                  SAHM ($0)
                </button>
                <button
                  type="button"
                  onClick={() => setMotherWorkMode('part-time')}
                  className={cn(
                    'rounded-md px-2 py-1 transition-colors cursor-pointer',
                    motherWorkMode === 'part-time'
                      ? 'bg-amber-500/25 text-amber-100 font-semibold'
                      : 'text-slate-400 hover:text-slate-200',
                  )}
                >
                  PT Mother (20h)
                </button>
              </div>

              <button
                type="button"
                onClick={openLaunchMenu}
                className="rounded-lg border border-slate-700/80 bg-slate-900/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-200 hover:border-amber-400/60 hover:text-amber-200 transition-colors cursor-pointer"
              >
                Role Menu [M]
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {comparisonCards.map(({ id, meta: pMeta, stats, displayUsd }) => {
              const active = persona === id;
              const accent = getTileAccent(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPersona(id)}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer',
                    active
                      ? accent.active
                      : 'border-slate-800/90 bg-slate-900/60 hover:border-slate-600 hover:bg-slate-900/90',
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={cn(
                        'font-mono text-[10.5px] font-semibold truncate',
                        active ? accent.label : 'text-slate-200',
                      )}
                    >
                      {pMeta.name}
                    </span>
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full shrink-0',
                        active ? accent.dot : 'bg-slate-700',
                      )}
                    />
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-ivory">
                    {stats.overall_all_records.waking_hrs_per_week.toFixed(2)}
                    <span className="ml-0.5 text-[10px] font-normal text-slate-400">h/wk</span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>{stats.overall_all_records.record_count} recs</span>
                    <span className="text-emerald-300">
                      ${displayUsd.toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* 5th Tile: Combined Family of 4 Totals */}
            <div className="rounded-xl border border-sky-500/35 bg-gradient-to-br from-sky-950/35 to-emerald-950/25 px-3 py-2.5 text-left">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10.5px] font-semibold text-sky-200 truncate">
                  Combined Family (4P)
                </span>
                <span className="rounded bg-sky-500/20 px-1 py-0.5 font-mono text-[9px] text-sky-200">
                  {motherWorkMode === 'part-time' ? '1.5E' : 'SAHM'}
                </span>
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-ivory">
                {combined.overall_all_records.combined_adult_waking_hrs_per_week.toFixed(2)}
                <span className="ml-0.5 text-[10px] font-normal text-slate-300">h/wk</span>
              </div>
              <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-slate-300">
                <span>{combined.overall_all_records.unique_active_record_count} unique</span>
                <span className="text-emerald-300">
                  ${combined.overall_all_records.deduplicated_household_usd.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>
            Act VII · 09:30 PM · Living Room — Triage Console ·{' '}
            {getPersonaShortModeLabel(persona, motherWorkMode)}
          </span>
        </div>

        <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-ivory">
          The {tiers12Wk.toFixed(2)}-Hour {married ? 'Family ' : ''}Escape Hatch
        </h2>

        <p className="mt-4 max-w-4xl text-sm sm:text-base leading-relaxed text-slate-300">
          Trying to execute all <strong className="text-ivory font-mono">{activeRecCount}</strong>{' '}
          active U.S. federal directives for a{' '}
          <strong className="text-ivory">{getPersonaShortModeLabel(persona, motherWorkMode)}</strong>{' '}
          sequentially burns{' '}
          <strong className="text-ivory font-mono">{wakingAnnualHrs.toFixed(2)} waking hours/year</strong>{' '}
          (<strong className="text-amber-200 font-mono">{wakingHrsPerWk.toFixed(2)} hrs/wk</strong>)
          and{' '}
          <strong className="text-ivory font-mono">
            ${primarySpendUsd.toLocaleString()}/yr
          </strong>{' '}
          {married ? (
            <>
              — with combined married-couple compliance hitting{' '}
              <strong className="text-sky-200 font-mono">
                {combined.overall_all_records.combined_adult_waking_hrs.toFixed(2)}h/yr (
                {combined.overall_all_records.combined_adult_waking_hrs_per_week.toFixed(2)}h/wk)
              </strong>{' '}
              <CitationLink id="report-family-synthesis" variant="badge">
                Family Synthesis
              </CitationLink>
            </>
          ) : persona === 'single-female' ? (
            <>
              <CitationLink id="report-family-synthesis" variant="badge">
                2×2 Audit
              </CitationLink>
            </>
          ) : (
            <>
              <CitationLink id="report-quant" variant="badge">
                Quant Audit
              </CitationLink>
            </>
          )}
          . Yet <strong className="text-emerald-300">Tiers 1 + 2</strong> capture{' '}
          <strong className="text-ivory">
            {tiers12Recs} of {activeRecCount} directives ({tiers12Pct}%)
          </strong>{' '}
          — including 100% of all <strong className="text-ivory">{legalCount}</strong> legally
          binding mandates,{' '}
          {persona === 'married-father' ? (
            <>
              family term life &amp; guardianship wills (<CitationLink id="REC-182" />,{' '}
              <CitationLink id="REC-183" />), minor credit freezes (<CitationLink id="REC-153" />),
              NHTSA booster safety (<CitationLink id="REC-157" />), and MFJ tax/clinical shields (
              <CitationLink id="REC-177" />, <CitationLink id="REC-136" />)
            </>
          ) : persona === 'married-mother' ? (
            <>
              child safety &amp; pediatric well-visits (<CitationLink id="REC-137" />,{' '}
              <CitationLink id="REC-157" />), women&apos;s USPSTF 40+ screenings (
              <CitationLink id="REC-131" />, <CitationLink id="REC-133" />), minor guardianship (
              <CitationLink id="REC-183" />), and shared continuity vaults (
              <CitationLink id="REC-190" />)
            </>
          ) : persona === 'single-female' ? (
            <>
              solo-incapacity proxies (<CitationLink id="REC-038" />, <CitationLink id="REC-097" />
              ), women&apos;s USPSTF 40+ screenings (<CitationLink id="REC-131" />,{' '}
              <CitationLink id="REC-132" />), fire/CO survival (<CitationLink id="REC-064" />,{' '}
              <CitationLink id="REC-065" />), and cyber lockdown (<CitationLink id="REC-090" />,{' '}
              <CitationLink id="REC-094" />)
            </>
          ) : (
            <>
              solo-incapacity proxies (<CitationLink id="REC-038" />, <CitationLink id="REC-097" />
              ), fire/CO survival controls (<CitationLink id="REC-064" />,{' '}
              <CitationLink id="REC-065" />), cyber lockdown (<CitationLink id="REC-090" />,{' '}
              <CitationLink id="REC-094" />), and all adult clinical screenings &amp; vaccines
            </>
          )}{' '}
          — in just{' '}
          <strong className="text-emerald-300 font-mono">
            {tiers12Hrs.toFixed(2)} hours/year ({tiers12Wk.toFixed(2)} hrs/wk)
          </strong>{' '}
          <CitationLink
            id={married || persona === 'single-female' ? 'report-family-benchmarks' : 'report-qualitative'}
            variant="badge"
          >
            {married || persona === 'single-female' ? 'Family Benchmarks' : 'Triage Matrix'}
          </CitationLink>
          . Test your own survival loadout below, inspect every cadence horizon, or audit all 190
          corpus directives directly{' '}
          <CitationLink
            id={married || persona === 'single-female' ? 'report-family-synthesis' : 'report-main-analysis'}
            variant="inline"
          >
            Full Synthesis
          </CitationLink>
          .
        </p>

        {/* Sub-Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Act VII Survival Mode Tools"
          className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
        >
          {survivalTabs.map(({ id, label, subtitle, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer',
                  active
                    ? 'border-amber-400/70 bg-amber-500/15 text-ivory shadow-[0_0_24px_rgba(245,158,11,0.12)]'
                    : 'border-slate-800 bg-slate-950/65 text-slate-300 hover:border-slate-600 hover:bg-slate-900/75 hover:text-white',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-xl border shrink-0',
                    active
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                      : 'border-slate-800 bg-slate-900 text-slate-400',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-xs font-semibold tracking-tight">
                    {label}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-slate-400">
                    {subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Suite Panel */}
        <div className="mt-6">
          {activeTab === 'triage' && <TriageSimulator />}
          {activeTab === 'calendar' && <MasterCalendar />}
          {activeTab === 'armory' && <DatabaseExplorer />}
        </div>
      </div>
    </section>
  );
}

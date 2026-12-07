import { useState } from 'react';
import { Calendar, Database, ShieldCheck, Sliders } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { cn } from '@/lib/cn';
import { DatabaseExplorer } from './DatabaseExplorer';
import { MasterCalendar } from './MasterCalendar';
import { TriageSimulator } from './TriageSimulator';

type SurvivalTab = 'triage' | 'calendar' | 'armory';

const SURVIVAL_TABS: Array<{
  id: SurvivalTab;
  label: string;
  subtitle: string;
  icon: typeof Sliders;
}> = [
  {
    id: 'triage',
    label: 'Triage Simulator',
    subtitle: '4 Tiers · 80/20 Stacker · Live HUD Sync',
    icon: Sliders,
  },
  {
    id: 'calendar',
    label: 'Master Calendar (130)',
    subtitle: '8 Operational Horizons · All 130 Recs',
    icon: Calendar,
  },
  {
    id: 'armory',
    label: 'Full Database Armory (130)',
    subtitle: 'Search · 5-Axis Filter · Sort',
    icon: Database,
  },
];

/**
 * Act VII — Interactive Survival Mode Suite.
 * Bridges the 6 narrative chapters into an actionable, mathematically reconciled
 * survival console covering all 130 U.S. federal directives.
 */
export function Act7Survival() {
  const [activeTab, setActiveTab] = useState<SurvivalTab>('triage');

  return (
    <section
      id="act-7-survival"
      data-chapter="act-7-survival"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28"
    >
      {/* Editorial + Tactical Chapter Header */}
      <div className="rounded-3xl border border-slate-700/75 bg-[#080e1a]/88 p-6 sm:p-8 lg:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Act VII · 09:30 PM · Living Room — Triage Console</span>
        </div>

        <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-ivory">
          The 3.28-Hour Escape Hatch
        </h2>

        <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-300">
          Trying to execute all 130 U.S. federal citizen directives sequentially burns{' '}
          <strong className="text-ivory font-mono">1,167.54 waking hours/year</strong> (
          <strong className="text-amber-200 font-mono">22.45 hrs/wk</strong>) and{' '}
          <strong className="text-ivory font-mono">$13,451–$15,313/yr</strong>{' '}
          <CitationLink id="report-quant" variant="badge">
            Quant Audit
          </CitationLink>
          . Yet <strong className="text-emerald-300">Tiers 1 + 2</strong> capture{' '}
          <strong className="text-ivory">97 of 130 directives (74.6%)</strong>—including 100% of
          criminal/civil statutes, solo-incapacity proxies (
          <CitationLink id="REC-038" />, <CitationLink id="REC-097" />), fire/CO survival controls (
          <CitationLink id="REC-064" />, <CitationLink id="REC-065" />), cyber lockdown (
          <CitationLink id="REC-090" />, <CitationLink id="REC-094" />), and all 19 clinical
          screenings &amp; vaccines—in just{' '}
          <strong className="text-emerald-300 font-mono">170.81 hours/year (3.28 hrs/wk)</strong>{' '}
          <CitationLink id="report-qualitative" variant="badge">
            Triage Matrix
          </CitationLink>
          . Test your own survival loadout below, inspect every cadence horizon, or audit all 130
          records directly{' '}
          <CitationLink id="report-main-analysis" variant="inline">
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
          {SURVIVAL_TABS.map(({ id, label, subtitle, icon: Icon }) => {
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

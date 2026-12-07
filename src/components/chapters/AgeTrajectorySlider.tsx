import { Activity, AlertCircle, Calendar } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { AGE_BRACKET_PROFILES, getAgeBracketForAge } from '@/data/database';
import { setSelectedAge, useAppSelector } from '@/lib/appStore';
import { cn } from '@/lib/cn';

const AGE_SUBSET_META: Array<{
  id: string;
  label: string;
  ages: string;
  minAge: number;
  maxAge: number;
}> = [
  { id: 'REC-020', label: 'Hep B Catch-Up', ages: '40–59', minAge: 40, maxAge: 59 },
  { id: 'REC-006', label: 'Colorectal Screen', ages: '45–64', minAge: 45, maxAge: 64 },
  { id: 'REC-018', label: 'Shingrix 2-Dose', ages: '50–64', minAge: 50, maxAge: 64 },
  { id: 'REC-019', label: 'PCV20 / PCV21', ages: '50–64', minAge: 50, maxAge: 64 },
  { id: 'REC-014', label: 'PSA Shared Dec.', ages: '55–64', minAge: 55, maxAge: 64 },
];

const MILESTONE_SHOCKS = [
  {
    bracketId: '40-44',
    jumpAge: 40,
    label: 'Age 40',
    event: 'One-Time Blood Cluster',
    unamortizedHrs: 2.0,
    detail: 'HCV + HIV + Hep B triple panel + catch-up vax',
  },
  {
    bracketId: '45-49',
    jumpAge: 45,
    label: 'Age 45',
    event: 'Colonoscopy #1 Shock',
    unamortizedHrs: 12.0,
    detail: 'Prep + sedation + weekday adult driver required',
  },
  {
    bracketId: '50-54',
    jumpAge: 50,
    label: 'Age 50',
    event: 'Shingrix + PCV20/21',
    unamortizedHrs: 1.5,
    detail: '2-dose Shingrix (+1–2d side effects) + 401(k) catch-up',
  },
  {
    bracketId: '55-59',
    jumpAge: 55,
    label: 'Age 55 PEAK',
    event: 'CRC #2 + PSA + Eyes',
    unamortizedHrs: 12.33,
    detail: '5/5 age_subset active · Peak density (130/130)',
  },
  {
    bracketId: '60-64',
    jumpAge: 62,
    label: 'Ages 60–64',
    event: 'Biennial PSA · Pre-65',
    unamortizedHrs: 0.33,
    detail: 'REC-020 exits after 59; REC-012 exits at 64',
  },
] as const;

export function AgeTrajectorySlider() {
  const selectedAge = useAppSelector((s) => s.selectedAge);
  const bracket = getAgeBracketForAge(selectedAge);
  const isPeak = bracket.id === '55-59';

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Activity className="h-3.5 w-3.5" />
            <span>Age 40 → 64 Regulatory Trajectory &amp; Unamortized Shocks</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Slide across your 25-year middle-age window (syncs live with the Tactical HUD).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              'font-hud rounded-lg border px-2.5 py-1 text-sm font-bold',
              isPeak
                ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                : 'border-amber-400/45 bg-amber-500/15 text-amber-200',
            )}
          >
            AGE {selectedAge} {isPeak ? '· PEAK' : `· ${bracket.id}`}
          </span>
        </div>
      </div>

      {/* Tactile Slider + Milestone Jump Pills */}
      <div className="space-y-2.5">
        <div className="px-0.5">
          <input
            aria-label="Select homeowner age between 40 and 64"
            type="range"
            min={40}
            max={64}
            step={1}
            value={selectedAge}
            onChange={(e) => setSelectedAge(Number(e.target.value))}
            className="tactical-slider"
          />
          <div className="font-hud mt-1.5 flex justify-between text-[10px] text-slate-500">
            <span>40</span>
            <span>45 · CRC</span>
            <span>50 · Vax</span>
            <span className="text-rose-400 font-semibold">55 · PEAK</span>
            <span>60</span>
            <span>64</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MILESTONE_SHOCKS.map((m) => {
            const active = bracket.id === m.bracketId;
            return (
              <button
                key={m.bracketId}
                type="button"
                onClick={() => setSelectedAge(m.jumpAge)}
                className={cn(
                  'font-hud rounded-md border px-2 py-1 text-[10.5px] transition-colors cursor-pointer',
                  active
                    ? m.bracketId === '55-59'
                      ? 'border-rose-400/55 bg-rose-500/15 text-rose-200'
                      : 'border-amber-400/55 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200',
                )}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Bracket Telemetry Metrics */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2">
          <div className="font-hud text-[9.5px] text-slate-400 uppercase">Active Baseline</div>
          <div className="font-hud mt-0.5 text-lg font-bold text-[#f4f1ea]">
            {bracket.baselineRecCount} / 107
          </div>
          <div className="text-[10.5px] text-slate-400">
            Full: {bracket.fullRecCount} / 130
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2">
          <div className="font-hud text-[9.5px] text-slate-400 uppercase">Age-Subset Active</div>
          <div className="font-hud mt-0.5 text-lg font-bold text-amber-300">
            {bracket.activeAgeSubsetIds.length} / 5
          </div>
          <div className="text-[10.5px] text-slate-400">
            {bracket.ageSubsetHrs.toFixed(2)}h · ${bracket.ageSubsetUsd}/yr
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2">
          <div className="font-hud text-[9.5px] text-slate-400 uppercase">Waking Hrs (Full)</div>
          <div className="font-hud mt-0.5 text-lg font-bold text-sky-300">
            {bracket.fullWakingHrs.toFixed(2)}h
          </div>
          <div className="text-[10.5px] text-slate-400">
            Base: {bracket.baselineWakingHrs.toFixed(2)}h
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2">
          <div className="font-hud text-[9.5px] text-slate-400 uppercase">Annual Spend (Full)</div>
          <div className="font-hud mt-0.5 text-lg font-bold text-emerald-300">
            ${bracket.fullAnnualUsd.toLocaleString()}
          </div>
          <div className="text-[10.5px] text-slate-400">
            Base: ${bracket.baselineAnnualUsd.toLocaleString()}
          </div>
        </div>
      </div>

      {/* 5 Age-Subset Directives Activation Matrix */}
      <div className="space-y-1.5">
        <div className="font-hud text-[10px] tracking-wider text-slate-400 uppercase">
          Age-Subset Directives at Age {selectedAge}
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {AGE_SUBSET_META.map((item) => {
            const active = bracket.activeAgeSubsetIds.includes(item.id);
            const upgradedGradeA = item.id === 'REC-006' && selectedAge >= 50;
            return (
              <div
                key={item.id}
                className={cn(
                  'rounded-lg border p-2 transition-all',
                  active
                    ? 'border-emerald-500/40 bg-emerald-500/[0.08]'
                    : 'border-slate-800/80 bg-slate-950/50 opacity-50',
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <CitationLink id={item.id} variant="badge" />
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      active ? 'bg-emerald-400' : 'bg-slate-600',
                    )}
                  />
                </div>
                <div className="mt-1 text-[11px] font-medium leading-tight text-slate-200">
                  {item.label}
                </div>
                <div className="font-hud mt-0.5 text-[9.5px] text-slate-400">
                  {upgradedGradeA ? 'Grade A (50+)' : `Ages ${item.ages}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Acute Unamortized Milestone Shock Bar Chart */}
      <div className="space-y-2 rounded-xl border border-slate-800/90 bg-slate-950/75 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-hud flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-rose-300 uppercase">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Why Spreadsheets Lie: Acute Unamortized Event Shocks</span>
          </div>
          <span className="font-hud text-[10px] text-slate-400">
            Amortized delta 40→59 is only +1.48h/yr
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 items-end pt-2">
          {MILESTONE_SHOCKS.map((shock) => {
            const isCurrent = bracket.id === shock.bracketId;
            const heightPct = Math.max(10, (shock.unamortizedHrs / 13) * 100);
            return (
              <button
                key={shock.bracketId}
                type="button"
                onClick={() => setSelectedAge(shock.jumpAge)}
                className="group flex flex-col items-center gap-1.5 text-center cursor-pointer"
              >
                <span
                  className={cn(
                    'font-hud text-[10.5px] font-bold',
                    isCurrent ? 'text-rose-300' : 'text-slate-400 group-hover:text-slate-200',
                  )}
                >
                  {shock.unamortizedHrs.toFixed(2)}h
                </span>
                <div className="flex h-24 w-full items-end rounded-lg bg-slate-900/90 p-1 ring-1 ring-slate-800">
                  <div
                    className={cn(
                      'w-full rounded transition-all duration-500',
                      isCurrent
                        ? shock.unamortizedHrs >= 10
                          ? 'bg-gradient-to-t from-rose-600 to-amber-400 shadow-[0_0_16px_rgba(239,68,68,0.45)]'
                          : 'bg-gradient-to-t from-amber-500 to-amber-300'
                        : 'bg-slate-600/70 group-hover:bg-slate-500',
                    )}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={cn(
                    'font-hud text-[9.5px] leading-tight',
                    isCurrent ? 'font-semibold text-[#f4f1ea]' : 'text-slate-400',
                  )}
                >
                  {shock.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Bracket Clinical Transition Note */}
        <div className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 text-xs leading-relaxed text-slate-200">
          <div className="font-hud mb-0.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
            <Calendar className="h-3 w-3" />
            <span>Bracket {bracket.id} Transition</span>
          </div>
          <p className="text-slate-200">{bracket.lifecycleTransition}</p>
          <p className="mt-1 text-[11.5px] text-slate-400">{bracket.unamortizedMilestoneNote}</p>
        </div>
      </div>

      {/* Bracket Reference Mini-Strip */}
      <div className="font-hud flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <span>
          Brackets verified across all {AGE_BRACKET_PROFILES.length} age bands (40–64).
        </span>
        <CitationLink id="report-quant" variant="badge">
          Quant Audit §5
        </CitationLink>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Activity, AlertCircle, Baby, Calendar } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  PERSONA_META_MAP,
  getAgeBracketForPersonaAndAge,
  getAgeBracketsForPersona,
} from '@/data/database';
import { setSelectedAge, useAppStore } from '@/lib/appStore';
import { triggerAudioGesture } from '@/lib/audio';
import { cn } from '@/lib/cn';

const REGULATORY_AGE_MILESTONES = [45, 50, 55, 60] as const;

const MALE_AGE_SUBSET_META = [
  { id: 'REC-020', label: 'Hep B Catch-Up', ages: '40–59' },
  { id: 'REC-006', label: 'Colorectal Screen', ages: '45–64' },
  { id: 'REC-018', label: 'Shingrix 2-Dose', ages: '50–64' },
  { id: 'REC-019', label: 'PCV20 / PCV21', ages: '50–64' },
  { id: 'REC-014', label: 'PSA Shared Dec.', ages: '55–64' },
];

const FEMALE_AGE_SUBSET_META = [
  { id: 'REC-020', label: 'Hep B Catch-Up', ages: '40–59' },
  { id: 'REC-006', label: 'Colorectal Screen', ages: '45–64' },
  { id: 'REC-018', label: 'Shingrix 2-Dose', ages: '50–64' },
  { id: 'REC-019', label: 'PCV20 / PCV21', ages: '50–64' },
  { id: 'REC-134', label: 'DXA Osteoporosis', ages: '50–64' },
];

const MALE_MILESTONE_SHOCKS = [
  {
    bracketId: '40-44',
    jumpAge: 40,
    label: 'Age 40',
    unamortizedHrs: 2.0,
  },
  {
    bracketId: '45-49',
    jumpAge: 45,
    label: 'Age 45 · CRC',
    unamortizedHrs: 12.0,
  },
  {
    bracketId: '50-54',
    jumpAge: 50,
    label: 'Age 50 · Vax',
    unamortizedHrs: 1.5,
  },
  {
    bracketId: '55-59',
    jumpAge: 55,
    label: 'Age 55 PEAK',
    unamortizedHrs: 12.33,
  },
  {
    bracketId: '60-64',
    jumpAge: 62,
    label: 'Ages 60–64',
    unamortizedHrs: 0.33,
  },
] as const;

const FEMALE_MILESTONE_SHOCKS = [
  {
    bracketId: '40-44',
    jumpAge: 40,
    label: 'Age 40 · Mammo',
    unamortizedHrs: 3.5,
  },
  {
    bracketId: '45-49',
    jumpAge: 45,
    label: 'Age 45 · CRC',
    unamortizedHrs: 12.75,
  },
  {
    bracketId: '50-54',
    jumpAge: 50,
    label: 'Age 50 PEAK',
    unamortizedHrs: 3.7,
  },
  {
    bracketId: '55-59',
    jumpAge: 55,
    label: 'Age 55 · Peak 2',
    unamortizedHrs: 13.0,
  },
  {
    bracketId: '60-64',
    jumpAge: 62,
    label: 'Ages 60–64',
    unamortizedHrs: 2.0,
  },
] as const;

const CHILD_AGE_CLIFFS = [
  {
    id: 'child-7-8',
    ageBadge: 'Age 7 → 8',
    title: 'Elementary Safety & Pediatric Anxiety Start',
    summary:
      'USPSTF Pediatric Anxiety Screening begins at age 8 (REC-140) alongside Bright Futures well-child visits (REC-137), dental molar sealants (REC-142), and NHTSA belt-positioning booster compliance until 4’9” (REC-157).',
    recIds: ['REC-140', 'REC-157', 'REC-137', 'REC-142'],
  },
  {
    id: 'child-12-13',
    ageBadge: 'Age 12 → 13 · TRIPLE CLIFF',
    title: 'COPPA, Form 2441 & USCG PFD All Expire Simultaneously at 13',
    summary:
      'Adolescent Depression/Suicide Screening activates at 12 (REC-139) and front-seat eligibility opens at 13—yet THREE hard federal rules abruptly cut off on the 13th birthday: FTC COPPA privacy shield (REC-151), IRS Form 2441 Dependent Care Credit/DCFSA (REC-178), and USCG child life-jacket law (REC-166), right as teen vaccines (REC-138) & 4.8h/day social media peak!',
    recIds: ['REC-139', 'REC-151', 'REC-178', 'REC-166', 'REC-138'],
  },
  {
    id: 'child-15-16',
    ageBadge: 'Age 15 → 16 · MOBILITY CLIFF',
    title: 'Teen GDL (3× Fatal Crash Rate) + Credit Freeze & Passport Shift',
    summary:
      'NHTSA Graduated Driver Licensing (REC-158) enters the deadliest window (~3× fatal and >4× total crash rate per mile) with auto-insurance shocks; meanwhile FTC protected-consumer minor credit freezes (REC-153) and DOS two-parent minor passport rules (REC-188) expire at age 16.',
    recIds: ['REC-158', 'REC-153', 'REC-188'],
  },
  {
    id: 'child-17-18',
    ageBadge: 'Age 17 → 18 · FINANCIAL CLIFF',
    title: 'Child Tax Credit Drops $1.5k–$1.7k at 17; College 529 & FERPA Hit at 18',
    summary:
      'The $2,000–$2,200 IRS Child Tax Credit (REC-177) vanishes the tax year a child turns 17 (instant +$1,500–$1,700 tax hike per kid), followed at 18 by 529 tuition outlays ($103k public / $244k private, REC-180) and FERPA/HIPAA legal rights transferring from parents to the student (REC-169).',
    recIds: ['REC-177', 'REC-180', 'REC-169'],
  },
] as const;

export function AgeTrajectorySlider() {
  const { persona, motherWorkMode, selectedAge } = useAppStore();
  const isFemale = persona === 'single-female' || persona === 'married-mother';
  const isMarried = persona === 'married-father' || persona === 'married-mother';

  const [selectedChildCliff, setSelectedChildCliff] = useState<string>('child-12-13');
  const prevAgeRef = useRef<number>(selectedAge);
  const prevPersonaRef = useRef(persona);

  // Trigger Just Intonation milestone bell whenever the user slides across 45, 50, 55, or 60
  useEffect(() => {
    if (prevPersonaRef.current !== persona) {
      prevPersonaRef.current = persona;
      prevAgeRef.current = selectedAge;
      return;
    }

    const prevAge = prevAgeRef.current;
    prevAgeRef.current = selectedAge;
    if (prevAge === selectedAge) return;

    let crossedMilestone: number | null = null;
    if (selectedAge > prevAge) {
      for (const m of REGULATORY_AGE_MILESTONES) {
        if (prevAge < m && selectedAge >= m) {
          crossedMilestone = m;
        }
      }
    } else {
      for (let i = REGULATORY_AGE_MILESTONES.length - 1; i >= 0; i--) {
        const m = REGULATORY_AGE_MILESTONES[i];
        if (prevAge >= m && selectedAge < m) {
          crossedMilestone = m;
        }
      }
    }

    if (crossedMilestone !== null) {
      triggerAudioGesture('age-milestone', { age: crossedMilestone });
    }
  }, [selectedAge, persona]);

  const handleMilestonePreset = (jumpAge: number) => {
    prevAgeRef.current = jumpAge;
    setSelectedAge(jumpAge);
    triggerAudioGesture('age-milestone', { age: jumpAge });
  };

  const meta = PERSONA_META_MAP[persona];
  const allBrackets = getAgeBracketsForPersona(persona, motherWorkMode);
  const bracket = getAgeBracketForPersonaAndAge(persona, selectedAge, motherWorkMode);

  const ageSubsetMeta = isFemale ? FEMALE_AGE_SUBSET_META : MALE_AGE_SUBSET_META;
  const milestoneShocks = isFemale ? FEMALE_MILESTONE_SHOCKS : MALE_MILESTONE_SHOCKS;

  const isPeak = isFemale
    ? bracket.id === '50-54' || bracket.id === '55-59'
    : bracket.id === '55-59';

  const maxBaselineRecs = Math.max(...allBrackets.map((b) => b.baselineRecCount));
  const maxFullRecs = Math.max(...allBrackets.map((b) => b.fullRecCount));
  const activeCliff =
    CHILD_AGE_CLIFFS.find((c) => c.id === selectedChildCliff) ?? CHILD_AGE_CLIFFS[1];

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
            <Activity className="h-3.5 w-3.5" />
            <span>
              {meta.name} · Age 40 → 64 Regulatory Trajectory &amp; Unamortized Shocks
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Slide across your 25-year middle-age window (syncs live with the Tactical HUD).
            {isFemale && ' Women hit 5/5 peak density at age 50 — 5 years earlier than men!'}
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
            aria-label="Select adult age between 40 and 64"
            type="range"
            min={40}
            max={64}
            step={1}
            value={selectedAge}
            onChange={(e) => setSelectedAge(Number(e.target.value))}
            className="tactical-slider"
          />
          <div className="font-hud mt-1.5 flex justify-between text-[10px] text-slate-500">
            <span>{isFemale ? '40 · Mammo' : '40'}</span>
            <span>45 · CRC</span>
            <span className={cn(isFemale && 'text-rose-400 font-semibold')}>
              {isFemale ? '50 · DXA PEAK' : '50 · Vax'}
            </span>
            <span className="text-rose-400 font-semibold">
              {isFemale ? '55 · Peak' : '55 · PEAK'}
            </span>
            <span>60</span>
            <span>64</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {milestoneShocks.map((m) => {
            const active = bracket.id === m.bracketId;
            const isPeakBtn = isFemale
              ? m.bracketId === '50-54' || m.bracketId === '55-59'
              : m.bracketId === '55-59';
            return (
              <button
                key={m.bracketId}
                type="button"
                onClick={() => handleMilestonePreset(m.jumpAge)}
                className={cn(
                  'font-hud rounded-md border px-2 py-1 text-[10.5px] transition-colors cursor-pointer',
                  active
                    ? isPeakBtn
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
            {bracket.baselineRecCount} / {maxBaselineRecs}
          </div>
          <div className="text-[10.5px] text-slate-400">
            Full: {bracket.fullRecCount} / {maxFullRecs}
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

      {/* Female Universal Age-40+ Baseline Strip (Mammography, Cervical, Well-Woman, Iron->Calcium) */}
      {isFemale && (
        <div className="rounded-xl border border-violet-500/35 bg-violet-500/[0.07] px-3 py-2.5 text-xs space-y-1.5">
          <div className="font-hud text-[10px] font-semibold tracking-wider text-violet-300 uppercase">
            Always-On Universal Women&apos;s Baseline (Active from Age 40 · USPSTF 2024)
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
            <CitationLink id="REC-131" variant="badge" />
            <span>Biennial Mammography (40–74)</span>
            <span className="text-slate-600">·</span>
            <CitationLink id="REC-132" variant="badge" />
            <span>Cervical q3y/q5y</span>
            <span className="text-slate-600">·</span>
            <CitationLink id="REC-133" variant="badge" />
            <span>Well-Woman / Perimenopause</span>
            <span className="text-slate-600">·</span>
            <CitationLink id="REC-135" variant="badge" />
            <span>{selectedAge >= 50 ? '1,200 mg Calcium (50+)' : '18 mg Iron (pre-50)'}</span>
          </div>
        </div>
      )}

      {/* 5 Age-Subset Directives Activation Matrix */}
      <div className="space-y-1.5">
        <div className="font-hud text-[10px] tracking-wider text-slate-400 uppercase">
          {isFemale ? 'Female' : 'Male'} Age-Subset Directives at Age {selectedAge}
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {ageSubsetMeta.map((item) => {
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
            <span>Why Spreadsheets Lie: Acute Unamortized Clinical Shocks</span>
          </div>
          <span className="font-hud text-[10px] text-slate-400">
            {isFemale
              ? 'Amortized delta 40→59 is only +1.51h/yr'
              : 'Amortized delta 40→59 is only +1.48h/yr'}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 items-end pt-2">
          {milestoneShocks.map((shock) => {
            const isCurrent = bracket.id === shock.bracketId;
            const heightPct = Math.max(10, (shock.unamortizedHrs / 13.5) * 100);
            return (
              <button
                key={shock.bracketId}
                type="button"
                onClick={() => handleMilestonePreset(shock.jumpAge)}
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

      {/* Parallel Child-Aging Statutory Cliff Timeline (Married Modes Only) */}
      {isMarried && (
        <div className="space-y-2.5 rounded-xl border border-sky-500/35 bg-sky-500/[0.05] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-hud flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-sky-300 uppercase">
              <Baby className="h-3.5 w-3.5" />
              <span>Parallel Child Statutory Cliffs (Elementary 7 → 13 → 16 → 18)</span>
            </div>
            <CitationLink id="report-family-synthesis" variant="badge">
              Child Cliffs §6.3B
            </CitationLink>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {CHILD_AGE_CLIFFS.map((cliff) => {
              const active = cliff.id === activeCliff.id;
              return (
                <button
                  key={cliff.id}
                  type="button"
                  onClick={() => setSelectedChildCliff(cliff.id)}
                  className={cn(
                    'font-hud rounded-lg border px-2 py-1.5 text-left text-[10px] transition-colors cursor-pointer',
                    active
                      ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                      : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200',
                  )}
                >
                  <div className="font-bold text-amber-300">{cliff.ageBadge.split(' · ')[0]}</div>
                  <div className="truncate text-[9px] text-slate-300">
                    {cliff.ageBadge.split(' · ')[1] ?? 'Baseline'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs space-y-2">
            <div className="font-semibold text-[#f4f1ea]">{activeCliff.title}</div>
            <p className="leading-relaxed text-slate-300">{activeCliff.summary}</p>
            <div className="flex flex-wrap gap-1.5">
              {activeCliff.recIds.map((rid) => (
                <CitationLink key={rid} id={rid} variant="pill" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bracket Reference Mini-Strip */}
      <div className="font-hud flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <span>
          Brackets verified across all {allBrackets.length} age bands (40–64) for {meta.name}.
        </span>
        <CitationLink id={isMarried ? 'report-family-synthesis' : 'report-quant'} variant="badge">
          {isMarried ? 'Family Synthesis §6.3' : 'Quant Audit §5'}
        </CitationLink>
      </div>
    </div>
  );
}

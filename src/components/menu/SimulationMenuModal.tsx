import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  DollarSign,
  Home,
  Layers,
  Shield,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  PERSONA_META_LIST,
  PERSONA_META_MAP,
  getCombinedHouseholdSummary,
  getLegallyBindingRecsForPersona,
  getPersonaSummary,
} from '@/data/database';
import {
  closeLaunchMenu,
  setActiveChapter,
  setScrollProgress,
  startSimulation,
  useAppStore,
} from '@/lib/appStore';
import {
  disableAudio,
  enableAudio,
  getAudioState,
  triggerAudioGesture,
} from '@/lib/audio';
import { cn } from '@/lib/cn';
import type { MotherWorkMode, PersonaId } from '@/types';

type HouseholdType = 'married' | 'single';
type SexChoice = 'male' | 'female';

function personaFromChoices(household: HouseholdType, sex: SexChoice): PersonaId {
  if (household === 'married') {
    return sex === 'male' ? 'married-father' : 'married-mother';
  }
  return sex === 'male' ? 'single-male' : 'single-female';
}

function choicesFromPersona(persona: PersonaId): { household: HouseholdType; sex: SexChoice } {
  switch (persona) {
    case 'married-father':
      return { household: 'married', sex: 'male' };
    case 'married-mother':
      return { household: 'married', sex: 'female' };
    case 'single-male':
      return { household: 'single', sex: 'male' };
    case 'single-female':
      return { household: 'single', sex: 'female' };
  }
}

function getPersonaAccentTokens(persona: PersonaId): {
  border: string;
  bg: string;
  badge: string;
  text: string;
  dot: string;
} {
  switch (persona) {
    case 'married-father':
      return {
        border: 'border-sky-400/60',
        bg: 'bg-sky-500/12',
        badge: 'border-sky-400/45 bg-sky-950/75 text-sky-200',
        text: 'text-sky-300',
        dot: 'bg-sky-400',
      };
    case 'married-mother':
      return {
        border: 'border-emerald-400/60',
        bg: 'bg-emerald-500/12',
        badge: 'border-emerald-400/45 bg-emerald-950/75 text-emerald-200',
        text: 'text-emerald-300',
        dot: 'bg-emerald-400',
      };
    case 'single-female':
      return {
        border: 'border-violet-400/60',
        bg: 'bg-violet-500/12',
        badge: 'border-violet-400/45 bg-violet-950/75 text-violet-200',
        text: 'text-violet-300',
        dot: 'bg-violet-400',
      };
    case 'single-male':
    default:
      return {
        border: 'border-amber-400/60',
        bg: 'bg-amber-500/12',
        badge: 'border-amber-400/45 bg-amber-950/75 text-amber-200',
        text: 'text-amber-300',
        dot: 'bg-amber-400',
      };
  }
}

function getRoleBriefingHighlights(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode,
): string[] {
  if (persona === 'married-father') {
    if (motherWorkMode === 'part-time') {
      return [
        'Funds $38,986/yr household compliance budget across 185 active directives (+60 wife/kid rules) while part-time spouse adds +$17,548/yr net cash in the 12% MFJ bracket.',
        'Takes back +93.0 hrs/yr of domestic & pediatric load (1,524.51h/yr · 29.32h/wk) and +0.47 daytime PTO days (5.30d raw) when wife works ~20h/wk.',
        'Retains the MFJ tax shield (-$7,437 TY24), Marriage Shield reciprocal escort (REC-136), and unlocks IRS Form 2441 dependent care eligibility (REC-178).',
      ];
    }
    return [
      'Funds $37,006/yr household compliance budget across 185 active directives (+60 wife/kid rules), gaining MFJ tax shield (-$7,437 TY24) & reciprocal Marriage Shield.',
      'Stay-at-home wife shields W-2 PTO bank from 70%–85% of weekday contractor & pediatric windows (4.83d raw exposure; 1,431.51 waking hrs/yr · 27.53h/wk).',
      'Adds high-stakes family survival duties: $1M/$500k term life (REC-182), minor guardianship wills (REC-183), minor credit freezes (REC-153), and 28 legally binding rules.',
    ];
  }

  if (persona === 'married-mother') {
    if (motherWorkMode === 'part-time') {
      return [
        'Balances 164 active directives (1,614.02 compliance hrs/yr · 31.04h/wk) PLUS ~1,040h/yr part-time W-2 earnings ($22,984 gross / +$17,548 net inside 12% MFJ).',
        'Absorbs 51.4% of combined couple compliance hours and 44.10h/yr of daytime pediatric, contractor & clinical logistics while unlocking IRS Form 2441.',
        'Adds universal women’s USPSTF 40+ screenings (mammography REC-131, cervical REC-132, Well-Woman REC-133, age-50 DXA REC-134) alongside 2 kids’ schedules.',
      ];
    }
    return [
      'Absorbs 54.5% of combined couple compliance hours (1,711.75h/yr · 32.92h/wk across 159 recs) and 48.10h/yr of daytime pediatric/contractor load.',
      'Delivers 85.4% of family scratch cooking & shields father’s W-2 PTO bank, while carrying women’s USPSTF 40+ screenings (REC-131..135) + 2,081h secondary childcare.',
      'Faces OSG “Parents Under Pressure” burnout exposure (48% of parents overwhelmed most days, REC-150) alongside 121 recordkeeping streams.',
    ];
  }

  if (persona === 'single-female') {
    return [
      '134-directive solo corpus (1,175.65 waking hrs/yr · 22.61h/wk · $14,763/yr direct spend): full homeowner baseline plus 5 women’s preventive directives (REC-131..135).',
      'Solo Female Double Penalty: funds 100% of solo mortgaged housing ($24,420) & compliance on $60,632 median earnings (79.5% of male 45–54 peers).',
      'Zero spousal compliance shield: burns 4.30 raw daytime PTO days/yr across clinical screenings (including age-40 mammography & age-45 colonoscopy escort wall) and home repairs.',
    ];
  }

  return [
    '130-directive original solo baseline (1,167.54 waking hrs/yr · 22.45h/wk · $15,313/yr direct spend) with highest discretionary cash cushion at $76,284 BLS median.',
    'Full 6-channel Solo Homeowner Penalty: zero default medical/financial proxy, solo ladder/DIY risk, 102 recordkeeping logs, and weekday colonoscopy sedation escort wall.',
    'Single-filer 22% marginal bracket with zero spousal division of labor; Tiers 1+2 Escape Hatch compresses 97/130 directives into 3.28 hrs/wk.',
  ];
}

/**
 * Counter-Strike-style Tactical Simulation Role & Household Launch Menu.
 * Floats cleanly over the live 3D architectural house diorama whenever `launchMenuOpen === true`.
 */
export function SimulationMenuModal() {
  const { launchMenuOpen, persona: activePersona, motherWorkMode: activeMotherMode, scrollProgress } =
    useAppStore();

  const initialChoices = choicesFromPersona(activePersona);
  const [draftHousehold, setDraftHousehold] = useState<HouseholdType>(initialChoices.household);
  const [draftSex, setDraftSex] = useState<SexChoice>(initialChoices.sex);
  const [draftMotherMode, setDraftMotherMode] = useState<MotherWorkMode>(activeMotherMode);
  const [hasDeployedOnce, setHasDeployedOnce] = useState<boolean>(false);
  const [optInAudio, setOptInAudio] = useState<boolean>(false);

  // Sync draft selections whenever the launch menu is opened
  useEffect(() => {
    if (launchMenuOpen) {
      const next = choicesFromPersona(activePersona);
      setDraftHousehold(next.household);
      setDraftSex(next.sex);
      setDraftMotherMode(activeMotherMode);
      setOptInAudio(getAudioState().enabled);
    }
  }, [launchMenuOpen, activePersona, activeMotherMode]);

  const draftPersona = personaFromChoices(draftHousehold, draftSex);
  const isDraftMarried = draftHousehold === 'married';
  const effectiveMotherMode: MotherWorkMode = isDraftMarried ? draftMotherMode : 'stay-at-home';

  const canResumeMidSession = hasDeployedOnce || scrollProgress > 0.01;

  const draftMeta = PERSONA_META_MAP[draftPersona];
  const draftSummary = useMemo(
    () => getPersonaSummary(draftPersona, effectiveMotherMode),
    [draftPersona, effectiveMotherMode],
  );
  const combinedSummary = useMemo(
    () => getCombinedHouseholdSummary(draftMotherMode),
    [draftMotherMode],
  );
  const draftLegalCount = useMemo(
    () => getLegallyBindingRecsForPersona(draftPersona, effectiveMotherMode).length,
    [draftPersona, effectiveMotherMode],
  );

  // Live preview summaries for role cards & 4-role comparison strip
  const allRolePreviews = useMemo(() => {
    return PERSONA_META_LIST.map((meta) => {
      const mode: MotherWorkMode =
        meta.id === 'married-father' || meta.id === 'married-mother'
          ? draftMotherMode
          : 'stay-at-home';
      const summary = getPersonaSummary(meta.id, mode);
      const displayUsd =
        meta.id === 'married-father' && summary.breadwinner_household_funding
          ? summary.breadwinner_household_funding.full_household_funded_all_usd
          : summary.overall_all_records.est_annual_usd;
      return {
        meta,
        summary,
        displayUsd,
      };
    });
  }, [draftMotherMode]);

  const fatherPreview = allRolePreviews.find((p) => p.meta.id === 'married-father')!;
  const motherPreview = allRolePreviews.find((p) => p.meta.id === 'married-mother')!;
  const singleMalePreview = allRolePreviews.find((p) => p.meta.id === 'single-male')!;
  const singleFemalePreview = allRolePreviews.find((p) => p.meta.id === 'single-female')!;

  const accent = getPersonaAccentTokens(draftPersona);
  const highlights = useMemo(
    () => getRoleBriefingHighlights(draftPersona, effectiveMotherMode),
    [draftPersona, effectiveMotherMode],
  );

  const primarySpendUsd =
    draftPersona === 'married-father' && draftSummary.breadwinner_household_funding
      ? draftSummary.breadwinner_household_funding.full_household_funded_all_usd
      : draftSummary.overall_all_records.est_annual_usd;

  const spendLabel =
    draftPersona === 'married-father'
      ? 'HH Funded Spend'
      : draftPersona === 'married-mother'
        ? 'Managed HH Spend'
        : 'Direct Annual Spend';

  const isSahmMother = draftPersona === 'married-mother' && effectiveMotherMode === 'stay-at-home';
  const ptoBlock = draftSummary.pto_daytime_exposure.all_records;
  const tiers12Hrs =
    draftSummary.triage_tiers['tier-1'].waking_hrs_all +
    draftSummary.triage_tiers['tier-2'].waking_hrs_all;
  const tiers12Wk = tiers12Hrs / 52;
  const tiers12Recs =
    draftSummary.triage_tiers['tier-1'].record_count_all +
    draftSummary.triage_tiers['tier-2'].record_count_all;

  const handleDeploy = () => {
    const isRoleChange = draftPersona !== activePersona;
    setHasDeployedOnce(true);

    if (optInAudio) {
      // Invoke enableAudio() synchronously inside the click handler (Web Audio autoplay gesture policy)
      const enablePromise = enableAudio();
      startSimulation(draftPersona, draftMotherMode);
      void enablePromise.then(() => {
        triggerAudioGesture('role-deploy', {
          persona: draftPersona,
          motherWorkMode: draftMotherMode,
        });
      });
    } else {
      if (getAudioState().enabled) {
        void disableAudio();
      }
      startSimulation(draftPersona, draftMotherMode);
    }

    // Reset scroll cleanly when deploying into a different role; preserve position when resuming same role
    if (isRoleChange && typeof window !== 'undefined') {
      setScrollProgress(0, { syncChapter: false });
      setActiveChapter('act-1-awakening', { syncTool: true, syncProgress: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleResume = () => {
    setHasDeployedOnce(true);
    closeLaunchMenu();
  };

  const handleQuickSelectRole = (id: PersonaId) => {
    const next = choicesFromPersona(id);
    setDraftHousehold(next.household);
    setDraftSex(next.sex);
  };

  // Keyboard shortcuts while Launch Menu is open: Escape closes (if mid-session or dismiss), Enter deploys
  useEffect(() => {
    if (!launchMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setHasDeployedOnce(true);
        closeLaunchMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [launchMenuOpen]);

  return (
    <AnimatePresence>
      {launchMenuOpen && (
        <motion.div
          key="simulation-launch-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Simulation Role and Household Launch Menu"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#050810]/74 backdrop-blur-md"
        >
          <div className="flex min-h-full items-center justify-center p-2.5 sm:p-3.5 lg:p-4">
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="tactical-grid-bg relative w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-700/80 bg-[#070c16]/94 text-[#f4f1ea] shadow-[0_36px_120px_rgba(0,0,0,0.88)]"
            >
              {/* Subtle top accent rail */}
              <div
                aria-hidden="true"
                className="h-0.5 w-full bg-gradient-to-r from-amber-500/80 via-sky-400/70 to-emerald-400/70"
              />

              {/* Top Briefing Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800/90 bg-slate-950/75 px-4 py-2 sm:px-5">
                <div className="min-w-0">
                  <div className="font-hud flex flex-wrap items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-amber-400 uppercase">
                    <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
                    <span>Federal Compliance Simulator · 190-Directive Audit</span>
                    <span className="hidden sm:inline text-slate-600">|</span>
                    <span className="hidden sm:inline text-slate-400">2×2 Household Matrix</span>
                  </div>
                  <h1 className="mt-0.5 font-serif text-xl sm:text-2xl leading-tight text-ivory">
                    Select Your Citizen Profile &amp; Household Configuration
                  </h1>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canResumeMidSession && (
                    <button
                      type="button"
                      onClick={handleResume}
                      className="font-hud inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-white cursor-pointer"
                    >
                      <span>Resume</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResume}
                    aria-label="Close launch menu and resume simulation"
                    title="Close Menu [Esc]"
                    className="rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-400 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Main 2-Column Tactical Selection + Live Dossier Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.06fr_1fr] divide-y lg:divide-y-0 lg:divide-x divide-slate-800/90">
                {/* LEFT COLUMN: 3-Step Tactical Selection Matrix */}
                <div className="p-3.5 sm:px-5 sm:py-3.5 space-y-3">
                  {/* STEP 1 — Household Structure Toggle */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-hud text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                        Step 1 · Household Structure
                      </span>
                      <span className="font-hud text-[10px] text-slate-500">
                        Ages 40–64 · Owner-Occupied Home
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={draftHousehold === 'married'}
                        onClick={() => setDraftHousehold('married')}
                        className={cn(
                          'group relative rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                          draftHousehold === 'married'
                            ? 'border-sky-400/75 bg-sky-500/14 shadow-[0_0_24px_rgba(56,189,248,0.12)]'
                            : 'border-slate-800 bg-slate-950/65 hover:border-slate-600 hover:bg-slate-900/70',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-hud text-[11px] font-semibold text-ivory">
                            <Users className="h-3.5 w-3.5 text-sky-400" />
                            Married · Family of 4
                          </span>
                          {draftHousehold === 'married' && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-300">
                          Spouse + 2 Kids, Ages ~7 &amp; ~13 · Joint Homeowner
                        </p>
                        <div className="mt-1.5 font-hud text-[10px] text-sky-300/90">
                          190 Unique Corpus Recs · MFJ Filing
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-pressed={draftHousehold === 'single'}
                        onClick={() => setDraftHousehold('single')}
                        className={cn(
                          'group relative rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                          draftHousehold === 'single'
                            ? 'border-amber-400/75 bg-amber-500/14 shadow-[0_0_24px_rgba(245,158,11,0.12)]'
                            : 'border-slate-800 bg-slate-950/65 hover:border-slate-600 hover:bg-slate-900/70',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-hud text-[11px] font-semibold text-ivory">
                            <Home className="h-3.5 w-3.5 text-amber-400" />
                            Single · Solo Homeowner
                          </span>
                          {draftHousehold === 'single' && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-300">
                          1-Person Household · 0 Dependents
                        </p>
                        <div className="mt-1.5 font-hud text-[10px] text-amber-300/90">
                          130–134 Recs · Single Filer · Zero Backup
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* STEP 2 — Playable Role Toggle */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-hud text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                        Step 2 · Playable Role
                      </span>
                      <span className="font-hud text-[10px] text-slate-500">
                        {isDraftMarried ? 'Married Household POV' : 'Solo Homeowner POV'}
                      </span>
                    </div>

                    {isDraftMarried ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* Married Father */}
                        <button
                          type="button"
                          aria-pressed={draftSex === 'male'}
                          onClick={() => setDraftSex('male')}
                          className={cn(
                            'rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                            draftSex === 'male'
                              ? 'border-sky-400/80 bg-sky-500/15 shadow-[0_0_24px_rgba(56,189,248,0.14)]'
                              : 'border-slate-800 bg-slate-950/65 hover:border-slate-600 hover:bg-slate-900/70',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-hud text-[10px] uppercase tracking-wider text-sky-300">
                              Man · Main Breadwinner
                            </span>
                            {draftSex === 'male' && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-ivory">
                            Father (Main Breadwinner)
                          </div>
                          <div className="mt-0.5 font-hud text-[10.5px] text-slate-300">
                            FT W-2 · {fatherPreview.summary.overall_all_records.record_count} recs
                          </div>
                          <div className="mt-1.5 flex items-center justify-between border-t border-slate-800/80 pt-1.5 font-hud text-[10.5px]">
                            <span className="text-amber-200">
                              {fatherPreview.summary.overall_all_records.waking_annual_hrs.toFixed(2)}h/yr
                            </span>
                            <span className="text-emerald-300">
                              ${fatherPreview.displayUsd.toLocaleString()} HH
                            </span>
                          </div>
                        </button>

                        {/* Married Mother */}
                        <button
                          type="button"
                          aria-pressed={draftSex === 'female'}
                          onClick={() => setDraftSex('female')}
                          className={cn(
                            'rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                            draftSex === 'female'
                              ? 'border-emerald-400/80 bg-emerald-500/15 shadow-[0_0_24px_rgba(16,185,129,0.14)]'
                              : 'border-slate-800 bg-slate-950/65 hover:border-slate-600 hover:bg-slate-900/70',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-hud text-[10px] uppercase tracking-wider text-emerald-300">
                              Woman · Household COO
                            </span>
                            {draftSex === 'female' && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-ivory">
                            Mother (Homemaker / PT)
                          </div>
                          <div className="mt-0.5 font-hud text-[10.5px] text-slate-300">
                            {draftMotherMode === 'part-time' ? 'PT 20h/wk' : 'SAHM 0h'} ·{' '}
                            {motherPreview.summary.overall_all_records.record_count} recs
                          </div>
                          <div className="mt-1.5 flex items-center justify-between border-t border-slate-800/80 pt-1.5 font-hud text-[10.5px]">
                            <span className="text-amber-200">
                              {motherPreview.summary.overall_all_records.waking_annual_hrs.toFixed(2)}h/yr
                            </span>
                            <span className="text-emerald-300">
                              ${motherPreview.displayUsd.toLocaleString()} ops
                            </span>
                          </div>
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* Single Male */}
                        <button
                          type="button"
                          aria-pressed={draftSex === 'male'}
                          onClick={() => setDraftSex('male')}
                          className={cn(
                            'rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                            draftSex === 'male'
                              ? 'border-amber-400/80 bg-amber-500/15 shadow-[0_0_24px_rgba(245,158,11,0.14)]'
                              : 'border-slate-800 bg-slate-950/65 hover:border-slate-600 hover:bg-slate-900/70',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-hud text-[10px] uppercase tracking-wider text-amber-300">
                              Man · Solo Baseline
                            </span>
                            {draftSex === 'male' && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-ivory">
                            Solo Male Homeowner
                          </div>
                          <div className="mt-0.5 font-hud text-[10.5px] text-slate-300">
                            FT W-2 · {singleMalePreview.summary.overall_all_records.record_count} recs
                          </div>
                          <div className="mt-1.5 flex items-center justify-between border-t border-slate-800/80 pt-1.5 font-hud text-[10.5px]">
                            <span className="text-amber-200">
                              {singleMalePreview.summary.overall_all_records.waking_annual_hrs.toFixed(2)}h/yr
                            </span>
                            <span className="text-emerald-300">
                              ${singleMalePreview.displayUsd.toLocaleString()}/yr
                            </span>
                          </div>
                        </button>

                        {/* Single Female */}
                        <button
                          type="button"
                          aria-pressed={draftSex === 'female'}
                          onClick={() => setDraftSex('female')}
                          className={cn(
                            'rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                            draftSex === 'female'
                              ? 'border-violet-400/80 bg-violet-500/15 shadow-[0_0_24px_rgba(167,139,250,0.14)]'
                              : 'border-slate-800 bg-slate-950/65 hover:border-slate-600 hover:bg-slate-900/70',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-hud text-[10px] uppercase tracking-wider text-violet-300">
                              Woman · Solo Homeowner
                            </span>
                            {draftSex === 'female' && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                            )}
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-ivory">
                            Solo Female Homeowner
                          </div>
                          <div className="mt-0.5 font-hud text-[10.5px] text-slate-300">
                            FT W-2 · {singleFemalePreview.summary.overall_all_records.record_count} recs
                          </div>
                          <div className="mt-1.5 flex items-center justify-between border-t border-slate-800/80 pt-1.5 font-hud text-[10.5px]">
                            <span className="text-amber-200">
                              {singleFemalePreview.summary.overall_all_records.waking_annual_hrs.toFixed(2)}h/yr
                            </span>
                            <span className="text-emerald-300">
                              ${singleFemalePreview.displayUsd.toLocaleString()}/yr
                            </span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* STEP 3 — Mother's Work Schedule (Shown Cleanly When Married) */}
                  <AnimatePresence initial={false}>
                    {isDraftMarried && (
                      <motion.div
                        key="mother-work-schedule"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="font-hud inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-emerald-300 uppercase">
                              <Briefcase className="h-3 w-3" />
                              Step 3 · Mother&apos;s Work Schedule
                            </span>
                            <span className="font-hud text-[10px] text-slate-400">
                              Updates both spouses live
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              aria-pressed={draftMotherMode === 'stay-at-home'}
                              onClick={() => setDraftMotherMode('stay-at-home')}
                              className={cn(
                                'rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer',
                                draftMotherMode === 'stay-at-home'
                                  ? 'border-emerald-400/75 bg-emerald-500/18 text-ivory'
                                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600',
                              )}
                            >
                              <div className="font-hud text-[11px] font-semibold">
                                Stay-at-Home Mother
                              </div>
                              <div className="mt-0.5 font-hud text-[10px] text-slate-400">
                                $0 W-2 · 0h paid · Max PTO shield
                              </div>
                              <div className="mt-1 font-hud text-[10px] text-emerald-300">
                                Father 1,431.51h · Mother 1,711.75h · $37,006
                              </div>
                            </button>

                            <button
                              type="button"
                              aria-pressed={draftMotherMode === 'part-time'}
                              onClick={() => setDraftMotherMode('part-time')}
                              className={cn(
                                'rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer',
                                draftMotherMode === 'part-time'
                                  ? 'border-amber-400/75 bg-amber-500/18 text-ivory'
                                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600',
                              )}
                            >
                              <div className="font-hud text-[11px] font-semibold">
                                Part-Time Mother (~20h/wk)
                              </div>
                              <div className="mt-0.5 font-hud text-[10px] text-slate-400">
                                $22,984/yr gross (+$17.5k net in 12% MFJ)
                              </div>
                              <div className="mt-1 font-hud text-[10px] text-amber-200">
                                Father 1,524.51h · Mother 1,614.02h · $38,986
                              </div>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Solo Note when Single is selected */}
                  {!isDraftMarried && (
                    <div className="rounded-xl border border-slate-800/80 bg-slate-950/55 px-3 py-2.5 text-xs leading-snug text-slate-300">
                      <span className="font-hud text-[10px] font-semibold uppercase tracking-wider text-amber-300 block mb-1">
                        Solo Execution Mode
                      </span>
                      Every mechanical, clinical, legal, and emergency directive executes on a
                      single adult&apos;s calendar and single-filer W-2 budget with zero spousal
                      delegation or reciprocal escort coverage.
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN: Live Tactical Dossier Preview Panel */}
                <div className="flex flex-col justify-between bg-slate-950/55 p-3.5 sm:px-5 sm:py-3.5">
                  <div className="space-y-2">
                    {/* Role Header Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              'font-hud inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
                              accent.badge,
                            )}
                          >
                            <span className={cn('h-1.5 w-1.5 rounded-full', accent.dot)} />
                            {draftMeta.code}
                          </span>
                          {isDraftMarried && (
                            <span className="font-hud rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                              {draftMotherMode === 'part-time'
                                ? '1.5-Earner (PT Wife)'
                                : '1-Earner (SAHM)'}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 font-serif text-xl sm:text-[1.45rem] leading-tight text-ivory">
                          {draftMeta.name}
                          <span className="ml-2 font-hud text-[11px] font-normal text-slate-400">
                            {draftMeta.householdLabel}
                          </span>
                        </h2>
                      </div>
                      <User className={cn('h-4 w-4 shrink-0 mt-1', accent.text)} />
                    </div>

                    {/* 2x2 Reconciled Telemetry Readout */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-slate-800/90 bg-slate-900/75 px-2.5 py-2">
                        <div className="font-hud flex items-center justify-between text-[9.5px] uppercase tracking-wider text-slate-400">
                          <span>Active Directives</span>
                          <Layers className="h-3 w-3 text-cyan-400" />
                        </div>
                        <div className="font-hud mt-0.5 text-lg leading-tight font-bold text-ivory">
                          {draftSummary.overall_all_records.record_count}
                          <span className="ml-1 text-[10.5px] font-normal text-slate-400">recs</span>
                        </div>
                        <div className="font-hud mt-0.5 text-[9.5px] text-slate-400">
                          {draftSummary.universal_plus_age_subset_baseline.record_count} baseline ·{' '}
                          {draftLegalCount} binding
                        </div>
                      </div>

                      <div className="rounded-xl border border-amber-500/30 bg-slate-900/75 px-2.5 py-2">
                        <div className="font-hud flex items-center justify-between text-[9.5px] uppercase tracking-wider text-slate-400">
                          <span>Personal Waking Load</span>
                          <Clock className="h-3 w-3 text-amber-400" />
                        </div>
                        <div className="font-hud mt-0.5 text-lg leading-tight font-bold text-amber-200">
                          {draftSummary.overall_all_records.waking_annual_hrs.toFixed(2)}
                          <span className="ml-0.5 text-[10.5px] font-normal text-slate-400">h/yr</span>
                        </div>
                        <div className="font-hud mt-0.5 text-[9.5px] text-amber-300/90">
                          {draftSummary.overall_all_records.waking_hrs_per_week.toFixed(2)} hrs/wk · T1+2:{' '}
                          {tiers12Wk.toFixed(2)}h
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800/90 bg-slate-900/75 px-2.5 py-2">
                        <div className="font-hud flex items-center justify-between text-[9.5px] uppercase tracking-wider text-slate-400">
                          <span>{spendLabel}</span>
                          <DollarSign className="h-3 w-3 text-emerald-400" />
                        </div>
                        <div className="font-hud mt-0.5 text-lg leading-tight font-bold text-emerald-300">
                          ${primarySpendUsd.toLocaleString()}
                          <span className="ml-0.5 text-[10.5px] font-normal text-slate-400">/yr</span>
                        </div>
                        <div className="font-hud mt-0.5 text-[9.5px] text-slate-400">
                          {draftPersona === 'married-father'
                            ? `Direct assigned: $${draftSummary.overall_all_records.est_annual_usd.toLocaleString()}`
                            : draftPersona === 'married-mother'
                              ? `HH total: $${combinedSummary.overall_all_records.deduplicated_household_usd.toLocaleString()}`
                              : `T1+2 Shield: ${tiers12Recs} recs`}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800/90 bg-slate-900/75 px-2.5 py-2">
                        <div className="font-hud flex items-center justify-between text-[9.5px] uppercase tracking-wider text-slate-400">
                          <span>{isSahmMother ? 'Daytime Visit Load' : 'Daytime PTO Load'}</span>
                          <CalendarClock className="h-3 w-3 text-sky-400" />
                        </div>
                        <div className="font-hud mt-0.5 text-lg leading-tight font-bold text-ivory">
                          {isSahmMother
                            ? `${ptoBlock.grand_total_true_daytime_hrs.toFixed(1)}h`
                            : `${ptoBlock.grand_total_true_daytime_8h_pto_days.toFixed(2)}d`}
                        </div>
                        <div className="font-hud mt-0.5 text-[9.5px] text-slate-400">
                          {isSahmMother
                            ? `${ptoBlock.grand_total_true_daytime_8h_pto_days.toFixed(2)} equiv. 8h days`
                            : `${ptoBlock.grand_total_true_daytime_hrs.toFixed(2)}h raw daytime`}
                        </div>
                      </div>
                    </div>

                    {/* Combined Couple Load Banner when Married */}
                    {isDraftMarried && (
                      <div className="rounded-xl border border-sky-500/30 bg-sky-950/25 px-3 py-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-hud text-[10px]">
                          <span className="font-semibold uppercase tracking-wider text-sky-300">
                            Combined Couple Load (190 Unique Recs)
                          </span>
                          <span className="font-bold text-ivory">
                            {combinedSummary.overall_all_records.combined_adult_waking_hrs.toFixed(2)}h/yr ·{' '}
                            {combinedSummary.overall_all_records.combined_adult_waking_hrs_per_week.toFixed(2)}h/wk
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800 flex">
                          <div
                            className="h-full bg-sky-400 transition-all duration-300"
                            style={{
                              width: `${combinedSummary.overall_all_records.father_waking_share_pct}%`,
                            }}
                          />
                          <div
                            className="h-full bg-emerald-400 transition-all duration-300"
                            style={{
                              width: `${combinedSummary.overall_all_records.mother_waking_share_pct}%`,
                            }}
                          />
                        </div>
                        <div className="mt-1 flex items-center justify-between font-hud text-[9.5px] text-slate-300">
                          <span className="text-sky-300">
                            Father {combinedSummary.overall_all_records.father_waking_share_pct.toFixed(1)}% (
                            {combinedSummary.overall_all_records.father_waking_hrs.toFixed(0)}h)
                          </span>
                          <span className="text-emerald-300">
                            Mother {combinedSummary.overall_all_records.mother_waking_share_pct.toFixed(1)}% (
                            {combinedSummary.overall_all_records.mother_waking_hrs.toFixed(0)}h)
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Structural Highlights */}
                    <div className="space-y-1.5">
                      <div className="font-hud flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                        <Shield className="h-3 w-3 text-amber-400" />
                        <span>What Changes in This Configuration</span>
                      </div>
                      <ul className="space-y-1 text-[11.5px] leading-snug text-slate-200">
                        {highlights.map((line) => (
                          <li key={line} className="flex items-start gap-2">
                            <span
                              className={cn(
                                'mt-1.5 h-1.5 w-1.5 rounded-full shrink-0',
                                accent.dot,
                              )}
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Compact Audio Opt-In Switch + Prominent Deploy CTA */}
                  <div className="mt-2.5 pt-2.5 border-t border-slate-800/90">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={optInAudio}
                      data-audio-opt-in="true"
                      onClick={() => setOptInAudio((prev) => !prev)}
                      className={cn(
                        'mb-2 flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-all',
                        optInAudio
                          ? 'border-emerald-400/60 bg-emerald-500/12 text-emerald-100'
                          : 'border-slate-800/90 bg-slate-900/65 text-slate-300 hover:border-slate-700 hover:bg-slate-900/90',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        {optInAudio ? (
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="font-hud shrink-0 text-[10px] font-semibold text-ivory">
                          Generative Ambient Score
                        </span>
                        <span
                          className={cn(
                            'min-w-0 truncate text-[10px]',
                            optInAudio ? 'text-emerald-300' : 'text-slate-400',
                          )}
                        >
                          {optInAudio
                            ? '· Start live Web Audio score on deploy'
                            : '· Muted by default · zero CPU until enabled'}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={cn(
                          'relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors',
                          optInAudio
                            ? 'border-emerald-400/80 bg-emerald-500/40'
                            : 'border-slate-600 bg-slate-800',
                        )}
                      >
                        <span
                          className={cn(
                            'inline-block h-2.5 w-2.5 rounded-full transition-transform',
                            optInAudio
                              ? 'translate-x-3.5 bg-emerald-300 shadow-[0_0_6px_#10b981]'
                              : 'translate-x-0.5 bg-slate-400',
                          )}
                        />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDeploy}
                      className="font-hud group flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 px-5 py-2 text-xs sm:text-sm font-bold tracking-[0.14em] text-slate-950 uppercase shadow-[0_12px_36px_rgba(245,158,11,0.34)] transition-all hover:brightness-110 active:scale-[0.99] cursor-pointer"
                    >
                      <span>DEPLOY INTO SIMULATION</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                    <div className="mt-1.5 flex items-center justify-between gap-2 font-hud text-[10px] text-slate-400">
                      <span className="truncate">Press [M] to switch roles · [A] for audio score</span>
                      <span className="whitespace-nowrap shrink-0 text-slate-300">
                        {draftPersona === activePersona && canResumeMidSession
                          ? 'Preserves scroll position'
                          : 'Starts at Act I'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Mini 4-Role Quick-Compare Bar */}
              <div className="border-t border-slate-800/90 bg-slate-950/90 px-4 py-2 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="font-hud text-[9.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    4-Role Quick Compare ({draftMotherMode === 'part-time' ? 'Part-Time Mother' : 'Stay-at-Home Mother'} Mode)
                  </span>
                  <span className="font-hud text-[9.5px] text-slate-500">
                    Click any role to preview dossier
                  </span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {allRolePreviews.map(({ meta, summary, displayUsd }) => {
                    const isSelected = meta.id === draftPersona;
                    const token = getPersonaAccentTokens(meta.id);
                    return (
                      <button
                        key={meta.id}
                        type="button"
                        onClick={() => handleQuickSelectRole(meta.id)}
                        className={cn(
                          'rounded-lg border px-2.5 py-1.5 text-left transition-all cursor-pointer',
                          isSelected
                            ? `${token.border} ${token.bg} text-ivory`
                            : 'border-slate-800/90 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white',
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-hud text-[10.5px] font-semibold truncate">
                            {meta.name}
                          </span>
                          <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', token.dot)} />
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-hud text-[10px] text-slate-400">
                          <span className="text-slate-200">
                            {summary.overall_all_records.record_count} recs
                          </span>
                          <span className="text-amber-200">
                            {summary.overall_all_records.waking_hrs_per_week.toFixed(1)}h/wk
                          </span>
                          <span className="text-emerald-300">
                            ${(displayUsd / 1000).toFixed(1)}k
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import {
  ArrowDown,
  Briefcase,
  Compass,
  Home,
  Keyboard,
  MousePointerClick,
  Users,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  PERSONA_META_MAP,
  getCombinedHouseholdSummary,
  getPersonaSummary,
  getTriageTiersForPersona,
} from '@/data/database';
import {
  openLaunchMenu,
  setFreeLookMode,
  setMotherWorkMode,
  useAppStore,
} from '@/lib/appStore';
import { cn } from '@/lib/cn';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { YearBudgetChart } from './YearBudgetChart';

export function Act1Awakening() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPt = isMarried && motherWorkMode === 'part-time';

  const meta = PERSONA_META_MAP[persona];
  const summary = getPersonaSummary(persona, motherWorkMode);
  const combined = getCombinedHouseholdSummary(motherWorkMode);
  const tiers = getTriageTiersForPersona(persona, motherWorkMode);

  const allTotals = summary.overall_all_records;
  const baseTotals = summary.universal_plus_age_subset_baseline;
  const t12Recs = tiers[0].recordCountAll + tiers[1].recordCountAll;
  const t12Wk = ((tiers[0].wakingHrsAll + tiers[1].wakingHrsAll) / 52).toFixed(2);
  const combinedAll = combined.overall_all_records;
  const combinedT12Recs =
    combined.triage_tiers['tier-1'].unique_record_count_all +
    combined.triage_tiers['tier-2'].unique_record_count_all;
  const combinedT12Wk = (
    (combined.triage_tiers['tier-1'].combined_waking_hrs_all +
      combined.triage_tiers['tier-2'].combined_waking_hrs_all) /
    52
  ).toFixed(2);

  const heroBorderClass =
    persona === 'married-father'
      ? 'border-t-sky-400/80'
      : persona === 'married-mother'
        ? 'border-t-emerald-400/80'
        : persona === 'single-female'
          ? 'border-t-violet-400/80'
          : 'border-t-amber-400/80';

  const heroBadgeClass =
    persona === 'married-father'
      ? 'border-sky-400/40 bg-sky-500/15 text-sky-300'
      : persona === 'married-mother'
        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
        : persona === 'single-female'
          ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
          : 'border-amber-400/40 bg-amber-500/15 text-amber-300';

  const heroDotClass =
    persona === 'married-father'
      ? 'bg-sky-400'
      : persona === 'married-mother'
        ? 'bg-emerald-400'
        : persona === 'single-female'
          ? 'bg-violet-400'
          : 'bg-amber-400';

  const shellAccent =
    persona === 'married-father'
      ? 'cyan'
      : persona === 'married-mother'
        ? 'emerald'
        : persona === 'single-female'
          ? 'violet'
          : 'amber';

  return (
    <div className="space-y-4">
      {/* Cinematic Opening Title Plaque floating above Act I */}
      <div
        className={cn(
          'editorial-card relative overflow-hidden rounded-2xl border-t-2 p-6 sm:p-8 md:p-9',
          heroBorderClass,
        )}
      >
        <div
          className="pointer-events-none absolute inset-0 tactical-grid-bg opacity-45"
          aria-hidden="true"
        />
        <div className="relative space-y-5">
          {/* Top Role Badge + Synthesis Pill + Quick Switch Button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'font-hud inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold tracking-[0.16em] uppercase',
                  heroBadgeClass,
                )}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full animate-pulse-soft', heroDotClass)} />
                {meta.name} · {allTotals.record_count} Active Directives
              </span>
              <CitationLink
                id={persona === 'single-male' ? 'report-main-analysis' : 'report-family-synthesis'}
                variant="pill"
              >
                {persona === 'single-male' ? 'Full Synthesis Report' : '2×2 Family Synthesis'}
              </CitationLink>
            </div>

            <button
              type="button"
              onClick={() => openLaunchMenu()}
              className="font-hud inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-[10.5px] font-semibold tracking-wider text-amber-200 uppercase transition-colors hover:bg-amber-500/25 hover:text-white cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-amber-300" />
              <span>Switch Household / Role [M]</span>
            </button>
          </div>

          {/* Inline SAHM vs. Part-Time Wife Toggle (Married Modes Only) */}
          {isMarried && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/60 bg-slate-950/75 px-3.5 py-2">
              <div className="font-hud text-[10.5px] tracking-wider text-slate-300 uppercase">
                Spousal Work Mode{' '}
                <span className="text-slate-500">· 19 live directive reallocations</span>
              </div>
              <div
                role="group"
                aria-label="Mother Work Mode Toggle"
                className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMotherWorkMode('stay-at-home')}
                  className={cn(
                    'font-hud inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                    !isPt
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/45'
                      : 'text-slate-400 hover:text-slate-200',
                  )}
                >
                  <Home className="h-3 w-3" />
                  <span>SAHM (0h Paid)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMotherWorkMode('part-time')}
                  className={cn(
                    'font-hud inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                    isPt
                      ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/45'
                      : 'text-slate-400 hover:text-slate-200',
                  )}
                >
                  <Briefcase className="h-3 w-3" />
                  <span>Part-Time Wife (20h · $23k)</span>
                </button>
              </div>
            </div>
          )}

          {/* Persona-Tailored Hero Headline & First-Person Lead */}
          {persona === 'married-father' && (
            <>
              <h1 className="text-4xl leading-[1.02] tracking-[-0.02em] text-[#f4f1ea] sm:text-5xl md:text-[3.35rem]">
                One Breadwinner. A Wife, Two Kids, and{' '}
                <span className="italic text-sky-300/95">185 Federal Directives.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-200/95 sm:text-[17px]">
                You are a 48-year-old full-time W-2 father married to a{' '}
                <strong className="font-semibold text-[#f4f1ea]">
                  {isPt ? '20-hr/wk part-time' : 'stay-at-home'}
                </strong>{' '}
                wife with an elementary child (~7) and an adolescent (~13). Across{' '}
                <strong className="font-semibold text-[#f4f1ea]">29 federal entities</strong>, your
                household faces <strong className="font-semibold text-sky-300">190 directives</strong>
                —demanding{' '}
                <span className="font-hud text-amber-300">
                  {allTotals.waking_annual_hrs.toFixed(2)}h ({allTotals.waking_hrs_per_week.toFixed(2)}h/wk)
                </span>{' '}
                from you,{' '}
                <span className="font-hud text-emerald-300">
                  {combinedAll.combined_adult_waking_hrs.toFixed(2)}h ({combinedAll.combined_adult_waking_hrs_per_week.toFixed(2)}h/wk)
                </span>{' '}
                across both spouses, and{' '}
                <span className="font-hud text-rose-300">
                  ${combinedAll.deduplicated_household_usd.toLocaleString()}/yr
                </span>{' '}
                in de-duplicated household spend.
              </p>
            </>
          )}

          {persona === 'married-mother' && (
            <>
              <h1 className="text-4xl leading-[1.02] tracking-[-0.02em] text-[#f4f1ea] sm:text-5xl md:text-[3.35rem]">
                Running a Home of Four Under{' '}
                <span className="italic text-emerald-300/95">
                  {allTotals.record_count} Federal Directives.
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-200/95 sm:text-[17px]">
                You are a 46-year-old married mother and Household COO raising a 7-year-old and a
                13-year-old{' '}
                {isPt ? (
                  <>
                    while working <strong className="font-semibold text-sky-300">20 hrs/wk part-time</strong>{' '}
                    (<span className="font-hud">$22,984/yr</span> median)
                  </>
                ) : (
                  <>
                    as a <strong className="font-semibold text-emerald-300">stay-at-home partner</strong>
                  </>
                )}
                . Federal guidelines assign you{' '}
                <span className="font-hud text-emerald-300">
                  {allTotals.waking_annual_hrs.toFixed(2)}h ({allTotals.waking_hrs_per_week.toFixed(2)}h/wk)
                </span>
                —powered by <span className="font-hud text-amber-200">{isPt ? '71.5%' : '77.8%'}</span>{' '}
                domestic/care absorption,{' '}
                <span className="font-hud text-sky-300">2,081h</span> of always-on secondary care,
                and universal USPSTF 40+ women&apos;s preventive screenings (
                <CitationLink id="REC-131" variant="badge" />–
                <CitationLink id="REC-135" variant="badge" />).
              </p>
            </>
          )}

          {persona === 'single-male' && (
            <>
              <h1 className="text-4xl leading-[1.02] tracking-[-0.02em] text-[#f4f1ea] sm:text-5xl md:text-[3.5rem]">
                One Solo Homeowner.
                <br />
                <span className="italic text-amber-300/95">130 Federal Directives.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-200/95 sm:text-[17px]">
                You are a healthy, single, 48-year-old W-2 employee who owns a house and lives alone.
                Across <strong className="font-semibold text-[#f4f1ea]">29 uncoordinated federal entities</strong>,
                Uncle Sam has published{' '}
                <strong className="font-semibold text-amber-300">130 distinct directives</strong>{' '}
                for your exact life. Walk through your house room by room to see what happens when you
                actually try to follow every single one.
              </p>
            </>
          )}

          {persona === 'single-female' && (
            <>
              <h1 className="text-4xl leading-[1.02] tracking-[-0.02em] text-[#f4f1ea] sm:text-5xl md:text-[3.35rem]">
                One Solo Homeowner.{' '}
                <span className="italic text-violet-300/95">
                  134 Directives on 79.5% Median Pay.
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-200/95 sm:text-[17px]">
                You are a healthy, single, 48-year-old W-2 woman living alone in a mortgaged home.
                You carry <strong className="font-semibold text-[#f4f1ea]">100% of the Solo Homeowner Penalty</strong>{' '}
                PLUS universal USPSTF 40+ mammography, cervical, well-woman, and age-50 DXA rules (
                <CitationLink id="REC-131" variant="badge" />–
                <CitationLink id="REC-135" variant="badge" />)—totaling{' '}
                <span className="font-hud text-violet-300">1,175.65h (22.61h/wk)</span> and{' '}
                <span className="font-hud text-rose-300">$14,763/yr</span> funded on{' '}
                <span className="font-hud text-amber-200">$60,632</span> median wages (the{' '}
                <strong className="text-rose-300">Solo Female Double Penalty</strong>).
              </p>
            </>
          )}

          {/* Headline 4-KPI Strip */}
          {persona === 'married-father' && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <TelemetryStatChip
                label="Father Waking"
                value={`${allTotals.waking_annual_hrs.toFixed(2)}h`}
                sub={`${allTotals.waking_hrs_per_week.toFixed(2)}h/wk · ${isPt ? 'PT wife' : 'SAHM'}`}
                tone="cyan"
              />
              <TelemetryStatChip
                label="Couple Combined"
                value={`${combinedAll.combined_adult_waking_hrs.toFixed(2)}h`}
                sub={`${combinedAll.combined_adult_waking_hrs_per_week.toFixed(2)}h/wk · 190 recs`}
                tone="amber"
              />
              <TelemetryStatChip
                label="HH Funded Spend"
                value={`$${combinedAll.deduplicated_household_usd.toLocaleString()}`}
                sub={`$${combined.universal_plus_age_subset_baseline.deduplicated_household_usd.toLocaleString()} baseline`}
                tone="crimson"
              />
              <TelemetryStatChip
                label="Family Shield"
                value={`${combinedT12Wk}h/wk`}
                sub={`${combinedT12Recs}/190 Tiers 1+2`}
                tone="emerald"
              />
            </div>
          )}

          {persona === 'married-mother' && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <TelemetryStatChip
                label="Mother Waking"
                value={`${allTotals.waking_annual_hrs.toFixed(2)}h`}
                sub={`${allTotals.waking_hrs_per_week.toFixed(2)}h/wk${isPt ? ' + 1,040h PT' : ' · highest role'}`}
                tone="emerald"
              />
              <TelemetryStatChip
                label="Unpaid Share"
                value={isPt ? '71.5%' : '77.8%'}
                sub={isPt ? '74.8% cook · +$17.5k net' : '85.4% cook · 90.9% home'}
                tone="amber"
              />
              <TelemetryStatChip
                label="Daytime Ops"
                value={`${summary.pto_daytime_exposure.all_records.grand_total_true_daytime_hrs.toFixed(1)}h`}
                sub={`${summary.pto_daytime_exposure.all_records.grand_total_true_daytime_8h_pto_days.toFixed(2)}d · ${isPt ? 'PTO cracks' : 'shields dad'}`}
                tone="cyan"
              />
              <TelemetryStatChip
                label="Mother Shield"
                value={`${t12Wk}h/wk`}
                sub={`${t12Recs}/${allTotals.record_count} Tiers 1+2`}
                tone="violet"
              />
            </div>
          )}

          {persona === 'single-male' && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <TelemetryStatChip
                label="Waking Load"
                value="1,167.54h"
                sub="22.45h/wk · 2nd job"
                tone="amber"
              />
              <TelemetryStatChip
                label="Direct Spend"
                value="$15,313"
                sub="$13,451 baseline-107"
                tone="crimson"
              />
              <TelemetryStatChip
                label="PTO Burn"
                value="4–6+ days"
                sub="57%–86% of sick bank"
                tone="cyan"
              />
              <TelemetryStatChip
                label="Escape Hatch"
                value="3.28h/wk"
                sub="97/130 recs (Tiers 1+2)"
                tone="emerald"
              />
            </div>
          )}

          {persona === 'single-female' && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <TelemetryStatChip
                label="Waking Load"
                value="1,175.65h"
                sub="22.61h/wk · 134 recs"
                tone="violet"
              />
              <TelemetryStatChip
                label="Direct Spend"
                value="$14,763"
                sub="$12,901 baseline-111"
                tone="crimson"
              />
              <TelemetryStatChip
                label="Post-Mortg. Share"
                value="41.5%–49.3%"
                sub="-34.7% cash margin"
                tone="amber"
              />
              <TelemetryStatChip
                label="Escape Hatch"
                value="3.32h/wk"
                sub="100/134 recs (Tiers 1+2)"
                tone="emerald"
              />
            </div>
          )}

          {/* Interactive Controls Cue Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-700/50 bg-slate-950/70 px-3.5 py-2.5 text-[11px] text-slate-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-hud">
              <span className="inline-flex items-center gap-1.5">
                <ArrowDown className="h-3.5 w-3.5 text-amber-400" />
                Scroll to walk rooms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5 text-sky-400" />
                [1–6] Tools · [M] Switch Role
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="h-3.5 w-3.5 text-emerald-400" />
                Click any badge for live source
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFreeLookMode(true)}
              className="font-hud inline-flex items-center gap-1.5 rounded-md border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[10.5px] font-medium text-sky-200 transition-colors hover:bg-sky-500/25 cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Free-Look House [F]</span>
            </button>
          </div>
        </div>
      </div>

      {/* Act I Chapter Card */}
      <ChapterShell
        chapterId="act-1-awakening"
        eyebrow={
          persona === 'married-father'
            ? '05:45 AM · THE 17,520-HOUR FAMILY AWAKENING'
            : persona === 'married-mother'
              ? '06:00 AM · THE HOUSEHOLD COO CLOCK'
              : persona === 'single-female'
                ? '06:00 AM · THE SOLO DOUBLE-PENALTY CLOCK'
                : '06:00 AM · THE 8,760-HOUR AWAKENING'
        }
        headline={
          persona === 'married-father' ? (
            <>
              05:45 AM in a 4-person house.{' '}
              <span className="italic text-sky-300/95">
                Your 70-hour effective week starts before the kids wake.
              </span>
            </>
          ) : persona === 'married-mother' ? (
            <>
              06:00 AM in the family hallway.{' '}
              <span className="italic text-emerald-300/95">
                {isPt
                  ? '31.04h of directives plus 20h of paid shifts—and 2,081h on call.'
                  : '32.92 hours a week of federal rules—before laundry or secondary care.'}
              </span>
            </>
          ) : persona === 'single-female' ? (
            <>
              Your alarm rings in a 65°F dark bedroom.{' '}
              <span className="italic text-violet-300/95">
                More clinical rules, zero backup, and 79.5% median wages.
              </span>
            </>
          ) : (
            <>
              Your alarm rings in a 65°F dark bedroom.{' '}
              <span className="italic text-amber-300/95">You are already behind schedule.</span>
            </>
          )
        }
        lead={
          persona === 'married-father'
            ? `Between W-2 career, biological sleep, and ${allTotals.waking_annual_hrs.toFixed(2)} waking compliance hours, federal baselines lay claim to ${isPt ? '72.25%' : '71.19%'} of your entire year—and 60.45 hrs/wk across both spouses.`
            : persona === 'married-mother'
              ? isPt
                ? 'Adding a 20-hr/wk part-time job relieves your federal compliance clock by only -97.73h/yr—pushing your paid + compliance week to 51.0–52.7 hrs/wk while shifting +93h onto your husband.'
                : 'Stay-at-home mothers absorb the single highest waking federal compliance burden in the entire 2×2 matrix (1,711.75h / 32.92h/wk)—before counting non-federal housework or 2,081h of secondary childcare.'
              : persona === 'single-female'
                ? 'You carry 134 directives (1,175.65 waking hrs/yr)—+8.11h and +2.03 daytime clinical PTO hours above your single male peer—while funding 100% of solo housing on $60,632 median pay.'
                : 'Before your feet touch the hardwood floor, federal guidelines have already laid claim to 68.18% of your entire calendar year.'
        }
        accent={shellAccent}
        toolSlot={persona === 'married-mother' ? 1 : 3}
      >
        {persona === 'married-father' && (
          <>
            <p>
              You slip out of bed at 05:45 AM after your federally mandated 7-hour biological sleep
              floor (<CitationLink id="REC-021">REC-021</CitationLink>:{' '}
              <span className="font-hud text-indigo-300">2,555.00 hrs/yr</span>). Down the hall,
              both kids are still asleep—protected by your bedroom-door-closed fire escape protocol
              (<CitationLink id="REC-164" variant="badge" />), interconnected smoke/CO alarms (
              <CitationLink id="REC-064" variant="badge" />{' '}
              <CitationLink id="REC-065" variant="badge" />), and last night&apos;s strict 9–12h /
              8–10h pediatric sleep enforcement (<CitationLink id="REC-145">REC-145</CitationLink>:{' '}
              <span className="font-hud">60.83h/yr</span> father share). Having a spouse in the
              bedroom immediately solves the solo homeowner&apos;s nocturnal bystander gap—yet
              expanding from 1 person to 4 turns your household into a{' '}
              <strong className="text-sky-300">190-directive</strong> federal operation.
            </p>
            <p>
              Do the 8,760-hour breadwinner arithmetic. Subtract{' '}
              <span className="font-hud text-indigo-300">2,555.00h</span> of sleep and{' '}
              <span className="font-hud text-slate-300">2,250.00h</span> for a 40-hour W-2 career
              plus commute (<CitationLink id="bench-census-commute-2024">Census ACS 2024</CitationLink>
              : 54.4 min/day round-trip), leaving{' '}
              <span className="font-hud text-emerald-300">3,955.00 non-work waking hours</span>.
              Your <strong className="text-[#f4f1ea]">185 active directives</strong> consume{' '}
              <strong className="font-hud text-sky-300">
                {allTotals.waking_annual_hrs.toFixed(2)} waking hrs/yr ({allTotals.waking_hrs_per_week.toFixed(2)}h/wk)
              </strong>
              —absorbing{' '}
              <span className="font-hud text-amber-200">
                {((allTotals.waking_annual_hrs / 3955) * 100).toFixed(2)}%
              </span>{' '}
              of every non-work waking hour ({baseTotals.waking_annual_hrs.toFixed(2)}h across the{' '}
              {baseTotals.record_count}-record baseline;{' '}
              <span className="font-hud">{allTotals.active_dedicated_waking_hrs.toFixed(2)}h</span>{' '}
              strictly active dedicated). Across both spouses combined, literal compliance hits{' '}
              <strong className="font-hud text-amber-300">
                {combinedAll.combined_adult_waking_hrs.toFixed(2)} hrs/yr ({combinedAll.combined_adult_waking_hrs_per_week.toFixed(2)} hrs/wk)
              </strong>
              —a 1.5× full-time unpaid compliance job layered atop your W-2 career!
            </p>
          </>
        )}

        {persona === 'married-mother' && (
          <>
            <p>
              At 06:00 AM you clear your own 7-hour sleep floor (
              <CitationLink id="REC-021">REC-021</CitationLink>:{' '}
              <span className="font-hud text-indigo-300">2,555.00 hrs/yr</span>) and launch the
              morning wave: rousing a 7-year-old and a 13-year-old who need 9–12h and 8–10h of
              school-night sleep (<CitationLink id="REC-145">REC-145</CitationLink>:{' '}
              <span className="font-hud">91.25h/yr</span> maternal enforcement; only{' '}
              <span className="font-hud text-rose-300">23.2%</span> of high-school teens comply per{' '}
              <CitationLink id="bench-family-cdc-nis-teen-yrbss">CDC YRBSS</CitationLink>),
              checking oral hygiene (<CitationLink id="REC-147" variant="badge" />), taking your
              midlife iron/calcium/vitamin D protocol (<CitationLink id="REC-135" variant="badge" />
              ), and running safe-route school bus checks (<CitationLink id="REC-168" variant="badge" />
              ).
            </p>
            <p>
              In{' '}
              <strong className="text-emerald-300">
                {isPt ? 'Part-Time (20h/wk)' : 'Stay-at-Home (0h paid)'}
              </strong>{' '}
              mode, federal rules assign you{' '}
              <strong className="font-hud text-emerald-300">
                {allTotals.waking_annual_hrs.toFixed(2)} waking hrs/yr ({allTotals.waking_hrs_per_week.toFixed(2)} hrs/wk)
              </strong>{' '}
              across <span className="font-hud">{allTotals.record_count}</span> directives (
              <span className="font-hud">{allTotals.active_dedicated_waking_hrs.toFixed(2)}h</span>{' '}
              active dedicated +{' '}
              <span className="font-hud">{allTotals.habitual_integrated_waking_hrs.toFixed(2)}h</span>{' '}
              habitual)—representing{' '}
              <strong className="font-hud text-amber-200">
                {combinedAll.mother_waking_share_pct.toFixed(2)}%
              </strong>{' '}
              of your couple&apos;s{' '}
              <span className="font-hud">
                {combinedAll.combined_adult_waking_hrs.toFixed(2)}h
              </span>{' '}
              combined compliance stack. Empirical{' '}
              <CitationLink id="bench-family-atus-parents">BLS ATUS Table A-7 &amp; Table 10</CitationLink>{' '}
              proves this load is no exaggeration: SAHMs absorb{' '}
              <span className="font-hud text-emerald-300">77.8%</span> of unpaid domestic+care
              hours (and <span className="font-hud">85.4%</span> of cooking), PLUS{' '}
              <strong className="font-hud text-amber-300">2,081 hrs/yr (5.7h/day)</strong> of
              always-on secondary childcare supervision!
            </p>
          </>
        )}

        {persona === 'single-male' && (
          <>
            <p>
              You wake at 06:00 AM after your federally mandated minimum of seven hours of dark,
              60–67°F biological sleep (<CitationLink id="REC-021">REC-021</CitationLink>:{' '}
              <span className="font-hud text-amber-200">2,555.00 hrs/yr</span>). Just by clearing
              that first bar, you are outperforming nearly four in ten middle-aged Americans—according
              to <CitationLink id="bench-cdc-sleep">CDC BRFSS data</CitationLink>,{' '}
              <span className="font-hud text-slate-100">39%</span> of adults aged 45–64 fail to
              reach seven hours a night. Down the hall, your interconnected smoke and CO alarms (
              <CitationLink id="REC-064" variant="badge" />{' '}
              <CitationLink id="REC-065" variant="badge" />) blink green on the ceiling—silent
              sentries for a man with no sleeping partner to nudge him awake.
            </p>
            <p>
              Now do the quiet arithmetic of a 365-day year. You start with{' '}
              <span className="font-hud text-slate-100">8,760.00 hours</span>. Subtract{' '}
              <span className="font-hud text-indigo-300">2,555.00 hours</span> of sleep,{' '}
              <span className="font-hud text-slate-300">2,000.00 hours</span> for a standard 40-hour
              W-2 job, and <span className="font-hud text-slate-300">250.00 hours</span> commuting—right
              on top of the{' '}
              <CitationLink id="bench-census-commute-2024">Census ACS 2024</CitationLink> mean of
              54.4 minutes round-trip. That leaves{' '}
              <span className="font-hud text-emerald-300">3,955.00 non-work waking hours</span> to
              feed yourself, maintain your house, exercise, pay taxes, and remain a functioning
              human being.
            </p>
            <p>
              Federal citizen recommendations demand{' '}
              <strong className="font-hud text-amber-300">1,167.54 waking hours/year</strong> across
              all 130 directives (<span className="font-hud">22.45 hrs/wk</span>, or{' '}
              <span className="font-hud">3.20 hrs/day</span>)—absorbing{' '}
              <span className="font-hud text-amber-200">29.52%</span> of every non-work waking hour.
              Even if you own zero conditional triggers, the 107-record universal+age baseline still
              claims <strong className="font-hud text-amber-300">1,134.56 waking hours</strong> (
              <span className="font-hud">21.82 hrs/wk</span>). Even crediting 100% of the 18{' '}
              <code className="text-emerald-300">habitual_integrated</code> tasks—standing breaks (
              <CitationLink id="REC-003" variant="badge" />), handwashing (
              <CitationLink id="REC-025" variant="badge" />), defensive driving (
              <CitationLink id="REC-107" variant="badge" />)—as zero-clock multitasking,{' '}
              <strong className="text-slate-100">
                active dedicated compliance still takes 942.80 hrs/yr (18.13 hrs/wk)
              </strong>{' '}
              across aerobic training (<CitationLink id="REC-001" variant="badge" />), resistance
              sessions (<CitationLink id="REC-002" variant="badge" />), scratch cooking, and
              paperwork.
            </p>
          </>
        )}

        {persona === 'single-female' && (
          <>
            <p>
              You wake at 06:00 AM after clearing your 7-hour biological sleep floor (
              <CitationLink id="REC-021">REC-021</CitationLink>:{' '}
              <span className="font-hud text-indigo-300">2,555.00 hrs/yr</span>; 39% of adults 45–64
              fall short per <CitationLink id="bench-cdc-sleep">CDC BRFSS</CitationLink>) and take
              your age-calibrated iron/calcium/vitamin D protocol (
              <CitationLink id="REC-135">REC-135</CitationLink>: 18 mg iron pre-50, 1,200 mg calcium
              post-50). Down the hallway, interconnected smoke and CO alarms (
              <CitationLink id="REC-064" variant="badge" />{' '}
              <CitationLink id="REC-065" variant="badge" />) blink green—your only backup in a house
              with zero sleeping partner.
            </p>
            <p>
              Across <span className="font-hud text-slate-100">8,760.00 hours</span>, subtracting
              sleep (<span className="font-hud">2,555h</span>) and full-time W-2 career plus commute
              (<span className="font-hud">2,250h</span> per{' '}
              <CitationLink id="bench-census-commute-2024">Census ACS 2024</CitationLink>) leaves{' '}
              <span className="font-hud text-emerald-300">3,955.00 non-work waking hours</span>.
              Swapping out male PSA for five women&apos;s preventive directives (
              <CitationLink id="REC-131" variant="badge" />–
              <CitationLink id="REC-135" variant="badge" />) lifts your total to{' '}
              <strong className="font-hud text-violet-300">
                134 directives · 1,175.65 waking hrs/yr (22.61 hrs/wk)
              </strong>
              —consuming <span className="font-hud text-amber-200">29.73%</span> of every non-work
              waking hour (<span className="font-hud">944.83h</span> active dedicated +{' '}
              <span className="font-hud">230.82h</span> habitual), PLUS{' '}
              <span className="font-hud text-rose-300">+2.03h</span> higher daytime clinical PTO
              than a single man, all funded on{' '}
              <CitationLink id="bench-family-bls-earnings-cex">$60,632 median earnings</CitationLink>{' '}
              (79.5% of male 45–54 peers).
            </p>
          </>
        )}

        <YearBudgetChart />

        {persona === 'married-father' && (
          <NarrativeCallout title="The Breadwinner’s 70+ Hour Effective Week" tone="cyan">
            Stacking <span className="font-hud text-slate-100">2,250h</span> of full-time career +
            commute (<span className="font-hud">43.27h/wk</span>) on top of{' '}
            <span className="font-hud text-sky-300">
              {allTotals.waking_annual_hrs.toFixed(2)}h ({allTotals.waking_hrs_per_week.toFixed(2)}h/wk)
            </span>{' '}
            of federal compliance drives you to{' '}
            <strong className="font-hud text-amber-300">
              {(43.27 + allTotals.waking_hrs_per_week).toFixed(2)} committed waking hrs/wk
            </strong>
            . Because parenthood has already slashed your TV buffer to ~635–661h and total leisure
            to ~1,223–1,260h (<CitationLink id="bench-family-atus-parents">BLS ATUS</CitationLink>),
            your waking compliance load is{' '}
            <strong className="text-rose-300">more than 2.25× your entire TV budget</strong> and
            exceeds all discretionary leisure combined—before mowing, repairs, or 1,570h of
            secondary supervision.
          </NarrativeCallout>
        )}

        {persona === 'married-mother' && (
          <NarrativeCallout
            title={
              isPt
                ? 'The Part-Time Compression Squeeze (+942h Net Load)'
                : 'The Stay-at-Home Mother’s Invisible Full-Time Job'
            }
            tone="emerald"
          >
            {isPt ? (
              <>
                Toggling to a 20h/wk part-time schedule (<span className="font-hud">1,040h</span>{' '}
                paid + <span className="font-hud">125h</span> commute) relieves your federal
                compliance load by just <span className="font-hud text-emerald-300">-97.73h</span>{' '}
                (1,711.75h → 1,614.02h), pushing your paid + compliance workload to{' '}
                <strong className="font-hud text-amber-300">2,779h/yr (53.4h/wk)</strong> while
                crushing leisure to ~1,080h and feeding the{' '}
                <CitationLink id="bench-family-osg-parents-2024">
                  U.S. Surgeon General&apos;s 48% parental overwhelm crisis
                </CitationLink>
                —even as the extra paycheck rescues family solvency.
              </>
            ) : (
              <>
                Even at $0 paid wages, federal rules assign you{' '}
                <strong className="font-hud text-emerald-300">
                  1,711.75 waking hrs/yr (32.92h/wk)
                </strong>
                —exceeding your entire ~1,355h total leisure pool by +357h/yr before routine
                housecleaning, 4-person laundry, or{' '}
                <span className="font-hud text-amber-200">2,081h/yr</span> of secondary childcare (
                <CitationLink id="bench-family-atus-parents">BLS ATUS Table 10</CitationLink>).
                Toggle to <em>Part-Time Wife</em> above to watch how 19 directives redistribute live
                between you and your husband!
              </>
            )}
          </NarrativeCallout>
        )}

        {persona === 'single-male' && (
          <NarrativeCallout title="The TV-Budget Inversion" tone="amber">
            On an average workday, full-time employed men have only{' '}
            <span className="font-hud text-amber-200">~6.7–7.2</span> non-work waking hours left
            after shift, commute, and sleep (
            <CitationLink id="bench-bls-atus-2024">BLS ATUS</CitationLink>). Literal federal
            compliance eats nearly half of every weekday evening—and exceeds the average U.S.
            man&apos;s entire <span className="font-hud text-rose-300">986–1,026 hour</span> annual
            television budget. After sleep, work, and compliance, your{' '}
            <span className="font-hud text-slate-100">2,787.46 residual hours</span> (
            <span className="font-hud">7.64h/day</span>) still have to pay for eating meals,
            showering, laundry, housecleaning, mowing, unscheduled repairs, and rest.
          </NarrativeCallout>
        )}

        {persona === 'single-female' && (
          <NarrativeCallout title="The Solo Female TV & Margin Inversion" tone="violet">
            According to <CitationLink id="bench-family-atus-parents">BLS ATUS 2024</CitationLink>,
            U.S. women average <span className="font-hud text-sky-300">883 hrs/yr</span> watching TV
            and <span className="font-hud text-sky-300">106 hrs/yr</span> on sports/exercise—meaning
            your <span className="font-hud text-violet-300">1,175.65h</span> compliance load exceeds
            your entire annual TV buffer by <span className="font-hud text-rose-300">+293 hrs/yr</span>{' '}
            while leaving only <span className="font-hud text-slate-100">2,779.35 residual hours</span>{' '}
            (7.61h/day) for cleaning, errands, yard upkeep, and recovery with zero domestic partner.
          </NarrativeCallout>
        )}
      </ChapterShell>
    </div>
  );
}

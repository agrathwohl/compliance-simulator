import { ArrowDown, Compass, Keyboard, MousePointerClick } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { setFreeLookMode } from '@/lib/appStore';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { YearBudgetChart } from './YearBudgetChart';

export function Act1Awakening() {
  return (
    <div className="space-y-4">
      {/* Cinematic Opening Title Plaque floating above Act I */}
      <div className="editorial-card relative overflow-hidden rounded-2xl border-t-2 border-t-amber-400/80 p-6 sm:p-8 md:p-9">
        <div className="pointer-events-none absolute inset-0 tactical-grid-bg opacity-45" aria-hidden="true" />
        <div className="relative space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-hud inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[10.5px] font-semibold tracking-[0.18em] text-amber-300 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse-soft" />
              First-Person Interactive Federal Audit · 130 Directives
            </span>
            <CitationLink id="report-main-analysis" variant="pill">
              Full Synthesis Report
            </CitationLink>
          </div>

          <h1 className="text-4xl leading-[1.02] tracking-[-0.02em] text-[#f4f1ea] sm:text-5xl md:text-[3.5rem]">
            One Solo Homeowner.<br />
            <span className="italic text-amber-300/95">130 Federal Directives.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-200/95 sm:text-[17px]">
            You are a healthy, single, 48-year-old W-2 employee who owns a house and lives alone.
            Across <strong className="font-semibold text-[#f4f1ea]">29 uncoordinated federal entities</strong>,
            Uncle Sam has published <strong className="font-semibold text-amber-300">130 distinct directives</strong>{' '}
            for your exact life. Walk through your house room by room to see what happens when you
            actually try to follow every single one.
          </p>

          {/* Headline 4-KPI Strip */}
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

          {/* Interactive Controls Cue Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-700/50 bg-slate-950/70 px-3.5 py-2.5 text-[11px] text-slate-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-hud">
              <span className="inline-flex items-center gap-1.5">
                <ArrowDown className="h-3.5 w-3.5 text-amber-400" />
                Scroll to walk rooms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5 text-sky-400" />
                [1–6] Swap compliance tools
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
        eyebrow="06:00 AM · THE 8,760-HOUR AWAKENING"
        headline={
          <>
            Your alarm rings in a 65°F dark bedroom.{' '}
            <span className="italic text-amber-300/95">You are already behind schedule.</span>
          </>
        }
        lead="Before your feet touch the hardwood floor, federal guidelines have already laid claim to 68.18% of your entire calendar year."
        accent="amber"
        toolSlot={3}
      >
        <p>
          You wake at 06:00 AM after your federally mandated minimum of seven hours of dark,
          60–67°F biological sleep (<CitationLink id="REC-021">REC-021</CitationLink>:{' '}
          <span className="font-hud text-amber-200">2,555.00 hrs/yr</span>). Just by clearing that
          first bar, you are outperforming nearly four in ten middle-aged Americans—according to{' '}
          <CitationLink id="bench-cdc-sleep">CDC BRFSS data</CitationLink>,{' '}
          <span className="font-hud text-slate-100">39%</span> of adults aged 45–64 fail to reach
          seven hours a night. Down the hall, your interconnected smoke and CO alarms (
          <CitationLink id="REC-064" variant="badge" />{' '}
          <CitationLink id="REC-065" variant="badge" />) blink green on the ceiling—silent sentries
          for a man with no sleeping partner to nudge him awake.
        </p>

        <p>
          Now do the quiet arithmetic of a 365-day year. You start with{' '}
          <span className="font-hud text-slate-100">8,760.00 hours</span>. Subtract{' '}
          <span className="font-hud text-indigo-300">2,555.00 hours</span> of sleep,{' '}
          <span className="font-hud text-slate-300">2,000.00 hours</span> for a standard 40-hour
          W-2 job, and <span className="font-hud text-slate-300">250.00 hours</span> commuting—right
          on top of the{' '}
          <CitationLink id="bench-census-commute-2024">Census ACS 2024</CitationLink> mean of 54.4
          minutes round-trip. That leaves{' '}
          <span className="font-hud text-emerald-300">3,955.00 non-work waking hours</span> to feed
          yourself, maintain your house, exercise, pay taxes, and remain a functioning human being.
        </p>

        <p>
          Federal citizen recommendations demand{' '}
          <strong className="font-hud text-amber-300">1,167.54 waking hours/year</strong> across all
          130 directives (<span className="font-hud">22.45 hrs/wk</span>, or{' '}
          <span className="font-hud">3.20 hrs/day</span>)—absorbing{' '}
          <span className="font-hud text-amber-200">29.52%</span> of every non-work waking hour.
          Even if you own zero conditional triggers (no pool, gun, drone, septic tank, or pre-1978
          house), the 107-record universal+age baseline still claims{' '}
          <strong className="font-hud text-amber-300">1,134.56 waking hours</strong> (
          <span className="font-hud">21.82 hrs/wk</span>). Even if we credit 100% of the 18{' '}
          <code className="text-emerald-300">habitual_integrated</code> tasks—standing breaks (
          <CitationLink id="REC-003" variant="badge" />), handwashing (
          <CitationLink id="REC-025" variant="badge" />), defensive driving (
          <CitationLink id="REC-107" variant="badge" />)—as zero-clock multitasking,{' '}
          <strong className="text-slate-100">
            active dedicated compliance still takes 942.80 hrs/yr (18.13 hrs/wk)
          </strong>{' '}
          just to keep up with aerobic training (<CitationLink id="REC-001" variant="badge" />),
          resistance sessions (<CitationLink id="REC-002" variant="badge" />), scratch cooking, and
          paperwork.
        </p>

        <YearBudgetChart />

        <NarrativeCallout title="The TV-Budget Inversion" tone="amber">
          On an average workday, full-time employed men have only{' '}
          <span className="font-hud text-amber-200">~6.7–7.2</span> non-work waking hours left after
          shift, commute, and sleep (<CitationLink id="bench-bls-atus-2024">BLS ATUS</CitationLink>
          ). Literal federal compliance eats nearly half of every weekday evening—and exceeds the
          average U.S. man&apos;s entire{' '}
          <span className="font-hud text-rose-300">986–1,026 hour</span> annual television budget.
          After sleep, work, and compliance, your{' '}
          <span className="font-hud text-slate-100">2,787.46 residual hours</span> (
          <span className="font-hud">7.64h/day</span>) still have to pay for eating meals,
          showering, laundry, housecleaning, mowing, unscheduled repairs, and rest.
        </NarrativeCallout>
      </ChapterShell>
    </div>
  );
}

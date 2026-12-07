import { ArrowDownRight, Gavel, Scale } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { JointProbabilityCalc } from './JointProbabilityCalc';

const STEALTH_LEGAL_TRAPS = [
  {
    recId: 'REC-091',
    tier: 'Statutory',
    title: 'FinCEN FBAR (Foreign Accounts >$10k)',
    penalty: '$10,000+ non-willful or greater of $100,000 / 50% of balance willful',
  },
  {
    recId: 'REC-053',
    tier: 'Reg. Trigger',
    title: 'Clean Air Act §608 HVAC Refrigerant Venting',
    penalty: 'Up to tens of thousands of dollars per day for illegal DIY venting',
  },
  {
    recId: 'REC-117',
    tier: 'Reg. Trigger',
    title: 'Clean Water Act §404 Backyard Wetland / Drainage Fill',
    penalty: 'Daily CWA civil fines, forced restoration at owner cost & title cloud',
  },
  {
    recId: 'REC-116',
    tier: 'Reg. Trigger',
    title: 'Migratory Bird Treaty Act (Spring Tree Pruning)',
    penalty: 'Federal misdemeanor for disturbing an active native bird nest',
  },
  {
    recId: 'REC-113',
    tier: 'Reg. Trigger',
    title: 'FAA Unregistered / Non-Remote-ID Rooftop Drone Flight',
    penalty: 'Civil penalties up to $27,500+ for airspace/registration violations',
  },
  {
    recId: 'REC-063',
    tier: 'Statutory',
    title: 'Fair Housing Act (Selling House or Renting Spare Room)',
    penalty: 'Zero owner-occupant exemption for discriminatory ads; litigation & fees',
  },
  {
    recId: 'REC-120',
    tier: 'Reg. Trigger',
    title: 'Interstate Private Firearm Transfer / NFA Rules',
    penalty: 'Federal felony penalties for unlawful transfer without FFL',
  },
  {
    recId: 'REC-124',
    tier: 'Statutory',
    title: 'Federal Jury Duty Qualification & Summons',
    penalty: 'Show-cause order, up to $1,000 fine, 3 days jail; no private wage mandate',
  },
];

export function Act6Radar() {
  const scrollToSurvival = () => {
    const el = document.getElementById('act-7-survival');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <ChapterShell
      chapterId="act-6-radar"
      eyebrow="DUSK ON THE PORCH · LEGAL TRAPS & EMPIRICAL REALITY"
      headline={
        <>
          1.79% of your time holds the felonies.{' '}
          <span className="italic text-amber-300/95">And virtually zero Americans obey all 130.</span>
        </>
      }
      lead="Federal legal coercion is radically inverted from real-world danger—and multiplying real U.S. compliance rates proves full adherence is mathematically nonexistent."
      accent="amber"
      toolSlot={6}
    >
      <p>
        At dusk you step onto the front porch with your 811 locate flags and NIOSH 4:1 ladder pitch
        meter, surveying the property you spent all day defending. Out here, the strangest truth of
        the entire federal corpus comes into sharp focus:{' '}
        <strong className="text-[#f4f1ea]">the Enforcement vs. Risk Inversion</strong>. Out of 130
        directives, only <strong className="font-hud text-rose-300">18 (13.85%)</strong> carry
        federal legal teeth—just <span className="font-hud text-amber-200">6</span>{' '}
        <code>statutory_mandatory</code> rules (including Form 1040{' '}
        <CitationLink id="REC-088" variant="badge" />, Pub 523 cost-basis{' '}
        <CitationLink id="REC-089" variant="badge" />, FBAR{' '}
        <CitationLink id="REC-091" variant="badge" />, Census/ACS{' '}
        <CitationLink id="REC-114" variant="badge" />, Fair Housing{' '}
        <CitationLink id="REC-063" variant="badge" />, and Federal Jury Duty{' '}
        <CitationLink id="REC-124" variant="badge" />) plus{' '}
        <span className="font-hud text-amber-200">12</span>{' '}
        <code>regulatory_conditional_mandatory</code> stealth traps. Together, all 18 legally
        binding laws take just <span className="font-hud text-emerald-300">20.94 waking hrs/yr</span>{' '}
        (<span className="font-hud">1.79%</span> of total waking time) and{' '}
        <span className="font-hud">$1,647/yr</span>.
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        <TelemetryStatChip
          label="Legally Binding"
          value="18 / 130"
          sub="6 statutory + 12 reg traps"
          tone="crimson"
        />
        <TelemetryStatChip
          label="Time Share of Law"
          value="1.79%"
          sub="20.94 hrs/yr · $1,647/yr"
          tone="amber"
        />
        <TelemetryStatChip
          label="Non-Binding Rules"
          value="91 / 130"
          sub="70.0% · Top survival risks"
          tone="cyan"
        />
      </div>

      {/* Stealth Legal Traps Matrix */}
      <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3">
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-rose-400 uppercase">
            <Gavel className="h-3.5 w-3.5" />
            <span>Trigger-Activated Suburban Legal Traps</span>
          </div>
          <span className="font-hud inline-flex items-center gap-1 text-[10px] text-slate-400">
            <Scale className="h-3 w-3 text-amber-400" />
            vs. 91 non-binding guidelines holding fire/CO/LTD risks
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {STEALTH_LEGAL_TRAPS.map((trap) => (
            <div
              key={trap.recId}
              className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <CitationLink id={trap.recId} variant="badge" />
                <span
                  className={
                    trap.tier === 'Statutory'
                      ? 'font-hud rounded bg-rose-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-rose-300'
                      : 'font-hud rounded bg-amber-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-300'
                  }
                >
                  {trap.tier}
                </span>
              </div>
              <div className="font-semibold text-[#f4f1ea]">{trap.title}</div>
              <p className="text-[11px] leading-snug text-slate-400">{trap.penalty}</p>
            </div>
          ))}
        </div>
      </div>

      <p>
        Meanwhile, the <strong className="text-slate-100">91 legally non-binding guidelines</strong>{' '}
        (<span className="font-hud">70.00%</span> of the corpus) hold almost every threat that can
        actually kill or bankrupt you overnight: working smoke and CO alarms (
        <CitationLink id="REC-064" variant="badge" /> <CitationLink id="REC-065" variant="badge" />
        ), solo ladder trauma (<CitationLink id="REC-070" variant="badge" />), lung-cancer radon (
        <CitationLink id="REC-041" variant="badge" />), uninsured flood loss (
        <CitationLink id="REC-078" variant="badge" />—only ~4% of U.S. homes covered per{' '}
        <CitationLink id="bench-fema-nfip">GAO / FEMA</CitationLink>), homeowners replacement-cost
        coverage (<CitationLink id="REC-096" variant="badge" />), standalone LTD (
        <CitationLink id="REC-099" variant="badge" />), and solo incapacity wills/proxies (
        <CitationLink id="REC-038" variant="badge" /> <CitationLink id="REC-097" variant="badge" />—
        only <span className="font-hud">24%</span> of adults have a will per{' '}
        <CitationLink id="bench-caring-wills">Caring.com</CitationLink> and{' '}
        <span className="font-hud">36.7%</span> have any advance directive per{' '}
        <CitationLink id="bench-health-affairs-advance-dir">Health Affairs</CitationLink>).
      </p>

      <JointProbabilityCalc />

      <NarrativeCallout title="Step Inside the Escape Hatch" tone="emerald">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-200">
            Literal 100% compliance is a mirage. Yet surgical Pareto triage captures{' '}
            <strong className="text-emerald-300">97 of 130 directives (74.6%)</strong>—100% of
            statutory laws, sudden-death life safety, clinical screenings, and wealth shields—in{' '}
            <strong className="font-hud text-emerald-300">3.28 hours/week</strong>.
          </p>
          <button
            type="button"
            onClick={scrollToSurvival}
            className="font-hud inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/30 cursor-pointer"
          >
            <span>Open Act VII Console</span>
            <ArrowDownRight className="h-4 w-4" />
          </button>
        </div>
      </NarrativeCallout>
    </ChapterShell>
  );
}

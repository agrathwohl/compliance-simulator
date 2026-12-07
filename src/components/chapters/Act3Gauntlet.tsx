import { CitationLink } from '@/components/citations';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { ContradictionsMatrix } from './ContradictionsMatrix';

export function Act3Gauntlet() {
  return (
    <ChapterShell
      chapterId="act-3-gauntlet"
      eyebrow="12:30 PM · THE BASEMENT, ROOF & YARD GAUNTLET"
      headline={
        <>
          Radon at 4.2 pCi/L. Water heater at 120°F.{' '}
          <span className="italic text-emerald-300/95">And two agencies arguing over your mulch.</span>
        </>
      }
      lead="Step into the utility room and backyard, where 41 home, hazard, and land-use directives stack 106.29 hours on top of mowing the lawn—and contradict one another head-on."
      accent="emerald"
      toolSlot={2}
    >
      <p>
        It is the first Sunday of the month—your recurring{' '}
        <span className="font-hud text-emerald-300">90-minute ops sprint</span>. You head downstairs
        carrying a fresh MERV-13 filter (<CitationLink id="REC-055">REC-055</CitationLink>:{' '}
        <span className="font-hud">4.00h/yr</span>, <span className="font-hud">$280</span> including
        your annual licensed combustion tune-up). Next to the furnace sits the water heater, dialed
        to <span className="font-hud text-amber-300">120°F</span> per DOE/CPSC scald-and-energy
        rules while you flush two gallons of mineral sediment from the drain valve and snap the T&amp;P
        relief lever (<CitationLink id="REC-056">REC-056</CitationLink>)—a setting that sits right on
        the thermal floor where stagnant single-occupant hot water risks <em>Legionella</em>{' '}
        colonization (<CitationLink id="REC-071" variant="badge" />).
      </p>

      <p>
        On the cinderblock wall, your digital radon monitor blinks{' '}
        <strong className="font-hud text-rose-400">4.2 pCi/L</strong>—just over EPA&apos;s{' '}
        <span className="font-hud">4.0</span> action level (<CitationLink id="REC-041">REC-041</CitationLink>).
        Roughly <span className="font-hud text-slate-100">80%</span> of U.S. households have never
        tested once (<CitationLink id="bench-epa-radon">EPA / ALA</CitationLink>), even though 1 in
        15 homes exceeds the threshold and radon causes ~21,000 lung cancer deaths annually. Testing
        costs $35; crossing 4.0 triggers an unbudgeted{' '}
        <span className="font-hud text-rose-300">$1,000–$2,500</span> sub-slab mitigation fan. Back
        upstairs, you walk room-to-room pressing TEST buttons on every smoke alarm (
        <CitationLink id="REC-064" variant="badge" />), CO detector (
        <CitationLink id="REC-065" variant="badge" />), and GFCI/AFCI breaker (
        <CitationLink id="REC-068" variant="badge" />), check your ABC extinguisher gauge (
        <CitationLink id="REC-067" variant="badge" />), and book your annual CSIA chimney &amp; rigid
        dryer-duct sweep (<CitationLink id="REC-066">REC-066</CitationLink>:{' '}
        <span className="font-hud">$225</span>).
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        <TelemetryStatChip
          label="Home / Yard Layer"
          value="106.29h"
          sub="41 recs atop mowing"
          tone="emerald"
        />
        <TelemetryStatChip
          label="Never Tested Radon"
          value="~80%"
          sub="1 in 15 homes ≥4 pCi/L"
          tone="crimson"
        />
        <TelemetryStatChip
          label="Agency Collisions"
          value="8 Clashes"
          sub="Direct Catch-22s"
          tone="amber"
        />
      </div>

      <p>
        Step outside to inspect the roof, gutters, and grading (<CitationLink id="REC-060">REC-060</CitationLink>:{' '}
        <span className="font-hud">6.00h/yr</span>, <span className="font-hud">$220</span>), and the
        federal contradictions turn surreal. Planning to sink a fence post? Call{' '}
        <span className="font-hud text-amber-300">811</span> two to three business days early or face
        fines and 100% utility-repair liability (<CitationLink id="REC-111">REC-111</CitationLink>).
        USDA NRCS tells you to lay bark mulch and install rain barrels for stormwater (
        <CitationLink id="REC-034">REC-034</CitationLink>). USFS tells you to rip bark mulch away
        within 0–5 feet of siding and prune tree limbs for wildfire defensible space (
        <CitationLink id="REC-033">REC-033</CitationLink>). CDC flags those rain barrels and clogged
        gutters as weekly mosquito vectors (<CitationLink id="REC-128">REC-128</CitationLink>). And
        if you prune a branch holding an active native bird nest in spring, USFWS&apos;s Migratory
        Bird Treaty Act turns yardwork into a{' '}
        <strong className="text-rose-300">federal misdemeanor</strong> (
        <CitationLink id="REC-116">REC-116</CitationLink>).
      </p>

      <ContradictionsMatrix />

      <NarrativeCallout title="Unpriced Remediation Traps" tone="crimson">
        The database&apos;s <span className="font-hud">$13,451–$15,313/yr</span> budget only prices{' '}
        <em>inspection and testing</em>, never remediation. One failed septic check (
        <CitationLink id="REC-051" variant="badge" />) risks a{' '}
        <span className="font-hud text-rose-300">$10,000–$35,000</span> drainfield replacement;
        disturbing pre-1978 lead paint (<CitationLink id="REC-046" variant="badge" />) or pre-1980
        asbestos (<CitationLink id="REC-047" variant="badge" />) legally locks out DIY work and
        forces certified abatement.
      </NarrativeCallout>
    </ChapterShell>
  );
}

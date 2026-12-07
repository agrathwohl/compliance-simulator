import { CitationLink } from '@/components/citations';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { ParetoGiniChart } from './ParetoGiniChart';

export function Act2Kitchen() {
  return (
    <ChapterShell
      chapterId="act-2-kitchen"
      eyebrow="07:15 AM · THE KITCHEN & THE PARETO CLIFF"
      headline={
        <>
          Cold tap flushed. Fridge at 40°F.{' '}
          <span className="italic text-amber-300/95">Welcome to the single largest time sink in federal life.</span>
        </>
      }
      lead="Cooking scratch whole-food meals for a household of one absorbs nearly 30% of your waking compliance budget—and exposes a brutal 80/20 asymmetry."
      accent="amber"
      toolSlot={1}
    >
      <p>
        You walk into the kitchen at 07:15 AM and equip your digital meat thermometer. Before you
        even brew coffee, EPA&apos;s drinking-water protocol instructs you to flush stagnant
        overnight pipes with cold tap water for{' '}
        <span className="font-hud text-sky-300">30–120 seconds</span> and never cook with warm tap
        water (<CitationLink id="REC-042">REC-042</CitationLink>). You glance at the standalone
        appliance thermometer hanging inside your refrigerator—it reads{' '}
        <span className="font-hud text-emerald-300">39°F</span> (legally safe under USDA FSIS&apos;s{' '}
        <span className="font-hud">≤40°F</span> fridge / <span className="font-hud">0°F</span>{' '}
        freezer rule, <CitationLink id="REC-031">REC-031</CitationLink>). Next to the stove sit
        color-coded cutting boards, a calibrated probe for hitting{' '}
        <span className="font-hud">165°F</span> internal poultry/leftover temps, and a Sharpie for
        dating Tupperware.
      </p>

      <p>
        Here is where the clock detonates. Under the{' '}
        <CitationLink id="REC-004">Dietary Guidelines for Americans (REC-004)</CitationLink>,
        hitting daily whole-food, fiber, vegetable, and{' '}
        <span className="font-hud text-amber-200">&lt;2,300 mg/day</span> sodium ceilings requires
        cooking from scratch—not ordering takeout. According to{' '}
        <CitationLink id="bench-cdc-sodium">CDC NHANES surveillance</CitationLink>,{' '}
        <strong className="font-hud text-rose-300">98% of adult American men</strong> blow past
        that sodium cap (leaving only <span className="font-hud text-rose-300">~2%</span>{' '}
        compliant), while <CitationLink id="bench-cdc-fruits-veg">CDC MMWR</CitationLink> finds just{' '}
        <span className="font-hud text-amber-200">10.0%</span> of adults meet daily vegetable
        targets and <span className="font-hud text-amber-200">10.1%</span> of men hit fruit targets.
        Pair scratch nutrition (<CitationLink id="REC-004" variant="badge" />:{' '}
        <span className="font-hud">273.75h</span>, <span className="font-hud">$4,200</span>) with
        thermal food safety (<CitationLink id="REC-031" variant="badge" />:{' '}
        <span className="font-hud">60.83h</span>, <span className="font-hud">$25</span>) and monthly
        seafood-mercury / OTC Drug Facts audits (<CitationLink id="REC-040" variant="badge" />:{' '}
        <span className="font-hud">2.00h</span>), and just three kitchen-and-nutrition directives
        consume <strong className="font-hud text-amber-300">336.58 hrs/yr (28.83%)</strong> of
        your entire waking compliance load—nearly double the{' '}
        <span className="font-hud">175–186 hrs/yr</span> average U.S. men actually spend in the
        kitchen (<CitationLink id="bench-bls-atus-2024">BLS ATUS</CitationLink>).
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        <TelemetryStatChip
          label="Nutrition Stack"
          value="336.58h"
          sub="REC-004 + 031 + 040"
          tone="amber"
        />
        <TelemetryStatChip
          label="Male Sodium Pass"
          value="~2%"
          sub="98% exceed 2,300mg"
          tone="crimson"
        />
        <TelemetryStatChip
          label="Leftover Clock"
          value="3–4 days"
          sub="FSIS discard vs EPA"
          tone="cyan"
        />
      </div>

      <p>
        Worse, cooking for one strips away every family economy of scale. The only time-feasible
        strategy for a solo W-2 worker is Sunday batch-cooking—yet{' '}
        <CitationLink id="REC-031">USDA FSIS</CitationLink> instructs you to throw out cooked
        refrigerated leftovers at <span className="font-hud">Day 3–4</span>, putting you on a direct
        collision course with <CitationLink id="REC-049">EPA&apos;s waste-reduction mandate</CitationLink>{' '}
        (<span className="font-hud">13.00h/yr</span>) to minimize both spoiled food and single-serve
        packaging.
      </p>

      <ParetoGiniChart />

      <NarrativeCallout title="Why This Chart Changes Everything" tone="emerald">
        Both waking hours (<span className="font-hud">Gini 0.8467</span>) and annual dollars (
        <span className="font-hud">Gini 0.8508</span>) sit on an extreme power-law cliff. Only{' '}
        <strong className="text-emerald-200">12 rules</strong> drive{' '}
        <span className="font-hud">80.10%</span> of all waking hours—while the other 110+ small rules
        cost pennies in time yet quietly manufacture the burnout, paperwork, and felony traps waiting
        in the rest of the house.
      </NarrativeCallout>
    </ChapterShell>
  );
}

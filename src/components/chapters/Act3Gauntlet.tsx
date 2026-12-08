import { CitationLink } from '@/components/citations';
import { getContradictionsForPersona } from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { ContradictionsMatrix } from './ContradictionsMatrix';

export function Act3Gauntlet() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPt = isMarried && motherWorkMode === 'part-time';
  const clashes = getContradictionsForPersona(persona);

  return (
    <ChapterShell
      chapterId="act-3-gauntlet"
      eyebrow={
        persona === 'married-father'
          ? '09:00 AM · THE CHILD-SAFE HOUSE & GARAGE GAUNTLET'
          : persona === 'married-mother'
            ? '04:00 PM · HOMEWORK, SCREEN CURFEWS & CHILD-SAFE OPS'
            : '12:30 PM · THE BASEMENT, ROOF & YARD GAUNTLET'
      }
      headline={
        persona === 'married-father' ? (
          <>
            Boosters at 4&apos;9&quot;. Button batteries locked.{' '}
            <span className="italic text-emerald-300/95">
              And home maintenance now doubles as child survival.
            </span>
          </>
        ) : persona === 'married-mother' ? (
          <>
            Teen screens at 4.8 hrs/day. COPPA gates at 13.{' '}
            <span className="italic text-emerald-300/95">
              Policing digital childhood while keeping a 4-person home safe.
            </span>
          </>
        ) : (
          <>
            Radon at 4.2 pCi/L. Water heater at 120°F.{' '}
            <span className="italic text-emerald-300/95">
              And two agencies arguing over your mulch.
            </span>
          </>
        )
      }
      lead={
        persona === 'married-father'
          ? 'In a family of four, your First-Sunday gauntlet expands from radon and ladders to NHTSA boosters, STURDY furniture anchors, 4× FEMA water kits, child lead/AQI limits, and 13 interagency collisions.'
          : persona === 'married-mother'
            ? 'Between after-school homework, OSG ≤3h screen curfews, school reunification kits, and daytime child-proofing, federal family safety and education mandates collide head-on.'
            : persona === 'single-female'
              ? 'Step into the utility room and backyard, where 41 residential mechanical, hazard, and land-use directives stack 106.29 hours onto a solo homeowner with zero partner—forcing DIY risk or contractor spend on 79.5% wages.'
              : 'Step into the utility room and backyard, where 41 home, hazard, and land-use directives stack 106.29 hours on top of mowing the lawn—and contradict one another head-on.'
      }
      accent="emerald"
      toolSlot={2}
    >
      {persona === 'married-father' && (
        <>
          <p>
            On your First-Sunday ops sprint, every hazard in a 3–4 bedroom family house carries two
            smaller sets of lungs and hands. In the garage, you inspect your 7-year-old&apos;s
            belt-positioning booster seat—required until <span className="font-hud">4&apos;9&quot;</span>{' '}
            while keeping both kids strictly in the back seat until age 13 (
            <CitationLink id="REC-157">REC-157</CitationLink>;{' '}
            <CitationLink id="bench-family-nhtsa-child-teen">NHTSA NCRUSS</CitationLink> reveals{' '}
            <strong className="font-hud text-rose-300">46.0%</strong> of child restraints are
            misused!). Ahead looms the age-16 NHTSA Graduated Driver Licensing cliff (
            <CitationLink id="REC-158">REC-158</CitationLink>), where teen drivers face{' '}
            <span className="font-hud text-rose-300">~3×</span> the fatal crash rate per mile.
          </p>

          <p>
            Inside the house, you torque CPSC STURDY Act anti-tip wall anchors behind dressers and
            verify cordless window blinds (<CitationLink id="REC-159">REC-159</CitationLink>), audit
            Reese&apos;s Law screw-locked button-battery compartments and poison-prevention caps (
            <CitationLink id="REC-160">REC-160</CitationLink>), inspect CPSC youth bike helmets and
            toy recalls (<CitationLink id="REC-161" variant="badge" />), and verify your locked
            firearm safe under the federal Youth Handgun Safety Act (
            <CitationLink id="REC-165" variant="badge" />). Downstairs, EPA&apos;s{' '}
            <CitationLink id="REC-041">4.0 pCi/L radon</CitationLink>, pre-1978 lead paint (
            <CitationLink id="REC-046" variant="badge" />), and{' '}
            <CitationLink id="REC-162">
              Children&apos;s Environmental Health (REC-162)
            </CitationLink>{' '}
            raise the stakes on lead dust, pediatric asthma triggers, pesticide re-entry intervals,
            and youth AirNow AQI alerts (<CitationLink id="REC-045" variant="badge" />).
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <TelemetryStatChip
              label="Car-Seat Misuse"
              value="46.0%"
              sub="NHTSA NCRUSS national"
              tone="crimson"
            />
            <TelemetryStatChip
              label="4× FEMA Kit + Plan"
              value="$305/yr"
              sub="12+ gal water + school"
              tone="cyan"
            />
            <TelemetryStatChip
              label="Active Clashes"
              value={`${clashes.length} Clashes`}
              sub="6 family + 7 home/univ."
              tone="amber"
            />
          </div>

          <p>
            Emergency readiness quadruples too. Your FEMA 72-hour supply kit scales to four people
            (<CitationLink id="REC-073">REC-073</CitationLink>:{' '}
            <span className="font-hud">$240/yr</span>, 12+ gallons of rotated water plus pediatric
            meds), paired with a written FEMA Ready Kids school reunification plan and authorized
            pickup registry (<CitationLink id="REC-163">REC-163</CitationLink>), biannual USFA
            family fire escape drills practicing waking and extracting children behind closed
            bedroom doors (<CitationLink id="REC-164">REC-164</CitationLink>), and formal swim /
            Water Watcher protocols (<CitationLink id="REC-166" variant="badge" />). Meanwhile,{' '}
            {isPt ? (
              <>
                in Part-Time Wife mode, your daytime PTO shield cracks as 2 contractor windows (
                <CitationLink id="REC-055" variant="badge" />{' '}
                <CitationLink id="REC-066" variant="badge" />) rebound back onto your W-2 calendar!
              </>
            ) : (
              <>
                your stay-at-home wife shields 100% of your 5 weekday contractor wait windows (
                <CitationLink id="REC-055" variant="badge" />{' '}
                <CitationLink id="REC-066" variant="badge" />{' '}
                <CitationLink id="REC-051" variant="badge" />), even as you retain all exterior roof
                (<CitationLink id="REC-060" variant="badge" />), 811 dig (
                <CitationLink id="REC-111" variant="badge" />), and yard rules.
              </>
            )}
          </p>
        </>
      )}

      {persona === 'married-mother' && (
        <>
          <p>
            At 04:00 PM the dining table becomes mission control for two conflicting federal
            empires. On one side, public K-12 expectations demand daily supervised homework, reading
            fluency, and nightly Chromebook LMS portals (
            <CitationLink id="REC-171">REC-171</CitationLink>:{' '}
            <span className="font-hud text-emerald-300">90.00h/yr</span> maternal share) plus
            parent-teacher coordination (<CitationLink id="REC-172" variant="badge" />). On the
            other, the{' '}
            <CitationLink id="bench-family-osg-social-media">
              U.S. Surgeon General Youth Social Media Advisory
            </CitationLink>{' '}
            (<CitationLink id="REC-149">REC-149</CitationLink>:{' '}
            <span className="font-hud">48.67h/yr</span> each parent) warns that exceeding 3 hrs/day
            doubles teen depression and anxiety risk—yet U.S. teens average{' '}
            <strong className="font-hud text-rose-300">4.8 hrs/day</strong> (5.3h girls) and 46%
            are online &ldquo;almost constantly.&rdquo;
          </p>

          <p>
            Add FTC COPPA under-13 consent locks (<CitationLink id="REC-151">REC-151</CitationLink>
            ), FBI/CISA anti-sextortion &amp; cyberbullying audits (
            <CitationLink id="REC-152">REC-152</CitationLink>), daily NHTSA booster &amp; school
            bus danger-zone escorts (<CitationLink id="REC-157" variant="badge" />{' '}
            <CitationLink id="REC-168" variant="badge" />), CPSC furniture anchors and button-battery
            lockouts (<CitationLink id="REC-159" variant="badge" />{' '}
            <CitationLink id="REC-160" variant="badge" />), EPA pediatric lead/asthma/AQI checks (
            <CitationLink id="REC-162">REC-162</CitationLink>), 4-person FEMA school reunification
            kits (<CitationLink id="REC-073" variant="badge" />{' '}
            <CitationLink id="REC-163" variant="badge" />), and USFA family fire drills (
            <CitationLink id="REC-164">REC-164</CitationLink>). On top of it all,{' '}
            {isPt
              ? 'your 20h/wk work schedule compresses your daytime availability, pushing HVAC and chimney tech windows back toward a 50/50 split with your husband.'
              : 'you absorb all 5 weekday contractor wait windows (HVAC REC-055, chimney REC-066, septic REC-051) so your husband loses 0.00h of W-2 PTO to home repair arrivals.'}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <TelemetryStatChip
              label="Teen Screen Reality"
              value="4.8h/day"
              sub="vs. ≤3h OSG double-risk"
              tone="crimson"
            />
            <TelemetryStatChip
              label="Car-Seat Misuse"
              value="46.0%"
              sub="NHTSA booster/harness"
              tone="amber"
            />
            <TelemetryStatChip
              label="Family Clashes"
              value={`${clashes.length} Clashes`}
              sub="6 family + 4 universal"
              tone="emerald"
            />
          </div>
        </>
      )}

      {!isMarried && (
        <>
          <p>
            It is the first Sunday of the month—your recurring{' '}
            <span className="font-hud text-emerald-300">90-minute ops sprint</span>. You head
            downstairs carrying a fresh MERV-13 filter (
            <CitationLink id="REC-055">REC-055</CitationLink>:{' '}
            <span className="font-hud">4.00h/yr</span>, <span className="font-hud">$280</span>{' '}
            including your annual licensed combustion tune-up). Next to the furnace sits the water
            heater, dialed to <span className="font-hud text-amber-300">120°F</span> per DOE/CPSC
            scald-and-energy rules while you flush two gallons of mineral sediment and snap the
            T&amp;P relief lever (<CitationLink id="REC-056">REC-056</CitationLink>)—sitting right
            on the thermal floor where stagnant single-occupant water risks <em>Legionella</em>{' '}
            colonization (<CitationLink id="REC-071" variant="badge" />).
          </p>

          <p>
            On the cinderblock wall, your digital radon monitor blinks{' '}
            <strong className="font-hud text-rose-400">4.2 pCi/L</strong>—just over EPA&apos;s{' '}
            <span className="font-hud">4.0</span> action level (
            <CitationLink id="REC-041">REC-041</CitationLink>). Roughly{' '}
            <span className="font-hud text-slate-100">80%</span> of U.S. households have never
            tested once (<CitationLink id="bench-epa-radon">EPA / ALA</CitationLink>), even though 1
            in 15 homes exceeds the threshold and radon causes ~21,000 lung cancer deaths annually.
            Testing costs $35; crossing 4.0 triggers an unbudgeted{' '}
            <span className="font-hud text-rose-300">$1,000–$2,500</span> sub-slab mitigation fan.
            Back upstairs, you walk room-to-room pressing TEST buttons on every smoke alarm (
            <CitationLink id="REC-064" variant="badge" />), CO detector (
            <CitationLink id="REC-065" variant="badge" />), and GFCI/AFCI breaker (
            <CitationLink id="REC-068" variant="badge" />), check your ABC extinguisher gauge (
            <CitationLink id="REC-067" variant="badge" />), and book your annual CSIA chimney &amp;
            rigid dryer-duct sweep (<CitationLink id="REC-066">REC-066</CitationLink>:{' '}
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
            Step outside to inspect the roof, gutters, and grading (
            <CitationLink id="REC-060">REC-060</CitationLink>:{' '}
            <span className="font-hud">6.00h/yr</span>, <span className="font-hud">$220</span>), and
            the federal contradictions turn surreal. Planning to sink a fence post? Call{' '}
            <span className="font-hud text-amber-300">811</span> two to three business days early or
            face fines and 100% utility-repair liability (
            <CitationLink id="REC-111">REC-111</CitationLink>). USDA NRCS tells you to lay bark
            mulch and install rain barrels (<CitationLink id="REC-034">REC-034</CitationLink>). USFS
            tells you to rip mulch away within 0–5 feet of siding and prune tree limbs (
            <CitationLink id="REC-033">REC-033</CitationLink>). CDC flags rain barrels as mosquito
            vectors (<CitationLink id="REC-128">REC-128</CitationLink>). And pruning a branch
            holding an active native bird nest in spring turns yardwork into a{' '}
            <strong className="text-rose-300">federal misdemeanor</strong> (
            <CitationLink id="REC-116">REC-116</CitationLink>).
          </p>
        </>
      )}

      <ContradictionsMatrix />

      <NarrativeCallout title="Unpriced Remediation Traps" tone="crimson">
        The database&apos;s{' '}
        <span className="font-hud">
          {isMarried ? '$34,445–$38,986/yr' : '$12,901–$15,313/yr'}
        </span>{' '}
        budget only prices <em>inspection and testing</em>, never remediation. One failed septic
        check (<CitationLink id="REC-051" variant="badge" />) risks a{' '}
        <span className="font-hud text-rose-300">$10,000–$35,000</span> drainfield replacement;
        disturbing pre-1978 lead paint (<CitationLink id="REC-046" variant="badge" />)
        {isMarried ? '—a neurodevelopmental emergency with a 7-year-old in the home—' : ' '}or
        pre-1980 asbestos (<CitationLink id="REC-047" variant="badge" />) legally locks out DIY work
        and forces certified abatement.
      </NarrativeCallout>
    </ChapterShell>
  );
}

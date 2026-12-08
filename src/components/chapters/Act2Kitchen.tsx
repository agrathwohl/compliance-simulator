import { CitationLink } from '@/components/citations';
import { getPersonaSummary } from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { ParetoGiniChart } from './ParetoGiniChart';

export function Act2Kitchen() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPt = isMarried && motherWorkMode === 'part-time';
  const summary = getPersonaSummary(persona, motherWorkMode);

  const kitchenMode = persona === 'married-mother'
    ? isPt
      ? { cook: 334.58, safety: 60.83, lunch: 35.0, total: 430.41 }
      : { cook: 425.83, safety: 73.0, lunch: 45.0, total: 543.83 }
    : persona === 'married-father'
      ? isPt
        ? { cook: 212.92, safety: 42.58, lunch: 25.0, total: 280.5 }
        : { cook: 152.08, safety: 30.42, lunch: 15.0, total: 197.5 }
      : { cook: 273.75, safety: 60.83, lunch: 0, total: 336.58 };

  return (
    <ChapterShell
      chapterId="act-2-kitchen"
      eyebrow={
        isMarried
          ? '06:45 AM · THE 4-PERSON KITCHEN & PARETO CLIFF'
          : '07:15 AM · THE KITCHEN & THE PARETO CLIFF'
      }
      headline={
        persona === 'married-father' ? (
          <>
            $13,200 in whole groceries, cold-chain school lunches,{' '}
            <span className="italic text-amber-300/95">
              and 195 hours of youth sports transit.
            </span>
          </>
        ) : persona === 'married-mother' ? (
          <>
            {isPt ? '335' : '426'} hours at the stove, ice-packed lunches,{' '}
            <span className="italic text-emerald-300/95">
              and the unpaid engine behind USDA dietary rules.
            </span>
          </>
        ) : persona === 'single-female' ? (
          <>
            Cold tap flushed. 18 mg iron &amp; 1,200 mg calcium.{' '}
            <span className="italic text-violet-300/95">
              Scratch cooking for one still detonates your clock.
            </span>
          </>
        ) : (
          <>
            Cold tap flushed. Fridge at 40°F.{' '}
            <span className="italic text-amber-300/95">
              Welcome to the single largest time sink in federal life.
            </span>
          </>
        )
      }
      lead={
        persona === 'married-father'
          ? isPt
            ? 'When your wife works 20h/wk part-time, +83 hrs/yr of weeknight cooking, food safety, and school lunches shift straight onto your apron—atop 117h of youth sports transport.'
            : 'A stay-at-home spouse absorbs 73%–85% of family kitchen labor, yet 4-person USDA whole-food groceries still triple to $13,200–$13,434/yr as youth sports, sleep & homework rewrite your Pareto top 10.'
          : persona === 'married-mother'
            ? isPt
              ? 'Part-time employment compresses your 4-person scratch kitchen load by -113h/yr, forcing ruthless batch-cooking and handing +83h/yr back to your husband.'
              : 'Across the entire 190-directive family corpus, USDA scratch meals, packed lunches, pediatric sleep, and homework make the kitchen and dining table your #1 time sink.'
            : persona === 'single-female'
              ? 'Even though U.S. women already scratch-cook ~1.9× more than men in BLS ATUS, cooking solo for one strips away economies of scale while midlife micronutrient protocols shift at age 50.'
              : 'Cooking scratch whole-food meals for a household of one absorbs nearly 30% of your waking compliance budget—and exposes a brutal 80/20 asymmetry.'
      }
      accent={persona === 'married-mother' ? 'emerald' : persona === 'single-female' ? 'violet' : 'amber'}
      toolSlot={1}
    >
      {isMarried ? (
        <>
          <p>
            By 06:45 AM the 4-person kitchen is already running at full throttle. Under the{' '}
            <CitationLink id="REC-004">Dietary Guidelines for Americans (REC-004)</CitationLink>,
            feeding two adults plus a 7-year-old and a 13-year-old whole-food meals under the{' '}
            <span className="font-hud">2,300 mg/day</span> sodium cap triples grocery outlays from
            $4,200 solo to{' '}
            <strong className="font-hud text-amber-300">$13,200/yr</strong> (aligned within $35 of{' '}
            <CitationLink id="bench-family-usda-food-2025">
              USDA&apos;s $13,434 Low-Cost / $16,448 Moderate-Cost 4-person plan
            </CitationLink>
            ) and consumes{' '}
            <strong className="font-hud text-amber-200">577.91 combined adult hrs/yr</strong> in SAHM
            mode—split{' '}
            <span className="font-hud text-emerald-300">
              {isPt ? '334.58h' : '425.83h'} Mother
            </span>{' '}
            /{' '}
            <span className="font-hud text-sky-300">
              {isPt ? '212.92h' : '152.08h'} Father
            </span>
            . Add USDA FSIS appliance thermometers &amp; 165°F checks (
            <CitationLink id="REC-031">REC-031</CitationLink>:{' '}
            <span className="font-hud">103.42h</span> couple), cold-chain ice-packed school lunches
            with choking/allergen prep (<CitationLink id="REC-146">REC-146</CitationLink>:{' '}
            <span className="font-hud">60.00h</span> couple), and NSLP cafeteria menu audits (
            <CitationLink id="REC-174" variant="badge" />), and the couple&apos;s kitchen clock hits{' '}
            <strong className="font-hud text-slate-100">
              {isPt ? '710.91h' : '741.33h'}/yr
            </strong>{' '}
            —within 1% of empirical{' '}
            <CitationLink id="bench-family-atus-parents">BLS ATUS Table A-7</CitationLink> (749h/yr
            actual, where SAHMs perform 85.4% of family cooking).
          </p>

          <p>
            Yet the kitchen is only the opening salvo of the{' '}
            <strong className="text-[#f4f1ea]">Family Tier 3 Multiplier</strong>. Right behind
            cooking sit three massive daily/weekly parenting pillars that simply do not exist in a
            solo household: facilitating ODPHP&apos;s{' '}
            <CitationLink id="REC-144">60-minute daily youth physical activity (REC-144)</CitationLink>{' '}
            across two children (
            <span className="font-hud text-sky-300">117.00h Father</span> +{' '}
            <span className="font-hud text-emerald-300">78.00h Mother</span> ={' '}
            <span className="font-hud text-amber-200">195.00h/yr</span>, $600 — only{' '}
            <span className="font-hud text-rose-300">24.6%</span> of high-schoolers comply per{' '}
            <CitationLink id="bench-family-cdc-nis-teen-yrbss">CDC YRBSS</CitationLink>), enforcing
            CDC pediatric &amp; adolescent sleep curfews (
            <CitationLink id="REC-145">REC-145</CitationLink>:{' '}
            <span className="font-hud">152.08h</span> combined —{' '}
            <span className="font-hud text-rose-300">76.8%</span> of teens are sleep-deprived), and
            daily ED homework &amp; reading coaching (
            <CitationLink id="REC-171">REC-171</CitationLink>:{' '}
            <span className="font-hud">150.00h</span> combined)!{' '}
            {persona === 'married-mother' && (
              <>
                On top of 4-person meals, you also maintain your own midlife micronutrient protocol
                (18 mg iron pre-50 → 1,200 mg calcium post-50,{' '}
                <CitationLink id="REC-135" variant="badge" />: <span className="font-hud">6.08h</span>,{' '}
                <span className="font-hud">$75</span>).
              </>
            )}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <TelemetryStatChip
              label={persona === 'married-mother' ? 'Your Kitchen Load' : 'Your Kitchen Share'}
              value={`${kitchenMode.total.toFixed(1)}h`}
              sub={
                isPt
                  ? persona === 'married-father'
                    ? '+83h shift in PT mode'
                    : '-113h shift in PT mode'
                  : 'REC-004 + 031 + 146'
              }
              tone={persona === 'married-mother' ? 'emerald' : 'cyan'}
            />
            <TelemetryStatChip
              label="USDA 4P Food"
              value="$13,200"
              sub="$13.4k Low / $16.4k Mod"
              tone="amber"
            />
            <TelemetryStatChip
              label="3 Youth Pillars"
              value="497.1h"
              sub="Sports 195 + Sleep 152 + HW 150"
              tone="crimson"
            />
          </div>

          <p>
            Look at the division-of-labor tension inside your kitchen: in{' '}
            <strong className="text-emerald-300">Stay-at-Home</strong> mode, your household unlocks
            true batch-cooking scale, saving the father{' '}
            <span className="font-hud text-emerald-300">-152.08 hrs/yr</span> on{' '}
            <CitationLink id="REC-004" variant="badge" /> +{' '}
            <CitationLink id="REC-031" variant="badge" /> compared to cooking solo. Flip to{' '}
            <strong className="text-sky-300">Part-Time Wife</strong> mode, and{' '}
            <span className="font-hud text-amber-200">83.00 hrs/yr</span> of weeknight cooking,
            sanitizing, and packed lunches snap right back onto dad—while USDA FSIS&apos;s 3–4 day
            leftover discard clock (<CitationLink id="REC-031" variant="badge" />) still collides
            with EPA waste reduction (<CitationLink id="REC-049" variant="badge" />).
          </p>
        </>
      ) : (
        <>
          <p>
            You walk into the kitchen at 07:15 AM and equip your digital meat thermometer. Before
            you even brew coffee, EPA&apos;s drinking-water protocol instructs you to flush stagnant
            overnight pipes with cold tap water for{' '}
            <span className="font-hud text-sky-300">30–120 seconds</span> and never cook with warm
            tap water (<CitationLink id="REC-042">REC-042</CitationLink>). You glance at the
            standalone appliance thermometer inside your refrigerator—it reads{' '}
            <span className="font-hud text-emerald-300">39°F</span> (safe under USDA FSIS&apos;s{' '}
            <span className="font-hud">≤40°F</span> fridge / <span className="font-hud">0°F</span>{' '}
            freezer rule, <CitationLink id="REC-031">REC-031</CitationLink>). Next to the stove sit
            color-coded cutting boards, a calibrated probe for{' '}
            <span className="font-hud">165°F</span> poultry/leftovers, and a Sharpie for dating
            Tupperware.
          </p>

          <p>
            Here is where the clock detonates. Under the{' '}
            <CitationLink id="REC-004">Dietary Guidelines for Americans (REC-004)</CitationLink>,
            hitting daily whole-food, fiber, vegetable, and{' '}
            <span className="font-hud text-amber-200">&lt;2,300 mg/day</span> sodium ceilings
            requires cooking from scratch. According to{' '}
            <CitationLink id="bench-cdc-sodium">CDC NHANES surveillance</CitationLink>, ~89%–90% of
            U.S. adults (and{' '}
            <strong className="font-hud text-rose-300">98% of adult men</strong>) blow past that
            sodium cap, while <CitationLink id="bench-cdc-fruits-veg">CDC MMWR</CitationLink> finds
            just <span className="font-hud text-amber-200">10.0%</span> of adults meet daily
            vegetable targets. Pair scratch nutrition (<CitationLink id="REC-004" variant="badge" />:{' '}
            <span className="font-hud">273.75h</span>,{' '}
            <span className="font-hud">
              {persona === 'single-female' ? '$3,600' : '$4,200'}
            </span>
            ) with thermal food safety (<CitationLink id="REC-031" variant="badge" />:{' '}
            <span className="font-hud">60.83h</span>, <span className="font-hud">$25</span>) and
            seafood-mercury / Drug Facts checks (<CitationLink id="REC-040" variant="badge" />:{' '}
            <span className="font-hud">2.00h</span>)
            {persona === 'single-female' && (
              <>
                {' '}
                plus your midlife iron/calcium/vitamin D protocol (
                <CitationLink id="REC-135" variant="badge" />:{' '}
                <span className="font-hud">6.08h</span>, <span className="font-hud">$75</span>)
              </>
            )}
            , and kitchen directives alone claim{' '}
            <strong className="font-hud text-amber-300">
              {persona === 'single-female' ? '342.66 hrs/yr (29.15%)' : '336.58 hrs/yr (28.83%)'}
            </strong>{' '}
            of your entire waking compliance load
            {persona === 'single-female' ? (
              <>
                —near the <span className="font-hud">314h</span> actual female{' '}
                <CitationLink id="bench-family-atus-parents">BLS ATUS</CitationLink> cooking baseline,
                yet carrying 100% of solo prep &amp; cleanup with zero partner.
              </>
            ) : (
              <>
                —nearly double the <span className="font-hud">175–186 hrs/yr</span> average U.S. men
                spend in the kitchen (<CitationLink id="bench-bls-atus-2024">BLS ATUS</CitationLink>
                ).
              </>
            )}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <TelemetryStatChip
              label="Nutrition Stack"
              value={persona === 'single-female' ? '342.66h' : '336.58h'}
              sub={persona === 'single-female' ? 'REC-004/031/040/135' : 'REC-004 + 031 + 040'}
              tone="amber"
            />
            <TelemetryStatChip
              label={persona === 'single-female' ? 'USDA 1P Food' : 'Male Sodium Pass'}
              value={persona === 'single-female' ? '$3,600' : '~2%'}
              sub={persona === 'single-female' ? '+20% solo scale penalty' : '98% exceed 2,300mg'}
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
            Worse, cooking for one strips away every family economy of scale (USDA officially applies
            a <span className="font-hud text-amber-200">+20%</span> 1-person cost penalty). The only
            time-feasible strategy for a solo W-2 worker is Sunday batch-cooking—yet{' '}
            <CitationLink id="REC-031">USDA FSIS</CitationLink> instructs you to discard cooked
            leftovers at <span className="font-hud">Day 3–4</span>, colliding head-on with{' '}
            <CitationLink id="REC-049">EPA&apos;s waste-reduction mandate</CitationLink> (
            <span className="font-hud">13.00h/yr</span>).
          </p>
        </>
      )}

      <ParetoGiniChart />

      <NarrativeCallout title="Why This Chart Changes Everything" tone="emerald">
        {isMarried ? (
          <>
            Adding 60 family directives actually <em>intensifies</em> cost concentration (cost Gini
            jumps from <span className="font-hud">0.8508</span> solo to{' '}
            <span className="font-hud text-emerald-300">
              {persona === 'married-mother' ? '0.9081' : '0.8935'}
            </span>
            !). Just <strong className="text-emerald-200">5 high-tier directives</strong> (
            <CitationLink id="REC-004" variant="badge" />,{' '}
            <CitationLink id="REC-099" variant="badge" />,{' '}
            <CitationLink id="REC-096" variant="badge" />,{' '}
            <CitationLink id="REC-182" variant="badge" />,{' '}
            <CitationLink id="REC-078" variant="badge" />) drive{' '}
            <span className="font-hud text-amber-200">$25,700 (69.5%)</span> of all 4-person spend,
            while the 140+ episodic tail rules cost tiny slices of time yet fire{' '}
            <span className="font-hud text-rose-300">783+ calendar triggers/year</span> across both
            parents!
          </>
        ) : (
          <>
            Both waking hours and annual dollars sit on an extreme power-law cliff across all{' '}
            {summary.overall_all_records.record_count} directives. Only a dozen daily/weekly pillars
            drive <span className="font-hud">~80%</span> of all waking hours—while the remaining
            100+ small rules cost pennies in time yet quietly manufacture the burnout, paperwork,
            and felony traps waiting in the rest of the house.
          </>
        )}
      </NarrativeCallout>
    </ChapterShell>
  );
}

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { getPersonaSummary } from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { cn } from '@/lib/cn';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { AgeTrajectorySlider } from './AgeTrajectorySlider';

const SOLO_PENALTY_CHANNELS = [
  {
    num: 1,
    title: 'Zero-Bystander Physical Mortality & Acute Trauma',
    tag: 'Lethality Multiplier',
    summary:
      'No sleeping partner to wake you during nocturnal fire (60% of deaths lack working alarms), odorless CO, gas leaks, or tornadoes; no ladder/roof spotter (middle-aged homeowners lead DIY ladder TBI) or snow-shoveling MI rescue; you must self-apply a workshop CAT tourniquet; outdated smartphone Wi-Fi/VoIP E911 addresses misdirect EMS indoors; plus elevated midlife isolation (+29% CVD, +32% stroke, +50% dementia).',
    recIds: ['REC-064', 'REC-065', 'REC-060', 'REC-070', 'REC-105', 'REC-077', 'REC-122', 'REC-026'],
  },
  {
    num: 2,
    title: 'Clinical Escort & 1-Person Nutritional Scale Friction',
    tag: 'No Domestic Backup',
    summary:
      'Surgical centers legally refuse rideshare discharge after colonoscopy sedation—forcing you to ask a friend to burn a weekday PTO day. 4–6 hr post-dilation eye blur and 1–2 day Shingrix/COVID side effects hit with zero partner coverage, while scratch whole-food cooking collides with the 3–4 day leftover discard clock.',
    recIds: ['REC-006', 'REC-024', 'REC-018', 'REC-016', 'REC-004', 'REC-031'],
  },
  {
    num: 3,
    title: '100% Unoccupied-Home Vacancy Vulnerability',
    tag: 'Empty 8–10h/Day',
    summary:
      'Every workday and trip leaves the entire property empty, activating five vacancy defenses: ≥55°F winter travel heat against pipe bursts, delayed social posts, lighting timers & police vacation-watch checks, bolted UL gun safes against daytime break-ins, and daily USPS Informed Delivery + Hold Mail.',
    recIds: ['REC-061', 'REC-085', 'REC-119', 'REC-120', 'REC-123'],
  },
  {
    num: 4,
    title: 'No-Default-Spouse Incapacity & Digital Vault Lockout Cliff',
    tag: 'Estate Brick Risk',
    summary:
      'Without a legal spouse, sudden stroke or trauma triggers immediate court-guardianship risk unless a Living Will & Healthcare Proxy are pre-uploaded to your EHR, and nobody can legally pay your mortgage without a Durable Financial POA. Worse, CISA zero-knowledge password vaults, FIDO2 keys, and encrypted drives cryptographically brick your estate unless break-glass recovery sheets are pre-escrowed in an EFFAK safe.',
    recIds: ['REC-038', 'REC-097', 'REC-075', 'REC-079', 'REC-080', 'REC-083'],
  },
  {
    num: 5,
    title: 'Halved Federal Statutory Caps & Single-Earner Solvency',
    tag: '50% Caps · 100% Risk',
    summary:
      'Single filers get half the IRC Section 121 home-sale exclusion ($250k vs $500k) and half the FDIC/NCUA deposit insurance limit ($250k vs $500k per charter). Zero second income means 100% layoff and repair exposure—making standalone Long-Term Disability (LTD) existential foreclosure defense while unpaid 12-week FMLA drains cash at full burn.',
    recIds: ['REC-089', 'REC-101', 'REC-092', 'REC-099', 'REC-103'],
  },
  {
    num: 6,
    title: 'Unshareable Daytime PTO Collisions & Zero Delegation',
    tag: '4–6+ PTO Days/Yr',
    summary:
      'You cannot split 4-hour HVAC, chimney, or septic arrival windows, municipal rough-in inspections, DMV REAL ID queues, dealership recall drop-offs, certified well-water lab runs, or Federal Jury Duty with a partner—draining 57%–86% of a 7-day BLS sick bank before real illness.',
    recIds: ['REC-055', 'REC-066', 'REC-051', 'REC-086', 'REC-109', 'REC-118', 'REC-124'],
  },
];

const SINGLE_FEMALE_CHANNEL_7 = {
  num: 7,
  title: 'Single Female Double Penalty: Earlier Clinical Peak on 79.5% Wages',
  tag: '+2.03h PTO · -34.7% Cash',
  summary:
    'Adds 5 women’s preventive rules (biennial mammography from age 40, cervical q3y/q5y, annual Well-Woman, age-50 DXA bone scan, and iron/calcium shifts) totaling +2.03 extra weekday clinical PTO hours and hitting 5/5 peak regulatory density at age 50 (5 years earlier than men)—all funded on $60,632 median pay with zero spouse for sedation discharge or diagnostic follow-up deductibles.',
  recIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-135', 'REC-006'],
};

const MARRIAGE_SHIELD_CHANNELS = [
  {
    id: 'shield-escort',
    kind: 'shield' as const,
    num: 1,
    title: 'SOLVED: Reciprocal Colonoscopy & Post-Sedation Escort Wall',
    tag: 'Marriage Shield',
    summary:
      'Having a legal spouse completely eliminates the solo rideshare-refusal barrier at age 45: REC-136 builds reciprocal post-anesthesia driving and recovery coverage directly into the household calendar for both spouses’ colonoscopies, dilated eye exams, and surgeries.',
    recIds: ['REC-006', 'REC-136', 'REC-024'],
  },
  {
    id: 'shield-bystander',
    kind: 'shield' as const,
    num: 2,
    title: 'SOLVED: Zero-Bystander Mortality & Daytime Vacancy Exposure',
    tag: 'Marriage Shield',
    summary:
      'A second adult in the house provides immediate nocturnal fire/CO wake-up, ladder/roof spotting, and emergency 911 response—while SAHM occupancy slashes unoccupied daytime vacancy risk and saves the father -172.54 hrs/yr across 15 original directives.',
    recIds: ['REC-064', 'REC-065', 'REC-070', 'REC-077', 'REC-061'],
  },
  {
    id: 'shield-contractor-pto',
    kind: 'shield' as const,
    num: 3,
    title: 'SOLVED (In SAHM Mode): 100% Daytime Contractor PTO Shield',
    tag: '0.00h Dad Contractor PTO',
    summary:
      'A Stay-at-Home wife absorbs 100% of all 5 weekday contractor arrival windows (HVAC, chimney, septic, asbestos, §608 refrigerant), cutting the breadwinner father’s contractor PTO exposure to 0.00h (vs. 6.90h solo). Toggling to Part-Time cracks the shield, rebounding 2 contractor windows (+2.00h) and 2 pediatric visits (+1.75h) back onto dad.',
    recIds: ['REC-055', 'REC-066', 'REC-051', 'REC-047', 'REC-053'],
  },
  {
    id: 'mult-womens',
    kind: 'multiplier' as const,
    num: 4,
    title: 'ADDED: Wife’s USPSTF 40+ Preventive Health & Dense-Breast Deductible Trap',
    tag: 'Family Multiplier',
    summary:
      'USPSTF’s 2024 Grade B update starts biennial mammography at age 40 (62.1% uptake), stacked with cervical screening (75.4%), annual Well-Woman/perimenopause care, and age-50 DXA bone scans. Beware the ACA trap: routine screening is $0, yet FDA-mandated dense-breast follow-up imaging hits KFF’s $3,118–$6,912 family deductible.',
    recIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-135', 'REC-187'],
  },
  {
    id: 'mult-pediatric',
    kind: 'multiplier' as const,
    num: 5,
    title: 'ADDED: 2 Kids’ Pediatric, Dental, Vaccine, Mental-Health & K-12 Schedules',
    tag: '86.75h/yr HH Daytime',
    summary:
      'Household weekday appointment volume nearly triples (32.36h solo → 86.75h / 10.84 workdays combined): annual Bright Futures physicals, ACIP vaccines (flu 50.2%, HPV 62.9%), teen depression/anxiety/BMI screenings, 4× annual pediatric dental + sealants, vision/hearing checks, FERPA/IDEA meetings, and biannual parent-teacher conferences.',
    recIds: ['REC-137', 'REC-138', 'REC-139', 'REC-140', 'REC-141', 'REC-142', 'REC-143', 'REC-172', 'REC-173'],
  },
  {
    id: 'mult-burnout',
    kind: 'multiplier' as const,
    num: 6,
    title: 'ADDED: OSG 48% “Parents Under Pressure” Burnout & Unpaid FMLA Trap',
    tag: '2.05× Severe Stress',
    summary:
      'The U.S. Surgeon General warns 48% of parents feel completely overwhelmed most days (41% too stressed to function — 2.05× non-parents) as parenthood erases -420 to -752h of leisure. Meanwhile DOL’s 12-week unpaid FMLA family-care leave is economically unusable for a single-breadwinner family burning $4,700+/mo in fixed essentials.',
    recIds: ['REC-150', 'REC-136', 'REC-103', 'REC-092'],
  },
];

export function Act5Clinic() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPt = isMarried && motherWorkMode === 'part-time';
  const summary = getPersonaSummary(persona, motherWorkMode);
  const pto = summary.pto_daytime_exposure.all_records;

  const [openChannel, setOpenChannel] = useState<string | number>(
    isMarried ? 'shield-contractor-pto' : 4,
  );

  useEffect(() => {
    setOpenChannel(isMarried ? 'shield-contractor-pto' : persona === 'single-female' ? 7 : 4);
  }, [persona, isMarried]);

  const soloChannels =
    persona === 'single-female'
      ? [...SOLO_PENALTY_CHANNELS, SINGLE_FEMALE_CHANNEL_7]
      : SOLO_PENALTY_CHANNELS;

  return (
    <ChapterShell
      chapterId="act-5-clinic"
      eyebrow={
        isMarried
          ? 'THE CLINIC & SCHOOL CORRIDOR · MARRIAGE SHIELD VS. FAMILY MULTIPLIER'
          : persona === 'single-female'
            ? 'THE CLINIC CORRIDOR · AGE-40 MAMMOGRAPHY, AGE-50 PEAK & SOLO PENALTY'
            : 'THE WEEKDAY COLLISION & THE SOLO PENALTY'
      }
      headline={
        persona === 'married-father' ? (
          <>
            Marriage solves the colonoscopy escort.{' '}
            <span className="italic text-rose-300/95">
              Two kids and a spouse triple household daytime appointments.
            </span>
          </>
        ) : persona === 'married-mother' ? (
          <>
            {pto.grand_total_true_daytime_hrs.toFixed(1)} daytime hours: 2 kids&apos; clinics,{' '}
            <span className="italic text-rose-300/95">
              mammography at 40, and your own peak at age 50.
            </span>
          </>
        ) : persona === 'single-female' ? (
          <>
            Mammography at 40. DXA at 50.{' '}
            <span className="italic text-rose-300/95">
              And still zero default spouse to drive you home.
            </span>
          </>
        ) : (
          <>
            Who drives you home from the colonoscopy?{' '}
            <span className="italic text-rose-300/95">
              Federal guidance assumes you have a spouse.
            </span>
          </>
        )
      }
      lead={
        isMarried
          ? 'Marriage alone is a compliance dividend—solving sedation escorts, bystander rescue, and contractor PTO. Yet adding 2 school-aged kids triples household daytime volume to 86.75 hrs/yr and triggers the Surgeon General’s 48% burnout crisis.'
          : persona === 'single-female'
            ? 'Women hit maximum federal screening density at age 50—five years earlier than men—adding +2.03 extra weekday clinical PTO hours onto a solo worker with zero domestic backup.'
            : "Every weekday clinic appointment, 4-hour contractor window, and sudden incapacity risk falls onto one worker's leave bank—and one empty house."
      }
      accent="crimson"
      toolSlot={persona === 'married-mother' ? 3 : 5}
    >
      {isMarried ? (
        <>
          <p>
            Walk down the clinic corridor as a married parent, and you witness the exact fork in
            American domestic policy:{' '}
            <strong className="text-emerald-300">The Marriage Shield</strong> vs.{' '}
            <strong className="text-rose-300">The Family Multiplier</strong>. When either spouse
            turns 45 and schedules a baseline colonoscopy (
            <CitationLink id="REC-006">REC-006</CitationLink>: 12 unamortized hours), your partner
            serves as your built-in post-anesthesia driver (
            <CitationLink id="REC-136">REC-136</CitationLink>)—instantly erasing the rideshare
            refusal wall that strands single homeowners. And in SAHM mode, the mother absorbs{' '}
            <strong className="font-hud text-emerald-300">100% of all 5 weekday contractor wait windows</strong>{' '}
            (<CitationLink id="REC-055" variant="badge" />{' '}
            <CitationLink id="REC-066" variant="badge" />{' '}
            <CitationLink id="REC-051" variant="badge" />), dropping the father&apos;s true
            contractor PTO to <span className="font-hud text-emerald-300">0.00 hrs</span>!
          </p>

          <p>
            Yet total household weekday business-hours friction nearly triples—from{' '}
            <span className="font-hud">32.36h</span> solo to{' '}
            <strong className="font-hud text-rose-300">86.75 hrs/yr (10.84 workdays)</strong>{' '}
            across both parents:{' '}
            <span className="font-hud text-emerald-300">
              {isPt ? '44.10h (5.51d)' : '48.10h (6.01d)'} Mother
            </span>{' '}
            +{' '}
            <span className="font-hud text-sky-300">
              {isPt ? '42.40h (5.30d)' : '38.65h (4.83d)'} Father
            </span>
            . Why? Because two children activate annual Bright Futures visits (
            <CitationLink id="REC-137" variant="badge" />), CDC ACIP vaccines (
            <CitationLink id="REC-138" variant="badge" />), adolescent depression/anxiety/BMI
            screenings (<CitationLink id="REC-139" variant="badge" />{' '}
            <CitationLink id="REC-140" variant="badge" />{' '}
            <CitationLink id="REC-141" variant="badge" />), 4× annual pediatric dental exams (
            <CitationLink id="REC-142" variant="badge" />), vision/hearing checks (
            <CitationLink id="REC-143" variant="badge" />), and K-12 conferences &amp; IDEA/504
            meetings (<CitationLink id="REC-172" variant="badge" />{' '}
            <CitationLink id="REC-173" variant="badge" />)—stacked right on top of the mother&apos;s
            universal age-40 biennial mammography (<CitationLink id="REC-131" variant="badge" />),
            cervical (<CitationLink id="REC-132" variant="badge" />), Well-Woman (
            <CitationLink id="REC-133" variant="badge" />), and age-50 DXA screening (
            <CitationLink id="REC-134" variant="badge" />).
            {isPt && (
              <>
                {' '}
                In <strong className="text-sky-300">Part-Time Wife</strong> mode, the Spousal PTO
                Shield visibly cracks: 2 contractor windows and 2 pediatric visits rebound onto the
                father&apos;s W-2 sick bank (+3.75 raw hrs → 5.30 days).
              </>
            )}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <TelemetryStatChip
              label="Couple Daytime Ops"
              value={isPt ? '86.50h' : '86.75h'}
              sub={`${isPt ? '5.30d F + 5.51d M' : '4.83d F + 6.01d M'}`}
              tone="crimson"
            />
            <TelemetryStatChip
              label="Parent Burnout"
              value="48%"
              sub="41% unable to function (OSG)"
              tone="amber"
            />
            <TelemetryStatChip
              label="Family Deductible"
              value="$3,118+"
              sub="Up to $6,912 HDHP (KFF)"
              tone="cyan"
            />
          </div>
        </>
      ) : (
        <>
          <p>
            Turn 45, and <CitationLink id="REC-006">REC-006</CitationLink> activates colorectal
            cancer screening. On a spreadsheet it reads like a gentle{' '}
            <span className="font-hud text-amber-200">1.20 hrs/yr</span> amortized over a decade. In
            real life, a baseline colonoscopy is a{' '}
            <strong className="font-hud text-rose-300">12.00-hour unamortized ordeal</strong>—24-hour
            clear-liquid prep, a full sick day, intravenous sedation, and an ambulatory surgical
            center that <em>legally refuses rideshare discharge</em>. If you live alone, you must
            ask a friend or coworker to burn a weekday PTO day just to sign you out. Unsurprisingly,{' '}
            <CitationLink id="bench-cdc-crc-screening">CDC 2023 NHIS data</CitationLink> shows
            screening compliance collapses to <span className="font-hud text-rose-300">37.1%</span>{' '}
            among ages 45–49 versus <span className="font-hud text-emerald-300">73.4%</span> for
            ages 50–75.
            {persona === 'single-female' && (
              <>
                {' '}
                For a <strong className="text-violet-300">Single Female Homeowner</strong>, that
                sedation wall stacks atop USPSTF&apos;s April 2024 universal biennial mammography
                starting at age 40 (<CitationLink id="REC-131">REC-131</CitationLink>: only{' '}
                <span className="font-hud text-amber-200">62.1%</span> uptake ages 40–49 per{' '}
                <CitationLink id="bench-family-cdc-womens-screening">CDC NHIS</CitationLink>),
                cervical screening (<CitationLink id="REC-132" variant="badge" />), annual HRSA
                Well-Woman visits (<CitationLink id="REC-133" variant="badge" />), and age-50 DXA
                bone scans (<CitationLink id="REC-134" variant="badge" />).
              </>
            )}
          </p>

          <p>
            That same solo amplification hits your work calendar all year. Your corpus contains{' '}
            <span className="font-hud text-slate-100">
              {pto.tier_1_clinical_or_office_recs + pto.tier_1_contractor_mode_recs}
            </span>{' '}
            mode-classified daytime visits (
            <span className="font-hud">{pto.tier_1_mode_subtotal_hrs.toFixed(2)}</span> raw hrs/yr
            across clinical appointments, DMV <CitationLink id="REC-086" variant="badge" />, Jury
            Duty <CitationLink id="REC-124" variant="badge" />, and 5 contractor visits) plus{' '}
            <span className="font-hud text-slate-100">11</span> restricted-hour weekday errands (
            <span className="font-hud">{pto.grand_total_true_daytime_hrs.toFixed(2)}</span> raw
            hrs/yr ={' '}
            <strong className="font-hud text-amber-200">
              {pto.grand_total_true_daytime_8h_pto_days.toFixed(2)} raw days
            </strong>
            ). Because a solo homeowner must personally sit home for 8 AM–12 PM HVAC, chimney, and
            septic windows, those raw minutes expand into{' '}
            <strong className="font-hud text-rose-300">
              {persona === 'single-female' ? '5–7+' : '4–6+'} real calendar PTO days/year
            </strong>
            —devouring most of the flat <span className="font-hud">7-day</span> private-sector
            paid sick bank documented by the{' '}
            <CitationLink id="bench-bls-ncs-leave-2025">BLS National Compensation Survey</CitationLink>{' '}
            <em>before you catch a single cold</em>.
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <TelemetryStatChip
              label="Real PTO Burn"
              value={persona === 'single-female' ? '5–7+ days' : '4–6+ days'}
              sub={`${pto.grand_total_true_daytime_hrs.toFixed(2)}h raw (${pto.grand_total_true_daytime_8h_pto_days.toFixed(2)}d)`}
              tone="crimson"
            />
            <TelemetryStatChip
              label="ACA $0 vs. OOP"
              value={persona === 'single-female' ? '19 vs. 3' : '15 vs. 4'}
              sub={
                persona === 'single-female'
                  ? 'Dense-breast diag. pays!'
                  : 'Dental/Eye/PSA/HepB pay'
              }
              tone="amber"
            />
            <TelemetryStatChip
              label="Avg Deductible"
              value="$1,787"
              sub="If any screen flags abnormal"
              tone="cyan"
            />
          </div>

          <p>
            Even &ldquo;free preventive care&rdquo; carries hidden trapdoors. While ACA zero-copay
            covers routine initial screenings, dental (<CitationLink id="REC-023" variant="badge" />{' '}
            $150), dilated eye exams (<CitationLink id="REC-024" variant="badge" /> $80),{' '}
            {persona === 'single-female' ? (
              <>and FDA-mandated dense-breast follow-up ultrasounds/MRIs</>
            ) : (
              <>
                Grade C PSA (<CitationLink id="REC-014" variant="badge" /> $25), and Hep B (
                <CitationLink id="REC-035" variant="badge" /> $5)
              </>
            )}{' '}
            can drop straight onto the{' '}
            <CitationLink id="bench-kff-ehbs-2024">$1,787 average single deductible</CitationLink>.
          </p>
        </>
      )}

      <AgeTrajectorySlider />

      {/* Centerpiece Accordion: Marriage Shield vs. Family Multiplier (Married) OR 6-Channel Solo Penalty (Single) */}
      {isMarried ? (
        <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3">
            <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-sky-400 uppercase">
              <Users className="h-3.5 w-3.5" />
              <span>The Marriage Shield vs. The Family Multiplier (6 Structural Channels)</span>
            </div>
            <CitationLink id="report-family-synthesis" variant="badge">
              Family Synthesis §4
            </CitationLink>
          </div>

          {/* Exact Father Net Balance Sheet Formula */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 font-hud text-[10.5px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              Net Father Shift: <span className="text-slate-100">1,167.54h</span>{' '}
              <span className="text-emerald-300">− 172.54h (Shield)</span>{' '}
              <span className="text-amber-300">+ 15.08h (Scaled)</span>{' '}
              <span className="text-rose-300">+ 421.43h (55 New)</span> ={' '}
              <strong className="text-sky-300">1,431.51h SAHM</strong>{' '}
              {isPt && <strong className="text-amber-300">→ 1,524.51h PT</strong>}
            </span>
          </div>

          <div className="space-y-2">
            {MARRIAGE_SHIELD_CHANNELS.map((ch) => {
              const isOpen = openChannel === ch.id;
              const isShield = ch.kind === 'shield';
              return (
                <div
                  key={ch.id}
                  className={cn(
                    'rounded-xl border transition-colors',
                    isOpen
                      ? isShield
                        ? 'border-emerald-500/45 bg-slate-950/90'
                        : 'border-rose-500/45 bg-slate-950/90'
                      : 'border-slate-800/85 bg-slate-950/50 hover:border-slate-700',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenChannel(isOpen ? '' : ch.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          'font-hud flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold ring-1',
                          isShield
                            ? 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/35'
                            : 'bg-rose-500/20 text-rose-300 ring-rose-500/35',
                        )}
                      >
                        {isShield ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <ShieldAlert className="h-3 w-3" />
                        )}
                      </span>
                      <span className="truncate text-[13px] font-semibold text-[#f4f1ea]">
                        {ch.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          'font-hud hidden rounded px-1.5 py-0.5 text-[9.5px] sm:inline',
                          isShield
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300',
                        )}
                      >
                        {ch.tag}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-3.5 py-3 space-y-2.5 text-xs">
                      <p className="leading-relaxed text-slate-300">{ch.summary}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {ch.recIds.map((rid) => (
                          <CitationLink key={rid} id={rid} variant="pill" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3">
            <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-rose-400 uppercase">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>
                {persona === 'single-female'
                  ? 'The 6-Channel Solo Homeowner Penalty + Female Double Penalty'
                  : 'The 6-Channel Solo Homeowner Penalty'}
              </span>
            </div>
            <CitationLink id="report-qualitative" variant="badge">
              Solo Audit §7
            </CitationLink>
          </div>

          <div className="space-y-2">
            {soloChannels.map((ch) => {
              const isOpen = openChannel === ch.num;
              return (
                <div
                  key={ch.num}
                  className={cn(
                    'rounded-xl border transition-colors',
                    isOpen
                      ? 'border-rose-500/45 bg-slate-950/90'
                      : 'border-slate-800/85 bg-slate-950/50 hover:border-slate-700',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenChannel(isOpen ? 0 : ch.num)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="font-hud flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-rose-500/20 text-[10.5px] font-bold text-rose-300 ring-1 ring-rose-500/35">
                        {ch.num}
                      </span>
                      <span className="truncate text-[13px] font-semibold text-[#f4f1ea]">
                        {ch.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-hud hidden rounded bg-slate-900 px-1.5 py-0.5 text-[9.5px] text-amber-300 sm:inline">
                        {ch.tag}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-3.5 py-3 space-y-2.5 text-xs">
                      <p className="leading-relaxed text-slate-300">{ch.summary}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {ch.recIds.map((rid) => (
                          <CitationLink key={rid} id={rid} variant="pill" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <NarrativeCallout
        title={isMarried ? 'What Vanishes When the House Is Never Empty' : 'The Lone Solo Tailwind'}
        tone="emerald"
      >
        {isMarried ? (
          <>
            The lone solo tailwind—dialing an aggressive{' '}
            <span className="font-hud text-amber-200">7–10°F</span> unoccupied workday thermostat
            setback (<CitationLink id="REC-058">REC-058</CitationLink>)—disappears in an occupied
            SAHM home. Meanwhile, marriage swaps solo isolation for{' '}
            <CitationLink id="bench-family-osg-parents-2024">
              OSG&apos;s 48% parental overwhelm crisis
            </CitationLink>{' '}
            (<CitationLink id="REC-150" variant="badge" />): protecting a weekly 30-minute spousal
            sync and defending maternal screenings (<CitationLink id="REC-131" variant="badge" />–
            <CitationLink id="REC-134" variant="badge" />) become the highest-leverage clinical
            habits in the house.
          </>
        ) : (
          <>
            Across all solo federal recommendations, exactly one rule favors living alone:{' '}
            <CitationLink id="REC-058">REC-058</CitationLink>—dialing an aggressive{' '}
            <span className="font-hud text-emerald-300">7–10°F</span> programmable thermostat
            setback during predictable 8-hour unoccupied workdays without anyone at home turning the
            dial back up.
          </>
        )}
      </NarrativeCallout>
    </ChapterShell>
  );
}

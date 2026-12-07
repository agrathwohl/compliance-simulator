import { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { cn } from '@/lib/cn';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { AgeTrajectorySlider } from './AgeTrajectorySlider';

const SOLO_PENALTY_CHANNELS = [
  {
    num: 1,
    title: 'Zero-Bystander Physical Mortality & Acute Trauma',
    tag: 'Lethality Multiplier',
    summary:
      'No sleeping partner to wake you during nocturnal fire (60% of deaths lack working alarms), odorless CO, gas leaks, or tornadoes; no ladder/roof spotter (middle-aged men lead DIY ladder TBI) or snow-shoveling MI rescue; you must self-apply a workshop CAT tourniquet; outdated smartphone Wi-Fi/VoIP E911 addresses misdirect EMS indoors; plus elevated midlife male isolation (+29% CVD, +32% stroke, +50% dementia).',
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

export function Act5Clinic() {
  const [openChannel, setOpenChannel] = useState<number>(4);

  return (
    <ChapterShell
      chapterId="act-5-clinic"
      eyebrow="THE WEEKDAY COLLISION & THE SOLO PENALTY"
      headline={
        <>
          Who drives you home from the colonoscopy?{' '}
          <span className="italic text-rose-300/95">Federal guidance assumes you have a spouse.</span>
        </>
      }
      lead="Every weekday clinic appointment, 4-hour contractor window, and sudden incapacity risk falls onto one worker's leave bank—and one empty house."
      accent="crimson"
      toolSlot={5}
    >
      <p>
        Turn 45, and <CitationLink id="REC-006">REC-006</CitationLink> activates colorectal cancer
        screening. On a spreadsheet it reads like a gentle{' '}
        <span className="font-hud text-amber-200">1.20 hrs/yr</span> amortized over a decade. In
        real life, a baseline colonoscopy is a{' '}
        <strong className="font-hud text-rose-300">12.00-hour unamortized ordeal</strong>—24-hour
        clear-liquid prep, a full sick day, intravenous sedation, and an ambulatory surgical center
        that <em>legally refuses rideshare discharge</em>. If you live alone, you have to ask a
        friend or coworker to burn a weekday PTO day just to sign you out. Unsurprisingly,{' '}
        <CitationLink id="bench-cdc-crc-screening">CDC 2023 NHIS data</CitationLink> shows screening
        compliance collapses to <span className="font-hud text-rose-300">37.1%</span> among ages
        45–49 versus <span className="font-hud text-emerald-300">73.4%</span> for ages 50–75.
      </p>

      <p>
        That same solo amplification hits your work calendar all year. The corpus contains{' '}
        <span className="font-hud text-slate-100">27</span> mode-classified daytime visits (
        <span className="font-hud">18.66</span> raw hrs/yr across clinical visits, DMV{' '}
        <CitationLink id="REC-086" variant="badge" />, Jury Duty{' '}
        <CitationLink id="REC-124" variant="badge" />, and 5 contractor visits) plus{' '}
        <span className="font-hud text-slate-100">11</span> restricted-hour weekday errands and
        drop-offs (<span className="font-hud">32.36</span> raw hrs/yr total). Because a solo
        homeowner must personally sit home for 8 AM–12 PM HVAC, chimney, and septic windows, those
        raw task minutes expand into{' '}
        <strong className="font-hud text-rose-300">4–6+ real calendar PTO days/year</strong>—devouring{' '}
        <strong className="font-hud text-amber-300">57%–86%</strong> of the flat{' '}
        <span className="font-hud">7-day</span> private-sector paid sick bank documented by the{' '}
        <CitationLink id="bench-bls-ncs-leave-2025">BLS National Compensation Survey</CitationLink>{' '}
        <em>before you catch a single cold</em> (and 7–10+ days in a colonoscopy or jury-duty year).
        For the 20% of private workers with zero paid leave, missing 4–6+ days costs{' '}
        <span className="font-hud text-rose-300">$1,100–$1,700+/yr</span> in lost wages.
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        <TelemetryStatChip
          label="Real PTO Burn"
          value="4–6+ days"
          sub="57%–86% of 7-day sick bank"
          tone="crimson"
        />
        <TelemetryStatChip
          label="ACA $0 vs. OOP"
          value="15 vs. 4"
          sub="Dental/Eye/PSA/HepB pay"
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
        Even “free preventive care” carries hidden trapdoors. While 15 clinical directives carry ACA
        zero-copay status, four do not—biannual dental (<CitationLink id="REC-023" variant="badge" />{' '}
        $150), dilated eye exams (<CitationLink id="REC-024" variant="badge" /> $80), Grade C PSA (
        <CitationLink id="REC-014" variant="badge" /> $25), and CDC&apos;s universal Hep B
        triple-panel (<CitationLink id="REC-035" variant="badge" /> $5)—and any abnormal polyp or
        diagnostic follow-up drops straight onto the{' '}
        <CitationLink id="bench-kff-ehbs-2024">$1,787 average single deductible</CitationLink>.
      </p>

      <AgeTrajectorySlider />

      {/* 6-Channel Solo Homeowner Penalty Accordion */}
      <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3">
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-rose-400 uppercase">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>The 6-Channel Solo Homeowner Penalty</span>
          </div>
          <CitationLink id="report-qualitative" variant="badge">
            Solo Audit §7
          </CitationLink>
        </div>

        <div className="space-y-2">
          {SOLO_PENALTY_CHANNELS.map((ch) => {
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

      <NarrativeCallout title="The Lone Solo Tailwind" tone="emerald">
        Across all 130 federal recommendations, exactly one rule favors living alone:{' '}
        <CitationLink id="REC-058">REC-058</CitationLink>—dialing an aggressive{' '}
        <span className="font-hud text-emerald-300">7–10°F</span> programmable thermostat setback
        during predictable 8-hour unoccupied workdays without anyone at home turning the dial back
        up.
      </NarrativeCallout>
    </ChapterShell>
  );
}

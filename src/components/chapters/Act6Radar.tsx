import { useMemo, useState } from 'react';
import { ArrowDownRight, Gavel, Scale } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  getCombinedHouseholdSummary,
  getLegallyBindingRecsForPersona,
  getPersonaSummary,
  getTriageTiersForPersona,
} from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { cn } from '@/lib/cn';
import { ChapterShell, NarrativeCallout, TelemetryStatChip } from './ChapterShell';
import { JointProbabilityCalc } from './JointProbabilityCalc';

const SOLO_STEALTH_TRAPS = [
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

const FAMILY_STEALTH_TRAPS = [
  {
    recId: 'REC-165',
    tier: 'Statutory',
    title: 'DOJ ATF Youth Handgun Safety Act (18 U.S.C. § 922(x))',
    penalty: 'Federal criminal & state CAP felony liability if a minor accesses an unlocked firearm',
  },
  {
    recId: 'REC-177',
    tier: 'Statutory',
    title: 'IRS MFJ Joint & Several Liability + Schedule 8812 CTC',
    penalty: 'Both spouses are 100% liable for the return; improper CTC risks 2–10 yr bans',
  },
  {
    recId: 'REC-151',
    tier: 'Reg. Trigger',
    title: 'FTC COPPA (<13) Verifiable Parental Consent (16 CFR 312)',
    penalty: 'Bypassing <13 age gates forfeits statutory COPPA privacy & data-deletion shields',
  },
  {
    recId: 'REC-188',
    tier: 'Reg. Trigger',
    title: 'DOS Two-Parent Minor Passport Rule (22 CFR 51.28)',
    penalty: '5-year minor passports require BOTH parents in person or notarized DS-3053 or rejected',
  },
  {
    recId: 'REC-169',
    tier: 'Reg. Trigger',
    title: 'ED FERPA Annual Student Privacy Opt-Out (34 CFR 99)',
    penalty: 'Missing narrow fall deadlines legally permits schools to release student directory data',
  },
  {
    recId: 'REC-184',
    tier: 'Reg. Trigger',
    title: 'DOL ERISA Spousal-Consent 401(k) Beneficiary Rules',
    penalty: 'A will CANNOT override a 401(k); naming minor kids directly triggers court conservatorship',
  },
  {
    recId: 'REC-166',
    tier: 'Reg. Trigger',
    title: 'DHS USCG Child Life Jacket Mandate (<13 · 33 CFR § 175.15)',
    penalty: '$500+ federal boating citations + acute pediatric drowning exposure underway',
  },
  {
    recId: 'REC-181',
    tier: 'Reg. Trigger',
    title: 'IRS Family HSA Excess Contribution & Form 2441 Lock',
    penalty: '6% annual excise tax on excess HSA contributions; automatic Form 2441 disallowance for SAHM',
  },
];

export function Act6Radar() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const [trapTab, setTrapTab] = useState<'family' | 'property'>('family');

  const summary = getPersonaSummary(persona, motherWorkMode);
  const combined = getCombinedHouseholdSummary(motherWorkMode);
  const tiers = getTriageTiersForPersona(persona, motherWorkMode);
  const legalRecs = useMemo(
    () => getLegallyBindingRecsForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );

  const legalStats = useMemo(() => {
    const statCount = legalRecs.filter(
      (r) => r.classification.binding_status === 'statutory_mandatory',
    ).length;
    const regCount = legalRecs.filter(
      (r) => r.classification.binding_status === 'regulatory_conditional_mandatory',
    ).length;
    const hrs = legalRecs.reduce((acc, r) => acc + r.annual_hrs, 0);
    const usd = legalRecs.reduce((acc, r) => acc + r.est_annual_usd, 0);
    const totalWaking = summary.overall_all_records.waking_annual_hrs;
    const totalRecs = summary.overall_all_records.record_count;
    const nonBinding = totalRecs - legalRecs.length;

    return {
      total: legalRecs.length,
      statCount,
      regCount,
      hrs,
      usd,
      timePct: (hrs / totalWaking) * 100,
      totalRecs,
      nonBinding,
      nonBindingPct: (nonBinding / totalRecs) * 100,
    };
  }, [legalRecs, summary]);

  const t12Recs = tiers[0].recordCountAll + tiers[1].recordCountAll;
  const t12Wk = ((tiers[0].wakingHrsAll + tiers[1].wakingHrsAll) / 52).toFixed(2);
  const combinedT12Recs =
    combined.triage_tiers['tier-1'].unique_record_count_all +
    combined.triage_tiers['tier-2'].unique_record_count_all;
  const combinedT12Wk = (
    (combined.triage_tiers['tier-1'].combined_waking_hrs_all +
      combined.triage_tiers['tier-2'].combined_waking_hrs_all) /
    52
  ).toFixed(2);

  const scrollToSurvival = () => {
    const el = document.getElementById('act-7-survival');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeTraps = isMarried
    ? trapTab === 'family'
      ? FAMILY_STEALTH_TRAPS
      : SOLO_STEALTH_TRAPS
    : SOLO_STEALTH_TRAPS;

  return (
    <ChapterShell
      chapterId="act-6-radar"
      eyebrow={
        isMarried
          ? 'DUSK ON THE PORCH · 28 FAMILY LEGAL TRAPS & 1 IN 108.9B ODDS'
          : 'DUSK ON THE PORCH · LEGAL TRAPS & EMPIRICAL REALITY'
      }
      headline={
        isMarried ? (
          <>
            1.88% of couple time holds 28 federal laws.{' '}
            <span className="italic text-amber-300/95">
              And virtually zero families obey all 190.
            </span>
          </>
        ) : (
          <>
            {legalStats.timePct.toFixed(2)}% of your time holds the felonies.{' '}
            <span className="italic text-amber-300/95">
              And virtually zero Americans obey all {legalStats.totalRecs}.
            </span>
          </>
        )
      }
      lead="Federal legal coercion is radically inverted from real-world danger—and multiplying real U.S. compliance rates proves full adherence is mathematically nonexistent."
      accent="amber"
      toolSlot={6}
    >
      {isMarried ? (
        <p>
          At dusk on the porch, the{' '}
          <strong className="text-[#f4f1ea]">Enforcement vs. Risk Inversion</strong> scales sharply
          with children. Raising a family adds{' '}
          <strong className="font-hud text-rose-300">10 brand-new legally binding federal traps</strong>{' '}
          atop the 18 solo homeowner laws—lifting the married household total to{' '}
          <strong className="font-hud text-rose-300">28 unique legally binding directives</strong>{' '}
          (8 <code>statutory_mandatory</code> + 20 <code>regulatory_conditional_mandatory</code>;{' '}
          <span className="font-hud text-amber-200">{legalStats.total}</span> active on your role:{' '}
          <span className="font-hud">{legalStats.statCount}</span> statutory +{' '}
          <span className="font-hud">{legalStats.regCount}</span> regulatory). Together, all 28
          household laws take just{' '}
          <span className="font-hud text-emerald-300">59.08 combined hrs/yr (1.88%)</span> and{' '}
          <span className="font-hud">$2,336/yr</span>—governing child-access firearm felonies (
          <CitationLink id="REC-165" variant="badge" />), MFJ tax liability (
          <CitationLink id="REC-177" variant="badge" />), COPPA privacy (
          <CitationLink id="REC-151" variant="badge" />), two-parent DS-3053 minor passports (
          <CitationLink id="REC-188" variant="badge" />), FERPA/IDEA rights (
          <CitationLink id="REC-169" variant="badge" />{' '}
          <CitationLink id="REC-173" variant="badge" />), ERISA spousal consent (
          <CitationLink id="REC-184" variant="badge" />), and USCG child life jackets (
          <CitationLink id="REC-166" variant="badge" />).
        </p>
      ) : (
        <p>
          At dusk you step onto the front porch with your 811 locate flags and NIOSH 4:1 ladder
          pitch meter, surveying the property you spent all day defending. Out here, the strangest
          truth of the entire federal corpus comes into sharp focus:{' '}
          <strong className="text-[#f4f1ea]">the Enforcement vs. Risk Inversion</strong>. Out of{' '}
          {legalStats.totalRecs} directives, only{' '}
          <strong className="font-hud text-rose-300">18</strong> carry federal legal teeth—just{' '}
          <span className="font-hud text-amber-200">6</span> <code>statutory_mandatory</code> rules
          (Form 1040 <CitationLink id="REC-088" variant="badge" />, Pub 523 cost-basis{' '}
          <CitationLink id="REC-089" variant="badge" />, FBAR{' '}
          <CitationLink id="REC-091" variant="badge" />, Census/ACS{' '}
          <CitationLink id="REC-114" variant="badge" />, Fair Housing{' '}
          <CitationLink id="REC-063" variant="badge" />, Federal Jury Duty{' '}
          <CitationLink id="REC-124" variant="badge" />) plus{' '}
          <span className="font-hud text-amber-200">12</span>{' '}
          <code>regulatory_conditional_mandatory</code> stealth traps. Together, all 18 legally
          binding laws take just{' '}
          <span className="font-hud text-emerald-300">20.94 waking hrs/yr</span> (
          <span className="font-hud">{legalStats.timePct.toFixed(2)}%</span> of waking time) and{' '}
          <span className="font-hud">$1,647/yr</span>.
        </p>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        <TelemetryStatChip
          label="Legally Binding"
          value={isMarried ? `28 / 190` : `18 / ${legalStats.totalRecs}`}
          sub={
            isMarried
              ? `8 stat + 20 reg (${legalStats.total} on you)`
              : '6 statutory + 12 reg traps'
          }
          tone="crimson"
        />
        <TelemetryStatChip
          label="Time Share of Law"
          value={isMarried ? '1.88%' : `${legalStats.timePct.toFixed(2)}%`}
          sub={
            isMarried
              ? `59.08h couple · $2,336/yr`
              : `${legalStats.hrs.toFixed(2)}h · $${legalStats.usd.toLocaleString()}/yr`
          }
          tone="amber"
        />
        <TelemetryStatChip
          label="Non-Binding Rules"
          value={`${legalStats.nonBinding} / ${legalStats.totalRecs}`}
          sub={`${legalStats.nonBindingPct.toFixed(1)}% · Top survival risks`}
          tone="cyan"
        />
      </div>

      {/* Stealth Legal Traps Matrix */}
      <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3">
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-rose-400 uppercase">
            <Gavel className="h-3.5 w-3.5" />
            <span>
              {isMarried
                ? 'Trigger-Activated Family & Suburban Legal Traps'
                : 'Trigger-Activated Suburban Legal Traps'}
            </span>
          </div>

          {isMarried ? (
            <div className="inline-flex rounded-lg border border-slate-700/70 bg-slate-950/80 p-0.5">
              <button
                type="button"
                onClick={() => setTrapTab('family')}
                className={cn(
                  'font-hud rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer',
                  trapTab === 'family'
                    ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                New Family Traps (8)
              </button>
              <button
                type="button"
                onClick={() => setTrapTab('property')}
                className={cn(
                  'font-hud rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer',
                  trapTab === 'property'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Home &amp; Yard Traps (8)
              </button>
            </div>
          ) : (
            <span className="font-hud inline-flex items-center gap-1 text-[10px] text-slate-400">
              <Scale className="h-3 w-3 text-amber-400" />
              vs. non-binding guidelines holding fire/CO/LTD risks
            </span>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {activeTraps.map((trap) => (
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

      {isMarried ? (
        <p>
          Meanwhile, the non-binding federal guidelines—plus state-enforced NHTSA booster/back-seat
          restraints (<CitationLink id="REC-157" variant="badge" />: 46% national misuse per{' '}
          <CitationLink id="bench-family-nhtsa-child-teen">NHTSA NCRUSS</CitationLink>)—hold almost
          every threat that can actually destroy a family overnight: working smoke/CO alarms (
          <CitationLink id="REC-064" variant="badge" />{' '}
          <CitationLink id="REC-065" variant="badge" />), lung-cancer radon (
          <CitationLink id="REC-041" variant="badge" />), flood insurance (
          <CitationLink id="REC-078" variant="badge" />: ~4% covered per{' '}
          <CitationLink id="bench-fema-nfip">GAO / FEMA</CitationLink>), term life adequacy (
          <CitationLink id="REC-182" variant="badge" />), minor guardianship wills (
          <CitationLink id="REC-183" variant="badge" />—only{' '}
          <span className="font-hud">27%</span> of parents 35–54 have a will per{' '}
          <CitationLink id="bench-caring-wills">Caring.com</CitationLink>), and minor credit freezes
          (<CitationLink id="REC-153" variant="badge" />—
          <span className="font-hud text-rose-300">≤3%</span> adoption per{' '}
          <CitationLink id="bench-family-ftc-minor-freeze">FTC / ITRC</CitationLink>).
        </p>
      ) : (
        <p>
          Meanwhile, the non-binding federal guidelines hold almost every threat that can actually
          kill or bankrupt you overnight: working smoke and CO alarms (
          <CitationLink id="REC-064" variant="badge" />{' '}
          <CitationLink id="REC-065" variant="badge" />), solo ladder trauma (
          <CitationLink id="REC-070" variant="badge" />), lung-cancer radon (
          <CitationLink id="REC-041" variant="badge" />), uninsured flood loss (
          <CitationLink id="REC-078" variant="badge" />—only ~4% of U.S. homes covered per{' '}
          <CitationLink id="bench-fema-nfip">GAO / FEMA</CitationLink>), homeowners replacement-cost
          coverage (<CitationLink id="REC-096" variant="badge" />), standalone LTD (
          <CitationLink id="REC-099" variant="badge" />), and solo incapacity wills/proxies (
          <CitationLink id="REC-038" variant="badge" />{' '}
          <CitationLink id="REC-097" variant="badge" />—only <span className="font-hud">24%</span>{' '}
          of adults have a will per <CitationLink id="bench-caring-wills">Caring.com</CitationLink>{' '}
          and <span className="font-hud">36.7%</span> have any advance directive per{' '}
          <CitationLink id="bench-health-affairs-advance-dir">Health Affairs</CitationLink>).
        </p>
      )}

      <JointProbabilityCalc />

      <NarrativeCallout title="Step Inside the Escape Hatch" tone="emerald">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-200">
            Literal 100% compliance is a mirage. Yet surgical Pareto triage captures{' '}
            {isMarried ? (
              <>
                <strong className="text-emerald-300">
                  {combinedT12Recs} of 190 family directives (75.8%)
                </strong>
                —100% of all 28 laws, child/home survival, clinical care, and survivor shields—in{' '}
                <strong className="font-hud text-emerald-300">{combinedT12Wk} hrs/wk</strong>{' '}
                combined ({t12Wk}h/wk on your role).
              </>
            ) : (
              <>
                <strong className="text-emerald-300">
                  {t12Recs} of {legalStats.totalRecs} directives (74.6%)
                </strong>
                —100% of statutory laws, sudden-death life safety, clinical screenings, and wealth
                shields—in <strong className="font-hud text-emerald-300">{t12Wk} hours/week</strong>
                .
              </>
            )}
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

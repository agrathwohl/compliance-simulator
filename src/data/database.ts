import rawDb from '../../data/federal-recommendations-db.json';
import { ALL_NON_REC_CITATIONS } from '@/data/benchmarks';
import { withBase } from '@/lib/paths';
import type {
  AgeBracketId,
  AgeBracketProfile,
  Cadence,
  CalendarCadenceGroup,
  CalendarGroupId,
  ChapterId,
  ChapterMeta,
  CitationSource,
  FederalDatabase,
  RecommendationRecord,
  ToolSlotId,
  ToolSlotMeta,
  TriageTierGroup,
  TriageTierId,
} from '@/types';

/**
 * Typed access layer over `data/federal-recommendations-db.json` (130 records).
 * All precomputed lists, 4-tier triage groups, age brackets, and master calendar
 * buckets reconcile 100.00% with the JSON database and swarm audit reports.
 */

export const FEDERAL_DATABASE: FederalDatabase = rawDb as FederalDatabase;
export const ALL_RECOMMENDATIONS: RecommendationRecord[] = FEDERAL_DATABASE.recommendations;

export const RECOMMENDATION_MAP: Record<string, RecommendationRecord> = Object.fromEntries(
  ALL_RECOMMENDATIONS.map((rec) => [rec.id, rec]),
);

export function getRecById(id: string): RecommendationRecord | undefined {
  const normalized = id.trim().toUpperCase();
  return RECOMMENDATION_MAP[normalized];
}

function formatCadenceLabel(cadence: Cadence): string {
  return cadence.replace(/_/g, ' ');
}

function buildRecCitation(rec: RecommendationRecord): CitationSource {
  return {
    id: rec.id,
    kind: 'recommendation',
    label: `${rec.id} · ${rec.provenance.issuing_body.split('(')[0].trim()}`,
    title: rec.title,
    agencyOrOrg: `${rec.provenance.dept_or_agency} — ${rec.provenance.issuing_body}`,
    year: FEDERAL_DATABASE.database_metadata.audit_date.slice(0, 4),
    url: rec.provenance.url,
    summary: rec.directive,
    recId: rec.id,
    localDocPath: withBase('/data/federal-recommendations-db.json'),
    excerpt: rec.implications.non_adherence_impact,
    keyMetrics: [
      {
        label: 'Annual Time',
        value: `${rec.time.annual_hrs.toFixed(2)} hrs/yr (${rec.time.occurrences_per_yr}× ${rec.time.min_per_occurrence} min · ${formatCadenceLabel(rec.time.cadence)})`,
      },
      {
        label: 'Est. Annual Cost',
        value:
          rec.implications.est_annual_usd > 0
            ? `$${rec.implications.est_annual_usd.toLocaleString()}/yr (${rec.implications.cost_tier})`
            : `$0/yr (${rec.implications.cost_tier.replace(/_/g, ' ')})`,
      },
      {
        label: 'Binding Status',
        value: rec.classification.binding_status.replace(/_/g, ' '),
      },
      {
        label: 'Applicability & Mode',
        value: `${rec.classification.applicability.replace(/_/g, ' ')} · ${rec.time.mode.replace(/_/g, ' ')}`,
      },
    ],
  };
}

export const ALL_REC_CITATIONS: Record<string, CitationSource> = Object.fromEntries(
  ALL_RECOMMENDATIONS.map((rec) => [rec.id, buildRecCitation(rec)]),
);

export function getRecCitation(idOrRec: string | RecommendationRecord): CitationSource | undefined {
  if (typeof idOrRec === 'string') {
    const normalized = idOrRec.trim().toUpperCase();
    return ALL_REC_CITATIONS[normalized];
  }
  return ALL_REC_CITATIONS[idOrRec.id] ?? buildRecCitation(idOrRec);
}

/**
 * Unified citation resolver for inline story hyperlinks, HUD chips, and 3D hotspots.
 * Accepts any REC-ID (`REC-004` / `rec-004`), benchmark ID (`bench-bls-earnings-2024`),
 * or report ID (`report-main-analysis`).
 */
export function getCitationById(id: string): CitationSource | undefined {
  const trimmed = id.trim();
  const upper = trimmed.toUpperCase();
  if (ALL_REC_CITATIONS[upper]) {
    return ALL_REC_CITATIONS[upper];
  }
  return ALL_NON_REC_CITATIONS[trimmed];
}

// ---------------------------------------------------------------------------
// Precomputed Pareto Lists (Exact Parity with swarm_quant_report.md §2)
// ---------------------------------------------------------------------------

/** Top 20 Waking Time Consumers (out of 129 waking recs; excludes REC-021 sleep 2,555h). Total = 1,004.76h (86.06%). */
export const TOP_20_WAKING_TIME: RecommendationRecord[] = [...ALL_RECOMMENDATIONS]
  .filter((r) => r.time.mode !== 'biological_sleep')
  .sort((a, b) => b.time.annual_hrs - a.time.annual_hrs || a.id.localeCompare(b.id))
  .slice(0, 20);

/** Top 20 Annual Direct Cost Consumers (deterministic ascending REC-ID tie-break at $120). Total = $12,695 (82.90%). */
export const TOP_20_COST: RecommendationRecord[] = [...ALL_RECOMMENDATIONS]
  .sort((a, b) => b.implications.est_annual_usd - a.implications.est_annual_usd || a.id.localeCompare(b.id))
  .slice(0, 20);

/** All 18 Legally Binding Directives (6 statutory_mandatory + 12 regulatory_conditional_mandatory). */
export const LEGALLY_BINDING_RECS: RecommendationRecord[] = ALL_RECOMMENDATIONS.filter(
  (r) =>
    r.classification.binding_status === 'statutory_mandatory' ||
    r.classification.binding_status === 'regulatory_conditional_mandatory',
);

// ---------------------------------------------------------------------------
// Age-Bracket Profiles (Ages 40–64; Exact Parity with swarm_quant_report.md §5)
// ---------------------------------------------------------------------------

const UNIVERSAL_RECS = ALL_RECOMMENDATIONS.filter(
  (r) => r.classification.applicability === 'universal',
);
const CONDITIONAL_RECS = ALL_RECOMMENDATIONS.filter(
  (r) => r.classification.applicability === 'conditional',
);

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function sumWakingHrs(recs: RecommendationRecord[]): number {
  return round2(
    recs.reduce((acc, r) => acc + (r.time.mode === 'biological_sleep' ? 0 : r.time.annual_hrs), 0),
  );
}

function sumTotalHrs(recs: RecommendationRecord[]): number {
  return round2(recs.reduce((acc, r) => acc + r.time.annual_hrs, 0));
}

function sumUsd(recs: RecommendationRecord[]): number {
  return recs.reduce((acc, r) => acc + r.implications.est_annual_usd, 0);
}

const AGE_BRACKET_SPEC: Array<{
  id: AgeBracketId;
  minAge: number;
  maxAge: number;
  activeAgeSubsetIds: string[];
  lifecycleTransition: string;
  unamortizedMilestoneNote: string;
}> = [
  {
    id: '40-44',
    minAge: 40,
    maxAge: 44,
    activeAgeSubsetIds: ['REC-020'],
    lifecycleTransition: 'REC-020 (Hep B catch-up & childhood immunity check) active from age 40.',
    unamortizedMilestoneNote:
      'Year-1 baseline PCP blood draw bundles one-time HCV (REC-009), HIV (REC-010), Hep B triple panel (REC-035), and catch-up vaccines (REC-020).',
  },
  {
    id: '45-49',
    minAge: 45,
    maxAge: 49,
    activeAgeSubsetIds: ['REC-006', 'REC-020'],
    lifecycleTransition: 'REC-006 (Colorectal Cancer Screening) activates as USPSTF Grade B.',
    unamortizedMilestoneNote:
      'Age 45 Spike: Colonoscopy demands 12.00 unamortized hours (prep + procedure + post-sedation adult escort driver — rideshares legally refused).',
  },
  {
    id: '50-54',
    minAge: 50,
    maxAge: 54,
    activeAgeSubsetIds: ['REC-006', 'REC-018', 'REC-019', 'REC-020'],
    lifecycleTransition:
      'REC-018 (Shingrix 2-dose) & REC-019 (PCV20/21) activate; REC-006 upgrades Grade B → Grade A.',
    unamortizedMilestoneNote:
      'Age 50 Spike: 2-dose Shingrix + PCV20/21 add 1.50 unamortized clinical hours + 1–2 day reactogenicity; IRS 401(k)/IRA catch-up limits unlock under REC-098.',
  },
  {
    id: '55-59',
    minAge: 55,
    maxAge: 59,
    activeAgeSubsetIds: ['REC-006', 'REC-014', 'REC-018', 'REC-019', 'REC-020'],
    lifecycleTransition: 'REC-014 (PSA shared decision-making) activates — PEAK REGULATORY LOAD (5/5).',
    unamortizedMilestoneNote:
      'Age 55 Spike: Peak regulatory density (all 5 age_subset directives simultaneously active), second decennial colonoscopy due, and REC-024 dilated eye exams tighten to every 1–3 years.',
  },
  {
    id: '60-64',
    minAge: 60,
    maxAge: 64,
    activeAgeSubsetIds: ['REC-006', 'REC-014', 'REC-018', 'REC-019'],
    lifecycleTransition: 'REC-020 (Hep B universal catch-up) deactivates after age 59.',
    unamortizedMilestoneNote:
      'Final pre-Medicare bracket; REC-012 (Adult Anxiety Screening) exits at age 64 as age-65+ Medicare and geriatric protocols begin outside this corpus.',
  },
];

export const AGE_BRACKET_PROFILES: AgeBracketProfile[] = AGE_BRACKET_SPEC.map((spec) => {
  const ageSubsetRecs = spec.activeAgeSubsetIds
    .map((id) => RECOMMENDATION_MAP[id])
    .filter((r): r is RecommendationRecord => Boolean(r));
  const baselineRecs = [...UNIVERSAL_RECS, ...ageSubsetRecs];
  const fullRecs = [...baselineRecs, ...CONDITIONAL_RECS];
  const baselineWakingHrs = sumWakingHrs(baselineRecs);

  return {
    id: spec.id,
    minAge: spec.minAge,
    maxAge: spec.maxAge,
    activeAgeSubsetIds: spec.activeAgeSubsetIds,
    ageSubsetHrs: sumWakingHrs(ageSubsetRecs),
    ageSubsetUsd: sumUsd(ageSubsetRecs),
    baselineRecCount: baselineRecs.length,
    baselineWakingHrs,
    baselineWakingHrsPerWeek: round2(baselineWakingHrs / 52),
    baselineTotalHrsInclSleep: sumTotalHrs(baselineRecs),
    baselineAnnualUsd: sumUsd(baselineRecs),
    fullRecCount: fullRecs.length,
    fullWakingHrs: sumWakingHrs(fullRecs),
    fullAnnualUsd: sumUsd(fullRecs),
    lifecycleTransition: spec.lifecycleTransition,
    unamortizedMilestoneNote: spec.unamortizedMilestoneNote,
  };
});

export function getAgeBracketForAge(age: number): AgeBracketProfile {
  const clamped = Math.max(40, Math.min(64, Math.round(age)));
  return (
    AGE_BRACKET_PROFILES.find((b) => clamped >= b.minAge && clamped <= b.maxAge) ??
    AGE_BRACKET_PROFILES[2]
  );
}

// ---------------------------------------------------------------------------
// 4-Tier Pragmatic Triage Framework (ALL 130 REC-IDs; Exact Parity w/ swarm_qualitative_report.md §5.2)
// ---------------------------------------------------------------------------

const TIER_SPECS: Array<{
  id: TriageTierId;
  tierNumber: 1 | 2 | 3 | 4;
  name: string;
  shortName: string;
  operationalMandate: string;
  soloExecutionRule: string;
  recIds: string[];
}> = [
  {
    id: 'tier-1',
    tierNumber: 1,
    name: 'Tier 1: Non-Negotiable Mandates & Survival Controls',
    shortName: 'Survival & Law',
    operationalMandate:
      'Never Skip. 100% of statutory & conditional-regulatory laws + sudden-death, solo-incapacity, cyber-takeover & solvency walls.',
    soloExecutionRule:
      'Execute First-Weekend Setup immediately for every solo-incapacity gap (REC-038 healthcare proxy, REC-097 durable financial POA/will, REC-075/079/080 break-glass vault escrow, REC-099 standalone LTD, REC-122 E911 address, REC-094 freezes, REC-090 IRS IP PIN, REC-064/065 interconnected alarms, REC-077 workshop tourniquet). Outsource steep second-story roof/ladder work.',
    recIds: [
      // All 6 statutory mandates
      'REC-063',
      'REC-088',
      'REC-089',
      'REC-091',
      'REC-114',
      'REC-124',
      // All 12 regulatory conditional mandates
      'REC-032',
      'REC-046',
      'REC-047',
      'REC-052',
      'REC-053',
      'REC-078',
      'REC-086',
      'REC-111',
      'REC-113',
      'REC-116',
      'REC-117',
      'REC-120',
      // 36 acute survival, solo-incapacity & catastrophic financial/cyber controls
      'REC-038',
      'REC-041',
      'REC-043',
      'REC-064',
      'REC-065',
      'REC-066',
      'REC-067',
      'REC-068',
      'REC-069',
      'REC-070',
      'REC-071',
      'REC-074',
      'REC-075',
      'REC-076',
      'REC-077',
      'REC-079',
      'REC-080',
      'REC-083',
      'REC-084',
      'REC-090',
      'REC-092',
      'REC-094',
      'REC-096',
      'REC-097',
      'REC-098',
      'REC-099',
      'REC-105',
      'REC-107',
      'REC-108',
      'REC-109',
      'REC-112',
      'REC-115',
      'REC-119',
      'REC-122',
      'REC-129',
      'REC-130',
    ],
  },
  {
    id: 'tier-2',
    tierNumber: 2,
    name: 'Tier 2: High-ROI Clinical & Asset Preservation',
    shortName: 'Clinical & Asset Shield',
    operationalMandate:
      'Bundle & Automate. All 19 preventive screenings/vaccines + major structural, plumbing, cyber & financial-leakage controls.',
    soloExecutionRule:
      'Aggressive Bundling: collapse REC-005–014 & REC-035 into one annual morning PCP+lab block and co-administer vaccines in one Saturday October pharmacy stop to slash PTO burn >60%. For REC-006 at age 45, use zero-escort stool FIT/sDNA-FIT alternatives when a weekday sedation driver is unavailable.',
    recIds: [
      // All 19 clinical preventive screenings & immunizations
      'REC-005',
      'REC-006',
      'REC-007',
      'REC-008',
      'REC-009',
      'REC-010',
      'REC-011',
      'REC-012',
      'REC-013',
      'REC-014',
      'REC-015',
      'REC-016',
      'REC-017',
      'REC-018',
      'REC-019',
      'REC-020',
      'REC-023',
      'REC-024',
      'REC-035',
      // 24 asset, infrastructure, financial & cyber preservation controls
      'REC-033',
      'REC-042',
      'REC-050',
      'REC-051',
      'REC-054',
      'REC-055',
      'REC-056',
      'REC-059',
      'REC-060',
      'REC-061',
      'REC-062',
      'REC-073',
      'REC-081',
      'REC-082',
      'REC-093',
      'REC-095',
      'REC-100',
      'REC-101',
      'REC-102',
      'REC-103',
      'REC-106',
      'REC-118',
      'REC-121',
      'REC-123',
    ],
  },
  {
    id: 'tier-3',
    tierNumber: 3,
    name: 'Tier 3: Core Biological & Lifestyle Pillars',
    shortName: 'Habit-Stack Pillars',
    operationalMandate:
      '80/20 Habit-Stack (Do Not Execute Sequentially). Sleep (2,555h) + 15 daily/weekly movement, diet, social, dental & hygiene pillars.',
    soloExecutionRule:
      'Stack behaviors to reclaim ~6–8 hrs/wk: join a running/cycling club or league to satisfy REC-001/002 + REC-026 together; batch-cook twice weekly with freezer portions to cut REC-004/031 friction and spoilage; install a standing desk + auto-draining dehumidifier for ambient zero-willpower defaults.',
    recIds: [
      'REC-001',
      'REC-002',
      'REC-003',
      'REC-004',
      'REC-021',
      'REC-022',
      'REC-025',
      'REC-026',
      'REC-028',
      'REC-029',
      'REC-031',
      'REC-036',
      'REC-037',
      'REC-044',
      'REC-104',
      'REC-110',
    ],
  },
  {
    id: 'tier-4',
    tierNumber: 4,
    name: 'Tier 4: Diminishing-Return & Voluntary Civic',
    shortName: 'Automate or Opt-In',
    operationalMandate:
      'Automate Once, Batch, or Opt-In Selectively. Micro-monitoring digests, drop-off errands & voluntary civic participation.',
    soloExecutionRule:
      'Convert recurring nag-tasks into one-time setups (smart thermostat REC-058, air-sealing REC-057, OrganDonor.gov REC-039, OptOutPrescreen REC-085) and push alerts (AirNow REC-045, Recalls.gov REC-072). Treat voting, volunteering, and blood donation as values-driven choices.',
    recIds: [
      'REC-027',
      'REC-030',
      'REC-034',
      'REC-039',
      'REC-040',
      'REC-045',
      'REC-048',
      'REC-049',
      'REC-057',
      'REC-058',
      'REC-072',
      'REC-085',
      'REC-087',
      'REC-125',
      'REC-126',
      'REC-127',
      'REC-128',
    ],
  },
];

const TOTAL_WAKING_HRS_ALL = FEDERAL_DATABASE.aggregate_burden_summary.overall_all_records.waking_annual_hrs;

export const TRIAGE_TIERS: TriageTierGroup[] = TIER_SPECS.map((spec) => {
  const allRecs = spec.recIds.map((id) => RECOMMENDATION_MAP[id]);
  const baseRecs = allRecs.filter((r) => r.classification.applicability !== 'conditional');
  const wakingHrsAll = sumWakingHrs(allRecs);
  const wakingHrsBaseline = sumWakingHrs(baseRecs);
  const sleepHrs = round2(sumTotalHrs(allRecs) - wakingHrsAll);

  return {
    id: spec.id,
    tierNumber: spec.tierNumber,
    name: spec.name,
    shortName: spec.shortName,
    operationalMandate: spec.operationalMandate,
    soloExecutionRule: spec.soloExecutionRule,
    recIds: spec.recIds,
    recordCountAll: allRecs.length,
    recordCountBaseline: baseRecs.length,
    wakingHrsAll,
    wakingHrsBaseline,
    wakingHrsPerWeekAll: round2(wakingHrsAll / 52),
    wakingHrsPerWeekBaseline: round2(wakingHrsBaseline / 52),
    annualUsdAll: sumUsd(allRecs),
    annualUsdBaseline: sumUsd(baseRecs),
    pctOfWakingTime: round2((wakingHrsAll / TOTAL_WAKING_HRS_ALL) * 100),
    ...(sleepHrs > 0 ? { includesSleepHrs: sleepHrs } : {}),
  };
});

export const REC_TO_TRIAGE_TIER: Record<string, TriageTierId> = Object.fromEntries(
  TRIAGE_TIERS.flatMap((tier) => tier.recIds.map((recId) => [recId, tier.id] as const)),
);

export function getTriageTierForRec(recId: string): TriageTierGroup | undefined {
  const tierId = REC_TO_TRIAGE_TIER[recId.trim().toUpperCase()];
  return TRIAGE_TIERS.find((t) => t.id === tierId);
}

// ---------------------------------------------------------------------------
// Master Compliance Calendar (ALL 130 REC-IDs; Exact Parity w/ swarm_qualitative_report.md §5.1)
// ---------------------------------------------------------------------------

const CALENDAR_SPECS: Array<{
  id: CalendarGroupId;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  title: string;
  cadencesIncluded: Cadence[];
  summary: string;
  subGroups: Array<{
    id: string;
    label: string;
    anchorTiming: string;
    recIds: string[];
  }>;
}> = [
  {
    id: 'daily',
    code: 'A',
    title: 'Daily Baseline Rhythm',
    cadencesIncluded: ['daily'],
    summary: '8 core daily obligations generating 58.78% of all waking hours (686.25h) plus 2,555h biological sleep.',
    subGroups: [
      {
        id: 'daily-sleep-hygiene',
        label: 'Sleep & Morning/Evening Hygiene',
        anchorTiming: 'Every Morning & Night',
        recIds: ['REC-021', 'REC-022', 'REC-025'],
      },
      {
        id: 'daily-workday-mobility',
        label: 'Workday & Mobility',
        anchorTiming: 'Workday Desk & Commute',
        recIds: ['REC-003', 'REC-107'],
      },
      {
        id: 'daily-nutrition-social',
        label: 'Nutrition, Food Safety & Social',
        anchorTiming: 'Meals & Evening Connection',
        recIds: ['REC-004', 'REC-031', 'REC-026'],
      },
    ],
  },
  {
    id: 'weekly',
    code: 'B',
    title: 'Weekly Rhythm',
    cadencesIncluded: ['weekly'],
    summary: '18 weekly routines totaling 330.82 waking hrs/yr (28.33%) — led by aerobic & resistance training.',
    subGroups: [
      {
        id: 'weekly-training',
        label: 'Physical Training (Stack w/ Social)',
        anchorTiming: '5× Aerobic / 2× Resistance Weekly',
        recIds: ['REC-001', 'REC-002'],
      },
      {
        id: 'weekly-awareness',
        label: 'Behavioral, Media & Environmental Awareness',
        anchorTiming: 'Continuous Weekly Checkpoints',
        recIds: ['REC-027', 'REC-028', 'REC-037', 'REC-084', 'REC-115', 'REC-045'],
      },
      {
        id: 'weekly-home-outdoor',
        label: 'Seasonal & Task-Triggered Weekly Routines',
        anchorTiming: 'Weekend Home, Yard & Mail Ops',
        recIds: [
          'REC-029',
          'REC-036',
          'REC-070',
          'REC-105',
          'REC-110',
          'REC-044',
          'REC-049',
          'REC-123',
          'REC-128',
          'REC-071',
        ],
      },
    ],
  },
  {
    id: 'monthly',
    code: 'C',
    title: 'Monthly "First-Sunday 90-Minute Ops Sprint"',
    cadencesIncluded: ['monthly'],
    summary: '16 monthly checks (186 events/yr, 47.00h) combining life safety, cyber patching/backups, and cash-flow audits.',
    subGroups: [
      {
        id: 'monthly-life-safety',
        label: 'Life Safety & Mechanical (25 min)',
        anchorTiming: '1st Sunday · Walk the House',
        recIds: ['REC-064', 'REC-065', 'REC-067', 'REC-068', 'REC-062', 'REC-055', 'REC-108'],
      },
      {
        id: 'monthly-cyber',
        label: 'Cyber & Digital Hygiene (35 min)',
        anchorTiming: '1st Sunday · Desk & Air-Gapped SSD',
        recIds: ['REC-079', 'REC-081', 'REC-083', 'REC-072'],
      },
      {
        id: 'monthly-finance-home',
        label: 'Financial, Payroll & Home Stewardship (30 min)',
        anchorTiming: '1st Sunday · Ledger & Yard',
        recIds: ['REC-092', 'REC-103', 'REC-040', 'REC-034', 'REC-054'],
      },
    ],
  },
  {
    id: 'quarterly',
    code: 'D',
    title: 'Quarterly Cadence — Jan / Apr / Jul / Oct',
    cadencesIncluded: ['quarterly'],
    summary: '10 quarterly directives (40 events/yr, 20.32h) anchoring credit bureau pulls, Pub 523 basis logging, and pest/equipment runs.',
    subGroups: [
      {
        id: 'quarterly-credit-cyber',
        label: 'Credit, Tax Basis & Cyber',
        anchorTiming: 'Q1 / Q2 / Q3 / Q4',
        recIds: ['REC-093', 'REC-089', 'REC-080'],
      },
      {
        id: 'quarterly-property',
        label: 'Property, Pest, Wildlife & Equipment',
        anchorTiming: 'Seasonal Quarter Turns',
        recIds: ['REC-032', 'REC-052', 'REC-116', 'REC-069', 'REC-129'],
      },
      {
        id: 'quarterly-ergo-civic',
        label: 'Ergonomics & Civic Participation',
        anchorTiming: 'Quarterly Review',
        recIds: ['REC-104', 'REC-126'],
      },
    ],
  },
  {
    id: 'biannual',
    code: 'E',
    title: 'Spring & Fall Seasonal Anchor — DST Clocks',
    cadencesIncluded: ['biannual'],
    summary: '17 biannual directives (34 events/yr, 35.50h) anchored to Daylight Saving clock changes in Mar/Apr & Oct/Nov.',
    subGroups: [
      {
        id: 'biannual-clinical-civic',
        label: 'Clinical & Civic',
        anchorTiming: 'Apr & Oct',
        recIds: ['REC-023', 'REC-039', 'REC-030'],
      },
      {
        id: 'biannual-envelope',
        label: 'Home Envelope, Water, Appliances & Yard',
        anchorTiming: 'Spring Thaw & Pre-Freeze Fall',
        recIds: ['REC-060', 'REC-061', 'REC-050', 'REC-058', 'REC-059', 'REC-033', 'REC-048'],
      },
      {
        id: 'biannual-emergency-security',
        label: 'Emergency, Security, Cyber & Vehicle',
        anchorTiming: 'Clock-Change Kit & Router Audit',
        recIds: ['REC-073', 'REC-074', 'REC-082', 'REC-085', 'REC-109', 'REC-119', 'REC-120'],
      },
    ],
  },
  {
    id: 'annual',
    code: 'F',
    title: 'Annual Month-Anchored Calendar',
    cadencesIncluded: ['annual'],
    summary: '31 annual directives generating 42.84% of all annual direct spending ($6,560/yr) across tax, insurance, clinical, and open-enrollment windows.',
    subGroups: [
      {
        id: 'annual-jan-feb',
        label: 'January–February (Tax Identity & Account Defense)',
        anchorTiming: 'Jan–Feb',
        recIds: ['REC-090', 'REC-094', 'REC-101', 'REC-122'],
      },
      {
        id: 'annual-mar-apr',
        label: 'March–April (Tax Filing, Escrow & Spring Testing)',
        anchorTiming: 'Mar–Apr (Apr 15 Deadline)',
        recIds: ['REC-088', 'REC-091', 'REC-075', 'REC-102', 'REC-095', 'REC-046', 'REC-043'],
      },
      {
        id: 'annual-may-jul',
        label: 'May–July (Mid-Year Water, Utility & Insurance Audit)',
        anchorTiming: 'May–Jul (Jul 1 CCR)',
        recIds: ['REC-042', 'REC-078', 'REC-096', 'REC-056', 'REC-076', 'REC-112'],
      },
      {
        id: 'annual-aug-oct',
        label: 'August–October (Bundled Clinical, Pre-Winter & Open Enrollment)',
        anchorTiming: 'Aug–Oct Peak Window',
        recIds: [
          'REC-005',
          'REC-011',
          'REC-012',
          'REC-013',
          'REC-015',
          'REC-016',
          'REC-066',
          'REC-057',
          'REC-099',
          'REC-098',
          'REC-100',
          'REC-106',
        ],
      },
      {
        id: 'annual-nov-dec',
        label: 'November–December (Civic & Year-End Estate Check)',
        anchorTiming: 'Nov–Dec',
        recIds: ['REC-125', 'REC-097'],
      },
    ],
  },
  {
    id: 'multi-year-one-time',
    code: 'G',
    title: 'Multi-Year, One-Time & Age-Milestone Triggers',
    cadencesIncluded: ['multi_year', 'one_time'],
    summary: '20 directives (14 multi-year + 6 one-time) hiding severe unamortized spikes like age-45 colonoscopy (12h) and age-50 Shingrix.',
    subGroups: [
      {
        id: 'multi-age40-onetime',
        label: 'Age 40 Baseline One-Time Clinical Audits',
        anchorTiming: 'Bundle w/ Year-1 PCP Blood Draw',
        recIds: ['REC-009', 'REC-010', 'REC-035', 'REC-020'],
      },
      {
        id: 'multi-age45-55-milestones',
        label: 'Age 45 / 50 / 55 Milestone Activations',
        anchorTiming: 'Ages 45, 50 & 55',
        recIds: ['REC-006', 'REC-018', 'REC-019', 'REC-014'],
      },
      {
        id: 'multi-recurring-cycles',
        label: 'Recurring Multi-Year Cycles (2–10 Years)',
        anchorTiming: 'Every 2, 3–5, or 10 Years',
        recIds: [
          'REC-041',
          'REC-077',
          'REC-127',
          'REC-024',
          'REC-008',
          'REC-051',
          'REC-113',
          'REC-007',
          'REC-038',
          'REC-086',
          'REC-017',
          'REC-114',
        ],
      },
    ],
  },
  {
    id: 'event-driven',
    code: 'H',
    title: 'Event-Driven Triggers',
    cadencesIncluded: ['event_driven'],
    summary: '10 trigger-activated legal and safety rules (4.50 events/yr) including 811 digging, asbestos, refrigerant, Fair Housing, and federal jury summonses.',
    subGroups: [
      {
        id: 'event-dig-remodel',
        label: 'Before Digging, Remodeling or Hiring',
        anchorTiming: 'Project-Activated Triggers',
        recIds: ['REC-111', 'REC-130', 'REC-118', 'REC-047', 'REC-053', 'REC-117'],
      },
      {
        id: 'event-civic-travel-sale',
        label: 'Selling, Renting, Traveling or Civic Summons',
        anchorTiming: 'Transaction / Summons Triggered',
        recIds: ['REC-063', 'REC-121', 'REC-124', 'REC-087'],
      },
    ],
  },
];

export const MASTER_CALENDAR_GROUPS: CalendarCadenceGroup[] = CALENDAR_SPECS.map((spec) => {
  const recIds = spec.subGroups.flatMap((sg) => sg.recIds);
  const recs = recIds.map((id) => RECOMMENDATION_MAP[id]);
  return {
    id: spec.id,
    code: spec.code,
    title: spec.title,
    cadencesIncluded: spec.cadencesIncluded,
    summary: spec.summary,
    recIds,
    subGroups: spec.subGroups,
    recordCount: recs.length,
    wakingHrs: sumWakingHrs(recs),
    totalHrsIncludingSleep: sumTotalHrs(recs),
    annualUsd: sumUsd(recs),
  };
});

export const REC_TO_CALENDAR_GROUP: Record<string, CalendarGroupId> = Object.fromEntries(
  MASTER_CALENDAR_GROUPS.flatMap((group) => group.recIds.map((id) => [id, group.id] as const)),
);

// ---------------------------------------------------------------------------
// 6 First-Person Domestic Compliance Tool Slots (CS-Inspired Non-Weapon Loadout)
// ---------------------------------------------------------------------------

export const TOOL_SLOTS: ToolSlotMeta[] = [
  {
    slot: 1,
    shortName: 'THERM / DIET',
    fullName: 'Meat Thermometer & Nutrition Ledger',
    tagline: '165°F internal probe, 2,300 mg sodium cap & 3–4 day leftover timer',
    roomAnchor: 'Kitchen Counter',
    primaryChapter: 'act-2-kitchen',
    accentHex: '#f59e0b',
    featuredRecIds: ['REC-004', 'REC-031', 'REC-040', 'REC-049'],
    hudActionHint: '[1] Equip Thermal Probe & Whole-Food Ledger',
  },
  {
    slot: 2,
    shortName: 'RADON / MERV',
    fullName: 'Radon Monitor & MERV-13 Filter',
    tagline: '4.0 pCi/L radon counter, 30–50% RH hygrometer & HVAC tune-up log',
    roomAnchor: 'Utility Room & Hallway',
    primaryChapter: 'act-3-gauntlet',
    accentHex: '#10b981',
    featuredRecIds: ['REC-041', 'REC-044', 'REC-055', 'REC-057'],
    hudActionHint: '[2] Equip Radon Sensor & MERV-13 Cartridge',
  },
  {
    slot: 3,
    shortName: 'CO / SMOKE',
    fullName: 'CO/Smoke Test Wand & Extinguisher',
    tagline: 'Monthly alarm button pole, <3-min flashover egress & ABC gauge check',
    roomAnchor: 'Hallway, Kitchen & Garage',
    primaryChapter: 'act-3-gauntlet',
    accentHex: '#ef4444',
    featuredRecIds: ['REC-064', 'REC-065', 'REC-066', 'REC-067', 'REC-068'],
    hudActionHint: '[3] Equip Alarm Test Wand & ABC Extinguisher',
  },
  {
    slot: 4,
    shortName: 'FIDO2 / VAULT',
    fullName: 'FIDO2 Security Key & Password Vault',
    tagline: 'Hardware passkey, 25+ federal portals, 3-bureau freeze & air-gapped SSD',
    roomAnchor: 'Home Office Desk',
    primaryChapter: 'act-4-office',
    accentHex: '#38bdf8',
    featuredRecIds: ['REC-079', 'REC-080', 'REC-083', 'REC-090', 'REC-094'],
    hudActionHint: '[4] Equip FIDO2 Key & Zero-Knowledge Vault',
  },
  {
    slot: 5,
    shortName: '1040 / PUB523',
    fullName: 'IRS 1040 & Pub 523 Receipt Folder',
    tagline: 'Single-filer $250k basis binder, EFFAK fireproof safe & Financial POA',
    roomAnchor: 'Home Office & Fireproof Safe',
    primaryChapter: 'act-4-office',
    accentHex: '#a78bfa',
    featuredRecIds: ['REC-088', 'REC-089', 'REC-092', 'REC-096', 'REC-097', 'REC-099'],
    hudActionHint: '[5] Equip Form 1040 & Pub 523 Basis Binder',
  },
  {
    slot: 6,
    shortName: '811 / LADDER',
    fullName: '811 Dig Flags & Ladder Angle Meter',
    tagline: '4:1 NIOSH pitch gauge, 811 call-before-you-dig & CAT self-tourniquet',
    roomAnchor: 'Backyard, Roofline & Workshop',
    primaryChapter: 'act-6-radar',
    accentHex: '#fb923c',
    featuredRecIds: ['REC-060', 'REC-070', 'REC-077', 'REC-105', 'REC-111', 'REC-116'],
    hudActionHint: '[6] Equip 811 Locate Flags & NIOSH 4:1 Meter',
  },
];

export const TOOL_SLOT_MAP: Record<ToolSlotId, ToolSlotMeta> = Object.fromEntries(
  TOOL_SLOTS.map((t) => [t.slot, t]),
) as Record<ToolSlotId, ToolSlotMeta>;

// ---------------------------------------------------------------------------
// 7 Narrative Chapters & Default HUD Progression
// ---------------------------------------------------------------------------

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'act-1-awakening',
    actNumber: 1,
    shortTitle: '06:00 Awakening',
    title: 'Act I — 6:00 AM in a 65°F Room',
    subtitle: 'The 8,760-Hour Year and the Quiet Arithmetic of Living Alone',
    roomLabel: 'BEDROOM · 65°F DARK',
    timeOfDay: '06:00 AM',
    dayOfYear: 1,
    defaultTool: 3,
    progressRange: [0.0, 0.14],
    featuredRecIds: ['REC-021', 'REC-022', 'REC-064', 'REC-065', 'REC-001', 'REC-026'],
    hudPreset: {
      wakingHrsRemaining: 6205,
      complianceHrsSpent: 0,
      annualUsdSpent: 0,
      postMortgageCashLeft: 34353,
      ptoDaysLeft: 14.0,
      mentalLoadPct: 12,
      activeRoom: 'BEDROOM · 65°F DARK',
      timeOfDay: '06:00 AM',
      dayOfYear: 1,
      age: 48,
    },
  },
  {
    id: 'act-2-kitchen',
    actNumber: 2,
    shortTitle: 'Kitchen & Pantry',
    title: 'Act II — 165°F, 2,300 Milligrams, and the 4-Day Leftover Clock',
    subtitle: 'Why Scratch Nutrition and Food Safety Consume Nearly 30% of Your Waking Burden',
    roomLabel: 'KITCHEN · THERMAL ZONE',
    timeOfDay: '06:45 AM',
    dayOfYear: 42,
    defaultTool: 1,
    progressRange: [0.14, 0.28],
    featuredRecIds: ['REC-004', 'REC-031', 'REC-040', 'REC-049', 'REC-001', 'REC-002'],
    hudPreset: {
      wakingHrsRemaining: 5869,
      complianceHrsSpent: 336.6,
      annualUsdSpent: 4225,
      postMortgageCashLeft: 30128,
      ptoDaysLeft: 14.0,
      mentalLoadPct: 34,
      activeRoom: 'KITCHEN · THERMAL ZONE',
      timeOfDay: '06:45 AM',
      dayOfYear: 42,
      age: 48,
    },
  },
  {
    id: 'act-3-gauntlet',
    actNumber: 3,
    shortTitle: 'House Gauntlet',
    title: 'Act III — First Sunday: The 90-Minute Mechanical & Hazard Sprint',
    subtitle: 'Radon, Interconnected Alarms, 120°F Water Heaters, and the Solo Homeowner Mortality Trap',
    roomLabel: 'UTILITY & HALLWAY · OPS SPRINT',
    timeOfDay: '09:15 AM',
    dayOfYear: 105,
    defaultTool: 2,
    progressRange: [0.28, 0.44],
    featuredRecIds: [
      'REC-041',
      'REC-044',
      'REC-055',
      'REC-056',
      'REC-057',
      'REC-060',
      'REC-064',
      'REC-065',
      'REC-066',
      'REC-068',
      'REC-070',
      'REC-077',
    ],
    hudPreset: {
      wakingHrsRemaining: 5624,
      complianceHrsSpent: 581.4,
      annualUsdSpent: 7190,
      postMortgageCashLeft: 27163,
      ptoDaysLeft: 12.0,
      mentalLoadPct: 58,
      activeRoom: 'UTILITY & HALLWAY · OPS SPRINT',
      timeOfDay: '09:15 AM',
      dayOfYear: 105,
      age: 48,
    },
  },
  {
    id: 'act-4-office',
    actNumber: 4,
    shortTitle: 'Shadow Executive',
    title: 'Act IV — The Home Office: 29 Agencies, 25 Portals, and One Post-Tax Paycheck',
    subtitle: 'FIDO2 Keys, Air-Gapped Backups, Section 121 Basis Ledgers, and the 30.4%–39.8% Cash-Flow Squeeze',
    roomLabel: 'HOME OFFICE · SHADOW CFO/CISO',
    timeOfDay: '07:30 PM',
    dayOfYear: 165,
    defaultTool: 4,
    progressRange: [0.44, 0.60],
    featuredRecIds: [
      'REC-078',
      'REC-079',
      'REC-080',
      'REC-083',
      'REC-088',
      'REC-089',
      'REC-090',
      'REC-092',
      'REC-094',
      'REC-096',
      'REC-097',
      'REC-098',
      'REC-099',
    ],
    hudPreset: {
      wakingHrsRemaining: 5380,
      complianceHrsSpent: 825.2,
      annualUsdSpent: 12840,
      postMortgageCashLeft: 24513,
      ptoDaysLeft: 11.0,
      mentalLoadPct: 81,
      activeRoom: 'HOME OFFICE · SHADOW CFO/CISO',
      timeOfDay: '07:30 PM',
      dayOfYear: 165,
      age: 48,
    },
  },
  {
    id: 'act-5-clinic',
    actNumber: 5,
    shortTitle: 'Daytime & Clinic',
    title: 'Act V — Who Drives You Home From the Colonoscopy?',
    subtitle: 'Ages 40 to 64, PTO Cannibalization, and the No-Default-Spouse Cliff',
    roomLabel: 'CLINIC CORRIDOR · PTO COLLISION',
    timeOfDay: '02:15 PM',
    dayOfYear: 238,
    defaultTool: 5,
    progressRange: [0.60, 0.74],
    featuredRecIds: [
      'REC-005',
      'REC-006',
      'REC-014',
      'REC-015',
      'REC-016',
      'REC-018',
      'REC-019',
      'REC-023',
      'REC-024',
      'REC-038',
      'REC-086',
      'REC-124',
    ],
    hudPreset: {
      wakingHrsRemaining: 5192,
      complianceHrsSpent: 1013.0,
      annualUsdSpent: 14120,
      postMortgageCashLeft: 23233,
      ptoDaysLeft: 8.5,
      mentalLoadPct: 91,
      activeRoom: 'CLINIC CORRIDOR · PTO COLLISION',
      timeOfDay: '02:15 PM',
      dayOfYear: 238,
      age: 55,
    },
  },
  {
    id: 'act-6-radar',
    actNumber: 6,
    shortTitle: 'Yard & Contradictions',
    title: 'Act VI — Backyard Felonies, 8 Agency Collisions, and 1 in 126,404 Odds',
    subtitle: 'When Tree Pruning, Mulch, Air Sealing, and Privacy Laws Collide Head-On',
    roomLabel: 'BACKYARD & PORCH · LEGAL RADAR',
    timeOfDay: '04:40 PM',
    dayOfYear: 302,
    defaultTool: 6,
    progressRange: [0.74, 0.88],
    featuredRecIds: [
      'REC-033',
      'REC-034',
      'REC-053',
      'REC-054',
      'REC-091',
      'REC-111',
      'REC-113',
      'REC-116',
      'REC-117',
      'REC-120',
      'REC-128',
    ],
    hudPreset: {
      wakingHrsRemaining: 5037.46,
      complianceHrsSpent: 1167.54,
      annualUsdSpent: 15313,
      postMortgageCashLeft: 22040,
      ptoDaysLeft: 8.0,
      mentalLoadPct: 98,
      activeRoom: 'BACKYARD & PORCH · LEGAL RADAR',
      timeOfDay: '04:40 PM',
      dayOfYear: 302,
      age: 55,
    },
  },
  {
    id: 'act-7-survival',
    actNumber: 7,
    shortTitle: 'The 3.28h Escape Hatch',
    title: 'Act VII — The Survival Blueprint: 97 Directives in 3.28 Hours a Week',
    subtitle: 'Reclaiming Your Life with the 4-Tier Triage Framework and Master Calendar',
    roomLabel: 'LIVING ROOM · TRIAGE CONSOLE',
    timeOfDay: '09:30 PM',
    dayOfYear: 365,
    defaultTool: 5,
    progressRange: [0.88, 1.0],
    featuredRecIds: ['REC-038', 'REC-097', 'REC-064', 'REC-065', 'REC-090', 'REC-094', 'REC-001', 'REC-026'],
    hudPreset: {
      wakingHrsRemaining: 6034.19,
      complianceHrsSpent: 170.81,
      annualUsdSpent: 9843,
      postMortgageCashLeft: 27510,
      ptoDaysLeft: 12.0,
      mentalLoadPct: 28,
      activeRoom: 'LIVING ROOM · TRIAGE CONSOLE',
      timeOfDay: '09:30 PM',
      dayOfYear: 365,
      age: 48,
    },
  },
];

export const CHAPTER_MAP: Record<ChapterId, ChapterMeta> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
) as Record<ChapterId, ChapterMeta>;

// ---------------------------------------------------------------------------
// 8 Verifiable Interagency Contradictions (swarm_qualitative_report.md §4)
// ---------------------------------------------------------------------------

export interface InteragencyContradiction {
  id: string;
  number: number;
  title: string;
  leftAgencies: string;
  rightAgencies: string;
  leftRecIds: string[];
  rightRecIds: string[];
  summary: string;
}

export const INTERAGENCY_CONTRADICTIONS: InteragencyContradiction[] = [
  {
    id: 'conflict-1-sleep-vs-stack',
    number: 1,
    title: 'Sleep, Burnout & Screen Hygiene vs. The 22.45-Hr/Wk Portal Stack',
    leftAgencies: 'CDC / NHLBI / Surgeon General',
    rightAgencies: 'CISA / IRS / FTC / USPS / CPSC',
    leftRecIds: ['REC-021', 'REC-027', 'REC-037'],
    rightRecIds: ['REC-072', 'REC-079', 'REC-081', 'REC-090', 'REC-123'],
    summary:
      'Health agencies mandate 7h sleep, screen cutoffs, and restorative PTO while digital/tax/civic agencies demand evening portal management and cannibalize PTO.',
  },
  {
    id: 'conflict-2-spend-vs-savings',
    number: 2,
    title: 'Whole-Food & Insurance Spend vs. Single-Earner Solvency & Savings',
    leftAgencies: 'USDA / HHS / FEMA / CFPB',
    rightAgencies: 'Treasury FLEC / DOL / SEC',
    leftRecIds: ['REC-004', 'REC-099', 'REC-096', 'REC-078'],
    rightRecIds: ['REC-092', 'REC-098'],
    summary:
      'Saving 10–15% for retirement plus a 3–6 mo emergency fund and 1–2% home repair sinking fund collides directly with $13,451–$15,313/yr in federal compliance spending.',
  },
  {
    id: 'conflict-3-diy-vs-lethality',
    number: 3,
    title: 'DIY Homeowner Self-Reliance vs. Solo-Injury Lethality & Federal Bans',
    leftAgencies: 'HUD / DOE / USFS / USDA NRCS',
    rightAgencies: 'CPSC / NIOSH / OSHA / EPA',
    leftRecIds: ['REC-033', 'REC-056', 'REC-057', 'REC-059', 'REC-060'],
    rightRecIds: ['REC-070', 'REC-105', 'REC-046', 'REC-047', 'REC-053', 'REC-118'],
    summary:
      'Home upkeep rules assume vigorous DIY ladder, roof, and yard labor—precisely where solo middle-aged men lead severe TBI/amputation trauma and trigger EPA/code bans.',
  },
  {
    id: 'conflict-4-lockdown-vs-incapacity',
    number: 4,
    title: 'Cryptographic & Physical Lockdown vs. Solo Emergency-Incapacity Access',
    leftAgencies: 'CISA / NIST / FTC / DOJ / ATF',
    rightAgencies: 'NIA / CFPB / FEMA',
    leftRecIds: ['REC-079', 'REC-080', 'REC-083', 'REC-094', 'REC-119', 'REC-120'],
    rightRecIds: ['REC-038', 'REC-074', 'REC-075', 'REC-097'],
    summary:
      'Zero-knowledge vaults, FIDO2 keys, credit freezes, and bolted safes cryptographically brick a solo homeowner’s estate during hospitalization unless break-glass escrow is pre-built.',
  },
  {
    id: 'conflict-5-scratch-vs-leftovers',
    number: 5,
    title: 'Solo Scratch Cooking vs. 3–4 Day Leftover Discard vs. Zero Waste',
    leftAgencies: 'USDA / HHS (DGA)',
    rightAgencies: 'USDA FSIS / FDA / EPA ORCR',
    leftRecIds: ['REC-004'],
    rightRecIds: ['REC-031', 'REC-049'],
    summary:
      'Batch-cooking is the only viable time strategy for 1-person scratch meals, yet FSIS mandates discarding cooked leftovers at 3–4 days while EPA urges cutting food & packaging waste.',
  },
  {
    id: 'conflict-6-yard-vs-wildlife',
    number: 6,
    title: 'Mulch, Rain Barrels & Firewood vs. Wildfire, Mosquitoes & Migratory Birds',
    leftAgencies: 'USDA NRCS / USFS / EPA Burn Wise',
    rightAgencies: 'USFA / CDC / USFWS / USDA APHIS',
    leftRecIds: ['REC-034', 'REC-033', 'REC-054', 'REC-001'],
    rightRecIds: ['REC-128', 'REC-116', 'REC-032', 'REC-044', 'REC-045', 'REC-029'],
    summary:
      'NRCS promotes mulch and rain barrels; USFS bans mulch within 5 ft of siding; CDC flags rain barrels as mosquito vectors; USFWS makes spring tree pruning near active native nests a federal misdemeanor.',
  },
  {
    id: 'conflict-7-airseal-vs-radon',
    number: 7,
    title: 'Building Air-Sealing & 120°F Water Heaters vs. Radon, IAQ & Legionella',
    leftAgencies: 'DOE Energy Saver / CPSC',
    rightAgencies: 'EPA Radon / EPA IAQ / CDC',
    leftRecIds: ['REC-057', 'REC-056'],
    rightRecIds: ['REC-041', 'REC-044', 'REC-065', 'REC-071'],
    summary:
      'Tightening the home shell cuts HVAC loss 15–30% but traps radon, humidity, and CO without engineered ventilation; 120°F scald caps sit on the thermal margin for stagnant-tank Legionella.',
  },
  {
    id: 'conflict-8-candor-vs-underwriting',
    number: 8,
    title: 'Clinical Candor & Privacy vs. Disability Underwriting & Biometric Portals',
    leftAgencies: 'USPSTF / Surgeon General / FTC',
    rightAgencies: 'DOL / IRS / SSA / Private LTD Insurers',
    leftRecIds: ['REC-013', 'REC-026', 'REC-085'],
    rightRecIds: ['REC-099', 'REC-028', 'REC-080', 'REC-090', 'REC-102'],
    summary:
      'Candid EHR alcohol documentation can jeopardize standalone LTD underwriting essential for solo homeowners, while FTC privacy advice collides with biometric ID.me/Login.gov federal portals.',
  },
];

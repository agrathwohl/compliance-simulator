import rawDb from '../../data/federal-recommendations-db.json';
import rawFamilyDb from '../../data/federal-recommendations-family-db.json';
import { ALL_NON_REC_CITATIONS, getDefaultIncomeScenarioForPersona, getIncomeScenario } from '@/data/benchmarks';
import { withBase } from '@/lib/paths';
import type {
  AgeBracketId,
  AgeBracketProfile,
  Applicability,
  Cadence,
  CalendarCadenceGroup,
  CalendarGroupId,
  ChapterId,
  ChapterMeta,
  CitationSource,
  CombinedHouseholdSummary,
  ContradictionItem,
  FamilyDatabase,
  FamilyRecommendationRecord,
  FederalDatabase,
  HouseholdCostBearer,
  MotherWorkMode,
  PersonaId,
  PersonaMeta,
  PersonaRecordProfile,
  PersonaSummaryStats,
  RecommendationRecord,
  ResolvedRecommendation,
  RoleFocus,
  SoloOrFamilyChannel,
  ToolSlotId,
  ToolSlotMeta,
  TriageTierGroup,
  TriageTierId,
} from '@/types';

/**
 * Typed access layer over BOTH:
 * - `data/federal-recommendations-db.json` (original 130-record single-male corpus — preserved 100% intact)
 * - `data/federal-recommendations-family-db.json` (extended 190-record 2x2 Multi-Persona Family corpus)
 *
 * Every persona selector, 4-tier triage grouping, 8-horizon calendar, age bracket profile,
 * and work-mode toggle reconciles 100.00% with the JSON database and swarm benchmark reports.
 */

export const FEDERAL_DATABASE: FederalDatabase = rawDb as FederalDatabase;
export const ALL_RECOMMENDATIONS: RecommendationRecord[] = FEDERAL_DATABASE.recommendations;

export const FAMILY_DATABASE: FamilyDatabase = rawFamilyDb as unknown as FamilyDatabase;
export const ALL_FAMILY_RECOMMENDATIONS: FamilyRecommendationRecord[] =
  FAMILY_DATABASE.recommendations;

export const FAMILY_RECOMMENDATION_MAP: Record<string, FamilyRecommendationRecord> =
  Object.fromEntries(ALL_FAMILY_RECOMMENDATIONS.map((rec) => [rec.id, rec]));

/**
 * Backwards-compatible map covering ALL 190 records (`REC-001`..`REC-190`),
 * where `REC-001`..`REC-130` retain 100% exact single-male fields bit-for-bit.
 */
export const RECOMMENDATION_MAP: Record<string, RecommendationRecord> =
  FAMILY_RECOMMENDATION_MAP;

export function getRecById(id: string): FamilyRecommendationRecord | undefined {
  const normalized = id.trim().toUpperCase();
  return FAMILY_RECOMMENDATION_MAP[normalized];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function formatCadenceLabel(cadence: Cadence): string {
  return cadence.replace(/_/g, ' ');
}

function tierNumberToId(tier: 1 | 2 | 3 | 4): TriageTierId {
  return `tier-${tier}` as TriageTierId;
}

function cadenceToCalendarGroupId(cadence: Cadence): CalendarGroupId {
  switch (cadence) {
    case 'daily':
      return 'daily';
    case 'weekly':
      return 'weekly';
    case 'monthly':
      return 'monthly';
    case 'quarterly':
      return 'quarterly';
    case 'biannual':
      return 'biannual';
    case 'annual':
      return 'annual';
    case 'multi_year':
    case 'one_time':
      return 'multi-year-one-time';
    case 'event_driven':
      return 'event-driven';
  }
}

// ---------------------------------------------------------------------------
// 2x2 Playable Persona Registry (Launch Menu + Tactical HUD + Sim Engine)
// ---------------------------------------------------------------------------

export const PERSONA_META_LIST: PersonaMeta[] = [
  {
    id: 'married-father',
    code: 'ROLE-01 · MFJ BREADWINNER',
    name: 'Married Father',
    shortName: 'Father (Family of 4)',
    roleBadge: 'FT Breadwinner · MFJ + 2 Kids',
    archetypeTagline: 'Massive MFJ tax shield collides with 4-person living costs & 185 federal directives.',
    description:
      'Full-time W-2 breadwinner (ages 40–64) married to a stay-at-home (or 20h/wk part-time) wife with an elementary child (~7) and adolescent (~13) in a 3–4BR family home.',
    sex: 'male',
    maritalStatus: 'married',
    householdSize: 4,
    dependents: 2,
    householdLabel: 'Family of 4 (Spouse + Kids ~7 & ~13)',
    employmentLabel: 'Full-Time W-2 Breadwinner (40h/wk + Commute)',
    paidWorkHrsPerYr: 2250,
    defaultGrossSalaryUsd: 76284,
    defaultIncomeScenarioId: 'mfj-1e-76k-4pct',
    defaultIncomeScenarioIdPartTime: 'mfj-15e-99k-4pct',
    filingStatus: 'mfj',
    accentHex: '#38bdf8',
    accentClass: 'sky',
    supportsMotherWorkModeToggle: true,
    keyTradeoffs: [
      'MFJ + $4,000 CTC slashes TY24 federal tax 86.2% (-$7,437/yr), yet 4-person groceries + KFF family health + term life jump +$16,043–$26,575/yr.',
      'Stay-at-home wife shields his W-2 PTO bank from weekday contractor & pediatric windows (4.83d raw vs. 5.30d if wife works part-time).',
      'Carries 185 active directives (1,431.51 waking hrs/yr SAHM; 1,524.51h PT wife) and funds $37,006–$38,986/yr in household compliance.',
    ],
    signatureMetrics: [
      { label: 'Active Directives', value: '185 recs' },
      { label: 'Waking Load', value: '27.53 hrs/wk' },
      { label: 'HH Funded Spend', value: '$37,006/yr' },
      { label: 'Same-Salary Tax Cut', value: '-$7,437/yr' },
    ],
    defaultAge: 48,
  },
  {
    id: 'single-male',
    code: 'ROLE-02 · SOLO BASELINE',
    name: 'Single Male',
    shortName: 'Single Male (Solo)',
    roleBadge: 'Solo FT Homeowner · 1-Person HH',
    archetypeTagline: 'Highest discretionary cash cushion, zero backup for ladders, sedation, or PTO waits.',
    description:
      'Original 130-directive baseline: employed middle-aged single male homeowner (ages 40–64) executing every domestic, clinical, cyber, and legal duty alone.',
    sex: 'male',
    maritalStatus: 'single',
    householdSize: 1,
    dependents: 0,
    householdLabel: '1-Person Solo Homeowner',
    employmentLabel: 'Full-Time W-2 Worker (40h/wk + Commute)',
    paidWorkHrsPerYr: 2250,
    defaultGrossSalaryUsd: 76284,
    defaultIncomeScenarioId: 'bls-men-45-54-4pct',
    filingStatus: 'single',
    accentHex: '#f59e0b',
    accentClass: 'amber',
    supportsMotherWorkModeToggle: false,
    keyTradeoffs: [
      'Retains $28,590/yr post-essentials cushion at $76,284 BLS median, but pays 100% of solo fixed housing and single-filer 22% marginal tax.',
      'Zero spousal compliance shield: burns 4–6+ real PTO days/yr on daytime repairs & clinics and faces a weekday colonoscopy escort wall at age 45.',
      'Faces the 6-channel Solo Homeowner Penalty: zero incapacity proxy by default, 102 recordkeeping logs, and solo ladder/DIY mortality exposure.',
    ],
    signatureMetrics: [
      { label: 'Active Directives', value: '130 recs' },
      { label: 'Waking Load', value: '22.45 hrs/wk' },
      { label: 'Direct Spend', value: '$15,313/yr' },
      { label: 'Daytime PTO Load', value: '4.05–6+ days' },
    ],
    defaultAge: 48,
  },
  {
    id: 'married-mother',
    code: 'ROLE-03 · HOUSEHOLD COO',
    name: 'Married Mother',
    shortName: 'Mother (Family of 4)',
    roleBadge: 'SAHM / Part-Time Toggle · Family of 4',
    archetypeTagline: 'Powers the Spousal Compliance Shield at 32.9h/wk — plus 2,081h secondary childcare.',
    description:
      'Co-owner-occupier and primary domestic/pediatric operator (ages 40–64) in a married family of 4, toggleable between Stay-at-Home baseline ($0) and 20h/wk Part-Time ($22,984).',
    sex: 'female',
    maritalStatus: 'married',
    householdSize: 4,
    dependents: 2,
    householdLabel: 'Family of 4 (Spouse + Kids ~7 & ~13)',
    employmentLabel: 'Stay-at-Home (0h) or Part-Time W-2 (20h/wk)',
    paidWorkHrsPerYr: 0,
    defaultGrossSalaryUsd: 0,
    defaultIncomeScenarioId: 'mfj-1e-76k-4pct',
    defaultIncomeScenarioIdPartTime: 'mfj-15e-99k-4pct',
    filingStatus: 'mfj',
    accentHex: '#10b981',
    accentClass: 'emerald',
    supportsMotherWorkModeToggle: true,
    keyTradeoffs: [
      'Absorbs 1,711.75 waking compliance hrs/yr (32.92h/wk SAHM; 1,614.02h PT + 978h W-2 work) — highest compliance time load of all 4 personas.',
      'Delivers 85.4% of family cooking and 70%–85% of daytime pediatric/contractor logistics, yet drives OSG 48% parental overwhelm & -420h leisure loss.',
      'Part-time toggle adds +$17,548/yr net cash inside the 12% MFJ bracket and unlocks IRS Form 2441, while shifting +93h back onto father.',
    ],
    signatureMetrics: [
      { label: 'Active Directives', value: '159 / 164 recs' },
      { label: 'Waking Load', value: '32.92 / 31.04h' },
      { label: 'Managed Budget', value: '$33,669/yr' },
      { label: 'Daytime Ops', value: '48.10 hrs/yr' },
    ],
    defaultAge: 46,
  },
  {
    id: 'single-female',
    code: 'ROLE-04 · SOLO DOUBLE PENALTY',
    name: 'Single Female',
    shortName: 'Single Female (Solo)',
    roleBadge: 'Solo FT Homeowner · 1-Person HH',
    archetypeTagline: '100% of solo housing + extra women’s clinical rules funded on 79.5% median earnings.',
    description:
      'Employed middle-aged single female homeowner (ages 40–64) balancing all solo homeowner duties plus universal USPSTF mammography (40+), cervical, well-woman, and age-50 DXA screenings.',
    sex: 'female',
    maritalStatus: 'single',
    householdSize: 1,
    dependents: 0,
    householdLabel: '1-Person Solo Homeowner',
    employmentLabel: 'Full-Time W-2 Worker (40h/wk + Commute)',
    paidWorkHrsPerYr: 2250,
    defaultGrossSalaryUsd: 60632,
    defaultIncomeScenarioId: 'solo-female-60k-4pct',
    filingStatus: 'single',
    accentHex: '#a78bfa',
    accentClass: 'violet',
    supportsMotherWorkModeToggle: false,
    keyTradeoffs: [
      'Earns $60,632 median (79.5% of male 45–54 peers) while paying 100% of solo mortgaged housing ($24,420) — cutting discretionary margin -34.7%.',
      'Adds 5 women’s preventive directives (REC-131..135; drops male PSA) for 134 total recs, 1,175.65 waking hrs/yr, and 4.30 daytime PTO days.',
      'De-duplicated compliance consumes 41.5%–49.3% of post-mortgage cash at BLS 45–54 median (and 83.7%–99.5% at $44,870 female solo HH median).',
    ],
    signatureMetrics: [
      { label: 'Active Directives', value: '134 recs' },
      { label: 'Waking Load', value: '22.61 hrs/wk' },
      { label: 'Direct Spend', value: '$14,763/yr' },
      { label: 'Post-Mortg. Share', value: '41.5%–49.3%' },
    ],
    defaultAge: 48,
  },
];

export const PERSONA_META_MAP: Record<PersonaId, PersonaMeta> = Object.fromEntries(
  PERSONA_META_LIST.map((p) => [p.id, p]),
) as Record<PersonaId, PersonaMeta>;

// ---------------------------------------------------------------------------
// Citation Builders & Unified Citation Resolver (REC-001..REC-190 + Benchmarks + Reports)
// ---------------------------------------------------------------------------

function buildRecCitation(
  rec: RecommendationRecord | ResolvedRecommendation,
  overridePersona?: PersonaId,
): CitationSource {
  const isResolved = 'persona' in rec;
  const hrs = isResolved ? rec.annual_hrs : rec.time.annual_hrs;
  const occ = isResolved ? rec.occurrences_per_yr : rec.time.occurrences_per_yr;
  const min = isResolved ? rec.min_per_occurrence : rec.time.min_per_occurrence;
  const usd = isResolved ? rec.est_annual_usd : rec.implications.est_annual_usd;
  const app = isResolved ? rec.applicability : rec.classification.applicability;
  const isFamilyOnly = Number(rec.id.replace('REC-', '')) >= 131;

  const metrics: Array<{ label: string; value: string }> = [
    {
      label: overridePersona ? `Annual Time (${PERSONA_META_MAP[overridePersona].shortName})` : 'Annual Time',
      value: `${hrs.toFixed(2)} hrs/yr (${occ}× ${min} min · ${formatCadenceLabel(rec.time.cadence)})`,
    },
    {
      label: 'Est. Annual Cost',
      value:
        usd > 0
          ? `$${usd.toLocaleString()}/yr (${rec.implications.cost_tier})`
          : `$0/yr (${rec.implications.cost_tier.replace(/_/g, ' ')})`,
    },
    {
      label: 'Binding Status',
      value: rec.classification.binding_status.replace(/_/g, ' '),
    },
    {
      label: 'Applicability & Mode',
      value: `${app.replace(/_/g, ' ')} · ${rec.time.mode.replace(/_/g, ' ')}`,
    },
  ];

  if (isResolved && rec.persona_note) {
    metrics.push({
      label: 'Role Context',
      value: `${rec.role_focus.replace(/_/g, ' ')} · ${rec.household_cost_bearer.replace(/_/g, ' ')}`,
    });
  }

  return {
    id: rec.id,
    kind: 'recommendation',
    label: `${rec.id} · ${rec.provenance.issuing_body.split('(')[0].trim()}`,
    title: rec.title,
    agencyOrOrg: `${rec.provenance.dept_or_agency} — ${rec.provenance.issuing_body}`,
    year: FAMILY_DATABASE.database_metadata.audit_date.slice(0, 4),
    url: rec.provenance.url,
    summary: rec.directive,
    recId: rec.id,
    localDocPath: withBase(
      isFamilyOnly
        ? '/data/federal-recommendations-family-db.json'
        : '/data/federal-recommendations-db.json',
    ),
    excerpt: rec.implications.non_adherence_impact,
    keyMetrics: metrics,
  };
}

export const ALL_REC_CITATIONS: Record<string, CitationSource> = Object.fromEntries(
  ALL_FAMILY_RECOMMENDATIONS.map((rec) => [rec.id, buildRecCitation(rec)]),
);

export function getRecCitation(
  idOrRec: string | RecommendationRecord | ResolvedRecommendation,
  persona?: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): CitationSource | undefined {
  if (typeof idOrRec === 'string') {
    const normalized = idOrRec.trim().toUpperCase();
    if (persona) {
      const resolved = getRecommendationsForPersona(persona, motherWorkMode).find(
        (r) => r.id === normalized,
      );
      if (resolved) {
        return buildRecCitation(resolved, persona);
      }
    }
    return ALL_REC_CITATIONS[normalized];
  }
  if ('persona' in idOrRec) {
    return buildRecCitation(idOrRec, idOrRec.persona);
  }
  if (persona) {
    const resolved = getRecommendationsForPersona(persona, motherWorkMode).find(
      (r) => r.id === idOrRec.id,
    );
    if (resolved) {
      return buildRecCitation(resolved, persona);
    }
  }
  return ALL_REC_CITATIONS[idOrRec.id] ?? buildRecCitation(idOrRec);
}

/**
 * Unified citation resolver for inline story hyperlinks, HUD chips, and 3D hotspots.
 * Resolves ALL 190 recommendations (`REC-001`..`REC-190`), all 36 benchmark citations
 * (`bench-*` & `bench-family-*`), and all 6 report citations (`report-*`).
 */
export function getCitationById(
  id: string,
  persona?: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): CitationSource | undefined {
  const trimmed = id.trim();
  const upper = trimmed.toUpperCase();
  if (ALL_REC_CITATIONS[upper]) {
    return persona ? getRecCitation(upper, persona, motherWorkMode) : ALL_REC_CITATIONS[upper];
  }
  return ALL_NON_REC_CITATIONS[trimmed];
}

// ---------------------------------------------------------------------------
// Core Persona-Aware Record Resolution (100.00% Reconciled with persona_summaries)
// ---------------------------------------------------------------------------

const resolvedRecsCache = new Map<string, ResolvedRecommendation[]>();

function resolveProfileForPersona(
  rec: FamilyRecommendationRecord,
  persona: PersonaId,
  motherWorkMode: MotherWorkMode,
): {
  profile: PersonaRecordProfile | null;
  deltaApplied: boolean;
  deltaNote: string | null;
} {
  const baseProfile = rec.persona_profiles[persona];
  const delta = rec.mother_work_mode_delta;

  if (motherWorkMode !== 'part-time' || !delta) {
    return { profile: baseProfile, deltaApplied: false, deltaNote: null };
  }

  if (persona === 'married-mother') {
    if (baseProfile === null && delta.mode_change === 'activate') {
      const activated: PersonaRecordProfile = {
        applicability: (delta.mother_applicability ?? 'universal') as Applicability,
        role_focus: (delta.mother_role_focus ?? 'individual') as RoleFocus,
        occurrences_per_yr: delta.mother_occurrences_per_yr ?? rec.time.occurrences_per_yr,
        min_per_occurrence: delta.mother_min_per_occurrence ?? rec.time.min_per_occurrence,
        annual_hrs: delta.mother_annual_hrs ?? rec.time.annual_hrs,
        est_annual_usd: delta.mother_est_annual_usd ?? 0,
        household_cost_bearer: (rec.id === 'REC-178' ? 'joint_household' : 'self') as HouseholdCostBearer,
        condition_note: null,
        persona_note: delta.note,
      };
      return { profile: activated, deltaApplied: true, deltaNote: delta.note };
    }
    if (baseProfile !== null && delta.mother_annual_hrs !== undefined) {
      const adjusted: PersonaRecordProfile = {
        ...baseProfile,
        occurrences_per_yr: delta.mother_occurrences_per_yr ?? baseProfile.occurrences_per_yr,
        min_per_occurrence: delta.mother_min_per_occurrence ?? baseProfile.min_per_occurrence,
        annual_hrs: delta.mother_annual_hrs,
        est_annual_usd: delta.mother_est_annual_usd ?? baseProfile.est_annual_usd,
        applicability: delta.mother_applicability ?? baseProfile.applicability,
        role_focus: delta.mother_role_focus ?? baseProfile.role_focus,
        persona_note: `${baseProfile.persona_note} [Part-time mode: ${delta.note}]`,
      };
      return { profile: adjusted, deltaApplied: true, deltaNote: delta.note };
    }
  }

  if (persona === 'married-father' && baseProfile !== null) {
    const fatherHasChange =
      delta.father_annual_hrs !== undefined ||
      delta.father_est_annual_usd !== undefined ||
      rec.id === 'REC-178';
    if (fatherHasChange) {
      const adjusted: PersonaRecordProfile = {
        ...baseProfile,
        occurrences_per_yr: delta.father_occurrences_per_yr ?? baseProfile.occurrences_per_yr,
        min_per_occurrence: delta.father_min_per_occurrence ?? baseProfile.min_per_occurrence,
        annual_hrs: delta.father_annual_hrs ?? baseProfile.annual_hrs,
        est_annual_usd: delta.father_est_annual_usd ?? baseProfile.est_annual_usd,
        // REC-178 (IRS Form 2441) promotes from conditional -> universal when wife has earned income
        applicability: rec.id === 'REC-178' ? 'universal' : baseProfile.applicability,
        persona_note: `${baseProfile.persona_note} [Part-time spouse mode: ${delta.note}]`,
      };
      return { profile: adjusted, deltaApplied: true, deltaNote: delta.note };
    }
  }

  return { profile: baseProfile, deltaApplied: false, deltaNote: null };
}

/**
 * Returns every active federal directive for `(persona, motherWorkMode)` with all
 * hours, costs, applicability, triage tier, calendar group, and work-mode deltas
 * resolved to exact parity with `FAMILY_DATABASE.persona_summaries`.
 */
export function getRecommendationsForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): ResolvedRecommendation[] {
  const effectiveMode: MotherWorkMode =
    persona === 'married-father' || persona === 'married-mother' ? motherWorkMode : 'stay-at-home';
  const cacheKey = `${persona}:${effectiveMode}`;
  const cached = resolvedRecsCache.get(cacheKey);
  if (cached) return cached;

  const resolved: ResolvedRecommendation[] = [];
  for (const rec of ALL_FAMILY_RECOMMENDATIONS) {
    const { profile, deltaApplied, deltaNote } = resolveProfileForPersona(
      rec,
      persona,
      effectiveMode,
    );
    if (!profile) continue;

    resolved.push({
      ...rec,
      classification: {
        ...rec.classification,
        applicability: profile.applicability,
        condition: profile.condition_note ?? rec.classification.condition,
      },
      time: {
        ...rec.time,
        occurrences_per_yr: profile.occurrences_per_yr,
        min_per_occurrence: profile.min_per_occurrence,
        annual_hrs: profile.annual_hrs,
      },
      implications: {
        ...rec.implications,
        est_annual_usd: profile.est_annual_usd,
      },
      persona,
      motherWorkMode: effectiveMode,
      annual_hrs: profile.annual_hrs,
      occurrences_per_yr: profile.occurrences_per_yr,
      min_per_occurrence: profile.min_per_occurrence,
      est_annual_usd: profile.est_annual_usd,
      applicability: profile.applicability,
      role_focus: profile.role_focus,
      household_cost_bearer: profile.household_cost_bearer,
      persona_note: profile.persona_note,
      condition_note: profile.condition_note,
      triage_tier: rec.triage_tier,
      triage_tier_id: tierNumberToId(rec.triage_tier),
      calendar_group: cadenceToCalendarGroupId(rec.time.cadence),
      work_mode_delta_applied: deltaApplied,
      work_mode_delta_note: deltaNote,
    });
  }

  resolvedRecsCache.set(cacheKey, resolved);
  return resolved;
}

/**
 * Returns the exact pre-reconciled `PersonaSummaryStats` block from `FAMILY_DATABASE.persona_summaries`.
 */
export function getPersonaSummary(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): PersonaSummaryStats {
  if (persona === 'married-mother' && motherWorkMode === 'part-time') {
    return FAMILY_DATABASE.persona_summaries['married-mother-part-time'];
  }
  if (persona === 'married-father' && motherWorkMode === 'part-time') {
    return FAMILY_DATABASE.persona_summaries['married-father-with-part-time-wife'];
  }
  return FAMILY_DATABASE.persona_summaries[persona];
}

/**
 * Returns the exact de-duplicated combined married-couple summary (`stay-at-home` vs `part-time`).
 */
export function getCombinedHouseholdSummary(
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): CombinedHouseholdSummary {
  return motherWorkMode === 'part-time'
    ? FAMILY_DATABASE.persona_summaries.combined_married_household_part_time
    : FAMILY_DATABASE.persona_summaries.combined_married_household_sahm;
}

/**
 * Top waking time consumers for a persona (excludes REC-021 biological sleep).
 */
export function getTopTimeForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
  limit = 20,
): ResolvedRecommendation[] {
  return [...getRecommendationsForPersona(persona, motherWorkMode)]
    .filter((r) => r.time.mode !== 'biological_sleep')
    .sort((a, b) => b.annual_hrs - a.annual_hrs || a.id.localeCompare(b.id))
    .slice(0, limit);
}

/**
 * Top annual direct USD consumers for a persona (deterministic ascending REC-ID tie-break).
 */
export function getTopCostForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
  limit = 20,
): ResolvedRecommendation[] {
  return [...getRecommendationsForPersona(persona, motherWorkMode)]
    .sort((a, b) => b.est_annual_usd - a.est_annual_usd || a.id.localeCompare(b.id))
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Backwards-Compatible Single-Male Precomputed Pareto Lists (130-rec Parity)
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

/** All 18 Legally Binding Directives in original solo-male corpus (6 statutory + 12 regulatory conditional). */
export const LEGALLY_BINDING_RECS: RecommendationRecord[] = ALL_RECOMMENDATIONS.filter(
  (r) =>
    r.classification.binding_status === 'statutory_mandatory' ||
    r.classification.binding_status === 'regulatory_conditional_mandatory',
);

export function getLegallyBindingRecsForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): ResolvedRecommendation[] {
  return getRecommendationsForPersona(persona, motherWorkMode).filter(
    (r) =>
      r.classification.binding_status === 'statutory_mandatory' ||
      r.classification.binding_status === 'regulatory_conditional_mandatory',
  );
}

// ---------------------------------------------------------------------------
// Age-Bracket Profiles (Ages 40–64; Persona-Aware + Original Single-Male Parity)
// ---------------------------------------------------------------------------

const UNIVERSAL_RECS = ALL_RECOMMENDATIONS.filter(
  (r) => r.classification.applicability === 'universal',
);
const CONDITIONAL_RECS = ALL_RECOMMENDATIONS.filter(
  (r) => r.classification.applicability === 'conditional',
);

function sumWakingHrs(recs: Array<{ time: { mode: string; annual_hrs: number } }>): number {
  return round2(
    recs.reduce((acc, r) => acc + (r.time.mode === 'biological_sleep' ? 0 : r.time.annual_hrs), 0),
  );
}

function sumTotalHrs(recs: Array<{ time: { annual_hrs: number } }>): number {
  return round2(recs.reduce((acc, r) => acc + r.time.annual_hrs, 0));
}

function sumUsd(recs: Array<{ implications: { est_annual_usd: number } }>): number {
  return recs.reduce((acc, r) => acc + r.implications.est_annual_usd, 0);
}

const AGE_BRACKET_IDS: AgeBracketId[] = ['40-44', '45-49', '50-54', '55-59', '60-64'];

const MALE_AGE_BRACKET_NOTES: Record<
  AgeBracketId,
  {
    lifecycleTransition: string;
    soloNote: string;
    marriedNote: string;
  }
> = {
  '40-44': {
    lifecycleTransition: 'REC-020 (Hep B catch-up & childhood immunity check) active from age 40.',
    soloNote:
      'Year-1 baseline PCP blood draw bundles one-time HCV (REC-009), HIV (REC-010), Hep B triple panel (REC-035), and catch-up vaccines (REC-020).',
    marriedNote:
      'Year-1 adult PCP baseline overlaps with active elementary-child well visits (REC-137), NHTSA booster seat checks (REC-157), and 20-yr term life underwriting (REC-182).',
  },
  '45-49': {
    lifecycleTransition: 'REC-006 (Colorectal Cancer Screening) activates as USPSTF Grade B.',
    soloNote:
      'Age 45 Spike: Colonoscopy demands 12.00 unamortized hours (prep + procedure + post-sedation adult escort driver — rideshares legally refused).',
    marriedNote:
      'Age 45 Colonoscopy: Spousal Compliance Shield (REC-136) supplies built-in post-anesthesia escort driver, eliminating the solo rideshare refusal wall while youth sports/GDL prep ramps up.',
  },
  '50-54': {
    lifecycleTransition:
      'REC-018 (Shingrix 2-dose) & REC-019 (PCV20/21) activate; REC-006 upgrades Grade B → Grade A.',
    soloNote:
      'Age 50 Spike: 2-dose Shingrix + PCV20/21 add 1.50 unamortized clinical hours + 1–2 day reactogenicity; IRS 401(k)/IRA catch-up limits unlock under REC-098.',
    marriedNote:
      'Age 50 Spike: 2-dose Shingrix + PCV20/21 activate alongside IRS catch-up limits for both 401(k) (REC-098) and Spousal IRA ($16,000 combined under REC-179).',
  },
  '55-59': {
    lifecycleTransition: 'REC-014 (PSA shared decision-making) activates — PEAK MALE REGULATORY LOAD (5/5).',
    soloNote:
      'Age 55 Spike: Peak regulatory density (all 5 age_subset directives simultaneously active), second decennial colonoscopy due, and REC-024 dilated eye exams tighten to every 1–3 years.',
    marriedNote:
      'Age 55 Spike: Peak male regulatory density (5/5 age_subset active) plus $1,000/spouse HSA catch-up eligibility (REC-181) and second decennial colonoscopy.',
  },
  '60-64': {
    lifecycleTransition: 'REC-020 (Hep B universal catch-up) deactivates after age 59.',
    soloNote:
      'Final pre-Medicare bracket; REC-012 (Adult Anxiety Screening) exits at age 64 as age-65+ Medicare and geriatric protocols begin outside this corpus.',
    marriedNote:
      'Final pre-Medicare bracket; transition from minor-child 529 funding (REC-180) and teen GDL coaching (REC-158) toward spouse survivor-benefit (REC-185) and Medicare readiness.',
  },
};

const FEMALE_AGE_BRACKET_NOTES: Record<
  AgeBracketId,
  {
    lifecycleTransition: string;
    soloNote: string;
    marriedNote: string;
  }
> = {
  '40-44': {
    lifecycleTransition:
      'USPSTF Biennial Mammography (REC-131), Cervical Screening (REC-132), Well-Woman (REC-133) & Hep B (REC-020) all active from age 40.',
    soloNote:
      'Age 40 Baseline: USPSTF’s 2024 Grade B update starts routine biennial mammography at 40 alongside cervical screening (q3y/q5y) and 18 mg/day pre-50 iron protocol (REC-135) — all on solo W-2 PTO.',
    marriedNote:
      'Age 40 Baseline: Biennial mammography (REC-131) and annual Well-Woman care (REC-133) run concurrently with 2 children’s Bright Futures visits (REC-137) and biannual pediatric dental runs (REC-142).',
  },
  '45-49': {
    lifecycleTransition:
      'REC-006 (Colorectal Cancer Screening) activates as Grade B alongside universal mammography & perimenopause review (REC-133).',
    soloNote:
      'Age 45 Spike: Colonoscopy (12h + mandatory post-sedation adult escort) stacks atop biennial mammography and cervical checks with zero default spousal driver.',
    marriedNote:
      'Age 45 Spike: Spousal escort coverage (REC-136) resolves colonoscopy sedation transport while perimenopause/urinary-incontinence screening integrates into the annual Well-Woman visit (REC-133).',
  },
  '50-54': {
    lifecycleTransition:
      'PEAK FEMALE REGULATORY LOAD (5/5): REC-134 (Postmenopausal Osteoporosis / DXA), REC-018 (Shingrix) & REC-019 (PCV20/21) all activate at 50!',
    soloNote:
      'Age 50 Peak: Unlike males (who peak at 55), women hit maximum regulatory density at age 50 as USPSTF osteoporosis/DXA risk assessment (REC-134), Shingrix, PCV20/21, and calcium escalation (1,200 mg, REC-135) converge simultaneously.',
    marriedNote:
      'Age 50 Peak: Maximum 5/5 female age-subset density (REC-134 DXA + REC-006 + REC-018 + REC-019 + REC-020) coincides with Spousal IRA age-50 catch-up ($8,000/yr under REC-179) and adolescent high-school milestones.',
  },
  '55-59': {
    lifecycleTransition:
      'Sustained Peak Load (5/5 age_subset active): REC-134 DXA, REC-006, REC-018, REC-019 & REC-020 all remain active through 59.',
    soloNote:
      'Ages 55–59: Second decennial colonoscopy, biennial mammography, cervical screening, osteoporosis DXA follow-up, and tighter REC-024 dilated eye exams cluster on a solo PTO bank.',
    marriedNote:
      'Ages 55–59: Sustained 5/5 clinical stack plus separate-spouse age-55 HSA $1,000 catch-up (REC-181) and SSA spousal/widow survivor planning (REC-185).',
  },
  '60-64': {
    lifecycleTransition: 'REC-020 (Hep B universal catch-up) deactivates after age 59; REC-134 transitions toward universal 65+ DXA.',
    soloNote:
      'Final pre-Medicare bracket: cervical screening (REC-132) concludes after adequate negative history at age 65 as universal bone-density screening (65+) and Medicare protocols take over.',
    marriedNote:
      'Final pre-Medicare bracket: REC-132 cervical and REC-012 anxiety exit at 64–65 while REC-131 biennial mammography continues through age 74 alongside spousal retirement alignment.',
  },
};

const ageBracketsCache = new Map<string, AgeBracketProfile[]>();

/**
 * Returns all 5 age-bracket profiles (`40-44`..`60-64`) for `(persona, motherWorkMode)`,
 * pulling exact reconciled counts, hours, and USD from `FAMILY_DATABASE.persona_summaries`.
 */
export function getAgeBracketsForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): AgeBracketProfile[] {
  const effectiveMode: MotherWorkMode =
    persona === 'married-father' || persona === 'married-mother' ? motherWorkMode : 'stay-at-home';
  const cacheKey = `${persona}:${effectiveMode}`;
  const cached = ageBracketsCache.get(cacheKey);
  if (cached) return cached;

  const summary = getPersonaSummary(persona, effectiveMode);
  const isFemale = persona === 'single-female' || persona === 'married-mother';
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const sleepHrs = summary.overall_all_records.biological_sleep_annual_hrs;

  const profiles: AgeBracketProfile[] = AGE_BRACKET_IDS.map((bracketId) => {
    const raw = summary.age_brackets[bracketId];
    const notes = isFemale ? FEMALE_AGE_BRACKET_NOTES[bracketId] : MALE_AGE_BRACKET_NOTES[bracketId];
    return {
      id: bracketId,
      minAge: raw.min_age,
      maxAge: raw.max_age,
      activeAgeSubsetIds: [...raw.active_age_subset_ids],
      ageSubsetHrs: raw.age_subset_hrs,
      ageSubsetUsd: raw.age_subset_usd,
      baselineRecCount: raw.baseline_rec_count,
      baselineWakingHrs: raw.baseline_waking_hrs,
      baselineWakingHrsPerWeek: raw.baseline_waking_hrs_per_week,
      baselineTotalHrsInclSleep: round2(raw.baseline_waking_hrs + sleepHrs),
      baselineAnnualUsd: raw.baseline_annual_usd,
      fullRecCount: raw.full_rec_count,
      fullWakingHrs: raw.full_waking_hrs,
      fullAnnualUsd: raw.full_annual_usd,
      lifecycleTransition: notes.lifecycleTransition,
      unamortizedMilestoneNote: isMarried ? notes.marriedNote : notes.soloNote,
    };
  });

  ageBracketsCache.set(cacheKey, profiles);
  return profiles;
}

export function getAgeBracketForPersonaAndAge(
  persona: PersonaId,
  age: number,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): AgeBracketProfile {
  const brackets = getAgeBracketsForPersona(persona, motherWorkMode);
  const clamped = Math.max(40, Math.min(64, Math.round(age)));
  return brackets.find((b) => clamped >= b.minAge && clamped <= b.maxAge) ?? brackets[2];
}

// Preserve original single-male AGE_BRACKET_PROFILES & getAgeBracketForAge exports
export const AGE_BRACKET_PROFILES: AgeBracketProfile[] = getAgeBracketsForPersona('single-male');

export function getAgeBracketForAge(age: number): AgeBracketProfile {
  return getAgeBracketForPersonaAndAge('single-male', age);
}

// Keep reference to UNIVERSAL_RECS / CONDITIONAL_RECS unused warning clean via verification export
export const SOLO_UNIVERSAL_COUNT = UNIVERSAL_RECS.length;
export const SOLO_CONDITIONAL_COUNT = CONDITIONAL_RECS.length;

// ---------------------------------------------------------------------------
// 4-Tier Pragmatic Triage Framework (ALL 190 REC-IDs; Persona-Aware + 130-Rec Parity)
// ---------------------------------------------------------------------------

const TRIAGE_TIER_META: Record<
  TriageTierId,
  {
    tierNumber: 1 | 2 | 3 | 4;
    name: string;
    shortName: string;
    operationalMandate: string;
    executionRules: Record<'solo' | 'married-father' | 'married-mother', string>;
  }
> = {
  'tier-1': {
    tierNumber: 1,
    name: 'Tier 1: Non-Negotiable Mandates & Survival Controls',
    shortName: 'Survival & Law',
    operationalMandate:
      'Never Skip. 100% of statutory & conditional-regulatory laws + sudden-death, child-safety, incapacity, cyber-takeover & solvency walls.',
    executionRules: {
      solo: 'Execute First-Weekend Setup immediately for every solo-incapacity gap (REC-038 healthcare proxy, REC-097 durable financial POA/will, REC-075/079/080 break-glass vault escrow, REC-099 standalone LTD, REC-122 E911 address, REC-094 freezes, REC-090 IRS IP PIN, REC-064/065 interconnected alarms, REC-077 workshop tourniquet). Outsource steep second-story roof/ladder work.',
      'married-father':
        'Lock in the Family Protection Core on Weekend 1: $1M/$500k term life + umbrella (REC-182), minor-child guardianship wills & contingent trust (REC-183), shared Family Continuity Vault (REC-190), minor credit freezes (REC-153), COPPA/FIDO2 controls (REC-151/080), NHTSA booster/back-seat checks (REC-157), furniture/button-battery lockouts (REC-159/160), and MFJ tax/W-4 alignment (REC-177).',
      'married-mother':
        'Prioritize child physical safety & family continuity first: booster/school-bus safety (REC-157/168), family fire escape & school reunification plans (REC-163/164), pediatric acute-illness triage & Poison Help kit (REC-148/167), COPPA/online-predator safeguards (REC-151/152), shared Continuity Vault access (REC-190), and minor guardianship/ERISA spousal-consent verification (REC-183/184).',
    },
  },
  'tier-2': {
    tierNumber: 2,
    name: 'Tier 2: High-ROI Clinical & Asset Preservation',
    shortName: 'Clinical & Asset Shield',
    operationalMandate:
      'Bundle & Automate. All adult/women’s/pediatric preventive screenings & vaccines + major structural, K-12 rights, cyber & family-finance controls.',
    executionRules: {
      solo: 'Aggressive Bundling: collapse adult blood panels into one annual morning PCP+lab block and co-administer seasonal vaccines in one Saturday October pharmacy stop to slash PTO burn >60%. For REC-006 at age 45, use zero-escort stool FIT/sDNA-FIT alternatives when a weekday sedation driver is unavailable.',
      'married-father':
        'Leverage the Spousal Compliance Shield (REC-136) for clinical/contractor windows, automate Spousal IRA (REC-179), Family HSA (REC-181), and 529 deposits (REC-180), and batch annual FERPA opt-outs (REC-169), Bright Futures/vaccine logs (REC-137/138), and 4-person EOB audits (REC-187) into fixed seasonal calendar sprints.',
      'married-mother':
        'Co-schedule both kids’ Bright Futures physicals, vision/hearing checks, and CDC vaccines (REC-137/138/143) back-to-back in late summer before school forms are due; pair your annual Well-Woman visit (REC-133) with biennial mammography (REC-131) & cervical screening (REC-132), and automate monthly EOB/deductible tracking (REC-187).',
    },
  },
  'tier-3': {
    tierNumber: 3,
    name: 'Tier 3: Core Biological & Lifestyle Pillars',
    shortName: 'Habit-Stack Pillars',
    operationalMandate:
      '80/20 Habit-Stack (Do Not Execute Sequentially). Sleep (2,555h) + daily/weekly nutrition, fitness, youth sports/homework, social & hygiene pillars.',
    executionRules: {
      solo: 'Stack behaviors to reclaim ~6–8 hrs/wk: join a running/cycling club or league to satisfy REC-001/002 + REC-026 together; batch-cook twice weekly with freezer portions to cut REC-004/031 friction and spoilage; install a standing desk + auto-draining dehumidifier for ambient zero-willpower defaults.',
      'married-father':
        'Turn solo chores into stacked family rituals: bike/hike with kids to overlap REC-001/002 adult exercise with REC-144 youth 60-min activity and REC-026 social connection; run Sunday family batch-cooking for REC-004/146 lunches; set automated router bedtime cutoffs for REC-145/149.',
      'married-mother':
        'Protect maternal sanity & prevent OSG 48% parental burnout (REC-150): double-batch 4-person dinners into school-lunch containers (REC-004/146), carpool youth sports (REC-144), anchor a single 45-min family homework/reading block (REC-171), and guard non-negotiable personal exercise (REC-001/002) and sleep (REC-021).',
    },
  },
  'tier-4': {
    tierNumber: 4,
    name: 'Tier 4: Diminishing-Return & Voluntary Civic',
    shortName: 'Automate or Opt-In',
    operationalMandate:
      'Automate Once, Batch, or Opt-In Selectively. Micro-monitoring digests, school surveys, drop-off errands & voluntary civic participation.',
    executionRules: {
      solo: 'Convert recurring nag-tasks into one-time setups (smart thermostat REC-058, air-sealing REC-057, OrganDonor.gov REC-039, OptOutPrescreen REC-085) and push alerts (AirNow REC-045, Recalls.gov REC-072). Treat voting, volunteering, and blood donation as values-driven choices.',
      'married-father':
        'Convert recurring micro-checks into automated alerts (AirNow REC-045, Recalls.gov REC-072, FCC streaming PIN locks REC-156) and treat PTA/school-board attendance (REC-176), ESSA/PPRA reviews (REC-170), and civic volunteering (REC-126) as deliberate seasonal choices.',
      'married-mother':
        'Automate school cafeteria auto-reload & menu checks (REC-174), set FCC streaming PIN profiles once (REC-156), and drop guilt around voluntary PTA/classroom hours (REC-176) — especially when toggling into 20h/wk part-time work.',
    },
  },
};

const triageTiersCache = new Map<string, TriageTierGroup[]>();

/**
 * Returns the exact 4-tier triage breakdown covering 100% of active directives for
 * `(persona, motherWorkMode)`, reconciled 100.00% with `persona_summaries[key].triage_tiers`.
 */
export function getTriageTiersForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): TriageTierGroup[] {
  const effectiveMode: MotherWorkMode =
    persona === 'married-father' || persona === 'married-mother' ? motherWorkMode : 'stay-at-home';
  const cacheKey = `${persona}:${effectiveMode}`;
  const cached = triageTiersCache.get(cacheKey);
  if (cached) return cached;

  const recs = getRecommendationsForPersona(persona, effectiveMode);
  const summary = getPersonaSummary(persona, effectiveMode);
  const totalWaking = summary.overall_all_records.waking_annual_hrs;
  const ruleKey: 'solo' | 'married-father' | 'married-mother' =
    persona === 'married-father'
      ? 'married-father'
      : persona === 'married-mother'
        ? 'married-mother'
        : 'solo';

  const tierIds: TriageTierId[] = ['tier-1', 'tier-2', 'tier-3', 'tier-4'];
  const groups: TriageTierGroup[] = tierIds.map((tierId) => {
    const meta = TRIAGE_TIER_META[tierId];
    const allTierRecs = recs.filter((r) => r.triage_tier === meta.tierNumber);
    const baseTierRecs = allTierRecs.filter((r) => r.applicability !== 'conditional');
    const wakingHrsAll = sumWakingHrs(allTierRecs);
    const wakingHrsBaseline = sumWakingHrs(baseTierRecs);
    const sleepHrs = round2(sumTotalHrs(allTierRecs) - wakingHrsAll);

    return {
      id: tierId,
      tierNumber: meta.tierNumber,
      name: meta.name,
      shortName: meta.shortName,
      operationalMandate: meta.operationalMandate,
      soloExecutionRule: meta.executionRules[ruleKey],
      recIds: allTierRecs.map((r) => r.id),
      recordCountAll: allTierRecs.length,
      recordCountBaseline: baseTierRecs.length,
      wakingHrsAll,
      wakingHrsBaseline,
      wakingHrsPerWeekAll: round2(wakingHrsAll / 52),
      wakingHrsPerWeekBaseline: round2(wakingHrsBaseline / 52),
      annualUsdAll: sumUsd(allTierRecs),
      annualUsdBaseline: sumUsd(baseTierRecs),
      pctOfWakingTime: totalWaking > 0 ? round2((wakingHrsAll / totalWaking) * 100) : 0,
      ...(sleepHrs > 0 ? { includesSleepHrs: sleepHrs } : {}),
    };
  });

  triageTiersCache.set(cacheKey, groups);
  return groups;
}

export const TRIAGE_TIERS: TriageTierGroup[] = getTriageTiersForPersona('single-male');

/** Maps ALL 190 REC-IDs (`REC-001`..`REC-190`) to their TriageTierId (`tier-1`..`tier-4`). */
export const REC_TO_TRIAGE_TIER: Record<string, TriageTierId> = Object.fromEntries(
  ALL_FAMILY_RECOMMENDATIONS.map((rec) => [rec.id, tierNumberToId(rec.triage_tier)] as const),
);

export function getTriageTierForRec(
  recId: string,
  persona: PersonaId = 'single-male',
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): TriageTierGroup | undefined {
  const tierId = REC_TO_TRIAGE_TIER[recId.trim().toUpperCase()];
  if (!tierId) return undefined;
  const tiers = getTriageTiersForPersona(persona, motherWorkMode);
  return tiers.find((t) => t.id === tierId);
}

// ---------------------------------------------------------------------------
// Master Compliance Calendar (ALL 190 REC-IDs; 8 Horizons; Persona-Aware + 130-Rec Parity)
// ---------------------------------------------------------------------------

const MASTER_CALENDAR_SPECS: Array<{
  id: CalendarGroupId;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  title: string;
  cadencesIncluded: Cadence[];
  summaryTemplate: (count: number, wakingHrs: number, usd: number) => string;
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
    summaryTemplate: (count, wakingHrs) =>
      `${count} daily obligations generating ${wakingHrs.toFixed(2)} waking hrs/yr plus 2,555h biological sleep.`,
    subGroups: [
      {
        id: 'daily-sleep-hygiene',
        label: 'Sleep & Morning/Evening Hygiene',
        anchorTiming: 'Every Morning & Night',
        recIds: ['REC-021', 'REC-022', 'REC-025', 'REC-135'],
      },
      {
        id: 'daily-workday-mobility',
        label: 'Workday, Commute & School Transit Safety',
        anchorTiming: 'Workday Desk, Commute & School Drop-Off',
        recIds: ['REC-003', 'REC-107', 'REC-157', 'REC-168'],
      },
      {
        id: 'daily-nutrition-social',
        label: 'Nutrition, Food Safety & Social Connection',
        anchorTiming: 'Meals & Evening Connection',
        recIds: ['REC-004', 'REC-031', 'REC-146', 'REC-026'],
      },
      {
        id: 'daily-youth-routines',
        label: 'Pediatric Sleep, Homework, Oral Care & Media Curfews',
        anchorTiming: 'After-School & Bedtime',
        recIds: ['REC-145', 'REC-147', 'REC-171', 'REC-149'],
      },
    ],
  },
  {
    id: 'weekly',
    code: 'B',
    title: 'Weekly Rhythm',
    cadencesIncluded: ['weekly'],
    summaryTemplate: (count, wakingHrs) =>
      `${count} weekly routines totaling ${wakingHrs.toFixed(2)} waking hrs/yr — led by adult fitness, youth sports & home/yard care.`,
    subGroups: [
      {
        id: 'weekly-training',
        label: 'Physical Training & Youth Sports (Stack w/ Social)',
        anchorTiming: '5× Aerobic / 2× Strength / Youth 60-Min',
        recIds: ['REC-001', 'REC-002', 'REC-144'],
      },
      {
        id: 'weekly-awareness',
        label: 'Behavioral, Media, Burnout & Environmental Awareness',
        anchorTiming: 'Continuous Weekly Checkpoints',
        recIds: ['REC-027', 'REC-028', 'REC-037', 'REC-150', 'REC-084', 'REC-115', 'REC-045', 'REC-162'],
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
    title: 'Monthly "First-Sunday Ops Sprint"',
    cadencesIncluded: ['monthly'],
    summaryTemplate: (count, wakingHrs) =>
      `${count} monthly checks (${wakingHrs.toFixed(2)} hrs/yr) combining life safety, cyber/COPPA patching, child safety, and cash-flow/EOB audits.`,
    subGroups: [
      {
        id: 'monthly-life-safety',
        label: 'Life Safety, Child Gear & Mechanical',
        anchorTiming: '1st Sunday · Walk the House & Garage',
        recIds: ['REC-064', 'REC-065', 'REC-067', 'REC-068', 'REC-062', 'REC-055', 'REC-108', 'REC-161', 'REC-166'],
      },
      {
        id: 'monthly-cyber',
        label: 'Cyber, COPPA & Youth Digital Safety',
        anchorTiming: '1st Sunday · Desk, Devices & Air-Gapped SSD',
        recIds: ['REC-079', 'REC-081', 'REC-083', 'REC-072', 'REC-151', 'REC-152', 'REC-154'],
      },
      {
        id: 'monthly-finance-home',
        label: 'Financial, Health EOBs, School & Home Stewardship',
        anchorTiming: '1st Sunday · Ledger, School Portal & Yard',
        recIds: ['REC-092', 'REC-103', 'REC-187', 'REC-174', 'REC-176', 'REC-040', 'REC-034', 'REC-054'],
      },
    ],
  },
  {
    id: 'quarterly',
    code: 'D',
    title: 'Quarterly Cadence — Jan / Apr / Jul / Oct',
    cadencesIncluded: ['quarterly'],
    summaryTemplate: (count, wakingHrs) =>
      `${count} quarterly directives (${wakingHrs.toFixed(2)} hrs/yr) anchoring credit pulls, HSA/Pub 523 vaults, child-hazard locks, and GDL coaching.`,
    subGroups: [
      {
        id: 'quarterly-credit-cyber',
        label: 'Credit, Tax Basis, Family HSA & Cyber',
        anchorTiming: 'Q1 / Q2 / Q3 / Q4',
        recIds: ['REC-093', 'REC-089', 'REC-181', 'REC-080'],
      },
      {
        id: 'quarterly-property',
        label: 'Property, Child Hazard Locks, Firearms & Teen GDL',
        anchorTiming: 'Seasonal Quarter Turns',
        recIds: ['REC-032', 'REC-052', 'REC-116', 'REC-069', 'REC-129', 'REC-158', 'REC-160', 'REC-165'],
      },
      {
        id: 'quarterly-ergo-civic',
        label: 'Ergonomics, Streaming PINs & Civic Participation',
        anchorTiming: 'Quarterly Review',
        recIds: ['REC-104', 'REC-156', 'REC-126'],
      },
    ],
  },
  {
    id: 'biannual',
    code: 'E',
    title: 'Spring & Fall Seasonal Anchor — DST Clocks',
    cadencesIncluded: ['biannual'],
    summaryTemplate: (count, wakingHrs) =>
      `${count} biannual directives (${wakingHrs.toFixed(2)} hrs/yr) anchored to Daylight Saving clock changes and school-semester transitions.`,
    subGroups: [
      {
        id: 'biannual-clinical-civic',
        label: 'Clinical Dental, Spousal Escort, School & Childcare',
        anchorTiming: 'Spring & Fall Semesters',
        recIds: ['REC-023', 'REC-136', 'REC-142', 'REC-172', 'REC-175', 'REC-039', 'REC-030'],
      },
      {
        id: 'biannual-envelope',
        label: 'Home Envelope, Water, Child Anchoring & Yard',
        anchorTiming: 'Spring Thaw & Pre-Freeze Fall',
        recIds: ['REC-060', 'REC-061', 'REC-050', 'REC-058', 'REC-059', 'REC-159', 'REC-033', 'REC-048'],
      },
      {
        id: 'biannual-emergency-security',
        label: 'Emergency Drills, Reunification, 529s & Continuity Vault',
        anchorTiming: 'Clock-Change Kit, Fire Drill & Vault Audit',
        recIds: [
          'REC-073',
          'REC-074',
          'REC-163',
          'REC-164',
          'REC-180',
          'REC-190',
          'REC-082',
          'REC-085',
          'REC-109',
          'REC-119',
          'REC-120',
        ],
      },
    ],
  },
  {
    id: 'annual',
    code: 'F',
    title: 'Annual Month-Anchored Calendar',
    cadencesIncluded: ['annual'],
    summaryTemplate: (count, wakingHrs, usd) =>
      `${count} annual directives (${wakingHrs.toFixed(2)} hrs/yr, $${usd.toLocaleString()}/yr) across MFJ taxes, insurance, clinical physicals, K-12 rights & estate reviews.`,
    subGroups: [
      {
        id: 'annual-jan-feb',
        label: 'January–February (Tax Identity, Minor Freezes & Account Defense)',
        anchorTiming: 'Jan–Feb',
        recIds: ['REC-090', 'REC-094', 'REC-153', 'REC-101', 'REC-186', 'REC-122'],
      },
      {
        id: 'annual-mar-apr',
        label: 'March–April (Tax Filing, MFJ/CTC/Form 2441, Spousal IRA & Spring Testing)',
        anchorTiming: 'Mar–Apr (Apr 15 Deadline)',
        recIds: [
          'REC-088',
          'REC-177',
          'REC-178',
          'REC-179',
          'REC-091',
          'REC-075',
          'REC-102',
          'REC-095',
          'REC-046',
          'REC-043',
        ],
      },
      {
        id: 'annual-may-jul',
        label: 'May–July (Mid-Year Water, Utility, Insurance, Survivor & First Aid)',
        anchorTiming: 'May–Jul (Jul 1 CCR)',
        recIds: ['REC-042', 'REC-078', 'REC-096', 'REC-056', 'REC-076', 'REC-112', 'REC-167', 'REC-185'],
      },
      {
        id: 'annual-aug-oct',
        label: 'August–October (Bundled Adult/Pediatric Clinical, K-12 Forms & Open Enrollment)',
        anchorTiming: 'Aug–Oct Peak Window',
        recIds: [
          'REC-005',
          'REC-011',
          'REC-012',
          'REC-013',
          'REC-015',
          'REC-016',
          'REC-133',
          'REC-137',
          'REC-138',
          'REC-139',
          'REC-140',
          'REC-141',
          'REC-143',
          'REC-169',
          'REC-170',
          'REC-066',
          'REC-057',
          'REC-099',
          'REC-182',
          'REC-098',
          'REC-100',
          'REC-106',
        ],
      },
      {
        id: 'annual-nov-dec',
        label: 'November–December (Civic, Guardianship Wills & ERISA Spousal Consent)',
        anchorTiming: 'Nov–Dec',
        recIds: ['REC-125', 'REC-097', 'REC-183', 'REC-184'],
      },
    ],
  },
  {
    id: 'multi-year-one-time',
    code: 'G',
    title: 'Multi-Year, One-Time & Age-Milestone Triggers',
    cadencesIncluded: ['multi_year', 'one_time'],
    summaryTemplate: (count, wakingHrs) =>
      `${count} multi-year & milestone directives (${wakingHrs.toFixed(2)} amortized hrs/yr) hiding unamortized spikes like colonoscopy, mammography/DXA, Shingrix & 5-yr minor passports.`,
    subGroups: [
      {
        id: 'multi-age40-onetime',
        label: 'Age 40 Baseline & Women’s Preventive Screening Cycles',
        anchorTiming: 'Year-1 Baseline + Biennial / 3–5 Yr Cycles',
        recIds: ['REC-009', 'REC-010', 'REC-035', 'REC-020', 'REC-131', 'REC-132'],
      },
      {
        id: 'multi-age45-55-milestones',
        label: 'Age 45 / 50 / 55 Milestone Activations',
        anchorTiming: 'Ages 45, 50 & 55',
        recIds: ['REC-006', 'REC-018', 'REC-019', 'REC-134', 'REC-014'],
      },
      {
        id: 'multi-recurring-cycles',
        label: 'Recurring Multi-Year Home, Civic & Family Legal Cycles (2–10 Years)',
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
          'REC-155',
          'REC-188',
          'REC-189',
        ],
      },
    ],
  },
  {
    id: 'event-driven',
    code: 'H',
    title: 'Event-Driven Triggers',
    cadencesIncluded: ['event_driven'],
    summaryTemplate: (count, wakingHrs) =>
      `${count} trigger-activated legal, medical & safety rules (${wakingHrs.toFixed(2)} hrs/yr) spanning 811 digging, renovations, pediatric illness triage, IDEA/504 rights & jury summonses.`,
    subGroups: [
      {
        id: 'event-dig-remodel',
        label: 'Before Digging, Remodeling or Hiring',
        anchorTiming: 'Project-Activated Triggers',
        recIds: ['REC-111', 'REC-130', 'REC-118', 'REC-047', 'REC-053', 'REC-117'],
      },
      {
        id: 'event-pediatric-education',
        label: 'Pediatric Acute Illness & K-12 Civil Rights Triggers',
        anchorTiming: 'Illness / School-Accommodation Triggered',
        recIds: ['REC-148', 'REC-173'],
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

const calendarGroupsCache = new Map<string, CalendarCadenceGroup[]>();

/**
 * Returns the exact 8 operational cadence groups (`A`..`H`) covering 100% of active
 * directives for `(persona, motherWorkMode)`.
 */
export function getCalendarGroupsForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): CalendarCadenceGroup[] {
  const effectiveMode: MotherWorkMode =
    persona === 'married-father' || persona === 'married-mother' ? motherWorkMode : 'stay-at-home';
  const cacheKey = `${persona}:${effectiveMode}`;
  const cached = calendarGroupsCache.get(cacheKey);
  if (cached) return cached;

  const activeRecs = getRecommendationsForPersona(persona, effectiveMode);
  const activeMap = new Map(activeRecs.map((r) => [r.id, r]));

  const groups: CalendarCadenceGroup[] = MASTER_CALENDAR_SPECS.map((spec) => {
    const filteredSubGroups = spec.subGroups
      .map((sg) => ({
        ...sg,
        recIds: sg.recIds.filter((id) => activeMap.has(id)),
      }))
      .filter((sg) => sg.recIds.length > 0);

    const recIds = filteredSubGroups.flatMap((sg) => sg.recIds);
    const recs = recIds.map((id) => activeMap.get(id)!);
    const wakingHrs = sumWakingHrs(recs);
    const totalHrs = sumTotalHrs(recs);
    const usd = sumUsd(recs);

    return {
      id: spec.id,
      code: spec.code,
      title: spec.title,
      cadencesIncluded: spec.cadencesIncluded,
      summary: spec.summaryTemplate(recs.length, wakingHrs, usd),
      recIds,
      subGroups: filteredSubGroups,
      recordCount: recs.length,
      wakingHrs,
      totalHrsIncludingSleep: totalHrs,
      annualUsd: usd,
    };
  });

  calendarGroupsCache.set(cacheKey, groups);
  return groups;
}

export const MASTER_CALENDAR_GROUPS: CalendarCadenceGroup[] =
  getCalendarGroupsForPersona('single-male');

/** Maps ALL 190 REC-IDs (`REC-001`..`REC-190`) to their CalendarGroupId. */
export const REC_TO_CALENDAR_GROUP: Record<string, CalendarGroupId> = Object.fromEntries(
  ALL_FAMILY_RECOMMENDATIONS.map((rec) => [rec.id, cadenceToCalendarGroupId(rec.time.cadence)] as const),
);

// ---------------------------------------------------------------------------
// 6 First-Person Domestic Compliance Tool Slots (Persona-Tailored CS-Inspired Loadout)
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

const PERSONA_TOOL_SLOTS: Record<PersonaId, ToolSlotMeta[]> = {
  'single-male': TOOL_SLOTS,
  'single-female': [
    {
      slot: 1,
      shortName: 'THERM / IRON',
      fullName: 'Thermal Probe & Midlife Micronutrient Kit',
      tagline: '165°F food safety, 18 mg iron (pre-50) / 1,200 mg calcium (50+) & batch ledger',
      roomAnchor: 'Kitchen Counter',
      primaryChapter: 'act-2-kitchen',
      accentHex: '#f59e0b',
      featuredRecIds: ['REC-004', 'REC-031', 'REC-135', 'REC-049'],
      hudActionHint: '[1] Equip Thermal Probe & Iron/Calcium Ledger',
    },
    TOOL_SLOTS[1],
    TOOL_SLOTS[2],
    TOOL_SLOTS[3],
    {
      slot: 5,
      shortName: 'WELL-WOMAN',
      fullName: 'BI-RADS Screening Binder & Solo Proxy Vault',
      tagline: 'Mammography 40+, cervical q3y/q5y, DXA 50+, healthcare proxy & solo 1040',
      roomAnchor: 'Clinic Folder & Fireproof Safe',
      primaryChapter: 'act-5-clinic',
      accentHex: '#a78bfa',
      featuredRecIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-038', 'REC-097'],
      hudActionHint: '[5] Equip Screening Binder & Solo Proxy Folder',
    },
    TOOL_SLOTS[5],
  ],
  'married-father': [
    {
      slot: 1,
      shortName: 'THERM / LUNCH',
      fullName: 'Family Thermal Probe & Cold-Chain Lunch Kit',
      tagline: '4-person $13.2k whole-food budget, packed-lunch ice packs & 165°F checks',
      roomAnchor: 'Family Kitchen Island',
      primaryChapter: 'act-2-kitchen',
      accentHex: '#f59e0b',
      featuredRecIds: ['REC-004', 'REC-031', 'REC-146', 'REC-144'],
      hudActionHint: '[1] Equip Family Thermal Probe & Cold-Chain Kit',
    },
    {
      slot: 2,
      shortName: 'RADON / ANCHOR',
      fullName: 'Radon Monitor, Furniture Anchors & Battery Locks',
      tagline: '4.0 pCi/L radon, STURDY anti-tip straps, Reese’s Law lockouts & gun safe',
      roomAnchor: 'Utility Room & Kids’ Bedrooms',
      primaryChapter: 'act-3-gauntlet',
      accentHex: '#10b981',
      featuredRecIds: ['REC-041', 'REC-055', 'REC-159', 'REC-160', 'REC-165'],
      hudActionHint: '[2] Equip Radon Sensor & Child-Safety Anchor Kit',
    },
    {
      slot: 3,
      shortName: 'BOOSTER / DRILL',
      fullName: 'NHTSA Booster Gauge & Family Fire Escape Plan',
      tagline: '4’9” booster belt fit, teen GDL contract, interconnected alarms & 2-way egress',
      roomAnchor: 'Garage, Minivan & Hallway',
      primaryChapter: 'act-3-gauntlet',
      accentHex: '#ef4444',
      featuredRecIds: ['REC-157', 'REC-158', 'REC-164', 'REC-064', 'REC-065'],
      hudActionHint: '[3] Equip Booster Gauge & Family Egress Kit',
    },
    {
      slot: 4,
      shortName: 'COPPA / FIDO2',
      fullName: 'COPPA Router Lock, Minor Freezes & Shared Vault',
      tagline: 'FIDO2 passkeys, <13 COPPA locks, minor SSN freezes & Family Continuity Vault',
      roomAnchor: 'Home Office & Network Rack',
      primaryChapter: 'act-4-office',
      accentHex: '#38bdf8',
      featuredRecIds: ['REC-151', 'REC-152', 'REC-153', 'REC-079', 'REC-080', 'REC-190'],
      hudActionHint: '[4] Equip COPPA Lock & Family Continuity Vault',
    },
    {
      slot: 5,
      shortName: 'MFJ / LIFE+529',
      fullName: 'MFJ 1040, Term Life Policy & 529 Estate Binder',
      tagline: 'Schedule 8812 CTC, Spousal IRA, Family HSA, $1M/$500k life & guardianship will',
      roomAnchor: 'Home Office & Fireproof Safe',
      primaryChapter: 'act-4-office',
      accentHex: '#a78bfa',
      featuredRecIds: ['REC-177', 'REC-179', 'REC-180', 'REC-181', 'REC-182', 'REC-183'],
      hudActionHint: '[5] Equip MFJ Tax, Term Life & 529 Estate Binder',
    },
    {
      slot: 6,
      shortName: '811 / REUNIFY',
      fullName: '811 Locate Flags, Reunification Go-Bag & Concussion Card',
      tagline: 'School pickup registry, HEADS UP youth sports card, USCG life jackets & 811',
      roomAnchor: 'Backyard, Sideline & Garage',
      primaryChapter: 'act-6-radar',
      accentHex: '#fb923c',
      featuredRecIds: ['REC-163', 'REC-166', 'REC-167', 'REC-111', 'REC-116', 'REC-060'],
      hudActionHint: '[6] Equip 811 Flags & Family Reunification Kit',
    },
  ],
  'married-mother': [
    {
      slot: 1,
      shortName: '4P MEAL / LUNCH',
      fullName: '4-Person Scratch Meal Planner & School Lunch Kit',
      tagline: '425.8h/yr whole-food cooking, NSLP audits, ice-pack lunches & iron/calcium',
      roomAnchor: 'Family Kitchen Command Center',
      primaryChapter: 'act-2-kitchen',
      accentHex: '#f59e0b',
      featuredRecIds: ['REC-004', 'REC-146', 'REC-031', 'REC-135', 'REC-174'],
      hudActionHint: '[1] Equip 4-Person Meal Planner & Lunch Kit',
    },
    {
      slot: 2,
      shortName: 'STUDY / MEDIA',
      fullName: 'Homework Timer, Family Media Plan & COPPA Console',
      tagline: 'Daily reading/homework, OSG ≤3h screen curfews, bedtime locks & PTA portal',
      roomAnchor: 'Dining Table & Study Desk',
      primaryChapter: 'act-3-gauntlet',
      accentHex: '#10b981',
      featuredRecIds: ['REC-171', 'REC-149', 'REC-150', 'REC-151', 'REC-172'],
      hudActionHint: '[2] Equip Homework Timer & Family Media Console',
    },
    {
      slot: 3,
      shortName: 'PED / FIRST-AID',
      fullName: 'Pediatric Triage Kit, Vaccine Log & Poison Help Card',
      tagline: 'Bright Futures visits, CDC vaccine logs, weight-based OTC dosing & dental sealants',
      roomAnchor: 'Medicine Cabinet & Clinic Bag',
      primaryChapter: 'act-5-clinic',
      accentHex: '#ef4444',
      featuredRecIds: ['REC-137', 'REC-138', 'REC-142', 'REC-148', 'REC-167'],
      hudActionHint: '[3] Equip Pediatric Triage & Vaccine Logbook',
    },
    {
      slot: 4,
      shortName: 'WOMAN / EOB',
      fullName: 'Well-Woman Screening Folder & 4-Person EOB Tracker',
      tagline: 'Mammography 40+, cervical q3y/q5y, DXA 50+, family deductible & No Surprises appeals',
      roomAnchor: 'Home Desk & Clinic Corridor',
      primaryChapter: 'act-5-clinic',
      accentHex: '#38bdf8',
      featuredRecIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-187'],
      hudActionHint: '[4] Equip Well-Woman & 4-Person EOB Ledger',
    },
    {
      slot: 5,
      shortName: 'VAULT / IRA',
      fullName: 'Family Continuity Vault, Spousal IRA & Consent File',
      tagline: 'Shared password manager, Spousal IRA, 529s, ERISA spousal consent & minor passports',
      roomAnchor: 'Home Office & Fireproof Safe',
      primaryChapter: 'act-4-office',
      accentHex: '#a78bfa',
      featuredRecIds: ['REC-190', 'REC-179', 'REC-180', 'REC-183', 'REC-185', 'REC-188'],
      hudActionHint: '[5] Equip Family Continuity Vault & Spousal IRA',
    },
    {
      slot: 6,
      shortName: 'ROUTE / DRILL',
      fullName: 'Safe-Route Bus Checklist, Reunification & Water Watcher',
      tagline: 'Booster checks, school pickup registry, USFA fire escape drills & camp vetting',
      roomAnchor: 'Mudroom, Carpool Lane & Yard',
      primaryChapter: 'act-6-radar',
      accentHex: '#fb923c',
      featuredRecIds: ['REC-157', 'REC-163', 'REC-164', 'REC-166', 'REC-168', 'REC-175'],
      hudActionHint: '[6] Equip Safe-Route & Family Drill Checklist',
    },
  ],
};

export function getToolSlotsForPersona(persona: PersonaId): ToolSlotMeta[] {
  return PERSONA_TOOL_SLOTS[persona];
}

export const TOOL_SLOT_MAP: Record<ToolSlotId, ToolSlotMeta> = Object.fromEntries(
  TOOL_SLOTS.map((t) => [t.slot, t]),
) as Record<ToolSlotId, ToolSlotMeta>;

// ---------------------------------------------------------------------------
// 7 Narrative Chapters & Persona-Tailored HUD Progression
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
    progressRange: [0.44, 0.6],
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
    progressRange: [0.6, 0.74],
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

const chaptersCache = new Map<string, ChapterMeta[]>();

/**
 * Returns 7 tailored chapters for `(persona, motherWorkMode)` with persona-authentic
 * titles, rooms, timestamps, featured REC-IDs, and dynamically reconciled HUD presets.
 */
export function getChaptersForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): ChapterMeta[] {
  if (persona === 'single-male') return CHAPTERS;

  const effectiveMode: MotherWorkMode =
    persona === 'married-father' || persona === 'married-mother' ? motherWorkMode : 'stay-at-home';
  const cacheKey = `${persona}:${effectiveMode}`;
  const cached = chaptersCache.get(cacheKey);
  if (cached) return cached;

  const summary = getPersonaSummary(persona, effectiveMode);
  const tiers = getTriageTiersForPersona(persona, effectiveMode);
  const totalWaking = summary.overall_all_records.waking_annual_hrs;
  const totalUsd =
    summary.breadwinner_household_funding?.full_household_funded_all_usd ??
    summary.overall_all_records.est_annual_usd;
  const ptoDaysTotal = summary.pto_daytime_exposure.all_records.grand_total_true_daytime_8h_pto_days;
  const t12Hrs = round2(tiers[0].wakingHrsAll + tiers[1].wakingHrsAll);
  const t12Recs = tiers[0].recordCountAll + tiers[1].recordCountAll;
  const t12Wk = round2(t12Hrs / 52);
  const t12Usd = tiers[0].annualUsdAll + tiers[1].annualUsdAll;

  const defaultScenario = getIncomeScenario(
    getDefaultIncomeScenarioForPersona(persona, effectiveMode),
  );
  const basePostMortgage = defaultScenario.postMortgageCashFlowUsd;
  const dedupOffset = persona === 'single-female' ? 3000 : 3700;
  const basePtoBank = persona === 'married-mother' && effectiveMode === 'stay-at-home' ? 14.0 : 14.0;

  const mkHud = (
    fracHrs: number,
    fracUsd: number,
    ptoBurnFrac: number,
    mentalLoadPct: number,
    activeRoom: string,
    timeOfDay: string,
    dayOfYear: number,
    age: number,
    override?: { hrs?: number; usd?: number },
  ) => {
    const hrs = override?.hrs ?? round2(totalWaking * fracHrs);
    const usd = override?.usd ?? Math.round(totalUsd * fracUsd);
    const dedupSpend = Math.max(0, usd - Math.round(dedupOffset * (fracUsd > 0.5 ? 1 : 0)));
    return {
      wakingHrsRemaining: round2(6205 - hrs),
      complianceHrsSpent: hrs,
      annualUsdSpent: usd,
      postMortgageCashLeft: Math.round(basePostMortgage - dedupSpend),
      ptoDaysLeft: Math.round(Math.max(0, basePtoBank - ptoDaysTotal * ptoBurnFrac) * 10) / 10,
      mentalLoadPct,
      activeRoom,
      timeOfDay,
      dayOfYear,
      age,
    };
  };

  let chapters: ChapterMeta[];

  if (persona === 'married-father') {
    const isPt = effectiveMode === 'part-time';
    chapters = [
      {
        id: 'act-1-awakening',
        actNumber: 1,
        shortTitle: '05:45 Family Wake',
        title: 'Act I — 5:45 AM in a 4-Person House',
        subtitle: `One Breadwinner, 185 Federal Directives, and ${isPt ? '29.32' : '27.53'} Waking Hours a Week`,
        roomLabel: 'MASTER BEDROOM · 05:45 ROLL CALL',
        timeOfDay: '05:45 AM',
        dayOfYear: 1,
        defaultTool: 3,
        progressRange: [0.0, 0.14],
        featuredRecIds: ['REC-021', 'REC-145', 'REC-064', 'REC-164', 'REC-001', 'REC-026'],
        hudPreset: mkHud(0, 0, 0, 18, 'MASTER BEDROOM · 05:45 ROLL CALL', '05:45 AM', 1, 48),
      },
      {
        id: 'act-2-kitchen',
        actNumber: 2,
        shortTitle: '$13.2k Family Table',
        title: 'Act II — $13,200 in Whole Foods, School Lunches, and Youth Sports Transit',
        subtitle: isPt
          ? 'Part-Time Wife Mode Shifts +83 Hrs/Yr of Weeknight Cooking & School Lunches Onto Dad'
          : 'How a Stay-at-Home Spouse Absorbs 85% of Cooking While Groceries Triple to $13,200/Yr',
        roomLabel: 'FAMILY KITCHEN · 4-PERSON LOGISTICS',
        timeOfDay: '06:30 AM',
        dayOfYear: 42,
        defaultTool: 1,
        progressRange: [0.14, 0.28],
        featuredRecIds: ['REC-004', 'REC-031', 'REC-146', 'REC-144', 'REC-168', 'REC-171'],
        hudPreset: mkHud(0.28, 0.36, 0.05, 42, 'FAMILY KITCHEN · 4-PERSON LOGISTICS', '06:30 AM', 42, 48),
      },
      {
        id: 'act-3-gauntlet',
        actNumber: 3,
        shortTitle: 'Child-Safe Gauntlet',
        title: 'Act III — Boosters, Button Batteries, Radon & Two Ways Out',
        subtitle: 'Why 46% of Car Seats Are Misused and Home Maintenance Doubles as Child Survival',
        roomLabel: 'GARAGE & HALLWAY · CHILD-SAFE OPS',
        timeOfDay: '09:00 AM',
        dayOfYear: 105,
        defaultTool: 2,
        progressRange: [0.28, 0.44],
        featuredRecIds: [
          'REC-157',
          'REC-158',
          'REC-159',
          'REC-160',
          'REC-164',
          'REC-165',
          'REC-041',
          'REC-055',
          'REC-064',
          'REC-065',
        ],
        hudPreset: mkHud(0.5, 0.52, 0.28, 64, 'GARAGE & HALLWAY · CHILD-SAFE OPS', '09:00 AM', 105, 48),
      },
      {
        id: 'act-4-office',
        actNumber: 4,
        shortTitle: 'MFJ Tax vs. Reality',
        title: 'Act IV — The $7,437 Tax Shield vs. $37,006 in 4-Person Compliance',
        subtitle: isPt
          ? 'How a $22,984 Part-Time Spouse Stays in the 12% MFJ Bracket and Rescues Cash Flow'
          : 'KFF $6,296 Health, Term Life, 529s, COPPA, Minor Credit Freezes & Single-Earner Insolvency',
        roomLabel: 'HOME OFFICE · FAMILY CFO & CISO',
        timeOfDay: '08:15 PM',
        dayOfYear: 165,
        defaultTool: 5,
        progressRange: [0.44, 0.6],
        featuredRecIds: [
          'REC-177',
          'REC-178',
          'REC-179',
          'REC-180',
          'REC-181',
          'REC-182',
          'REC-183',
          'REC-151',
          'REC-153',
          'REC-190',
          'REC-099',
        ],
        hudPreset: mkHud(0.72, 0.86, 0.45, 86, 'HOME OFFICE · FAMILY CFO & CISO', '08:15 PM', 165, 48),
      },
      {
        id: 'act-5-clinic',
        actNumber: 5,
        shortTitle: 'Spousal Shield & PTO',
        title: 'Act V — The Spousal Compliance Shield vs. 18 Family Appointments',
        subtitle: 'Built-In Sedation Escorts, Bright Futures Visits, Adolescent Screening & Age 55 Peak',
        roomLabel: 'CLINIC & SCHOOL · SCHEDULE MATRIX',
        timeOfDay: '02:30 PM',
        dayOfYear: 238,
        defaultTool: 4,
        progressRange: [0.6, 0.74],
        featuredRecIds: [
          'REC-136',
          'REC-137',
          'REC-138',
          'REC-139',
          'REC-142',
          'REC-172',
          'REC-006',
          'REC-014',
          'REC-018',
        ],
        hudPreset: mkHud(0.86, 0.94, 0.82, 92, 'CLINIC & SCHOOL · SCHEDULE MATRIX', '02:30 PM', 238, 55),
      },
      {
        id: 'act-6-radar',
        actNumber: 6,
        shortTitle: 'Collisions & Odds',
        title: 'Act VI — 14 Agency Collisions, OSG Burnout & 1 in 108.9 Billion Odds',
        subtitle: 'When Youth Sleep, Screen Curfews, Backyard Rules & Single-Earner Budgets Collide',
        roomLabel: 'BACKYARD & SIDELINE · FAMILY RADAR',
        timeOfDay: '05:10 PM',
        dayOfYear: 302,
        defaultTool: 6,
        progressRange: [0.74, 0.88],
        featuredRecIds: [
          'REC-149',
          'REC-150',
          'REC-163',
          'REC-166',
          'REC-167',
          'REC-111',
          'REC-116',
          'REC-188',
          'REC-189',
        ],
        hudPreset: mkHud(1.0, 1.0, 1.0, 99, 'BACKYARD & SIDELINE · FAMILY RADAR', '05:10 PM', 302, 55),
      },
      {
        id: 'act-7-survival',
        actNumber: 7,
        shortTitle: `${t12Wk}h Family Shield`,
        title: `Act VII — The Family Survival Blueprint: ${t12Recs} Directives in ${t12Wk} Hrs/Wk`,
        subtitle: 'Locking Down Child Safety, Term Life, Guardianship & Taxes Without Losing Your Family',
        roomLabel: 'LIVING ROOM · FAMILY TRIAGE CONSOLE',
        timeOfDay: '09:30 PM',
        dayOfYear: 365,
        defaultTool: 5,
        progressRange: [0.88, 1.0],
        featuredRecIds: ['REC-182', 'REC-183', 'REC-190', 'REC-157', 'REC-153', 'REC-177', 'REC-001', 'REC-150'],
        hudPreset: mkHud(0, 0.55, 0.45, 32, 'LIVING ROOM · FAMILY TRIAGE CONSOLE', '09:30 PM', 365, 48, {
          hrs: t12Hrs,
          usd: t12Usd,
        }),
      },
    ];
  } else if (persona === 'married-mother') {
    const isPt = effectiveMode === 'part-time';
    chapters = [
      {
        id: 'act-1-awakening',
        actNumber: 1,
        shortTitle: '06:00 Command',
        title: 'Act I — 6:00 AM: Running a 4-Person Federal Compliance Operation',
        subtitle: isPt
          ? '164 Directives, 31.04 Compliance Hrs/Wk + 20 Hrs/Wk Paid Work + 2,081h Secondary Care'
          : '159 Directives, 32.92 Compliance Hrs/Wk & 2,081 Hours of Always-On Secondary Childcare',
        roomLabel: 'FAMILY HALLWAY · 06:00 LAUNCH',
        timeOfDay: '06:00 AM',
        dayOfYear: 1,
        defaultTool: 1,
        progressRange: [0.0, 0.14],
        featuredRecIds: ['REC-021', 'REC-145', 'REC-147', 'REC-135', 'REC-168', 'REC-026'],
        hudPreset: mkHud(0, 0, 0, 22, 'FAMILY HALLWAY · 06:00 LAUNCH', '06:00 AM', 1, 46),
      },
      {
        id: 'act-2-kitchen',
        actNumber: 2,
        shortTitle: '85% Kitchen Load',
        title: 'Act II — 426 Hours at the Stove, Cold-Chain Lunches & NSLP Audits',
        subtitle: isPt
          ? 'Compressing 4-Person Scratch Nutrition Into Part-Time Bandwidth (-113h/Yr Rebalance)'
          : 'Why Federal Dietary Guidelines Lean Directly on Unpaid Maternal Kitchen Production',
        roomLabel: 'KITCHEN COMMAND · 4-PERSON PREP',
        timeOfDay: '07:00 AM',
        dayOfYear: 42,
        defaultTool: 1,
        progressRange: [0.14, 0.28],
        featuredRecIds: ['REC-004', 'REC-031', 'REC-146', 'REC-174', 'REC-135', 'REC-049'],
        hudPreset: mkHud(0.32, 0.4, 0.08, 48, 'KITCHEN COMMAND · 4-PERSON PREP', '07:00 AM', 42, 46),
      },
      {
        id: 'act-3-gauntlet',
        actNumber: 3,
        shortTitle: 'Homework & Screens',
        title: 'Act III — Homework Supervision, OSG Screen Curfews & COPPA Lockdowns',
        subtitle: 'Policing 4.8-Hr/Day Teen Social Media, School Portals & Home Child-Safety Drills',
        roomLabel: 'DINING TABLE · STUDY & MEDIA OPS',
        timeOfDay: '04:00 PM',
        dayOfYear: 105,
        defaultTool: 2,
        progressRange: [0.28, 0.44],
        featuredRecIds: [
          'REC-171',
          'REC-149',
          'REC-151',
          'REC-152',
          'REC-154',
          'REC-159',
          'REC-160',
          'REC-164',
          'REC-172',
        ],
        hudPreset: mkHud(0.54, 0.56, 0.35, 70, 'DINING TABLE · STUDY & MEDIA OPS', '04:00 PM', 105, 46),
      },
      {
        id: 'act-4-office',
        actNumber: 4,
        shortTitle: 'Continuity & Cash',
        title: 'Act IV — Spousal IRA, 4-Person EOBs, Form 2441 & The Continuity Vault',
        subtitle: isPt
          ? 'The +$17,548 Net Paycheck in the 12% MFJ Bracket — Plus After-School Care & W-4 Audits'
          : 'Why Zero-Income SAHMs Need ERISA Spousal Consent, Term Life & Shared Password Access',
        roomLabel: 'HOME DESK · FAMILY COO LEDGER',
        timeOfDay: '01:15 PM',
        dayOfYear: 165,
        defaultTool: 5,
        progressRange: [0.44, 0.6],
        featuredRecIds: [
          'REC-179',
          'REC-180',
          'REC-183',
          'REC-184',
          'REC-185',
          'REC-187',
          'REC-190',
          'REC-177',
          'REC-178',
          'REC-103',
        ],
        hudPreset: mkHud(0.72, 0.88, 0.58, 84, 'HOME DESK · FAMILY COO LEDGER', '01:15 PM', 165, 46),
      },
      {
        id: 'act-5-clinic',
        actNumber: 5,
        shortTitle: '4-Person Clinics',
        title: 'Act V — 48 Daytime Hours: Pediatric Visits, Mammography 40+ & Age-50 DXA',
        subtitle: 'Executing Bright Futures, Vaccines, Dental & Your Own Well-Woman Peak at Age 50',
        roomLabel: 'CLINIC CORRIDOR · 4-PERSON CARE',
        timeOfDay: '10:30 AM',
        dayOfYear: 238,
        defaultTool: 3,
        progressRange: [0.6, 0.74],
        featuredRecIds: [
          'REC-131',
          'REC-132',
          'REC-133',
          'REC-134',
          'REC-136',
          'REC-137',
          'REC-138',
          'REC-142',
          'REC-143',
          'REC-148',
        ],
        hudPreset: mkHud(0.88, 0.96, 0.88, 93, 'CLINIC CORRIDOR · 4-PERSON CARE', '10:30 AM', 238, 50),
      },
      {
        id: 'act-6-radar',
        actNumber: 6,
        shortTitle: 'Parents Under Pressure',
        title: 'Act VI — 48% Overwhelmed, -420 Hrs Leisure & 14 Structural Collisions',
        subtitle: 'The U.S. Surgeon General Warning on Caregiver Burnout vs. Unbounded Federal Directives',
        roomLabel: 'CARPOOL & PORCH · BURNOUT RADAR',
        timeOfDay: '05:30 PM',
        dayOfYear: 302,
        defaultTool: 6,
        progressRange: [0.74, 0.88],
        featuredRecIds: [
          'REC-150',
          'REC-144',
          'REC-163',
          'REC-166',
          'REC-167',
          'REC-175',
          'REC-176',
          'REC-188',
          'REC-037',
        ],
        hudPreset: mkHud(1.0, 1.0, 1.0, 99, 'CARPOOL & PORCH · BURNOUT RADAR', '05:30 PM', 302, 50),
      },
      {
        id: 'act-7-survival',
        actNumber: 7,
        shortTitle: `${t12Wk}h Care Shield`,
        title: `Act VII — The Maternal Survival Blueprint: ${t12Recs} Directives in ${t12Wk} Hrs/Wk`,
        subtitle: 'Batching Clinics, Protecting Personal Sleep & Exercise, and Dropping Tier 4 Guilt',
        roomLabel: 'LIVING ROOM · HOUSEHOLD TRIAGE',
        timeOfDay: '09:15 PM',
        dayOfYear: 365,
        defaultTool: 4,
        progressRange: [0.88, 1.0],
        featuredRecIds: ['REC-131', 'REC-133', 'REC-137', 'REC-150', 'REC-157', 'REC-190', 'REC-001', 'REC-021'],
        hudPreset: mkHud(0, 0.55, 0.45, 30, 'LIVING ROOM · HOUSEHOLD TRIAGE', '09:15 PM', 365, 46, {
          hrs: t12Hrs,
          usd: t12Usd,
        }),
      },
    ];
  } else {
    // single-female
    chapters = [
      {
        id: 'act-1-awakening',
        actNumber: 1,
        shortTitle: '06:00 Solo Start',
        title: 'Act I — 6:00 AM: 134 Directives on One 79.5% Paycheck',
        subtitle: 'The 8,760-Hour Year and the Single Female Homeowner Double Penalty',
        roomLabel: 'BEDROOM · 65°F SOLO BASELINE',
        timeOfDay: '06:00 AM',
        dayOfYear: 1,
        defaultTool: 3,
        progressRange: [0.0, 0.14],
        featuredRecIds: ['REC-021', 'REC-022', 'REC-135', 'REC-064', 'REC-001', 'REC-026'],
        hudPreset: mkHud(0, 0, 0, 14, 'BEDROOM · 65°F SOLO BASELINE', '06:00 AM', 1, 48),
      },
      {
        id: 'act-2-kitchen',
        actNumber: 2,
        shortTitle: 'Kitchen & Iron/Ca',
        title: 'Act II — 165°F, 18 mg Iron, 1,200 mg Calcium & Solo Batch Cooking',
        subtitle: 'Whole-Food Nutrition ($3,600–$3,820/Yr) Meets Midlife Micronutrient Shifts',
        roomLabel: 'KITCHEN · THERMAL & NUTRITION',
        timeOfDay: '06:45 AM',
        dayOfYear: 42,
        defaultTool: 1,
        progressRange: [0.14, 0.28],
        featuredRecIds: ['REC-004', 'REC-031', 'REC-135', 'REC-049', 'REC-001', 'REC-002'],
        hudPreset: mkHud(0.29, 0.25, 0.0, 36, 'KITCHEN · THERMAL & NUTRITION', '06:45 AM', 42, 48),
      },
      {
        id: 'act-3-gauntlet',
        actNumber: 3,
        shortTitle: 'House Gauntlet',
        title: 'Act III — First Sunday: Solo Radon, Ladders, Contractors & Alarms',
        subtitle: '100% of Residential Mechanical & Exterior Maintenance Without a Domestic Partner',
        roomLabel: 'UTILITY & HALLWAY · SOLO OPS',
        timeOfDay: '09:15 AM',
        dayOfYear: 105,
        defaultTool: 2,
        progressRange: [0.28, 0.44],
        featuredRecIds: ['REC-041', 'REC-044', 'REC-055', 'REC-056', 'REC-060', 'REC-064', 'REC-065', 'REC-070', 'REC-077'],
        hudPreset: mkHud(0.5, 0.48, 0.25, 60, 'UTILITY & HALLWAY · SOLO OPS', '09:15 AM', 105, 48),
      },
      {
        id: 'act-4-office',
        actNumber: 4,
        shortTitle: '49.3% Cash Squeeze',
        title: 'Act IV — The Home Office: 41.5%–49.3% of Post-Mortgage Cash Gone',
        subtitle: 'Paying 100% of Solo Housing ($24,420) on $60,632 Median Earnings (-34.7% Margin Gap)',
        roomLabel: 'HOME OFFICE · SOLO CFO/CISO',
        timeOfDay: '07:30 PM',
        dayOfYear: 165,
        defaultTool: 4,
        progressRange: [0.44, 0.6],
        featuredRecIds: ['REC-078', 'REC-079', 'REC-080', 'REC-088', 'REC-090', 'REC-092', 'REC-094', 'REC-096', 'REC-097', 'REC-099'],
        hudPreset: mkHud(0.71, 0.84, 0.4, 83, 'HOME OFFICE · SOLO CFO/CISO', '07:30 PM', 165, 48),
      },
      {
        id: 'act-5-clinic',
        actNumber: 5,
        shortTitle: 'Age-40 & Age-50 Peak',
        title: 'Act V — Mammography at 40, DXA at 50 & Zero Built-In Sedation Escort',
        subtitle: 'Why Single Women Carry +2.03 Extra Clinical PTO Hours & Hit Peak Density 5 Years Earlier',
        roomLabel: 'CLINIC CORRIDOR · WOMEN’S PEAK',
        timeOfDay: '02:15 PM',
        dayOfYear: 238,
        defaultTool: 5,
        progressRange: [0.6, 0.74],
        featuredRecIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-006', 'REC-018', 'REC-019', 'REC-023', 'REC-038'],
        hudPreset: mkHud(0.87, 0.93, 0.86, 92, 'CLINIC CORRIDOR · WOMEN’S PEAK', '02:15 PM', 238, 50),
      },
      {
        id: 'act-6-radar',
        actNumber: 6,
        shortTitle: 'Collisions & Odds',
        title: 'Act VI — Backyard Rules, 8 Agency Collisions & Vanishing Joint Odds',
        subtitle: 'Zero-Knowledge Lockdown vs. Solo Incapacity Proxy, Radon vs. Air-Sealing & Yard Laws',
        roomLabel: 'BACKYARD & PORCH · LEGAL RADAR',
        timeOfDay: '04:40 PM',
        dayOfYear: 302,
        defaultTool: 6,
        progressRange: [0.74, 0.88],
        featuredRecIds: ['REC-033', 'REC-034', 'REC-053', 'REC-054', 'REC-111', 'REC-116', 'REC-117', 'REC-128'],
        hudPreset: mkHud(1.0, 1.0, 1.0, 98, 'BACKYARD & PORCH · LEGAL RADAR', '04:40 PM', 302, 50),
      },
      {
        id: 'act-7-survival',
        actNumber: 7,
        shortTitle: `${t12Wk}h Escape Hatch`,
        title: `Act VII — The Solo Survival Blueprint: ${t12Recs} Directives in ${t12Wk} Hrs/Wk`,
        subtitle: 'Bundling Women’s & Adult Screenings, Securing Solo Proxies & Protecting Tight Cash Flow',
        roomLabel: 'LIVING ROOM · TRIAGE CONSOLE',
        timeOfDay: '09:30 PM',
        dayOfYear: 365,
        defaultTool: 5,
        progressRange: [0.88, 1.0],
        featuredRecIds: ['REC-038', 'REC-097', 'REC-131', 'REC-132', 'REC-064', 'REC-090', 'REC-094', 'REC-001'],
        hudPreset: mkHud(0, 0.66, 0.45, 29, 'LIVING ROOM · TRIAGE CONSOLE', '09:30 PM', 365, 48, {
          hrs: t12Hrs,
          usd: t12Usd,
        }),
      },
    ];
  }

  chaptersCache.set(cacheKey, chapters);
  return chapters;
}

export function getChapterMapForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): Record<ChapterId, ChapterMeta> {
  const list = getChaptersForPersona(persona, motherWorkMode);
  return Object.fromEntries(list.map((c) => [c.id, c])) as Record<ChapterId, ChapterMeta>;
}

// ---------------------------------------------------------------------------
// 14 Verifiable Interagency Contradictions (8 Original Solo/Universal + 6 New Family)
// ---------------------------------------------------------------------------

export interface InteragencyContradiction extends ContradictionItem {}

const ALL_FOUR: PersonaId[] = ['married-father', 'single-male', 'married-mother', 'single-female'];
const SOLO_BOTH: PersonaId[] = ['single-male', 'single-female'];
const MARRIED_BOTH: PersonaId[] = ['married-father', 'married-mother'];

export const ALL_CONTRADICTIONS: ContradictionItem[] = [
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
    personas: ALL_FOUR,
    scope: 'universal',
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
      'Saving 10–15% for retirement plus a 3–6 mo emergency fund and 1–2% home repair sinking fund collides directly with $13,451–$15,313/yr solo (or $37,006/yr family) compliance spending.',
    personas: ALL_FOUR,
    scope: 'universal',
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
      'Home upkeep rules assume vigorous DIY ladder, roof, and yard labor—precisely where solo middle-aged homeowners lead severe TBI/amputation trauma and trigger EPA/code bans.',
    personas: ['single-male', 'single-female', 'married-father'],
    scope: 'solo',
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
    personas: SOLO_BOTH,
    scope: 'solo',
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
      'Batch-cooking is the only viable time strategy for scratch meals, yet FSIS mandates discarding cooked leftovers at 3–4 days while EPA urges cutting food & packaging waste.',
    personas: ALL_FOUR,
    scope: 'universal',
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
    personas: ['single-male', 'single-female', 'married-father'],
    scope: 'universal',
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
    personas: ALL_FOUR,
    scope: 'universal',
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
      'Candid EHR alcohol documentation can jeopardize standalone LTD underwriting essential for single earners, while FTC privacy advice collides with biometric ID.me/Login.gov federal portals.',
    personas: ['single-male', 'single-female', 'married-father'],
    scope: 'solo',
  },
  // -------------------------------------------------------------------------
  // 6 New Verifiable Family / Spousal / Parenting Agency Collisions
  // -------------------------------------------------------------------------
  {
    id: 'conflict-9-osg-burnout-vs-60hr-stack',
    number: 9,
    title: 'Surgeon General “Parents Under Pressure” vs. The 60.45-Hr/Wk Family Compliance Stack',
    leftAgencies: 'U.S. Surgeon General / CDC / NHLBI',
    rightAgencies: 'USDA / ODPHP / ED / DOL / CPSC',
    leftRecIds: ['REC-150', 'REC-021', 'REC-145'],
    rightRecIds: ['REC-004', 'REC-144', 'REC-171', 'REC-146', 'REC-187'],
    summary:
      'The Surgeon General warns that 48% of parents are overwhelmed most days (41% too stressed to function), yet federal agencies jointly assign 3,143.26 waking compliance hrs/yr (60.45 hrs/wk) atop paid work and 3,651 hrs of secondary childcare.',
    personas: MARRIED_BOTH,
    scope: 'family',
  },
  {
    id: 'conflict-10-4p-groceries-vs-insolvency',
    number: 10,
    title: '4-Person Whole-Food ($13.2k) & Protection Mandates vs. Single-Earner Cash Insolvency',
    leftAgencies: 'USDA CNPP / HHS / LIMRA / FEMA',
    rightAgencies: 'IRS / SEC / Treasury FLEC / CFPB',
    leftRecIds: ['REC-004', 'REC-099', 'REC-182', 'REC-146', 'REC-174'],
    rightRecIds: ['REC-179', 'REC-180', 'REC-181', 'REC-092'],
    summary:
      'Executing USDA 4-person scratch meals ($13.2k), KFF family health ($6.3k–$7.4k), and term life ($1.4k–$2.1k) alongside Spousal IRA ($7k), Family HSA ($8.55k), and 529 college plans consumes 98.4%–106.5% of post-housing cash on a median $76,284 breadwinner salary.',
    personas: MARRIED_BOTH,
    scope: 'family',
  },
  {
    id: 'conflict-11-form2441-vs-parttime-squeeze',
    number: 11,
    title: 'IRS Form 2441 Earned-Income Lock vs. Part-Time Care Costs & Father PTO Rebound',
    leftAgencies: 'IRS (Form 2441 / Pub 503 / MFJ W-4)',
    rightAgencies: 'HHS ChildCare.gov / Bright Futures / USDA',
    leftRecIds: ['REC-178', 'REC-177', 'REC-179'],
    rightRecIds: ['REC-175', 'REC-137', 'REC-142', 'REC-004', 'REC-055'],
    summary:
      'The IRS locks stay-at-home mothers out of the Dependent Care Credit & DCFSA; toggling to 20h/wk work unlocks Form 2441 and +$17,548 net cash, yet adds +$1,980 in care/ergo outlays and rebounds +93.00 hrs/yr and +3.75 daytime PTO hrs onto the father.',
    personas: MARRIED_BOTH,
    scope: 'family',
  },
  {
    id: 'conflict-12-youth-screens-vs-k12-portals',
    number: 12,
    title: 'OSG Youth Screen Curfews & COPPA Lockouts vs. K-12 Cloud Homework & Portals',
    leftAgencies: 'U.S. Surgeon General / FTC COPPA / FBI / FCC',
    rightAgencies: 'Dept. of Education / Local K-12 Districts / CDC Sleep',
    leftRecIds: ['REC-149', 'REC-151', 'REC-152', 'REC-156'],
    rightRecIds: ['REC-171', 'REC-172', 'REC-169', 'REC-145'],
    summary:
      'OSG, FTC, and FBI urge device-free evenings, strict <13 COPPA consent lockouts, and ≤3h/day limits, yet K-12 schools require nightly Chromebook cloud portals, third-party ed-tech logins, and online assignments that collide directly with 8–10h teen sleep floors.',
    personas: MARRIED_BOTH,
    scope: 'family',
  },
  {
    id: 'conflict-13-lockdown-vs-spousal-continuity',
    number: 13,
    title: 'Individual Cyber/Passport Lockdowns vs. Dual-Spouse & Guardian Emergency Continuity',
    leftAgencies: 'CISA / FTC Minor Freeze / DOS Two-Parent Rule',
    rightAgencies: 'CFPB / FEMA Ready Kids / DOL ERISA',
    leftRecIds: ['REC-079', 'REC-080', 'REC-153', 'REC-188'],
    rightRecIds: ['REC-190', 'REC-183', 'REC-184', 'REC-163'],
    summary:
      'Hardware FIDO2 keys, individual password vaults, 3-bureau minor freezes, and two-parent DS-3053 passport rules harden against fraud/abduction, yet strand a surviving spouse or backup guardian unless an actively synced Family Continuity Vault is maintained.',
    personas: MARRIED_BOTH,
    scope: 'family',
  },
  {
    id: 'conflict-14-youth-sports-vs-pediatric-sleep',
    number: 14,
    title: 'Youth 60-Min Daily Activity & Swim/Sports vs. Pediatric Sleep & Teen GDL Limits',
    leftAgencies: 'ODPHP / CDC HEADS UP / CPSC Water Safety',
    rightAgencies: 'CDC/AASM Pediatric Sleep / NHTSA GDL / ED Homework',
    leftRecIds: ['REC-144', 'REC-166', 'REC-167'],
    rightRecIds: ['REC-145', 'REC-157', 'REC-158', 'REC-171'],
    summary:
      'Facilitating 60 min/day of youth physical activity plus formal swim and concussion-monitored sports demands 195 combined parent hours/yr of evening transit—directly colliding with daily homework, 9–12h/8–10h youth sleep targets (only 23.2% of teens compliant), and teen driving curfews.',
    personas: MARRIED_BOTH,
    scope: 'family',
  },
];

/** Backwards-compatible original 8 solo interagency contradictions. */
export const INTERAGENCY_CONTRADICTIONS: InteragencyContradiction[] = ALL_CONTRADICTIONS.slice(0, 8);

/** Returns all verifiable interagency contradictions relevant to the active persona. */
export function getContradictionsForPersona(persona: PersonaId): ContradictionItem[] {
  return ALL_CONTRADICTIONS.filter((c) => c.personas.includes(persona));
}

// ---------------------------------------------------------------------------
// Structural Channels: Solo Penalty vs. Single Female Double Penalty vs. Family Shield/Shock
// ---------------------------------------------------------------------------

export const SOLO_AND_FAMILY_CHANNELS: SoloOrFamilyChannel[] = [
  {
    id: 'channel-solo-pto-contractor',
    number: 1,
    title: 'Zero Daytime Delegation (Contractor & Clinic PTO Bleed)',
    scope: 'solo',
    personas: SOLO_BOTH,
    headlineMetric: '4–6+ real PTO days/yr (57%–86% of 7-day sick bank)',
    summary:
      'Solo homeowners cannot delegate 4-hour HVAC, chimney, or septic wait windows or weekday clinic slots; every home service event directly cannibalizes W-2 PTO.',
    recIds: ['REC-055', 'REC-066', 'REC-023', 'REC-006'],
    citationId: 'bench-bls-ncs-leave-2025',
  },
  {
    id: 'channel-solo-escort-incapacity',
    number: 2,
    title: 'No Default Legal Spouse (Sedation Escort & Incapacity Cliff)',
    scope: 'solo',
    personas: SOLO_BOTH,
    headlineMetric: '12h colonoscopy + 0 default legal proxy',
    summary:
      'Surgical centers refuse rideshares after sedation (REC-006), while lacking a default spouse leaves medical decisions and mortgage autopay frozen during incapacity without pre-built proxies.',
    recIds: ['REC-006', 'REC-038', 'REC-097', 'REC-099'],
    citationId: 'bench-health-affairs-advance-dir',
  },
  {
    id: 'channel-female-double-penalty',
    number: 3,
    title: 'Single Female Double Penalty (79.5% Wages × 100% Solo Costs + Extra Clinical Load)',
    scope: 'female-solo',
    personas: ['single-female'],
    headlineMetric: '-34.7% discretionary margin ($18,669 vs. $28,590)',
    summary:
      'Median FT women 45–54 earn $60,632 (79.5% of male peers) while paying 100% of solo mortgaged housing ($24,420) and absorbing +2.03 extra daytime clinical hours for mammography (40+), cervical, well-woman & age-50 DXA screenings.',
    recIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-096', 'REC-099'],
    citationId: 'bench-family-bls-earnings-cex',
  },
  {
    id: 'channel-family-cost-explosion',
    number: 4,
    title: 'Same-Salary Family Cost Explosion (2.2×–3.6× Larger Than MFJ Tax Shield)',
    scope: 'family',
    personas: MARRIED_BOTH,
    headlineMetric: '+$16,043–$26,575 costs vs. -$7,437 tax cut',
    summary:
      'Marrying and raising 2 kids on the same $76,284 salary slashes federal tax 86.2%, yet 4-person USDA groceries (3.1×), KFF family health (4.6×), term life ($2,076), and CEX family housing ($34,952) overwhelm the tax shield.',
    recIds: ['REC-004', 'REC-099', 'REC-182', 'REC-177', 'REC-180'],
    citationId: 'bench-family-irs-mfj-obbba',
  },
  {
    id: 'channel-spousal-compliance-shield',
    number: 5,
    title: 'The Spousal Compliance Shield vs. Maternal Burnout Cliff',
    scope: 'family',
    personas: MARRIED_BOTH,
    headlineMetric: '77.8% unpaid domestic share · 48% parental overwhelm',
    summary:
      'A stay-at-home or part-time mother absorbs 70%–85% of weekday pediatric/contractor windows and 85.4% of family cooking—shielding the breadwinner’s PTO bank at the cost of 32.9h/wk compliance, 2,081h secondary care, and acute OSG burnout risk.',
    recIds: ['REC-136', 'REC-150', 'REC-004', 'REC-137', 'REC-171'],
    citationId: 'bench-family-osg-parents-2024',
  },
  {
    id: 'channel-15-earner-sweet-spot',
    number: 6,
    title: 'The 1.5-Earner Tax Sweet Spot (Part-Time Mother Toggle)',
    scope: 'family',
    personas: MARRIED_BOTH,
    headlineMetric: '+$17,548/yr net cash (23.65% total wedge in 12% bracket)',
    summary:
      'Adding a $22,984 part-time mother stays 100% below the $123,500 MFJ 12% cliff, nearly tripling residual cash flow in CEX housing ($9,453 → $27,001) and unlocking Form 2441 while transferring +93h/yr onto the father.',
    recIds: ['REC-178', 'REC-175', 'REC-177', 'REC-004', 'REC-103'],
    citationId: 'bench-family-irs-mfj-obbba',
  },
];

export function getChannelsForPersona(persona: PersonaId): SoloOrFamilyChannel[] {
  return SOLO_AND_FAMILY_CHANNELS.filter((ch) => ch.personas.includes(persona));
}

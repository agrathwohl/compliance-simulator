/**
 * Shared TypeScript contracts for the Federal Compliance interactive story app.
 * Matches `data/federal-recommendations-db.json` (version 2026.12.07, 130 records) 100%,
 * plus citation, chapter, tool-slot, triage, calendar, and HUD state types.
 */

export type BodyType =
  | 'executive_department'
  | 'executive_subagency'
  | 'independent_agency'
  | 'federal_advisory_committee'
  | 'interagency_joint_program'
  | 'surgeon_general_office'
  | 'judicial_or_statutory_commission';

export type RecommendationType =
  | 'daily_health_behavior'
  | 'clinical_preventive_screening'
  | 'immunization'
  | 'nutrition_and_food_safety'
  | 'home_mechanical_maintenance'
  | 'home_structural_maintenance'
  | 'environmental_testing_and_stewardship'
  | 'life_safety_and_fire_prevention'
  | 'emergency_preparedness'
  | 'cybersecurity_and_digital_hygiene'
  | 'personal_finance_and_insurance'
  | 'statutory_compliance_and_recordkeeping'
  | 'transportation_and_utility_safety'
  | 'occupational_and_diy_safety'
  | 'media_and_information_consumption'
  | 'social_and_civic_participation'
  | 'land_use_and_permitting';

export type BindingStatus =
  | 'statutory_mandatory'
  | 'regulatory_conditional_mandatory'
  | 'uspstf_grade_A'
  | 'uspstf_grade_B'
  | 'uspstf_grade_C_shared_decision'
  | 'advisory_committee_standard'
  | 'surgeon_general_advisory'
  | 'agency_best_practice_guideline';

export type ExecutionMode =
  | 'active_self'
  | 'biological_sleep'
  | 'clinical_or_office_visit'
  | 'contractor_or_service_visit'
  | 'habitual_integrated';

export type ConcernCategory =
  | 'health_physical'
  | 'health_mental_and_cognitive'
  | 'nutrition_and_hydration'
  | 'food_and_drug_safety'
  | 'safety_fire_and_life'
  | 'safety_injury_and_ergonomics'
  | 'home_infrastructure'
  | 'energy_and_hvac'
  | 'water_and_plumbing'
  | 'environment_and_hazmat'
  | 'landscaping_and_wildlife'
  | 'emergency_preparedness'
  | 'finance_tax_and_credit'
  | 'insurance_and_estate'
  | 'cybersecurity_and_privacy'
  | 'media_and_information_consumption'
  | 'social_and_civic'
  | 'zoning_permitting_and_property_law'
  | 'transportation_and_mobility';

export type Applicability = 'universal' | 'age_subset' | 'conditional';

export type Cadence =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'biannual'
  | 'annual'
  | 'multi_year'
  | 'one_time'
  | 'event_driven';

export type CostTier =
  | 'high'
  | 'moderate'
  | 'low'
  | 'aca_preventive_zero_copay'
  | 'none';

export interface DatabaseMetadata {
  title: string;
  version: string;
  audit_date: string;
  jurisdiction: string;
  record_count: number;
  time_calculation_formula: string;
}

export interface AuditedExclusion {
  domain: string;
  issuing_entity: string;
  exclusion_reason: string;
}

export interface TargetPersonaAuditProfile {
  sex: string;
  age_range_years: [number, number];
  marital_and_household_status: string;
  housing_tenure: string;
  health_status: string;
  employment_status: string;
  audited_exclusions: AuditedExclusion[];
}

export interface ControlledVocabularies {
  body_types: BodyType[];
  recommendation_types: RecommendationType[];
  binding_statuses: BindingStatus[];
  execution_modes: ExecutionMode[];
  concern_categories: ConcernCategory[];
}

export interface RecommendationProvenance {
  dept_or_agency: string;
  issuing_body: string;
  body_type: BodyType;
  source_doc: string;
  url: string;
}

export interface RecommendationClassification {
  rec_type: RecommendationType;
  binding_status: BindingStatus;
  applicability: Applicability;
  condition: string | null;
  categories: ConcernCategory[];
}

export interface RecommendationTime {
  cadence: Cadence;
  occurrences_per_yr: number;
  min_per_occurrence: number;
  annual_hrs: number;
  mode: ExecutionMode;
}

export interface RecommendationImplications {
  cost_tier: CostTier;
  est_annual_usd: number;
  required_inputs: string[];
  admin_burden: string;
  recordkeeping: string | null;
  third_parties: string[];
  non_adherence_impact: string;
}

export interface RecommendationRecord {
  id: string;
  title: string;
  provenance: RecommendationProvenance;
  classification: RecommendationClassification;
  directive: string;
  time: RecommendationTime;
  implications: RecommendationImplications;
}

export interface BurdenTotalsBlock {
  record_count: number;
  total_annual_hrs_including_sleep: number;
  waking_annual_hrs: number;
  waking_hrs_per_week: number;
  biological_sleep_annual_hrs: number;
  est_annual_usd: number;
}

export interface ModeOrTypeSummary {
  record_count: number;
  annual_hrs: number;
  est_annual_usd: number;
}

export interface AggregateBurdenSummary {
  overall_all_records: BurdenTotalsBlock;
  universal_plus_age_subset_baseline: BurdenTotalsBlock;
  by_applicability: Record<Applicability, BurdenTotalsBlock>;
  by_execution_mode: Record<ExecutionMode, ModeOrTypeSummary>;
  by_binding_status: Record<BindingStatus, number>;
  by_recommendation_type: Record<RecommendationType, ModeOrTypeSummary>;
  by_body_type: Record<BodyType, number>;
}

export interface FederalDatabase {
  database_metadata: DatabaseMetadata;
  target_persona_audit_profile: TargetPersonaAuditProfile;
  controlled_vocabularies: ControlledVocabularies;
  recommendations: RecommendationRecord[];
  aggregate_burden_summary: AggregateBurdenSummary;
}

// ---------------------------------------------------------------------------
// Citations & External Benchmarks
// ---------------------------------------------------------------------------

export type CitationKind = 'recommendation' | 'benchmark' | 'report';

export interface CitationMetric {
  label: string;
  value: string;
}

export interface CitationSource {
  id: string;
  kind: CitationKind;
  label: string;
  title: string;
  agencyOrOrg: string;
  year?: string;
  url: string;
  summary: string;
  keyMetrics?: Array<{ label: string; value: string }>;
  recId?: string;
  localDocPath?: string;
  excerpt?: string;
}

export interface IncomeScenario {
  id: string;
  label: string;
  cohort: string;
  year: string;
  stateTaxLabel: string;
  stateTaxRatePct: number;
  grossUsd: number;
  fedTaxUsd: number;
  ficaUsd: number;
  stateTaxUsd: number;
  effectiveTaxRatePct: number;
  afterTaxNetUsd: number;
  mortgageSmocAnnualUsd: number;
  freeAndClearSmocAnnualUsd: number;
  postMortgageCashFlowUsd: number;
  postFreeAndClearCashFlowUsd: number;
  headlineBasePctOfGross: number;
  headlineAllPctOfGross: number;
  headlineBasePctOfNet: number;
  headlineAllPctOfNet: number;
  dedupBasePctOfPostMortgage: number;
  dedupAllPctOfPostMortgage: number;
  dedupBasePctOfFreeClear: number;
  dedupAllPctOfFreeClear: number;
  citationId: string;
}

export interface EmpiricalComplianceRate {
  id: string;
  domain: string;
  recIds: string[];
  overallRateLabel: string;
  overallRatePct: number;
  targetCohortLabel: string;
  surveyMeta: string;
  citationId: string;
  caveat: string;
}

export interface TimeUseGapBenchmark {
  id: string;
  domain: string;
  actualDailyHrsRange: string;
  actualAnnualHrsMid: number;
  actualAnnualHrsLabel: string;
  targetRecIds: string[];
  targetAnnualHrs: number;
  gapSummary: string;
  citationId: string;
}

export interface PaidLeaveBenchmark {
  id: string;
  benefitType: string;
  accessRatePct: number;
  daysYr1: number;
  daysYr5: number;
  daysYr10: number;
  daysYr20: number;
  caveat: string;
  citationId: string;
}

// ---------------------------------------------------------------------------
// Interactive Story, First-Person 3D Scene, Tools & Tactical HUD
// ---------------------------------------------------------------------------

export type ChapterId =
  | 'act-1-awakening'
  | 'act-2-kitchen'
  | 'act-3-gauntlet'
  | 'act-4-office'
  | 'act-5-clinic'
  | 'act-6-radar'
  | 'act-7-survival';

export type ToolSlotId = 1 | 2 | 3 | 4 | 5 | 6;

export interface ToolSlotMeta {
  slot: ToolSlotId;
  shortName: string;
  fullName: string;
  tagline: string;
  roomAnchor: string;
  primaryChapter: ChapterId;
  accentHex: string;
  featuredRecIds: string[];
  hudActionHint: string;
}

export interface ChapterMeta {
  id: ChapterId;
  actNumber: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  roomLabel: string;
  timeOfDay: string;
  dayOfYear: number;
  defaultTool: ToolSlotId;
  progressRange: [number, number];
  featuredRecIds: string[];
  hudPreset: HudMetrics;
}

export interface HudMetrics {
  wakingHrsRemaining: number;
  complianceHrsSpent: number;
  annualUsdSpent: number;
  postMortgageCashLeft: number;
  ptoDaysLeft: number;
  mentalLoadPct: number;
  activeRoom: string;
  timeOfDay: string;
  dayOfYear: number;
  age: number;
}

// ---------------------------------------------------------------------------
// Precomputed Analytical Views (Triage, Master Calendar, Age Brackets)
// ---------------------------------------------------------------------------

export type TriageTierId = 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4';

export interface TriageTierGroup {
  id: TriageTierId;
  tierNumber: 1 | 2 | 3 | 4;
  name: string;
  shortName: string;
  operationalMandate: string;
  soloExecutionRule: string;
  recIds: string[];
  recordCountAll: number;
  recordCountBaseline: number;
  wakingHrsAll: number;
  wakingHrsBaseline: number;
  wakingHrsPerWeekAll: number;
  wakingHrsPerWeekBaseline: number;
  annualUsdAll: number;
  annualUsdBaseline: number;
  pctOfWakingTime: number;
  includesSleepHrs?: number;
}

export type CalendarGroupId =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'biannual'
  | 'annual'
  | 'multi-year-one-time'
  | 'event-driven';

export interface CalendarSubGroup {
  id: string;
  label: string;
  anchorTiming: string;
  recIds: string[];
}

export interface CalendarCadenceGroup {
  id: CalendarGroupId;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  title: string;
  cadencesIncluded: Cadence[];
  summary: string;
  recIds: string[];
  subGroups: CalendarSubGroup[];
  recordCount: number;
  wakingHrs: number;
  totalHrsIncludingSleep: number;
  annualUsd: number;
}

export type AgeBracketId = '40-44' | '45-49' | '50-54' | '55-59' | '60-64';

export interface AgeBracketProfile {
  id: AgeBracketId;
  minAge: number;
  maxAge: number;
  activeAgeSubsetIds: string[];
  ageSubsetHrs: number;
  ageSubsetUsd: number;
  baselineRecCount: number;
  baselineWakingHrs: number;
  baselineWakingHrsPerWeek: number;
  baselineTotalHrsInclSleep: number;
  baselineAnnualUsd: number;
  fullRecCount: number;
  fullWakingHrs: number;
  fullAnnualUsd: number;
  lifecycleTransition: string;
  unamortizedMilestoneNote: string;
}

export interface HyperlinkPopupState {
  citation: CitationSource;
  anchor?: { x: number; y: number };
}

export interface AppState {
  activeChapter: ChapterId;
  scrollProgress: number;
  activeTool: ToolSlotId;
  freeLookMode: boolean;
  activeCitation: CitationSource | null;
  citationDrawerOpen: boolean;
  hyperlinkPopup: HyperlinkPopupState | null;
  hudMetrics: HudMetrics;
  hudOverrides: Partial<HudMetrics>;
  selectedAge: number;
  selectedIncomeScenarioId: string;
}

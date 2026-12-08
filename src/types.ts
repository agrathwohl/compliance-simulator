/**
 * Shared TypeScript contracts for the Federal Compliance interactive story app.
 * Supports both the original 130-record single-male baseline (`data/federal-recommendations-db.json`)
 * and the extended 190-record 2x2 Multi-Persona Family Compliance Database
 * (`data/federal-recommendations-family-db.json`, version 2026.12.08).
 */

export type PersonaId =
  | 'married-father'
  | 'single-male'
  | 'married-mother'
  | 'single-female';

export type MotherWorkMode = 'stay-at-home' | 'part-time';

export type RoleFocus =
  | 'individual'
  | 'father_primary'
  | 'mother_primary'
  | 'shared_spousal'
  | 'father_support_for_family'
  | 'mother_support_for_family';

export type HouseholdCostBearer = 'self' | 'joint_household';

export type PersonaSummaryKey =
  | PersonaId
  | 'married-mother-part-time'
  | 'married-father-with-part-time-wife';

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
  | 'land_use_and_permitting'
  | 'family_and_child_safety'
  | 'pediatric_and_adolescent_health'
  | 'womens_preventive_health'
  | 'k12_education_and_parenting'
  | 'marriage_family_finance_and_estate';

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
  | 'transportation_and_mobility'
  | 'pediatric_and_youth_health'
  | 'womens_health'
  | 'child_safety_and_parenting'
  | 'k12_education'
  | 'family_finance_and_survivor_protection';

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

export interface FamilyDatabaseMetadata extends DatabaseMetadata {
  original_solo_record_count: number;
  family_extension_record_count: number;
  personas_supported: PersonaId[];
  work_mode_toggle_supported: string[];
  record_level_time_and_cost_convention: string;
  married_household_cost_dedup_rule: string;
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

export interface PersonaDefinitionEntry {
  label: string;
  sex: 'male' | 'female';
  age_range_years: [number, number];
  household_size: number;
  dependents: number;
  children_profile?: string;
  marital_status: string;
  housing_tenure: string;
  health_status: string;
  employment_status: string;
  parity_note?: string;
}

export interface FamilyPersonaDefinitions {
  'single-male': PersonaDefinitionEntry;
  'married-father': PersonaDefinitionEntry;
  'married-mother': PersonaDefinitionEntry;
  'single-female': PersonaDefinitionEntry;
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

export interface PersonaRecordProfile {
  applicability: Applicability;
  role_focus: RoleFocus;
  occurrences_per_yr: number;
  min_per_occurrence: number;
  annual_hrs: number;
  est_annual_usd: number;
  household_cost_bearer: HouseholdCostBearer;
  condition_note: string | null;
  persona_note: string;
}

export interface MotherWorkModeDelta {
  mode_change: 'adjust' | 'activate';
  mother_applicability?: Applicability;
  mother_role_focus?: RoleFocus;
  mother_occurrences_per_yr?: number;
  mother_min_per_occurrence?: number;
  mother_annual_hrs?: number;
  mother_delta_hrs?: number;
  mother_est_annual_usd?: number;
  mother_delta_usd?: number;
  father_occurrences_per_yr?: number;
  father_min_per_occurrence?: number;
  father_annual_hrs?: number;
  father_delta_hrs?: number;
  father_est_annual_usd?: number;
  father_delta_usd?: number;
  note: string;
}

export interface FamilyRecommendationRecord extends RecommendationRecord {
  triage_tier: 1 | 2 | 3 | 4;
  persona_profiles: Record<PersonaId, PersonaRecordProfile | null>;
  mother_work_mode_delta: MotherWorkModeDelta | null;
}

/**
 * Persona-resolved view of a recommendation record.
 * Extends `FamilyRecommendationRecord` (with `time`, `implications`, and `classification`
 * updated to the active persona + motherWorkMode values) AND exposes top-level flat
 * persona-effective fields for clean component ergonomics.
 */
export interface ResolvedRecommendation extends FamilyRecommendationRecord {
  persona: PersonaId;
  motherWorkMode: MotherWorkMode;
  annual_hrs: number;
  occurrences_per_yr: number;
  min_per_occurrence: number;
  est_annual_usd: number;
  applicability: Applicability;
  role_focus: RoleFocus;
  household_cost_bearer: HouseholdCostBearer;
  persona_note: string;
  condition_note: string | null;
  triage_tier: 1 | 2 | 3 | 4;
  triage_tier_id: TriageTierId;
  calendar_group: CalendarGroupId;
  work_mode_delta_applied: boolean;
  work_mode_delta_note: string | null;
}

export interface BurdenTotalsBlock {
  record_count: number;
  total_annual_hrs_including_sleep: number;
  waking_annual_hrs: number;
  waking_hrs_per_week: number;
  biological_sleep_annual_hrs: number;
  est_annual_usd: number;
}

export interface PersonaBurdenTotalsBlock extends BurdenTotalsBlock {
  waking_hrs_per_day: number;
  active_dedicated_waking_hrs: number;
  habitual_integrated_waking_hrs: number;
}

export interface ModeOrTypeSummary {
  record_count: number;
  annual_hrs: number;
  est_annual_usd: number;
}

export interface AggregateBurdenSummary {
  note?: string;
  overall_all_records: BurdenTotalsBlock;
  universal_plus_age_subset_baseline: BurdenTotalsBlock;
  by_applicability: Record<Applicability, BurdenTotalsBlock>;
  by_execution_mode: Record<ExecutionMode, ModeOrTypeSummary>;
  by_binding_status: Partial<Record<BindingStatus, number>>;
  by_recommendation_type: Partial<Record<RecommendationType, ModeOrTypeSummary>>;
  by_body_type: Record<BodyType, number>;
}

export interface FederalDatabase {
  database_metadata: DatabaseMetadata;
  target_persona_audit_profile: TargetPersonaAuditProfile;
  controlled_vocabularies: ControlledVocabularies;
  recommendations: RecommendationRecord[];
  aggregate_burden_summary: AggregateBurdenSummary;
}

export interface PersonaCostDecomposition {
  core_4_item_usd: number;
  core_high_tier_record_ids: string[];
  core_high_tier_usd: number;
  incremental_excl_4_core_all_usd: number;
  incremental_excl_4_core_baseline_usd: number;
  incremental_excl_high_tier_all_usd: number;
  incremental_excl_high_tier_baseline_usd: number;
  by_cost_bearer_all_usd: {
    self: number;
    joint_household: number;
    shared_split: number;
  };
}

export interface PersonaPtoExposureBlock {
  tier_1_clinical_or_office_recs: number;
  tier_1_clinical_or_office_hrs: number;
  tier_1_contractor_mode_recs: number;
  tier_1_contractor_mode_hrs: number;
  tier_1_contractor_true_daytime_recs: number;
  tier_1_contractor_true_daytime_hrs: number;
  tier_1_mode_subtotal_hrs: number;
  tier_1_true_daytime_subtotal_hrs: number;
  tier_2a_weekday_errands_recs: number;
  tier_2a_weekday_errands_hrs: number;
  tier_2b_drop_off_errands_recs: number;
  tier_2b_drop_off_errands_hrs: number;
  grand_total_mode_exposure_hrs: number;
  grand_total_true_daytime_hrs: number;
  grand_total_true_daytime_8h_pto_days: number;
}

export interface PersonaPtoDaytimeExposure {
  all_records: PersonaPtoExposureBlock;
  baseline_records: PersonaPtoExposureBlock;
}

export interface PersonaRecordkeepingSummary {
  all_requiring_recordkeeping_count: number;
  all_requiring_recordkeeping_pct: number;
  all_null_recordkeeping_count: number;
  baseline_requiring_recordkeeping_count: number;
  baseline_requiring_recordkeeping_pct: number;
}

export interface PersonaThirdPartySummary {
  all_requiring_third_parties_count: number;
  all_requiring_third_parties_pct: number;
  all_self_contained_count: number;
  baseline_requiring_third_parties_count: number;
  total_counterparty_slots: number;
  unique_counterparty_strings: number;
}

export interface PersonaTriageTierSummary {
  tier_number: 1 | 2 | 3 | 4;
  name: string;
  record_count_all: number;
  record_count_baseline: number;
  waking_hrs_all: number;
  waking_hrs_baseline: number;
  waking_hrs_per_week_all: number;
  biological_sleep_hrs: number;
  pct_of_waking_hrs_all: number;
  est_annual_usd_all: number;
  est_annual_usd_baseline: number;
}

export interface PersonaAgeBracketSummary {
  min_age: number;
  max_age: number;
  active_age_subset_ids: string[];
  age_subset_hrs: number;
  age_subset_usd: number;
  baseline_rec_count: number;
  baseline_waking_hrs: number;
  baseline_waking_hrs_per_week: number;
  baseline_annual_usd: number;
  full_rec_count: number;
  full_waking_hrs: number;
  full_waking_hrs_per_week: number;
  full_annual_usd: number;
}

export interface BreadwinnerHouseholdFunding {
  direct_assigned_records_all_usd: number;
  wife_personal_self_items_all_usd: number;
  full_household_funded_all_usd: number;
  direct_assigned_records_baseline_usd: number;
  wife_personal_self_items_baseline_usd: number;
  full_household_funded_baseline_usd: number;
  note: string;
}

export interface PersonaSummaryStats {
  overall_all_records: PersonaBurdenTotalsBlock;
  universal_plus_age_subset_baseline: PersonaBurdenTotalsBlock;
  by_applicability: Record<Applicability, PersonaBurdenTotalsBlock>;
  by_execution_mode: Record<ExecutionMode, ModeOrTypeSummary>;
  by_binding_status: Partial<Record<BindingStatus, number>>;
  by_recommendation_type: Partial<Record<RecommendationType, ModeOrTypeSummary>>;
  cost_decomposition: PersonaCostDecomposition;
  pto_daytime_exposure: PersonaPtoDaytimeExposure;
  recordkeeping_summary: PersonaRecordkeepingSummary;
  third_party_summary: PersonaThirdPartySummary;
  triage_tiers: Record<TriageTierId, PersonaTriageTierSummary>;
  age_brackets: Record<AgeBracketId, PersonaAgeBracketSummary>;
  breadwinner_household_funding?: BreadwinnerHouseholdFunding;
}

export interface CombinedHouseholdTotalsBlock {
  unique_active_record_count: number;
  combined_adult_waking_hrs: number;
  combined_adult_waking_hrs_per_week: number;
  combined_adult_active_dedicated_hrs: number;
  combined_adult_habitual_integrated_hrs: number;
  combined_adult_sleep_hrs: number;
  father_waking_hrs: number;
  mother_waking_hrs: number;
  father_waking_share_pct: number;
  mother_waking_share_pct: number;
  deduplicated_household_usd: number;
  joint_household_dedup_usd: number;
  father_self_usd: number;
  mother_self_usd: number;
  double_counted_usd_prevented: number;
  core_4_item_usd: number;
  core_5_item_high_tier_usd: number;
  incremental_excl_4_core_usd: number;
  incremental_excl_high_tier_usd: number;
}

export interface CombinedHouseholdTriageTierSummary {
  tier_number: 1 | 2 | 3 | 4;
  name: string;
  unique_record_count_all: number;
  unique_record_count_baseline: number;
  combined_waking_hrs_all: number;
  combined_waking_hrs_baseline: number;
  father_waking_hrs_all: number;
  mother_waking_hrs_all: number;
  deduplicated_usd_all: number;
  deduplicated_usd_baseline: number;
}

export interface CombinedHouseholdAgeBracketSummary {
  min_age: number;
  max_age: number;
  baseline_unique_recs: number;
  baseline_combined_waking_hrs: number;
  baseline_deduplicated_usd: number;
  full_unique_recs: number;
  full_combined_waking_hrs: number;
  full_deduplicated_usd: number;
}

export interface CombinedHouseholdSummary {
  overall_all_records: CombinedHouseholdTotalsBlock;
  universal_plus_age_subset_baseline: CombinedHouseholdTotalsBlock;
  triage_tiers: Record<TriageTierId, CombinedHouseholdTriageTierSummary>;
  age_brackets: Record<AgeBracketId, CombinedHouseholdAgeBracketSummary>;
}

export interface FamilyPersonaSummaries {
  'single-male': PersonaSummaryStats;
  'married-father': PersonaSummaryStats;
  'married-mother': PersonaSummaryStats;
  'single-female': PersonaSummaryStats;
  'married-mother-part-time': PersonaSummaryStats;
  'married-father-with-part-time-wife': PersonaSummaryStats;
  combined_married_household_sahm: CombinedHouseholdSummary;
  combined_married_household_part_time: CombinedHouseholdSummary;
}

export interface FamilyDatabase {
  database_metadata: FamilyDatabaseMetadata;
  persona_definitions: FamilyPersonaDefinitions;
  controlled_vocabularies: ControlledVocabularies;
  recommendations: FamilyRecommendationRecord[];
  aggregate_burden_summary: AggregateBurdenSummary;
  persona_summaries: FamilyPersonaSummaries;
}

/**
 * UI & Launch Menu metadata for each of the 4 playable personas in the 2x2 grid.
 */
export interface PersonaMeta {
  id: PersonaId;
  code: string;
  name: string;
  shortName: string;
  roleBadge: string;
  archetypeTagline: string;
  description: string;
  sex: 'male' | 'female';
  maritalStatus: 'married' | 'single';
  householdSize: number;
  dependents: number;
  householdLabel: string;
  employmentLabel: string;
  paidWorkHrsPerYr: number;
  defaultGrossSalaryUsd: number;
  defaultIncomeScenarioId: string;
  defaultIncomeScenarioIdPartTime?: string;
  filingStatus: 'single' | 'mfj';
  accentHex: string;
  accentClass: string;
  supportsMotherWorkModeToggle: boolean;
  keyTradeoffs: string[];
  signatureMetrics: Array<{ label: string; value: string }>;
  defaultAge: number;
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

export type TaxYearRuleSet = '2024' | '2025-rp' | '2025-obbba';
export type HousingPreset = 'acs-mortgaged' | 'cex-family' | 'cex-solo' | 'paid-off' | 'custom';

export interface TaxCashFlowInput {
  filingStatus: 'single' | 'mfj';
  breadwinnerGrossUsd: number;
  spouseGrossUsd?: number;
  qualifyingChildren?: number;
  stateTaxRatePct?: number;
  taxYear?: TaxYearRuleSet;
  housingPreset?: HousingPreset;
  customHousingAnnualUsd?: number;
  complianceAllUsd?: number;
  complianceBaseUsd?: number;
  insuranceDedupUsd?: number;
  kffHealthPremiumUsd?: number;
  usdaFoodUsd?: number;
  termLifeUsd?: number;
  college529AnnualUsd?: number;
}

export interface TaxCashFlowResult {
  taxYear: TaxYearRuleSet;
  filingStatus: 'single' | 'mfj';
  qualifyingChildren: number;
  breadwinnerGrossUsd: number;
  spouseGrossUsd: number;
  totalGrossUsd: number;
  standardDeductionUsd: number;
  taxableIncomeUsd: number;
  preCreditFedTaxUsd: number;
  childTaxCreditUsd: number;
  fedTaxUsd: number;
  federalMarginalBracketPct: number;
  ficaUsd: number;
  stateTaxUsd: number;
  totalTaxUsd: number;
  effectiveTaxRatePct: number;
  afterTaxNetUsd: number;
  housingAnnualUsd: number;
  postHousingCashFlowUsd: number;
  insuranceDedupUsd: number;
  dedupComplianceBaseUsd: number;
  dedupComplianceAllUsd: number;
  headlineBasePctOfGross: number;
  headlineAllPctOfGross: number;
  headlineBasePctOfNet: number;
  headlineAllPctOfNet: number;
  dedupBasePctOfPostHousing: number;
  dedupAllPctOfPostHousing: number;
  postEssentialsResidualUsd: number;
  postEssentialsAnd529ResidualUsd: number;
}

export interface FamilyIncomeScenario extends IncomeScenario {
  filingStatus: 'single' | 'mfj';
  qualifyingChildren: number;
  personas: PersonaId[];
  motherWorkMode?: MotherWorkMode;
  breadwinnerGrossUsd: number;
  spouseGrossUsd: number;
  childTaxCreditUsd: number;
  federalMarginalBracketPct: number;
  cexFamilyHousingUsd: number;
  postCexFamilyCashFlowUsd: number;
  complianceBaseUsd: number;
  complianceAllUsd: number;
  insuranceDedupUsd: number;
  dedupBasePctOfCexFamily: number;
  dedupAllPctOfCexFamily: number;
  kffHealthPremiumUsd: number;
  usdaLowCostFoodUsd: number;
  usdaModCostFoodUsd: number;
  termLifeUsd: number;
  residualLowCostAcsUsd: number;
  residualLowCostCexUsd: number;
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
  personas?: PersonaId[];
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

export interface ContradictionItem {
  id: string;
  number: number;
  title: string;
  leftAgencies: string;
  rightAgencies: string;
  leftRecIds: string[];
  rightRecIds: string[];
  summary: string;
  personas: PersonaId[];
  scope?: 'solo' | 'family' | 'universal';
}

export interface SoloOrFamilyChannel {
  id: string;
  number: number;
  title: string;
  scope: 'solo' | 'family' | 'female-solo';
  personas: PersonaId[];
  headlineMetric: string;
  summary: string;
  recIds: string[];
  citationId?: string;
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
  persona: PersonaId;
  motherWorkMode: MotherWorkMode;
  launchMenuOpen: boolean;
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

import { withBase } from '@/lib/paths';
import type {
  CitationSource,
  EmpiricalComplianceRate,
  FamilyIncomeScenario,
  HousingPreset,
  IncomeScenario,
  MotherWorkMode,
  PaidLeaveBenchmark,
  PersonaId,
  TaxCashFlowInput,
  TaxCashFlowResult,
  TaxYearRuleSet,
  TimeUseGapBenchmark,
} from '@/types';

const MAIN_ANALYSIS_DOC = withBase('/docs/federal-recommendations-life-impact-analysis.md');
const QUANT_REPORT_DOC = withBase('/docs/research/swarm_quant_report.md');
const BENCHMARKS_REPORT_DOC = withBase('/docs/research/swarm_benchmarks_report.md');
const QUALITATIVE_REPORT_DOC = withBase('/docs/research/swarm_qualitative_report.md');
const FAMILY_SYNTHESIS_DOC = withBase('/docs/federal-recommendations-family-impact-analysis.md');
const FAMILY_BENCHMARKS_DOC = withBase('/docs/research/swarm_family_benchmarks_report.md');

/**
 * Authoritative U.S. external economic, tax, time-use, paid-leave, and empirical compliance
 * benchmarks extracted verbatim from `docs/research/swarm_benchmarks_report.md` and
 * `docs/research/swarm_family_benchmarks_report.md`.
 */

export const REPORT_CITATIONS: Record<string, CitationSource> = {
  'report-main-analysis': {
    id: 'report-main-analysis',
    kind: 'report',
    label: 'Life-Impact Synthesis Report',
    title:
      'The Real-Life Burden of U.S. Federal Recommendations on a Single, Employed, Middle-Aged Male Homeowner',
    agencyOrOrg: 'Federal Compliance Audit Synthesis (130-Record Corpus)',
    year: '2026',
    url: MAIN_ANALYSIS_DOC,
    localDocPath: MAIN_ANALYSIS_DOC,
    summary:
      'Complete synthesis reconciling all 130 U.S. federal citizen recommendations (3,722.54 total hrs/yr, 1,167.54 waking hrs/yr, $15,313/yr) against BLS, Census, IRS, KFF, CDC, FEMA, and Federal Reserve benchmarks.',
    keyMetrics: [
      { label: 'Waking Compliance (All 130)', value: '1,167.54 hrs/yr (22.45 hrs/wk)' },
      { label: 'Direct Annual Spend', value: '$13,451–$15,313/yr' },
      { label: 'Tiers 1+2 Escape Hatch', value: '97/130 recs in 3.28 hrs/wk' },
      { label: 'Empirical Full Compliance', value: '~0% (1 in 126,404 on 10 rules)' },
    ],
  },
  'report-quant': {
    id: 'report-quant',
    kind: 'report',
    label: 'Quantitative Burden Audit',
    title: 'Quantitative Burden Report: U.S. Federal Citizen Recommendations Database (130 Records)',
    agencyOrOrg: 'Quantitative Reconciliation Report',
    year: '2026',
    url: QUANT_REPORT_DOC,
    localDocPath: QUANT_REPORT_DOC,
    summary:
      '100.00% reconciled mathematical decomposition of the 8,760-hour calendar year, Pareto rankings (Top 20 time/cost, Gini 0.8467/0.8508), layered PTO collisions, age-bracket profiles (40–64), and core vs. incremental spend.',
    keyMetrics: [
      { label: 'Reconciliation Variance', value: '0.00 hrs / $0 across 7 blocks' },
      { label: 'Top 20 Waking Time Share', value: '1,004.76 hrs (86.06%)' },
      { label: 'Episodic Triggers / Year', value: '300.33 non-daily/weekly events' },
      { label: 'Core vs. Incremental Cost', value: '$9,600 core / $5,713 incremental' },
    ],
  },
  'report-benchmarks': {
    id: 'report-benchmarks',
    kind: 'report',
    label: 'External U.S. Benchmarks Report',
    title: 'External U.S. Federal Economic, Time-Use, Leave, and Real-World Compliance Benchmarks',
    agencyOrOrg: 'External Statistical Benchmarking Report',
    year: '2026',
    url: BENCHMARKS_REPORT_DOC,
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Cross-references the 130-record corpus against BLS CPS/ATUS/CEX/NCS, Census P60-286/ACS, IRS TY2024 brackets, KFF EHBS, CDC NHIS/BRFSS/NHANES, FEMA/GAO, Pew Research, and Federal Reserve SHED.',
    keyMetrics: [
      { label: 'BLS Men 45–54 Median', value: '$76,284/yr ($1,467/wk)' },
      { label: 'Post-Mortgage Burden', value: '30.4%–39.8% (de-duplicated)' },
      { label: 'Real-World PTO Burn', value: '4–6+ days/yr (57%–86% of sick bank)' },
      { label: 'Fréchet Upper Bound', value: '≤2%–4% simultaneous compliance' },
    ],
  },
  'report-qualitative': {
    id: 'report-qualitative',
    kind: 'report',
    label: 'Qualitative & Structural Audit',
    title: 'Deep Qualitative, Structural, Legal-Risk & Lived-Experience Analysis (130-Record Corpus)',
    agencyOrOrg: 'Qualitative & Legal-Risk Audit Report',
    year: '2026',
    url: QUALITATIVE_REPORT_DOC,
    localDocPath: QUALITATIVE_REPORT_DOC,
    summary:
      'Documents the 6-channel Solo Homeowner Penalty, Shadow Executive burden across 29 federal entities and 102 recordkeeping mandates, 8 interagency contradictions, Master Calendar, and 4-Tier Pragmatic Triage.',
    keyMetrics: [
      { label: 'Federal Entities', value: '29 parent entities / 98 configs' },
      { label: 'Recordkeeping / 3rd Parties', value: '102 RK / 107 counterparty chains' },
      { label: 'Interagency Collisions', value: '8 verifiable structural conflicts' },
      { label: 'Tiers 1+2 Shield', value: '97 recs (74.6%) in 170.81 hrs/yr' },
    ],
  },
  'report-family-synthesis': {
    id: 'report-family-synthesis',
    kind: 'report',
    label: '2x2 Family Impact Synthesis Report',
    title:
      'The Real-Life Burden of U.S. Federal Recommendations Across a 2x2 Household Matrix: Married Family of 4 vs. Single Male & Single Female Homeowners',
    agencyOrOrg: 'Multi-Persona Federal Compliance Synthesis (190-Record Corpus)',
    year: '2026',
    url: FAMILY_SYNTHESIS_DOC,
    localDocPath: FAMILY_SYNTHESIS_DOC,
    summary:
      'Full 190-record comparative synthesis contrasting Married Father (1,431.51h / $37,006 HH), Married Mother SAHM/Part-Time (1,711.75h / 1,614.02h), Single Male (1,167.54h / $15,313), and Single Female (1,175.65h / $14,763) across MFJ tax shields, Spousal Compliance Shield dynamics, and household triage.',
    keyMetrics: [
      { label: 'Combined Married Waking Load', value: '3,143.26 hrs/yr (60.45 hrs/wk)' },
      { label: 'De-Duplicated 4-Person Spend', value: '$37,006 SAHM / $38,986 Part-Time' },
      { label: 'Same-Salary MFJ Tax Shield', value: '$7,437 TY24 / $7,734 TY25 OBBBA' },
      { label: 'Full 4-Person Joint Odds', value: '~1 in 108.9B (indep.) / <0.01% real' },
    ],
  },
  'report-family-benchmarks': {
    id: 'report-family-benchmarks',
    kind: 'report',
    label: 'Family Economic & Time-Use Benchmarks',
    title:
      'External U.S. Federal Economic, Tax, Time-Use, and Compliance Benchmarks: Married Family of 4 vs. Single Male & Single Female Homeowners',
    agencyOrOrg: 'External Family Benchmarking Report (Python-Verified)',
    year: '2026',
    url: FAMILY_BENCHMARKS_DOC,
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'Python-verified 2024–2026 federal datasets across IRS MFJ/CTC/OBBBA, USDA 4-person Food Plans, KFF Family EHBS, BLS CEX family housing, BLS ATUS Table A-7/10 married-parent labor splits, OSG Parents Under Pressure & Youth Social Media, CDC NIS-Teen/YRBSS, NHTSA child safety, LIMRA term life, and College Board 529 targets.',
    keyMetrics: [
      { label: 'USDA 4-Person Whole Food', value: '$13,165–$13,434 Low / $16,448 Mod' },
      { label: 'KFF Family Worker Premium', value: '$6,296 (2024) / $6,850 (2025)' },
      { label: 'CEX Married w/ Kids Housing', value: '$34,952/yr (2024) / $37,175 (2025)' },
      { label: 'SAHM Domestic+Care Share', value: '77.8% of couple unpaid hours' },
    ],
  },
};

export const BENCHMARK_CITATIONS: Record<string, CitationSource> = {
  'bench-bls-earnings-2024': {
    id: 'bench-bls-earnings-2024',
    kind: 'benchmark',
    label: 'BLS Usual Weekly Earnings (2024)',
    title: 'Usual Weekly Earnings of Wage and Salary Workers — Men Ages 45–54 & 55–64 (2024)',
    agencyOrOrg: 'U.S. Bureau of Labor Statistics (BLS) / FRED',
    year: '2024',
    url: 'https://www.bls.gov/news.release/archives/wkyeng_01222025.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Full-time wage and salary men aged 45–54 earned a 2024 annual average median of $1,467/week ($76,284/yr; Q4 2024: $1,468/wk), men 35–44 earned $1,445/wk ($75,140/yr), and men 55–64 earned $1,442/wk ($74,984/yr).',
    keyMetrics: [
      { label: 'Men 45–54 Annual Avg (FRED LEU0252889900A)', value: '$76,284/yr ($1,467/wk)' },
      { label: 'Men 35–44 (Q4 2024)', value: '$75,140/yr ($1,445/wk)' },
      { label: 'Men 55–64 (Q4 2024)', value: '$74,984/yr ($1,442/wk)' },
    ],
    excerpt:
      'BLS noted reliable Q4 2025 CPS estimates could not be produced because Oct 2025 survey data were not collected during the federal shutdown; full-year 2024 is the cleanest federal earnings baseline.',
  },
  'bench-census-p60-286': {
    id: 'bench-census-p60-286',
    kind: 'benchmark',
    label: 'Census Income Report P60-286 (2024)',
    title: 'Income in the United States: 2024 (Current Population Reports P60-286)',
    agencyOrOrg: 'U.S. Census Bureau',
    year: '2024 (pub. Sept 2025)',
    url: 'https://www2.census.gov/library/publications/2025/demo/p60-286.pdf',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Median earnings for full-time, year-round male workers (15+) reached $71,090 in 2024 (+3.7% YoY vs. $66,790 in 2023). Median income for male nonfamily (solo) households was $58,000 vs. $83,730 across all U.S. households.',
    keyMetrics: [
      { label: 'Full-Time Year-Round Male Median', value: '$71,090/yr' },
      { label: 'Male Nonfamily (Solo) HH Median', value: '$58,000/yr' },
      { label: 'All U.S. Households Median', value: '$83,730/yr' },
    ],
    excerpt:
      'The $58,000 male nonfamily household median includes retirees and part-time workers, serving as a lower-bound stress test for solo-living men alongside the $71,090–$76,284 full-time W-2 band.',
  },
  'bench-census-acs-smoc-2024': {
    id: 'bench-census-acs-smoc-2024',
    kind: 'benchmark',
    label: 'Census ACS 2024 Housing Costs (SMOC)',
    title: 'American Community Survey 2024 1-Year Estimates & Table B25088 (Selected Monthly Owner Costs)',
    agencyOrOrg: 'U.S. Census Bureau',
    year: '2024 (pub. 2025)',
    url: 'https://www.census.gov/newsroom/press-releases/2025/acs-1-year-estimates.html',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Median Selected Monthly Owner Costs (SMOC) for mortgaged homes rose 3.8% to $2,035/mo ($24,420/yr; $2,225/mo for 2024 recent movers). Free-and-clear homes averaged $664/mo ($7,968/yr). SMOC already includes mortgage P&I, property taxes, hazard/flood insurance, utilities, and HOA fees.',
    keyMetrics: [
      { label: 'Mortgaged Median SMOC', value: '$2,035/mo ($24,420/yr)' },
      { label: 'Free-and-Clear Median SMOC', value: '$664/mo ($7,968/yr)' },
      { label: 'High-Cost States (MA/NJ/HI/CA/DC)', value: '$2,755–$3,181/mo' },
    ],
    excerpt:
      'Because Census SMOC already counts property and flood insurance, subtracting REC-096 ($2,100) and REC-078 ($900) removes $3,000/yr of double-counting before measuring post-mortgage cash flow.',
  },
  'bench-bls-cex-2024': {
    id: 'bench-bls-cex-2024',
    kind: 'benchmark',
    label: 'BLS Consumer Expenditure Survey (2024)',
    title: 'Consumer Expenditures — 2024 (1-Person Consumer Unit Benchmark)',
    agencyOrOrg: 'U.S. Bureau of Labor Statistics (BLS)',
    year: '2024',
    url: 'https://www.bls.gov/opub/reports/consumer-expenditures/2024/home.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Single-person consumer units spend ~$48,794/yr (~60% of the $78,535 all-household average), suffering a "Solo Fixed-Cost Penalty" where housing absorbs ~39–40% (~$19,052/yr) vs. ~30–33% for multi-person families.',
    keyMetrics: [
      { label: '1-Person Total Annual Spend', value: '~$48,794/yr (~$4,066/mo)' },
      { label: '1-Person Housing Share', value: '~$19,052/yr (~39–40%)' },
      { label: '1-Person Food / Healthcare', value: '~$5,690–$6k food / ~$3.5k–$4.3k health' },
    ],
  },
  'bench-irs-tax-2024': {
    id: 'bench-irs-tax-2024',
    kind: 'benchmark',
    label: 'IRS TY2024 Brackets & State Tax Model',
    title: 'IRS Rev. Proc. 2023-34 (TY2024) & Tax Foundation State Income Tax Benchmarks',
    agencyOrOrg: 'Internal Revenue Service (IRS) / Tax Foundation',
    year: '2024–2025',
    url: 'https://taxfoundation.org/research/all/state/2024-state-tax-changes/',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Tax Year 2024 single-filer model: $14,600 standard deduction (2025 Rev. Proc. 2024-40: $15,000), 10%/12%/22% brackets up to $100,525, 7.65% payroll FICA, plus 0% (9 no-tax states) or 4.0% representative effective state income tax.',
    keyMetrics: [
      { label: 'TY2024 Single Std. Deduction', value: '$14,600 (TY2025: $15,000)' },
      { label: 'Payroll FICA Rate', value: '7.65% (6.2% SS + 1.45% Med)' },
      { label: 'Effective Tax at $76,284 (4% state)', value: '23.0% ($58,773 net)' },
    ],
  },
  'bench-kff-ehbs-2024': {
    id: 'bench-kff-ehbs-2024',
    kind: 'benchmark',
    label: 'KFF Employer Health Benefits Survey (2024–25)',
    title: 'Employer Health Benefits Survey — Single Coverage Premiums & Deductibles',
    agencyOrOrg: 'KFF (Kaiser Family Foundation)',
    year: '2024–2025',
    url: 'https://files.kff.org/attachment/Employer-Health-Benefits-Survey-2024-Annual-Survey-Summary-of-Findings.pdf',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Total 2024 employer single-coverage premium averaged $8,951/yr, with workers contributing $1,368/yr in 2024 ($1,440/yr in 2025) plus an average general annual single deductible of $1,787—contextualizing REC-099 ($2,400/yr bundling health, dental, vision, and standalone LTD).',
    keyMetrics: [
      { label: 'Worker Single Premium Share', value: '$1,368/yr (2024) / $1,440/yr (2025)' },
      { label: 'Total Single Coverage Premium', value: '$8,951/yr (worker pays ~16%)' },
      { label: 'Avg Single Annual Deductible', value: '$1,787/yr' },
    ],
  },
  'bench-bls-atus-2024': {
    id: 'bench-bls-atus-2024',
    kind: 'benchmark',
    label: 'BLS American Time Use Survey (2023–2024)',
    title: 'American Time Use Survey (ATUS) 2023 & 2024 Annual Averages (Table 1)',
    agencyOrOrg: 'U.S. Bureau of Labor Statistics (BLS)',
    year: '2023–2024 (pub. June 2025)',
    url: 'https://www.bls.gov/news.release/archives/atus_06262025.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Average U.S. men (15+) spend 0.48–0.51 hrs/day on food prep/cleanup (175–186 hrs/yr), 0.36–0.43 hrs/day across all sports/recreation (131–157 hrs/yr), ~0.52 hrs/day socializing, and 2.70–2.81 hrs/day watching TV (986–1,026 hrs/yr). Full-time men work 8.2–8.3 hrs on workdays.',
    keyMetrics: [
      { label: 'Male Food Prep vs. Federal Target', value: '175–186h actual vs. 335.58h target' },
      { label: 'Male All Sports/Rec vs. Target', value: '131–157h actual vs. 208.00h target' },
      { label: 'Male Annual TV Watching', value: '986–1,026 hrs/yr (2.70–2.81h/day)' },
      { label: 'Net Incremental Reclaimed Time', value: '~600–800 hrs/yr from passive leisure' },
    ],
  },
  'bench-census-commute-2024': {
    id: 'bench-census-commute-2024',
    kind: 'benchmark',
    label: 'Census ACS 2024 Commute Time (S0801)',
    title: 'ACS 2024 1-Year Subject Table S0801: Mean Travel Time to Work',
    agencyOrOrg: 'U.S. Census Bureau',
    year: '2024',
    url: 'https://api.census.gov/data/2024/acs/acs1/subject/groups/S0801.html',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Mean one-way commute for non-WFH U.S. workers was 27.2 minutes in 2024 (up from 26.8 min in 2023), equaling 54.4 minutes round-trip (~227 hrs/yr across 250 workdays), tightly validating the 250 hr/yr commute model.',
    keyMetrics: [
      { label: 'One-Way Mean Commute', value: '27.2 min (54.4 min round-trip)' },
      { label: 'Annualized (250 Workdays)', value: '~227 hrs/yr' },
      { label: 'WFH Participation (Men)', value: '~31%–34% did some/all WFH on workdays' },
    ],
  },
  'bench-bls-ncs-leave-2025': {
    id: 'bench-bls-ncs-leave-2025',
    kind: 'benchmark',
    label: 'BLS NCS Paid Leave & Retirement (March 2025)',
    title: 'Employee Benefits in the United States — March 2025 (National Compensation Survey)',
    agencyOrOrg: 'U.S. Bureau of Labor Statistics (BLS)',
    year: 'March 2025 (pub. Sept 2025)',
    url: 'https://www.bls.gov/news.release/archives/ebs2_09252025.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '80% of private workers have paid vacation (11–20 days by tenure), 80% have paid sick leave (flat 7 days/yr; ~94% top quartile vs. ~58% bottom quartile), 81% have 8 paid holidays (unusable for daytime clinics/DMVs), and 52% of nonunion workers use consolidated PTO banks (14–23 days). 53% participate in employer retirement plans.',
    keyMetrics: [
      { label: 'Paid Sick Leave (Fixed Plans)', value: '7 days/yr flat (20% get 0 days)' },
      { label: 'Paid Vacation (1 / 5 / 10 / 20 yr)', value: '11 / 16 / 18 / 20 days' },
      { label: 'Consolidated PTO (1 / 5 / 10 yr)', value: '14 / 18 / 20 days (52% nonunion)' },
      { label: 'Employer 401(k) Participation', value: '53% private workers (72% access)' },
    ],
    excerpt:
      'Because solo homeowners cannot delegate 4-hour contractor windows or colonoscopy sedation escorts, 18.66 raw daytime hours expand into 4–6+ real-world PTO days/yr—consuming 57%–86% of a 7-day sick bank.',
  },
  'bench-cdc-sodium': {
    id: 'bench-cdc-sodium',
    kind: 'benchmark',
    label: 'CDC / NHANES Sodium Surveillance',
    title: 'NHANES Adult Sodium Intake & Dietary Guidelines for Americans (2020–2025)',
    agencyOrOrg: 'CDC / USDA / HHS',
    year: '2016–2025',
    url: 'https://archive.cdc.gov/www_cdc_gov/media/releases/2016/p0106-sodium-intake.html',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Roughly 89%–90% of U.S. adults exceed the 2,300 mg/day sodium limit (averaging ~3,400 mg/day), and approximately 98% of adult men exceed it—leaving only ~2% of adult men compliant with REC-004 sodium caps.',
    keyMetrics: [
      { label: 'Adult Male Compliance (<2,300 mg)', value: '~2% (~98% exceed)' },
      { label: 'All U.S. Adults Compliance', value: '~10%–11% (avg ~3,400 mg/day)' },
    ],
  },
  'bench-fema-nfip': {
    id: 'bench-fema-nfip',
    kind: 'benchmark',
    label: 'GAO & FEMA NFIP Flood Coverage (2024–25)',
    title: 'National Flood Insurance Program Coverage & Financial Statements (GAO-27-108012)',
    agencyOrOrg: 'U.S. GAO / FEMA',
    year: '2024–2025',
    url: 'https://www.gao.gov/products/gao-27-108012',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only ~4% of U.S. homes carry flood insurance (4.5–4.7M NFIP policies plus ~14% private-policy share), and even among high-risk SFHA properties only 14% carry NFIP coverage—leaving 86% of high-risk homes uninsured against ~$25,000 average damage per inch of indoor water.',
    keyMetrics: [
      { label: 'U.S. Homes with Flood Insurance', value: '~4% (4.5–4.7M NFIP policies)' },
      { label: 'High-Risk Homes with NFIP', value: '14% (86% lack NFIP)' },
    ],
  },
  'bench-cdc-fruits-veg': {
    id: 'bench-cdc-fruits-veg',
    kind: 'benchmark',
    label: 'CDC MMWR Fruit & Vegetable Intake (2022)',
    title: 'Adults Meeting Fruit and Vegetable Intake Recommendations — U.S., 2019 (MMWR 71(1):1–9) & USDA HEI',
    agencyOrOrg: 'CDC / USDA CNPP',
    year: '2022',
    url: 'https://www.cdc.gov/mmwr/volumes/71/wr/mm7101a1.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only 10.0% of U.S. adults meet daily vegetable intake guidelines (2–3 cups/day) and 12.3% meet fruit guidelines; men record the lowest fruit compliance of any demographic at 10.1%. Overall USDA Healthy Eating Index averages just 56–59 out of 100.',
    keyMetrics: [
      { label: 'Adults Meeting Vegetable Target', value: '10.0% (12.5% age 51+)' },
      { label: 'Men Meeting Fruit Target', value: '10.1% (lowest demographic)' },
      { label: 'USDA Healthy Eating Index', value: '56–59 / 100' },
    ],
  },
  'bench-credit-freeze': {
    id: 'bench-credit-freeze',
    kind: 'benchmark',
    label: 'Credit Freeze Adoption (FTC / LendingTree / ITRC)',
    title: 'Consumer Credit Security Freeze & Fraud Alert Adoption Studies',
    agencyOrOrg: 'FTC / LendingTree / Identity Theft Resource Center',
    year: '2021–2024',
    url: 'https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only 17% of consumers maintain an active credit freeze or fraud alert (LendingTree), and fewer than 33% have ever frozen their credit files (ITRC), leaving most adults open-by-default despite free federal freeze rights across Equifax, Experian, and TransUnion.',
    keyMetrics: [
      { label: 'Active Credit Freeze / Alert', value: '17%' },
      { label: 'Ever Frozen Credit File', value: '<33%' },
    ],
  },
  'bench-epa-radon': {
    id: 'bench-epa-radon',
    kind: 'benchmark',
    label: 'EPA / ALA Home Radon Testing Surveys',
    title: 'National Radon Action Month & Home Radon Testing Surveys (2024–2026)',
    agencyOrOrg: 'EPA / American Lung Association / Prevent Cancer Foundation',
    year: '2024–2026',
    url: 'https://www.lung.org/media/press-releases/national-radon-action-month-2026',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only ~20% of U.S. households have ever tested their home for radon (~80% never tested) and only ~12% tested within the past 5 years, even though 1 in 15 homes exceeds EPA’s 4.0 pCi/L action threshold and radon causes ~21,000 U.S. lung cancer deaths annually.',
    keyMetrics: [
      { label: 'Ever Tested Home for Radon', value: '~20% (~80% never tested)' },
      { label: 'Tested in Past 5 Years', value: '~12%' },
      { label: 'Homes ≥4.0 pCi/L Action Level', value: '1 in 15 U.S. homes' },
    ],
  },
  'bench-cdc-nhis-exercise': {
    id: 'bench-cdc-nhis-exercise',
    kind: 'benchmark',
    label: 'CDC NCHS Data Brief No. 443 (Physical Activity)',
    title: 'Physical Activity Among Adults Aged 18 and Over: United States, 2020 (Elgaddal et al.)',
    agencyOrOrg: 'CDC / National Center for Health Statistics (NCHS)',
    year: '2020 (pub. Aug 2022)',
    url: 'https://www.cdc.gov/nchs/data/databriefs/db443.pdf',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only 24.2% of U.S. adults meet both aerobic and muscle-strengthening guidelines (REC-001 + REC-002). Among men, dual compliance drops from 29.4% at ages 35–49 to just 21.6% at ages 50–64 (28.3% all men; 2024 NHIS aerobic-only: 52.3% men).',
    keyMetrics: [
      { label: 'Men 50–64 Dual Compliance', value: '21.6%' },
      { label: 'Men 35–49 Dual Compliance', value: '29.4%' },
      { label: 'All U.S. Adults Dual Compliance', value: '24.2%' },
    ],
  },
  'bench-cdc-covid-vax': {
    id: 'bench-cdc-covid-vax',
    kind: 'benchmark',
    label: 'CDC Weekly COVID-19 Vaccination (2024–25)',
    title: 'Weekly Cumulative COVID-19 Vaccination Coverage Among Adults (NIS-FRVM 2024–25)',
    agencyOrOrg: 'Centers for Disease Control and Prevention (CDC)',
    year: '2024–2025',
    url: 'https://data.cdc.gov/Vaccinations/Weekly-Cumulative-COVID-19-Vaccination-Coverage-Ma/eanj-9nie',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Approximately 20%–23% of U.S. adults 18+ received the updated 2024–25 seasonal COVID-19 vaccine, compared with 40%–44% among adults aged 65+.',
    keyMetrics: [
      { label: 'Adults 18+ Coverage (2024–25)', value: '~20%–23%' },
      { label: 'Adults 65+ Coverage', value: '40%–44%' },
    ],
  },
  'bench-caring-wills': {
    id: 'bench-caring-wills',
    kind: 'benchmark',
    label: 'Caring.com Wills Survey (2024–2025)',
    title: 'Annual Wills and Estate Planning Study (2024 & 2025)',
    agencyOrOrg: 'Caring.com / RetirementLiving',
    year: '2024–2025',
    url: 'https://www.caring.com/resources/2024-wills-survey',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only 24% of U.S. adults reported having a will in 2025 (down from 32% in 2024; 27% among ages 35–54), leaving roughly two-thirds of middle-aged adults and parents without updated estate or guardianship instruments.',
    keyMetrics: [
      { label: 'Adults with a Will (2025)', value: '24% (down from 32% in 2024)' },
      { label: 'Ages 35–54 (Parent Cohort)', value: '27% with a will / guardianship plan' },
    ],
  },
  'bench-cdc-shingrix': {
    id: 'bench-cdc-shingrix',
    kind: 'benchmark',
    label: 'CDC AdultVaxView Shingrix (2024)',
    title: 'Vaccination Coverage Among Adults in the United States, NHIS 2024 — RZV 2-Dose Series',
    agencyOrOrg: 'Centers for Disease Control and Prevention (CDC)',
    year: '2024',
    url: 'https://www.cdc.gov/adultvaxview/publications-resources/vaccination-coverage-adults-2024.html',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '28.7% of eligible adults aged 50+ had completed the recommended 2-dose Recombinant Zoster Vaccine (Shingrix) series in 2024 (up from 24.1% in 2023).',
    keyMetrics: [{ label: 'Age 50+ 2-Dose Completion (2024)', value: '28.7% (2023: 24.1%)' }],
  },
  'bench-pew-passwords': {
    id: 'bench-pew-passwords',
    kind: 'benchmark',
    label: 'Pew Research / NCA Password Hygiene',
    title: 'How Americans Manage Their Passwords (Pew Research) & NCA Oh, Behave! Study',
    agencyOrOrg: 'Pew Research Center / National Cybersecurity Alliance',
    year: '2023–2024',
    url: 'https://www.statista.com/chart/32412/how-americans-manage-their-passwords/',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Only 32% of Americans use a password manager (up from 20% in 2019; 69% feel overwhelmed and 41% write passwords down), while 38% report using unique passwords across accounts (NCA).',
    keyMetrics: [
      { label: 'Password Manager Adoption', value: '32% (41% write down)' },
      { label: 'Unique Passwords Everywhere', value: '38%' },
    ],
  },
  'bench-health-affairs-advance-dir': {
    id: 'bench-health-affairs-advance-dir',
    kind: 'benchmark',
    label: 'Health Affairs Advance Directives Review',
    title: 'Approximately One In Three US Adults Completes Any Type Of Advance Directive (Yadav et al.)',
    agencyOrOrg: 'Health Affairs (Vol. 36, No. 7)',
    year: '2017',
    url: 'https://www.healthaffairs.org/doi/abs/10.1377/hlthaff.2017.0175',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Systematic review of 150 studies (795,909 adults) found only 36.7% of U.S. adults have completed any advance directive and 29.3% have a living will—a critical vulnerability for solo homeowners lacking a default legal spouse.',
    keyMetrics: [
      { label: 'Any Advance Directive', value: '36.7%' },
      { label: 'Living Will Completion', value: '29.3%' },
    ],
  },
  'bench-cdc-fluvax': {
    id: 'bench-cdc-fluvax',
    kind: 'benchmark',
    label: 'CDC FluVaxView (2024–25)',
    title: 'Influenza Vaccination Coverage Among Adults Aged 50–64 (BRFSS 2023–24 & 2024–25)',
    agencyOrOrg: 'Centers for Disease Control and Prevention (CDC)',
    year: '2024–2025',
    url: 'https://www.cdc.gov/fluvaxview/index.html',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '42.1% of adults aged 50–64 received a seasonal influenza vaccine in 2024–25 (down from 46.2% in 2023–24; ~42%–45% across all adults).',
    keyMetrics: [{ label: 'Adults Aged 50–64 (2024–25)', value: '42.1% (2023–24: 46.2%)' }],
  },
  'bench-fema-nhs-kit': {
    id: 'bench-fema-nhs-kit',
    kind: 'benchmark',
    label: 'FEMA National Household Survey (2023–24)',
    title: 'FEMA National Household Survey on Disaster Preparedness',
    agencyOrOrg: 'Federal Emergency Management Agency (FEMA)',
    year: '2023–2024',
    url: 'https://www.fema.gov/emergency-managers/individuals-communities/preparedness-activities-research-webinars',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '48% of Americans assembled or updated emergency supplies (historical fully stocked 72-hour kit ~33%), 37% made a written emergency plan, and 32% set aside disaster savings—even though ~51% believe they are prepared.',
    keyMetrics: [
      { label: 'Assembled / Updated Supplies', value: '48% (~33% full 72h kit)' },
      { label: 'Made Emergency Plan / Saved', value: '37% plan / 32% saved' },
    ],
  },
  'bench-cisa-mfa': {
    id: 'bench-cisa-mfa',
    kind: 'benchmark',
    label: 'CISA / Pew / NCA MFA Adoption',
    title: 'Multi-Factor Authentication Adoption & Digital Knowledge Surveys',
    agencyOrOrg: 'CISA / Pew Research / National Cybersecurity Alliance',
    year: '2019–2024',
    url: 'https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/require-multifactor-authentication',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      'Roughly 55% of U.S. adults use MFA on at least some accounts (primarily banking), while only 28% correctly identified an MFA prompt in Pew testing and far fewer deploy CISA-recommended phishing-resistant FIDO2/passkey hardware keys.',
    keyMetrics: [
      { label: 'Use MFA on Some Accounts', value: '~55%' },
      { label: 'Correctly Identified MFA (Pew)', value: '28%' },
    ],
  },
  'bench-fed-shed-2024': {
    id: 'bench-fed-shed-2024',
    kind: 'benchmark',
    label: 'Federal Reserve SHED (2024)',
    title: 'Report on the Economic Well-Being of U.S. Households in 2024 (SHED, May 2025)',
    agencyOrOrg: 'Board of Governors of the Federal Reserve System',
    year: '2024 (pub. May 2025)',
    url: 'https://www.federalreserve.gov/publications/2025-economic-well-being-of-us-households-in-2024-savings-and-investments.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '55% of U.S. adults maintain a 3-month rainy-day emergency fund (below 59% in 2021), while 63% could cover a $400 emergency expense in cash or cash equivalent (37% could not; 13% could not pay at all).',
    keyMetrics: [
      { label: '3-Month Emergency Reserve', value: '55% of U.S. adults' },
      { label: 'Cover $400 Shock in Cash', value: '63% (37% cannot)' },
    ],
  },
  'bench-cdc-sleep': {
    id: 'bench-cdc-sleep',
    kind: 'benchmark',
    label: 'CDC BRFSS Adult Sleep Duration (2022)',
    title: 'FastStats: Adults Sleep Facts and Stats (2022 BRFSS)',
    agencyOrOrg: 'Centers for Disease Control and Prevention (CDC)',
    year: '2022',
    url: 'https://www.cdc.gov/sleep/data-research/facts-stats/adults-sleep-facts-and-stats.html',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '63.2% of U.S. adults average ≥7 hours of sleep per night (36.8% report short sleep <7h). Compliance drops to 63% among men and 61% among adults aged 45–64 (39% failing the REC-021 biological floor).',
    keyMetrics: [
      { label: 'Adults 45–64 Sleeping ≥7h', value: '61% (39% short sleep)' },
      { label: 'All Men Sleeping ≥7h', value: '63% (37% short sleep)' },
    ],
  },
  'bench-cdc-dental': {
    id: 'bench-cdc-dental',
    kind: 'benchmark',
    label: 'CDC NCHS Data Brief No. 435 (Dental Visits)',
    title: 'Dental Care Utilization Among Adults Aged 18–64 (2019–2020 NHIS)',
    agencyOrOrg: 'CDC / National Center for Health Statistics (NCHS)',
    year: '2019–2020',
    url: 'https://www.cdc.gov/nchs/products/databriefs/db435.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '62.7%–65.5% of working-age adults (18–64) visited a dentist within the past 12 months (~66.7% all 18+), with full biannual prophylaxis (2×/yr per REC-023) lower still and heavily gated by dental insurance.',
    keyMetrics: [{ label: 'Annual Dental Visit (18–64)', value: '62.7%–65.5%' }],
  },
  'bench-cdc-crc-screening': {
    id: 'bench-cdc-crc-screening',
    kind: 'benchmark',
    label: 'CDC Colorectal Cancer Screening (2025)',
    title: 'Colorectal Cancer Screening Among Adults Aged 45–75 — Preventing Chronic Disease (2023 NHIS & 2022 BRFSS)',
    agencyOrOrg: 'Centers for Disease Control and Prevention (CDC)',
    year: '2025 (2023 NHIS / 2022 BRFSS)',
    url: 'https://www.cdc.gov/pcd/issues/2025/25_0139.htm',
    localDocPath: BENCHMARKS_REPORT_DOC,
    summary:
      '67.4% of adults aged 45–75 were up to date on colorectal cancer screening in 2023 NHIS (61.4% in 2022 BRFSS), but newly eligible adults aged 45–49 lag sharply at just 37.1% vs. 73.4% for ages 50–75.',
    keyMetrics: [
      { label: 'Up-to-Date Ages 45–75 (NHIS)', value: '67.4%' },
      { label: 'Up-to-Date Ages 45–49', value: '37.1% (sharp solo-escort lag)' },
      { label: 'Up-to-Date Ages 50–75', value: '73.4%' },
    ],
  },

  // -------------------------------------------------------------------------
  // New Multi-Persona & Family of 4 External Benchmarks (swarm_family_benchmarks_report.md)
  // -------------------------------------------------------------------------

  'bench-family-usda-food-2025': {
    id: 'bench-family-usda-food-2025',
    kind: 'benchmark',
    label: 'USDA Official Food Plans (2025 — 4-Person)',
    title: 'Official USDA Food Plans: Cost of Food at Home (January & December 2025)',
    agencyOrOrg: 'USDA Food & Nutrition Service (CNPP)',
    year: '2025',
    url: 'https://www.fns.usda.gov/cnpp/usda-food-plans-cost-food-monthly-reports',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'USDA whole-food home-cooked groceries triple from $4,395/yr (single male +20% 1-person scale) and $3,820/yr (single female) to $13,434/yr Low-Cost ($16,448/yr Moderate-Cost) for a 4-person family with an elementary child (6–8) and adolescent boy (12–13) ($12,896 w/ girl 12–13; $13,165 gender-neutral midpoint; $13,666–$16,684 by Dec 2025).',
    keyMetrics: [
      { label: 'Family of 4 (Low-Cost Jan 2025)', value: '$13,434/yr ($1,120/mo; 3.06× solo)' },
      { label: 'Family of 4 (Moderate-Cost)', value: '$16,448/yr ($1,371/mo)' },
      { label: 'Single Female / Male (+20% scale)', value: '$3,820/yr vs. $4,395/yr' },
      { label: 'DB REC-004 Alignment', value: '$13,200/yr (within $35 of midpoint)' },
    ],
    excerpt:
      'BLS CEX shows families with kids 6–17 spend only $9,582/yr on food-at-home (+$6,177 dining out); 100% home-cooked DGA compliance forces +$3,500–$6,800/yr higher grocery spend plus 578+ hrs/yr combined scratch cooking.',
  },
  'bench-family-kff-ehbs-2025': {
    id: 'bench-family-kff-ehbs-2025',
    kind: 'benchmark',
    label: 'KFF Family Health Benefits Survey (2024–25)',
    title: 'Employer Health Benefits Survey 2024 & 2025 — Family Coverage Premiums & Aggregate Deductibles',
    agencyOrOrg: 'KFF (Kaiser Family Foundation)',
    year: '2024–2025',
    url: 'https://www.kff.org/health-costs/what-your-employer-based-health-coverage-really-costs/',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'Total employer family health premiums averaged $25,572 in 2024 and $26,993 in 2025 (+6%). Worker out-of-payroll family contributions jump 4.6×–4.8× over single coverage—from $1,368/$1,440 single to $6,296 (2024) and $6,850 (2025)—with aggregate family deductibles of $2,770–$3,118 (PPO) or $4,932–$6,912 (HDHP).',
    keyMetrics: [
      { label: 'Worker Family Premium Share', value: '$6,296 (2024) / $6,850 (2025)' },
      { label: 'Total Family Policy Cost', value: '$25,572 (2024) / $26,993 (2025)' },
      { label: 'Multiplier vs. Single Worker', value: '4.6×–4.8× payroll deduction' },
      { label: 'Aggregate Family Deductible', value: '$3,118 PPO / $4,932–$6,912 HDHP' },
    ],
  },
  'bench-family-irs-mfj-obbba': {
    id: 'bench-family-irs-mfj-obbba',
    kind: 'benchmark',
    label: 'IRS MFJ Brackets, CTC & TY2025 OBBBA',
    title: 'IRS Rev. Proc. 2023-34 (TY24), Rev. Proc. 2024-40 & P.L. 119-21 (OBBBA TY25) MFJ Provisions',
    agencyOrOrg: 'Internal Revenue Service (IRS) / U.S. Congress',
    year: '2024–2026',
    url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'MFJ doubles the standard deduction ($29,200 TY24 / $31,500 TY25 OBBBA) and widens the 12% bracket up to $123,500–$128,450 gross, paired with $4,000–$4,400 Child Tax Credit (2 kids), $14,000–$16,000 Spousal IRA, $8,300–$8,750 Family HSA, $500,000 IRC §121 exclusion, and Form 2441 Dependent Care Credit (earned-income locked for SAHM).',
    keyMetrics: [
      { label: 'Same-Salary ($76.3k) Tax Shield', value: '$7,437 TY24 / $7,734 TY25 OBBBA' },
      { label: 'MFJ 12% Gross Ceiling', value: '$123,500 TY24 / $128,450 TY25' },
      { label: 'Child Tax Credit (2 Kids)', value: '$4,000 TY24 → $4,400 TY25 OBBBA' },
      { label: 'Spousal IRA / Family HSA', value: '$14k–$16k IRA / $8.3k–$8.75k HSA' },
    ],
    excerpt:
      'Adding a part-time mother earning $22,984 stays 100% inside the 12% MFJ bracket (23.65% total wedge incl. FICA + 4% state), netting +$17,548/yr (+$1,462/mo) while unlocking Form 2441.',
  },
  'bench-family-bls-earnings-cex': {
    id: 'bench-family-bls-earnings-cex',
    kind: 'benchmark',
    label: 'BLS Family Earnings & CEX Housing (2024–25)',
    title: 'BLS CPS Age/Sex/Marital Earnings, Employment Characteristics of Families (FAMEE) & CEX Married-with-Kids Costs',
    agencyOrOrg: 'U.S. Bureau of Labor Statistics (BLS) / Census / St. Louis Fed',
    year: '2024–2025',
    url: 'https://www.bls.gov/news.release/famee.nr0.htm',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'BLS 2024 medians show Single Women 45–54 earn $60,632 (79.5% of men $76,284; female solo HH $44,870), Part-Time Women 25+ earn $22,984 ($442/wk), and peak married fathers reach $86,502. Across married couples with kids <18, 66.5% are dual-earner vs. 26.1% father-only. BLS CEX Married w/ Kids (6–17) spend $34,952/yr on housing ($37,175 in 2025) and $19,856/yr on transportation.',
    keyMetrics: [
      { label: 'Single Female 45–54 Median', value: '$60,632/yr (79.5% of male)' },
      { label: 'Part-Time Mother (25+, ~20h/wk)', value: '$22,984/yr ($442/wk)' },
      { label: 'CEX Married w/ Kids Housing', value: '$34,952/yr (2024) / $37,175 (2025)' },
      { label: 'Dual-Earner vs. SAHM Share', value: '66.5% dual vs. 26.1% father-only' },
    ],
  },
  'bench-family-atus-parents': {
    id: 'bench-family-atus-parents',
    kind: 'benchmark',
    label: 'BLS ATUS Parents & Secondary Childcare (Table A-7 / T10)',
    title: 'BLS ATUS Married Parents Division of Labor (Table A-7/A-7A, Table 10) & Pew Research Marriage Time Study (2023)',
    agencyOrOrg: 'U.S. Bureau of Labor Statistics (BLS) / Pew Research Center',
    year: '2023–2025',
    url: 'https://www.bls.gov/tus/tables/a7-1519.htm',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'Stay-at-home mothers perform 3.82 hrs/day (1,394h/yr) of household activities (85.4% of family cooking, 90.9% of housework) plus 2.65 hrs/day (967h/yr) primary childcare—77.8% of couple domestic+care hours—while shielding breadwinner fathers from 70%–85% of daytime PTO collisions. Secondary childcare (<13) adds 5.7 h/d (2,081h/yr) for women and 4.3 h/d (1,570h/yr) for men.',
    keyMetrics: [
      { label: 'SAHM Domestic + Primary Care', value: '~2,362 hrs/yr (77.8% of couple)' },
      { label: 'PT Mother Domestic + Care', value: '1,708 hrs/yr (71.5%) + 978h work' },
      { label: 'Secondary Childcare (<13)', value: '2,081h/yr women / 1,570h/yr men' },
      { label: 'Parenthood Leisure Crash', value: '-420 to -752 hrs/yr (-26% to -46%)' },
    ],
  },
  'bench-family-osg-parents-2024': {
    id: 'bench-family-osg-parents-2024',
    kind: 'benchmark',
    label: 'Surgeon General: Parents Under Pressure (2024)',
    title: 'Parents Under Pressure: The U.S. Surgeon General’s Advisory on the Mental Health & Well-Being of Parents',
    agencyOrOrg: 'Office of the U.S. Surgeon General (HHS)',
    year: 'August 2024',
    url: 'https://www.hhs.gov/sites/default/files/parents-under-pressure.pdf',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      '48% of U.S. parents report their stress is completely overwhelming most days (vs. 26% of non-parents — 1.85×), 41% say most days they are so stressed they cannot function (vs. 20% — 2.05×), and 33% experienced high stress in the past month (vs. 20% — 1.65×).',
    keyMetrics: [
      { label: 'Completely Overwhelmed Most Days', value: '48% parents vs. 26% non-parents' },
      { label: 'Too Stressed to Function', value: '41% parents vs. 20% non-parents' },
      { label: 'High Stress Past Month', value: '33% parents vs. 20% non-parents' },
    ],
  },
  'bench-family-osg-social-media': {
    id: 'bench-family-osg-social-media',
    kind: 'benchmark',
    label: 'OSG Youth Social Media (2023) & Pew Teens (2024)',
    title: 'Social Media and Youth Mental Health: U.S. Surgeon General Advisory (2023) & Pew Teens Survey (Dec 2024)',
    agencyOrOrg: 'Office of the U.S. Surgeon General / Pew Research Center / Gallup',
    year: '2023–2024',
    url: 'https://www.hhs.gov/sites/default/files/sg-youth-mental-health-social-media-advisory.pdf',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'Adolescents exceeding 3 hours/day of social media face double the risk of depression and anxiety symptoms (OSG 2023), yet U.S. teens average 4.8 hrs/day (Gallup; 5.3h girls, 4.4h boys), 95% use social media, and 46% report being online "almost constantly" (Pew Dec 2024).',
    keyMetrics: [
      { label: 'OSG Double-Risk Threshold', value: '>3 hrs/day (2× anxiety/depression)' },
      { label: 'Empirical Teen Daily Average', value: '4.8 hrs/day (~25–35% compliant)' },
      { label: 'Online "Almost Constantly"', value: '46% of U.S. teens (Pew Dec 2024)' },
    ],
  },
  'bench-family-cdc-womens-screening': {
    id: 'bench-family-cdc-womens-screening',
    kind: 'benchmark',
    label: 'CDC / NCI Women’s Preventive Screening (2023–25)',
    title: 'USPSTF 2024 Breast & Cervical Cancer Screening Surveillance (CDC NHIS/BRFSS & NCI Progress Report)',
    agencyOrOrg: 'CDC / NCI / USPSTF',
    year: '2023–2025',
    url: 'https://www.cdc.gov/cancer/breast/statistics/index.htm',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'USPSTF’s April 2024 Grade B update lowered routine biennial mammography to age 40, where empirical uptake sits at 62.1% for ages 40–49 vs. 80.0% for ages 50–74 (NHIS 2023). Cervical cancer screening (ages 21–65) has drifted down to 75.4%–75.8% from ~86% in 2000.',
    keyMetrics: [
      { label: 'Mammography Ages 40–49 (NHIS)', value: '62.1% (BRFSS: 59.1%)' },
      { label: 'Mammography Ages 50–74 (NHIS)', value: '80.0% (HP2030 target: 80.3%)' },
      { label: 'Cervical Screening Ages 21–65', value: '75.4%–75.8% (declining trend)' },
    ],
  },
  'bench-family-cdc-nis-teen-yrbss': {
    id: 'bench-family-cdc-nis-teen-yrbss',
    kind: 'benchmark',
    label: 'CDC 2024 NIS-Teen & 2023 YRBSS Youth Health',
    title: 'National Immunization Survey–Teen 2024 (MMWR 74(30)), FluVaxView 2024–25 & 2023 Youth Risk Behavior Survey',
    agencyOrOrg: 'Centers for Disease Control and Prevention (CDC)',
    year: '2023–2025',
    url: 'https://www.cdc.gov/mmwr/volumes/74/wr/mm7430a1.htm',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'School-mandated teen vaccines hit 91.3% (Tdap) and 90.1% (MenACWY), but HPV completion stagnates at 62.9% and pediatric annual flu fell to 50.2% (2024–25). In CDC YRBSS 2023, only 24.6% of high-school youth meet daily 60-min physical activity and just 23.2% sleep ≥8 hrs on school nights (76.8% sleep-deprived).',
    keyMetrics: [
      { label: 'Teen Tdap / MenACWY / HPV UTD', value: '91.3% / 90.1% / 62.9%' },
      { label: 'Pediatric Annual Flu (2024–25)', value: '50.2% (-5.3 pp YoY)' },
      { label: 'Youth 60-Min Daily Activity', value: '24.6% (7/7 days, YRBSS)' },
      { label: 'High-School Sleep ≥8 Hrs', value: '23.2% (76.8% sleep-deprived)' },
    ],
  },
  'bench-family-nhtsa-child-teen': {
    id: 'bench-family-nhtsa-child-teen',
    kind: 'benchmark',
    label: 'NHTSA Car-Seat Misuse & Teen Crash Risk',
    title: 'NHTSA National Child Restraint Use Special Study (NCRUSS) & IIHS/CDC Teen Driver Fatality Facts',
    agencyOrOrg: 'NHTSA / IIHS / CDC',
    year: '2023–2024',
    url: 'https://www.nhtsa.gov/equipment/car-seats-and-booster-seats',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      '46.0% of all child car seats and boosters are installed or used improperly (54.0% proper use; misuse hits ~61% for forward-facing seats). Teen drivers aged 16–19 experience ~3× the fatal crash rate and >4× the total crash rate per mile driven compared with adults 20+ (~2,800–2,900 teen crash deaths/yr).',
    keyMetrics: [
      { label: 'Child Car-Seat Proper Use', value: '54.0% (46.0% misuse rate)' },
      { label: 'Teen Fatal Crash Multiplier', value: '~3× per mile vs. age 20+' },
      { label: 'Teen Total Crash Multiplier', value: '>4× per mile (GDL critical)' },
    ],
  },
  'bench-family-limra-term-life': {
    id: 'bench-family-limra-term-life',
    kind: 'benchmark',
    label: 'LIMRA / Policygenius Term Life Insurance (2024–25)',
    title: 'LIMRA Insurance Barometer Study & Policygenius Age-45 Level Term Life Rate Index',
    agencyOrOrg: 'LIMRA / Life Happens / Policygenius',
    year: '2024–2025',
    url: 'https://www.limra.com/en/research/research-abstracts-public/2024/2024-insurance-barometer-study/',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      '59% of parents with minor children carry life insurance, yet 47% report an active coverage gap. At age 45 (Preferred Non-Smoker), a 20-year $1M father policy (~$1,416/yr) plus a $500k mother homemaker-replacement policy (~$660/yr) totals ~$2,076/yr ($173/mo).',
    keyMetrics: [
      { label: 'Parent Life Insurance Ownership', value: '59% (47% report gap)' },
      { label: 'Age-45 Father ($1M 20-Yr Term)', value: '~$1,416/yr (~$118/mo)' },
      { label: 'Age-45 Mother ($500k 20-Yr Term)', value: '~$660/yr (~$55/mo)' },
    ],
  },
  'bench-family-college-529': {
    id: 'bench-family-college-529',
    kind: 'benchmark',
    label: 'College Board 2025–26 Pricing & Fed SCF 529 Plans',
    title: 'Trends in College Pricing 2025 (College Board) & Federal Reserve SCF 529 Plan Ownership',
    agencyOrOrg: 'College Board / Federal Reserve SCF / ICI',
    year: '2022–2026',
    url: 'https://research.collegeboard.org/trends/college-pricing',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      '2025–26 published 4-year tuition+fees+housing reached $103,400 public in-state ($25,850/yr) and $243,680 private nonprofit ($60,920/yr). Funding 100% public 4-year for 2 children requires $7,863/yr over 18 years (or $16,853/yr in a 10-yr catch-up), yet only 13%–14% of eligible families own a 529 (avg balance ~$34,084).',
    keyMetrics: [
      { label: '4-Yr Public In-State / Private', value: '$103,400 / $243,680 (2025–26)' },
      { label: '529 Ownership (Kids <18)', value: '13%–14% (avg bal ~$34,084)' },
      { label: '2-Kid 100% Public 529 Target', value: '$7,863/yr (18y) / $16,853/yr (10y)' },
    ],
  },
  'bench-family-ftc-minor-freeze': {
    id: 'bench-family-ftc-minor-freeze',
    kind: 'benchmark',
    label: 'FTC / CFPB / ITRC Minor Credit Security Freeze',
    title: 'Protected-Consumer Minor Credit Freezes (<16) & Child Identity Contamination Findings',
    agencyOrOrg: 'FTC / CFPB / Identity Theft Resource Center',
    year: '2023–2025',
    url: 'https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts',
    localDocPath: FAMILY_BENCHMARKS_DOC,
    summary:
      'Despite federal free protected-consumer freeze rights for minors under 16 at Equifax, Experian, and TransUnion (REC-153), proactive minor freeze adoption remains ≤3%—even though roughly 1 in 4 minors experience SSN contamination or synthetic identity fraud before age 18.',
    keyMetrics: [
      { label: 'Proactive Minor Credit Freeze', value: '≤3% adoption (Fréchet ceiling)' },
      { label: 'Minors Hit by SSN Fraud (<18)', value: '~25% (1 in 4 minors)' },
    ],
  },
};

export const ALL_NON_REC_CITATIONS: Record<string, CitationSource> = {
  ...REPORT_CITATIONS,
  ...BENCHMARK_CITATIONS,
};

// ---------------------------------------------------------------------------
// Exact IRS TY2024 / TY2025 RP 2024-40 / TY2025 OBBBA Tax & Cash-Flow Engine
// ---------------------------------------------------------------------------

export const HOUSING_PRESET_USD: Record<Exclude<HousingPreset, 'custom'>, number> = {
  'acs-mortgaged': 24420, // Census ACS 2024 median mortgaged SMOC ($2,035/mo)
  'cex-family': 34952, // BLS CEX 2024 Married Couples w/ Children Oldest 6-17 ($2,913/mo)
  'cex-solo': 19052, // BLS CEX 2024 1-Person Consumer Unit housing
  'paid-off': 7968, // Census ACS 2024 free-and-clear SMOC ($664/mo)
};

export const INSURANCE_DEDUP_SOLO_USD = 3000; // REC-096 ($2,100) + REC-078 ($900)
export const INSURANCE_DEDUP_FAMILY_USD = 3700; // REC-096 ($2,650) + REC-078 ($1,050)
export const PART_TIME_MOTHER_MEDIAN_USD = 22984; // BLS CPS 2024 PT Women 25+ ($442/wk)

const TAX_RULES: Record<
  TaxYearRuleSet,
  {
    stdDed: { single: number; mfj: number };
    brackets: {
      single: Array<[number, number]>;
      mfj: Array<[number, number]>;
    };
    ctcPerChild: number;
    ssWageBase: number;
  }
> = {
  '2024': {
    stdDed: { single: 14600, mfj: 29200 },
    brackets: {
      single: [
        [11600, 0.1],
        [47150, 0.12],
        [100525, 0.22],
        [191950, 0.24],
        [243725, 0.32],
        [609350, 0.35],
        [Number.POSITIVE_INFINITY, 0.37],
      ],
      mfj: [
        [23200, 0.1],
        [94300, 0.12],
        [201050, 0.22],
        [383900, 0.24],
        [487450, 0.32],
        [731200, 0.35],
        [Number.POSITIVE_INFINITY, 0.37],
      ],
    },
    ctcPerChild: 2000,
    ssWageBase: 168600,
  },
  '2025-rp': {
    stdDed: { single: 15000, mfj: 30000 },
    brackets: {
      single: [
        [11925, 0.1],
        [48475, 0.12],
        [103350, 0.22],
        [197300, 0.24],
        [250525, 0.32],
        [626350, 0.35],
        [Number.POSITIVE_INFINITY, 0.37],
      ],
      mfj: [
        [23850, 0.1],
        [96950, 0.12],
        [206700, 0.22],
        [394600, 0.24],
        [501050, 0.32],
        [751600, 0.35],
        [Number.POSITIVE_INFINITY, 0.37],
      ],
    },
    ctcPerChild: 2000,
    ssWageBase: 176100,
  },
  '2025-obbba': {
    stdDed: { single: 15750, mfj: 31500 },
    brackets: {
      single: [
        [11925, 0.1],
        [48475, 0.12],
        [103350, 0.22],
        [197300, 0.24],
        [250525, 0.32],
        [626350, 0.35],
        [Number.POSITIVE_INFINITY, 0.37],
      ],
      mfj: [
        [23850, 0.1],
        [96950, 0.12],
        [206700, 0.22],
        [394600, 0.24],
        [501050, 0.32],
        [751600, 0.35],
        [Number.POSITIVE_INFINITY, 0.37],
      ],
    },
    ctcPerChild: 2200,
    ssWageBase: 176100,
  },
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Exact Python-verified IRS Single vs. MFJ federal tax, FICA, state tax, housing,
 * de-duplicated compliance burden, and post-essentials cash-flow calculator.
 * Reconciles 100.0% with `docs/research/swarm_family_benchmarks_report.md` §§2.1–2.4.
 */
export function calculateTaxAndCashFlow(input: TaxCashFlowInput): TaxCashFlowResult {
  const taxYear: TaxYearRuleSet = input.taxYear ?? '2024';
  const rules = TAX_RULES[taxYear];
  const filingStatus = input.filingStatus;
  const breadwinnerGrossUsd = Math.max(0, input.breadwinnerGrossUsd);
  const spouseGrossUsd = filingStatus === 'mfj' ? Math.max(0, input.spouseGrossUsd ?? 0) : 0;
  const totalGrossUsd = breadwinnerGrossUsd + spouseGrossUsd;
  const qualifyingChildren = Math.max(0, Math.round(input.qualifyingChildren ?? (filingStatus === 'mfj' ? 2 : 0)));
  const stateTaxRatePct = Math.max(0, input.stateTaxRatePct ?? 4.0);

  const standardDeductionUsd = rules.stdDed[filingStatus];
  const taxableIncomeUsd = Math.max(0, totalGrossUsd - standardDeductionUsd);

  // Progressive federal tax + exact marginal bracket
  let preCreditFedExact = 0;
  let prevCap = 0;
  let federalMarginalBracketPct = 10;
  for (const [cap, rate] of rules.brackets[filingStatus]) {
    if (taxableIncomeUsd <= prevCap) break;
    const slice = Math.min(taxableIncomeUsd, cap) - prevCap;
    preCreditFedExact += slice * rate;
    federalMarginalBracketPct = Math.round(rate * 100);
    prevCap = cap;
  }

  // Child Tax Credit with statutory phaseout ($50 per $1,000 over $400k MFJ / $200k Single)
  const ctcPhaseoutThreshold = filingStatus === 'mfj' ? 400000 : 200000;
  const rawCtc = qualifyingChildren * rules.ctcPerChild;
  const excessThousands =
    totalGrossUsd > ctcPhaseoutThreshold ? Math.ceil((totalGrossUsd - ctcPhaseoutThreshold) / 1000) : 0;
  const maxCtc = Math.max(0, rawCtc - excessThousands * 50);
  const childTaxCreditUsd = Math.min(maxCtc, Math.round(preCreditFedExact));
  const fedTaxExact = Math.max(0, preCreditFedExact - maxCtc);

  // Per-earner FICA (6.2% OASDI up to wage base + 1.45% Medicare + 0.9% Addl Medicare)
  const oasdiExact =
    Math.min(breadwinnerGrossUsd, rules.ssWageBase) * 0.062 +
    Math.min(spouseGrossUsd, rules.ssWageBase) * 0.062;
  const addlMedThreshold = filingStatus === 'mfj' ? 250000 : 200000;
  const medicareExact =
    totalGrossUsd * 0.0145 + Math.max(0, totalGrossUsd - addlMedThreshold) * 0.009;
  const ficaExact = oasdiExact + medicareExact;

  const stateTaxExact = totalGrossUsd * (stateTaxRatePct / 100);
  const totalTaxExact = fedTaxExact + ficaExact + stateTaxExact;
  const afterTaxNetExact = totalGrossUsd - totalTaxExact;

  const fedTaxUsd = Math.round(fedTaxExact);
  const ficaUsd = Math.round(ficaExact);
  const stateTaxUsd = Math.round(stateTaxExact);
  const totalTaxUsd = Math.round(totalTaxExact);
  const afterTaxNetUsd = Math.round(afterTaxNetExact);
  const effectiveTaxRatePct = totalGrossUsd > 0 ? round1((totalTaxExact / totalGrossUsd) * 100) : 0;

  const housingPreset = input.housingPreset ?? 'acs-mortgaged';
  const housingAnnualUsd =
    housingPreset === 'custom'
      ? Math.max(0, input.customHousingAnnualUsd ?? HOUSING_PRESET_USD['acs-mortgaged'])
      : HOUSING_PRESET_USD[housingPreset];
  const postHousingCashFlowUsd = afterTaxNetUsd - housingAnnualUsd;

  const isFamily = filingStatus === 'mfj';
  const insuranceDedupUsd =
    input.insuranceDedupUsd ?? (isFamily ? INSURANCE_DEDUP_FAMILY_USD : INSURANCE_DEDUP_SOLO_USD);
  const complianceAllUsd = input.complianceAllUsd ?? (isFamily ? 37006 : 15313);
  const complianceBaseUsd = input.complianceBaseUsd ?? (isFamily ? 34445 : 13451);

  const dedupComplianceAllUsd = Math.max(0, complianceAllUsd - insuranceDedupUsd);
  const dedupComplianceBaseUsd = Math.max(0, complianceBaseUsd - insuranceDedupUsd);

  const headlineBasePctOfGross = totalGrossUsd > 0 ? round1((complianceBaseUsd / totalGrossUsd) * 100) : 0;
  const headlineAllPctOfGross = totalGrossUsd > 0 ? round1((complianceAllUsd / totalGrossUsd) * 100) : 0;
  const headlineBasePctOfNet = afterTaxNetUsd > 0 ? round1((complianceBaseUsd / afterTaxNetUsd) * 100) : 0;
  const headlineAllPctOfNet = afterTaxNetUsd > 0 ? round1((complianceAllUsd / afterTaxNetUsd) * 100) : 0;

  const dedupBasePctOfPostHousing =
    postHousingCashFlowUsd > 0 ? round1((dedupComplianceBaseUsd / postHousingCashFlowUsd) * 100) : 999;
  const dedupAllPctOfPostHousing =
    postHousingCashFlowUsd > 0 ? round1((dedupComplianceAllUsd / postHousingCashFlowUsd) * 100) : 999;

  const kffHealthPremiumUsd = input.kffHealthPremiumUsd ?? (isFamily ? 6296 : 1368);
  const usdaFoodUsd = input.usdaFoodUsd ?? (isFamily ? 13434 : 4395);
  const termLifeUsd = input.termLifeUsd ?? (isFamily ? 2076 : 0);
  const college529AnnualUsd = input.college529AnnualUsd ?? 0;

  const postEssentialsResidualUsd =
    postHousingCashFlowUsd - kffHealthPremiumUsd - usdaFoodUsd - termLifeUsd;
  const postEssentialsAnd529ResidualUsd = postEssentialsResidualUsd - college529AnnualUsd;

  return {
    taxYear,
    filingStatus,
    qualifyingChildren,
    breadwinnerGrossUsd,
    spouseGrossUsd,
    totalGrossUsd,
    standardDeductionUsd,
    taxableIncomeUsd,
    preCreditFedTaxUsd: Math.round(preCreditFedExact),
    childTaxCreditUsd,
    fedTaxUsd,
    federalMarginalBracketPct,
    ficaUsd,
    stateTaxUsd,
    totalTaxUsd,
    effectiveTaxRatePct,
    afterTaxNetUsd,
    housingAnnualUsd,
    postHousingCashFlowUsd,
    insuranceDedupUsd,
    dedupComplianceBaseUsd,
    dedupComplianceAllUsd,
    headlineBasePctOfGross,
    headlineAllPctOfGross,
    headlineBasePctOfNet,
    headlineAllPctOfNet,
    dedupBasePctOfPostHousing,
    dedupAllPctOfPostHousing,
    postEssentialsResidualUsd,
    postEssentialsAnd529ResidualUsd,
  };
}

// ---------------------------------------------------------------------------
// Original Solo-Male Income Scenarios (100% Backwards-Compatible)
// ---------------------------------------------------------------------------

export const INCOME_SCENARIOS: IncomeScenario[] = [
  {
    id: 'bls-men-45-54-4pct',
    label: 'BLS Men 45–54 ($76,284 · 4% State Tax)',
    cohort: 'Full-time wage & salary men, ages 45–54 (2024 annual avg)',
    year: '2024',
    stateTaxLabel: '4.0% eff. state tax',
    stateTaxRatePct: 4.0,
    grossUsd: 76284,
    fedTaxUsd: 8623,
    ficaUsd: 5836,
    stateTaxUsd: 3051,
    effectiveTaxRatePct: 23.0,
    afterTaxNetUsd: 58773,
    mortgageSmocAnnualUsd: 24420,
    freeAndClearSmocAnnualUsd: 7968,
    postMortgageCashFlowUsd: 34353,
    postFreeAndClearCashFlowUsd: 50805,
    headlineBasePctOfGross: 17.6,
    headlineAllPctOfGross: 20.1,
    headlineBasePctOfNet: 22.9,
    headlineAllPctOfNet: 26.1,
    dedupBasePctOfPostMortgage: 30.4,
    dedupAllPctOfPostMortgage: 35.8,
    dedupBasePctOfFreeClear: 20.6,
    dedupAllPctOfFreeClear: 24.2,
    citationId: 'bench-bls-earnings-2024',
  },
  {
    id: 'bls-men-45-54-0pct',
    label: 'BLS Men 45–54 ($76,284 · No-Tax State)',
    cohort: 'Full-time wage & salary men, ages 45–54 (2024 annual avg)',
    year: '2024',
    stateTaxLabel: '0% (No-tax state)',
    stateTaxRatePct: 0,
    grossUsd: 76284,
    fedTaxUsd: 8623,
    ficaUsd: 5836,
    stateTaxUsd: 0,
    effectiveTaxRatePct: 19.0,
    afterTaxNetUsd: 61825,
    mortgageSmocAnnualUsd: 24420,
    freeAndClearSmocAnnualUsd: 7968,
    postMortgageCashFlowUsd: 37405,
    postFreeAndClearCashFlowUsd: 53857,
    headlineBasePctOfGross: 17.6,
    headlineAllPctOfGross: 20.1,
    headlineBasePctOfNet: 21.8,
    headlineAllPctOfNet: 24.8,
    dedupBasePctOfPostMortgage: 27.9,
    dedupAllPctOfPostMortgage: 32.9,
    dedupBasePctOfFreeClear: 19.4,
    dedupAllPctOfFreeClear: 22.9,
    citationId: 'bench-bls-earnings-2024',
  },
  {
    id: 'bls-men-55-64-4pct',
    label: 'BLS Men 55–64 ($74,984 · 4% State Tax)',
    cohort: 'Full-time wage & salary men, ages 55–64 (Q4 2024)',
    year: '2024',
    stateTaxLabel: '4.0% eff. state tax',
    stateTaxRatePct: 4.0,
    grossUsd: 74984,
    fedTaxUsd: 8337,
    ficaUsd: 5736,
    stateTaxUsd: 2999,
    effectiveTaxRatePct: 22.8,
    afterTaxNetUsd: 57911,
    mortgageSmocAnnualUsd: 24420,
    freeAndClearSmocAnnualUsd: 7968,
    postMortgageCashFlowUsd: 33491,
    postFreeAndClearCashFlowUsd: 49943,
    headlineBasePctOfGross: 17.9,
    headlineAllPctOfGross: 20.4,
    headlineBasePctOfNet: 23.2,
    headlineAllPctOfNet: 26.4,
    dedupBasePctOfPostMortgage: 31.2,
    dedupAllPctOfPostMortgage: 36.8,
    dedupBasePctOfFreeClear: 20.9,
    dedupAllPctOfFreeClear: 24.7,
    citationId: 'bench-bls-earnings-2024',
  },
  {
    id: 'census-ft-male-4pct',
    label: 'Census FT Male ($71,090 · 4% State Tax)',
    cohort: 'Full-time, year-round male workers 15+ (Census P60-286)',
    year: '2024',
    stateTaxLabel: '4.0% eff. state tax',
    stateTaxRatePct: 4.0,
    grossUsd: 71090,
    fedTaxUsd: 7481,
    ficaUsd: 5438,
    stateTaxUsd: 2844,
    effectiveTaxRatePct: 22.2,
    afterTaxNetUsd: 55327,
    mortgageSmocAnnualUsd: 24420,
    freeAndClearSmocAnnualUsd: 7968,
    postMortgageCashFlowUsd: 30907,
    postFreeAndClearCashFlowUsd: 47359,
    headlineBasePctOfGross: 18.9,
    headlineAllPctOfGross: 21.5,
    headlineBasePctOfNet: 24.3,
    headlineAllPctOfNet: 27.7,
    dedupBasePctOfPostMortgage: 33.8,
    dedupAllPctOfPostMortgage: 39.8,
    dedupBasePctOfFreeClear: 22.1,
    dedupAllPctOfFreeClear: 26.0,
    citationId: 'bench-census-p60-286',
  },
  {
    id: 'census-ft-male-0pct',
    label: 'Census FT Male ($71,090 · No-Tax State)',
    cohort: 'Full-time, year-round male workers 15+ (Census P60-286)',
    year: '2024',
    stateTaxLabel: '0% (No-tax state)',
    stateTaxRatePct: 0,
    grossUsd: 71090,
    fedTaxUsd: 7481,
    ficaUsd: 5438,
    stateTaxUsd: 0,
    effectiveTaxRatePct: 18.2,
    afterTaxNetUsd: 58171,
    mortgageSmocAnnualUsd: 24420,
    freeAndClearSmocAnnualUsd: 7968,
    postMortgageCashFlowUsd: 33751,
    postFreeAndClearCashFlowUsd: 50203,
    headlineBasePctOfGross: 18.9,
    headlineAllPctOfGross: 21.5,
    headlineBasePctOfNet: 23.1,
    headlineAllPctOfNet: 26.3,
    dedupBasePctOfPostMortgage: 31.0,
    dedupAllPctOfPostMortgage: 36.5,
    dedupBasePctOfFreeClear: 20.8,
    dedupAllPctOfFreeClear: 24.5,
    citationId: 'bench-census-p60-286',
  },
  {
    id: 'census-solo-male-4pct',
    label: 'Census Male Solo HH ($58,000 · 4% State Tax)',
    cohort: 'Single-person / nonfamily male householders (lower-bound stress test)',
    year: '2024',
    stateTaxLabel: '4.0% eff. state tax',
    stateTaxRatePct: 4.0,
    grossUsd: 58000,
    fedTaxUsd: 4976,
    ficaUsd: 4437,
    stateTaxUsd: 2320,
    effectiveTaxRatePct: 20.2,
    afterTaxNetUsd: 46267,
    mortgageSmocAnnualUsd: 24420,
    freeAndClearSmocAnnualUsd: 7968,
    postMortgageCashFlowUsd: 21847,
    postFreeAndClearCashFlowUsd: 38299,
    headlineBasePctOfGross: 23.2,
    headlineAllPctOfGross: 26.4,
    headlineBasePctOfNet: 29.1,
    headlineAllPctOfNet: 33.1,
    dedupBasePctOfPostMortgage: 47.8,
    dedupAllPctOfPostMortgage: 56.4,
    dedupBasePctOfFreeClear: 27.3,
    dedupAllPctOfFreeClear: 32.1,
    citationId: 'bench-census-p60-286',
  },
];

// ---------------------------------------------------------------------------
// Multi-Persona Family & Single-Female Income Scenarios (TY2024 Verified)
// ---------------------------------------------------------------------------

function buildFamilyScenario(spec: {
  id: string;
  label: string;
  cohort: string;
  filingStatus: 'single' | 'mfj';
  qualifyingChildren: number;
  personas: PersonaId[];
  motherWorkMode?: MotherWorkMode;
  breadwinnerGrossUsd: number;
  spouseGrossUsd?: number;
  stateTaxRatePct?: number;
  complianceBaseUsd: number;
  complianceAllUsd: number;
  insuranceDedupUsd: number;
  kffHealthPremiumUsd: number;
  usdaLowCostFoodUsd: number;
  usdaModCostFoodUsd: number;
  termLifeUsd: number;
  citationId: string;
}): FamilyIncomeScenario {
  const stateTaxRatePct = spec.stateTaxRatePct ?? 4.0;
  const acs = calculateTaxAndCashFlow({
    filingStatus: spec.filingStatus,
    breadwinnerGrossUsd: spec.breadwinnerGrossUsd,
    spouseGrossUsd: spec.spouseGrossUsd ?? 0,
    qualifyingChildren: spec.qualifyingChildren,
    stateTaxRatePct,
    housingPreset: 'acs-mortgaged',
    complianceAllUsd: spec.complianceAllUsd,
    complianceBaseUsd: spec.complianceBaseUsd,
    insuranceDedupUsd: spec.insuranceDedupUsd,
    kffHealthPremiumUsd: spec.kffHealthPremiumUsd,
    usdaFoodUsd: spec.usdaLowCostFoodUsd,
    termLifeUsd: spec.termLifeUsd,
  });
  const cex = calculateTaxAndCashFlow({
    filingStatus: spec.filingStatus,
    breadwinnerGrossUsd: spec.breadwinnerGrossUsd,
    spouseGrossUsd: spec.spouseGrossUsd ?? 0,
    qualifyingChildren: spec.qualifyingChildren,
    stateTaxRatePct,
    housingPreset: 'cex-family',
    complianceAllUsd: spec.complianceAllUsd,
    complianceBaseUsd: spec.complianceBaseUsd,
    insuranceDedupUsd: spec.insuranceDedupUsd,
    kffHealthPremiumUsd: spec.kffHealthPremiumUsd,
    usdaFoodUsd: spec.usdaLowCostFoodUsd,
    termLifeUsd: spec.termLifeUsd,
  });
  const freeClear = calculateTaxAndCashFlow({
    filingStatus: spec.filingStatus,
    breadwinnerGrossUsd: spec.breadwinnerGrossUsd,
    spouseGrossUsd: spec.spouseGrossUsd ?? 0,
    qualifyingChildren: spec.qualifyingChildren,
    stateTaxRatePct,
    housingPreset: 'paid-off',
    complianceAllUsd: spec.complianceAllUsd,
    complianceBaseUsd: spec.complianceBaseUsd,
    insuranceDedupUsd: spec.insuranceDedupUsd,
    kffHealthPremiumUsd: spec.kffHealthPremiumUsd,
    usdaFoodUsd: spec.usdaLowCostFoodUsd,
    termLifeUsd: spec.termLifeUsd,
  });

  return {
    id: spec.id,
    label: spec.label,
    cohort: spec.cohort,
    year: '2024',
    stateTaxLabel: stateTaxRatePct === 0 ? '0% (No-tax state)' : `${stateTaxRatePct.toFixed(1)}% eff. state tax`,
    stateTaxRatePct,
    grossUsd: acs.totalGrossUsd,
    fedTaxUsd: acs.fedTaxUsd,
    ficaUsd: acs.ficaUsd,
    stateTaxUsd: acs.stateTaxUsd,
    effectiveTaxRatePct: acs.effectiveTaxRatePct,
    afterTaxNetUsd: acs.afterTaxNetUsd,
    mortgageSmocAnnualUsd: HOUSING_PRESET_USD['acs-mortgaged'],
    freeAndClearSmocAnnualUsd: HOUSING_PRESET_USD['paid-off'],
    postMortgageCashFlowUsd: acs.postHousingCashFlowUsd,
    postFreeAndClearCashFlowUsd: freeClear.postHousingCashFlowUsd,
    headlineBasePctOfGross: acs.headlineBasePctOfGross,
    headlineAllPctOfGross: acs.headlineAllPctOfGross,
    headlineBasePctOfNet: acs.headlineBasePctOfNet,
    headlineAllPctOfNet: acs.headlineAllPctOfNet,
    dedupBasePctOfPostMortgage: acs.dedupBasePctOfPostHousing,
    dedupAllPctOfPostMortgage: acs.dedupAllPctOfPostHousing,
    dedupBasePctOfFreeClear: freeClear.dedupBasePctOfPostHousing,
    dedupAllPctOfFreeClear: freeClear.dedupAllPctOfPostHousing,
    citationId: spec.citationId,
    filingStatus: spec.filingStatus,
    qualifyingChildren: spec.qualifyingChildren,
    personas: spec.personas,
    motherWorkMode: spec.motherWorkMode,
    breadwinnerGrossUsd: spec.breadwinnerGrossUsd,
    spouseGrossUsd: spec.spouseGrossUsd ?? 0,
    childTaxCreditUsd: acs.childTaxCreditUsd,
    federalMarginalBracketPct: acs.federalMarginalBracketPct,
    cexFamilyHousingUsd: HOUSING_PRESET_USD['cex-family'],
    postCexFamilyCashFlowUsd: cex.postHousingCashFlowUsd,
    complianceBaseUsd: spec.complianceBaseUsd,
    complianceAllUsd: spec.complianceAllUsd,
    insuranceDedupUsd: spec.insuranceDedupUsd,
    dedupBasePctOfCexFamily: cex.dedupBasePctOfPostHousing,
    dedupAllPctOfCexFamily: cex.dedupAllPctOfPostHousing,
    kffHealthPremiumUsd: spec.kffHealthPremiumUsd,
    usdaLowCostFoodUsd: spec.usdaLowCostFoodUsd,
    usdaModCostFoodUsd: spec.usdaModCostFoodUsd,
    termLifeUsd: spec.termLifeUsd,
    residualLowCostAcsUsd: acs.postEssentialsResidualUsd,
    residualLowCostCexUsd: cex.postEssentialsResidualUsd,
  };
}

export const FAMILY_INCOME_SCENARIOS: FamilyIncomeScenario[] = [
  // Single Male (included in unified family matrix for side-by-side comparison)
  buildFamilyScenario({
    id: 'solo-male-76k-4pct',
    label: 'Single Male — BLS Men 45–54 ($76,284 · 4% State)',
    cohort: 'Solo FT wage & salary man, ages 45–54 (2024 baseline)',
    filingStatus: 'single',
    qualifyingChildren: 0,
    personas: ['single-male'],
    breadwinnerGrossUsd: 76284,
    complianceBaseUsd: 13451,
    complianceAllUsd: 15313,
    insuranceDedupUsd: INSURANCE_DEDUP_SOLO_USD,
    kffHealthPremiumUsd: 1368,
    usdaLowCostFoodUsd: 4395,
    usdaModCostFoodUsd: 5504,
    termLifeUsd: 0,
    citationId: 'bench-bls-earnings-2024',
  }),
  // Single Female scenarios
  buildFamilyScenario({
    id: 'solo-female-60k-4pct',
    label: 'Single Female — BLS Women 45–54 ($60,632 · 4% State)',
    cohort: 'Solo FT wage & salary woman, ages 45–54 (79.5% of male median)',
    filingStatus: 'single',
    qualifyingChildren: 0,
    personas: ['single-female'],
    breadwinnerGrossUsd: 60632,
    complianceBaseUsd: 12901,
    complianceAllUsd: 14763,
    insuranceDedupUsd: INSURANCE_DEDUP_SOLO_USD,
    kffHealthPremiumUsd: 1368,
    usdaLowCostFoodUsd: 3820,
    usdaModCostFoodUsd: 4638,
    termLifeUsd: 0,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  buildFamilyScenario({
    id: 'solo-female-57k-4pct',
    label: 'Single Female — Census FT Women ($57,520 · 4% State)',
    cohort: 'Full-time year-round female workers (Census P60-286)',
    filingStatus: 'single',
    qualifyingChildren: 0,
    personas: ['single-female'],
    breadwinnerGrossUsd: 57520,
    complianceBaseUsd: 12901,
    complianceAllUsd: 14763,
    insuranceDedupUsd: INSURANCE_DEDUP_SOLO_USD,
    kffHealthPremiumUsd: 1368,
    usdaLowCostFoodUsd: 3820,
    usdaModCostFoodUsd: 4638,
    termLifeUsd: 0,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  buildFamilyScenario({
    id: 'solo-female-44k-4pct',
    label: 'Single Female — Solo HH Median ($44,870 · 4% State)',
    cohort: 'Female nonfamily / 1-person householders (lower-bound stress test)',
    filingStatus: 'single',
    qualifyingChildren: 0,
    personas: ['single-female'],
    breadwinnerGrossUsd: 44870,
    complianceBaseUsd: 12901,
    complianceAllUsd: 14763,
    insuranceDedupUsd: INSURANCE_DEDUP_SOLO_USD,
    kffHealthPremiumUsd: 1368,
    usdaLowCostFoodUsd: 3820,
    usdaModCostFoodUsd: 4638,
    termLifeUsd: 0,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  // Married 1-Earner (SAHM)
  buildFamilyScenario({
    id: 'mfj-1e-76k-4pct',
    label: 'MFJ 1-Earner SAHM — Same Salary ($76,284 · 4% State)',
    cohort: 'Same-salary married father ($76,284) + SAHM wife ($0) + 2 kids',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'stay-at-home',
    breadwinnerGrossUsd: 76284,
    spouseGrossUsd: 0,
    complianceBaseUsd: 34445,
    complianceAllUsd: 37006,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-irs-mfj-obbba',
  }),
  buildFamilyScenario({
    id: 'mfj-1e-76k-0pct',
    label: 'MFJ 1-Earner SAHM — Same Salary ($76,284 · No-Tax State)',
    cohort: 'Same-salary married father ($76,284) + SAHM wife ($0) + 2 kids (0% state)',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'stay-at-home',
    breadwinnerGrossUsd: 76284,
    spouseGrossUsd: 0,
    stateTaxRatePct: 0,
    complianceBaseUsd: 34445,
    complianceAllUsd: 37006,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-irs-mfj-obbba',
  }),
  buildFamilyScenario({
    id: 'mfj-1e-86k-4pct',
    label: 'MFJ 1-Earner SAHM — Peak Married Male ($86,502 · 4% State)',
    cohort: 'St. Louis Fed marriage-premium peak breadwinner ($86,502) + SAHM wife',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'stay-at-home',
    breadwinnerGrossUsd: 86502,
    spouseGrossUsd: 0,
    complianceBaseUsd: 34445,
    complianceAllUsd: 37006,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  buildFamilyScenario({
    id: 'mfj-1e-90k-4pct',
    label: 'MFJ 1-Earner SAHM — Upper-Mid Breadwinner ($90,000 · 4% State)',
    cohort: 'Upper-mid single-earner breadwinner ($90,000) + SAHM wife + 2 kids',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'stay-at-home',
    breadwinnerGrossUsd: 90000,
    spouseGrossUsd: 0,
    complianceBaseUsd: 34445,
    complianceAllUsd: 37006,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  // Married 1.5-Earner (Part-Time Mother $22,984)
  buildFamilyScenario({
    id: 'mfj-15e-99k-4pct',
    label: 'MFJ 1.5-Earner — $76.3k + PT Wife $23.0k ($99,268 · 4% State)',
    cohort: '1.5-earner tax sweet spot: $76,284 father + $22,984 part-time mother (12% bracket)',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'part-time',
    breadwinnerGrossUsd: 76284,
    spouseGrossUsd: PART_TIME_MOTHER_MEDIAN_USD,
    complianceBaseUsd: 36425,
    complianceAllUsd: 38986,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-irs-mfj-obbba',
  }),
  buildFamilyScenario({
    id: 'mfj-15e-109k-4pct',
    label: 'MFJ 1.5-Earner — $86.5k + PT Wife $23.0k ($109,486 · 4% State)',
    cohort: 'Peak married father ($86,502) + part-time mother ($22,984) — stays in 12% MFJ bracket',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'part-time',
    breadwinnerGrossUsd: 86502,
    spouseGrossUsd: PART_TIME_MOTHER_MEDIAN_USD,
    complianceBaseUsd: 36425,
    complianceAllUsd: 38986,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  // Married Dual-Earner Reference Benchmarks
  buildFamilyScenario({
    id: 'mfj-dual-133k-4pct',
    label: 'MFJ Dual-Earner — Census ACS w/ Kids ($132,959 · 4% State)',
    cohort: 'Census ACS 2024 B19126 married-couple families with own children <18',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'part-time',
    breadwinnerGrossUsd: 76284,
    spouseGrossUsd: 56675,
    complianceBaseUsd: 36425,
    complianceAllUsd: 38986,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-bls-earnings-cex',
  }),
  buildFamilyScenario({
    id: 'mfj-dual-143k-4pct',
    label: 'MFJ Dual-Earner — Census CPS F-10 w/ Kids ($143,000 · 4% State)',
    cohort: 'Census CPS Table F-10 married-couple families with related children <18',
    filingStatus: 'mfj',
    qualifyingChildren: 2,
    personas: ['married-father', 'married-mother'],
    motherWorkMode: 'part-time',
    breadwinnerGrossUsd: 86502,
    spouseGrossUsd: 56498,
    complianceBaseUsd: 36425,
    complianceAllUsd: 38986,
    insuranceDedupUsd: INSURANCE_DEDUP_FAMILY_USD,
    kffHealthPremiumUsd: 6296,
    usdaLowCostFoodUsd: 13434,
    usdaModCostFoodUsd: 16448,
    termLifeUsd: 2076,
    citationId: 'bench-family-bls-earnings-cex',
  }),
];

export function getFamilyIncomeScenario(id: string): FamilyIncomeScenario {
  return (
    FAMILY_INCOME_SCENARIOS.find((s) => s.id === id) ??
    FAMILY_INCOME_SCENARIOS.find((s) => s.id === 'mfj-1e-76k-4pct') ??
    FAMILY_INCOME_SCENARIOS[0]
  );
}

export function getDefaultIncomeScenarioForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): string {
  switch (persona) {
    case 'single-male':
      return 'bls-men-45-54-4pct';
    case 'single-female':
      return 'solo-female-60k-4pct';
    case 'married-father':
    case 'married-mother':
      return motherWorkMode === 'part-time' ? 'mfj-15e-99k-4pct' : 'mfj-1e-76k-4pct';
  }
}

export function getIncomeScenariosForPersona(persona: PersonaId): FamilyIncomeScenario[] {
  return FAMILY_INCOME_SCENARIOS.filter((s) => s.personas.includes(persona));
}

// ---------------------------------------------------------------------------
// Empirical Real-World Compliance Rates (Solo + Family / Women's / Pediatric)
// ---------------------------------------------------------------------------

export const EMPIRICAL_COMPLIANCE_RATES: EmpiricalComplianceRate[] = [
  {
    id: 'emp-sodium',
    domain: 'Dietary Sodium (<2,300 mg/day)',
    recIds: ['REC-004'],
    overallRateLabel: '~10%–11% adults (~2% adult men)',
    overallRatePct: 2.0,
    targetCohortLabel: '~2% of adult men (~98% exceed 2,300 mg/day)',
    surveyMeta: 'CDC NHANES / DGA 2020–2025',
    citationId: 'bench-cdc-sodium',
    caveat: 'Single rarest target-cohort directive; sets the Fréchet upper bound at ≤2.0%.',
  },
  {
    id: 'emp-flood',
    domain: 'Flood Insurance (NFIP / Private)',
    recIds: ['REC-078'],
    overallRateLabel: '~4% of U.S. homes',
    overallRatePct: 4.0,
    targetCohortLabel: '14% even among high-risk SFHA properties',
    surveyMeta: 'FEMA / GAO-27-108012 (2024–2025)',
    citationId: 'bench-fema-nfip',
    caveat: '86% of high-risk homes lack NFIP policies despite ~$25,000 average loss per inch of water.',
  },
  {
    id: 'emp-veg-fruit',
    domain: 'Daily Vegetables (2–3 cups) & Fruit',
    recIds: ['REC-004'],
    overallRateLabel: '10.0% vegetables / 12.3% fruit',
    overallRatePct: 10.0,
    targetCohortLabel: '10.1% of men for fruit (lowest group); 12.5% age 51+ veg',
    surveyMeta: '2019 BRFSS (MMWR Jan 2022) / USDA HEI 56–59/100',
    citationId: 'bench-cdc-fruits-veg',
    caveat: 'Sets Fréchet upper bound at ≤10.0% even if sodium and flood insurance are waived.',
  },
  {
    id: 'emp-credit-freeze',
    domain: 'Proactive Credit Security Freeze',
    recIds: ['REC-094'],
    overallRateLabel: '17% active freeze/alert (<33% ever)',
    overallRatePct: 17.0,
    targetCohortLabel: 'Majority remain open-by-default after breaches',
    surveyMeta: 'LendingTree / ITRC / FTC (2021–2024)',
    citationId: 'bench-credit-freeze',
    caveat: 'Requires maintaining 4 separate bureau accounts (Equifax, Experian, TransUnion, ChexSystems).',
  },
  {
    id: 'emp-radon',
    domain: 'Home Radon Gas Testing',
    recIds: ['REC-041'],
    overallRateLabel: '~20% ever tested (~12% past 5 yrs)',
    overallRatePct: 20.0,
    targetCohortLabel: '~80% never tested; 1 in 15 homes ≥4 pCi/L',
    surveyMeta: 'EPA / ALA / Prevent Cancer Foundation (2024–2026)',
    citationId: 'bench-epa-radon',
    caveat: 'EPA recommends re-testing every 2 years; #1 cause of lung cancer in non-smokers (~21k deaths/yr).',
  },
  {
    id: 'emp-exercise',
    domain: 'Physical Activity (Aerobic + Resistance)',
    recIds: ['REC-001', 'REC-002'],
    overallRateLabel: '24.2% U.S. adults',
    overallRatePct: 21.6,
    targetCohortLabel: '21.6% men 50–64 (29.4% men 35–49; 28.3% all men)',
    surveyMeta: '2020 NHIS (CDC NCHS Data Brief No. 443)',
    citationId: 'bench-cdc-nhis-exercise',
    caveat: 'Aerobic-only is higher (52.3% men in 2024 NHIS), but dual compliance collapses with age.',
  },
  {
    id: 'emp-covid-vax',
    domain: 'Updated Seasonal COVID-19 Vaccine',
    recIds: ['REC-016'],
    overallRateLabel: '~20%–23% adults 18+',
    overallRatePct: 21.5,
    targetCohortLabel: 'Below 40%–44% rate of age 65+ cohort',
    surveyMeta: 'CDC NIS-FRVM (2024–25 Season)',
    citationId: 'bench-cdc-covid-vax',
    caveat: 'Annual updated formulation recommended for all adults.',
  },
  {
    id: 'emp-will',
    domain: 'Last Will & Testament',
    recIds: ['REC-097'],
    overallRateLabel: '24% (2025; down from 32% in 2024)',
    overallRatePct: 24.0,
    targetCohortLabel: '~2 in 3 middle-aged adults lack updated wills',
    surveyMeta: 'Caring.com Wills Survey (2024–2025)',
    citationId: 'bench-caring-wills',
    caveat: 'Without a spouse, intestacy and lack of durable Financial POA freeze mortgage/bill payments.',
  },
  {
    id: 'emp-shingrix',
    domain: 'Shingrix (RZV) 2-Dose Series (Age 50+)',
    recIds: ['REC-018'],
    overallRateLabel: '28.7% (age 50+, 2024)',
    overallRatePct: 28.7,
    targetCohortLabel: 'Directly measures eligible 50+ cohort (up from 24.1% in 2023)',
    surveyMeta: 'CDC AdultVaxView / NHIS (2024)',
    citationId: 'bench-cdc-shingrix',
    caveat: 'Requires 2 doses spaced 2–6 months apart starting at age 50.',
  },
  {
    id: 'emp-passwords',
    domain: 'Password Manager & Unique Passwords',
    recIds: ['REC-079'],
    overallRateLabel: '32% password manager / 38% unique',
    overallRatePct: 32.0,
    targetCohortLabel: '69% overwhelmed; 41% write passwords on paper',
    surveyMeta: 'Pew Research / NCA Oh, Behave! (2023–2024)',
    citationId: 'bench-pew-passwords',
    caveat: 'Solo homeowners must also escrow break-glass recovery credentials for incapacity POA.',
  },
  {
    id: 'emp-advance-directive',
    domain: 'Advance Directive / Living Will',
    recIds: ['REC-038', 'REC-097'],
    overallRateLabel: '36.7% any directive / 29.3% living will',
    overallRatePct: 36.7,
    targetCohortLabel: 'Flat (~1 in 3) across healthy & chronically ill adults',
    surveyMeta: 'Yadav et al., Health Affairs 36(7) (150 studies)',
    citationId: 'bench-health-affairs-advance-dir',
    caveat: 'Urgent for single 1-person households lacking a default legal spouse surrogate.',
  },
  {
    id: 'emp-flu-vax',
    domain: 'Annual Influenza Vaccination',
    recIds: ['REC-015'],
    overallRateLabel: '~42%–45% adults overall',
    overallRatePct: 42.1,
    targetCohortLabel: '42.1% adults aged 50–64 in 2024–25 (46.2% in 2023–24)',
    surveyMeta: 'CDC FluVaxView BRFSS (2024–25)',
    citationId: 'bench-cdc-fluvax',
    caveat: 'ACA zero-copay when administered in-network or at retail pharmacy.',
  },
  {
    id: 'emp-fema-kit',
    domain: 'FEMA 72-Hour Disaster Kit & Plan',
    recIds: ['REC-073', 'REC-074'],
    overallRateLabel: '48% supplies (~33% full kit) / 37% plan',
    overallRatePct: 48.0,
    targetCohortLabel: '~51% believe they are prepared vs. 32% saved for disasters',
    surveyMeta: 'FEMA National Household Survey (2023–2024)',
    citationId: 'bench-fema-nhs-kit',
    caveat: 'Requires biannual rotation of water, food, Rx meds, and NOAA weather radio batteries.',
  },
  {
    id: 'emp-401k',
    domain: 'Employer 401(k) / Retirement Participation',
    recIds: ['REC-098'],
    overallRateLabel: '53% private workers participate',
    overallRatePct: 53.0,
    targetCohortLabel: '72% access (59% small firms <100 vs. 90% firms 500+)',
    surveyMeta: 'BLS NCS Employee Benefits (March 2025)',
    citationId: 'bench-bls-ncs-leave-2025',
    caveat: '73% take-up given access; catch-up contributions unlock at age 50.',
  },
  {
    id: 'emp-mfa',
    domain: 'Multi-Factor Authentication (MFA)',
    recIds: ['REC-080'],
    overallRateLabel: '~55% on some accounts (28% ID prompt)',
    overallRatePct: 55.0,
    targetCohortLabel: 'Concentrated in banking; rare for phishing-resistant FIDO2',
    surveyMeta: 'Pew / NCA / CISA (2019–2024)',
    citationId: 'bench-cisa-mfa',
    caveat: 'CISA prioritizes phishing-resistant FIDO2/passkeys over SMS OTP.',
  },
  {
    id: 'emp-emergency-fund',
    domain: '3-Month Emergency / Rainy-Day Fund',
    recIds: ['REC-092'],
    overallRateLabel: '55% have 3-mo fund (63% cover $400)',
    overallRatePct: 55.0,
    targetCohortLabel: '37% cannot cover $400 shock in cash; 13% cannot pay at all',
    surveyMeta: 'Federal Reserve SHED 2024 (pub. May 2025)',
    citationId: 'bench-fed-shed-2024',
    caveat: 'Single-earner homeowners carry 100% layoff + roof/HVAC failure liquidity risk.',
  },
  {
    id: 'emp-sleep',
    domain: 'Nightly Sleep ≥7 Hours',
    recIds: ['REC-021'],
    overallRateLabel: '63.2% adults (63% men)',
    overallRatePct: 61.0,
    targetCohortLabel: '61% of adults aged 45–64 (39% get <7h/night)',
    surveyMeta: 'CDC 2022 BRFSS',
    citationId: 'bench-cdc-sleep',
    caveat: 'Distribution paradox: ATUS time-in-bed mean exceeds 7h, yet ~4 in 10 middle-aged adults fall short.',
  },
  {
    id: 'emp-dental',
    domain: 'Annual Dental Exam / Prophylaxis',
    recIds: ['REC-023'],
    overallRateLabel: '62.7%–65.5% (ages 18–64)',
    overallRatePct: 64.1,
    targetCohortLabel: 'Lower for full 2×/yr biannual prophylaxis; gated by insurance',
    surveyMeta: 'CDC NCHS Data Brief No. 435 (2019–2020 NHIS)',
    citationId: 'bench-cdc-dental',
    caveat: 'Dental visits account for 3.0 hrs/yr across 2 daytime appointments.',
  },
  {
    id: 'emp-crc',
    domain: 'Colorectal Cancer Screening (Up-to-Date)',
    recIds: ['REC-006'],
    overallRateLabel: '67.4% (ages 45–75, 2023 NHIS)',
    overallRatePct: 67.4,
    targetCohortLabel: '37.1% ages 45–49 vs. 73.4% ages 50–75',
    surveyMeta: 'CDC Preventing Chronic Disease (2025)',
    citationId: 'bench-cdc-crc-screening',
    caveat: 'Colonoscopy requires a weekday post-anesthesia adult escort; surgical centers refuse rideshares.',
  },
];

export const FAMILY_EMPIRICAL_RATES: EmpiricalComplianceRate[] = [
  {
    id: 'emp-fam-minor-freeze',
    domain: 'Proactive Minor Credit Security Freeze (<16)',
    recIds: ['REC-153'],
    overallRateLabel: '≤3% proactive adoption',
    overallRatePct: 3.0,
    targetCohortLabel: '~25% (1 in 4) of minors suffer SSN contamination before age 18',
    surveyMeta: 'FTC / CFPB / ITRC (2023–2025)',
    citationId: 'bench-family-ftc-minor-freeze',
    caveat: 'Sets the family-only Fréchet upper bound at ≤3.0%; requires mail/portal proofs across 3 bureaus per child.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-529',
    domain: '529 College Savings Plan Ownership',
    recIds: ['REC-180'],
    overallRateLabel: '13%–14% of eligible families',
    overallRatePct: 13.5,
    targetCohortLabel: 'Avg balance ~$34,084 (~1.3 yrs of public in-state); skewed to top quintile',
    surveyMeta: 'Federal Reserve SCF / ICI / College Board (2024–2025)',
    citationId: 'bench-family-college-529',
    caveat: 'Full 100% public 4-yr funding for 2 kids requires $7,863/yr over 18 yrs ($16,853/yr in 10-yr catch-up).',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-teen-sleep',
    domain: 'Adolescent Nightly Sleep (≥8 Hrs School Nights)',
    recIds: ['REC-145'],
    overallRateLabel: '23.2% high-school teens (65.3% all youth)',
    overallRatePct: 23.2,
    targetCohortLabel: '76.8% of U.S. high-school teens are chronically sleep-deprived',
    surveyMeta: 'CDC 2023 YRBSS / NSCH',
    citationId: 'bench-family-cdc-nis-teen-yrbss',
    caveat: 'Collides directly with early high-school start times, homework load, evening sports, and smartphone use.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-youth-activity',
    domain: 'Youth 60-Min Daily Physical Activity (7/7 Days)',
    recIds: ['REC-144'],
    overallRateLabel: '24.6% high-school youth (all 7 days)',
    overallRatePct: 24.6,
    targetCohortLabel: '~16% meet combined aerobic + muscle-strengthening guidelines',
    surveyMeta: 'CDC 2023 YRBSS / NHIS-Teen',
    citationId: 'bench-family-cdc-nis-teen-yrbss',
    caveat: 'Requires ~195 combined parent hours/yr of sports facilitation and practice transport across 2 children.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-parent-will',
    domain: 'Parent Last Will & Minor Guardianship Designation',
    recIds: ['REC-183', 'REC-097'],
    overallRateLabel: '27% ages 35–54 (24% all adults)',
    overallRatePct: 27.0,
    targetCohortLabel: '73% of sandwich-generation parents lack formal guardianship wills',
    surveyMeta: 'Caring.com Wills Survey (2023–2025)',
    citationId: 'bench-caring-wills',
    caveat: 'Without testamentary guardian clauses, a state probate court selects who raises minor children.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-social-media',
    domain: 'Teen Social Media Cap (≤3 Hrs/Day OSG Floor)',
    recIds: ['REC-149', 'REC-151'],
    overallRateLabel: '~25%–35% compliant (avg 4.8 hrs/day)',
    overallRatePct: 30.0,
    targetCohortLabel: '95% teen use; 46% online "almost constantly" (Pew Dec 2024)',
    surveyMeta: 'OSG 2023 Advisory / Gallup / Pew Research (Dec 2024)',
    citationId: 'bench-family-osg-social-media',
    caveat: 'Exceeding 3 hrs/day doubles adolescent depression/anxiety risk; girls average 5.3 hrs/day.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-fema-kit',
    domain: 'FEMA 72-Hr 4-Person Kit & School Reunification',
    recIds: ['REC-073', 'REC-074', 'REC-163'],
    overallRateLabel: '48% supplies / 37% written family plan',
    overallRatePct: 48.0,
    targetCohortLabel: '4-person kit requires 12+ gal water, pediatric meds & pickup registry',
    surveyMeta: 'FEMA National Household Survey (2023–2024)',
    citationId: 'bench-fema-nhs-kit',
    caveat: 'Family preparedness multiplies maintenance friction across school authorized-pickup lists and biannual drills.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-ped-flu',
    domain: 'Pediatric Annual Influenza Vaccination (6m–17y)',
    recIds: ['REC-138'],
    overallRateLabel: '50.2% children & teens (2024–25)',
    overallRatePct: 50.2,
    targetCohortLabel: 'Dropped 5.3 pp from 55.5% in 2023–24 — decade low',
    surveyMeta: 'CDC NIS-Flu / FluVaxView (2024–25)',
    citationId: 'bench-family-cdc-nis-teen-yrbss',
    caveat: 'Requires coordinating annual fall vaccination appointments for 2 children alongside school forms.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-parent-burnout',
    domain: 'Parental Stress Below "Completely Overwhelmed"',
    recIds: ['REC-150'],
    overallRateLabel: '52% NOT overwhelmed (48% overwhelmed)',
    overallRatePct: 52.0,
    targetCohortLabel: '41% of parents say most days they are too stressed to function (2.05×)',
    surveyMeta: 'U.S. Surgeon General Advisory: Parents Under Pressure (Aug 2024)',
    citationId: 'bench-family-osg-parents-2024',
    caveat: 'Every distress metric is 1.65×–2.05× higher for parents than non-parents.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-car-seat',
    domain: 'Child Car-Seat & Booster Proper Use',
    recIds: ['REC-157'],
    overallRateLabel: '54.0% proper use (46.0% misuse!)',
    overallRatePct: 54.0,
    targetCohortLabel: 'Misuse peaks at ~61% for forward-facing seats (16%–24% boosters)',
    surveyMeta: 'NHTSA NCRUSS Federal Benchmark',
    citationId: 'bench-family-nhtsa-child-teen',
    caveat: 'Most common errors: loose installation, omitted top tether, and premature graduation out of boosters (<4’9”).',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-life-ins',
    domain: 'Parent Life Insurance Ownership (Minor Kids)',
    recIds: ['REC-182'],
    overallRateLabel: '59% of parents (47% underinsured)',
    overallRatePct: 59.0,
    targetCohortLabel: '56% of younger parents report an active coverage gap',
    surveyMeta: 'LIMRA / Life Happens Insurance Barometer (2023–2025)',
    citationId: 'bench-family-limra-term-life',
    caveat: 'Age-45 Preferred couple term policies ($1M father + $500k mother) add ~$2,076/yr ($1,400+ in DB budget).',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-mammography',
    domain: 'USPSTF Biennial Mammography (Women 40–49 / 50–74)',
    recIds: ['REC-131'],
    overallRateLabel: '62.1% (ages 40–49) / 80.0% (ages 50–74)',
    overallRatePct: 62.1,
    targetCohortLabel: 'BRFSS: 59.1% ages 40–49 (newly lowered Grade B threshold in 2024)',
    surveyMeta: 'CDC 2023 NHIS / 2022 BRFSS / USPSTF 2024',
    citationId: 'bench-family-cdc-womens-screening',
    caveat: 'ACA zero-copay applies strictly to routine screening; diagnostic follow-up imaging can trigger deductibles.',
    personas: ['single-female', 'married-mother'],
  },
  {
    id: 'emp-fam-hpv',
    domain: 'Adolescent HPV Vaccination Series (Up-to-Date)',
    recIds: ['REC-138'],
    overallRateLabel: '62.9% up-to-date (78.2% ≥1 dose)',
    overallRatePct: 62.9,
    targetCohortLabel: 'Stagnant 3 consecutive years; 11-pp urban-rural gap',
    surveyMeta: 'CDC 2024 NIS-Teen (MMWR 74(30), Aug 2025)',
    citationId: 'bench-family-cdc-nis-teen-yrbss',
    caveat: 'Multi-dose completion lags school-mandated Tdap (91.3%) and MenACWY (90.1%) by nearly 30 percentage points.',
    personas: ['married-father', 'married-mother'],
  },
  {
    id: 'emp-fam-cervical',
    domain: 'USPSTF Cervical Cancer Screening (Women 21–65)',
    recIds: ['REC-132'],
    overallRateLabel: '75.4%–75.8% up-to-date',
    overallRatePct: 75.4,
    targetCohortLabel: 'Multi-year decline from ~86% in 2000',
    surveyMeta: 'CDC NHIS / NCI Cancer Trends Progress Report (2021–2023)',
    citationId: 'bench-family-cdc-womens-screening',
    caveat: 'Requires Pap q3y or hrHPV/cotest q5y alongside annual HRSA Well-Woman visit (REC-133).',
    personas: ['single-female', 'married-mother'],
  },
  {
    id: 'emp-fam-teen-tdap-men',
    domain: 'Adolescent Tdap & MenACWY Vaccines (Ages 13–17)',
    recIds: ['REC-138'],
    overallRateLabel: '91.3% Tdap / 90.1% MenACWY',
    overallRatePct: 90.1,
    targetCohortLabel: 'Highest-adherence pediatric federal benchmarks (driven by K-12 entry rules)',
    surveyMeta: 'CDC 2024 NIS-Teen (MMWR 74(30), Aug 2025)',
    citationId: 'bench-family-cdc-nis-teen-yrbss',
    caveat: 'Demonstrates that school-entry enforcement yields >90% compliance, unlike voluntary directives.',
    personas: ['married-father', 'married-mother'],
  },
];

export function getEmpiricalRatesForPersona(persona: PersonaId): EmpiricalComplianceRate[] {
  if (persona === 'single-male') {
    return EMPIRICAL_COMPLIANCE_RATES;
  }
  if (persona === 'single-female') {
    const womensRates = FAMILY_EMPIRICAL_RATES.filter(
      (r) => r.id === 'emp-fam-mammography' || r.id === 'emp-fam-cervical',
    );
    return [...EMPIRICAL_COMPLIANCE_RATES, ...womensRates].sort(
      (a, b) => a.overallRatePct - b.overallRatePct,
    );
  }
  if (persona === 'married-mother') {
    const coreAdult = EMPIRICAL_COMPLIANCE_RATES.filter((r) =>
      ['emp-sodium', 'emp-flood', 'emp-radon', 'emp-exercise', 'emp-passwords', 'emp-sleep'].includes(r.id),
    );
    return [...FAMILY_EMPIRICAL_RATES, ...coreAdult].sort(
      (a, b) => a.overallRatePct - b.overallRatePct,
    );
  }
  // married-father: all non-female-only family benchmarks + core household/adult benchmarks
  const fatherFamily = FAMILY_EMPIRICAL_RATES.filter(
    (r) => r.id !== 'emp-fam-mammography' && r.id !== 'emp-fam-cervical',
  );
  const coreAdult = EMPIRICAL_COMPLIANCE_RATES.filter((r) =>
    ['emp-sodium', 'emp-flood', 'emp-radon', 'emp-exercise', 'emp-passwords', 'emp-emergency-fund', 'emp-sleep'].includes(
      r.id,
    ),
  );
  return [...fatherFamily, ...coreAdult].sort((a, b) => a.overallRatePct - b.overallRatePct);
}

export const JOINT_PROBABILITY_BOUNDS = {
  tenCoreIndependentPct: 0.00079,
  tenCoreOneIn: 126404,
  twelveCoreIndependentPct: 0.0000054,
  twelveCoreOneIn: 18600000,
  seventeenAllIndependentPct: 0.0000000012,
  seventeenAllOneIn: 86000000000,
  frechetUpperBoundPct: 2.0,
  frechetFloodUpperBoundPct: 4.0,
  frechetVegUpperBoundPct: 10.0,
  realisticCorrelatedCeilingPct: 0.1,
  citationId: 'report-benchmarks',
} as const;

export const FAMILY_JOINT_PROBABILITY_BOUNDS = {
  fam10IndependentPct: 0.221,
  fam10OneIn: 452,
  fam12IndependentPct: 0.0287,
  fam12OneIn: 3489,
  fam14IndependentPct: 0.000116,
  fam14OneIn: 861506,
  fullHouseholdIndependentPct: 0.00000000092,
  fullHouseholdOneIn: 108900000000,
  frechetMinorFreezeUpperBoundPct: 3.0,
  frechetSodiumUpperBoundPct: 2.0,
  frechet529UpperBoundPct: 13.5,
  frechetTeenSleepUpperBoundPct: 23.2,
  realisticCorrelatedCeilingPct: 0.01,
  citationId: 'report-family-benchmarks',
} as const;

// ---------------------------------------------------------------------------
// Time-Use Gaps (Original Solo Male + Persona-Aware ATUS Benchmarks)
// ---------------------------------------------------------------------------

export const TIME_USE_GAPS: TimeUseGapBenchmark[] = [
  {
    id: 'gap-food-prep',
    domain: 'Food Preparation & Cleanup',
    actualDailyHrsRange: '0.48–0.51 hrs/day',
    actualAnnualHrsMid: 181,
    actualAnnualHrsLabel: '175–186 hrs/yr',
    targetRecIds: ['REC-004', 'REC-031', 'REC-032'],
    targetAnnualHrs: 335.58,
    gapSummary: '+149 to +160 hrs/yr (~1.9× current male baseline; daily scratch cooking required)',
    citationId: 'bench-bls-atus-2024',
  },
  {
    id: 'gap-exercise',
    domain: 'Sports, Exercise & Recreation',
    actualDailyHrsRange: '0.36–0.43 hrs/day',
    actualAnnualHrsMid: 144,
    actualAnnualHrsLabel: '131–157 hrs/yr (all recreation)',
    targetRecIds: ['REC-001', 'REC-002', 'REC-003'],
    targetAnnualHrs: 208.0,
    gapSummary: '+51 to +77 hrs/yr above all recreation combined (+91.25h sedentary breaks)',
    citationId: 'bench-bls-atus-2024',
  },
  {
    id: 'gap-social',
    domain: 'Socializing & Civic Connection',
    actualDailyHrsRange: '~0.52 hrs/day',
    actualAnnualHrsMid: 190,
    actualAnnualHrsLabel: '~190 hrs/yr',
    targetRecIds: ['REC-026', 'REC-124', 'REC-125', 'REC-126', 'REC-129'],
    targetAnnualHrs: 192.53,
    gapSummary: 'Nominal parity hides a solo-living deficit: 30 min/day must be scheduled externally',
    citationId: 'bench-bls-atus-2024',
  },
  {
    id: 'gap-home-yard',
    domain: 'Home Maintenance, Testing & Yard',
    actualDailyHrsRange: '0.41–0.51 hrs/day',
    actualAnnualHrsMid: 168,
    actualAnnualHrsLabel: '~150–186 hrs/yr (yard + repair)',
    targetRecIds: ['REC-041', 'REC-055', 'REC-060', 'REC-064', 'REC-065', 'REC-066', 'REC-070'],
    targetAnnualHrs: 106.29,
    gapSummary: 'Additive inspection/stewardship layer stacked atop routine cleaning, laundry & mowing',
    citationId: 'bench-bls-atus-2024',
  },
  {
    id: 'gap-tv-buffer',
    domain: 'Watching TV (Primary Reallocable Buffer)',
    actualDailyHrsRange: '2.70–2.81 hrs/day',
    actualAnnualHrsMid: 1006,
    actualAnnualHrsLabel: '986–1,026 hrs/yr (total leisure: 2,000–2,048h)',
    targetRecIds: ['REC-004', 'REC-026', 'REC-001', 'REC-002', 'REC-003', 'REC-031'],
    targetAnnualHrs: 1167.54,
    gapSummary: 'Total waking compliance (1,168h) exceeds entire male TV budget; ~600–800 net hrs/yr reclaimed',
    citationId: 'bench-bls-atus-2024',
  },
];

export function getTimeUseGapsForPersona(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): TimeUseGapBenchmark[] {
  if (persona === 'single-male') {
    return TIME_USE_GAPS;
  }
  if (persona === 'single-female') {
    return [
      {
        id: 'gap-sf-food-prep',
        domain: 'Food Preparation & Cleanup (Solo Female)',
        actualDailyHrsRange: '0.86 hrs/day',
        actualAnnualHrsMid: 314,
        actualAnnualHrsLabel: '314 hrs/yr (ATUS 2024 Women T1)',
        targetRecIds: ['REC-004', 'REC-031', 'REC-135'],
        targetAnnualHrs: 340.66,
        gapSummary: 'Near parity (+27h/yr) — women already scratch-cook ~1.9× more than men, yet still absorb 100% of solo kitchen load',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-sf-exercise',
        domain: 'Sports, Exercise & Recreation',
        actualDailyHrsRange: '0.29 hrs/day',
        actualAnnualHrsMid: 106,
        actualAnnualHrsLabel: '106 hrs/yr (ATUS 2024 Women T1)',
        targetRecIds: ['REC-001', 'REC-002', 'REC-003'],
        targetAnnualHrs: 208.0,
        gapSummary: '+102 hrs/yr deficit — nearly 2.0× current female recreation average (+91.25h sedentary breaks)',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-sf-home-yard',
        domain: 'Exterior, Yard & Mechanical Maintenance',
        actualDailyHrsRange: '0.06–0.22 hrs/day',
        actualAnnualHrsMid: 55,
        actualAnnualHrsLabel: '~22h lawn + maint (ATUS Women)',
        targetRecIds: ['REC-041', 'REC-055', 'REC-060', 'REC-064', 'REC-065', 'REC-070'],
        targetAnnualHrs: 106.29,
        gapSummary: 'Full homeowner mechanical/exterior stack with zero spousal partner; forces either DIY safety risk or higher contractor spend on 79.5% median wages',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-sf-clinical',
        domain: 'Preventive Clinical & Women’s Screenings (Daytime PTO)',
        actualDailyHrsRange: 'Daytime M–F clinics',
        actualAnnualHrsMid: 14,
        actualAnnualHrsLabel: '34.39h/yr total daytime (4.30 PTO days)',
        targetRecIds: ['REC-131', 'REC-132', 'REC-133', 'REC-134', 'REC-006'],
        targetAnnualHrs: 34.39,
        gapSummary: '+2.03 hrs/yr higher clinical PTO exposure than solo male (mammography, cervical, well-woman, DXA) with zero built-in sedation escort',
        citationId: 'bench-family-cdc-womens-screening',
      },
      {
        id: 'gap-sf-tv-buffer',
        domain: 'Watching TV (Reallocable Passive Buffer)',
        actualDailyHrsRange: '2.42 hrs/day',
        actualAnnualHrsMid: 883,
        actualAnnualHrsLabel: '883 hrs/yr (ATUS 2024 Women T1)',
        targetRecIds: ['REC-004', 'REC-026', 'REC-001', 'REC-002', 'REC-031'],
        targetAnnualHrs: 1175.65,
        gapSummary: '1,175.65h waking compliance exceeds entire female TV budget by +293 hrs/yr',
        citationId: 'bench-family-atus-parents',
      },
    ];
  }

  if (persona === 'married-father') {
    const isPt = motherWorkMode === 'part-time';
    return [
      {
        id: 'gap-mf-food-prep',
        domain: 'Family Food Prep, Cleanup & School Lunches',
        actualDailyHrsRange: isPt ? '0.41 hrs/day' : '0.30 hrs/day',
        actualAnnualHrsMid: isPt ? 150 : 110,
        actualAnnualHrsLabel: isPt ? '150 hrs/yr (ATUS FT Dad + PT Mom)' : '110 hrs/yr (ATUS FT Dad + SAHM)',
        targetRecIds: ['REC-004', 'REC-031', 'REC-146'],
        targetAnnualHrs: isPt ? 280.5 : 197.5,
        gapSummary: isPt
          ? '+130.5 hrs/yr jump: part-time wife shifts +83 hrs/yr of weeknight cooking, food safety & school lunches onto father'
          : '+87.5 hrs/yr above ATUS breadwinner baseline even with SAHM absorbing 85% of cooking',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-mf-exercise',
        domain: 'Adult Physical Training (While Working 44–47h/wk)',
        actualDailyHrsRange: '0.25–0.33 hrs/day',
        actualAnnualHrsMid: 110,
        actualAnnualHrsLabel: '91–120 hrs/yr (ATUS Married Fathers)',
        targetRecIds: ['REC-001', 'REC-002', 'REC-003'],
        targetAnnualHrs: 208.0,
        gapSummary: '+88 to +117 hrs/yr adult fitness deficit atop 117h/yr of youth sports transport (REC-144)',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-mf-childcare',
        domain: 'Primary Parenting, Sports Transport & Homework',
        actualDailyHrsRange: isPt ? '0.89 hrs/day' : '0.81–0.88 hrs/day',
        actualAnnualHrsMid: isPt ? 325 : 310,
        actualAnnualHrsLabel: isPt ? '325 hrs/yr primary (+1,570h secondary)' : '~310 hrs/yr primary (+1,570h secondary)',
        targetRecIds: ['REC-144', 'REC-145', 'REC-171', 'REC-149', 'REC-157'],
        targetAnnualHrs: isPt ? 378.0 : 358.0,
        gapSummary: 'Federal youth sports, sleep curfews, homework, media policing & booster checks stack atop 1,570 hrs/yr of secondary supervisory load',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-mf-home-admin',
        domain: 'Exterior, Mechanical & Family CFO/CISO Admin',
        actualDailyHrsRange: '0.40–0.50 hrs/day',
        actualAnnualHrsMid: 165,
        actualAnnualHrsLabel: '~150–183 hrs/yr (2.9× maternal lawn share)',
        targetRecIds: ['REC-041', 'REC-055', 'REC-060', 'REC-177', 'REC-182', 'REC-183', 'REC-151'],
        targetAnnualHrs: isPt ? 185.0 : 178.0,
        gapSummary: 'Reverse specialization: father owns 100% of ladder/roof/HVAC/yard plus MFJ taxes, term life, 529s, COPPA & minor credit freezes',
        citationId: 'bench-family-atus-parents',
      },
      {
        id: 'gap-mf-tv-buffer',
        domain: 'Watching TV (Shrunk Parenthood Leisure Buffer)',
        actualDailyHrsRange: isPt ? '1.81 hrs/day' : '1.70–1.80 hrs/day',
        actualAnnualHrsMid: isPt ? 661 : 635,
        actualAnnualHrsLabel: isPt ? '661 hrs/yr (total leisure: 1,223h)' : '~635 hrs/yr (total leisure: ~1,260h)',
        targetRecIds: ['REC-026', 'REC-004', 'REC-001', 'REC-144', 'REC-145', 'REC-171'],
        targetAnnualHrs: isPt ? 1524.51 : 1431.51,
        gapSummary: isPt
          ? '1,524.51h waking compliance is 2.31× father’s entire TV budget and EXCEEDS total leisure (1,223h) by +302h/yr!'
          : '1,431.51h waking compliance is 2.25× father’s entire TV budget and EXCEEDS total leisure (~1,260h) by +172h/yr!',
        citationId: 'bench-family-atus-parents',
      },
    ];
  }

  // married-mother (SAHM vs Part-Time)
  const isPt = motherWorkMode === 'part-time';
  return [
    {
      id: 'gap-mm-food-prep',
      domain: '4-Person Scratch Cooking, Food Safety & School Lunches',
      actualDailyHrsRange: isPt ? '1.22 hrs/day' : '1.75 hrs/day',
      actualAnnualHrsMid: isPt ? 445 : 639,
      actualAnnualHrsLabel: isPt ? '445 hrs/yr (74.8% of couple)' : '639 hrs/yr (85.4% of couple)',
      targetRecIds: ['REC-004', 'REC-031', 'REC-146', 'REC-174'],
      targetAnnualHrs: isPt ? 433.41 : 546.83,
      gapSummary: isPt
        ? 'Part-time employment compresses cooking by -113h/yr, forcing tight batch-cooking and handing +83h/yr to husband'
        : 'SAHM empirically absorbs 85.4% of family cooking — directly powering the 4-person USDA whole-food mandate',
      citationId: 'bench-family-atus-parents',
    },
    {
      id: 'gap-mm-childcare',
      domain: 'Primary Childcare, Homework, Sleep & Pediatric Visits',
      actualDailyHrsRange: isPt ? '1.97 hrs/day' : '2.58–2.73 hrs/day',
      actualAnnualHrsMid: isPt ? 719 : 967,
      actualAnnualHrsLabel: isPt ? '719h primary (+2,081h secondary)' : '967h primary (+2,081h secondary)',
      targetRecIds: ['REC-145', 'REC-171', 'REC-144', 'REC-149', 'REC-137', 'REC-142'],
      targetAnnualHrs: isPt ? 436.0 : 464.0,
      gapSummary: 'Federal pediatric/K-12 directives sit atop 2,081 hrs/yr of secondary supervisory childcare (7.9h/day on weekends)',
      citationId: 'bench-family-atus-parents',
    },
    {
      id: 'gap-mm-exercise',
      domain: 'Personal Fitness & Women’s Preventive Health',
      actualDailyHrsRange: '0.25 hrs/day',
      actualAnnualHrsMid: 91,
      actualAnnualHrsLabel: '91 hrs/yr (ATUS Married Mothers)',
      targetRecIds: ['REC-001', 'REC-002', 'REC-131', 'REC-132', 'REC-133', 'REC-134'],
      targetAnnualHrs: 208.0,
      gapSummary: '+117 hrs/yr personal exercise deficit — maternal self-care is the first pillar sacrificed under family load',
      citationId: 'bench-family-atus-parents',
    },
    {
      id: 'gap-mm-daytime-shield',
      domain: 'Spousal Compliance Shield (Daytime Clinics & Contractors)',
      actualDailyHrsRange: isPt ? '44.10h/yr + 978h PT work' : '48.10h/yr daytime ops',
      actualAnnualHrsMid: isPt ? 44 : 48,
      actualAnnualHrsLabel: isPt ? '5.51 daytime equiv. days' : '6.01 daytime equiv. days',
      targetRecIds: ['REC-137', 'REC-142', 'REC-055', 'REC-066', 'REC-136', 'REC-172'],
      targetAnnualHrs: isPt ? 44.1 : 48.1,
      gapSummary: isPt
        ? '20h/wk W-2 shifts push 2 contractor windows + 2 pediatric visits back onto father’s W-2 PTO bank'
        : 'Absorbs 70%–85% of weekday pediatric, school & 4-hr contractor windows — shielding father’s W-2 PTO bank',
      citationId: 'bench-family-atus-parents',
    },
    {
      id: 'gap-mm-tv-buffer',
      domain: 'Watching TV & Total Leisure (Burnout Cliff)',
      actualDailyHrsRange: isPt ? '1.45 hrs/day' : '~1.80 hrs/day',
      actualAnnualHrsMid: isPt ? 529 : 670,
      actualAnnualHrsLabel: isPt ? '529h TV (total leisure: 1,080h)' : '~670h TV (total leisure: ~1,355h)',
      targetRecIds: ['REC-004', 'REC-026', 'REC-145', 'REC-171', 'REC-144', 'REC-150'],
      targetAnnualHrs: isPt ? 1614.02 : 1711.75,
      gapSummary: isPt
        ? '1,614.02h compliance + 978h paid work = 2,592h/yr — crushing leisure to 1,080h and driving OSG 48% parental overwhelm'
        : '1,711.75h waking compliance (32.92h/wk) exceeds total SAHM leisure (~1,355h) by +357 hrs/yr',
      citationId: 'bench-family-osg-parents-2024',
    },
  ];
}

export const PAID_LEAVE_BENCHMARKS: PaidLeaveBenchmark[] = [
  {
    id: 'leave-vacation',
    benefitType: 'Paid Vacation',
    accessRatePct: 80,
    daysYr1: 11,
    daysYr5: 16,
    daysYr10: 18,
    daysYr20: 20,
    caveat: '20% of private-sector workers receive 0 paid vacation days.',
    citationId: 'bench-bls-ncs-leave-2025',
  },
  {
    id: 'leave-sick',
    benefitType: 'Paid Sick Leave (Fixed Plans)',
    accessRatePct: 80,
    daysYr1: 7,
    daysYr5: 7,
    daysYr10: 7,
    daysYr20: 7,
    caveat: 'Flat across tenure; ~94% access in top wage quartile vs. ~58% in bottom quartile.',
    citationId: 'bench-bls-ncs-leave-2025',
  },
  {
    id: 'leave-holidays',
    benefitType: 'Paid Holidays',
    accessRatePct: 81,
    daysYr1: 8,
    daysYr5: 8,
    daysYr10: 8,
    daysYr20: 8,
    caveat: 'Unusable for routine daytime appointments because clinics, DMVs, and courts are also closed.',
    citationId: 'bench-bls-ncs-leave-2025',
  },
  {
    id: 'leave-consolidated-pto',
    benefitType: 'Consolidated PTO Bank (52% Nonunion)',
    accessRatePct: 52,
    daysYr1: 14,
    daysYr5: 18,
    daysYr10: 20,
    daysYr20: 23,
    caveat: 'Merges vacation & sick time — every contractor window or clinical visit cannibalizes vacation.',
    citationId: 'bench-bls-ncs-leave-2025',
  },
];

export function getBenchmarkCitation(id: string): CitationSource | undefined {
  return ALL_NON_REC_CITATIONS[id];
}

/**
 * Resolves any income scenario ID from either legacy `INCOME_SCENARIOS` or
 * multi-persona `FAMILY_INCOME_SCENARIOS`.
 */
export function getIncomeScenario(id: string): IncomeScenario {
  return (
    INCOME_SCENARIOS.find((s) => s.id === id) ??
    FAMILY_INCOME_SCENARIOS.find((s) => s.id === id) ??
    INCOME_SCENARIOS[0]
  );
}

# Quantitative Burden Report: U.S. Federal Citizen Recommendations Database (130 Records)

> **Source Database:** `/home/gwohl/gemini-code-1796624614982.json` (read-only; version `2026.12.07`, audit date `2026-12-07`, `130` records)  
> **Target Persona:** Single, employed (W-2), middle-aged (`40–64`), normal-health male residential homeowner, 1-person household, zero dependents  
> **Reconciliation Status:** **100.00% EXACT MATCH** across all `130` records and all `7` blocks of `aggregate_burden_summary` (`0.00 hrs` and `$0` variance; `0` formula discrepancies across `annual_hrs = round(occurrences_per_yr * min_per_occurrence / 60, 2)`).

## Executive Quantitative Snapshot

| Metric | All 130 Records | Universal + Age-Subset Baseline (107) | Universal Only (102) | Conditional Add-On (23) |
|---|---:|---:|---:|---:|
| Record Count | **130** | **107** | 102 | 23 |
| Total Annual Hours (incl. 2,555h sleep) | **3,722.54** | **3,689.56** | 3,688.02 | 32.98 |
| Biological Sleep Allocation (`REC-021`) | 2,555.00 | 2,555.00 | 2,555.00 | 0.00 |
| **Waking Compliance Hours / Year** | **1,167.54** | **1,134.56** | **1,133.02** | **32.98** |
| Waking Hours / Week (`÷ 52` JSON convention) | **22.45** | **21.82** | 21.79 | 0.63 |
| Waking Hours / Day (`÷ 365`) | 3.20 | 3.11 | 3.10 | 0.09 |
| Active Dedicated Waking Hours (self + clinical + contractor) | 942.80 (80.75%) | 909.82 (80.19%) | 908.28 | 32.98 |
| `habitual_integrated` Waking Hours | 224.74 (19.25%) | 224.74 (19.81%) | 224.74 | 0.00 |
| **Estimated Annual Direct Cost (USD)** | **$15,313** | **$13,451** | **$13,426** | **$1,862** |
| Core Living/Insurance Expenses (4 `high`-tier items) | $9,600 (62.69%) | $9,600 (71.37%) | $9,600 | $0 |
| **Incremental Compliance Cost (excl. 4 core items)** | **$5,713** (37.31%) | **$3,851** (28.63%) | $3,826 | $1,862 |

---
## 1. Full 8,760-Hour Annual Time Budget Decomposition

A standard 365-day calendar year contains exactly **8,760.00 hours** (`52.1429` exact weeks; the database computes weekly averages using the standard `÷ 52` convention, so both `÷ 52` and exact `÷ 365` daily rates are shown below). Full-time W-2 employment is modeled at **2,000.00 hrs/yr** (`40 hrs/wk × 50 weeks`) plus **250.00 hrs/yr** commuting (`1 hr/workday × 250 workdays`), totaling **2,250.00 hrs/yr**.

### 1.1 Master 8,760-Hour Calendar Decomposition

| Time Budget Component | Annual Hrs | Hrs / Week (`÷ 52`) | Hrs / Exact Wk (`÷ 52.14`) | Hrs / Day (`÷ 365`) | % of 8,760h Year | % of 6,205h Waking Yr | % of 3,955h Non-Work Waking |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Total Calendar Year** | 8,760.00 | 168.46 | 168.00 | 24.00 | 100.00% | — | — |
| Biological Sleep Allocation (`REC-021`, 7h/night min) | 2,555.00 | 49.13 | 49.00 | 7.00 | 29.17% | — | — |
| **Total Waking Hours Pool (`8,760 − 2,555`)** | 6,205.00 | 119.33 | 119.00 | 17.00 | 70.83% | 100.00% | — |
| Full-Time W-2 Work (`40h × 50 wks`) | 2,000.00 | 38.46 | 38.36 | 5.48 | 22.83% | 32.23% | — |
| Work Commute (`1h × 250 workdays`) | 250.00 | 4.81 | 4.79 | 0.68 | 2.85% | 4.03% | — |
| *Subtotal: Work + Commute* | 2,250.00 | 43.27 | 43.15 | 6.16 | 25.68% | 36.26% | — |
| **Available Non-Work Waking Time (`6,205 − 2,250`)** | 3,955.00 | 76.06 | 75.85 | 10.84 | 45.15% | 63.74% | 100.00% |
| **Federal Waking Compliance — All 130 (129 waking recs)** | 1,167.54 | 22.45 | 22.39 | 3.20 | 13.33% | 18.82% | 29.52% |
| ↳ Active Dedicated Waking (111 recs: self + clinical + contractor) | 942.80 | 18.13 | 18.08 | 2.58 | 10.76% | 15.19% | 23.84% |
| ↳↳ `active_self` (84 recs) | 924.14 | 17.77 | 17.72 | 2.53 | 10.55% | 14.89% | 23.37% |
| ↳↳ `clinical_or_office_visit` (22 recs) | 11.76 | 0.23 | 0.23 | 0.03 | 0.13% | 0.19% | 0.30% |
| ↳↳ `contractor_or_service_visit` (5 recs) | 6.90 | 0.13 | 0.13 | 0.02 | 0.08% | 0.11% | 0.17% |
| ↳ `habitual_integrated` (18 recs) | 224.74 | 4.32 | 4.31 | 0.62 | 2.57% | 3.62% | 5.68% |
| **Residual Unallocated Time — After All-130 Full Compliance** | 2,787.46 | 53.61 | 53.46 | 7.64 | 31.82% | 44.92% | 70.48% |
| **Residual Unallocated Time — After All-130 Active Dedicated Only** | 3,012.20 | 57.93 | 57.77 | 8.25 | 34.39% | 48.54% | 76.16% |
| **Federal Waking Compliance — Baseline 107 (106 waking recs)** | 1,134.56 | 21.82 | 21.76 | 3.11 | 12.95% | 18.28% | 28.69% |
| ↳ Baseline Active Dedicated Waking (88 recs) | 909.82 | 17.50 | 17.45 | 2.49 | 10.39% | 14.66% | 23.00% |
| ↳ Baseline `habitual_integrated` (18 recs — 100% universal) | 224.74 | 4.32 | 4.31 | 0.62 | 2.57% | 3.62% | 5.68% |
| **Residual Unallocated Time — After Baseline-107 Full Compliance** | 2,820.44 | 54.24 | 54.09 | 7.73 | 32.20% | 45.45% | 71.31% |
| **Residual Unallocated Time — After Baseline-107 Active Dedicated Only** | 3,045.18 | 58.56 | 58.40 | 8.34 | 34.76% | 49.08% | 77.00% |

### 1.2 Structural Time-Budget Findings

- **Sleep + Federal Compliance Combined (All 130):** `3,722.54 hrs/yr` (**42.49%** of the entire calendar year). Adding `2,250.00h` W-2 work+commute commits **`5,972.54 hrs/yr`** (**68.18%** of all 8,760 hours) before a single hour is spent eating meals, showering, doing laundry, cleaning the house, commuting beyond 250h, or resting.
- **Part-Time Second Job Equivalent:** Waking federal compliance alone equals **`22.45 hrs/wk`** (All-130) or **`21.82 hrs/wk`** (Baseline-107)—equivalent to **58.4%** (All-130) or **56.7%** (Baseline-107) of a 2,000-hour full-time job, and consuming **`29.52%`** (All-130) / **`28.69%`** (Baseline-107) of all non-work waking time.
- **Active Dedicated vs. Habitual Integrated Split:** Every single `habitual_integrated` record (`18` records, **`224.74 hrs/yr`**, `4.32 hrs/wk`) is `universal` (zero conditional `habitual_integrated` records). Thus, `habitual_integrated` accounts for **19.25%** of All-130 waking time and **19.81%** of Baseline-107 waking time. Pure **active dedicated** waking compliance (`active_self` + `clinical_or_office_visit` + `contractor_or_service_visit`) requires **`942.80 hrs/yr`** (`18.13 hrs/wk`, `2.58 hrs/day`) for All-130 and **`909.82 hrs/yr`** (`17.50 hrs/wk`, `2.49 hrs/day`) for Baseline-107.
- **Conditional Margin:** All `23` conditional recommendations add only **`32.98 hrs/yr`** (`0.63 hrs/wk`, `5.42 min/day`, **2.82%** of All-130 waking load), meaning **97.18%** of the total waking burden is locked into the 107-record universal+age baseline.
- **Residual Time Reality Check:** Even under the 107-record baseline, net residual time is **`2,820.44 hrs/yr`** (`7.73 hrs/day`, `54.24 hrs/wk`), or **`3,045.18 hrs/yr`** (`8.34 hrs/day`) if `habitual_integrated` behaviors are treated as 100% concurrent with work/commute/daily tasks. Every non-modeled necessity of solo life (eating meals, bathing/grooming, laundry, routine housecleaning, dishes beyond food-safety protocol, grocery transit/checkout, unscheduled repairs, passive leisure/entertainment) must fit inside this residual envelope.

---
## 2. Full Pareto Rankings: Waking Time & Annual Direct Cost

### 2.1 Top 20 Waking Time Consumers (Out of 129 Waking Records; Excludes `REC-021` Sleep 2,555.00h)

- **Concentration Metrics:** Top 3 records = **586.25h (50.21%)**; Top 5 = **755.50h (64.71%)**; Top 12 (9.3% of waking recs) = **935.25h (80.10%)**; Top 20 = **1,004.76h (86.06%)**. Gini coefficient across 129 waking records = **`0.8467`** (extreme heavy-tail concentration).
- **Boundary Note:** Rank 20 (`REC-070`, `6.67h`) is strictly separated from Rank 21 (`REC-033`, `REC-034`, `REC-060`, `REC-126` tied at `6.00h`). Within Top 20, `19` records are `universal` and `1` (`REC-071`, `8.67h`) is `conditional`. On the 106-record waking baseline (`universal + age_subset`), the Top 20 baseline records sum to **1,002.09h (88.32%)**.

| Rank | REC-ID | Title | Applicability | Execution Mode | Cadence | Annual Hrs | Est. USD | % of Waking Hrs | Cum. % |
|---:|---|---|---|---|---|---:|---:|---:|---:|
| 1 | `REC-004` | Nutrient-Dense Whole-Food Dietary Pattern and Macronutrient Compliance | `universal` | `active_self` | `daily` | 273.75 | $4,200 | 23.45% | 23.45% |
| 2 | `REC-026` | Regular Interpersonal Social Connection and Community Group Participation | `universal` | `active_self` | `daily` | 182.50 | $150 | 15.63% | 39.08% |
| 3 | `REC-001` | Moderate-to-Vigorous Weekly Aerobic Physical Activity | `universal` | `active_self` | `weekly` | 130.00 | $120 | 11.13% | 50.21% |
| 4 | `REC-003` | Workday and Leisure Sedentary Time Interruption | `universal` | `habitual_integrated` | `daily` | 91.25 | $0 | 7.82% | 58.03% |
| 5 | `REC-002` | Full-Body Muscle-Strengthening Resistance Activity | `universal` | `active_self` | `weekly` | 78.00 | $240 | 6.68% | 64.71% |
| 6 | `REC-031` | Home Food Safety Protocol and Appliance Thermal Verification | `universal` | `active_self` | `daily` | 60.83 | $25 | 5.21% | 69.92% |
| 7 | `REC-022` | Daily Fluoridated Toothbrushing and Interdental Cleaning | `universal` | `active_self` | `daily` | 36.50 | $45 | 3.13% | 73.05% |
| 8 | `REC-025` | Handwashing Hygiene and Post-Yardwork Vector/Tick Inspections | `universal` | `habitual_integrated` | `daily` | 30.42 | $35 | 2.61% | 75.65% |
| 9 | `REC-027` | Digital Media Source Verification and Pre-Sleep Screen Hygiene | `universal` | `habitual_integrated` | `weekly` | 13.00 | $0 | 1.11% | 76.76% |
| 10 | `REC-037` | Workplace Mental Health, Burnout Prevention, and Recovery Boundary Practices | `universal` | `habitual_integrated` | `weekly` | 13.00 | $0 | 1.11% | 77.88% |
| 11 | `REC-044` | Indoor Air Quality (IAQ), Relative Humidity (30-50%) Mold Control, and Ventilation | `universal` | `habitual_integrated` | `weekly` | 13.00 | $90 | 1.11% | 78.99% |
| 12 | `REC-049` | Curbside Recycling Contamination Prevention and Household Waste Reduction | `universal` | `active_self` | `weekly` | 13.00 | $0 | 1.11% | 80.10% |
| 13 | `REC-107` | Seat Belt Compliance, Zero Impaired/Distracted/Drowsy Driving, and Defensive Operation | `universal` | `habitual_integrated` | `daily` | 11.00 | $0 | 0.94% | 81.05% |
| 14 | `REC-029` | Broad-Spectrum UV Sunscreen Application and Midday Photoprotection | `universal` | `active_self` | `weekly` | 10.00 | $40 | 0.86% | 81.90% |
| 15 | `REC-092` | Household Cash-Flow Budgeting, Debt Management, and 3-to-6 Month Emergency Reserve | `universal` | `active_self` | `monthly` | 9.00 | $0 | 0.77% | 82.67% |
| 16 | `REC-071` | Residential Swimming Pool, Spa, and Hot Tub VGB Drain Cover and Barrier Safety | `conditional` | `active_self` | `weekly` | 8.67 | $250 | 0.74% | 83.42% |
| 17 | `REC-123` | USPS Mailbox Maintenance, Informed Delivery Enrollment, and Mail-Theft Prevention | `universal` | `habitual_integrated` | `weekly` | 8.67 | $0 | 0.74% | 84.16% |
| 18 | `REC-088` | Annual Federal Individual Income Tax Return (Form 1040) and Withholding Audit | `universal` | `active_self` | `annual` | 8.00 | $200 | 0.69% | 84.84% |
| 19 | `REC-105` | Outdoor Heat and Cold Stress Acclimatization, Hydration, and Exposure Prevention | `universal` | `habitual_integrated` | `weekly` | 7.50 | $45 | 0.64% | 85.49% |
| 20 | `REC-070` | DIY Power Tool, Ladder, Lawn Mower, Snowblower, and Furniture Anti-Tip Safety | `universal` | `habitual_integrated` | `weekly` | 6.67 | $60 | 0.57% | 86.06% |
| **1–20** | **Subtotal** | **Top 20 Waking Time Consumers** | **19 univ / 1 cond** | **11 active / 9 habitual** | — | **1,004.76** | **$5,500** | **86.06%** | **86.06%** |
| **21–129** | **Long Tail** | **Remaining 109 Waking Records** (mean `1.49h`, median `1.00h`) | **82 univ / 5 age / 22 cond** | **73 self / 22 clin / 5 contr / 9 hab** | — | **162.78** | **$9,813** | **13.94%** | **100.00%** |
| **All** | **Total** | **All 129 Waking Records (excl. `REC-021` sleep 2,555.00h)** | **101 univ / 5 age / 23 cond** | — | — | **1,167.54** | **$15,313** | **100.00%** | **100.00%** |

### 2.2 Top 20 Cost Consumers (Out of All 130 Records)

- **Concentration Metrics:** Only **75 of 130 records (57.69%)** carry a non-zero annual cost; **55 records (42.31%)** are `$0/yr` (`40` `none` + `15` `aca_preventive_zero_copay`). The **Top 4** records (all four `high`-tier core living/insurance items) account for **`$9,600` (62.69%)** of All-130 cost and **71.37%** of Baseline-107 cost. Top 17 = **`$12,330` (80.52%)**; Top 20 = **`$12,695` (82.90%)**. Gini coefficient = **`0.8508`** across all 130 records (`0.7413` across the 75 non-zero records).
- **Exact Tie Disclosure at Rank 19–22 (`$120`):** Four records tie at `$120/yr`: `REC-001`, `REC-046`, `REC-081`, and `REC-097`. Deterministic tie-breaking by ascending `REC-ID` places `REC-001` (#19) and `REC-046` (#20) inside the strict Top 20 (`$12,695`, `82.90%`), while `REC-081` (#21) and `REC-097` (#22) sit at the top of the long tail. Including all four tied `$120` items (Top 22) totals **`$12,935` (84.47%)**, leaving 108 records at **`$2,378` (15.53%)**. On the 107-record baseline alone, the Top 20 baseline cost records sum to **`$12,025` (89.40%)**.

| Rank | REC-ID | Title | Applicability | Cost Tier | Rec Type | Est. USD | Annual Hrs | % of Total USD | Cum. % |
|---:|---|---|---|---|---|---:|---:|---:|---:|
| 1 | `REC-004` | Nutrient-Dense Whole-Food Dietary Pattern and Macronutrient Compliance | `universal` | `high` | `nutrition_and_food_safety` | $4,200 | 273.75 | 27.43% | 27.43% |
| 2 | `REC-099` | Annual Employer Health, Dental, Vision, and Disability Open Enrollment & EOB Audit | `universal` | `high` | `personal_finance_and_insurance` | $2,400 | 2.50 | 15.67% | 43.10% |
| 3 | `REC-096` | Annual Homeowners Insurance Replacement-Cost Review and Photographic Home Inventory | `universal` | `high` | `personal_finance_and_insurance` | $2,100 | 1.50 | 13.71% | 56.81% |
| 4 | `REC-078` | FEMA Flood Risk Assessment, National Flood Insurance Program (NFIP), and SFHA Compliance | `universal` | `high` | `personal_finance_and_insurance` | $900 | 0.75 | 5.88% | 62.69% |
| 5 | `REC-108` | Monthly Vehicle Tire Pressure/Tread Inspection, Preventive Maintenance, and Roadside Kit | `conditional` | `moderate` | `transportation_and_utility_safety` | $350 | 3.00 | 2.29% | 64.98% |
| 6 | `REC-055` | HVAC Air Filter Replacement and Annual Professional Heating/Cooling Tune-Up | `universal` | `moderate` | `home_mechanical_maintenance` | $280 | 4.00 | 1.83% | 66.81% |
| 7 | `REC-071` | Residential Swimming Pool, Spa, and Hot Tub VGB Drain Cover and Barrier Safety | `conditional` | `moderate` | `life_safety_and_fire_prevention` | $250 | 8.67 | 1.63% | 68.44% |
| 8 | `REC-002` | Full-Body Muscle-Strengthening Resistance Activity | `universal` | `moderate` | `daily_health_behavior` | $240 | 78.00 | 1.57% | 70.01% |
| 9 | `REC-066` | Annual Chimney, Flue, and Clothes Dryer Exhaust Duct Cleaning and Inspection | `universal` | `moderate` | `home_mechanical_maintenance` | $225 | 2.00 | 1.47% | 71.48% |
| 10 | `REC-060` | Biannual Roof, Gutter, Downspout, Foundation Grading, and Plumbing Moisture Inspection | `universal` | `moderate` | `home_structural_maintenance` | $220 | 6.00 | 1.44% | 72.91% |
| 11 | `REC-033` | Wildland-Urban Interface (WUI) Defensible Space Yard Maintenance | `conditional` | `moderate` | `home_structural_maintenance` | $200 | 6.00 | 1.31% | 74.22% |
| 12 | `REC-088` | Annual Federal Individual Income Tax Return (Form 1040) and Withholding Audit | `universal` | `moderate` | `statutory_compliance_and_recordkeeping` | $200 | 8.00 | 1.31% | 75.52% |
| 13 | `REC-057` | Building Envelope Air Sealing, Weatherstripping, Attic Insulation, and Home Energy Audit | `universal` | `moderate` | `home_structural_maintenance` | $175 | 3.00 | 1.14% | 76.67% |
| 14 | `REC-023` | Professional Dental Examination, Oral Cancer Check, and Prophylaxis | `universal` | `moderate` | `clinical_preventive_screening` | $150 | 3.00 | 0.98% | 77.65% |
| 15 | `REC-026` | Regular Interpersonal Social Connection and Community Group Participation | `universal` | `low` | `social_and_civic_participation` | $150 | 182.50 | 0.98% | 78.63% |
| 16 | `REC-043` | Annual Private Well Water Quality Testing and Wellhead Protection | `conditional` | `moderate` | `environmental_testing_and_stewardship` | $150 | 1.00 | 0.98% | 79.61% |
| 17 | `REC-051` | Residential Septic System Inspection (1-3 Yrs) and Tank Pumping (3-5 Yrs) | `conditional` | `moderate` | `home_mechanical_maintenance` | $140 | 0.50 | 0.91% | 80.52% |
| 18 | `REC-118` | Residential Renovation Permitting, Building/Energy Code, and Historic Property Verification | `conditional` | `moderate` | `land_use_and_permitting` | $125 | 0.50 | 0.82% | 81.34% |
| 19 | `REC-001` | Moderate-to-Vigorous Weekly Aerobic Physical Activity *(4-way tie @ $120)* | `universal` | `low` | `daily_health_behavior` | $120 | 130.00 | 0.78% | 82.12% |
| 20 | `REC-046` | Pre-1978 Home Lead-Based Paint Hazard Monitoring and EPA RRP Rule Compliance *(4-way tie @ $120)* | `conditional` | `moderate` | `land_use_and_permitting` | $120 | 0.75 | 0.78% | 82.90% |
| **1–20** | **Subtotal** | **Top 20 Cost Consumers** *(13 univ / 7 cond)* | — | **4 high / 14 mod / 2 low** | — | **$12,695** | **715.42** | **82.90%** | **82.90%** |
| **21–75** | **Long Tail (> $0)** | **Remaining 55 Non-Zero Cost Records** (mean `$47.60`, median `$40`; incl. tied `$120` `REC-081`, `REC-097`) | **44 univ / 1 age / 10 cond** | **5 mod / 50 low** | — | **$2,618** | **240.63** | **17.10%** | **100.00%** |
| **76–130** | **Zero-Cost** | **55 Zero-Cost Records** (`40` `none` + `15` `aca_preventive_zero_copay`; incl. sleep `2,555.00h`) | **45 univ / 4 age / 6 cond** | **15 ACA / 40 none** | — | **$0** | **2,766.49** | **0.00%** | **100.00%** |
| **21–130** | **Combined Tail** | **All 110 Remaining Records (55 > $0 + 55 $0)** | — | — | — | **$2,618** | **3,007.12** | **17.10%** | **100.00%** |
| **All** | **Total** | **All 130 Records** | **102 univ / 5 age / 23 cond** | — | — | **$15,313** | **3,722.54** | **100.00%** | **100.00%** |

---
## 3. Complete Multi-Dimensional Breakdown Tables (All 130 Records)

### 3.1 By Recommendation Type (`rec_type`, 17 Types — Sorted by Waking Hours)

| `rec_type` | Recs | % Recs | Total Hrs (incl. sleep) | Waking Hrs | % Waking Hrs | Est. Annual USD | % USD |
|---|---:|---:|---:|---:|---:|---:|---:|
| `daily_health_behavior` | 9 | 6.92% | 2,948.50 | 393.50 | 33.70% | $480 | 3.13% |
| `nutrition_and_food_safety` | 3 | 2.31% | 336.58 | 336.58 | 28.83% | $4,225 | 27.59% |
| `social_and_civic_participation` | 5 | 3.85% | 192.75 | 192.75 | 16.51% | $150 | 0.98% |
| `environmental_testing_and_stewardship` | 14 | 10.77% | 52.79 | 52.79 | 4.52% | $665 | 4.34% |
| `personal_finance_and_insurance` | 16 | 12.31% | 25.16 | 25.16 | 2.15% | $5,560 | 36.31% |
| `statutory_compliance_and_recordkeeping` | 8 | 6.15% | 22.61 | 22.61 | 1.94% | $220 | 1.44% |
| `life_safety_and_fire_prevention` | 9 | 6.92% | 20.50 | 20.50 | 1.76% | $595 | 3.89% |
| `transportation_and_utility_safety` | 8 | 6.15% | 20.41 | 20.41 | 1.75% | $447 | 2.92% |
| `occupational_and_diy_safety` | 4 | 3.08% | 18.83 | 18.83 | 1.61% | $195 | 1.27% |
| `home_structural_maintenance` | 4 | 3.08% | 17.00 | 17.00 | 1.46% | $655 | 4.28% |
| `media_and_information_consumption` | 3 | 2.31% | 16.50 | 16.50 | 1.41% | $0 | 0.00% |
| `cybersecurity_and_digital_hygiene` | 8 | 6.15% | 16.32 | 16.32 | 1.40% | $321 | 2.10% |
| `home_mechanical_maintenance` | 7 | 5.38% | 12.00 | 12.00 | 1.03% | $810 | 5.29% |
| `emergency_preparedness` | 6 | 4.62% | 10.83 | 10.83 | 0.93% | $190 | 1.24% |
| `clinical_preventive_screening` | 13 | 10.00% | 6.54 | 6.54 | 0.56% | $260 | 1.70% |
| `land_use_and_permitting` | 7 | 5.38% | 4.00 | 4.00 | 0.34% | $540 | 3.53% |
| `immunization` | 6 | 4.62% | 1.22 | 1.22 | 0.10% | $0 | 0.00% |
| **Total** | **130** | **100.00%** | **3,722.54** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** |

### 3.2 By Binding Status (`binding_status`, 8 Tiers)

| `binding_status` | Recs | % Recs | Total Hrs (incl. sleep) | Waking Hrs | % Waking Hrs | Est. Annual USD | % USD |
|---|---:|---:|---:|---:|---:|---:|---:|
| `agency_best_practice_guideline` | 91 | 70.00% | 3,210.88 | 655.88 | 56.18% | $9,291 | 60.67% |
| `regulatory_conditional_mandatory` | 12 | 9.23% | 9.15 | 9.15 | 0.78% | $1,447 | 9.45% |
| `advisory_committee_standard` | 7 | 5.38% | 274.97 | 274.97 | 23.55% | $4,200 | 27.43% |
| `statutory_mandatory` | 6 | 4.62% | 11.79 | 11.79 | 1.01% | $200 | 1.31% |
| `uspstf_grade_B` | 6 | 4.62% | 1.03 | 1.03 | 0.09% | $0 | 0.00% |
| `surgeon_general_advisory` | 4 | 3.08% | 212.83 | 212.83 | 18.23% | $150 | 0.98% |
| `uspstf_grade_A` | 3 | 2.31% | 1.72 | 1.72 | 0.15% | $0 | 0.00% |
| `uspstf_grade_C_shared_decision` | 1 | 0.77% | 0.17 | 0.17 | 0.01% | $25 | 0.16% |
| *Subtotal: Legally Binding (`statutory_mandatory` + `regulatory_conditional_mandatory`)* | *18* | *13.85%* | *20.94* | *20.94* | *1.79%* | *$1,647* | *10.76%* |
| **Total** | **130** | **100.00%** | **3,722.54** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** |

### 3.3 By Execution Mode (`time.mode`, 5 Modes — All-130 vs. Baseline-107)

| `execution_mode` | All-130 Recs | % Recs | All-130 Hrs | % Waking Hrs | All-130 USD | % USD | Baseline-107 Recs | Baseline-107 Hrs | Baseline-107 USD |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `active_self` | 84 | 64.62% | 924.14 | 79.15% | $13,832 | 90.33% | 64 | 892.21 | $12,210 |
| `habitual_integrated` | 18 | 13.85% | 224.74 | 19.25% | $406 | 2.65% | 18 | 224.74 | $406 |
| `clinical_or_office_visit` | 22 | 16.92% | 11.76 | 1.01% | $280 | 1.83% | 21 | 11.51 | $280 |
| `contractor_or_service_visit` | 5 | 3.85% | 6.90 | 0.59% | $795 | 5.19% | 3 | 6.10 | $555 |
| `biological_sleep` | 1 | 0.77% | 2,555.00 | *(sleep)* | $0 | 0.00% | 1 | 2,555.00 | $0 |
| **Waking Subtotal (excl. sleep)** | **129** | **99.23%** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** | **106** | **1,134.56** | **$13,451** |
| **Grand Total (incl. sleep)** | **130** | **100.00%** | **3,722.54** | — | **$15,313** | **100.00%** | **107** | **3,689.56** | **$13,451** |

### 3.4 By Issuing Body Type (`provenance.body_type`, 7 Types)

| `body_type` | Recs | % Recs | Total Hrs (incl. sleep) | Waking Hrs | % Waking Hrs | Est. Annual USD | % USD |
|---|---:|---:|---:|---:|---:|---:|---:|
| `interagency_joint_program` | 45 | 34.62% | 430.20 | 430.20 | 36.85% | $11,151 | 72.82% |
| `executive_subagency` | 42 | 32.31% | 3,005.53 | 450.53 | 38.59% | $3,122 | 20.39% |
| `independent_agency` | 20 | 15.38% | 66.89 | 66.89 | 5.73% | $865 | 5.65% |
| `federal_advisory_committee` | 16 | 12.31% | 4.14 | 4.14 | 0.35% | $25 | 0.16% |
| `surgeon_general_office` | 4 | 3.08% | 212.83 | 212.83 | 18.23% | $150 | 0.98% |
| `judicial_or_statutory_commission` | 2 | 1.54% | 2.70 | 2.70 | 0.23% | $0 | 0.00% |
| `executive_department` | 1 | 0.77% | 0.25 | 0.25 | 0.02% | $0 | 0.00% |
| **Total** | **130** | **100.00%** | **3,722.54** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** |

### 3.5 By Cadence (`time.cadence`, 9 Cadences) & Discrete Episodic Events/Year

| `cadence` | Recs | % Recs | Sum `occurrences_per_yr` | Total Hrs (incl. sleep) | Waking Hrs | % Waking Hrs | Est. Annual USD | % USD |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `daily` | 8 | 6.15% | 2,885.00 | 3,241.25 | 686.25 | 58.78% | $4,455 | 29.09% |
| `weekly` | 18 | 13.85% | 1,146.00 | 330.82 | 330.82 | 28.33% | $1,010 | 6.60% |
| `monthly` | 16 | 12.31% | 186.00 | 47.00 | 47.00 | 4.03% | $1,151 | 7.52% |
| `quarterly` | 10 | 7.69% | 40.00 | 20.32 | 20.32 | 1.74% | $280 | 1.83% |
| `biannual` | 17 | 13.08% | 34.00 | 35.50 | 35.50 | 3.04% | $1,045 | 6.82% |
| `annual` | 31 | 23.85% | 31.00 | 35.66 | 35.66 | 3.05% | $6,560 | 42.84% |
| `multi_year` | 14 | 10.77% | 4.39 | 6.06 | 6.06 | 0.52% | $387 | 2.53% |
| `one_time` | 6 | 4.62% | 0.44 | 0.23 | 0.23 | 0.02% | $5 | 0.03% |
| `event_driven` | 10 | 7.69% | 4.50 | 5.70 | 5.70 | 0.49% | $420 | 2.74% |
| **Total (All 9 Cadences)** | **130** | **100.00%** | **4,331.33** | **3,722.54** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** |

**Discrete Non-Daily / Non-Weekly Episodic Event Load (Calendar Tracking Burden):**

| Episodic Scope | Recs | Discrete Events / Yr | Events / Month | Events / Week (`÷ 52`) | Annual Hrs | % Waking Hrs | Est. Annual USD |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Scheduled Episodic Only** (`monthly` + `quarterly` + `biannual` + `annual` + `multi_year` + `one_time`) — All 130 | **94** | **295.83** | 24.65 | 5.69 | 144.77 | 12.40% | $9,428 |
| **All Non-Daily / Non-Weekly** (incl. `10` `event_driven` recs = `4.50` events/yr) — All 130 | **104** | **300.33** | 25.03 | 5.78 | 150.47 | 12.89% | $9,848 |
| Scheduled Episodic Only — Baseline 107 (`universal + age_subset`) | **77** | **255.84** | 21.32 | 4.92 | 122.11 | 10.76% | $8,186 |
| All Non-Daily / Non-Weekly (incl. `5` baseline `event_driven` recs = `3.35` events/yr) — Baseline 107 | **82** | **259.19** | 21.60 | 4.98 | 126.16 | 11.12% | $8,236 |

*Cadence Note:* The **26 daily/weekly records** generate `87.11%` of waking hours (`1,017.07h`), while the **104 non-daily/non-weekly records** (`80.00%` of all directives) generate just `12.89%` of waking hours (`150.47h`) yet drive **`64.31%` of annual spending (`$9,848`)** and **`300.33` discrete episodic calendar triggers per year** (`295.83` scheduled + `4.50` event-driven ≈ **25 discrete non-routine compliance tasks per month**). Notice also that `monthly` sums to `186` (not `192`) because seasonal `REC-054` (EPA Burn Wise firewood) is modeled at `6` heating-season months/yr.

### 3.6 By Cost Tier (`implications.cost_tier`, 5 Tiers)

| `cost_tier` | Recs | % Recs | Total Hrs (incl. sleep) | Waking Hrs | % Waking Hrs | Est. Annual USD | % USD | Mean USD / Rec |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `high` | 4 | 3.08% | 278.50 | 278.50 | 23.85% | $9,600 | 62.69% | $2,400 |
| `moderate` | 19 | 14.62% | 129.52 | 129.52 | 11.09% | $3,345 | 21.84% | $176.05 |
| `low` | 52 | 40.00% | 548.03 | 548.03 | 46.94% | $2,368 | 15.46% | $45.54 |
| `aca_preventive_zero_copay` | 15 | 11.54% | 3.97 | 3.97 | 0.34% | $0 | 0.00% | $0 |
| `none` | 40 | 30.77% | 2,762.52 | 207.52 | 17.77% | $0 | 0.00% | $0 |
| **Total** | **130** | **100.00%** | **3,722.54** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** | **$117.79** |

### 3.7 By Applicability (`classification.applicability`, 3 Tiers)

| `applicability` | Recs | % Recs | Total Hrs (incl. sleep) | Waking Hrs | Waking Hrs/Wk (`÷52`) | % Waking Hrs | Est. Annual USD | % USD |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `universal` | 102 | 78.46% | 3,688.02 | 1,133.02 | 21.79 | 97.04% | $13,426 | 87.68% |
| `age_subset` | 5 | 3.85% | 1.54 | 1.54 | 0.03 | 0.13% | $25 | 0.16% |
| `conditional` | 23 | 17.69% | 32.98 | 32.98 | 0.63 | 2.82% | $1,862 | 12.16% |
| *Subtotal: Baseline (`universal` + `age_subset`)* | **107** | **82.31%** | **3,689.56** | **1,134.56** | **21.82** | **97.18%** | **$13,451** | **87.84%** |
| **Grand Total (All 130)** | **130** | **100.00%** | **3,722.54** | **1,167.54** | **22.45** | **100.00%** | **$15,313** | **100.00%** |

### 3.8 By Concern Categories (`classification.categories`, 19 Multi-Label Categories)

*Multi-Label Accounting Note:* All `19` controlled-vocabulary concern categories are populated (`0` unused). The `130` records carry **`297` total category tags** (mean **`2.28` categories/record**), so rows overlap and are **non-additive**. Note that `REC-021` (sleep, `2,555.00h`) is tagged under three categories: `health_physical`, `health_mental_and_cognitive`, and `transportation_and_mobility` (drowsy-driving prevention).

| Concern Category | Tagged Recs | % of 130 Recs | Total Hrs (incl. sleep) | Waking Hrs | % of 1,167.54h Waking | Est. Annual USD | % of $15,313 USD |
|---|---:|---:|---:|---:|---:|---:|---:|
| `health_physical` | 43 | 33.08% | 3,505.20 | 950.20 | 81.38% | $8,235 | 53.78% |
| `home_infrastructure` | 32 | 24.62% | 91.18 | 91.18 | 7.81% | $2,690 | 17.57% |
| `finance_tax_and_credit` | 25 | 19.23% | 56.90 | 56.90 | 4.87% | $4,911 | 32.07% |
| `safety_fire_and_life` | 24 | 18.46% | 59.16 | 59.16 | 5.07% | $1,485 | 9.70% |
| `emergency_preparedness` | 21 | 16.15% | 46.32 | 46.32 | 3.97% | $4,005 | 26.15% |
| `environment_and_hazmat` | 20 | 15.38% | 59.11 | 59.11 | 5.06% | $1,340 | 8.75% |
| `zoning_permitting_and_property_law` | 17 | 13.08% | 12.44 | 12.44 | 1.07% | $1,642 | 10.72% |
| `safety_injury_and_ergonomics` | 15 | 11.54% | 220.38 | 220.38 | 18.88% | $1,270 | 8.29% |
| `cybersecurity_and_privacy` | 14 | 10.77% | 29.82 | 29.82 | 2.55% | $321 | 2.10% |
| `water_and_plumbing` | 13 | 10.00% | 25.95 | 25.95 | 2.22% | $1,030 | 6.73% |
| `energy_and_hvac` | 11 | 8.46% | 17.93 | 17.93 | 1.54% | $1,090 | 7.12% |
| `health_mental_and_cognitive` | 10 | 7.69% | 2,900.34 | 345.34 | 29.58% | $270 | 1.76% |
| `insurance_and_estate` | 10 | 7.69% | 16.58 | 16.58 | 1.42% | $5,860 | 38.27% |
| `transportation_and_mobility` | 10 | 7.69% | 2,579.81 | 24.81 | 2.12% | $532 | 3.47% |
| `landscaping_and_wildlife` | 9 | 6.92% | 58.62 | 58.62 | 5.02% | $580 | 3.79% |
| `social_and_civic` | 9 | 6.92% | 207.21 | 207.21 | 17.75% | $150 | 0.98% |
| `food_and_drug_safety` | 5 | 3.85% | 76.33 | 76.33 | 6.54% | $65 | 0.42% |
| `media_and_information_consumption` | 5 | 3.85% | 21.33 | 21.33 | 1.83% | $0 | 0.00% |
| `nutrition_and_hydration` | 4 | 3.08% | 280.33 | 280.33 | 24.01% | $4,200 | 27.43% |

### 3.9 Issuing Agencies & Interagency Footprint (`29` Distinct Federal Parent Entities)

Because `45` of the `130` records (`34.62%`) are `interagency_joint_program` directives co-issued by 2–3 federal departments, agency attribution is presented in three complementary views: **(a)** Mutually exclusive Lead (first-listed) Parent Agency summing cleanly to `130` records / `1,167.54h` / `$15,313`; **(b)** Full Parent-Agency Involvement crediting every co-issuing department (non-additive); and **(c)** Top Exact `issuing_body` Entities.

#### Table 3.9a — Lead (Primary) Parent Department/Agency (Mutually Exclusive; Sums to 100%)

| Rank | Lead Parent Agency | Lead Recs | % Recs | Sole-Agency Recs | Lead Waking Hrs | % Waking Hrs | Lead Est. USD | % USD |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | **HHS** (Department of Health and Human Services) | 37 | 28.46% | 32 | 884.67 | 75.77% | $5,185 | 33.86% |
| 2 | **DHS** (Department of Homeland Security) | 18 | 13.85% | 8 | 29.79 | 2.55% | $1,736 | 11.34% |
| 3 | **EPA** (Environmental Protection Agency) | 14 | 10.77% | 11 | 41.61 | 3.56% | $985 | 6.43% |
| 4 | **DOT** (Department of Transportation) | 7 | 5.38% | 7 | 19.91 | 1.71% | $402 | 2.63% |
| 5 | **CPSC** (Consumer Product Safety Commission) | 6 | 4.62% | 1 | 22.34 | 1.91% | $440 | 2.87% |
| 6 | **Treasury** (Department of the Treasury) | 6 | 4.62% | 4 | 19.91 | 1.71% | $200 | 1.31% |
| 7 | **DOL** (Department of Labor) | 5 | 3.85% | 1 | 15.33 | 1.31% | $2,505 | 16.36% |
| 8 | **DOE** (Department of Energy) | 5 | 3.85% | 1 | 11.00 | 0.94% | $570 | 3.72% |
| 9 | **HUD** (Department of Housing and Urban Development) | 5 | 3.85% | 2 | 10.15 | 0.87% | $455 | 2.97% |
| 10 | **USDA** (Department of Agriculture) | 4 | 3.08% | 2 | 73.83 | 6.32% | $290 | 1.89% |
| 11 | **FTC** (Federal Trade Commission) | 4 | 3.08% | 1 | 6.00 | 0.51% | $0 | 0.00% |
| 12 | **CFPB** (Consumer Financial Protection Bureau) | 3 | 2.31% | 1 | 3.50 | 0.30% | $2,220 | 14.50% |
| 13 | **DOC** (Department of Commerce) | 2 | 1.54% | 2 | 4.44 | 0.38% | $0 | 0.00% |
| 14 | **DOJ** (Department of Justice) | 2 | 1.54% | 1 | 2.50 | 0.21% | $135 | 0.88% |
| 15 | **USPS** (United States Postal Service) | 1 | 0.77% | 1 | 8.67 | 0.74% | $0 | 0.00% |
| 16 | **AmeriCorps** (Corporation for National and Community Service) | 1 | 0.77% | 0 | 6.00 | 0.51% | $0 | 0.00% |
| 17 | **DOI** (Department of the Interior) | 1 | 0.77% | 1 | 2.00 | 0.17% | $45 | 0.29% |
| 18 | **EAC** (U.S. Election Assistance Commission) | 1 | 0.77% | 1 | 1.50 | 0.13% | $0 | 0.00% |
| 19 | **Federal Judiciary** (Administrative Office of the U.S. Courts) | 1 | 0.77% | 1 | 1.20 | 0.10% | $0 | 0.00% |
| 20 | **ED** (Department of Education) | 1 | 0.77% | 1 | 1.00 | 0.09% | $0 | 0.00% |
| 21 | **DOS** (Department of State) | 1 | 0.77% | 1 | 0.50 | 0.04% | $45 | 0.29% |
| 22 | **SEC** (Securities and Exchange Commission) | 1 | 0.77% | 0 | 0.50 | 0.04% | $0 | 0.00% |
| 23 | **FCC** (Federal Communications Commission) | 1 | 0.77% | 0 | 0.33 | 0.03% | $0 | 0.00% |
| 24 | **FDIC** (Federal Deposit Insurance Corporation) | 1 | 0.77% | 0 | 0.33 | 0.03% | $0 | 0.00% |
| 25 | **SSA** (Social Security Administration) | 1 | 0.77% | 1 | 0.33 | 0.03% | $0 | 0.00% |
| 26 | **DoD/USACE** (Department of Defense — Civil Works / USACE) | 1 | 0.77% | 0 | 0.20 | 0.02% | $100 | 0.65% |
| **All** | **Total (`26` Lead Parent Agencies)** | **130** | **100.00%** | **81** | **1,167.54** | **100.00%** | **$15,313** | **100.00%** |

#### Table 3.9b — Top 15 Parent Agencies by Total Involvement (Sole + Joint Co-Authorship; Non-Additive)

| Rank | Parent Agency | Total Recs Touched | % of 130 Recs | Sole Recs | Joint Recs | Waking Hrs Touched | % of Waking Hrs | Est. USD Touched | % of Total USD |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | **HHS** (Department of Health and Human Services) | 46 | 35.38% | 32 | 14 | 968.75 | 82.97% | $8,030 | 52.44% |
| 2 | **DHS** (Department of Homeland Security) | 24 | 18.46% | 8 | 16 | 43.79 | 3.75% | $4,216 | 27.53% |
| 3 | **EPA** (Environmental Protection Agency) | 20 | 15.38% | 11 | 9 | 57.14 | 4.89% | $1,605 | 10.48% |
| 4 | **CPSC** (Consumer Product Safety Commission) | 12 | 9.23% | 1 | 11 | 30.97 | 2.65% | $915 | 5.98% |
| 5 | **Treasury** (Department of the Treasury) | 7 | 5.38% | 4 | 3 | 21.41 | 1.83% | $2,300 | 15.02% |
| 6 | **DOT** (Department of Transportation) | 7 | 5.38% | 7 | 0 | 19.91 | 1.71% | $402 | 2.63% |
| 7 | **CFPB** (Consumer Financial Protection Bureau) | 7 | 5.38% | 1 | 6 | 17.00 | 1.46% | $2,220 | 14.50% |
| 8 | **USDA** (Department of Agriculture) | 6 | 4.62% | 2 | 4 | 349.58 | 29.94% | $4,490 | 29.32% |
| 9 | **DOL** (Department of Labor) | 6 | 4.62% | 1 | 5 | 15.58 | 1.33% | $2,505 | 16.36% |
| 10 | **DOE** (Department of Energy) | 6 | 4.62% | 1 | 5 | 11.50 | 0.98% | $695 | 4.54% |
| 11 | **HUD** (Department of Housing and Urban Development) | 6 | 4.62% | 2 | 4 | 10.90 | 0.93% | $575 | 3.75% |
| 12 | **FTC** (Federal Trade Commission) | 6 | 4.62% | 1 | 5 | 10.66 | 0.91% | $0 | 0.00% |
| 13 | **DOC** (Department of Commerce) | 5 | 3.85% | 2 | 3 | 15.94 | 1.37% | $101 | 0.66% |
| 14 | **DOJ** (Department of Justice) | 5 | 3.85% | 1 | 4 | 9.33 | 0.80% | $175 | 1.14% |
| 15 | **SEC** (Securities and Exchange Commission) | 3 | 2.31% | 0 | 3 | 3.50 | 0.30% | $120 | 0.78% |

*Remaining 14 agencies with 1–3 total involvements:* **DOI** (3), **AmeriCorps** (2), **DOS** (2), **USPS** (1), **GSA** (1), **EAC** (1), **Federal Judiciary** (1), **ED** (1), **CFTC** (1), **FCC** (1), **FDIC** (1), **NCUA** (1), **SSA** (1), **DoD/USACE** (1).

#### Table 3.9c — Top 15 Exact `provenance.issuing_body` Entities (Sorted by Record Count, then Waking Hours)

| Rank | Exact `issuing_body` | Recs | Waking Hrs | Est. USD |
|---:|---|---:|---:|---:|
| 1 | U.S. Preventive Services Task Force (USPSTF) via AHRQ | 7 | 2.71 | $0 |
| 2 | Centers for Disease Control and Prevention (CDC) & Advisory Committee on Immunization Practices (ACIP) | 6 | 1.22 | $0 |
| 3 | Office of Disease Prevention and Health Promotion (ODPHP) | 3 | 299.25 | $360 |
| 4 | Office of the U.S. Surgeon General (OSG) | 3 | 199.83 | $150 |
| 5 | National Highway Traffic Safety Administration (NHTSA) | 3 | 14.50 | $350 |
| 6 | Internal Revenue Service (IRS) | 3 | 9.66 | $200 |
| 7 | Cybersecurity and Infrastructure Security Agency (CISA) | 3 | 7.33 | $245 |
| 8 | U.S. Fire Administration (USFA / FEMA) & CPSC | 3 | 5.33 | $280 |
| 9 | U.S. Preventive Services Task Force (USPSTF) via AHRQ & CDC | 3 | 0.21 | $25 |
| 10 | Centers for Disease Control and Prevention (CDC) | 2 | 30.44 | $40 |
| 11 | Office of Resource Conservation and Recovery (ORCR) | 2 | 15.00 | $20 |
| 12 | DOE Energy Saver & EPA ENERGY STAR | 2 | 5.00 | $215 |
| 13 | Federal Emergency Management Agency (FEMA) — Ready.gov | 2 | 3.50 | $110 |
| 14 | CPSC & U.S. Fire Administration (USFA / FEMA) | 2 | 3.00 | $55 |
| 15 | FTC & CFPB | 2 | 2.50 | $0 |

---
## 4. Business-Hours & PTO Collision Analysis

Because the target persona is a **single, full-time employed (W-2) homeowner living alone**, he has no spouse or household partner to stay home for technician arrival windows, drive him home after sedated procedures, or run daytime civic/legal errands. To avoid ambiguity, business-hours collisions are quantified in **three strictly layered, auditable tiers**:

1. **Tier 1 (Mode-Classified Core):** All `clinical_or_office_visit` (`22` recs) + `contractor_or_service_visit` (`5` recs) = **`27` records, `18.66 hrs/yr`** (All-130) / **`24` records, `17.61 hrs/yr`** (Baseline-107).
2. **Tier 2A (Explicit Weekday Business-Hours Errands inside `active_self`):** `9` records whose `directive`/`admin_burden`/`required_inputs` explicitly require daytime municipal inspections, workday dealership drop-offs, mechanic/emissions appointments, lab sample delivery, attorney/notary visits, Tuesday polling, or multi-bid contractor walkthroughs (`10.20 hrs/yr` All-130; `5.00 hrs/yr` Baseline-107).
3. **Tier 2B (Physical Drop-Off Errands with Restricted Municipal/Retail Hours):** `2` universal records (`REC-030` DEA pharmacy/police take-back, `REC-048` county HHW/e-waste facility) adding `3.50 hrs/yr`.

### 4.1 Layered PTO / Business-Hours Collision Summary

| Collision Layer | All-130 Recs | All-130 Hrs/Yr | All-130 8h PTO Days | All-130 Occ/Yr | Baseline-107 Recs | Baseline-107 Hrs/Yr | Baseline-107 8h PTO Days |
|---|---:|---:|---:|---:|---:|---:|---:|
| `clinical_or_office_visit` (20 clinical/blood + 2 civic: DMV & Jury Duty) | 22 | 11.76 | 1.47 | 12.42 | 21 | 11.51 | 1.44 |
| `contractor_or_service_visit` (in-home service visits)* | 5 | 6.90 | 0.86 | 13.73 | 3 | 6.10 | 0.76 |
| **Tier 1 Subtotal: Mode-Classified Business-Hours Visits** | **27** | **18.66** | **2.33** | **26.15** | **24** | **17.61** | **2.20** |
| Tier 2A: Explicit Weekday Business-Hours Errands (`active_self`) | 9 | 10.20 | 1.28 | 18.60 | 4 | 5.00 | 0.63 |
| **Tier 1 + Tier 2A: Core Visits + Explicit Weekday Errands** | **36** | **28.86** | **3.61** | **44.75** | **28** | **22.61** | **2.83** |
| Tier 2B: Restricted-Hour Physical Drop-Off Errands (`REC-030`, `REC-048`) | 2 | 3.50 | 0.44 | 4.00 | 2 | 3.50 | 0.44 |
| **Grand Total Business-Hours / Errand Exposure (Tier 1 + 2A + 2B)** | **38** | **32.36** | **4.05** | **48.75** | **30** | **26.11** | **3.26** |

*Granularity Caveats:*
- **Inside `contractor_or_service_visit` (`6.90h`):** `REC-055` (`4.00h`, `12` occurrences × `20 min`) bundles 11 brief monthly DIY filter inspections with the annual licensed HVAC tune-up; pure technician wait-window time inside `REC-055` is roughly `1.5–2.0 hrs/yr` (meaning pure non-DIY contractor waiting across all 5 contractor records is `~4.4–4.9 hrs/yr`, though the database classifies the entire `4.00h` record under `contractor_or_service_visit`).
- **Inside `clinical_or_office_visit` (`11.76h`):** Several primary-care screenings (`REC-005` BP `0.50h`, `REC-011/012/013` mental/substance `0.17h` each, `REC-007` lipid `0.25h`, `REC-015/016` vaccines `0.50h` each) can be consolidated into a single annual wellness visit + pharmacy trip, while **two acute lump-sum workday wipeouts** are hidden by multi-year amortization: **`REC-006` Colonoscopy** (`12.00h` single event amortized at `0.1/yr` = `1.20h/yr`, requiring 1 full sick day + adult post-sedation driver) and **`REC-124` Federal Jury Duty** (`8.00h` single day amortized at `0.15/yr` = `1.20h/yr`).
- **Additional Embedded Errands (Not Double-Counted Above):** `REC-123` (`habitual_integrated`, `8.67h`) instructs depositing outgoing checks/tax payments inside a Post Office lobby; `REC-057` (`active_self`, `3.00h`) includes a periodic utility blower-door home energy audit every 5–10 years; `REC-046` (`0.75h`) involves EPA RRP certified contractor oversight during pre-1978 renovations; `REC-111` (`0.50h`) requires 2–3 business-day advance scheduling for utility locators.

### 4.2 Complete Itemized Inventory of Business-Hours Collision Records

| Tier | REC-ID | Title | Applicability | Mode | Cadence | Occ/Yr | Min/Occ | Annual Hrs | Collision Driver |
|---|---|---|---|---|---|---:|---:|---:|---|
| T1-Clinical/Office | `REC-005` | Annual Clinical Blood Pressure (Hypertension) Screening | `universal` | `clinical_or_office_visit` | `annual` | 1 | 30 | 0.50 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-006` | Colorectal Cancer Screening | `age_subset` | `clinical_or_office_visit` | `multi_year` | 0.1 | 720 | 1.20 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-007` | Lipid Panel and 10-Year ASCVD Statin Risk Assessment | `universal` | `clinical_or_office_visit` | `multi_year` | 0.25 | 60 | 0.25 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-008` | Prediabetes and Type 2 Diabetes Glycemic Screening | `conditional` | `clinical_or_office_visit` | `multi_year` | 0.33 | 45 | 0.25 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-009` | Universal One-Time Adult Hepatitis C Virus (HCV) Screening | `universal` | `clinical_or_office_visit` | `one_time` | 0.04 | 30 | 0.02 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-010` | Adult Human Immunodeficiency Virus (HIV) Screening | `universal` | `clinical_or_office_visit` | `one_time` | 0.04 | 30 | 0.02 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-011` | Primary Care Depression and Suicide Risk Screening | `universal` | `clinical_or_office_visit` | `annual` | 1 | 10 | 0.17 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-012` | Primary Care Adult Anxiety Disorder Screening | `universal` | `clinical_or_office_visit` | `annual` | 1 | 10 | 0.17 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-013` | Unhealthy Alcohol, Drug, and Tobacco Use Primary Care Screening | `universal` | `clinical_or_office_visit` | `annual` | 1 | 10 | 0.17 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-014` | Prostate-Specific Antigen (PSA) Shared Clinical Decision-Making | `age_subset` | `clinical_or_office_visit` | `multi_year` | 0.5 | 20 | 0.17 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-015` | Annual Seasonal Influenza Vaccination | `universal` | `clinical_or_office_visit` | `annual` | 1 | 30 | 0.50 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-016` | Seasonal Updated COVID-19 Vaccination | `universal` | `clinical_or_office_visit` | `annual` | 1 | 30 | 0.50 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-017` | Tetanus, Diphtheria, and Pertussis (Tdap/Td) Decennial Booster | `universal` | `clinical_or_office_visit` | `multi_year` | 0.1 | 30 | 0.05 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-018` | Recombinant Zoster Vaccine (RZV / Shingrix) 2-Dose Series | `age_subset` | `clinical_or_office_visit` | `one_time` | 0.13 | 30 | 0.07 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-019` | Adult Pneumococcal Conjugate Vaccination (PCV20 / PCV21 / PCV15+PPSV23) | `age_subset` | `clinical_or_office_visit` | `one_time` | 0.07 | 30 | 0.04 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-020` | Universal Adult Hepatitis B Catch-Up Vaccination and Childhood Immunity Verification | `age_subset` | `clinical_or_office_visit` | `one_time` | 0.12 | 30 | 0.06 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-023` | Professional Dental Examination, Oral Cancer Check, and Prophylaxis | `universal` | `clinical_or_office_visit` | `biannual` | 2 | 90 | 3.00 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-024` | Periodic Comprehensive Dilated Eye Examination | `universal` | `clinical_or_office_visit` | `multi_year` | 0.4 | 90 | 0.60 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-035` | Universal One-Time Adult Hepatitis B Triple-Panel Screening | `universal` | `clinical_or_office_visit` | `one_time` | 0.04 | 30 | 0.02 | Clinical screening/vaccine/dental/eye visit |
| T1-Clinical/Office | `REC-039` | Voluntary Organ, Eye, and Tissue Donor Registration and Blood Donation | `universal` | `clinical_or_office_visit` | `biannual` | 2 | 75 | 2.50 | Blood donation clinic |
| T1-Clinical/Office | `REC-086` | REAL ID-Compliant Identification or Valid U.S. Passport Maintenance | `universal` | `clinical_or_office_visit` | `multi_year` | 0.15 | 120 | 0.30 | Civic/Court/DMV office visit |
| T1-Clinical/Office | `REC-124` | Federal Jury Duty Qualification Questionnaire and Summons Compliance | `universal` | `clinical_or_office_visit` | `event_driven` | 0.15 | 480 | 1.20 | Civic/Court/DMV office visit |
| T1-Contractor | `REC-047` | Pre-1980 Residential Asbestos Identification and Non-Disturbance Protocol | `conditional` | `contractor_or_service_visit` | `event_driven` | 0.2 | 90 | 0.30 | In-home contractor / service technician window |
| T1-Contractor | `REC-051` | Residential Septic System Inspection (1-3 Yrs) and Tank Pumping (3-5 Yrs) | `conditional` | `contractor_or_service_visit` | `multi_year` | 0.33 | 90 | 0.50 | In-home contractor / service technician window |
| T1-Contractor | `REC-053` | Clean Air Act Section 608 Certified-Technician HVAC Refrigerant Servicing | `universal` | `contractor_or_service_visit` | `event_driven` | 0.2 | 30 | 0.10 | In-home contractor / service technician window |
| T1-Contractor | `REC-055` | HVAC Air Filter Replacement and Annual Professional Heating/Cooling Tune-Up | `universal` | `contractor_or_service_visit` | `monthly` | 12 | 20 | 4.00 | In-home contractor / service technician window |
| T1-Contractor | `REC-066` | Annual Chimney, Flue, and Clothes Dryer Exhaust Duct Cleaning and Inspection | `universal` | `contractor_or_service_visit` | `annual` | 1 | 120 | 2.00 | In-home contractor / service technician window |
| T2A-Weekday Errand | `REC-118` | Residential Renovation Permitting, Building/Energy Code, and Historic Property Verification | `conditional` | `active_self` | `event_driven` | 0.25 | 120 | 0.50 | Daytime municipal rough-in & final building inspections |
| T2A-Weekday Errand | `REC-109` | Biannual Motor Vehicle and Tire Safety Recall Check via NHTSA VIN Lookup | `conditional` | `active_self` | `biannual` | 2 | 15 | 0.50 | Workday franchised-dealership recall drop-off/loaner coordination |
| T2A-Weekday Errand | `REC-108` | Monthly Vehicle Tire Pressure/Tread Inspection, Preventive Maintenance, and Roadside Kit | `conditional` | `active_self` | `monthly` | 12 | 15 | 3.00 | Semi-annual mechanic service & state safety/emissions inspections (bundled w/ monthly tire check) |
| T2A-Weekday Errand | `REC-043` | Annual Private Well Water Quality Testing and Wellhead Protection | `conditional` | `active_self` | `annual` | 1 | 60 | 1.00 | Prompt refrigerated water-sample drop-off at state-certified lab |
| T2A-Weekday Errand | `REC-117` | Clean Water Act Section 404 Wetland, Stream, and Drainage Alteration Permitting | `conditional` | `active_self` | `event_driven` | 0.1 | 120 | 0.20 | USACE Regulatory District / wetland delineator permitting coordination |
| T2A-Weekday Errand | `REC-038` | Advance Care Planning: Living Will and Durable Healthcare Proxy Designation | `universal` | `active_self` | `multi_year` | 0.25 | 120 | 0.50 | Notary public or estate attorney execution of advance directives |
| T2A-Weekday Errand | `REC-097` | Estate Planning: Will, Durable Financial POA, Transfer-on-Death Deed, and Beneficiary Audit | `universal` | `active_self` | `annual` | 1 | 60 | 1.00 | Estate planning attorney drafting/execution & custodian beneficiary updates |
| T2A-Weekday Errand | `REC-125` | Voter Registration Maintenance, Polling/Ballot Verification, and Federal Election Participation | `universal` | `active_self` | `annual` | 1 | 90 | 1.50 | Tuesday Election Day in-person polling (unless mail/weekend early voting) |
| T2A-Weekday Errand | `REC-130` | Home Improvement Contractor Vetting, Written Contracts, and Mechanic's Lien Protection | `universal` | `active_self` | `event_driven` | 1 | 120 | 2.00 | 3-bid home contractor walkthroughs & insurer COI verification calls |
| T2B-Drop-Off | `REC-030` | Biannual Household Medication Audit and DEA Take Back Disposal | `universal` | `active_self` | `biannual` | 2 | 45 | 1.50 | Pharmacy / municipal police DEA medication take-back kiosk drop-off |
| T2B-Drop-Off | `REC-048` | Household Hazardous Waste (HHW), E-Waste, CFL, and Lithium-Ion Battery Disposal | `universal` | `active_self` | `biannual` | 2 | 60 | 2.00 | County/municipal HHW & e-waste facility drop-off (limited municipal hours) |

---
## 5. Age-Bracket Load Profile (Ages 40–44, 45–49, 50–54, 55–59, 60–64)

Across the 25-year middle-aged cohort window (`40–64`), exactly **`5` records** carry `applicability == "age_subset"` (all `5` are HHS clinical preventive screenings or ACIP immunizations, totaling `1.54 hrs/yr` amortized and `$25/yr`). Every other universal directive remains active throughout `40–64` (including `REC-012` Adult Anxiety Screening, which runs strictly through age `64`).

### 5.1 Activation / Deactivation Matrix for All 5 `age_subset` Records

| REC-ID | Title | Binding Status | Exact Window in JSON `condition` | Amortized Hrs/Yr | Est. USD | 40–44 | 45–49 | 50–54 | 55–59 | 60–64 |
|---|---|---|---|---:|---:|:---:|:---:|:---:|:---:|:---:|
| `REC-020` | Universal Adult Hepatitis B Catch-Up Vaccination and Childhood Immunity Verification | `advisory_committee_standard` | Ages 40-59 lacking prior Hepatitis B series (plus MMR if born >=1957 and Varicella if born >=1980 without immunity) | 0.06 | $0 | **ON (new)** | ON | ON | ON | *OFF (exits)* |
| `REC-006` | Colorectal Cancer Screening | `uspstf_grade_A` | Ages 45-64 (Grade B for ages 45-49; Grade A for ages 50-64) | 1.20 | $0 | — | **ON (Gr B)** | **ON (Gr A)** | **ON (Gr A)** | **ON (Gr A)** |
| `REC-018` | Recombinant Zoster Vaccine (RZV / Shingrix) 2-Dose Series | `advisory_committee_standard` | Ages 50-64 (2-dose series initiated at age 50) | 0.07 | $0 | — | — | **ON (new)** | ON | ON |
| `REC-019` | Adult Pneumococcal Conjugate Vaccination (PCV20 / PCV21 / PCV15+PPSV23) | `advisory_committee_standard` | Ages 50-64 (universal age-based threshold lowered from 65 to 50) | 0.04 | $0 | — | — | **ON (new)** | ON | ON |
| `REC-014` | Prostate-Specific Antigen (PSA) Shared Clinical Decision-Making | `uspstf_grade_C_shared_decision` | Men aged 55-64 (full USPSTF Grade C window is 55-69) | 0.17 | $25 | — | — | — | **ON (new)** | ON |

### 5.2 Exact Quantitative Load by 5-Year Age Bracket

| Age Bracket | Active `age_subset` IDs | Age-Subset Hrs | Age-Subset USD | Baseline Recs (Univ+Age) | Baseline Waking Hrs | Baseline Waking Hrs/Wk | Baseline Total Hrs (incl. sleep) | Baseline USD | Full Recs (+23 Cond) | Full Waking Hrs | Full USD | Lifecycle Transitions |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **40-44** | `REC-020` (1/5) | 0.06 | $0 | **103** | **1,133.08** | 21.79 | 3,688.08 | **$13,426** | **126** | **1,166.06** | **$15,288** | REC-020 active from age 40 |
| **45-49** | `REC-006`, `REC-020` (2/5) | 1.26 | $0 | **104** | **1,134.28** | 21.81 | 3,689.28 | **$13,426** | **127** | **1,167.26** | **$15,288** | REC-006 activates (Grade B colorectal screening) |
| **50-54** | `REC-006`, `REC-018`, `REC-019`, `REC-020` (4/5) | 1.37 | $0 | **106** | **1,134.39** | 21.82 | 3,689.39 | **$13,426** | **129** | **1,167.37** | **$15,288** | REC-018 (Shingrix) & REC-019 (PCV) activate; REC-006 upgrades Grade B→A |
| **55-59** | `REC-006`, `REC-014`, `REC-018`, `REC-019`, `REC-020` (5/5) | 1.54 | $25 | **107** | **1,134.56** | 21.82 | 3,689.56 | **$13,451** | **130** | **1,167.54** | **$15,313** | REC-014 (PSA shared decision-making) activates — PEAK LOAD |
| **60-64** | `REC-006`, `REC-014`, `REC-018`, `REC-019` (4/5) | 1.48 | $25 | **106** | **1,134.50** | 21.82 | 3,689.50 | **$13,451** | **129** | **1,167.48** | **$15,313** | REC-020 deactivates after age 59 |

### 5.3 Amortized Steady-State vs. Real-World Milestone Spike Years

- **Peak Regulatory Density (`55–59`):** Ages **55–59** represent the exact peak of federal applicability within the `40–64` cohort—all **5 of 5** `age_subset` records overlap simultaneously, matching the JSON's full `107`-record baseline (`1,134.56` waking hrs/yr, `$13,451/yr`) and full `130`-record ceiling (`1,167.54` waking hrs/yr, `$15,313/yr`). At age **60**, universal Hepatitis B catch-up (`REC-020`, `0.06h`, `$0`) ages out.
- **Why Amortized Deltas (40–44 → 55–59: `+1.48h`, `+$25`; total `age_subset` = `1.54h`, `$25`) Understate Real Age Shocks:** Because one-time/decennial medical procedures are amortized over 10–25 years in the JSON, the true lived compliance burden concentrates into **three discrete milestone years** plus two within-universal intensifications:
  1. **Age 45 Spike:** `REC-006` Colorectal Cancer Screening activates—a baseline colonoscopy requires **`12.00` unamortized hours** (`720 min`: bowel prep + procedure + post-sedation recovery + recruiting an adult escort driver, vs. `1.20h/yr` amortized).
  2. **Age 50 Spike:** `REC-018` Shingrix 2-dose series (`1.00h` clinical time across 2 visits + 1–2 days potential reactogenicity) and `REC-019` PCV20/PCV21 (`0.50h` clinical visit) activate together (`1.50h` unamortized clinical visits vs. `0.11h/yr` amortized); simultaneously, `REC-006` upgrades from USPSTF Grade B to Grade A, and `REC-098` unlocks IRS age-50+ 401(k)/IRA catch-up contribution limits.
  3. **Age 55 Spike:** `REC-014` PSA shared decision-making activates (`+$25/yr`, `0.17h/yr`), second decennial colonoscopy (`REC-006`, `12.00h` unamortized) falls due for an average-risk age-45 initiator, and universal `REC-024` (Dilated Eye Exam) tightens its cadence inside the directive from every `2–4 years` (ages `40–54`) to every `1–3 years` (ages `55–64`).
  4. **Age 64→65 Cliff (Cohort Exit):** `REC-012` (Adult Anxiety Screening) terminates after age 64, while excluded age-65+ mandates (Medicare enrollment, geriatric fall prevention, etc.) begin outside this database.

---
## 6. Recordkeeping, Third-Party Relationships & Core Living vs. Incremental Compliance Costs

### 6.1 Recordkeeping Burden (Count, Share, & Retention Horizon)

- **Overall Prevalence:** **`102` of `130` records (`78.46%`)** explicitly require ongoing documentation, receipts, logs, certificates, or archival storage; only **`28` records (`21.54%`)** have `recordkeeping: null` (almost exclusively daily lifestyle behaviors like exercise, sleep, diet, toothbrushing, and recycling).
- **By Applicability:** `universal` = **75/102 (73.53%)**; `age_subset` = **5/5 (100.00%)**; **Baseline-107** = **80/107 (74.77%)**; `conditional` = **22/23 (95.65%)**.
- **By Binding Status:** `100.00%` of `statutory_mandatory` (`6/6`), `regulatory_conditional_mandatory` (`12/12`), `advisory_committee_standard` (`7/7`), `uspstf_grade_A` (`3/3`), and `uspstf_grade_C_shared_decision` (`1/1`) require recordkeeping; `66.67%` (`4/6`) of `uspstf_grade_B` (only depression/anxiety screenings `REC-011/012` are null); `75.82%` (`69/91`) of `agency_best_practice_guideline`; `0.00%` (`0/4`) of `surgeon_general_advisory`.

| Recordkeeping Retention Horizon (Classified Across 102 Non-Null Directives) | Recs | % of 102 RK Recs | % of All 130 Recs |
|---|---:|---:|---:|
| Annual / Ongoing Operational Logs & Confirmations | 58 | 56.86% | 44.62% |
| Multi-Year Longitudinal / Warranty / Statutory Retention (3–12+ yrs) | 24 | 23.53% | 18.46% |
| Permanent / Life-of-Ownership / Vault Archive | 20 | 19.61% | 15.38% |
| **Total Requiring Recordkeeping** | **102** | **100.00%** | **78.46%** |
| No Recordkeeping Required (`null`) | 28 | — | 21.54% |

### 6.2 Third-Party Relationship Ecosystem & Top Recurring Counterparties

- **Overall Dependency:** **`107` of `130` records (`82.31%`)** require coordination with at least one external third party (`84/107 = 78.50%` in Baseline-107; `23/23 = 100.00%` in Conditional). Only **`23` records (`17.69%`)** are fully self-contained.
- **Counterparty Volume & Multiplicity:** Across those `107` records, the database enumerates **`181` total third-party relationship slots** across **`157` unique exact counterparty strings** (mean **`1.69`** counterparties per dependent record; **`1.39`** across all 130 records). Distribution per record: `0` counterparties = `23` recs; `1` = `52` recs; `2` = `39` recs; `3` = `13` recs; `4` = `3` recs.

#### Table 6.2a — Exact Raw Counterparty Strings Appearing ≥ 2 Times

| Exact `third_parties` String | Records | REC-IDs |
|---|---:|---|
| `Primary care clinician` | 9 | `REC-005`, `REC-007`, `REC-008`, `REC-009`, `REC-011`, `REC-012`, `REC-013`, `REC-035`, `REC-038` |
| `Pharmacist or clinician` | 6 | `REC-015`, `REC-016`, `REC-017`, `REC-018`, `REC-019`, `REC-020` |
| `Clinical laboratory` | 5 | `REC-007`, `REC-008`, `REC-009`, `REC-014`, `REC-035` |
| `Homeowners insurer` | 3 | `REC-033`, `REC-071`, `REC-095` |
| `Equifax` | 2 | `REC-093`, `REC-094` |
| `Experian` | 2 | `REC-093`, `REC-094` |
| `IRS` | 2 | `REC-088`, `REC-090` |
| `Mortgage servicer` | 2 | `REC-078`, `REC-096` |
| `TransUnion` | 2 | `REC-093`, `REC-094` |

#### Table 6.2b — Top Recurring Counterparty Roles (Normalized Across Phrasing Variants)

| Rank | Normalized Counterparty Role | Distinct Recs | Total Mentions | % of 130 Recs |
|---:|---|---:|---:|---:|
| 1 | Licensed Home Contractors & Trades | **22** | 24 | 16.92% |
| 2 | Local / County Municipal Authorities & First Responders | **17** | 18 | 13.08% |
| 3 | State Agencies, Labs & Licensing Boards | **17** | 17 | 13.08% |
| 4 | Primary Care Clinician | **11** | 11 | 8.46% |
| 5 | Utilities, Telecom & 811 Locators | **10** | 12 | 7.69% |
| 6 | Employer (HR / Payroll / Benefits / EHS) | **10** | 10 | 7.69% |
| 7 | Banks, Credit Unions & Brokerage Custodians | **9** | 9 | 6.92% |
| 8 | Pharmacist / Retail Pharmacy | **8** | 8 | 6.15% |
| 9 | Clinical Laboratory | **6** | 6 | 4.62% |
| 10 | Homeowners Insurer / Broker | **5** | 5 | 3.85% |
| 11 | Designated Personal Emergency / Legal Proxy / Driver | **4** | 4 | 3.08% |
| 12 | Mortgage Servicer | **4** | 4 | 3.08% |
| 13 | Attorney / Notary Public | **3** | 3 | 2.31% |
| 14 | Internal Revenue Service (IRS) | **3** | 3 | 2.31% |
| 15 | Credit Bureaus (Equifax / Experian / TransUnion / ChexSystems) | **2** | 7 | 1.54% |

#### Table 6.2c — Complete Macro-Ecosystem Rollup (100% of All 181 Counterparty Mentions; Mutually Exclusive per Mention)

| Third-Party Ecosystem | Total Mentions | % of 181 Mentions | Distinct Recs Touched | % of 130 Recs |
|---|---:|---:|---:|---:|
| Federal, State & Local Government / Courts / Civic | 53 | 29.28% | 44 | 33.85% |
| Healthcare, Clinical Labs & Pharmacy | 33 | 18.23% | 26 | 20.00% |
| Insurers, Lenders, Financial Institutions & Credit Bureaus | 30 | 16.57% | 21 | 16.15% |
| Home Trades, Environmental Labs & Mitigation Contractors | 29 | 16.02% | 24 | 18.46% |
| Utilities, Telecom & 811 Locators | 12 | 6.63% | 10 | 7.69% |
| Employer (HR, Payroll, Benefits & EHS) | 10 | 5.52% | 10 | 7.69% |
| Auto Service, Retail, Tech Vendors & Data Brokers | 9 | 4.97% | 9 | 6.92% |
| Personal Support Network, Proxy/Executor & Legal Counsel | 5 | 2.76% | 5 | 3.85% |
| **Total Counterparty Mentions** | **181** | **100.00%** | **107 distinct recs** | **82.31%** |

### 6.3 Separation of Core Living Expenses vs. Incremental Compliance Costs

The top four cost records in the database—which correspond **1-to-1 with the entire `high` cost tier**—bundle fundamental baseline living/insurance expenditures (groceries, employer health/dental/vision/disability premiums, homeowners insurance, and flood insurance) directly into federal recommendation totals. Separating these core outlays from incremental compliance expenditures isolates the true marginal out-of-pocket federal compliance tax:

#### Table 6.3a — Core Living & Insurance Expense Line Items (All 4 `high`-Tier Records; 100% `universal`)

| REC-ID | Line Item | Est. Annual USD | Monthly USD | % of All-130 ($15,313) | % of Baseline-107 ($13,451) | Core Classification Note |
|---|---|---:|---:|---:|---:|---|
| `REC-004` | Nutrient-Dense Whole-Food Dietary Pattern and Macronutrient Compliance | $4,200 | $350 | 27.43% | 31.22% | Core sustenance (nutrient-dense whole-food grocery spend for 1 adult) |
| `REC-099` | Annual Employer Health, Dental, Vision, and Disability Open Enrollment & EOB Audit | $2,400 | $200 | 15.67% | 17.84% | Core employee share of employer health, dental, vision & disability premiums |
| `REC-096` | Annual Homeowners Insurance Replacement-Cost Review and Photographic Home Inventory | $2,100 | $175 | 13.71% | 15.61% | Core homeowners replacement-cost insurance (mortgage lender mandatory) |
| `REC-078` | FEMA Flood Risk Assessment, National Flood Insurance Program (NFIP), and SFHA Compliance | $900 | $75 | 5.88% | 6.69% | NFIP flood insurance (mandatory in SFHA Zones A/V; advisory outside SFHA) |
| **4-Item Core** | **All Core Living + Insurance (Food + Health + Home + Flood)** | **$9,600** | **$800** | **62.69%** | **71.37%** | **Exact `high` cost tier (`4` records)** |
| *3-Item Strict Core* | *Non-SFHA Core Only (Food + Health + Home; treats NFIP $900 as incremental)* | *$8,700* | *$725* | *56.81%* | *64.68%* | *Sensitivity for homes outside Special Flood Hazard Areas* |

#### Table 6.3b — Core vs. Incremental Compliance Spend Summary (All-130 vs. Baseline-107)

| Cost Decomposition | All-130 USD/Yr | All-130 USD/Mo | % of $15,313 | Baseline-107 USD/Yr | Baseline-107 USD/Mo | % of $13,451 | Conditional Add-On (23 recs) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Definition A: 4-Item Core (Food + Health + Home + Flood Ins.)** | **$9,600** | $800 | 62.69% | **$9,600** | $800 | 71.37% | $0 |
| **Definition A: Incremental Compliance Costs (126 / 103 remaining recs)** | **$5,713** | **$476.08** | **37.31%** | **$3,851** | **$320.92** | **28.63%** | **$1,862** |
| *Definition B: 3-Item Non-SFHA Core (Food + Health + Home Ins.)* | *$8,700* | *$725* | *56.81%* | *$8,700* | *$725* | *64.68%* | *$0* |
| *Definition B: Incremental incl. Optional NFIP Flood ($900)* | *$6,613* | *$551.08* | *43.19%* | *$4,751* | *$395.92* | *35.32%* | *$1,862* |
| **Grand Total Database Annual Spend** | **$15,313** | **$1,276.08** | **100.00%** | **$13,451** | **$1,120.92** | **100.00%** | **$1,862** |

#### Table 6.3c — Where the `$5,713` All-130 (`$3,851` Baseline-107) Incremental Compliance Dollars Go (By `rec_type`, Excl. 4 Core Items)

| `rec_type` (Incremental Spend Only) | Inc. All-130 Recs | Inc. All-130 USD | % of $5,713 Inc. | Inc. Baseline-107 USD | % of $3,851 Base Inc. | Conditional USD |
|---|---:|---:|---:|---:|---:|---:|
| `home_mechanical_maintenance` | 7 | $810 | 14.18% | $670 | 17.40% | $140 |
| `environmental_testing_and_stewardship` | 14 | $665 | 11.64% | $405 | 10.52% | $260 |
| `home_structural_maintenance` | 4 | $655 | 11.47% | $455 | 11.82% | $200 |
| `life_safety_and_fire_prevention` | 9 | $595 | 10.41% | $190 | 4.93% | $405 |
| `land_use_and_permitting` | 7 | $540 | 9.45% | $95 | 2.47% | $445 |
| `daily_health_behavior` | 9 | $480 | 8.40% | $480 | 12.46% | $0 |
| `transportation_and_utility_safety` | 8 | $447 | 7.82% | $35 | 0.91% | $412 |
| `cybersecurity_and_digital_hygiene` | 8 | $321 | 5.62% | $321 | 8.34% | $0 |
| `clinical_preventive_screening` | 13 | $260 | 4.55% | $260 | 6.75% | $0 |
| `statutory_compliance_and_recordkeeping` | 8 | $220 | 3.85% | $220 | 5.71% | $0 |
| `occupational_and_diy_safety` | 4 | $195 | 3.41% | $195 | 5.06% | $0 |
| `emergency_preparedness` | 6 | $190 | 3.33% | $190 | 4.93% | $0 |
| `personal_finance_and_insurance` | 13 | $160 | 2.80% | $160 | 4.15% | $0 |
| `social_and_civic_participation` | 5 | $150 | 2.63% | $150 | 3.90% | $0 |
| `nutrition_and_food_safety` | 2 | $25 | 0.44% | $25 | 0.65% | $0 |
| `immunization` | 6 | $0 | 0.00% | $0 | 0.00% | $0 |
| `media_and_information_consumption` | 3 | $0 | 0.00% | $0 | 0.00% | $0 |
| **Total Incremental Compliance Spend (126 / 103 recs)** | **126** | **$5,713** | **100.00%** | **$3,851** | **100.00%** | **$1,862** |

*Incremental Spend Takeaway:* Once food and insurance (`$9,600`) are stripped out, **home maintenance, environmental testing, life/fire safety, and land-use permitting** dominate incremental compliance cost: `home_mechanical_maintenance` (`$810`), `environmental_testing_and_stewardship` (`$665`), `home_structural_maintenance` (`$655`), `life_safety_and_fire_prevention` (`$595`), and `land_use_and_permitting` (`$540`) collectively total **`$3,265` (57.15% of all incremental spend)**—and `100%` of conditional costs (`$1,862`, or **32.59%** of all incremental spend) fall in the incremental bucket (led by vehicle maintenance `$350`, pool/spa safety `$250`, WUI yard clearing `$200`, private well `$150`, septic `$140`, renovation permits `$125`, lead RRP `$120`, asbestos `$100`, wetland 404 `$100`). Also note that `REC-023` dental (`$150`), `REC-024` eye exam (`$80`), and `REC-108` vehicle maintenance (`$350`) sit in the incremental bucket above (`$580` combined) even though many households treat them as baseline upkeep.

---
## 7. Full Mathematical Audit & Reconciliation to `aggregate_burden_summary`

| Audit Check / `aggregate_burden_summary` Block | Computed Recs | JSON Recs | Computed Hrs | JSON Hrs | Computed USD | JSON USD | Variance |
|---|---:|---:|---:|---:|---:|---:|---|
| `overall_all_records` | 130 | 130 | 3,722.54 | 3,722.54 | $15,313 | $15,313 | **0.00h / $0 (EXACT)** |
| `universal_plus_age_subset_baseline` | 107 | 107 | 3,689.56 | 3,689.56 | $13,451 | $13,451 | **0.00h / $0 (EXACT)** |
| `by_applicability.universal` | 102 | 102 | 3,688.02 | 3,688.02 | $13,426 | $13,426 | **0.00h / $0 (EXACT)** |
| `by_applicability.age_subset` | 5 | 5 | 1.54 | 1.54 | $25 | $25 | **0.00h / $0 (EXACT)** |
| `by_applicability.conditional` | 23 | 23 | 32.98 | 32.98 | $1,862 | $1,862 | **0.00h / $0 (EXACT)** |
| `by_execution_mode.active_self` | 84 | 84 | 924.14 | 924.14 | $13,832 | $13,832 | **0.00h / $0 (EXACT)** |
| `by_execution_mode.biological_sleep` | 1 | 1 | 2,555.00 | 2,555.00 | $0 | $0 | **0.00h / $0 (EXACT)** |
| `by_execution_mode.clinical_or_office_visit` | 22 | 22 | 11.76 | 11.76 | $280 | $280 | **0.00h / $0 (EXACT)** |
| `by_execution_mode.contractor_or_service_visit` | 5 | 5 | 6.90 | 6.90 | $795 | $795 | **0.00h / $0 (EXACT)** |
| `by_execution_mode.habitual_integrated` | 18 | 18 | 224.74 | 224.74 | $406 | $406 | **0.00h / $0 (EXACT)** |
| `by_binding_status` (all 8 statuses) | 130 | 130 | 3,722.54 | *(counts only)* | $15,313 | *(counts only)* | **0 recs (EXACT)** |
| `by_recommendation_type` (all 17 types) | 130 | 130 | 3,722.54 | 3,722.54 | $15,313 | $15,313 | **0.00h / $0 (EXACT)** |
| `by_body_type` (all 7 types) | 130 | 130 | 3,722.54 | *(counts only)* | $15,313 | *(counts only)* | **0 recs (EXACT)** |

**Formula & Rounding Precision Check:** Every single one of the `130` records satisfies `annual_hrs == round((occurrences_per_yr * min_per_occurrence) / 60, 2)` with `0` exceptions. The sum of exact unrounded floating-point hours is `3722.547500 hrs` (`1167.547500` waking hrs) versus the JSON sum of rounded record values `3722.54 hrs` (`1167.54` waking hrs), a negligible rounding residual of `-0.0075 hrs` (`-0.45 minutes/year`).

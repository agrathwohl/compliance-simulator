# Federal Compliance — First-Person Interactive Story

**Live Site:** [https://agrathwohl.github.io/compliance-simulator/](https://agrathwohl.github.io/compliance-simulator/)

An interactive Astro 5 + React 19 + Three.js + Tailwind CSS v4 visual journalism experience exploring all **130 U.S. federal citizen recommendations** targeting a single, full-time W-2 employed, middle-aged (`40–64`), normal-health male residential homeowner.

## Repository Structure

```text
federal-compliance/
├── data/
│   └── federal-recommendations-db.json       # Primary 130-record federal corpus (v2026.12.07)
├── docs/
│   ├── federal-recommendations-life-impact-analysis.md   # Master life-impact synthesis report
│   └── research/
│       ├── swarm_quant_report.md             # 8,760h decomposition, Pareto, PTO & age-bracket audit
│       ├── swarm_benchmarks_report.md        # BLS, Census, IRS, KFF, CDC, FEMA & Fed benchmarks
│       └── swarm_qualitative_report.md       # Solo Homeowner Penalty, 8 conflicts, 4-tier triage & calendar
├── public/
│   ├── data/federal-recommendations-db.json  # Public static copy for client inspection / downloads
│   ├── docs/                                 # Public static copies of synthesis & research reports
│   └── favicon.svg
├── src/
│   ├── types.ts                              # Full TypeScript contracts for DB, citations, HUD & state
│   ├── data/
│   │   ├── database.ts                       # Typed 130-REC lookups, Pareto lists, 4-tier triage & calendar
│   │   └── benchmarks.ts                     # Canonical external benchmark citations & comparative datasets
│   ├── lib/
│   │   ├── appStore.ts                       # SSR-safe React useSyncExternalStore state & HUD derivation
│   │   └── cn.ts                             # Tailwind class merging helper
│   ├── layouts/BaseLayout.astro              # Editorial + tactical fonts (Instrument Serif, Plus Jakarta Sans, JetBrains Mono)
│   ├── styles/global.css                     # Tailwind CSS v4 theme tokens & HUD styling
│   └── pages/index.astro                     # Main entry page
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

## Key Data & Research Findings Included

- **Primary Corpus (`data/federal-recommendations-db.json`):** 130 federal directives (`REC-001`–`REC-130`) across 29 federal parent entities totaling **3,722.54 hrs/yr** (**2,555.00h** sleep + **1,167.54** waking hrs/yr, or **22.45 hrs/wk**) and **$15,313/yr** (`1,134.56` waking hrs/yr and `$13,451/yr` on the 107 universal + age-subset baseline).
- **External Benchmarks (`docs/research/swarm_benchmarks_report.md` & `src/data/benchmarks.ts`):** Reconciled against BLS CPS/ATUS/CEX/NCS (`2023–2025`), Census P60-286 & ACS (`2024`), IRS TY2024 tax brackets, KFF EHBS (`2024–2025`), CDC NHIS/BRFSS/NHANES, FEMA/GAO, Pew Research, and Federal Reserve SHED (`2024`).
- **Triage & Master Calendar (`docs/research/swarm_qualitative_report.md` & `src/data/database.ts`):** Exact 130-REC zero-gap partitioning into 4 pragmatic triage tiers (showing 97/130 directives fit in **3.28 waking hrs/wk**) and 8 operational calendar anchors.

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start local Astro dev server (base: /)
npm run check      # Run Astro type checking + strict tsc --noEmit
npm run build      # Build production site to ./dist
npm run preview    # Preview production build locally
```

## Deployment (GitHub Pages)

Pushes to `master` (or manual runs via `workflow_dispatch`) trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the static Astro site with `ASTRO_BASE=/compliance-simulator` and publishes `./dist` to GitHub Pages at [https://agrathwohl.github.io/compliance-simulator/](https://agrathwohl.github.io/compliance-simulator/). Local development and preview continue serving cleanly from `/` unless `ASTRO_BASE` is set.

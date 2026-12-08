# Federal Compliance — Multi-Persona First-Person Interactive Story

**Live Site:** [https://agrathwohl.github.io/compliance-simulator/](https://agrathwohl.github.io/compliance-simulator/)

An interactive Astro 5 + React 19 + Three.js + Tailwind CSS v4 visual journalism experience exploring **190 U.S. federal citizen recommendations** (`REC-001`–`REC-190`) across a **2×2 playable role launch menu** comparing a married family of four (two school-aged children, ages ~7 & ~13) against single middle-aged (`40–64`) homeowners.

## Playable 2×2 Role Launch Menu

Launch into (or switch mid-story via `[M]`) any of four playable homeowner personas, with live HUD vitals, role-allocated citations, MFJ/single cash-flow modeling, and 3D household scene changes:

- **Married Father** (`FT W-2 Breadwinner`, `185` directives · `1,431.51` waking hrs/yr in SAHM mode / `1,524.51` hrs/yr with PT wife · `$37,006`–`$38,986/yr` household funded)
- **Married Mother [SAHM/Part-Time]** (toggleable Stay-at-Home `0h` paid vs. Part-Time `20h/wk` paid · `159` directives / `1,711.75` hrs/yr SAHM or `164` directives / `1,614.02` hrs/yr Part-Time)
- **Single Male** (`FT W-2 Baseline`, `130` directives · `1,167.54` waking hrs/yr · `$15,313/yr`)
- **Single Female** (`FT W-2`, `134` directives · `1,175.65` waking hrs/yr · `$14,763/yr`)

## Generative Aleatoric Web Audio Scoring Framework

An optional, pure-browser procedural soundtrack (`src/lib/audio/` & `src/components/audio/`) engineered for zero idle overhead and continuous live reactivity:

- **Muted by Default & Zero Computation Until Enabled:** No `AudioContext`, scheduler timer, or DSP chunk (`scoreEngine.*.js`) is loaded or executed until the user explicitly opts in via `[A]`, the top HUD toggle, or the Launch Menu audio toggle. Re-muting immediately halts the lookahead scheduler and suspends the `AudioContext`.
- **Pure Web Audio API UGens & AudioWorklet:** Zero audio samples or external audio libraries—all sound is synthesized in real time via procedural oscillators, FM/Karplus-Strong voices, Parseval L2-normalized algorithmic `ConvolverNode` room acoustics across 7 architectural spaces, and a Blob-URL `AudioWorkletProcessor` harmonic bed.
- **Non-Linear Aleatoric Composition:** Combines Markov-chain voice leading across Just Intonation / tension-indexed modes, Xenakis Poisson stochastic arrival clouds, Brian Eno coprime tape loops, and Euclidean polyrhythms across three aesthetic modes (`Bureaucratic Ambient`, `Deep Drone`, `Stochastic Experimental`).
- **Live Reactivity & Score Console:** Reacts dynamically to persona root shifts, scroll/act narrative tension, MFJ cash-flow insolvency shocks, Act VII Escape Hatch triage relief, first-person camera movement, citations, and every interactive control, paired with a live Score Console Drawer featuring an oscilloscope/FFT display and coprime loop phase monitors.

## Repository Structure

```text
federal-compliance/
├── data/
│   ├── federal-recommendations-family-db.json            # Multi-persona 190-record federal corpus (v2026.12.08)
│   └── federal-recommendations-db.json                   # Original 130-record solo-male baseline (v2026.12.07)
├── docs/
│   ├── federal-recommendations-family-impact-analysis.md # Comparative 4-persona & married family synthesis report
│   ├── federal-recommendations-life-impact-analysis.md   # Single-male baseline life-impact synthesis report
│   └── research/
│       ├── swarm_family_benchmarks_report.md             # Family MFJ tax, USDA, KFF, ATUS & CEX benchmarks
│       ├── swarm_quant_report.md                         # 8,760h decomposition, Pareto, PTO & age-bracket audit
│       ├── swarm_benchmarks_report.md                    # Solo BLS, Census, IRS, KFF, CDC, FEMA & Fed benchmarks
│       └── swarm_qualitative_report.md                   # Solo Homeowner Penalty, 8 conflicts, 4-tier triage & calendar
├── public/
│   ├── data/                                             # Public static JSON corpora (190-rec family + 130-rec solo)
│   ├── docs/                                             # Public static copies of synthesis & research reports
│   └── favicon.svg
├── src/
│   ├── types.ts                                          # Full TypeScript contracts for multi-persona DB, HUD & state
│   ├── components/
│   │   ├── audio/                                        # HUD audio toggle & ScoreConsoleDrawer (FFT/waveform, mode, loop telemetry)
│   │   ├── menu/SimulationMenuModal.tsx                  # 2×2 playable role launch menu, SAHM/Part-Time & audio opt-in
│   │   ├── fps/                                          # Three.js first-person house, family/solo props & tactical HUD
│   │   ├── chapters/                                     # Acts I–VI interactive visual journalism & calculators
│   │   ├── citations/                                    # Role-allocated Source Viewer drawer & direct citation links
│   │   └── explorer/                                     # Act VII 4-persona triage console, calendar & 190-REC explorer
│   ├── data/
│   │   ├── database.ts                                   # Typed 190-REC role lookups, Pareto lists, triage & calendar
│   │   └── benchmarks.ts                                 # Canonical solo & family benchmark citations & datasets
│   ├── lib/
│   │   ├── appStore.ts                                   # SSR-safe React useSyncExternalStore persona & HUD state
│   │   ├── audio/                                        # Lazy-loaded Web Audio scoreEngine, AudioWorklet, UGens, Markov/Poisson/Eno/Euclidean composer & audioStore
│   │   └── cn.ts                                         # Tailwind class merging helper
│   ├── layouts/BaseLayout.astro                          # Editorial + tactical fonts (Instrument Serif, Plus Jakarta Sans, JetBrains Mono)
│   ├── styles/global.css                                 # Tailwind CSS v4 theme tokens & HUD styling
│   └── pages/index.astro                                 # Main entry page
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

## Key Data & Research Findings Included

- **Multi-Persona Family Corpus (`data/federal-recommendations-family-db.json`):** 190 federal directives (`REC-001`–`REC-190`: original 130 solo directives preserved bit-for-bit plus 60 family & women's directives across 29 federal parent entities and 22 domains). Full family-of-4 compliance totals **3,143.26 combined waking hrs/yr (`60.45 hrs/wk`)** and **$37,006/yr** de-duplicated direct spend in SAHM mode (**3,138.53 hrs/yr** and **$38,986/yr** in Part-Time mode).
- **Comparative Family Synthesis (`docs/federal-recommendations-family-impact-analysis.md`):** Analyzes the **Marriage Shield vs. Family Multiplier**, same-salary MFJ insolvency vs. the 1.5-earner part-time tax sweet spot, the Single Female double penalty, and 4-tier family triage (**144/190** directives in **8.08 combined waking hrs/wk**).
- **Solo Baseline & External Benchmarks (`data/federal-recommendations-db.json`, `docs/research/swarm_family_benchmarks_report.md`, `docs/research/swarm_benchmarks_report.md`):** Reconciled against BLS CPS/ATUS/CEX/NCS (`2023–2025`), Census P60-286 & ACS (`2024`), IRS TY2024 & TY2025 OBBBA (`P.L. 119-21`), USDA CNPP (`2025`), KFF EHBS (`2024–2025`), CDC NHIS/BRFSS/NIS-Teen, FEMA/GAO, Pew Research, and Federal Reserve SHED/SCF.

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

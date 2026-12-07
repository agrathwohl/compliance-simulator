import { useState } from 'react';
import { Building2, ChevronDown, ChevronUp, FileSpreadsheet, KeyRound, Users } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { ChapterShell, NarrativeCallout } from './ChapterShell';
import { CashFlowWaterfall } from './CashFlowWaterfall';

const PORTAL_GROUPS = [
  {
    label: 'Identity & Cryptographic Core',
    items: 'Login.gov, ID.me, Zero-Knowledge Password Vault, Primary + Safe FIDO2 Hardware Keys, Carrier SIM-Lock PIN, Air-Gapped 3-2-1 SSD',
    recIds: ['REC-079', 'REC-080', 'REC-083'],
  },
  {
    label: 'Tax, Treasury & Retirement Portals',
    items: 'IRS Online Account (Jan CP01A IP PIN), FinCEN BSA E-Filing, my Social Security, StudentAid.gov, DOL Lost & Found / Treasury Hunt, Investor.gov / BrokerCheck, FDIC EDIE',
    recIds: ['REC-088', 'REC-090', 'REC-091', 'REC-101', 'REC-102', 'REC-127'],
  },
  {
    label: 'Credit, Housing & Safety Apps',
    items: 'AnnualCreditReport.com + 4 Freeze Portals (Equifax, Experian, TransUnion, ChexSystems), OptOutPrescreen, USPS Informed Delivery, FEMA MSC, Recalls.gov, AirNow, State 811, NHTSA SaferCar',
    recIds: ['REC-093', 'REC-094', 'REC-078', 'REC-072', 'REC-111', 'REC-123'],
  },
];

export function Act4Office() {
  const [showShadowDetail, setShowShadowDetail] = useState(false);

  return (
    <ChapterShell
      chapterId="act-4-office"
      eyebrow="03:45 PM · THE HOME OFFICE & THE FINANCIAL SQUEEZE"
      headline={
        <>
          Two monitors, 25 portals, and{' '}
          <span className="italic text-sky-300/95">one paycheck stretched across 29 agencies.</span>
        </>
      }
      lead="At your home-office desk you become your own unpaid CFO, CISO, and Archivist—paying $13,451–$15,313/yr before a mortgage or a single dollar of retirement savings."
      accent="cyan"
      toolSlot={4}
    >
      <p>
        By mid-afternoon you sit down at your desk and tap a physical FIDO2 hardware key into the
        USB port (<CitationLink id="REC-080">REC-080</CitationLink>; only ~55% of Americans use
        basic MFA and just 28% correctly identify a prompt per{' '}
        <CitationLink id="bench-cisa-mfa">CISA / Pew</CitationLink>). You open your zero-knowledge
        password vault (<CitationLink id="REC-079">REC-079</CitationLink>, used by only{' '}
        <span className="font-hud text-slate-100">32%</span> of Americans per{' '}
        <CitationLink id="bench-pew-passwords">Pew Research</CitationLink>), plug in your encrypted
        air-gapped 3-2-1 backup SSD (<CitationLink id="REC-083">REC-083</CitationLink>), retrieve
        your annual January 6-digit IRS Identity Protection PIN (
        <CitationLink id="REC-090">REC-090</CitationLink>), and confirm that your credit files stay
        frozen across Equifax, Experian, TransUnion, and ChexSystems (
        <CitationLink id="REC-094">REC-094</CitationLink>—only{' '}
        <span className="font-hud text-amber-300">17%</span> of consumers keep active freezes per{' '}
        <CitationLink id="bench-credit-freeze">FTC / LendingTree</CitationLink>).
      </p>

      <p>
        Next comes the paperwork that costs single homeowners tens of thousands if neglected. Beyond
        filing Form 1040 (<CitationLink id="REC-088">REC-088</CitationLink>:{' '}
        <span className="font-hud">8.00h</span>, <span className="font-hud">$200</span>), single
        filers receive <strong className="text-amber-300">half</strong> the IRC Section 121
        home-sale capital-gains exclusion (<span className="font-hud text-rose-300">$250,000</span>{' '}
        vs. $500,000 married)—forcing you to maintain an IRS Publication 523 cost-basis folder of
        every roof, HVAC, and permit receipt for the entire life of homeownership plus 3 years
        post-sale (<CitationLink id="REC-089">REC-089</CitationLink>). You also audit RESPA
        mortgage escrow and HPA 80%/78% PMI cancellation (
        <CitationLink id="REC-095">REC-095</CitationLink>), homeowners replacement-cost coverage
        with offsite cloud room-by-room video (<CitationLink id="REC-096">REC-096</CitationLink>:{' '}
        <span className="font-hud">$2,100</span>), FEMA NFIP flood risk (
        <CitationLink id="REC-078">REC-078</CitationLink>: <span className="font-hud">$900</span>
        ), employer open enrollment including standalone Long-Term Disability (
        <CitationLink id="REC-099">REC-099</CitationLink>: <span className="font-hud">$2,400</span>
        , aligned with <CitationLink id="bench-kff-ehbs-2024">KFF EHBS</CitationLink>), and 401(k)
        §404(a)(5) fee disclosures (<CitationLink id="REC-098">REC-098</CitationLink>).
      </p>

      <CashFlowWaterfall />

      {/* Shadow Executive Telemetry Card */}
      <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-hud text-[11px] font-semibold tracking-[0.16em] text-sky-400 uppercase">
            Shadow Executive Telemetry · Zero Unified “Single Pane of Glass”
          </div>
          <CitationLink id="report-qualitative" variant="badge">
            Shadow Executive §8
          </CitationLink>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <FileSpreadsheet className="h-4 w-4 text-amber-400" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">102 / 130</div>
            <div className="font-hud text-[10px] text-amber-300">78.46% Recordkeeping</div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">20 perm · 24 multi-yr · 58 ops</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <Users className="h-4 w-4 text-emerald-400" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">107 / 130</div>
            <div className="font-hud text-[10px] text-emerald-300">82.31% Third Parties</div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">157 unique roles · 181 slots</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <KeyRound className="h-4 w-4 text-sky-400" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">25+</div>
            <div className="font-hud text-[10px] text-sky-300">Portals &amp; MFA Stacks</div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">Dual Login.gov + ID.me</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <Building2 className="h-4 w-4 text-violet-300" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">29</div>
            <div className="font-hud text-[10px] text-violet-300">Federal Entities</div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">98 configs · 45 joint rules</div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-300">
          Only <span className="font-hud text-slate-100">23 of 130 directives (17.69%)</span> can be
          completed solo without an outside entity—and the{' '}
          <CitationLink id="bench-bls-cex-2024">BLS Consumer Expenditure Survey</CitationLink> shows
          1-person households already pay a structural <em>Solo Fixed-Cost Penalty</em>, with
          housing eating <span className="font-hud text-amber-200">~39%–40%</span> of total spend
          vs. 30%–33% for families.
        </p>

        <button
          type="button"
          onClick={() => setShowShadowDetail((v) => !v)}
          className="font-hud inline-flex items-center gap-1.5 text-[11px] font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
        >
          {showShadowDetail ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Hide 25+ Portal &amp; Credential Stack</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Inspect the 25+ Federal &amp; Private Portal Stack</span>
            </>
          )}
        </button>

        {showShadowDetail && (
          <div className="space-y-2 border-t border-slate-800 pt-3">
            {PORTAL_GROUPS.map((g) => (
              <div key={g.label} className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5 text-xs">
                <div className="font-hud text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                  {g.label}
                </div>
                <p className="mt-1 text-slate-300">{g.items}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {g.recIds.map((rid) => (
                    <CitationLink key={rid} id={rid} variant="badge" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <NarrativeCallout title="Core Living vs. Pure Incremental Spend" tone="cyan">
        Four <code>high</code>-tier directives—groceries (
        <CitationLink id="REC-004" variant="badge" /> $4,200), health/LTD (
        <CitationLink id="REC-099" variant="badge" /> $2,400), homeowners insurance (
        <CitationLink id="REC-096" variant="badge" /> $2,100), and NFIP flood (
        <CitationLink id="REC-078" variant="badge" /> $900)—account for{' '}
        <span className="font-hud text-slate-100">$9,600 (62.69%)</span> of the All-130 spend. Even
        after stripping out those four necessities, <strong className="text-amber-300">$5,713/yr</strong>{' '}
        (<span className="font-hud">$3,851/yr</span> baseline) is pure incremental compliance spend—
        <span className="font-hud">57.15%</span> of it absorbed by home mechanical, structural,
        environmental, safety, and permitting rules.
      </NarrativeCallout>
    </ChapterShell>
  );
}

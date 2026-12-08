import { useState } from 'react';
import { Building2, ChevronDown, ChevronUp, FileSpreadsheet, KeyRound, Users } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  PERSONA_META_MAP,
  getCombinedHouseholdSummary,
  getPersonaSummary,
} from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { ChapterShell, NarrativeCallout } from './ChapterShell';
import { CashFlowWaterfall } from './CashFlowWaterfall';

const SOLO_PORTAL_GROUPS = [
  {
    label: 'Identity & Cryptographic Core',
    items:
      'Login.gov, ID.me, Zero-Knowledge Password Vault, Primary + Safe FIDO2 Hardware Keys, Carrier SIM-Lock PIN, Air-Gapped 3-2-1 SSD',
    recIds: ['REC-079', 'REC-080', 'REC-083'],
  },
  {
    label: 'Tax, Treasury & Retirement Portals',
    items:
      'IRS Online Account (Jan CP01A IP PIN), FinCEN BSA E-Filing, my Social Security, StudentAid.gov, DOL Lost & Found / Treasury Hunt, Investor.gov / BrokerCheck, FDIC EDIE',
    recIds: ['REC-088', 'REC-090', 'REC-091', 'REC-101', 'REC-102', 'REC-127'],
  },
  {
    label: 'Credit, Housing & Safety Apps',
    items:
      'AnnualCreditReport.com + 4 Freeze Portals (Equifax, Experian, TransUnion, ChexSystems), OptOutPrescreen, USPS Informed Delivery, FEMA MSC, Recalls.gov, AirNow, State 811, NHTSA SaferCar',
    recIds: ['REC-093', 'REC-094', 'REC-078', 'REC-072', 'REC-111', 'REC-123'],
  },
];

const FAMILY_PORTAL_ADDON = {
  label: 'Family, K-12, Pediatric & 529 Portals (+10 Extra Logins)',
  items:
    '2× School District LMS / Gradebooks, NSLP Cafeteria Billing, 2× Pediatrician EHR & Vaccine Registries, State 529 Portals, Family HSA Receipt Vault, ChildCare.gov Licensing, Router COPPA/DNS Controls, 3-Bureau Minor Credit Freezes (<16) & Shared Family Continuity Vault',
  recIds: ['REC-151', 'REC-153', 'REC-172', 'REC-174', 'REC-180', 'REC-187', 'REC-190'],
};

export function Act4Office() {
  const { persona, motherWorkMode } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';
  const isPt = isMarried && motherWorkMode === 'part-time';
  const [showShadowDetail, setShowShadowDetail] = useState(false);

  const meta = PERSONA_META_MAP[persona];
  const summary = getPersonaSummary(persona, motherWorkMode);
  const combined = getCombinedHouseholdSummary(motherWorkMode);

  const totalRecs = summary.overall_all_records.record_count;
  const rk = summary.recordkeeping_summary;
  const tp = summary.third_party_summary;
  const selfContainedPct = ((tp.all_self_contained_count / totalRecs) * 100).toFixed(2);
  const portalGroups = isMarried
    ? [...SOLO_PORTAL_GROUPS, FAMILY_PORTAL_ADDON]
    : SOLO_PORTAL_GROUPS;

  const hhSpendAll = combined.overall_all_records.deduplicated_household_usd;
  const hhSpendBase = combined.universal_plus_age_subset_baseline.deduplicated_household_usd;

  return (
    <ChapterShell
      chapterId="act-4-office"
      eyebrow={
        persona === 'married-father'
          ? '08:15 PM · THE HOME OFFICE · FAMILY CFO & CISO'
          : persona === 'married-mother'
            ? '01:15 PM · THE HOME DESK · CONTINUITY, EOBs & CASH FLOW'
            : persona === 'single-female'
              ? '07:30 PM · THE HOME OFFICE · 49.3% CASH-FLOW SQUEEZE'
              : '03:45 PM · THE HOME OFFICE & THE FINANCIAL SQUEEZE'
      }
      headline={
        persona === 'married-father' ? (
          <>
            A -$7,437 MFJ tax shield{' '}
            <span className="italic text-sky-300/95">
              colliding head-on with ${hhSpendAll.toLocaleString()}/yr in family compliance.
            </span>
          </>
        ) : persona === 'married-mother' ? (
          <>
            Spousal IRAs, 4-person EOBs, and{' '}
            <span className="italic text-emerald-300/95">
              {isPt
                ? 'how a $22,984 part-time paycheck rescues family solvency.'
                : 'why unpaid SAHMs need ERISA consent and a shared Continuity Vault.'}
            </span>
          </>
        ) : persona === 'single-female' ? (
          <>
            Two monitors, 25 portals, and{' '}
            <span className="italic text-violet-300/95">
              100% of solo housing on 79.5% median wages.
            </span>
          </>
        ) : (
          <>
            Two monitors, 25 portals, and{' '}
            <span className="italic text-sky-300/95">
              one paycheck stretched across 29 agencies.
            </span>
          </>
        )
      }
      lead={
        persona === 'married-father'
          ? 'Marriage hands you an 86.2% federal tax cut, doubled $500k Section 121 & FDIC shields—and immediately drops a +$16k–$26.6k 4-person living-cost shock onto one paycheck.'
          : persona === 'married-mother'
            ? isPt
              ? 'Working 20 hrs/wk keeps 100% of your $22,984 earnings inside the 12% MFJ bracket—netting +$17,548/yr and unlocking IRS Form 2441 while you manage 125 recordkeeping mandates.'
              : 'Even at $0 W-2 income, you manage 121 recordkeeping chains—from monthly 4-person EOB appeals to Spousal IRA, 529s, and shared emergency continuity.'
            : persona === 'single-female'
              ? 'Paying $24,420/yr in solo mortgaged housing on $60,632 median pay cuts your discretionary cushion -34.7% below male peers—making de-duplicated compliance eat 41.5%–49.3% of post-mortgage cash.'
              : 'At your home-office desk you become your own unpaid CFO, CISO, and Archivist—paying $13,451–$15,313/yr before a mortgage or a single dollar of retirement savings.'
      }
      accent={persona === 'married-mother' ? 'emerald' : persona === 'single-female' ? 'violet' : 'cyan'}
      toolSlot={persona === 'married-father' || persona === 'married-mother' ? 5 : 4}
    >
      {isMarried ? (
        <>
          <p>
            Open the home-office ledger, and the central paradox of American family finance jumps
            off the screen. Marriage delivers genuine{' '}
            <strong className="text-emerald-300">Federal Financial Tailwinds</strong>: filing Married
            Filing Jointly with two children (<CitationLink id="REC-177">REC-177</CitationLink>:
            Form 1040 + Schedule 8812 <span className="font-hud">$4,000</span> CTC, rising to{' '}
            <span className="font-hud">$4,400</span> under TY2025 OBBBA) slashes federal income tax{' '}
            <strong className="font-hud text-emerald-300">-86.2% (-$7,437/yr TY24)</strong> at the
            exact same $76,284 salary (
            <CitationLink id="bench-family-irs-mfj-obbba">IRS MFJ / OBBBA</CitationLink>). Marriage
            also doubles your IRC Section 121 home-sale exclusion to{' '}
            <span className="font-hud text-emerald-300">$500,000</span> (
            <CitationLink id="REC-189">REC-189</CitationLink>), doubles Joint/POD FDIC protection to{' '}
            <span className="font-hud text-emerald-300">$500,000+</span> (
            <CitationLink id="REC-186">REC-186</CitationLink>), unlocks Kay Bailey Hutchison{' '}
            <CitationLink id="REC-179">Spousal IRA (REC-179)</CitationLink> funding, and activates
            SSA spousal/survivor protection (<CitationLink id="REC-185" variant="badge" />).
          </p>

          <p>
            Yet 4-person federal compliance bills overwhelm that tax cut{' '}
            <span className="font-hud text-rose-300">2.2×–3.6×</span> over. Employer family health
            coverage surges 4.6×–4.8× (<CitationLink id="REC-099">REC-099</CitationLink>:{' '}
            <span className="font-hud">$7,400/yr</span> DB /{' '}
            <CitationLink id="bench-family-kff-ehbs-2025">$6,296–$6,850 KFF worker share</CitationLink>
            , plus monthly 4-person EOB &amp; No Surprises audits under{' '}
            <CitationLink id="REC-187">REC-187</CitationLink>). Protecting two kids demands 10–12×
            Term Life + Umbrella (<CitationLink id="REC-182">REC-182</CitationLink>:{' '}
            <span className="font-hud">$1,400</span> DB /{' '}
            <CitationLink id="bench-family-limra-term-life">$2,076 Policygenius couple</CitationLink>
            ), minor-child guardianship wills &amp; ERISA spousal-consent alignment (
            <CitationLink id="REC-183">REC-183</CitationLink>{' '}
            <CitationLink id="REC-184" variant="badge" />), 529 college plans (
            <CitationLink id="REC-180">REC-180</CitationLink>—owned by just{' '}
            <span className="font-hud text-amber-200">13%–14%</span> of families per{' '}
            <CitationLink id="bench-family-college-529">Fed SCF</CitationLink>), a Family HSA (
            <CitationLink id="REC-181" variant="badge" />), a synced{' '}
            <CitationLink id="REC-190">Family Continuity Vault (REC-190)</CitationLink>, and 3-bureau{' '}
            <CitationLink id="REC-153">Minor Credit Freezes (REC-153)</CitationLink>—adopted by{' '}
            <strong className="font-hud text-rose-300">≤3%</strong> of parents despite 1-in-4 minor
            SSN fraud (<CitationLink id="bench-family-ftc-minor-freeze">FTC / ITRC</CitationLink>).
            {persona === 'married-mother' && (
              <>
                {' '}
                And notice the <CitationLink id="REC-178">IRS Form 2441</CitationLink> trap: as a
                SAHM, the tax code locks you out of Dependent Care Credits; toggling to 20h/wk
                part-time unlocks Form 2441 AND keeps 100% of your{' '}
                <span className="font-hud text-emerald-300">$22,984</span> wage in the 12% MFJ
                bracket, netting <strong className="font-hud text-emerald-300">+$17,548/yr</strong>!
              </>
            )}
          </p>
        </>
      ) : (
        <>
          <p>
            By evening you sit at your desk and tap a physical FIDO2 hardware key into the USB port
            (<CitationLink id="REC-080">REC-080</CitationLink>; only ~55% of Americans use basic MFA
            and just 28% correctly identify a prompt per{' '}
            <CitationLink id="bench-cisa-mfa">CISA / Pew</CitationLink>). You open your
            zero-knowledge password vault (<CitationLink id="REC-079">REC-079</CitationLink>, used
            by only <span className="font-hud text-slate-100">32%</span> of Americans per{' '}
            <CitationLink id="bench-pew-passwords">Pew Research</CitationLink>), plug in your
            encrypted air-gapped 3-2-1 backup SSD (<CitationLink id="REC-083">REC-083</CitationLink>
            ), retrieve your annual January 6-digit IRS Identity Protection PIN (
            <CitationLink id="REC-090">REC-090</CitationLink>), and confirm that your credit files
            stay frozen across Equifax, Experian, TransUnion, and ChexSystems (
            <CitationLink id="REC-094">REC-094</CitationLink>—only{' '}
            <span className="font-hud text-amber-300">17%</span> of consumers keep active freezes
            per <CitationLink id="bench-credit-freeze">FTC / LendingTree</CitationLink>).
          </p>

          <p>
            Next comes the paperwork that costs single homeowners tens of thousands if neglected.
            Beyond filing Form 1040 (<CitationLink id="REC-088">REC-088</CitationLink>:{' '}
            <span className="font-hud">8.00h</span>, <span className="font-hud">$200</span>), single
            filers receive <strong className="text-amber-300">half</strong> the IRC Section 121
            home-sale capital-gains exclusion (
            <span className="font-hud text-rose-300">$250,000</span> vs. $500,000 married)—forcing
            you to maintain an IRS Publication 523 cost-basis folder of every roof, HVAC, and permit
            receipt for the entire life of homeownership plus 3 years post-sale (
            <CitationLink id="REC-089">REC-089</CitationLink>). You also audit RESPA mortgage escrow
            (<CitationLink id="REC-095">REC-095</CitationLink>), homeowners replacement-cost
            coverage (<CitationLink id="REC-096">REC-096</CitationLink>:{' '}
            <span className="font-hud">$2,100</span>), FEMA NFIP flood risk (
            <CitationLink id="REC-078">REC-078</CitationLink>:{' '}
            <span className="font-hud">$900</span>), employer open enrollment including standalone
            Long-Term Disability (<CitationLink id="REC-099">REC-099</CitationLink>:{' '}
            <span className="font-hud">$2,400</span>, aligned with{' '}
            <CitationLink id="bench-kff-ehbs-2024">KFF EHBS</CitationLink>), and 401(k) §404(a)(5)
            disclosures (<CitationLink id="REC-098">REC-098</CitationLink>).
            {persona === 'single-female' && (
              <>
                {' '}
                For a <strong className="text-violet-300">Single Female Homeowner</strong> earning{' '}
                <CitationLink id="bench-family-bls-earnings-cex">$60,632 median</CitationLink>{' '}
                (79.5% of male peers) while paying 100% of a $24,420 solo mortgage, discretionary
                margin shrinks <strong className="font-hud text-rose-300">-34.7%</strong>—making
                de-duplicated compliance eat{' '}
                <span className="font-hud text-rose-300">41.5%–49.3%</span> of post-mortgage cash!
              </>
            )}
          </p>
        </>
      )}

      <CashFlowWaterfall />

      {/* Persona-Reactive Shadow Executive Telemetry Card */}
      <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-hud text-[11px] font-semibold tracking-[0.16em] text-sky-400 uppercase">
            Shadow Executive Telemetry · {meta.name} Administrative Load
          </div>
          <CitationLink
            id={isMarried ? 'report-family-synthesis' : 'report-qualitative'}
            variant="badge"
          >
            {isMarried ? 'Family Synthesis §4.2' : 'Shadow Executive §8'}
          </CitationLink>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <FileSpreadsheet className="h-4 w-4 text-amber-400" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">
              {rk.all_requiring_recordkeeping_count} / {totalRecs}
            </div>
            <div className="font-hud text-[10px] text-amber-300">
              {rk.all_requiring_recordkeeping_pct.toFixed(1)}% Recordkeeping
            </div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">
              {rk.baseline_requiring_recordkeeping_count} baseline · {rk.all_null_recordkeeping_count}{' '}
              no-log
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <Users className="h-4 w-4 text-emerald-400" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">
              {tp.all_requiring_third_parties_count} / {totalRecs}
            </div>
            <div className="font-hud text-[10px] text-emerald-300">
              {tp.all_requiring_third_parties_pct.toFixed(1)}% Third Parties
            </div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">
              {tp.unique_counterparty_strings} roles · {tp.total_counterparty_slots} slots
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <KeyRound className="h-4 w-4 text-sky-400" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">
              {isMarried ? '35+' : '25+'}
            </div>
            <div className="font-hud text-[10px] text-sky-300">Portals &amp; MFA Stacks</div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">
              {isMarried ? 'Login.gov + K-12 + 529 + EHR' : 'Dual Login.gov + ID.me'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <Building2 className="h-4 w-4 text-violet-300" />
            <div className="font-hud mt-1.5 text-xl font-bold text-[#f4f1ea]">29</div>
            <div className="font-hud text-[10px] text-violet-300">Federal Entities</div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">
              {isMarried ? '134 body configs (+37%)' : '98 configs · 45 joint rules'}
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-300">
          Only{' '}
          <span className="font-hud text-slate-100">
            {tp.all_self_contained_count} of {totalRecs} directives ({selfContainedPct}%)
          </span>{' '}
          can be executed without an outside entity.{' '}
          {isMarried ? (
            <>
              Across the full 190-record family corpus,{' '}
              <span className="font-hud text-amber-200">149 directives (78.4%)</span> require
              retained records and{' '}
              <span className="font-hud text-emerald-300">163 (85.8%)</span> require external
              counterparties—spanning schools, pediatricians, 529 custodians, insurers, and IRS
              portals.
            </>
          ) : (
            <>
              And the{' '}
              <CitationLink id="bench-bls-cex-2024">BLS Consumer Expenditure Survey</CitationLink>{' '}
              shows 1-person households pay a structural <em>Solo Fixed-Cost Penalty</em>, with
              housing eating <span className="font-hud text-amber-200">~39%–40%</span> of total
              spend vs. 30%–33% for families.
            </>
          )}
        </p>

        <button
          type="button"
          onClick={() => setShowShadowDetail((v) => !v)}
          className="font-hud inline-flex items-center gap-1.5 text-[11px] font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
        >
          {showShadowDetail ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Hide {isMarried ? '35+' : '25+'} Portal &amp; Credential Stack</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Inspect the {isMarried ? '35+' : '25+'} Federal &amp; Private Portal Stack</span>
            </>
          )}
        </button>

        {showShadowDetail && (
          <div className="space-y-2 border-t border-slate-800 pt-3">
            {portalGroups.map((g) => (
              <div
                key={g.label}
                className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5 text-xs"
              >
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
        {isMarried ? (
          <>
            Five <code>high</code>-tier directives—4-person groceries (
            <CitationLink id="REC-004" variant="badge" /> $13,200), family health/LTD (
            <CitationLink id="REC-099" variant="badge" /> $7,400), homeowners insurance (
            <CitationLink id="REC-096" variant="badge" /> $2,650), term life &amp; umbrella (
            <CitationLink id="REC-182" variant="badge" /> $1,400), and NFIP flood (
            <CitationLink id="REC-078" variant="badge" /> $1,050)—account for{' '}
            <span className="font-hud text-slate-100">$25,700 (69.45% SAHM)</span> of the{' '}
            <span className="font-hud">${hhSpendAll.toLocaleString()}</span> total (
            <span className="font-hud">${hhSpendBase.toLocaleString()}</span> baseline). Stripping
            out those five pillars still leaves{' '}
            <strong className="text-amber-300">
              ${(hhSpendAll - 25700).toLocaleString()}/yr
            </strong>{' '}
            in pure incremental compliance outlays across 2-vehicle care, child safety, pediatric
            dental/vision, camps/after-school (<CitationLink id="REC-175" variant="badge" />), and
            home mechanical upkeep.
          </>
        ) : (
          <>
            Four <code>high</code>-tier directives—groceries (
            <CitationLink id="REC-004" variant="badge" />{' '}
            {persona === 'single-female' ? '$3,600' : '$4,200'}), health/LTD (
            <CitationLink id="REC-099" variant="badge" /> $2,400), homeowners insurance (
            <CitationLink id="REC-096" variant="badge" /> $2,100), and NFIP flood (
            <CitationLink id="REC-078" variant="badge" /> $900)—account for{' '}
            <span className="font-hud text-slate-100">
              {persona === 'single-female' ? '$9,000 (60.96%)' : '$9,600 (62.69%)'}
            </span>{' '}
            of total spend. Even after stripping out those four necessities,{' '}
            <strong className="text-amber-300">
              {persona === 'single-female' ? '$5,763/yr' : '$5,713/yr'}
            </strong>{' '}
            is pure incremental compliance spend dominated by home mechanical, structural, safety,
            and permitting rules.
          </>
        )}
      </NarrativeCallout>
    </ChapterShell>
  );
}

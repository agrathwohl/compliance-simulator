import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  BookOpen,
  Building2,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  Info,
  Link2,
  Maximize2,
  Minimize2,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  PERSONA_META_LIST,
  PERSONA_META_MAP,
  getCitationById,
  getRecById,
  getRecommendationsForPersona,
  getTriageTierForRec,
} from '@/data/database';
import {
  closeCitationDrawer,
  openCitation,
  useAppStore,
} from '@/lib/appStore';
import { cn } from '@/lib/cn';
import { withBase } from '@/lib/paths';
import type {
  BindingStatus,
  CitationSource,
  FamilyRecommendationRecord,
  HouseholdCostBearer,
  MotherWorkMode,
  PersonaId,
  ResolvedRecommendation,
  RoleFocus,
} from '@/types';

type DrawerTab = 'dossier' | 'frame' | 'archive';

const docFetchCache = new Map<string, string>();

function formatSnake(val: string): string {
  return val
    .replace(/_/g, ' ')
    .replace(/\buspstf\b/gi, 'USPSTF')
    .replace(/\baca\b/gi, 'ACA')
    .replace(/\bdiy\b/gi, 'DIY')
    .replace(/\bk12\b/gi, 'K-12')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatRoleFocus(focus: RoleFocus): string {
  switch (focus) {
    case 'father_primary':
      return 'Father Primary';
    case 'mother_primary':
      return 'Mother Primary';
    case 'shared_spousal':
      return 'Shared Spousal';
    case 'father_support_for_family':
      return 'Father Supporting Wife/Kids';
    case 'mother_support_for_family':
      return 'Mother Supporting Family';
    case 'individual':
    default:
      return 'Individual';
  }
}

function formatCostBearer(bearer: HouseholdCostBearer): string {
  return bearer === 'joint_household' ? 'Joint Household' : 'Self';
}

function getPersonaBadgeStyle(persona: PersonaId): string {
  switch (persona) {
    case 'married-father':
      return 'border-sky-400/50 bg-sky-950/75 text-sky-200';
    case 'married-mother':
      return 'border-emerald-400/50 bg-emerald-950/75 text-emerald-200';
    case 'single-female':
      return 'border-violet-400/50 bg-violet-950/75 text-violet-200';
    case 'single-male':
    default:
      return 'border-amber-400/50 bg-amber-950/75 text-amber-200';
  }
}

function getRoleFocusBadgeStyle(focus: RoleFocus): string {
  switch (focus) {
    case 'father_primary':
      return 'border-sky-500/45 bg-sky-950/65 text-sky-200';
    case 'mother_primary':
      return 'border-emerald-500/45 bg-emerald-950/65 text-emerald-200';
    case 'shared_spousal':
      return 'border-amber-500/45 bg-amber-950/65 text-amber-200';
    case 'father_support_for_family':
      return 'border-cyan-500/45 bg-cyan-950/65 text-cyan-200';
    case 'mother_support_for_family':
      return 'border-teal-500/45 bg-teal-950/65 text-teal-200';
    case 'individual':
    default:
      return 'border-slate-600/70 bg-slate-900/80 text-slate-300';
  }
}

function getBindingBadgeStyle(status: BindingStatus): string {
  switch (status) {
    case 'statutory_mandatory':
      return 'border-red-500/50 bg-red-950/70 text-red-200';
    case 'regulatory_conditional_mandatory':
      return 'border-orange-500/50 bg-orange-950/70 text-orange-200';
    case 'uspstf_grade_A':
    case 'uspstf_grade_B':
      return 'border-emerald-500/45 bg-emerald-950/65 text-emerald-200';
    case 'uspstf_grade_C_shared_decision':
      return 'border-sky-500/45 bg-sky-950/65 text-sky-200';
    case 'advisory_committee_standard':
    case 'surgeon_general_advisory':
      return 'border-amber-500/45 bg-amber-950/65 text-amber-200';
    case 'agency_best_practice_guideline':
    default:
      return 'border-slate-600/70 bg-slate-900/80 text-slate-300';
  }
}

function getActiveRoleLabel(persona: PersonaId, motherWorkMode: MotherWorkMode): string {
  const meta = PERSONA_META_MAP[persona];
  if (persona === 'married-mother') {
    return `${meta.name} · ${motherWorkMode === 'part-time' ? 'Part-Time 20h' : 'Stay-at-Home'}`;
  }
  if (persona === 'married-father') {
    return `${meta.name} · ${motherWorkMode === 'part-time' ? 'PT Wife Mode' : 'SAHM Mode'}`;
  }
  return meta.name;
}

function getActivePersonasForRec(rec: FamilyRecommendationRecord): string[] {
  const labels: string[] = [];
  for (const meta of PERSONA_META_LIST) {
    if (rec.persona_profiles[meta.id] !== null) {
      labels.push(meta.name);
    } else if (
      meta.id === 'married-mother' &&
      rec.mother_work_mode_delta?.mode_change === 'activate'
    ) {
      labels.push('Married Mother (Part-Time)');
    }
  }
  return labels;
}

/**
 * Extracts relevant paragraphs/sections from a local markdown audit report matching a citation.
 */
function extractRelevantMarkdownExcerpt(
  markdown: string,
  citation: CitationSource,
): string {
  const lines = markdown.split('\n');

  if (citation.kind === 'report') {
    return lines.slice(0, 95).join('\n');
  }

  const needles: string[] = [];
  if (citation.recId) {
    needles.push(citation.recId);
  }
  if (citation.url && citation.url.startsWith('http')) {
    try {
      const parsed = new URL(citation.url);
      needles.push(citation.url);
      const pathToken = parsed.pathname
        .split('/')
        .filter((s) => s.length >= 6)
        .pop();
      if (pathToken) needles.push(pathToken);
    } catch {
      // ignore invalid URL parsing
    }
  }
  const titleWords = citation.title
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 6);
  if (titleWords.length > 0) {
    needles.push(titleWords.slice(0, 2).join(' '));
  }

  const hitIndices: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    if (needles.some((n) => n && lower.includes(n.toLowerCase()))) {
      hitIndices.push(i);
      if (hitIndices.length >= 5) break;
    }
  }

  if (hitIndices.length === 0) {
    return lines.slice(0, 80).join('\n');
  }

  const windows: Array<[number, number]> = [];
  for (const idx of hitIndices) {
    const start = Math.max(0, idx - 4);
    const end = Math.min(lines.length - 1, idx + 8);
    const prev = windows[windows.length - 1];
    if (prev && start <= prev[1] + 2) {
      prev[1] = Math.max(prev[1], end);
    } else {
      windows.push([start, end]);
    }
  }

  return windows
    .map(
      ([s, e]) =>
        `// Lines ${s + 1}–${e + 1}\n${lines.slice(s, e + 1).join('\n')}`,
    )
    .join('\n\n────────────────────────────────────\n\n');
}

function useCopyState() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted/non-secure context
    }
  };

  return { copiedKey, copy };
}

function SourceDossierTab({
  citation,
  rec,
  resolvedRec,
  persona,
  motherWorkMode,
  copiedKey,
  onCopy,
}: {
  citation: CitationSource;
  rec: FamilyRecommendationRecord | undefined;
  resolvedRec: ResolvedRecommendation | undefined;
  persona: PersonaId;
  motherWorkMode: MotherWorkMode;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}) {
  const tier = rec ? getTriageTierForRec(rec.id, persona, motherWorkMode) : undefined;
  const resolvedUrl = withBase(citation.url);
  const fullDisplayUrl =
    resolvedUrl.startsWith('/') && typeof window !== 'undefined'
      ? `${window.location.origin}${resolvedUrl}`
      : resolvedUrl;

  const effectiveApplicability = resolvedRec?.applicability ?? rec?.classification.applicability;
  const effectiveCondition = resolvedRec?.condition_note ?? rec?.classification.condition;
  const activeRoleLabel = getActiveRoleLabel(persona, motherWorkMode);
  const eligiblePersonas = rec ? getActivePersonasForRec(rec) : [];

  return (
    <div className="space-y-4">
      {/* Provenance Header Card */}
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/75 p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-400">
          <Building2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span className="text-slate-200 font-medium">{citation.agencyOrOrg}</span>
          {citation.year && (
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
              {citation.year}
            </span>
          )}
        </div>

        <h3 className="mt-2 font-serif text-xl leading-snug text-ivory">
          {citation.title}
        </h3>

        {rec && (
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Source Document: <span className="text-slate-200">{rec.provenance.source_doc}</span>
          </p>
        )}

        {/* Classification Badges for REC-* */}
        {rec && effectiveApplicability && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span
              className={cn(
                'rounded border px-2 py-0.5 font-mono text-[10px] font-semibold',
                getBindingBadgeStyle(rec.classification.binding_status),
              )}
            >
              {formatSnake(rec.classification.binding_status)}
            </span>
            <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-200">
              Cost: {formatSnake(rec.implications.cost_tier)}
            </span>
            <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-200">
              {formatSnake(rec.time.cadence)}
            </span>
            <span
              className={cn(
                'rounded border px-2 py-0.5 font-mono text-[10px]',
                effectiveApplicability === 'conditional'
                  ? 'border-purple-500/40 bg-purple-950/60 text-purple-200'
                  : effectiveApplicability === 'age_subset'
                    ? 'border-sky-500/40 bg-sky-950/60 text-sky-200'
                    : 'border-emerald-500/35 bg-emerald-950/50 text-emerald-200',
              )}
            >
              {effectiveApplicability === 'conditional'
                ? '[C] Conditional'
                : effectiveApplicability === 'age_subset'
                  ? '[A] Age-Subset'
                  : 'Universal'}
            </span>
            {tier && (
              <span className="rounded border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                T{tier.tierNumber} · {tier.shortName}
              </span>
            )}
          </div>
        )}

        {/* Conditional Trigger Callout */}
        {effectiveCondition && (
          <div className="mt-3 rounded-lg border border-purple-500/30 bg-purple-950/35 px-3 py-2 text-xs text-purple-100">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-purple-300 block mb-0.5">
              Activation Condition
            </span>
            {effectiveCondition}
          </div>
        )}
      </div>

      {/* Active Role Allocation Callout Card for REC-001..REC-190 */}
      {rec && (
        <div
          className={cn(
            'rounded-xl border p-3.5',
            resolvedRec
              ? 'border-sky-500/35 bg-sky-950/20'
              : 'border-slate-700/80 bg-slate-900/70',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-300">
              {resolvedRec ? (
                <UserCheck className="h-3.5 w-3.5 text-sky-400" />
              ) : (
                <Info className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>Active Role Allocation</span>
            </div>
            <span
              className={cn(
                'rounded border px-2 py-0.5 font-mono text-[10px] font-semibold',
                getPersonaBadgeStyle(persona),
              )}
            >
              {activeRoleLabel}
            </span>
          </div>

          {resolvedRec ? (
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400">
                    Effective Time
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-amber-200">
                    {resolvedRec.time.mode === 'biological_sleep'
                      ? `${resolvedRec.annual_hrs.toLocaleString()}h sleep`
                      : `${resolvedRec.annual_hrs.toFixed(2)} hrs/yr`}
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    {resolvedRec.occurrences_per_yr}× {resolvedRec.min_per_occurrence} min
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 px-2.5 py-2">
                  <div className="font-mono text-[9.5px] uppercase tracking-wider text-slate-400">
                    Effective Cost
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-emerald-300">
                    ${resolvedRec.est_annual_usd.toLocaleString()}/yr
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    Bearer: {formatCostBearer(resolvedRec.household_cost_bearer)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    'rounded border px-2 py-0.5 font-mono text-[10px] font-semibold',
                    getRoleFocusBadgeStyle(resolvedRec.role_focus),
                  )}
                >
                  {formatRoleFocus(resolvedRec.role_focus)}
                </span>
                <span className="rounded border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  Cost Bearer: {formatCostBearer(resolvedRec.household_cost_bearer)}
                </span>
                {resolvedRec.work_mode_delta_applied && (
                  <span className="rounded border border-amber-500/45 bg-amber-950/60 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                    Part-Time Delta Active
                  </span>
                )}
              </div>

              <p className="text-xs leading-relaxed text-slate-200">
                {resolvedRec.persona_note}
              </p>
            </div>
          ) : (
            <div className="mt-2.5 space-y-2">
              <div className="rounded-lg border border-amber-500/30 bg-amber-950/25 px-3 py-2 text-xs text-amber-100">
                <strong className="font-mono text-[10.5px] uppercase tracking-wider text-amber-300 block mb-0.5">
                  Inactive for {activeRoleLabel}
                </strong>
                This directive does not apply to the currently selected role (0.00 hrs/yr · $0/yr
                in your active telemetry).
              </div>
              {eligiblePersonas.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-slate-300">
                  <span className="text-slate-400">Active for:</span>
                  {eligiblePersonas.map((label) => (
                    <span
                      key={label}
                      className="rounded border border-slate-700 bg-slate-950/80 px-1.5 py-0.5 text-slate-200"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Verbatim Directive / Benchmark Summary */}
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-4">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-400">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{rec ? 'Verbatim Federal Directive' : 'Verified Source Summary'}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-100">
          {rec ? rec.directive : citation.summary}
        </p>
        {!rec && citation.excerpt && (
          <blockquote className="mt-3 border-l-2 border-sky-400/50 pl-3 text-xs leading-relaxed text-slate-300 italic">
            {citation.excerpt}
          </blockquote>
        )}
      </div>

      {/* Key Metrics Grid */}
      {citation.keyMetrics && citation.keyMetrics.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {citation.keyMetrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-slate-700/70 bg-slate-950/75 px-3 py-2.5"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {metric.label}
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-ivory leading-snug">
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Operational Audit Cards for REC-* */}
      {rec && (
        <div className="space-y-3">
          {/* Non-Adherence Risk Card */}
          <div className="rounded-xl border border-red-500/35 bg-red-950/25 p-3.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-red-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Non-Adherence Risk &amp; Penalty</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-red-100/95">
              {rec.implications.non_adherence_impact}
            </p>
          </div>

          {/* Recordkeeping & Admin Burden */}
          <div className="grid grid-cols-1 gap-2.5">
            <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300">
                <FileText className="h-3.5 w-3.5" />
                <span>Recordkeeping Stream</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {rec.implications.recordkeeping ??
                  'No formal ongoing recordkeeping stream required.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                <Clock className="h-3.5 w-3.5" />
                <span>Administrative Burden</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {rec.implications.admin_burden}
              </p>
            </div>

            {/* Third-Party Counterparties */}
            <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                <Users className="h-3.5 w-3.5" />
                <span>
                  Third-Party Counterparties ({rec.implications.third_parties.length})
                </span>
              </div>
              {rec.implications.third_parties.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {rec.implications.third_parties.map((tp) => (
                    <span
                      key={tp}
                      className="rounded-md border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 text-[11px] text-slate-200"
                    >
                      {tp}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-slate-400">
                  Self-executed; no external third-party counterparty required.
                </p>
              )}
            </div>

            {/* Required Inputs */}
            {rec.implications.required_inputs.length > 0 && (
              <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-3.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Required Gear &amp; Inputs
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {rec.implications.required_inputs.map((inp) => (
                    <span
                      key={inp}
                      className="rounded-md border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {inp}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Official Source URL Card — 100% Native Right-Clickable Anchor */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
            Official Source URL (Right-Click or Open)
          </span>
          <button
            type="button"
            onClick={() => onCopy('dossier-url', fullDisplayUrl)}
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors cursor-pointer"
          >
            {copiedKey === 'dossier-url' ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <a
          href={resolvedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex items-start gap-1.5 font-mono text-xs text-amber-200 underline decoration-amber-400/60 underline-offset-2 hover:text-white break-all"
        >
          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>{resolvedUrl}</span>
        </a>
      </div>
    </div>
  );
}

function LiveSourceFrameTab({
  citation,
  copiedKey,
  onCopy,
  onSwitchToArchive,
}: {
  citation: CitationSource;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
  onSwitchToArchive: () => void;
}) {
  const [frameKey, setFrameKey] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFrameKey((k) => k + 1);
  }, [citation.id]);

  const resolvedUrl = withBase(citation.url);
  const isLocalMarkdown =
    !resolvedUrl.startsWith('http') && resolvedUrl.endsWith('.md');

  const fullDisplayUrl =
    resolvedUrl.startsWith('/') && typeof window !== 'undefined'
      ? `${window.location.origin}${resolvedUrl}`
      : resolvedUrl;

  return (
    <div className="flex h-full flex-col gap-3">
      {/* X-Frame-Options / CSP Notice & Direct Native Link Fallback */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-3 shrink-0">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs leading-relaxed text-amber-100/95">
              {isLocalMarkdown ? (
                <>
                  This citation points to a local Markdown audit document. Use{' '}
                  <button
                    type="button"
                    onClick={onSwitchToArchive}
                    className="underline font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
                  >
                    Local Audit Archive
                  </button>{' '}
                  for formatted reading or open the raw file directly below.
                </>
              ) : (
                <>
                  Embedded live preview. Many <code className="text-amber-300">.gov</code>{' '}
                  agencies enforce <code className="text-amber-300">X-Frame-Options: DENY</code>{' '}
                  or CSP headers that block in-app iframes. If blank or refused, open or right-click
                  the official link below:
                </>
              )}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <a
                href={resolvedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30 hover:text-white transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Official Source</span>
              </a>
              <button
                type="button"
                onClick={() => onCopy('frame-url', fullDisplayUrl)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
              >
                {copiedKey === 'frame-url' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied URL</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
              {!isLocalMarkdown && (
                <button
                  type="button"
                  onClick={() => {
                    setLoaded(false);
                    setFrameKey((k) => k + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900/90 px-2 py-1 font-mono text-[11px] text-slate-300 hover:border-slate-500 hover:text-white transition-colors cursor-pointer"
                  title="Reload embedded frame"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Reload</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sandboxed Live Frame */}
      <div className="relative flex-1 min-h-[340px] overflow-hidden rounded-xl border border-slate-700/80 bg-white">
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950/90 text-center px-6">
            <Globe className="h-6 w-6 animate-pulse text-amber-400" />
            <p className="font-mono text-xs text-slate-300">
              Loading live source frame…
            </p>
            <p className="font-mono text-[10px] text-slate-500 break-all max-w-full">
              {resolvedUrl}
            </p>
          </div>
        )}
        <iframe
          key={`${citation.id}-${frameKey}`}
          src={resolvedUrl}
          title={citation.title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0 bg-white"
        />
      </div>
    </div>
  );
}

function LocalAuditArchiveTab({
  citation,
  rec,
  persona,
  copiedKey,
  onCopy,
}: {
  citation: CitationSource;
  rec: FamilyRecommendationRecord | undefined;
  persona: PersonaId;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}) {
  const [recViewMode, setRecViewMode] = useState<'json' | 'report'>('json');
  const [docViewMode, setDocViewMode] = useState<'excerpt' | 'full'>('excerpt');
  const [markdownText, setMarkdownText] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  const isFamilyRec = rec ? Number(rec.id.replace('REC-', '')) >= 131 : false;
  const isFamilyContext =
    persona === 'married-father' ||
    persona === 'married-mother' ||
    persona === 'single-female' ||
    isFamilyRec;

  const soloAnalysisDocPath = withBase('/docs/federal-recommendations-life-impact-analysis.md');
  const familyAnalysisDocPath = withBase('/docs/federal-recommendations-family-impact-analysis.md');
  const familyJsonDbPath = withBase('/data/federal-recommendations-family-db.json');
  const soloJsonDbPath = withBase('/data/federal-recommendations-db.json');

  const jsonDbPath = familyJsonDbPath;

  const targetMarkdownPath = rec
    ? isFamilyContext
      ? familyAnalysisDocPath
      : soloAnalysisDocPath
    : citation.localDocPath
      ? withBase(citation.localDocPath)
      : isFamilyContext
        ? familyAnalysisDocPath
        : soloAnalysisDocPath;

  const shouldFetchDoc = !rec || recViewMode === 'report';

  useEffect(() => {
    setRecViewMode('json');
    setDocViewMode('excerpt');
  }, [citation.id]);

  useEffect(() => {
    if (!shouldFetchDoc) return;
    let cancelled = false;

    const cached = docFetchCache.get(targetMarkdownPath);
    if (cached !== undefined) {
      setMarkdownText(cached);
      setDocError(null);
      setLoadingDoc(false);
      return;
    }

    setLoadingDoc(true);
    setDocError(null);
    fetch(targetMarkdownPath)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        docFetchCache.set(targetMarkdownPath, text);
        if (!cancelled) {
          setMarkdownText(text);
          setLoadingDoc(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setDocError(
            err instanceof Error ? err.message : 'Unable to load local archive document',
          );
          setLoadingDoc(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shouldFetchDoc, targetMarkdownPath]);

  // Full JSON record from ALL_FAMILY_RECOMMENDATIONS (includes triage_tier, persona_profiles & mother_work_mode_delta)
  const prettyJson = useMemo(() => (rec ? JSON.stringify(rec, null, 2) : ''), [rec]);

  const displayedMarkdown = useMemo(() => {
    if (!markdownText) return '';
    if (docViewMode === 'full') return markdownText;
    return extractRelevantMarkdownExcerpt(markdownText, citation);
  }, [markdownText, docViewMode, citation]);

  return (
    <div className="space-y-3">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          {rec ? (
            <>
              <button
                type="button"
                onClick={() => setRecViewMode('json')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                  recViewMode === 'json'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent',
                )}
              >
                Full Family JSON
              </button>
              <button
                type="button"
                onClick={() => setRecViewMode('report')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                  recViewMode === 'report'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent',
                )}
              >
                Synthesis Mentions
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setDocViewMode('excerpt')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                  docViewMode === 'excerpt'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent',
                )}
              >
                Matching Excerpt
              </button>
              <button
                type="button"
                onClick={() => setDocViewMode('full')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                  docViewMode === 'full'
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent',
                )}
              >
                Full Report
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onCopy(
                'archive-payload',
                rec && recViewMode === 'json' ? prettyJson : displayedMarkdown,
              )
            }
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950/80 px-2 py-1 font-mono text-[10px] text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors cursor-pointer"
          >
            {copiedKey === 'archive-payload' ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>

          <a
            href={rec && recViewMode === 'json' ? jsonDbPath : targetMarkdownPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950/80 px-2 py-1 font-mono text-[10px] text-amber-200 hover:border-amber-400/60 hover:text-white transition-colors"
          >
            <ExternalLink className="h-3 w-3" />
            <span>Open File</span>
          </a>
        </div>
      </div>

      {/* Provenance Path Indicator + Secondary Family/Solo Archive Links */}
      <div className="space-y-1.5 px-1 font-mono text-[10px] text-slate-400">
        <div className="flex items-center gap-2">
          <FileCode2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">
            Local Offline Archive:{' '}
            <strong className="text-slate-200">
              {rec && recViewMode === 'json' ? jsonDbPath : targetMarkdownPath}
            </strong>
          </span>
        </div>
        {rec && (
          <div className="flex flex-wrap items-center gap-2 pl-5">
            <a
              href={familyJsonDbPath}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 hover:text-sky-200 underline"
            >
              190-Rec Family JSON
            </a>
            <span className="text-slate-600">·</span>
            <a
              href={familyAnalysisDocPath}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-emerald-200 underline"
            >
              Family Impact Analysis MD
            </a>
            {!isFamilyRec && (
              <>
                <span className="text-slate-600">·</span>
                <a
                  href={soloJsonDbPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 hover:text-amber-200 underline"
                >
                  130-Rec Solo Baseline JSON
                </a>
              </>
            )}
          </div>
        )}
      </div>

      {/* Payload Viewer */}
      {rec && recViewMode === 'json' ? (
        <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#05080f] p-3.5 font-mono text-[11px] leading-relaxed text-emerald-200/95 whitespace-pre-wrap break-words">
          {prettyJson}
        </pre>
      ) : loadingDoc ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-6 text-center font-mono text-xs text-slate-400">
          Loading local markdown archive…
        </div>
      ) : docError ? (
        <div className="rounded-xl border border-red-500/35 bg-red-950/25 p-4 text-xs text-red-200">
          Could not fetch local archive ({docError}). Open directly:{' '}
          <a
            href={targetMarkdownPath}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-amber-200"
          >
            {targetMarkdownPath}
          </a>
        </div>
      ) : (
        <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#05080f] p-3.5 font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap break-words">
          {displayedMarkdown}
        </pre>
      )}
    </div>
  );
}

/**
 * Docked, non-modal side-by-side In-App Source Viewer Window.
 * Floats cleanly along the right edge (`fixed top-16 right-4 bottom-4 z-40`) so the
 * left story column and 3D first-person viewport remain visible and scrollable.
 */
export function SourceViewerDrawer() {
  const {
    activeCitation,
    citationDrawerOpen: isOpen,
    hyperlinkPopup,
    persona,
    motherWorkMode,
  } = useAppStore();
  const popupOpen = Boolean(hyperlinkPopup);

  const tabSessionKey = isOpen && activeCitation ? activeCitation.id : '';
  const [tabSelection, setTabSelection] = useState<{ key: string; tab: DrawerTab }>({
    key: tabSessionKey,
    tab: 'dossier',
  });
  const activeTab: DrawerTab =
    tabSelection.key === tabSessionKey ? tabSelection.tab : 'dossier';
  const setActiveTab = (tab: DrawerTab) => {
    setTabSelection({ key: tabSessionKey, tab });
  };
  const [expanded, setExpanded] = useState(false);
  const { copiedKey, copy } = useCopyState();

  const rec = useMemo(
    () => (activeCitation?.recId ? getRecById(activeCitation.recId) : undefined),
    [activeCitation?.recId],
  );

  const resolvedRec = useMemo(() => {
    if (!rec) return undefined;
    return getRecommendationsForPersona(persona, motherWorkMode).find((r) => r.id === rec.id);
  }, [rec, persona, motherWorkMode]);

  const liveCitation = useMemo(() => {
    if (!activeCitation) return null;
    return getCitationById(activeCitation.id, persona, motherWorkMode) ?? activeCitation;
  }, [activeCitation, persona, motherWorkMode]);

  useEffect(() => {
    if (!isOpen) {
      setTabSelection({ key: '', tab: 'dossier' });
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && liveCitation && (
        <motion.aside
          key="source-viewer-drawer"
          aria-label="In-App Source Viewer Window"
          initial={{ opacity: 0, x: 56, scale: 0.985 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 56, scale: 0.985 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className={cn(
            'fixed top-16 right-4 bottom-4 z-40 flex flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#080d17]/95 text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.78)] backdrop-blur-xl transition-[width] duration-200',
            expanded
              ? 'w-[min(580px,calc(100vw-2rem))]'
              : 'w-[min(440px,calc(100vw-2rem))]',
          )}
        >
          {/* Top Window Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-950/75 px-4 py-3 shrink-0">
            <div className="min-w-0 flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300/90">
                  In-App Source Viewer ·{' '}
                  {liveCitation.recId ??
                    (liveCitation.kind === 'report' ? 'Audit Report' : 'Benchmark')}
                </div>
                <div className="truncate text-xs text-slate-300">
                  {liveCitation.label}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {!popupOpen && (
                <button
                  type="button"
                  onClick={() => openCitation(liveCitation)}
                  title="Show Direct Hyperlink Popup"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2 py-1 font-mono text-[10px] text-amber-200 hover:border-amber-400/60 hover:text-white transition-colors cursor-pointer"
                >
                  <Link2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Link</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                title={expanded ? 'Compact width (440px)' : 'Expand width (580px)'}
                aria-label={expanded ? 'Compact source viewer width' : 'Expand source viewer width'}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
              >
                {expanded ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTabSelection({ key: '', tab: 'dossier' });
                  closeCitationDrawer();
                }}
                title="Close Source Viewer (Esc)"
                aria-label="Close source viewer window"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 3 Instant Mode Tabs */}
          <div
            role="tablist"
            aria-label="Source viewer modes"
            className="grid grid-cols-3 gap-1 border-b border-slate-800/90 bg-slate-950/50 p-1.5 shrink-0"
          >
            {(
              [
                { id: 'dossier', label: 'Source Dossier', icon: BookOpen },
                { id: 'frame', label: 'Live Source', icon: Globe },
                { id: 'archive', label: 'Audit Archive', icon: Archive },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 font-mono text-[11px] font-medium transition-all cursor-pointer',
                    active
                      ? 'bg-amber-500/18 text-amber-200 border border-amber-400/40 shadow-xs'
                      : 'text-slate-400 border border-transparent hover:bg-slate-800/70 hover:text-slate-200',
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Body (Lenis-isolated so scrolling drawer doesn't scroll story) */}
          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain p-4"
          >
            {activeTab === 'dossier' && (
              <SourceDossierTab
                citation={liveCitation}
                rec={rec}
                resolvedRec={resolvedRec}
                persona={persona}
                motherWorkMode={motherWorkMode}
                copiedKey={copiedKey}
                onCopy={copy}
              />
            )}
            {activeTab === 'frame' && (
              <LiveSourceFrameTab
                citation={liveCitation}
                copiedKey={copiedKey}
                onCopy={copy}
                onSwitchToArchive={() => setActiveTab('archive')}
              />
            )}
            {activeTab === 'archive' && (
              <LocalAuditArchiveTab
                citation={liveCitation}
                rec={rec}
                persona={persona}
                copiedKey={copiedKey}
                onCopy={copy}
              />
            )}
          </div>

          {/* Subtle Footer Hint */}
          <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-950/75 px-4 py-2 font-mono text-[10px] text-slate-400 shrink-0">
            <span>Story remains scrollable alongside</span>
            <span>ESC to dismiss</span>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

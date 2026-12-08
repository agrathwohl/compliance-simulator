import { useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  ChevronDown,
  ChevronUp,
  Database,
  FileText,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  ALL_FAMILY_RECOMMENDATIONS,
  FAMILY_DATABASE,
  PERSONA_META_LIST,
  PERSONA_META_MAP,
  REC_TO_TRIAGE_TIER,
  getRecommendationsForPersona,
  getTriageTiersForPersona,
} from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { cn } from '@/lib/cn';
import type {
  Applicability,
  BindingStatus,
  CostTier,
  FamilyRecommendationRecord,
  RecommendationType,
  ResolvedRecommendation,
  RoleFocus,
  TriageTierId,
} from '@/types';
import {
  ALL_ROLE_FOCUSES,
  formatCostBearerLabel,
  formatRoleFocusCompact,
  formatRoleFocusLabel,
  getPersonaShortModeLabel,
  getRoleFocusChipStyle,
  isMarriedPersona,
} from './roleFormatting';

type SortField = 'hours' | 'cost' | 'id';
type SortDir = 'desc' | 'asc';
type CorpusScope = 'active' | 'all-190';
type QuickPresetId =
  | 'none'
  | 'womens-health'
  | 'father-supporting-family'
  | 'pediatric-k12'
  | 'mother-primary'
  | 'shared-spousal'
  | 'family-finance';

function formatEnumLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\buspstf\b/gi, 'USPSTF')
    .replace(/\baca\b/gi, 'ACA')
    .replace(/\bdiy\b/gi, 'DIY')
    .replace(/\bk12\b/gi, 'K-12')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getBindingChipStyle(status: BindingStatus): string {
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
      return 'border-slate-700 bg-slate-900/90 text-slate-300';
  }
}

function getTierChipStyle(tierId: TriageTierId): string {
  switch (tierId) {
    case 'tier-1':
      return 'border-red-500/45 bg-red-950/60 text-red-200';
    case 'tier-2':
      return 'border-emerald-500/45 bg-emerald-950/60 text-emerald-200';
    case 'tier-3':
      return 'border-amber-500/45 bg-amber-950/60 text-amber-200';
    case 'tier-4':
      return 'border-sky-500/45 bg-sky-950/60 text-sky-200';
  }
}

const COST_TIERS: CostTier[] = [
  'high',
  'moderate',
  'low',
  'aca_preventive_zero_copay',
  'none',
];

const INITIAL_VISIBLE = 30;

interface ExplorerRow {
  base: FamilyRecommendationRecord;
  resolved: ResolvedRecommendation | null;
  isActiveForPersona: boolean;
  effectiveAnnualHrs: number;
  effectiveOccurrences: number;
  effectiveMinutes: number;
  effectiveUsd: number;
  effectiveApplicability: Applicability;
  effectiveCondition: string | null;
  effectiveRoleFocus: RoleFocus | null;
  allRoleFocuses: RoleFocus[];
  personaNote: string | null;
  eligiblePersonaNames: string[];
}

function getAllRoleFocusesForRecord(rec: FamilyRecommendationRecord): RoleFocus[] {
  const set = new Set<RoleFocus>();
  for (const prof of Object.values(rec.persona_profiles)) {
    if (prof) set.add(prof.role_focus);
  }
  if (rec.mother_work_mode_delta?.mother_role_focus) {
    set.add(rec.mother_work_mode_delta.mother_role_focus);
  }
  return Array.from(set);
}

function getEligiblePersonaNames(rec: FamilyRecommendationRecord): string[] {
  const names: string[] = [];
  for (const meta of PERSONA_META_LIST) {
    if (rec.persona_profiles[meta.id] !== null) {
      names.push(meta.name);
    } else if (
      meta.id === 'married-mother' &&
      rec.mother_work_mode_delta?.mode_change === 'activate'
    ) {
      names.push('Married Mother (PT)');
    }
  }
  return names;
}

export function DatabaseExplorer() {
  const { persona, motherWorkMode } = useAppStore();

  const [corpusScope, setCorpusScope] = useState<CorpusScope>('active');
  const [search, setSearch] = useState('');
  const [recType, setRecType] = useState<'all' | RecommendationType>('all');
  const [bindingStatus, setBindingStatus] = useState<'all' | BindingStatus>('all');
  const [applicability, setApplicability] = useState<'all' | Applicability>('all');
  const [costTier, setCostTier] = useState<'all' | CostTier>('all');
  const [triageTier, setTriageTier] = useState<'all' | TriageTierId>('all');
  const [roleFocus, setRoleFocus] = useState<'all' | RoleFocus>('all');
  const [quickPreset, setQuickPreset] = useState<QuickPresetId>('none');
  const [sortField, setSortField] = useState<SortField>('hours');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState<boolean>(false);

  const married = isMarriedPersona(persona);
  const personaMeta = PERSONA_META_MAP[persona];

  const activePersonaRecs = useMemo(
    () => getRecommendationsForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const resolvedMap = useMemo(
    () => new Map(activePersonaRecs.map((r) => [r.id, r])),
    [activePersonaRecs],
  );
  const triageTiers = useMemo(
    () => getTriageTiersForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );

  // Build normalized rows for either Active Role Only or All 190 Corpus Directives
  const baseRows = useMemo<ExplorerRow[]>(() => {
    const sourceRecords: FamilyRecommendationRecord[] =
      corpusScope === 'active'
        ? activePersonaRecs
        : ALL_FAMILY_RECOMMENDATIONS;

    return sourceRecords.map((rec) => {
      const resolved = resolvedMap.get(rec.id) ?? null;
      const isActiveForPersona = resolved !== null;
      const allRoleFocuses = getAllRoleFocusesForRecord(rec);
      const eligiblePersonaNames = getEligiblePersonaNames(rec);

      return {
        base: rec,
        resolved,
        isActiveForPersona,
        effectiveAnnualHrs: resolved ? resolved.annual_hrs : rec.time.annual_hrs,
        effectiveOccurrences: resolved ? resolved.occurrences_per_yr : rec.time.occurrences_per_yr,
        effectiveMinutes: resolved ? resolved.min_per_occurrence : rec.time.min_per_occurrence,
        effectiveUsd: resolved ? resolved.est_annual_usd : rec.implications.est_annual_usd,
        effectiveApplicability: resolved ? resolved.applicability : rec.classification.applicability,
        effectiveCondition: resolved
          ? resolved.condition_note ?? rec.classification.condition
          : rec.classification.condition,
        effectiveRoleFocus: resolved ? resolved.role_focus : null,
        allRoleFocuses,
        personaNote: resolved ? resolved.persona_note : null,
        eligiblePersonaNames,
      };
    });
  }, [corpusScope, activePersonaRecs, resolvedMap]);

  // Dynamic applicability & role_focus counts for current scope
  const scopeCounts = useMemo(() => {
    const app = { universal: 0, age_subset: 0, conditional: 0 };
    const focus: Record<RoleFocus, number> = {
      individual: 0,
      father_primary: 0,
      mother_primary: 0,
      shared_spousal: 0,
      father_support_for_family: 0,
      mother_support_for_family: 0,
    };
    const tiers: Record<TriageTierId, number> = {
      'tier-1': 0,
      'tier-2': 0,
      'tier-3': 0,
      'tier-4': 0,
    };

    for (const row of baseRows) {
      app[row.effectiveApplicability] += 1;
      const tid = REC_TO_TRIAGE_TIER[row.base.id] ?? 'tier-4';
      tiers[tid] += 1;

      if (corpusScope === 'active' && row.effectiveRoleFocus) {
        focus[row.effectiveRoleFocus] += 1;
      } else {
        for (const f of row.allRoleFocuses) {
          focus[f] += 1;
        }
      }
    }
    return { app, focus, tiers };
  }, [baseRows, corpusScope]);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = baseRows.filter((row) => {
      const rec = row.base;
      if (recType !== 'all' && rec.classification.rec_type !== recType) return false;
      if (bindingStatus !== 'all' && rec.classification.binding_status !== bindingStatus) {
        return false;
      }
      if (applicability !== 'all' && row.effectiveApplicability !== applicability) {
        return false;
      }
      if (costTier !== 'all' && rec.implications.cost_tier !== costTier) return false;
      if (triageTier !== 'all' && REC_TO_TRIAGE_TIER[rec.id] !== triageTier) return false;

      if (roleFocus !== 'all') {
        if (corpusScope === 'active') {
          if (row.effectiveRoleFocus !== roleFocus) return false;
        } else if (!row.allRoleFocuses.includes(roleFocus)) {
          return false;
        }
      }

      if (quickPreset === 'womens-health') {
        if (rec.classification.rec_type !== 'womens_preventive_health') return false;
      } else if (quickPreset === 'pediatric-k12') {
        if (
          rec.classification.rec_type !== 'pediatric_and_adolescent_health' &&
          rec.classification.rec_type !== 'k12_education_and_parenting' &&
          rec.classification.rec_type !== 'family_and_child_safety'
        ) {
          return false;
        }
      } else if (quickPreset === 'family-finance') {
        if (rec.classification.rec_type !== 'marriage_family_finance_and_estate') return false;
      }

      if (normalizedQuery) {
        const allPersonaNotes = Object.values(rec.persona_profiles)
          .filter(Boolean)
          .map((p) => p!.persona_note)
          .join(' ');
        const searchable = [
          rec.id,
          rec.title,
          rec.provenance.dept_or_agency,
          rec.provenance.issuing_body,
          rec.provenance.source_doc,
          rec.directive,
          rec.implications.recordkeeping ?? '',
          rec.implications.admin_burden,
          rec.implications.third_parties.join(' '),
          row.effectiveCondition ?? '',
          row.personaNote ?? allPersonaNotes,
          rec.mother_work_mode_delta?.note ?? '',
          row.effectiveRoleFocus ? formatRoleFocusLabel(row.effectiveRoleFocus) : '',
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(normalizedQuery)) return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'hours') {
        cmp = a.effectiveAnnualHrs - b.effectiveAnnualHrs;
      } else if (sortField === 'cost') {
        cmp = a.effectiveUsd - b.effectiveUsd;
      } else {
        cmp = a.base.id.localeCompare(b.base.id);
      }
      if (cmp === 0) cmp = a.base.id.localeCompare(b.base.id);
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return sorted;
  }, [
    baseRows,
    recType,
    bindingStatus,
    applicability,
    costTier,
    triageTier,
    roleFocus,
    quickPreset,
    corpusScope,
    normalizedQuery,
    sortField,
    sortDir,
  ]);

  const filteredTotals = useMemo(() => {
    const wakingHrs =
      Math.round(
        filteredAndSorted.reduce(
          (sum, row) =>
            sum + (row.base.time.mode === 'biological_sleep' ? 0 : row.effectiveAnnualHrs),
          0,
        ) * 100,
      ) / 100;
    const usd = filteredAndSorted.reduce((sum, row) => sum + row.effectiveUsd, 0);
    return { wakingHrs, usd };
  }, [filteredAndSorted]);

  const hasFilters =
    normalizedQuery.length > 0 ||
    recType !== 'all' ||
    bindingStatus !== 'all' ||
    applicability !== 'all' ||
    costTier !== 'all' ||
    triageTier !== 'all' ||
    roleFocus !== 'all' ||
    quickPreset !== 'none';

  const handleResetFilters = () => {
    setSearch('');
    setRecType('all');
    setBindingStatus('all');
    setApplicability('all');
    setCostTier('all');
    setTriageTier('all');
    setRoleFocus('all');
    setQuickPreset('none');
    setSortField('hours');
    setSortDir('desc');
  };

  const applyQuickChip = (preset: QuickPresetId) => {
    if (quickPreset === preset) {
      setQuickPreset('none');
      setRecType('all');
      setRoleFocus('all');
      return;
    }

    // Reset conflicting axes cleanly when selecting a quick family/role lens
    setRecType('all');
    setRoleFocus('all');
    setQuickPreset(preset);

    if (preset === 'womens-health') {
      setRecType('womens_preventive_health');
      if (persona === 'single-male' || persona === 'married-father') {
        setCorpusScope('all-190');
      }
    } else if (preset === 'father-supporting-family') {
      setRoleFocus('father_support_for_family');
      if (persona !== 'married-father') setCorpusScope('all-190');
    } else if (preset === 'mother-primary') {
      setRoleFocus('mother_primary');
      if (persona !== 'married-mother') setCorpusScope('all-190');
    } else if (preset === 'shared-spousal') {
      setRoleFocus('shared_spousal');
      if (!married) setCorpusScope('all-190');
    } else if (preset === 'pediatric-k12') {
      if (!married) setCorpusScope('all-190');
    } else if (preset === 'family-finance') {
      setRecType('marriage_family_finance_and_estate');
      if (!married) setCorpusScope('all-190');
    }
  };

  const handleSortClick = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir(field === 'id' ? 'asc' : 'desc');
    }
  };

  const visibleRecords =
    showAll || filteredAndSorted.length <= INITIAL_VISIBLE
      ? filteredAndSorted
      : filteredAndSorted.slice(0, INITIAL_VISIBLE);

  return (
    <div className="space-y-4">
      {/* Search + Scope Toggle + 6-Axis Filter + Sort Console */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-950/75 p-4 sm:p-5 backdrop-blur-md space-y-3.5">
        {/* Corpus Scope Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-800/80">
          <div className="inline-flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setCorpusScope('active')}
              className={cn(
                'rounded-md px-3 py-1 transition-colors cursor-pointer',
                corpusScope === 'active'
                  ? 'bg-amber-500/25 text-amber-100 font-semibold'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              Active Role Only ({activePersonaRecs.length})
            </button>
            <button
              type="button"
              onClick={() => setCorpusScope('all-190')}
              className={cn(
                'rounded-md px-3 py-1 transition-colors cursor-pointer',
                corpusScope === 'all-190'
                  ? 'bg-sky-500/25 text-sky-100 font-semibold'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              All 190 Corpus Directives
            </button>
          </div>

          <span className="font-mono text-[10.5px] text-slate-400">
            Active Perspective:{' '}
            <strong className="text-ivory">
              {getPersonaShortModeLabel(persona, motherWorkMode)}
            </strong>
          </span>
        </div>

        {/* Instant Search + Sort Buttons */}
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search REC-ID, title, agency, directive, persona note, recordkeeping, or counterparty…"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-2.5 pl-10 pr-9 text-sm text-ivory placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Sort Controls */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mr-1">
              Sort:
            </span>
            {(
              [
                { id: 'hours', label: 'Hours/Yr' },
                { id: 'cost', label: 'Cost/Yr' },
                { id: 'id', label: 'REC-ID' },
              ] as const
            ).map(({ id, label }) => {
              const active = sortField === id;
              const SortIcon =
                sortDir === 'desc' ? ArrowDownWideNarrow : ArrowUpNarrowWide;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSortClick(id)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 font-mono text-[11px] font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                      : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white',
                  )}
                >
                  <span>{label}</span>
                  {active && <SortIcon className="h-3.5 w-3.5 text-amber-300" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Filter Selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Domain Type (22)
            </span>
            <select
              value={recType}
              onChange={(e) => {
                setQuickPreset('none');
                setRecType(e.target.value as 'all' | RecommendationType);
              }}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="all">All 22 Domains</option>
              {FAMILY_DATABASE.controlled_vocabularies.recommendation_types.map((t) => (
                <option key={t} value={t}>
                  {formatEnumLabel(t)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Binding Status (8)
            </span>
            <select
              value={bindingStatus}
              onChange={(e) => setBindingStatus(e.target.value as 'all' | BindingStatus)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="all">All Binding Tiers</option>
              {FAMILY_DATABASE.controlled_vocabularies.binding_statuses.map((b) => (
                <option key={b} value={b}>
                  {formatEnumLabel(b)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Applicability (3)
            </span>
            <select
              value={applicability}
              onChange={(e) => setApplicability(e.target.value as 'all' | Applicability)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="all">All Applicability</option>
              <option value="universal">Universal ({scopeCounts.app.universal})</option>
              <option value="age_subset">[A] Age-Subset ({scopeCounts.app.age_subset})</option>
              <option value="conditional">[C] Conditional ({scopeCounts.app.conditional})</option>
            </select>
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Cost Tier (5)
            </span>
            <select
              value={costTier}
              onChange={(e) => setCostTier(e.target.value as 'all' | CostTier)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="all">All Cost Tiers</option>
              {COST_TIERS.map((ct) => (
                <option key={ct} value={ct}>
                  {formatEnumLabel(ct)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Triage Tier (4)
            </span>
            <select
              value={triageTier}
              onChange={(e) => setTriageTier(e.target.value as 'all' | TriageTierId)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="all">All Triage Tiers</option>
              {triageTiers.map((t) => (
                <option key={t.id} value={t.id}>
                  Tier {t.tierNumber} · {t.shortName} ({scopeCounts.tiers[t.id]})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-sky-300 mb-1">
              Role Focus (6)
            </span>
            <select
              value={roleFocus}
              onChange={(e) => {
                setQuickPreset('none');
                setRoleFocus(e.target.value as 'all' | RoleFocus);
              }}
              className="w-full rounded-lg border border-sky-500/40 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-sky-400/70 focus:outline-none"
            >
              <option value="all">All Role Focuses</option>
              {ALL_ROLE_FOCUSES.map((rf) => (
                <option key={rf} value={rf}>
                  {formatRoleFocusLabel(rf)} ({scopeCounts.focus[rf]})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 1-Click Family & Role Quick-Filter Lenses */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400 mr-1">
            <Sparkles className="h-3 w-3 text-amber-400" />
            Quick Lenses:
          </span>
          {(
            [
              { id: 'womens-health', label: "Wife / Women's Health" },
              { id: 'father-supporting-family', label: 'Father Supporting Wife & Kids' },
              { id: 'pediatric-k12', label: 'Pediatric / K-12 & Safety' },
              { id: 'mother-primary', label: 'Mother Primary' },
              { id: 'shared-spousal', label: 'Shared Spousal' },
              { id: 'family-finance', label: 'Family Finance & Estate' },
            ] as const
          ).map((chip) => {
            const active = quickPreset === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => applyQuickChip(chip.id)}
                className={cn(
                  'rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-all cursor-pointer',
                  active
                    ? 'border-sky-400/75 bg-sky-500/20 text-sky-100'
                    : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600 hover:text-white',
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
              <Database className="h-3.5 w-3.5" />
              {filteredAndSorted.length} / {baseRows.length} Directives
            </span>
            <span>·</span>
            <span>
              Waking:{' '}
              <strong className="text-ivory">{filteredTotals.wakingHrs.toFixed(2)}h/yr</strong>
            </span>
            <span>·</span>
            <span>
              Spend:{' '}
              <strong className="text-emerald-300">
                ${filteredTotals.usd.toLocaleString()}/yr
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] text-slate-400 hidden sm:inline">
              Click any <span className="text-amber-200">REC-ID</span> for Active Role Allocation +
              source link
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/40 px-2 py-1 text-[10px] text-amber-200 hover:bg-amber-500/20 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results List */}
      {filteredAndSorted.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-10 text-center space-y-3">
          <p className="font-mono text-xs text-slate-400">
            No records in{' '}
            {corpusScope === 'active'
              ? `${personaMeta.name}'s ${activePersonaRecs.length} active directives`
              : 'the 190-directive federal corpus'}{' '}
            match your filters.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {corpusScope === 'active' && (
              <button
                type="button"
                onClick={() => setCorpusScope('all-190')}
                className="rounded-lg border border-sky-500/45 bg-sky-500/15 px-3 py-1.5 font-mono text-xs text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                Search All 190 Corpus Directives
              </button>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs text-amber-200 hover:bg-amber-500/25 cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {visibleRecords.map((row) => {
            const rec = row.base;
            const tierId = REC_TO_TRIAGE_TIER[rec.id] ?? 'tier-4';
            const tierNum = tierId.slice(-1);
            const isExpanded = expandedId === rec.id;

            return (
              <div
                key={rec.id}
                className={cn(
                  'rounded-xl border transition-colors backdrop-blur-sm',
                  isExpanded
                    ? 'border-amber-400/45 bg-slate-900/90'
                    : row.isActiveForPersona
                      ? 'border-slate-800/90 bg-slate-950/70 hover:border-slate-700'
                      : 'border-slate-800/60 bg-slate-950/45 opacity-80 hover:opacity-100',
                )}
              >
                {/* Row Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CitationLink id={rec.id} variant="badge" />
                      <span
                        className={cn(
                          'rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                          getTierChipStyle(tierId),
                        )}
                      >
                        T{tierNum}
                      </span>
                      <span
                        className={cn(
                          'rounded border px-1.5 py-0.5 font-mono text-[10px]',
                          getBindingChipStyle(rec.classification.binding_status),
                        )}
                      >
                        {formatEnumLabel(rec.classification.binding_status)}
                      </span>
                      {row.effectiveApplicability === 'conditional' && (
                        <span className="rounded border border-purple-500/45 bg-purple-950/70 px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
                          [C] Conditional
                        </span>
                      )}
                      {row.effectiveApplicability === 'age_subset' && (
                        <span className="rounded border border-sky-500/45 bg-sky-950/70 px-1.5 py-0.5 font-mono text-[10px] text-sky-200">
                          [A] Age-Subset
                        </span>
                      )}
                      {row.isActiveForPersona && row.effectiveRoleFocus ? (
                        (married || row.effectiveRoleFocus !== 'individual') && (
                          <span
                            className={cn(
                              'rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                              getRoleFocusChipStyle(row.effectiveRoleFocus),
                            )}
                          >
                            {formatRoleFocusCompact(row.effectiveRoleFocus)}
                          </span>
                        )
                      ) : (
                        <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                          Inactive for {personaMeta.name}
                        </span>
                      )}
                    </div>

                    <h4 className="mt-1.5 text-sm font-semibold text-ivory leading-snug">
                      {rec.title}
                    </h4>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-slate-400">
                      <span className="text-slate-300">{rec.provenance.dept_or_agency}</span>
                      <span>·</span>
                      <span>{formatEnumLabel(rec.classification.rec_type)}</span>
                      <span>·</span>
                      <span>{formatEnumLabel(rec.time.cadence)}</span>
                      {!row.isActiveForPersona && row.eligiblePersonaNames.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-sky-300">
                            Applies to: {row.eligiblePersonaNames.join(', ')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right Telemetry + Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-left sm:text-right font-mono">
                      <div className="text-xs font-bold text-amber-200">
                        {rec.time.mode === 'biological_sleep'
                          ? '2,555h (sleep)'
                          : `${row.effectiveAnnualHrs.toFixed(2)}h/yr`}
                      </div>
                      <div className="text-[11px] text-emerald-300">
                        ${row.effectiveUsd.toLocaleString()}/yr
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <CitationLink id={rec.id} variant="pill">
                        Source
                      </CitationLink>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? `Collapse ${rec.id}` : `Expand ${rec.id}`}
                        className="rounded-lg border border-slate-700/80 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-400/50 hover:text-white transition-colors cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Operational Audit Detail */}
                {isExpanded && (
                  <div className="border-t border-slate-800/90 bg-slate-950/60 px-4 py-3.5 space-y-3">
                    {/* Active Role Allocation Summary */}
                    {row.resolved ? (
                      <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 px-3 py-2.5 text-xs text-slate-200 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                          <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-sky-300">
                            <UserCheck className="h-3 w-3" />
                            {getPersonaShortModeLabel(persona, motherWorkMode)} ·{' '}
                            {formatRoleFocusLabel(row.resolved.role_focus)}
                          </span>
                          <span className="text-slate-400">
                            Cost Bearer: {formatCostBearerLabel(row.resolved.household_cost_bearer)}
                          </span>
                        </div>
                        <p className="leading-relaxed text-slate-200">{row.resolved.persona_note}</p>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
                        <strong className="font-mono text-[10px] uppercase tracking-wider text-amber-300 mr-1.5">
                          Inactive for {personaMeta.name}:
                        </strong>
                        Applies to {row.eligiblePersonaNames.join(', ')}. Showing base corpus
                        reference values ({row.effectiveAnnualHrs.toFixed(2)}h/yr · $
                        {row.effectiveUsd.toLocaleString()}/yr).
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-slate-200">{rec.directive}</p>

                    {row.effectiveCondition && (
                      <div className="rounded-lg border border-purple-500/35 bg-purple-950/30 px-3 py-2 text-xs text-purple-100">
                        <strong className="font-mono text-[10px] uppercase tracking-wider text-purple-300 mr-1.5">
                          Trigger Condition:
                        </strong>
                        {row.effectiveCondition}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                          <FileText className="h-3 w-3" />
                          Recordkeeping
                        </div>
                        <p className="mt-1 text-slate-300 leading-relaxed">
                          {rec.implications.recordkeeping ?? 'No formal recordkeeping mandate.'}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                          <Users className="h-3 w-3" />
                          Counterparties ({rec.implications.third_parties.length})
                        </div>
                        <p className="mt-1 text-slate-300 leading-relaxed">
                          {rec.implications.third_parties.length > 0
                            ? rec.implications.third_parties.join(' · ')
                            : 'Self-executed'}
                        </p>
                      </div>

                      <div className="rounded-lg border border-red-500/30 bg-red-950/20 p-3">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-red-300">
                          <ShieldAlert className="h-3 w-3" />
                          Non-Adherence Risk
                        </div>
                        <p className="mt-1 text-red-100/90 leading-relaxed">
                          {rec.implications.non_adherence_impact}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                      <span>
                        Cadence: {row.effectiveOccurrences}× {row.effectiveMinutes} min · Mode:{' '}
                        {formatEnumLabel(rec.time.mode)} · Cost Tier:{' '}
                        {formatEnumLabel(rec.implications.cost_tier)}
                      </span>
                      <CitationLink id={rec.id} variant="inline">
                        Open Full Source Dossier &amp; Official Link
                      </CitationLink>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Show All / Collapse Toggle */}
          {filteredAndSorted.length > INITIAL_VISIBLE && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowAll((s) => !s)}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-slate-900/90 px-5 py-2.5 font-mono text-xs font-semibold text-amber-200 hover:border-amber-400 hover:bg-amber-500/20 hover:text-white transition-all cursor-pointer"
              >
                {showAll
                  ? `Show Top ${INITIAL_VISIBLE} Records`
                  : `Load All ${filteredAndSorted.length} Matching Directives (+${filteredAndSorted.length - INITIAL_VISIBLE} more)`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

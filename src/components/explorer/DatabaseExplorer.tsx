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
  Users,
  X,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  ALL_RECOMMENDATIONS,
  FEDERAL_DATABASE,
  REC_TO_TRIAGE_TIER,
  TRIAGE_TIERS,
} from '@/data/database';
import { cn } from '@/lib/cn';
import type {
  Applicability,
  BindingStatus,
  CostTier,
  RecommendationType,
  TriageTierId,
} from '@/types';

type SortField = 'hours' | 'cost' | 'id';
type SortDir = 'desc' | 'asc';

function formatEnumLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\buspstf\b/gi, 'USPSTF')
    .replace(/\baca\b/gi, 'ACA')
    .replace(/\bdiy\b/gi, 'DIY')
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

export function DatabaseExplorer() {
  const [search, setSearch] = useState('');
  const [recType, setRecType] = useState<'all' | RecommendationType>('all');
  const [bindingStatus, setBindingStatus] = useState<'all' | BindingStatus>('all');
  const [applicability, setApplicability] = useState<'all' | Applicability>('all');
  const [costTier, setCostTier] = useState<'all' | CostTier>('all');
  const [triageTier, setTriageTier] = useState<'all' | TriageTierId>('all');
  const [sortField, setSortField] = useState<SortField>('hours');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState<boolean>(false);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = ALL_RECOMMENDATIONS.filter((rec) => {
      if (recType !== 'all' && rec.classification.rec_type !== recType) return false;
      if (bindingStatus !== 'all' && rec.classification.binding_status !== bindingStatus) {
        return false;
      }
      if (applicability !== 'all' && rec.classification.applicability !== applicability) {
        return false;
      }
      if (costTier !== 'all' && rec.implications.cost_tier !== costTier) return false;
      if (triageTier !== 'all' && REC_TO_TRIAGE_TIER[rec.id] !== triageTier) return false;

      if (normalizedQuery) {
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
          rec.classification.condition ?? '',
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
        // Put waking hours comparison naturally; biological sleep (2,555h) still sorts cleanly by annual_hrs
        cmp = a.time.annual_hrs - b.time.annual_hrs;
      } else if (sortField === 'cost') {
        cmp = a.implications.est_annual_usd - b.implications.est_annual_usd;
      } else {
        cmp = a.id.localeCompare(b.id);
      }
      if (cmp === 0) cmp = a.id.localeCompare(b.id);
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return sorted;
  }, [
    recType,
    bindingStatus,
    applicability,
    costTier,
    triageTier,
    normalizedQuery,
    sortField,
    sortDir,
  ]);

  const filteredTotals = useMemo(() => {
    const wakingHrs =
      Math.round(
        filteredAndSorted.reduce(
          (sum, r) => sum + (r.time.mode === 'biological_sleep' ? 0 : r.time.annual_hrs),
          0,
        ) * 100,
      ) / 100;
    const usd = filteredAndSorted.reduce((sum, r) => sum + r.implications.est_annual_usd, 0);
    return { wakingHrs, usd };
  }, [filteredAndSorted]);

  const hasFilters =
    normalizedQuery.length > 0 ||
    recType !== 'all' ||
    bindingStatus !== 'all' ||
    applicability !== 'all' ||
    costTier !== 'all' ||
    triageTier !== 'all';

  const handleResetFilters = () => {
    setSearch('');
    setRecType('all');
    setBindingStatus('all');
    setApplicability('all');
    setCostTier('all');
    setTriageTier('all');
    setSortField('hours');
    setSortDir('desc');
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
      {/* Search + 5-Axis Filter + Sort Console */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-950/75 p-4 sm:p-5 backdrop-blur-md space-y-3.5">
        {/* Top Row: Instant Search + Sort Buttons */}
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search REC-ID, title, agency, directive, recordkeeping, or third party…"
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

        {/* 5 Filter Selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <label className="block">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Domain Type (17)
            </span>
            <select
              value={recType}
              onChange={(e) => setRecType(e.target.value as 'all' | RecommendationType)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="all">All Types</option>
              {FEDERAL_DATABASE.controlled_vocabularies.recommendation_types.map((t) => (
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
              {FEDERAL_DATABASE.controlled_vocabularies.binding_statuses.map((b) => (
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
              <option value="universal">Universal (102)</option>
              <option value="age_subset">[A] Age-Subset (5)</option>
              <option value="conditional">[C] Conditional (23)</option>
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
              {TRIAGE_TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  Tier {t.tierNumber} · {t.shortName} ({t.recordCountAll})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
              <Database className="h-3.5 w-3.5" />
              {filteredAndSorted.length} / 130 Directives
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
              Click any <span className="text-amber-200">REC-ID</span> to open side-by-side source +
              direct link popup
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
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-10 text-center">
          <p className="font-mono text-xs text-slate-400">
            No records in the 130-directive federal armory match your filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-3 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs text-amber-200 hover:bg-amber-500/25 cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {visibleRecords.map((rec) => {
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
                    : 'border-slate-800/90 bg-slate-950/70 hover:border-slate-700',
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
                      {rec.classification.applicability === 'conditional' && (
                        <span className="rounded border border-purple-500/45 bg-purple-950/70 px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
                          [C] Conditional
                        </span>
                      )}
                      {rec.classification.applicability === 'age_subset' && (
                        <span className="rounded border border-sky-500/45 bg-sky-950/70 px-1.5 py-0.5 font-mono text-[10px] text-sky-200">
                          [A] Age-Subset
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
                    </div>
                  </div>

                  {/* Right Telemetry + Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-left sm:text-right font-mono">
                      <div className="text-xs font-bold text-amber-200">
                        {rec.time.mode === 'biological_sleep'
                          ? '2,555h (sleep)'
                          : `${rec.time.annual_hrs.toFixed(2)}h/yr`}
                      </div>
                      <div className="text-[11px] text-emerald-300">
                        ${rec.implications.est_annual_usd.toLocaleString()}/yr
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
                    <p className="text-xs leading-relaxed text-slate-200">{rec.directive}</p>

                    {rec.classification.condition && (
                      <div className="rounded-lg border border-purple-500/35 bg-purple-950/30 px-3 py-2 text-xs text-purple-100">
                        <strong className="font-mono text-[10px] uppercase tracking-wider text-purple-300 mr-1.5">
                          Trigger Condition:
                        </strong>
                        {rec.classification.condition}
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
                        Cadence: {rec.time.occurrences_per_yr}× {rec.time.min_per_occurrence} min ·
                        Mode: {formatEnumLabel(rec.time.mode)} · Cost Tier:{' '}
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

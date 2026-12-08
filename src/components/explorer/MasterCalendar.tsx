import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  DollarSign,
  Filter,
  Scale,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CitationLink } from '@/components/citations';
import {
  getCalendarGroupsForPersona,
  getLegallyBindingRecsForPersona,
  getPersonaSummary,
  getRecommendationsForPersona,
} from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { cn } from '@/lib/cn';
import type {
  Applicability,
  CalendarCadenceGroup,
  CalendarGroupId,
  ResolvedRecommendation,
} from '@/types';
import {
  formatRoleFocusCompact,
  getPersonaShortModeLabel,
  getRoleFocusChipStyle,
  isMarriedPersona,
} from './roleFormatting';

type HorizonSelection = 'all' | CalendarGroupId;
type ApplicabilityFilter = 'all' | Applicability;

function formatEvents(n: number): string {
  return Number.isInteger(n) ? n.toLocaleString() : n.toFixed(2);
}

function isLegallyBinding(rec: ResolvedRecommendation): boolean {
  return (
    rec.classification.binding_status === 'statutory_mandatory' ||
    rec.classification.binding_status === 'regulatory_conditional_mandatory'
  );
}

export function MasterCalendar() {
  const { persona, motherWorkMode } = useAppStore();
  const [selectedHorizon, setSelectedHorizon] = useState<HorizonSelection>('all');
  const [appFilter, setAppFilter] = useState<ApplicabilityFilter>('all');
  const [bindingOnly, setBindingOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const married = isMarriedPersona(persona);

  const calendarGroups = useMemo(
    () => getCalendarGroupsForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const activePersonaRecs = useMemo(
    () => getRecommendationsForPersona(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const resolvedMap = useMemo(
    () => new Map(activePersonaRecs.map((r) => [r.id, r])),
    [activePersonaRecs],
  );
  const summary = useMemo(
    () => getPersonaSummary(persona, motherWorkMode),
    [persona, motherWorkMode],
  );
  const legalCount = useMemo(
    () => getLegallyBindingRecsForPersona(persona, motherWorkMode).length,
    [persona, motherWorkMode],
  );

  const totalPersonaRecs = summary.overall_all_records.record_count;
  const universalCount = summary.by_applicability.universal.record_count;
  const ageSubsetCount = summary.by_applicability.age_subset.record_count;
  const conditionalCount = summary.by_applicability.conditional.record_count;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilters = (rec: ResolvedRecommendation): boolean => {
    if (appFilter !== 'all' && rec.applicability !== appFilter) {
      return false;
    }
    if (bindingOnly && !isLegallyBinding(rec)) {
      return false;
    }
    if (normalizedQuery) {
      const hay =
        `${rec.id} ${rec.title} ${rec.provenance.dept_or_agency} ${rec.provenance.issuing_body} ${rec.directive} ${rec.persona_note} ${rec.role_focus}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  };

  const getGroupEventsPerYear = (group: CalendarCadenceGroup): number => {
    return (
      Math.round(
        group.recIds.reduce((sum, id) => {
          const rec = resolvedMap.get(id);
          return sum + (rec ? rec.occurrences_per_yr : 0);
        }, 0) * 100,
      ) / 100
    );
  };

  const visibleGroups = useMemo(() => {
    const baseGroups =
      selectedHorizon === 'all'
        ? calendarGroups
        : calendarGroups.filter((g) => g.id === selectedHorizon);

    return baseGroups
      .map((group) => {
        const filteredSubGroups = group.subGroups
          .map((sg) => {
            const recs = sg.recIds
              .map((id) => resolvedMap.get(id))
              .filter((r): r is ResolvedRecommendation => Boolean(r && matchesFilters(r)));
            const wakingHrs =
              Math.round(
                recs.reduce(
                  (s, r) => s + (r.time.mode === 'biological_sleep' ? 0 : r.annual_hrs),
                  0,
                ) * 100,
              ) / 100;
            const usd = recs.reduce((s, r) => s + r.est_annual_usd, 0);
            return { ...sg, recs, wakingHrs, usd };
          })
          .filter((sg) => sg.recs.length > 0);

        const matchedRecs = filteredSubGroups.flatMap((sg) => sg.recs);
        const matchedEvents =
          Math.round(
            matchedRecs.reduce((s, r) => s + r.occurrences_per_yr, 0) * 100,
          ) / 100;
        const matchedWakingHrs =
          Math.round(
            matchedRecs.reduce(
              (s, r) => s + (r.time.mode === 'biological_sleep' ? 0 : r.annual_hrs),
              0,
            ) * 100,
          ) / 100;
        const matchedUsd = matchedRecs.reduce((s, r) => s + r.est_annual_usd, 0);

        return {
          group,
          subGroups: filteredSubGroups,
          matchedCount: matchedRecs.length,
          matchedEvents,
          matchedWakingHrs,
          matchedUsd,
        };
      })
      .filter((item) => item.matchedCount > 0);
  }, [calendarGroups, resolvedMap, selectedHorizon, appFilter, bindingOnly, normalizedQuery]);

  const totalVisibleRecs = useMemo(
    () => visibleGroups.reduce((s, g) => s + g.matchedCount, 0),
    [visibleGroups],
  );
  const totalVisibleWakingHrs = useMemo(
    () =>
      Math.round(visibleGroups.reduce((s, g) => s + g.matchedWakingHrs, 0) * 100) / 100,
    [visibleGroups],
  );
  const totalVisibleUsd = useMemo(
    () => visibleGroups.reduce((s, g) => s + g.matchedUsd, 0),
    [visibleGroups],
  );

  const hasActiveFilters =
    appFilter !== 'all' || bindingOnly || normalizedQuery.length > 0;

  return (
    <div className="space-y-5">
      {/* Horizon Selector Bar (All 8 Operational Horizons for Active Persona) */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-950/75 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300">
            <Calendar className="h-4 w-4" />
            <span>
              8 Operational Horizons · {getPersonaShortModeLabel(persona, motherWorkMode)} (
              {totalPersonaRecs}/{totalPersonaRecs})
            </span>
          </div>
          <div className="font-mono text-[11px] text-slate-300">
            Showing <strong className="text-ivory">{totalVisibleRecs}</strong>/{totalPersonaRecs} ·{' '}
            <strong className="text-amber-200">{totalVisibleWakingHrs.toFixed(2)}h</strong> waking ·{' '}
            <strong className="text-emerald-300">${totalVisibleUsd.toLocaleString()}</strong>/yr
          </div>
        </div>

        {/* 8-Horizon Grid Tabs */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedHorizon('all')}
            className={cn(
              'rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium transition-all cursor-pointer',
              selectedHorizon === 'all'
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white',
            )}
          >
            All Horizons <span className="text-slate-400 ml-1">({totalPersonaRecs})</span>
          </button>

          {calendarGroups.map((group) => {
            const active = selectedHorizon === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setSelectedHorizon(group.id)}
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all cursor-pointer',
                  active
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-100 font-semibold'
                    : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white',
                )}
              >
                <span className="text-amber-400/90 mr-1">{group.code}.</span>
                <span>
                  {group.id === 'biannual'
                    ? 'Seasonal'
                    : group.id === 'multi-year-one-time'
                      ? 'Multi-Yr'
                      : group.id === 'event-driven'
                        ? 'Event-Driven'
                        : group.id.charAt(0).toUpperCase() + group.id.slice(1)}
                </span>
                <span className="text-slate-400 ml-1">({group.recordCount})</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Strip */}
        <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400 mr-0.5" />
            {(
              [
                { id: 'all', label: 'All Scopes' },
                { id: 'universal', label: `Universal (${universalCount})` },
                { id: 'age_subset', label: `[A] Age-Subset (${ageSubsetCount})` },
                { id: 'conditional', label: `[C] Conditional (${conditionalCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAppFilter(opt.id)}
                className={cn(
                  'rounded-md border px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer',
                  appFilter === opt.id
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-100 font-semibold'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200',
                )}
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setBindingOnly((b) => !b)}
              className={cn(
                'inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer',
                bindingOnly
                  ? 'border-red-400/70 bg-red-500/20 text-red-100 font-semibold'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200',
              )}
            >
              <Scale className="h-3 w-3" />
              <span>Legally Binding Only ({legalCount})</span>
            </button>
          </div>

          {/* Search input */}
          <div className="relative flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter calendar or role notes…"
                className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 py-1.5 pl-8 pr-7 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear calendar search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setAppFilter('all');
                  setBindingOnly(false);
                  setSearchQuery('');
                }}
                className="font-mono text-[10px] text-amber-300 hover:text-amber-200 underline cursor-pointer shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Horizon Group Cards */}
      {visibleGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-8 text-center">
          <p className="font-mono text-xs text-slate-400">
            No calendar directives match the current filter combination.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleGroups.map(
            ({ group, subGroups, matchedCount, matchedEvents, matchedWakingHrs, matchedUsd }) => {
              const totalGroupEvents = getGroupEventsPerYear(group);
              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-slate-700/80 bg-slate-950/70 overflow-hidden backdrop-blur-md"
                >
                  {/* Horizon Header */}
                  <div className="border-b border-slate-800/90 bg-slate-900/75 px-4 sm:px-5 py-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-amber-400/50 bg-amber-500/20 font-mono text-xs font-bold text-amber-200">
                            {group.code}
                          </span>
                          <h4 className="font-serif text-xl sm:text-2xl text-ivory">
                            {group.title}
                          </h4>
                          <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                            {matchedCount}
                            {matchedCount !== group.recordCount ? ` / ${group.recordCount}` : ''}{' '}
                            recs
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed max-w-3xl">
                          {group.summary}
                        </p>
                      </div>

                      {/* Exact Horizon Metrics */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono text-[11px]">
                        <div className="rounded-lg border border-amber-500/30 bg-slate-950/80 px-2.5 py-1.5">
                          <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5 text-amber-400" />
                            Waking Hrs
                          </div>
                          <div className="font-semibold text-amber-200">
                            {matchedWakingHrs.toFixed(2)}h/yr
                            {group.id === 'daily' && !hasActiveFilters && (
                              <span className="text-[9px] text-sky-300 ml-1">+2,555h sleep</span>
                            )}
                          </div>
                        </div>

                        <div className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1.5">
                          <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Sparkles className="h-2.5 w-2.5 text-cyan-400" />
                            Events / Yr
                          </div>
                          <div className="font-semibold text-slate-100">
                            {formatEvents(hasActiveFilters ? matchedEvents : totalGroupEvents)}
                          </div>
                        </div>

                        <div className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1.5">
                          <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <DollarSign className="h-2.5 w-2.5 text-emerald-400" />
                            Direct Cost
                          </div>
                          <div className="font-semibold text-emerald-300">
                            ${matchedUsd.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subgroups Grid */}
                  <div className="p-4 sm:p-5 grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {subGroups.map((sg) => (
                      <div
                        key={sg.id}
                        className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5 flex flex-col"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-800/80">
                          <div>
                            <div className="text-xs font-semibold text-ivory">{sg.label}</div>
                            <div className="font-mono text-[10px] text-amber-300/90 mt-0.5">
                              Anchor: {sg.anchorTiming}
                            </div>
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 text-right">
                            <div>
                              {sg.recs.length} recs ·{' '}
                              <span className="text-amber-200">{sg.wakingHrs.toFixed(2)}h</span>
                            </div>
                            {sg.usd > 0 && (
                              <div className="text-emerald-300">${sg.usd.toLocaleString()}/yr</div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {sg.recs.map((rec) => {
                            const legal = isLegallyBinding(rec);
                            return (
                              <div
                                key={rec.id}
                                className="flex items-start justify-between gap-2.5 rounded-lg border border-slate-800/70 bg-slate-950/65 px-2.5 py-2 hover:border-slate-700 transition-colors"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <CitationLink id={rec.id} variant="badge" />
                                    {rec.applicability === 'conditional' && (
                                      <span
                                        title={rec.condition_note ?? rec.classification.condition ?? 'Conditional trigger'}
                                        className="rounded border border-purple-500/45 bg-purple-950/75 px-1 py-0.5 font-mono text-[9px] font-semibold text-purple-200"
                                      >
                                        [C]
                                      </span>
                                    )}
                                    {rec.applicability === 'age_subset' && (
                                      <span
                                        title={rec.condition_note ?? rec.classification.condition ?? 'Age-subset milestone'}
                                        className="rounded border border-sky-500/45 bg-sky-950/75 px-1 py-0.5 font-mono text-[9px] font-semibold text-sky-200"
                                      >
                                        [A]
                                      </span>
                                    )}
                                    {legal && (
                                      <span
                                        className={cn(
                                          'rounded border px-1 py-0.5 font-mono text-[9px] font-semibold',
                                          rec.classification.binding_status === 'statutory_mandatory'
                                            ? 'border-red-500/50 bg-red-950/75 text-red-200'
                                            : 'border-orange-500/50 bg-orange-950/75 text-orange-200',
                                        )}
                                      >
                                        {rec.classification.binding_status === 'statutory_mandatory'
                                          ? 'LAW'
                                          : 'COND LAW'}
                                      </span>
                                    )}
                                    {married && (
                                      <span
                                        className={cn(
                                          'rounded border px-1 py-0.5 font-mono text-[9px] font-semibold',
                                          getRoleFocusChipStyle(rec.role_focus),
                                        )}
                                      >
                                        {formatRoleFocusCompact(rec.role_focus)}
                                      </span>
                                    )}
                                    <span className="text-xs font-medium text-slate-100 leading-snug">
                                      {rec.title}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-slate-400">
                                    <span className="truncate max-w-[230px]">
                                      {rec.provenance.issuing_body}
                                    </span>
                                    {(rec.condition_note ?? rec.classification.condition) && (
                                      <span className="text-purple-300/85 truncate max-w-[260px]">
                                        · {rec.condition_note ?? rec.classification.condition}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="shrink-0 text-right font-mono text-[10px]">
                                  <div className="text-amber-200 font-semibold">
                                    {rec.time.mode === 'biological_sleep'
                                      ? '2,555h sleep'
                                      : `${rec.annual_hrs.toFixed(2)}h`}
                                  </div>
                                  <div className="text-slate-500">
                                    {formatEvents(rec.occurrences_per_yr)}× {rec.min_per_occurrence}m
                                  </div>
                                  {rec.est_annual_usd > 0 && (
                                    <div className="text-emerald-300">
                                      ${rec.est_annual_usd.toLocaleString()}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            },
          )}
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Filter } from 'lucide-react';
import { CitationLink } from '@/components/citations';
import { getContradictionsForPersona } from '@/data/database';
import { useAppStore } from '@/lib/appStore';
import { triggerAudioGesture } from '@/lib/audio';
import { cn } from '@/lib/cn';

type ClashFilter = 'all' | 'family' | 'house-yard' | 'life-digital' | 'money-legal';

const CLASH_CATEGORY: Record<string, Exclude<ClashFilter, 'all'>> = {
  'conflict-1-sleep-vs-stack': 'life-digital',
  'conflict-2-spend-vs-savings': 'money-legal',
  'conflict-3-diy-vs-lethality': 'house-yard',
  'conflict-4-lockdown-vs-incapacity': 'life-digital',
  'conflict-5-scratch-vs-leftovers': 'life-digital',
  'conflict-6-yard-vs-wildlife': 'house-yard',
  'conflict-7-airseal-vs-radon': 'house-yard',
  'conflict-8-candor-vs-underwriting': 'money-legal',
  'conflict-9-osg-burnout-vs-60hr-stack': 'family',
  'conflict-10-4p-groceries-vs-insolvency': 'family',
  'conflict-11-form2441-vs-parttime-squeeze': 'family',
  'conflict-12-youth-screens-vs-k12-portals': 'family',
  'conflict-13-lockdown-vs-spousal-continuity': 'family',
  'conflict-14-youth-sports-vs-pediatric-sleep': 'family',
};

export function ContradictionsMatrix() {
  const { persona } = useAppStore();
  const isMarried = persona === 'married-father' || persona === 'married-mother';

  const personaConflicts = useMemo(() => getContradictionsForPersona(persona), [persona]);

  const [filter, setFilter] = useState<ClashFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(
    isMarried ? 'conflict-9-osg-burnout-vs-60hr-stack' : 'conflict-7-airseal-vs-radon',
  );

  // Sync valid default selection and filter cleanly on persona change
  useEffect(() => {
    setFilter('all');
    const preferred = isMarried
      ? 'conflict-9-osg-burnout-vs-60hr-stack'
      : 'conflict-7-airseal-vs-radon';
    const hasPreferred = personaConflicts.some((c) => c.id === preferred);
    setSelectedId(hasPreferred ? preferred : (personaConflicts[0]?.id ?? ''));
  }, [persona, isMarried, personaConflicts]);

  const filterOptions = useMemo(() => {
    const countCat = (cat: Exclude<ClashFilter, 'all'>) =>
      personaConflicts.filter((c) => CLASH_CATEGORY[c.id] === cat).length;

    const opts: Array<{ id: ClashFilter; label: string }> = [
      { id: 'all', label: `All ${personaConflicts.length} Clashes` },
    ];
    if (countCat('family') > 0) {
      opts.push({ id: 'family', label: `Family & Kids (${countCat('family')})` });
    }
    if (countCat('house-yard') > 0) {
      opts.push({ id: 'house-yard', label: `House & Yard (${countCat('house-yard')})` });
    }
    if (countCat('life-digital') > 0) {
      opts.push({ id: 'life-digital', label: `Lifestyle & Cyber (${countCat('life-digital')})` });
    }
    if (countCat('money-legal') > 0) {
      opts.push({ id: 'money-legal', label: `Finance & Privacy (${countCat('money-legal')})` });
    }
    return opts;
  }, [personaConflicts]);

  const visibleConflicts = useMemo(() => {
    const ordered = isMarried
      ? [...personaConflicts].sort((a, b) => {
          const aFam = a.scope === 'family' ? 0 : 1;
          const bFam = b.scope === 'family' ? 0 : 1;
          return aFam - bFam || a.number - b.number;
        })
      : personaConflicts;

    if (filter === 'all') return ordered;
    return ordered.filter((c) => CLASH_CATEGORY[c.id] === filter);
  }, [personaConflicts, filter, isMarried]);

  return (
    <div className="editorial-subcard rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header + Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/40 pb-3.5">
        <div>
          <div className="font-hud flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-rose-400 uppercase">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              {isMarried
                ? `${personaConflicts.length} Verifiable Family & Home Inter-Agency Contradictions`
                : 'The 8 Verifiable Solo Inter-Agency Contradictions'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            29 federal agencies optimize in silos. Select any collision card to inspect opposing
            directives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Filter className="mr-1 h-3 w-3 text-slate-500" aria-hidden="true" />
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                if (filter !== opt.id) {
                  setFilter(opt.id);
                  triggerAudioGesture('contradiction-toggle', { id: `filter:${opt.id}` });
                }
              }}
              className={cn(
                'font-hud rounded-md border px-2 py-1 text-[10.5px] transition-colors cursor-pointer',
                filter === opt.id
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  : 'border-slate-700/70 bg-slate-950/70 text-slate-400 hover:text-slate-200',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Clash Cards */}
      <div className="space-y-2.5">
        {visibleConflicts.map((clash) => {
          const isOpen = selectedId === clash.id;
          const isFamilyClash = clash.scope === 'family';
          return (
            <div
              key={clash.id}
              className={cn(
                'overflow-hidden rounded-xl border transition-all duration-300',
                isOpen
                  ? 'border-rose-500/45 bg-slate-950/90 shadow-[0_12px_32px_-16px_rgba(239,68,68,0.4)]'
                  : 'border-slate-800/90 bg-slate-950/55 hover:border-slate-700',
              )}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedId(isOpen ? '' : clash.id);
                  triggerAudioGesture('contradiction-toggle', { id: clash.id });
                }}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-hud inline-flex h-5 items-center rounded bg-rose-500/20 px-1.5 text-[10px] font-bold text-rose-300 ring-1 ring-rose-500/35">
                      CLASH #{clash.number}
                    </span>
                    {isFamilyClash && (
                      <span className="font-hud inline-flex h-5 items-center rounded bg-sky-500/20 px-1.5 text-[9.5px] font-semibold text-sky-300 ring-1 ring-sky-400/35 uppercase">
                        Family
                      </span>
                    )}
                    <span className="font-hud text-[10px] text-amber-300/90">
                      {clash.leftAgencies}
                    </span>
                    <ArrowLeftRight className="h-3 w-3 text-rose-400" aria-hidden="true" />
                    <span className="font-hud text-[10px] text-sky-300/90">
                      {clash.rightAgencies}
                    </span>
                  </div>
                  <h3 className="font-sans text-[13.5px] font-semibold leading-snug text-[#f4f1ea]">
                    {clash.title}
                  </h3>
                </div>
                <span className="font-hud shrink-0 pt-0.5 text-[10px] tracking-wider text-slate-400 uppercase">
                  {isOpen ? 'Hide' : 'Inspect'}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-slate-800/90 bg-slate-950/75 px-3.5 py-3 space-y-3">
                  <p className="text-xs leading-relaxed text-slate-300">{clash.summary}</p>

                  {/* Opposing Agency REC-ID Pair Grid */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.05] p-2.5">
                      <div className="font-hud mb-1.5 text-[9.5px] font-semibold tracking-wider text-amber-300 uppercase">
                        Side A · {clash.leftAgencies}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {clash.leftRecIds.map((rid) => (
                          <CitationLink key={rid} id={rid} variant="pill" />
                        ))}
                      </div>
                    </div>

                    <div className="rounded-lg border border-sky-500/25 bg-sky-500/[0.05] p-2.5">
                      <div className="font-hud mb-1.5 text-[9.5px] font-semibold tracking-wider text-sky-300 uppercase">
                        Side B · {clash.rightAgencies}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {clash.rightRecIds.map((rid) => (
                          <CitationLink key={rid} id={rid} variant="pill" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
        <span>
          Source: Cross-corpus structural conflict audit across 29 federal parent entities.
        </span>
        <CitationLink
          id={isMarried ? 'report-family-synthesis' : 'report-qualitative'}
          variant="badge"
        >
          {isMarried ? 'Family Synthesis §6.2' : 'Qualitative Audit §4'}
        </CitationLink>
      </div>
    </div>
  );
}

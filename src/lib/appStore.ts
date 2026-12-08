import { useSyncExternalStore } from 'react';
import {
  getDefaultIncomeScenarioForPersona,
  getIncomeScenario,
} from '@/data/benchmarks';
import {
  CHAPTERS,
  PERSONA_META_MAP,
  getAgeBracketForPersonaAndAge,
  getChapterMapForPersona,
  getChaptersForPersona,
  getCitationById,
} from '@/data/database';
import type {
  AppState,
  ChapterId,
  CitationSource,
  HudMetrics,
  HyperlinkPopupState,
  MotherWorkMode,
  PersonaId,
  ToolSlotId,
} from '@/types';

type Listener = () => void;

const listeners = new Set<Listener>();

const VALID_PERSONAS: ReadonlySet<string> = new Set<PersonaId>([
  'married-father',
  'single-male',
  'married-mother',
  'single-female',
]);

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getChapterForProgress(progress: number): ChapterId {
  const p = clamp(progress, 0, 1);
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    const ch = CHAPTERS[i];
    if (p >= ch.progressRange[0]) {
      return ch.id;
    }
  }
  return CHAPTERS[0].id;
}

/**
 * Smoothly derives HUD telemetry from `activeChapter`, `scrollProgress`,
 * active persona (`married-father` | `single-male` | `married-mother` | `single-female`),
 * `motherWorkMode` (`stay-at-home` | `part-time`), selected age & income scenario,
 * and any interactive overrides.
 *
 * Signature preserves 100% backwards compatibility with 2–5 argument callers.
 */
export function deriveHudMetrics(
  activeChapter: ChapterId,
  scrollProgress: number,
  overrides: Partial<HudMetrics> = {},
  selectedAge?: number,
  selectedIncomeScenarioId?: string,
  persona: PersonaId = 'married-father',
  motherWorkMode: MotherWorkMode = 'stay-at-home',
): HudMetrics {
  const p = clamp(scrollProgress, 0, 1);
  const chapters = getChaptersForPersona(persona, motherWorkMode);
  const chapterMap = getChapterMapForPersona(persona, motherWorkMode);
  const currentMeta = chapterMap[activeChapter] ?? chapters[0];

  // Interpolate smoothly between adjacent persona chapters based on scrollProgress
  let idx = chapters.findIndex((c) => c.id === activeChapter);
  if (idx < 0) idx = 0;

  const chA = chapters[idx];
  const chB = chapters[Math.min(idx + 1, chapters.length - 1)];
  const [startP, endP] = chA.progressRange;
  const span = Math.max(0.0001, endP - startP);
  const localT = clamp((p - startP) / span, 0, 1);

  const baseA = chA.hudPreset;
  const baseB = chB.hudPreset;

  // Adjust post-mortgage cash flow relative to the persona's default income benchmark
  const defaultScenarioId = getDefaultIncomeScenarioForPersona(persona, motherWorkMode);
  const effectiveScenarioId = selectedIncomeScenarioId ?? defaultScenarioId;
  const activeScenario = getIncomeScenario(effectiveScenarioId);
  const defaultScenario = getIncomeScenario(defaultScenarioId);
  const cashDelta = activeScenario.postMortgageCashFlowUsd - defaultScenario.postMortgageCashFlowUsd;

  // Apply age-bracket delta when the user adjusts selectedAge away from the persona's default age
  const personaDefaultAge = PERSONA_META_MAP[persona].defaultAge;
  const resolvedAge = selectedAge ?? currentMeta.hudPreset.age;
  let ageHrsDelta = 0;
  let ageUsdDelta = 0;
  if (selectedAge !== undefined && p > 0.05) {
    const activeBracket = getAgeBracketForPersonaAndAge(persona, resolvedAge, motherWorkMode);
    const defaultBracket = getAgeBracketForPersonaAndAge(persona, personaDefaultAge, motherWorkMode);
    ageHrsDelta = round2(activeBracket.fullWakingHrs - defaultBracket.fullWakingHrs);
    ageUsdDelta = Math.round(activeBracket.fullAnnualUsd - defaultBracket.fullAnnualUsd);
  }

  const complianceHrsSpent = Math.max(
    0,
    round2(lerp(baseA.complianceHrsSpent, baseB.complianceHrsSpent, localT) + ageHrsDelta),
  );
  const wakingHrsRemaining = round2(
    lerp(baseA.wakingHrsRemaining, baseB.wakingHrsRemaining, localT) - ageHrsDelta,
  );
  const annualUsdSpent = Math.max(
    0,
    Math.round(lerp(baseA.annualUsdSpent, baseB.annualUsdSpent, localT) + ageUsdDelta),
  );
  const postMortgageCashLeft = Math.round(
    lerp(baseA.postMortgageCashLeft, baseB.postMortgageCashLeft, localT) + cashDelta - ageUsdDelta,
  );

  const derived: HudMetrics = {
    wakingHrsRemaining,
    complianceHrsSpent,
    annualUsdSpent,
    postMortgageCashLeft,
    ptoDaysLeft: round1(lerp(baseA.ptoDaysLeft, baseB.ptoDaysLeft, localT)),
    mentalLoadPct: clamp(
      Math.round(lerp(baseA.mentalLoadPct, baseB.mentalLoadPct, localT)),
      0,
      100,
    ),
    activeRoom: currentMeta.roomLabel,
    timeOfDay: currentMeta.timeOfDay,
    dayOfYear: Math.round(lerp(baseA.dayOfYear, baseB.dayOfYear, localT)),
    age: resolvedAge,
  };

  return {
    ...derived,
    ...overrides,
  };
}

const INITIAL_PERSONA: PersonaId = 'married-father';
const INITIAL_MOTHER_WORK_MODE: MotherWorkMode = 'stay-at-home';
const INITIAL_CHAPTER: ChapterId = 'act-1-awakening';
const INITIAL_INCOME_SCENARIO_ID = getDefaultIncomeScenarioForPersona(
  INITIAL_PERSONA,
  INITIAL_MOTHER_WORK_MODE,
);
const INITIAL_AGE = PERSONA_META_MAP[INITIAL_PERSONA].defaultAge;
const INITIAL_CHAPTER_META = getChapterMapForPersona(INITIAL_PERSONA, INITIAL_MOTHER_WORK_MODE)[
  INITIAL_CHAPTER
];

const INITIAL_STATE: AppState = {
  persona: INITIAL_PERSONA,
  motherWorkMode: INITIAL_MOTHER_WORK_MODE,
  launchMenuOpen: true,
  activeChapter: INITIAL_CHAPTER,
  scrollProgress: 0,
  activeTool: INITIAL_CHAPTER_META.defaultTool,
  freeLookMode: false,
  activeCitation: null,
  citationDrawerOpen: false,
  hyperlinkPopup: null,
  hudOverrides: {},
  selectedAge: INITIAL_AGE,
  selectedIncomeScenarioId: INITIAL_INCOME_SCENARIO_ID,
  hudMetrics: deriveHudMetrics(
    INITIAL_CHAPTER,
    0,
    {},
    INITIAL_AGE,
    INITIAL_INCOME_SCENARIO_ID,
    INITIAL_PERSONA,
    INITIAL_MOTHER_WORK_MODE,
  ),
};

function parseUrlInitialOverrides(search: string): Partial<
  Pick<AppState, 'persona' | 'motherWorkMode' | 'launchMenuOpen'>
> {
  const params = new URLSearchParams(search);
  const result: Partial<Pick<AppState, 'persona' | 'motherWorkMode' | 'launchMenuOpen'>> = {};

  const rawPersona = params.get('persona')?.trim().toLowerCase();
  if (rawPersona && VALID_PERSONAS.has(rawPersona)) {
    result.persona = rawPersona as PersonaId;
  }

  const rawMotherMode = params.get('motherMode')?.trim().toLowerCase();
  if (rawMotherMode === 'part-time' || rawMotherMode === 'pt') {
    result.motherWorkMode = 'part-time';
  } else if (rawMotherMode === 'stay-at-home' || rawMotherMode === 'sahm') {
    result.motherWorkMode = 'stay-at-home';
  }

  const rawMenu = params.get('menu')?.trim().toLowerCase();
  if (rawMenu === '0' || rawMenu === 'false' || rawMenu === 'closed') {
    result.launchMenuOpen = false;
  } else if (rawMenu === '1' || rawMenu === 'true' || rawMenu === 'open') {
    result.launchMenuOpen = true;
  }

  return result;
}

function buildStateFromParams(base: AppState, search: string): AppState {
  const parsed = parseUrlInitialOverrides(search);
  if (
    parsed.persona === undefined &&
    parsed.motherWorkMode === undefined &&
    parsed.launchMenuOpen === undefined
  ) {
    return base;
  }

  const nextPersona = parsed.persona ?? base.persona;
  const nextMotherMode = parsed.motherWorkMode ?? base.motherWorkMode;
  const nextMenuOpen = parsed.launchMenuOpen ?? base.launchMenuOpen;
  const nextIncomeId = getDefaultIncomeScenarioForPersona(nextPersona, nextMotherMode);
  const nextAge = PERSONA_META_MAP[nextPersona].defaultAge;
  const nextChapterMeta = getChapterMapForPersona(nextPersona, nextMotherMode)[base.activeChapter];

  return {
    ...base,
    persona: nextPersona,
    motherWorkMode: nextMotherMode,
    launchMenuOpen: nextMenuOpen,
    selectedAge: nextAge,
    selectedIncomeScenarioId: nextIncomeId,
    activeTool: nextChapterMeta.defaultTool,
    hudMetrics: deriveHudMetrics(
      base.activeChapter,
      base.scrollProgress,
      base.hudOverrides,
      nextAge,
      nextIncomeId,
      nextPersona,
      nextMotherMode,
    ),
  };
}

let state: AppState =
  typeof window !== 'undefined'
    ? buildStateFromParams(INITIAL_STATE, window.location.search)
    : INITIAL_STATE;

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function updateState(updater: (prev: AppState) => AppState): void {
  const next = updater(state);
  if (next === state) return;
  state = next;
  emit();
}

export function subscribeAppStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAppState(): AppState {
  return state;
}

export function getServerAppState(): AppState {
  return INITIAL_STATE;
}

/**
 * Re-reads `?persona=...`, `?motherMode=...`, and `?menu=0|1` from the browser URL
 * (useful for client-side navigation or automated QA scripts).
 */
export function syncStoreFromUrl(search?: string): void {
  if (typeof window === 'undefined' && search === undefined) return;
  const query = search ?? window.location.search;
  updateState((prev) => buildStateFromParams(prev, query));
}

// ---------------------------------------------------------------------------
// Multi-Persona & Counter-Strike-Style Launch Menu Actions
// ---------------------------------------------------------------------------

export function setPersona(persona: PersonaId): void {
  if (!VALID_PERSONAS.has(persona)) return;
  updateState((prev) => {
    if (prev.persona === persona) return prev;
    const nextIncomeId = getDefaultIncomeScenarioForPersona(persona, prev.motherWorkMode);
    const nextAge = PERSONA_META_MAP[persona].defaultAge;
    const chapterMeta = getChapterMapForPersona(persona, prev.motherWorkMode)[prev.activeChapter];

    return {
      ...prev,
      persona,
      selectedAge: nextAge,
      selectedIncomeScenarioId: nextIncomeId,
      activeTool: chapterMeta.defaultTool,
      hudOverrides: {},
      hudMetrics: deriveHudMetrics(
        prev.activeChapter,
        prev.scrollProgress,
        {},
        nextAge,
        nextIncomeId,
        persona,
        prev.motherWorkMode,
      ),
    };
  });
}

export function setMotherWorkMode(mode: MotherWorkMode): void {
  if (mode !== 'stay-at-home' && mode !== 'part-time') return;
  updateState((prev) => {
    if (prev.motherWorkMode === mode) return prev;
    const isMarried = prev.persona === 'married-father' || prev.persona === 'married-mother';
    const nextIncomeId = isMarried
      ? getDefaultIncomeScenarioForPersona(prev.persona, mode)
      : prev.selectedIncomeScenarioId;

    return {
      ...prev,
      motherWorkMode: mode,
      selectedIncomeScenarioId: nextIncomeId,
      hudMetrics: deriveHudMetrics(
        prev.activeChapter,
        prev.scrollProgress,
        prev.hudOverrides,
        prev.selectedAge,
        nextIncomeId,
        prev.persona,
        mode,
      ),
    };
  });
}

export function openLaunchMenu(): void {
  updateState((prev) => (prev.launchMenuOpen ? prev : { ...prev, launchMenuOpen: true }));
}

export function closeLaunchMenu(): void {
  updateState((prev) => (!prev.launchMenuOpen ? prev : { ...prev, launchMenuOpen: false }));
}

export function startSimulation(persona: PersonaId, motherWorkMode?: MotherWorkMode): void {
  if (!VALID_PERSONAS.has(persona)) return;
  updateState((prev) => {
    const nextMotherMode = motherWorkMode ?? prev.motherWorkMode;
    const nextIncomeId = getDefaultIncomeScenarioForPersona(persona, nextMotherMode);
    const nextAge = PERSONA_META_MAP[persona].defaultAge;
    const chapterMeta = getChapterMapForPersona(persona, nextMotherMode)[prev.activeChapter];

    return {
      ...prev,
      persona,
      motherWorkMode: nextMotherMode,
      launchMenuOpen: false,
      selectedAge: nextAge,
      selectedIncomeScenarioId: nextIncomeId,
      activeTool: chapterMeta.defaultTool,
      hudOverrides: {},
      hudMetrics: deriveHudMetrics(
        prev.activeChapter,
        prev.scrollProgress,
        {},
        nextAge,
        nextIncomeId,
        persona,
        nextMotherMode,
      ),
    };
  });
}

// ---------------------------------------------------------------------------
// Existing Story, Tool, Citation & Telemetry Actions (100% Backwards-Compatible)
// ---------------------------------------------------------------------------

export function setActiveChapter(
  chapter: ChapterId,
  options?: { syncTool?: boolean; syncProgress?: boolean },
): void {
  updateState((prev) => {
    const chapterMap = getChapterMapForPersona(prev.persona, prev.motherWorkMode);
    const meta = chapterMap[chapter];
    if (!meta) return prev;

    const inRange =
      prev.scrollProgress >= meta.progressRange[0] &&
      prev.scrollProgress <= meta.progressRange[1];
    const nextProgress =
      options?.syncProgress === false
        ? prev.scrollProgress
        : inRange
          ? prev.scrollProgress
          : meta.progressRange[0];
    const nextTool = options?.syncTool ? meta.defaultTool : prev.activeTool;

    return {
      ...prev,
      activeChapter: chapter,
      scrollProgress: nextProgress,
      activeTool: nextTool,
      hudMetrics: deriveHudMetrics(
        chapter,
        nextProgress,
        prev.hudOverrides,
        prev.selectedAge,
        prev.selectedIncomeScenarioId,
        prev.persona,
        prev.motherWorkMode,
      ),
    };
  });
}

export function setScrollProgress(
  progress: number,
  options?: { syncChapter?: boolean; syncToolOnChapterChange?: boolean },
): void {
  const clamped = clamp(progress, 0, 1);
  updateState((prev) => {
    const nextChapter =
      options?.syncChapter === false ? prev.activeChapter : getChapterForProgress(clamped);
    const chapterChanged = nextChapter !== prev.activeChapter;
    const chapterMap = getChapterMapForPersona(prev.persona, prev.motherWorkMode);
    const nextTool =
      chapterChanged && options?.syncToolOnChapterChange
        ? chapterMap[nextChapter].defaultTool
        : prev.activeTool;

    return {
      ...prev,
      scrollProgress: clamped,
      activeChapter: nextChapter,
      activeTool: nextTool,
      hudMetrics: deriveHudMetrics(
        nextChapter,
        clamped,
        prev.hudOverrides,
        prev.selectedAge,
        prev.selectedIncomeScenarioId,
        prev.persona,
        prev.motherWorkMode,
      ),
    };
  });
}

export function setActiveTool(slot: ToolSlotId): void {
  updateState((prev) => (prev.activeTool === slot ? prev : { ...prev, activeTool: slot }));
}

export function setFreeLookMode(enabled: boolean): void {
  updateState((prev) => (prev.freeLookMode === enabled ? prev : { ...prev, freeLookMode: enabled }));
}

export function toggleFreeLookMode(): void {
  updateState((prev) => ({ ...prev, freeLookMode: !prev.freeLookMode }));
}

/**
 * Opens a citation by simultaneously opening BOTH the docked side-by-side
 * In-App Source Viewer Window (`citationDrawerOpen: true`) AND the floating
 * Direct Hyperlink Mini-Modal (`hyperlinkPopup: { citation, anchor }`) in a
 * single click action, without disturbing scroll position or hijacking right-click.
 */
export function openCitation(
  citation: CitationSource,
  anchor?: { x: number; y: number },
): void {
  updateState((prev) => {
    const popup: HyperlinkPopupState = { citation, anchor };
    return {
      ...prev,
      activeCitation: citation,
      citationDrawerOpen: true,
      hyperlinkPopup: popup,
    };
  });
}

export function openCitationDrawer(citation?: CitationSource): void {
  updateState((prev) => ({
    ...prev,
    activeCitation: citation ?? prev.activeCitation,
    citationDrawerOpen: true,
    hyperlinkPopup: null,
  }));
}

export function openCitationById(
  id: string,
  anchor?: { x: number; y: number },
): CitationSource | undefined {
  const source = getCitationById(id, state.persona, state.motherWorkMode);
  if (source) {
    openCitation(source, anchor);
  }
  return source;
}

export function closeCitationDrawer(): void {
  updateState((prev) =>
    prev.citationDrawerOpen ? { ...prev, citationDrawerOpen: false } : prev,
  );
}

export function closeHyperlinkPopup(): void {
  updateState((prev) => (prev.hyperlinkPopup ? { ...prev, hyperlinkPopup: null } : prev));
}

export function dismissAllCitations(): void {
  updateState((prev) =>
    prev.citationDrawerOpen || prev.hyperlinkPopup
      ? { ...prev, citationDrawerOpen: false, hyperlinkPopup: null }
      : prev,
  );
}

export function setHudOverrides(overrides: Partial<HudMetrics>): void {
  updateState((prev) => {
    const merged = { ...prev.hudOverrides, ...overrides };
    return {
      ...prev,
      hudOverrides: merged,
      hudMetrics: deriveHudMetrics(
        prev.activeChapter,
        prev.scrollProgress,
        merged,
        prev.selectedAge,
        prev.selectedIncomeScenarioId,
        prev.persona,
        prev.motherWorkMode,
      ),
    };
  });
}

export function resetHudOverrides(): void {
  updateState((prev) => ({
    ...prev,
    hudOverrides: {},
    hudMetrics: deriveHudMetrics(
      prev.activeChapter,
      prev.scrollProgress,
      {},
      prev.selectedAge,
      prev.selectedIncomeScenarioId,
      prev.persona,
      prev.motherWorkMode,
    ),
  }));
}

export function setSelectedAge(age: number): void {
  const clamped = clamp(Math.round(age), 40, 64);
  updateState((prev) => ({
    ...prev,
    selectedAge: clamped,
    hudMetrics: deriveHudMetrics(
      prev.activeChapter,
      prev.scrollProgress,
      prev.hudOverrides,
      clamped,
      prev.selectedIncomeScenarioId,
      prev.persona,
      prev.motherWorkMode,
    ),
  }));
}

export function setSelectedIncomeScenario(scenarioId: string): void {
  updateState((prev) => ({
    ...prev,
    selectedIncomeScenarioId: scenarioId,
    hudMetrics: deriveHudMetrics(
      prev.activeChapter,
      prev.scrollProgress,
      prev.hudOverrides,
      prev.selectedAge,
      scenarioId,
      prev.persona,
      prev.motherWorkMode,
    ),
  }));
}

export const appStoreActions = {
  setPersona,
  setMotherWorkMode,
  openLaunchMenu,
  closeLaunchMenu,
  startSimulation,
  syncStoreFromUrl,
  setActiveChapter,
  setScrollProgress,
  setActiveTool,
  setFreeLookMode,
  toggleFreeLookMode,
  openCitation,
  openCitationDrawer,
  openCitationById,
  closeCitationDrawer,
  closeHyperlinkPopup,
  dismissAllCitations,
  setHudOverrides,
  resetHudOverrides,
  setSelectedAge,
  setSelectedIncomeScenario,
};

// ---------------------------------------------------------------------------
// React Hooks (SSR-safe `useSyncExternalStore`)
// ---------------------------------------------------------------------------

export function useAppStore(): AppState {
  return useSyncExternalStore(subscribeAppStore, getAppState, getServerAppState);
}

export function useAppSelector<T>(selector: (state: AppState) => T): T {
  return useSyncExternalStore(
    subscribeAppStore,
    () => selector(getAppState()),
    () => selector(getServerAppState()),
  );
}

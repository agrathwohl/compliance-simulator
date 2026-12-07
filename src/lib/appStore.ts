import { useSyncExternalStore } from 'react';
import { getIncomeScenario } from '@/data/benchmarks';
import { CHAPTERS, CHAPTER_MAP, getCitationById } from '@/data/database';
import type {
  AppState,
  ChapterId,
  CitationSource,
  HudMetrics,
  HyperlinkPopupState,
  ToolSlotId,
} from '@/types';

type Listener = () => void;

const listeners = new Set<Listener>();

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
 * selected persona parameters (age & income scenario), and any interactive overrides.
 */
export function deriveHudMetrics(
  activeChapter: ChapterId,
  scrollProgress: number,
  overrides: Partial<HudMetrics> = {},
  selectedAge?: number,
  selectedIncomeScenarioId = 'bls-men-45-54-4pct',
): HudMetrics {
  const p = clamp(scrollProgress, 0, 1);
  const currentMeta = CHAPTER_MAP[activeChapter] ?? CHAPTERS[0];

  // Interpolate smoothly between adjacent chapters based on scrollProgress
  let idx = CHAPTERS.findIndex((c) => c.id === activeChapter);
  if (idx < 0) idx = 0;

  const chA = CHAPTERS[idx];
  const chB = CHAPTERS[Math.min(idx + 1, CHAPTERS.length - 1)];
  const [startP, endP] = chA.progressRange;
  const span = Math.max(0.0001, endP - startP);
  const localT = clamp((p - startP) / span, 0, 1);

  const baseA = chA.hudPreset;
  const baseB = chB.hudPreset;

  // Adjust post-mortgage cash flow relative to the selected income benchmark (default BLS 45-54 4% state = $34,353)
  const scenario = getIncomeScenario(selectedIncomeScenarioId);
  const defaultPostMortgage = 34353;
  const cashDelta = scenario.postMortgageCashFlowUsd - defaultPostMortgage;

  const derived: HudMetrics = {
    wakingHrsRemaining: round2(lerp(baseA.wakingHrsRemaining, baseB.wakingHrsRemaining, localT)),
    complianceHrsSpent: round2(lerp(baseA.complianceHrsSpent, baseB.complianceHrsSpent, localT)),
    annualUsdSpent: Math.round(lerp(baseA.annualUsdSpent, baseB.annualUsdSpent, localT)),
    postMortgageCashLeft: Math.round(
      lerp(baseA.postMortgageCashLeft, baseB.postMortgageCashLeft, localT) + cashDelta,
    ),
    ptoDaysLeft: round1(lerp(baseA.ptoDaysLeft, baseB.ptoDaysLeft, localT)),
    mentalLoadPct: Math.round(lerp(baseA.mentalLoadPct, baseB.mentalLoadPct, localT)),
    activeRoom: currentMeta.roomLabel,
    timeOfDay: currentMeta.timeOfDay,
    dayOfYear: Math.round(lerp(baseA.dayOfYear, baseB.dayOfYear, localT)),
    age: selectedAge ?? currentMeta.hudPreset.age,
  };

  return {
    ...derived,
    ...overrides,
  };
}

const INITIAL_CHAPTER: ChapterId = 'act-1-awakening';
const INITIAL_INCOME_SCENARIO_ID = 'bls-men-45-54-4pct';
const INITIAL_AGE = 48;

const INITIAL_STATE: AppState = {
  activeChapter: INITIAL_CHAPTER,
  scrollProgress: 0,
  activeTool: CHAPTER_MAP[INITIAL_CHAPTER].defaultTool,
  freeLookMode: false,
  activeCitation: null,
  citationDrawerOpen: false,
  hyperlinkPopup: null,
  hudOverrides: {},
  selectedAge: INITIAL_AGE,
  selectedIncomeScenarioId: INITIAL_INCOME_SCENARIO_ID,
  hudMetrics: deriveHudMetrics(INITIAL_CHAPTER, 0, {}, INITIAL_AGE, INITIAL_INCOME_SCENARIO_ID),
};

let state: AppState = INITIAL_STATE;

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

// ---------------------------------------------------------------------------
// Store Actions
// ---------------------------------------------------------------------------

export function setActiveChapter(
  chapter: ChapterId,
  options?: { syncTool?: boolean; syncProgress?: boolean },
): void {
  const meta = CHAPTER_MAP[chapter];
  if (!meta) return;

  updateState((prev) => {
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
    const nextTool =
      chapterChanged && options?.syncToolOnChapterChange
        ? CHAPTER_MAP[nextChapter].defaultTool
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
  const source = getCitationById(id);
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
    ),
  }));
}

export const appStoreActions = {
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

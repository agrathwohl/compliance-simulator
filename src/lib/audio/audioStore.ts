/**
 * Ultra-lightweight SSR-safe `useSyncExternalStore` audio state store.
 *
 * HARD ZERO-IDLE GUARANTEE:
 * - Imports ZERO Web Audio runtime code at top-level (strictly type-only imports).
 * - Default state is silent/muted (`enabled: false`).
 * - `scoreEngine.ts` (plus `ugens`, `composer`, `scales`, `workletSource`) is
 *   loaded strictly via dynamic `import('./scoreEngine')` ONLY inside `enableAudio()`.
 * - When `enabled === false`, `push*` updates lightweight plain state fields only
 *   and `triggerAudioGesture` is an instant no-op.
 * - Exposes read-only `window.__audioDebug` telemetry getters without ever
 *   instantiating an `AudioContext`.
 */

import { useSyncExternalStore } from 'react';
import type {
  AudioDebugHandle,
  AudioEngineController,
  AudioState,
  GestureDetail,
  GestureEventType,
  ReactiveTelemetry,
  ScoreLiveSnapshot,
  ScoreStyle,
} from './types';

type Listener = () => void;

const listeners = new Set<Listener>();

const VALID_STYLES: ReadonlySet<string> = new Set<ScoreStyle>([
  'bureaucratic-ambient',
  'deep-drone',
  'stochastic-experimental',
]);

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

const INITIAL_TELEMETRY: ReactiveTelemetry = {
  financialStress: 0.25,
  insolvent: false,
  triageRelief: 0,
  triageActiveCount: 0,
  cameraYaw: 0,
  cameraSpeed: 0,
};

const INITIAL_LIVE: ScoreLiveSnapshot = {
  rootNoteName: 'C2',
  rootHz: 65.41,
  modeName: 'Serene Lydian (JI)',
  roomSpace: 'Bedroom · Intimate 65°F (1.6s)',
  harmonicTension: 0.16,
  stochasticDensity: 0,
  activeVoices: 0,
  loopPhases: [0, 0, 0, 0],
  workletActive: false,
  contextState: 'uninitialized',
  schedulerRunning: false,
  lastGesture: null,
};

const INITIAL_STATE: AudioState = {
  enabled: false,
  initializing: false,
  masterVolume: 0.72,
  style: 'bureaucratic-ambient',
  consoleOpen: false,
  telemetry: INITIAL_TELEMETRY,
  live: INITIAL_LIVE,
  error: null,
};

let state: AudioState = INITIAL_STATE;

// Lazily instantiated engine runtime (remains `null` until user enables audio)
let engineInstance: AudioEngineController | null = null;
let engineLoadPromise: Promise<AudioEngineController> | null = null;
let lifecycleGeneration = 0;

// Throttling timestamps for high-frequency 60fps camera telemetry
let lastCameraEmitMs = 0;
let lastCameraEnginePushMs = 0;

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function updateState(updater: (prev: AudioState) => AudioState, shouldEmit = true): void {
  const next = updater(state);
  if (next === state) return;
  state = next;
  if (shouldEmit) {
    emit();
  }
}

// ---------------------------------------------------------------------------
// Read-Only Client Debug Handle (`window.__audioDebug`) — Zero AudioContext Touch
// ---------------------------------------------------------------------------

function installAudioDebugHook(): void {
  if (typeof window === 'undefined') return;
  if (window.__audioDebug) return;

  const debugHandle = {} as AudioDebugHandle;

  Object.defineProperties(debugHandle, {
    contextCreated: {
      enumerable: true,
      get: () => (engineInstance ? engineInstance.getDebugMetrics().contextCreated : false),
    },
    contextState: {
      enumerable: true,
      get: () =>
        engineInstance ? engineInstance.getDebugMetrics().contextState : 'uninitialized',
    },
    schedulerRunning: {
      enumerable: true,
      get: () => (engineInstance ? engineInstance.getDebugMetrics().schedulerRunning : false),
    },
    activeVoices: {
      enumerable: true,
      get: () => (engineInstance ? engineInstance.getDebugMetrics().activeVoices : 0),
    },
    workletActive: {
      enumerable: true,
      get: () => (engineInstance ? engineInstance.getDebugMetrics().workletActive : false),
    },
    enabled: {
      enumerable: true,
      get: () => state.enabled,
    },
    style: {
      enumerable: true,
      get: () => state.style,
    },
    masterVolume: {
      enumerable: true,
      get: () => state.masterVolume,
    },
    rootNoteName: {
      enumerable: true,
      get: () => state.live.rootNoteName,
    },
    rootHz: {
      enumerable: true,
      get: () => state.live.rootHz,
    },
    modeName: {
      enumerable: true,
      get: () => state.live.modeName,
    },
    roomSpace: {
      enumerable: true,
      get: () => state.live.roomSpace,
    },
    harmonicTension: {
      enumerable: true,
      get: () => state.live.harmonicTension,
    },
    stochasticDensity: {
      enumerable: true,
      get: () => state.live.stochasticDensity,
    },
    loopPhases: {
      enumerable: true,
      get: () => [...state.live.loopPhases],
    },
    lastGesture: {
      enumerable: true,
      get: () => state.live.lastGesture,
    },
    rms: {
      enumerable: true,
      get: () =>
        engineInstance && state.enabled ? engineInstance.getDebugMetrics().rms : 0,
    },
    fftEnergy: {
      enumerable: true,
      get: () =>
        engineInstance && state.enabled ? engineInstance.getDebugMetrics().fftEnergy : 0,
    },
  });

  window.__audioDebug = debugHandle;
}

installAudioDebugHook();

// ---------------------------------------------------------------------------
// Store Subscription & Snapshots
// ---------------------------------------------------------------------------

export function subscribeAudioStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAudioState(): AudioState {
  return state;
}

export function getServerAudioState(): AudioState {
  return INITIAL_STATE;
}

// ---------------------------------------------------------------------------
// Lazy Dynamic Score Engine Loader (Invoked STRICTLY inside `enableAudio()`)
// ---------------------------------------------------------------------------

async function loadScoreEngine(): Promise<AudioEngineController> {
  if (engineInstance) return engineInstance;
  if (!engineLoadPromise) {
    engineLoadPromise = import('./scoreEngine')
      .then(({ AleatoricScoreEngine }) => {
        const instance = new AleatoricScoreEngine({
          masterVolume: state.masterVolume,
          style: state.style,
          telemetry: state.telemetry,
          onSnapshot: (live: ScoreLiveSnapshot) => {
            updateState((prev) => ({ ...prev, live }));
          },
        });
        engineInstance = instance;
        return instance;
      })
      .catch((err: unknown) => {
        engineLoadPromise = null;
        throw err;
      });
  }
  return engineLoadPromise;
}

// ---------------------------------------------------------------------------
// Public Lifecycle & Control Actions
// ---------------------------------------------------------------------------

export async function enableAudio(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (state.enabled && !state.initializing) return;

  const gen = ++lifecycleGeneration;
  updateState((prev) => ({
    ...prev,
    initializing: true,
    error: null,
  }));

  try {
    const engine = await loadScoreEngine();
    if (gen !== lifecycleGeneration) {
      // User disabled while dynamic chunk was loading — abort cleanly
      return;
    }

    // Sync any state changes made while muted/loading
    engine.setMasterVolume(state.masterVolume);
    engine.setStyle(state.style);
    engine.updateTelemetry(state.telemetry);

    await engine.enable();
    if (gen !== lifecycleGeneration) {
      await engine.disable();
      return;
    }

    const live = engine.getLiveSnapshot();
    updateState((prev) => ({
      ...prev,
      enabled: true,
      initializing: false,
      error: null,
      live,
    }));
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to start Web Audio generative engine.';
    if (gen === lifecycleGeneration) {
      updateState((prev) => ({
        ...prev,
        enabled: false,
        initializing: false,
        error: message,
      }));
    }
  }
}

export async function disableAudio(): Promise<void> {
  const gen = ++lifecycleGeneration;

  // Immediately flip enabled & schedulerRunning off before async fade/suspend
  updateState((prev) => ({
    ...prev,
    enabled: false,
    initializing: false,
    live: {
      ...prev.live,
      schedulerRunning: false,
      stochasticDensity: 0,
      activeVoices: 0,
    },
  }));

  if (!engineInstance) return;

  try {
    await engineInstance.disable();
    if (gen === lifecycleGeneration && engineInstance) {
      const live = engineInstance.getLiveSnapshot();
      updateState((prev) => ({
        ...prev,
        enabled: false,
        live,
      }));
    }
  } catch {
    // Never throw on mute
  }
}

export async function toggleAudio(): Promise<void> {
  if (state.enabled || state.initializing) {
    await disableAudio();
  } else {
    await enableAudio();
  }
}

export function setMasterVolume(v: number): void {
  const clamped = clamp(Number.isFinite(v) ? v : 0.72, 0, 1);
  updateState((prev) =>
    Math.abs(prev.masterVolume - clamped) < 0.001 ? prev : { ...prev, masterVolume: clamped },
  );
  if (engineInstance) {
    engineInstance.setMasterVolume(clamped);
  }
}

export function setScoreStyle(style: ScoreStyle): void {
  if (!VALID_STYLES.has(style)) return;
  updateState((prev) => (prev.style === style ? prev : { ...prev, style }));
  if (engineInstance) {
    engineInstance.setStyle(style);
  }
}

export function setAudioConsoleOpen(open: boolean): void {
  updateState((prev) => (prev.consoleOpen === open ? prev : { ...prev, consoleOpen: open }));
}

export function toggleAudioConsole(): void {
  updateState((prev) => ({ ...prev, consoleOpen: !prev.consoleOpen }));
}

// ---------------------------------------------------------------------------
// Reactive Telemetry Pushers (Zero-DSP overhead when `enabled === false`)
// ---------------------------------------------------------------------------

export function pushFinancialTelemetry(stress: number, insolvent: boolean): void {
  const clampedStress = clamp(Number.isFinite(stress) ? stress : 0, 0, 1);
  const prevTel = state.telemetry;
  if (
    Math.abs(prevTel.financialStress - clampedStress) < 0.002 &&
    prevTel.insolvent === insolvent
  ) {
    return;
  }

  const nextTelemetry: ReactiveTelemetry = {
    ...prevTel,
    financialStress: clampedStress,
    insolvent,
  };
  updateState((prev) => ({ ...prev, telemetry: nextTelemetry }));

  if (state.enabled && engineInstance) {
    engineInstance.updateTelemetry(nextTelemetry);
  }
}

export function pushTriageTelemetry(relief: number, activeCount: number): void {
  const clampedRelief = clamp(Number.isFinite(relief) ? relief : 0, 0, 1);
  const safeCount = Math.max(0, Math.round(Number.isFinite(activeCount) ? activeCount : 0));
  const prevTel = state.telemetry;
  if (
    Math.abs(prevTel.triageRelief - clampedRelief) < 0.002 &&
    prevTel.triageActiveCount === safeCount
  ) {
    return;
  }

  const nextTelemetry: ReactiveTelemetry = {
    ...prevTel,
    triageRelief: clampedRelief,
    triageActiveCount: safeCount,
  };
  updateState((prev) => ({ ...prev, telemetry: nextTelemetry }));

  if (state.enabled && engineInstance) {
    engineInstance.updateTelemetry(nextTelemetry);
  }
}

export function pushCameraTelemetry(yaw: number, speed: number): void {
  const safeYaw = Number.isFinite(yaw) ? yaw : 0;
  const safeSpeed = clamp(Number.isFinite(speed) ? speed : 0, 0, 2);
  const prevTel = state.telemetry;

  if (
    Math.abs(prevTel.cameraYaw - safeYaw) < 0.015 &&
    Math.abs(prevTel.cameraSpeed - safeSpeed) < 0.015
  ) {
    return;
  }

  const nextTelemetry: ReactiveTelemetry = {
    ...prevTel,
    cameraYaw: safeYaw,
    cameraSpeed: safeSpeed,
  };

  // Throttle React listener emission for 60fps camera streams while keeping
  // state.telemetry fresh and zero-overhead when muted.
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const shouldEmitToUi =
    state.consoleOpen && listeners.size > 0 && now - lastCameraEmitMs >= 120;
  if (shouldEmitToUi) {
    lastCameraEmitMs = now;
  }
  updateState((prev) => ({ ...prev, telemetry: nextTelemetry }), shouldEmitToUi);

  if (state.enabled && engineInstance && now - lastCameraEnginePushMs >= 33) {
    lastCameraEnginePushMs = now;
    engineInstance.updateTelemetry(nextTelemetry);
  }
}

// ---------------------------------------------------------------------------
// Interactive Musical Gestures & Live Analyser Readout
// ---------------------------------------------------------------------------

export function triggerAudioGesture(type: GestureEventType, detail?: GestureDetail): void {
  if (!state.enabled || !engineInstance) return;
  engineInstance.triggerGesture(type, detail);
}

export function getLiveAnalyserData(freqOut?: Uint8Array, timeOut?: Uint8Array): boolean {
  if (!state.enabled || !engineInstance) {
    if (freqOut) freqOut.fill(0);
    if (timeOut) timeOut.fill(128);
    return false;
  }
  return engineInstance.getAnalyserData(freqOut, timeOut);
}

export const audioStoreActions = {
  enableAudio,
  disableAudio,
  toggleAudio,
  setMasterVolume,
  setScoreStyle,
  setAudioConsoleOpen,
  toggleAudioConsole,
  pushFinancialTelemetry,
  pushTriageTelemetry,
  pushCameraTelemetry,
  triggerAudioGesture,
  getLiveAnalyserData,
};

// ---------------------------------------------------------------------------
// React Hooks (SSR-safe `useSyncExternalStore`)
// ---------------------------------------------------------------------------

export function useAudioStore(): AudioState {
  return useSyncExternalStore(subscribeAudioStore, getAudioState, getServerAudioState);
}

export function useAudioSelector<T>(selector: (audioState: AudioState) => T): T {
  return useSyncExternalStore(
    subscribeAudioStore,
    () => selector(getAudioState()),
    () => selector(getServerAudioState()),
  );
}

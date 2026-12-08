/**
 * Shared TypeScript contracts for the non-linear generative & aleatoric
 * Web Audio scoring framework (`src/lib/audio/`).
 *
 * Strictly type-only — contains zero runtime Web Audio references so importing
 * types never triggers AudioContext creation or pulls DSP code into initial bundles.
 */

export type ScoreStyle =
  | 'bureaucratic-ambient'
  | 'deep-drone'
  | 'stochastic-experimental';

export type GestureEventType =
  | 'tool-swap'
  | 'citation-open'
  | 'hotspot-inspect'
  | 'age-milestone'
  | 'contradiction-toggle'
  | 'probability-toggle'
  | 'role-deploy'
  | 'freelook-toggle';

export type GestureDetail =
  | Record<string, unknown>
  | string
  | number
  | boolean
  | undefined;

export type RoomSpaceId =
  | 'bedroom'
  | 'kitchen'
  | 'utility'
  | 'office'
  | 'clinic'
  | 'porch'
  | 'living';

export type TensionZoneId =
  | 'serene-lydian'
  | 'contemplative-dorian'
  | 'domestic-pentatonic'
  | 'bureaucratic-phrygian'
  | 'insolvent-octatonic';

export interface ReactiveTelemetry {
  /** Normalized household cash-flow / budget strain (`0..1`). */
  financialStress: number;
  /** True when post-essentials / compliance budget enters deficit. */
  insolvent: boolean;
  /** Normalized Act VII Escape Hatch triage relief (`0..1`). */
  triageRelief: number;
  /** Number of active triage relief toggles / collapsed tiers. */
  triageActiveCount: number;
  /** First-person camera yaw angle in radians. */
  cameraYaw: number;
  /** Normalized first-person locomotion speed (`0..1+`). */
  cameraSpeed: number;
}

export interface ScoreLiveSnapshot {
  rootNoteName: string;
  rootHz: number;
  modeName: string;
  roomSpace: string;
  /** Blended harmonic dissonance & bureaucratic tension (`0..1`). */
  harmonicTension: number;
  /** Current Xenakis Poisson arrival rate (events/sec). */
  stochasticDensity: number;
  /** Active transient + drone voice count currently sounding. */
  activeVoices: number;
  /** Normalized phase positions `[0..1)` of the 4 coprime Eno tape loops. */
  loopPhases: number[];
  /** True when the custom Blob-URL AudioWorkletProcessor is actively rendering. */
  workletActive: boolean;
  /** Mirror of `AudioContext.state` or `'uninitialized'` before first enable. */
  contextState: string;
  /** True strictly while the lookahead scheduler interval is active. */
  schedulerRunning: boolean;
  /** Human-readable label of the most recent triggered musical gesture. */
  lastGesture: string | null;
}

export interface AudioState {
  enabled: boolean;
  initializing: boolean;
  masterVolume: number;
  style: ScoreStyle;
  consoleOpen: boolean;
  telemetry: ReactiveTelemetry;
  live: ScoreLiveSnapshot;
  error: string | null;
}

export interface AudioDebugMetrics {
  contextCreated: boolean;
  contextState: string;
  schedulerRunning: boolean;
  activeVoices: number;
  workletActive: boolean;
  rms: number;
  fftEnergy: number;
}

export interface AudioDebugHandle {
  readonly contextCreated: boolean;
  readonly contextState: string;
  readonly schedulerRunning: boolean;
  readonly activeVoices: number;
  readonly workletActive: boolean;
  readonly enabled: boolean;
  readonly style: ScoreStyle;
  readonly masterVolume: number;
  readonly rootNoteName: string;
  readonly rootHz: number;
  readonly modeName: string;
  readonly roomSpace: string;
  readonly harmonicTension: number;
  readonly stochasticDensity: number;
  readonly loopPhases: number[];
  readonly lastGesture: string | null;
  readonly rms: number;
  readonly fftEnergy: number;
}

/**
 * Internal controller contract between the lightweight `audioStore.ts`
 * and the dynamically imported `scoreEngine.ts` runtime.
 */
export interface AudioEngineController {
  enable(): Promise<void>;
  disable(): Promise<void>;
  setMasterVolume(volume: number): void;
  setStyle(style: ScoreStyle): void;
  updateTelemetry(telemetry: ReactiveTelemetry): void;
  triggerGesture(type: GestureEventType, detail?: GestureDetail): void;
  getAnalyserData(freqOut?: Uint8Array, timeOut?: Uint8Array): boolean;
  getLiveSnapshot(): ScoreLiveSnapshot;
  getDebugMetrics(): AudioDebugMetrics;
  dispose(): Promise<void>;
}

declare global {
  interface Window {
    __audioDebug?: AudioDebugHandle;
  }
}

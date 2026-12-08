/**
 * Master Web Audio generative runtime (`AleatoricScoreEngine`).
 *
 * Dynamically code-split and imported ONLY when the user explicitly clicks
 * Enable Audio via `audioStore.ts -> enableAudio()`. Never imported at page
 * startup while audio is muted by default.
 *
 * Signal flow:
 *   [JustIntonationDroneUGen] ──┬──> [Dry Bus] ─────────────────────────────┐
 *   [Transient Voices Bus] ─────┼──> [Reverb Send] ──> [Dual Convolver A/B] ├──>
 *   [AudioWorklet / Fallback] ──┴──> [Delay Send]  ──> [Ping-Pong Delay]  ──┘
 *     ──> [Master LP Filter] ──> [Soft Tape WaveShaper]
 *     ──> [Brickwall Compressor] ──> [Master Gain] ──> [Analyser (512)] ──> destination
 */

import { getAppState, subscribeAppStore } from '@/lib/appStore';
import {
  AleatoricComposer,
  type DerivedMusicalState,
  type MusicalContext,
  type ScheduledSoundEvent,
} from './composer';
import type {
  AudioDebugMetrics,
  AudioEngineController,
  GestureDetail,
  GestureEventType,
  ReactiveTelemetry,
  RoomSpaceId,
  ScoreLiveSnapshot,
  ScoreStyle,
} from './types';
import {
  JustIntonationDroneUGen,
  createAlgorithmicImpulseResponse,
  triggerEuclideanMicroPulse,
  triggerFMGlassBell,
  triggerKarplusStrongPluck,
  triggerSpectralBreathPad,
} from './ugens';
import { createTextureBus, type TextureBusHandle } from './workletSource';

const LOOKAHEAD_INTERVAL_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.12;
const FADE_OUT_SEC = 0.08;
const FADE_IN_SEC = 0.12;
const MAX_TRANSIENT_VOICES = 24;
const SNAPSHOT_THROTTLE_MS = 125;

export interface ScoreEngineInitOptions {
  masterVolume: number;
  style: ScoreStyle;
  telemetry: ReactiveTelemetry;
  onSnapshot: (snapshot: ScoreLiveSnapshot) => void;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function createSoftTapeCurve(samples = 1024, drive = 1.35): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT));
  const norm = Math.tanh(drive);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

function createBrowserAudioContext(): AudioContext {
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API is unavailable in this browser.');
  }
  return new AudioCtx({ latencyHint: 'playback' });
}

export class AleatoricScoreEngine implements AudioEngineController {
  private readonly composer = new AleatoricComposer();
  private readonly onSnapshot: (snapshot: ScoreLiveSnapshot) => void;

  private masterVolume: number;
  private style: ScoreStyle;
  private telemetry: ReactiveTelemetry;

  // Web Audio graph references (created lazily on first `enable()`)
  private ctx: AudioContext | null = null;
  private initPromise: Promise<void> | null = null;
  private graphReady = false;

  private voiceBus: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private convolverA: ConvolverNode | null = null;
  private convolverB: ConvolverNode | null = null;
  private convolverGainA: GainNode | null = null;
  private convolverGainB: GainNode | null = null;
  private activeConvolverSlot: 'A' | 'B' = 'A';
  private activeRoomId: RoomSpaceId | null = null;
  private readonly irCache = new Map<RoomSpaceId, AudioBuffer>();

  private delaySend: GainNode | null = null;
  private delayL: DelayNode | null = null;
  private delayR: DelayNode | null = null;
  private delayFilterL: BiquadFilterNode | null = null;
  private delayFilterR: BiquadFilterNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayMerger: ChannelMergerNode | null = null;
  private delayWetGain: GainNode | null = null;

  private masterFilter: BiquadFilterNode | null = null;
  private saturator: WaveShaperNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  private drone: JustIntonationDroneUGen | null = null;
  private textureBus: TextureBusHandle | null = null;

  // Pre-allocated scratch buffers for zero-GC on-demand debug metrics
  private scratchFreq: Uint8Array<ArrayBuffer> | null = null;
  private scratchTimeFloat: Float32Array<ArrayBuffer> | null = null;

  // Runtime lifecycle & scheduler tracking
  private enabled = false;
  private disposed = false;
  private schedulerRunning = false;
  private schedulerTimer: number | null = null;
  private suspendTimer: number | null = null;
  private unsubscribeApp: (() => void) | null = null;
  private lifecycleGen = 0;

  private lastScheduledUntil = 0;
  private lastSnapshotEmitMs = 0;
  private transientVoices = 0;
  private lastGesture: string | null = null;
  private hasPlayedOpeningSwell = false;
  private lastDerived: DerivedMusicalState | null = null;

  constructor(options: ScoreEngineInitOptions) {
    this.masterVolume = clamp(options.masterVolume, 0, 1);
    this.style = options.style;
    this.telemetry = { ...options.telemetry };
    this.onSnapshot = options.onSnapshot;
  }

  // -------------------------------------------------------------------------
  // Public Lifecycle API
  // -------------------------------------------------------------------------

  async enable(): Promise<void> {
    if (this.disposed) return;

    const gen = ++this.lifecycleGen;
    this.clearSuspendTimer();

    await this.ensureGraphInitialized();
    if (this.disposed || gen !== this.lifecycleGen || !this.ctx || !this.masterGain) {
      return;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.disposed || gen !== this.lifecycleGen) {
      return;
    }

    this.enabled = true;

    // Subscribe to `appStore` strictly while enabled so muted state does zero work
    if (!this.unsubscribeApp) {
      this.unsubscribeApp = subscribeAppStore(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
        this.applyContinuousState(false);
      });
    }

    const now = this.ctx.currentTime;
    this.composer.syncClock(now);
    this.lastScheduledUntil = now;

    // Apply current persona/chapter/HUD/telemetry state immediately
    const derived = this.applyContinuousState(true);

    // Smooth click-free fade-in of master gain
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.masterVolume, now + FADE_IN_SEC);

    // Play a delicate harmonic arrival breath on initial enable so the listener
    // hears immediate Just Intonation atmosphere without waiting for the first loop cycle
    if (!this.hasPlayedOpeningSwell && derived) {
      this.hasPlayedOpeningSwell = true;
      const root = derived.profile.rootHz;
      const voicing = derived.mode.breathVoicings[0] ?? [0, 2, 4];
      const freqs = voicing.map((idx, i) => {
        const ratio = derived.mode.ratios[idx % derived.mode.ratios.length] ?? 1;
        return root * ratio * (i === 0 ? 2 : 4);
      });
      this.renderEvent({
        kind: 'spectral-breath',
        time: now + 0.04,
        freqs,
        attackSec: 1.1,
        holdSec: 0.9,
        releaseSec: 3.4,
        tilt: 1.25,
        gain: 0.075,
        pan: 0,
      });
    }

    this.startScheduler();
    this.emitSnapshot(true);
  }

  async disable(): Promise<void> {
    if (this.disposed) return;

    const gen = ++this.lifecycleGen;
    this.enabled = false;

    // Immediately stop lookahead scheduler and appStore subscription
    this.stopScheduler();
    if (this.unsubscribeApp) {
      this.unsubscribeApp();
      this.unsubscribeApp = null;
    }

    if (!this.ctx || !this.masterGain) {
      this.emitSnapshot(true);
      return;
    }

    const now = this.ctx.currentTime;
    // Smooth ~80ms click-free fade to 0
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + FADE_OUT_SEC);

    // Also smoothly quiet the atmospheric worklet/texture bus before suspending
    this.textureBus?.setParameters(0.1, 0.3, 0, now, 0.025);

    this.emitSnapshot(true);

    // Wait for fade-out to complete before suspending AudioContext (dropping CPU to ~0%)
    await new Promise<void>((resolve) => {
      this.clearSuspendTimer();
      this.suspendTimer = window.setTimeout(async () => {
        this.suspendTimer = null;
        try {
          if (
            !this.disposed &&
            gen === this.lifecycleGen &&
            !this.enabled &&
            this.ctx &&
            this.ctx.state === 'running'
          ) {
            await this.ctx.suspend();
          }
        } catch {
          // Ignore browser suspend edge errors
        } finally {
          if (!this.disposed) {
            this.emitSnapshot(true);
          }
          resolve();
        }
      }, Math.round(FADE_OUT_SEC * 1000) + 12);
    });
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = clamp(volume, 0, 1);
    if (!this.enabled || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
      return;
    }
    this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.035);
  }

  setStyle(style: ScoreStyle): void {
    if (this.style === style) return;
    this.style = style;
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    this.applyContinuousState(false);
    this.emitSnapshot(true);
  }

  updateTelemetry(telemetry: ReactiveTelemetry): void {
    this.telemetry = { ...telemetry };
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    this.applyContinuousState(false);
  }

  triggerGesture(type: GestureEventType, detail?: GestureDetail): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;

    const musicalCtx = this.buildMusicalContext();
    const derived = this.lastDerived ?? this.composer.deriveMusicalState(musicalCtx);
    const { events, label } = this.composer.planGestureEvents(
      type,
      detail,
      musicalCtx,
      derived,
      this.ctx.currentTime,
    );

    this.lastGesture = label;
    for (const ev of events) {
      this.renderEvent(ev);
    }
    this.emitSnapshot(true);
  }

  getAnalyserData(freqOut?: Uint8Array, timeOut?: Uint8Array): boolean {
    const active =
      this.enabled &&
      this.analyser !== null &&
      this.ctx !== null &&
      this.ctx.state === 'running';

    if (!active || !this.analyser) {
      if (freqOut) freqOut.fill(0);
      if (timeOut) timeOut.fill(128);
      return false;
    }

    if (freqOut) {
      this.analyser.getByteFrequencyData(freqOut as Uint8Array<ArrayBuffer>);
    }
    if (timeOut) {
      this.analyser.getByteTimeDomainData(timeOut as Uint8Array<ArrayBuffer>);
    }
    return true;
  }

  getLiveSnapshot(): ScoreLiveSnapshot {
    const derived = this.lastDerived ?? this.composer.deriveMusicalState(this.buildMusicalContext());
    const running = this.enabled && this.ctx !== null && this.ctx.state === 'running';
    const droneVoices = running && this.drone ? this.drone.getActiveVoiceCount() : 0;
    const totalVoices = running ? droneVoices + this.transientVoices : 0;

    return {
      rootNoteName: derived.profile.rootNoteName,
      rootHz: derived.profile.rootHz,
      modeName: derived.mode.name,
      roomSpace: derived.room.label,
      harmonicTension: Math.round(derived.harmonicTension * 1000) / 1000,
      stochasticDensity: running ? derived.stochasticDensity : 0,
      activeVoices: totalVoices,
      loopPhases: this.composer.getLoopPhases(),
      workletActive: Boolean(this.textureBus?.workletActive),
      contextState: this.ctx ? this.ctx.state : 'uninitialized',
      schedulerRunning: this.schedulerRunning,
      lastGesture: this.lastGesture,
    };
  }

  getDebugMetrics(): AudioDebugMetrics {
    const contextCreated = this.ctx !== null;
    const contextState = this.ctx ? this.ctx.state : 'uninitialized';
    const running = this.enabled && this.ctx !== null && this.ctx.state === 'running';
    const droneVoices = running && this.drone ? this.drone.getActiveVoiceCount() : 0;
    const activeVoices = running ? droneVoices + this.transientVoices : 0;

    let rms = 0;
    let fftEnergy = 0;

    if (running && this.analyser && this.scratchTimeFloat && this.scratchFreq) {
      this.analyser.getFloatTimeDomainData(this.scratchTimeFloat);
      let sumSq = 0;
      for (let i = 0; i < this.scratchTimeFloat.length; i++) {
        const s = this.scratchTimeFloat[i];
        sumSq += s * s;
      }
      rms = Math.round(Math.sqrt(sumSq / this.scratchTimeFloat.length) * 100000) / 100000;

      this.analyser.getByteFrequencyData(this.scratchFreq);
      let binSum = 0;
      for (let i = 0; i < this.scratchFreq.length; i++) {
        binSum += this.scratchFreq[i];
      }
      fftEnergy =
        Math.round((binSum / (this.scratchFreq.length * 255)) * 100000) / 100000;
    }

    return {
      contextCreated,
      contextState,
      schedulerRunning: this.schedulerRunning,
      activeVoices,
      workletActive: Boolean(this.textureBus?.workletActive),
      rms,
      fftEnergy,
    };
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.disposed = true;
    this.enabled = false;
    this.stopScheduler();
    this.clearSuspendTimer();

    if (this.unsubscribeApp) {
      this.unsubscribeApp();
      this.unsubscribeApp = null;
    }

    this.drone?.dispose();
    this.textureBus?.dispose();

    const nodes: Array<AudioNode | null> = [
      this.voiceBus,
      this.dryGain,
      this.reverbSend,
      this.convolverA,
      this.convolverB,
      this.convolverGainA,
      this.convolverGainB,
      this.delaySend,
      this.delayL,
      this.delayR,
      this.delayFilterL,
      this.delayFilterR,
      this.delayFeedback,
      this.delayMerger,
      this.delayWetGain,
      this.masterFilter,
      this.saturator,
      this.compressor,
      this.masterGain,
      this.analyser,
    ];
    for (const node of nodes) {
      try {
        node?.disconnect();
      } catch {
        // Ignore disconnect on torn-down node
      }
    }

    this.irCache.clear();
    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        await this.ctx.close();
      } catch {
        // Ignore close error
      }
    }
    this.ctx = null;
    this.graphReady = false;
  }

  // -------------------------------------------------------------------------
  // Lazy Audio Graph Initialization
  // -------------------------------------------------------------------------

  private async ensureGraphInitialized(): Promise<void> {
    if (this.graphReady) return;
    if (this.initPromise) {
      await this.initPromise;
      return;
    }

    this.initPromise = this.buildGraph();
    try {
      await this.initPromise;
    } catch (err) {
      this.initPromise = null;
      throw err;
    }
  }

  private async buildGraph(): Promise<void> {
    const ctx = createBrowserAudioContext();
    this.ctx = ctx;

    // 1. Source mixing bus
    const voiceBus = ctx.createGain();
    voiceBus.gain.value = 1.0;

    // 2. Dry path
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.72;

    // 3. Dual Convolver A/B Reverb Send for click-free architectural room crossfades
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.45;

    const convolverA = ctx.createConvolver();
    const convolverB = ctx.createConvolver();
    // IR channels are explicitly Parseval L2-energy-normalized (`targetL2 = 0.62`) in `ugens.ts`
    convolverA.normalize = false;
    convolverB.normalize = false;

    const convolverGainA = ctx.createGain();
    const convolverGainB = ctx.createGain();
    convolverGainA.gain.value = 1.0;
    convolverGainB.gain.value = 0.0;

    // 4. Asymmetric Stereo Ping-Pong Ambient Delay (0.43s L <-> 0.67s R)
    const delaySend = ctx.createGain();
    delaySend.gain.value = 0.24;

    const delayL = ctx.createDelay(2.0);
    delayL.delayTime.value = 0.43;

    const delayR = ctx.createDelay(2.0);
    delayR.delayTime.value = 0.67;

    const delayFilterL = ctx.createBiquadFilter();
    delayFilterL.type = 'lowpass';
    delayFilterL.frequency.value = 2400;
    delayFilterL.Q.value = 0.6;

    const delayFilterR = ctx.createBiquadFilter();
    delayFilterR.type = 'lowpass';
    delayFilterR.frequency.value = 2050;
    delayFilterR.Q.value = 0.6;

    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.42;

    const delayMerger = ctx.createChannelMerger(2);
    const delayWetGain = ctx.createGain();
    delayWetGain.gain.value = 0.36;

    // 5. Master Mastering Chain: Master LP -> Soft Tape WaveShaper -> Brickwall Compressor -> MasterGain -> Analyser
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 5600;
    masterFilter.Q.value = 0.65;

    const saturator = ctx.createWaveShaper();
    saturator.curve = createSoftTapeCurve(1024, 1.35);
    saturator.oversample = '2x';

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -8;
    compressor.knee.value = 12;
    compressor.ratio.value = 10;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.18;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.82;

    // Wire sends & returns
    voiceBus.connect(dryGain);
    voiceBus.connect(reverbSend);
    voiceBus.connect(delaySend);

    dryGain.connect(masterFilter);

    reverbSend.connect(convolverA);
    reverbSend.connect(convolverB);
    convolverA.connect(convolverGainA);
    convolverB.connect(convolverGainB);
    convolverGainA.connect(masterFilter);
    convolverGainB.connect(masterFilter);

    delaySend.connect(delayL);
    delayL.connect(delayFilterL);
    delayFilterL.connect(delayR);
    delayR.connect(delayFilterR);
    delayFilterR.connect(delayFeedback);
    delayFeedback.connect(delayL);

    delayFilterL.connect(delayMerger, 0, 0);
    delayFilterR.connect(delayMerger, 0, 1);
    delayMerger.connect(delayWetGain);
    delayWetGain.connect(masterFilter);

    masterFilter.connect(saturator);
    saturator.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    // 6. Instantiate continuous Just Intonation Drone UGen
    const initialCtx = this.buildMusicalContext();
    const initialDerived = this.composer.deriveMusicalState(initialCtx);
    const drone = new JustIntonationDroneUGen(ctx, initialDerived.profile.rootHz);
    drone.output.connect(voiceBus);

    // 7. Instantiate Blob-URL AudioWorkletProcessor (with automatic pink-noise fallback)
    const textureBus = await createTextureBus(ctx);
    textureBus.output.connect(voiceBus);

    // Store graph references
    this.voiceBus = voiceBus;
    this.dryGain = dryGain;
    this.reverbSend = reverbSend;
    this.convolverA = convolverA;
    this.convolverB = convolverB;
    this.convolverGainA = convolverGainA;
    this.convolverGainB = convolverGainB;

    this.delaySend = delaySend;
    this.delayL = delayL;
    this.delayR = delayR;
    this.delayFilterL = delayFilterL;
    this.delayFilterR = delayFilterR;
    this.delayFeedback = delayFeedback;
    this.delayMerger = delayMerger;
    this.delayWetGain = delayWetGain;

    this.masterFilter = masterFilter;
    this.saturator = saturator;
    this.compressor = compressor;
    this.masterGain = masterGain;
    this.analyser = analyser;

    this.drone = drone;
    this.textureBus = textureBus;

    this.scratchFreq = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.scratchTimeFloat = new Float32Array(
      new ArrayBuffer(analyser.fftSize * Float32Array.BYTES_PER_ELEMENT),
    );

    // Synthesize ONLY the active starting room IR lazily for near-instant enable
    this.loadRoomImpulse(initialDerived.room.id, initialDerived, true);
    this.graphReady = true;
  }

  // -------------------------------------------------------------------------
  // Continuous Parameter Modulation & Room IR Crossfade
  // -------------------------------------------------------------------------

  private buildMusicalContext(): MusicalContext {
    const app = getAppState();
    return {
      persona: app.persona,
      motherWorkMode: app.motherWorkMode,
      activeChapter: app.activeChapter,
      scrollProgress: app.scrollProgress,
      freeLookMode: app.freeLookMode,
      selectedAge: app.selectedAge,
      hudMetrics: app.hudMetrics,
      telemetry: this.telemetry,
      style: this.style,
      launchMenuOpen: app.launchMenuOpen,
    };
  }

  private applyContinuousState(immediate: boolean): DerivedMusicalState | null {
    if (!this.ctx || !this.graphReady) return null;

    const musicalCtx = this.buildMusicalContext();
    const derived = this.composer.deriveMusicalState(musicalCtx);
    this.lastDerived = derived;

    const now = this.ctx.currentTime;
    const tc = immediate ? 0.08 : 0.32;

    // 1. Update Just Intonation Drone + Married Family 4-voice orbitals
    const stereoTilt = Math.sin(this.telemetry.cameraYaw) * (musicalCtx.freeLookMode ? 0.85 : 0.35);
    this.drone?.update(
      {
        rootHz: derived.profile.rootHz,
        coreRatios: derived.profile.coreDroneRatios,
        familyRatios: derived.profile.familyOrbitalRatios,
        familyActive: derived.profile.isFamilyHousehold,
        tension: derived.harmonicTension,
        brightness: derived.profile.brightnessBias * 0.55 + derived.room.irBrightness * 0.45,
        stereoTilt,
        level: derived.droneLevel,
      },
      now,
      tc,
    );

    // 2. Update AudioWorklet / Fallback atmospheric texture bus
    this.textureBus?.setParameters(
      derived.textureDensity,
      derived.textureBrightness,
      derived.textureGain,
      now,
      tc,
    );

    // 3. Crossfade procedural room convolution IR if chapter room changed
    if (this.activeRoomId !== derived.room.id) {
      this.loadRoomImpulse(derived.room.id, derived, immediate);
    }

    // 4. Smoothly adjust Reverb Send, Stereo Ping-Pong Delay, & Master Filter
    const freeLookWetBoost = musicalCtx.freeLookMode ? 0.08 : 0;
    const styleWetFactor =
      this.style === 'deep-drone' ? 1.15 : this.style === 'stochastic-experimental' ? 0.95 : 1.0;

    this.reverbSend?.gain.setTargetAtTime(
      clamp((derived.room.wetMix + freeLookWetBoost) * styleWetFactor, 0.18, 0.82),
      now,
      tc,
    );

    this.delaySend?.gain.setTargetAtTime(
      clamp(derived.room.delaySend + (musicalCtx.freeLookMode ? 0.08 : 0), 0.12, 0.52),
      now,
      tc,
    );

    this.delayFeedback?.gain.setTargetAtTime(
      clamp(0.34 + derived.room.wetMix * 0.24, 0.28, 0.54),
      now,
      0.5,
    );

    // Subtle binaural spatial widening in Free-Look mode via gentle delay asymmetry shift
    this.delayL?.delayTime.setTargetAtTime(musicalCtx.freeLookMode ? 0.47 : 0.43, now, 0.6);
    this.delayR?.delayTime.setTargetAtTime(musicalCtx.freeLookMode ? 0.73 : 0.67, now, 0.6);

    const filterTarget = clamp(
      derived.room.masterFilterHz *
        (this.style === 'deep-drone' ? 0.72 : 1.0) *
        (1 - derived.harmonicTension * 0.12) +
        (musicalCtx.freeLookMode ? 900 : 0),
      1800,
      11000,
    );
    this.masterFilter?.frequency.setTargetAtTime(filterTarget, now, tc);

    return derived;
  }

  private loadRoomImpulse(
    roomId: RoomSpaceId,
    derived: DerivedMusicalState,
    immediate: boolean,
  ): void {
    if (
      !this.ctx ||
      !this.convolverA ||
      !this.convolverB ||
      !this.convolverGainA ||
      !this.convolverGainB
    ) {
      return;
    }

    let ir = this.irCache.get(roomId);
    if (!ir) {
      ir = createAlgorithmicImpulseResponse(
        this.ctx,
        derived.room.irDuration,
        derived.room.irDecay,
        derived.room.irBrightness,
        derived.room.irPreDelay,
      );
      this.irCache.set(roomId, ir);
    }

    const now = this.ctx.currentTime;
    this.activeRoomId = roomId;

    if (immediate) {
      this.activeConvolverSlot = 'A';
      this.convolverA.buffer = ir;
      this.convolverGainA.gain.setValueAtTime(1.0, now);
      this.convolverGainB.gain.setValueAtTime(0.0, now);
      return;
    }

    // Load new IR into the silent convolver slot, then smoothly crossfade (~1.4s)
    const nextSlot: 'A' | 'B' = this.activeConvolverSlot === 'A' ? 'B' : 'A';
    const targetConv = nextSlot === 'A' ? this.convolverA : this.convolverB;
    const targetGain = nextSlot === 'A' ? this.convolverGainA : this.convolverGainB;
    const prevGain = nextSlot === 'A' ? this.convolverGainB : this.convolverGainA;

    targetConv.buffer = ir;
    targetGain.gain.setTargetAtTime(1.0, now, 0.45);
    prevGain.gain.setTargetAtTime(0.0, now, 0.45);
    this.activeConvolverSlot = nextSlot;
  }

  // -------------------------------------------------------------------------
  // Sample-Accurate Lookahead Scheduler (25ms tick, 120ms lookahead)
  // -------------------------------------------------------------------------

  private startScheduler(): void {
    if (this.schedulerRunning || !this.enabled || this.disposed) return;
    this.schedulerRunning = true;
    this.schedulerTimer = window.setInterval(() => {
      this.schedulerTick();
    }, LOOKAHEAD_INTERVAL_MS);
  }

  private stopScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.schedulerRunning = false;
  }

  private clearSuspendTimer(): void {
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
  }

  private schedulerTick(): void {
    if (!this.enabled || this.disposed || !this.ctx || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const windowStart = Math.max(now, this.lastScheduledUntil);
    const windowEnd = now + SCHEDULE_AHEAD_SEC;

    if (windowEnd > windowStart) {
      const musicalCtx = this.buildMusicalContext();
      const derived = this.lastDerived ?? this.composer.deriveMusicalState(musicalCtx);
      const events = this.composer.scheduleWindow(windowStart, windowEnd, musicalCtx, derived);

      for (const ev of events) {
        this.renderEvent(ev);
      }

      this.lastScheduledUntil = windowEnd;
    }

    // Throttle UI snapshot updates (~8 Hz) strictly inside the active scheduler tick
    const perfNow = performance.now();
    if (perfNow - this.lastSnapshotEmitMs >= SNAPSHOT_THROTTLE_MS) {
      this.emitSnapshot(false);
    }
  }

  private renderEvent(ev: ScheduledSoundEvent): void {
    if (!this.ctx || !this.voiceBus) return;

    // Enforce translucent polyphony ceiling (always permit delicate gestures/pulses if just under cap)
    if (this.transientVoices >= MAX_TRANSIENT_VOICES) {
      return;
    }

    const safeTime = Math.max(this.ctx.currentTime + 0.004, ev.time);
    this.transientVoices++;
    const onVoiceEnd = () => {
      this.transientVoices = Math.max(0, this.transientVoices - 1);
    };

    switch (ev.kind) {
      case 'fm-bell':
        triggerFMGlassBell(this.ctx, this.voiceBus, safeTime, ev.freq, {
          ratio: ev.ratio,
          modIndex: ev.modIndex,
          duration: ev.duration,
          gain: ev.gain,
          pan: ev.pan,
          beatHz: ev.beatHz,
          onVoiceEnd,
        });
        break;

      case 'karplus-pluck':
        triggerKarplusStrongPluck(this.ctx, this.voiceBus, safeTime, ev.freq, {
          decaySec: ev.decaySec,
          brightness: ev.brightness,
          gain: ev.gain,
          pan: ev.pan,
          onVoiceEnd,
        });
        break;

      case 'spectral-breath':
        triggerSpectralBreathPad(this.ctx, this.voiceBus, safeTime, ev.freqs, {
          attackSec: ev.attackSec,
          holdSec: ev.holdSec,
          releaseSec: ev.releaseSec,
          tilt: ev.tilt,
          gain: ev.gain,
          pan: ev.pan,
          onVoiceEnd,
        });
        break;

      case 'euclidean-pulse':
        triggerEuclideanMicroPulse(
          this.ctx,
          this.voiceBus,
          safeTime,
          ev.freq,
          ev.pan,
          ev.intensity,
          onVoiceEnd,
        );
        break;
    }
  }

  private emitSnapshot(force: boolean): void {
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && perfNow - this.lastSnapshotEmitMs < SNAPSHOT_THROTTLE_MS) {
      return;
    }
    this.lastSnapshotEmitMs = perfNow;
    this.onSnapshot(this.getLiveSnapshot());
  }
}

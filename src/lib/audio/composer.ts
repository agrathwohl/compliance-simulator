/**
 * Non-linear aleatoric conductor (`AleatoricComposer`) unifying:
 *
 * 1. **4 Eno-style incommensurate coprime tape loops** (`7.3s`, `11.1s`, `13.7s`, `17.9s`)
 *    driven by L-System motif contours + row-stochastic Markov pitch transitions.
 * 2. **Xenakis Poisson stochastic event scheduler** (`-Math.log(1 - Math.random()) / lambda`)
 *    emitting sparse FM glass bells, Karplus-Strong physical-modeling strings,
 *    and additive spectral breath pads.
 * 3. **Asymmetrical Bjorklund Euclidean poly-pulse** (`E(5,13)` + `E(7,19)`)
 *    surfacing delicately ONLY under high Shadow Admin / Office overload
 *    (`mentalLoadPct > 55%` or `insolvent === true`) — and silenced completely in
 *    `deep-drone` style or when `triageRelief > 0.65` in Act VII Escape Hatch.
 * 4. **Musical gesture planner** translating user interactions into subtle
 *    Just Intonation reactions.
 */

import type { ChapterId, HudMetrics, MotherWorkMode, PersonaId } from '@/types';
import {
  CHAPTER_ROOM_MAP,
  ENO_LOOP_LSYSTEMS,
  EXTENDED_SPECTRAL_RATIOS,
  JI_CORE_RATIOS,
  PERSONA_TUNING_PROFILES,
  ROOM_ACOUSTIC_PROFILES,
  bjorklund,
  expandLSystem,
  ratioToHz,
  rotatePattern,
  sampleMarkovStep,
  selectModeForContext,
  type ModeDefinition,
  type PersonaTuningProfile,
  type RoomAcousticProfile,
} from './scales';
import type {
  GestureDetail,
  GestureEventType,
  ReactiveTelemetry,
  ScoreStyle,
} from './types';

// ---------------------------------------------------------------------------
// Composer Context & Derived Musical Parameters
// ---------------------------------------------------------------------------

export interface MusicalContext {
  persona: PersonaId;
  motherWorkMode: MotherWorkMode;
  activeChapter: ChapterId;
  scrollProgress: number;
  freeLookMode: boolean;
  selectedAge: number;
  hudMetrics: HudMetrics;
  telemetry: ReactiveTelemetry;
  style: ScoreStyle;
  launchMenuOpen: boolean;
}

export interface DerivedMusicalState {
  profile: PersonaTuningProfile;
  mode: ModeDefinition;
  room: RoomAcousticProfile;
  harmonicTension: number; // 0..1
  stochasticDensity: number; // Poisson lambda (events/sec)
  euclideanIntensity: number; // 0..1
  droneLevel: number; // 0..1
  textureDensity: number; // 0..1
  textureBrightness: number; // 0..1
  textureGain: number; // 0..1
  stereoWidth: number; // 0.4..1.0
  partTimeCounterActive: boolean;
}

// ---------------------------------------------------------------------------
// Abstract Scheduled Sound Events (rendered by `scoreEngine.ts` via `ugens.ts`)
// ---------------------------------------------------------------------------

export type ScheduledSoundEvent =
  | {
      kind: 'fm-bell';
      time: number;
      freq: number;
      ratio: number;
      modIndex: number;
      duration: number;
      gain: number;
      pan: number;
      beatHz?: number;
    }
  | {
      kind: 'karplus-pluck';
      time: number;
      freq: number;
      decaySec: number;
      brightness: number;
      gain: number;
      pan: number;
    }
  | {
      kind: 'spectral-breath';
      time: number;
      freqs: number[];
      attackSec: number;
      holdSec: number;
      releaseSec: number;
      tilt: number;
      gain: number;
      pan: number;
    }
  | {
      kind: 'euclidean-pulse';
      time: number;
      freq: number;
      pan: number;
      intensity: number;
    };

// ---------------------------------------------------------------------------
// Internal Tape Loop State
// ---------------------------------------------------------------------------

interface EnoTapeLoop {
  readonly index: number;
  readonly periodSec: number;
  readonly motif: string;
  readonly slotCount: number;
  /** Number of slots elapsed since clock anchor; monotonic while running. */
  nextSlotTime: number;
  slotCursor: number;
  degreeCursor: number;
  lastCycleStart: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

// ---------------------------------------------------------------------------
// AleatoricComposer Class
// ---------------------------------------------------------------------------

export class AleatoricComposer {
  private readonly loops: EnoTapeLoop[];
  private readonly euclidA: number[];
  private readonly euclidB: number[];

  private clockOrigin = 0;
  private initialized = false;

  // Xenakis Poisson event clock & Markov state
  private nextPoissonTime = 0;
  private poissonDegree = 0;

  // Asymmetrical Euclidean poly-pulse clock
  private nextEuclidATime = 0;
  private euclidACursor = 0;
  private nextEuclidBTime = 0;
  private euclidBCursor = 0;

  // Cached loop phases `[0..1)` for UI snapshot
  private currentLoopPhases: number[] = [0, 0, 0, 0];

  constructor() {
    this.loops = ENO_LOOP_LSYSTEMS.map((spec, index) => {
      const motif = expandLSystem(spec.axiom, spec.rules, spec.iterations, 64);
      // 3 to 5 trigger slots per coprime tape period keep phrasing spacious and meditative
      const slotCount = index === 2 ? 2 : index === 3 ? 3 : 4;
      return {
        index,
        periodSec: spec.periodSec,
        motif,
        slotCount,
        nextSlotTime: 0,
        slotCursor: 0,
        degreeCursor: index % 5,
        lastCycleStart: 0,
      };
    });

    // Asymmetrical coprime Euclidean patterns: E(5, 13) & rotated E(7, 19)
    this.euclidA = bjorklund(5, 13);
    this.euclidB = rotatePattern(bjorklund(7, 19), 4);
  }

  /**
   * Resets or anchors all internal clocks smoothly to `now` (e.g. on initial
   * enable or seamless resume after `AudioContext.suspend()`).
   */
  syncClock(now: number): void {
    if (!this.initialized) {
      this.initialized = true;
      this.clockOrigin = now;
      for (let i = 0; i < this.loops.length; i++) {
        const loop = this.loops[i];
        // Stagger initial loop entries organically so the piece blooms rather than slams in
        const stagger = 0.65 + i * 1.45;
        loop.lastCycleStart = now - i * 2.1;
        loop.nextSlotTime = now + stagger;
      }
      this.nextPoissonTime = now + 1.1;
      this.nextEuclidATime = now + 0.5;
      this.nextEuclidBTime = now + 0.78;
      return;
    }

    // On resume after pause/suspend, re-anchor any overdue timers strictly to `now`
    // so there is NEVER a burst/catch-up storm of missed events!
    for (const loop of this.loops) {
      if (loop.nextSlotTime < now) {
        loop.nextSlotTime = now + 0.35 + loop.index * 0.4;
      }
    }
    if (this.nextPoissonTime < now) {
      this.nextPoissonTime = now + 0.6;
    }
    if (this.nextEuclidATime < now) {
      this.nextEuclidATime = now + 0.25;
    }
    if (this.nextEuclidBTime < now) {
      this.nextEuclidBTime = now + 0.4;
    }
  }

  /**
   * Computes continuous derived musical parameters from current app + telemetry state.
   */
  deriveMusicalState(ctx: MusicalContext): DerivedMusicalState {
    const profile = PERSONA_TUNING_PROFILES[ctx.persona];
    const roomId = CHAPTER_ROOM_MAP[ctx.activeChapter] ?? 'bedroom';
    const room = ROOM_ACOUSTIC_PROFILES[roomId];

    const mentalNorm = clamp(ctx.hudMetrics.mentalLoadPct / 100, 0, 1);
    const finStress = clamp(ctx.telemetry.financialStress, 0, 1);
    const triageRelief = clamp(ctx.telemetry.triageRelief, 0, 1);
    const insolventBoost = ctx.telemetry.insolvent ? 0.28 : 0;

    // Subtle biological-clock tension contour peaking around ages 45, 50, 55
    const ageMilestoneProximity = Math.max(
      Math.exp(-Math.pow((ctx.selectedAge - 45) / 2.2, 2)) * 0.08,
      Math.exp(-Math.pow((ctx.selectedAge - 50) / 2.2, 2)) * 0.1,
      Math.exp(-Math.pow((ctx.selectedAge - 55) / 2.2, 2)) * 0.11,
    );

    const partTimeCounterActive =
      (ctx.persona === 'married-mother' || ctx.persona === 'married-father') &&
      ctx.motherWorkMode === 'part-time';

    const partTimeTensionBoost =
      ctx.persona === 'married-mother' && ctx.motherWorkMode === 'part-time' ? 0.08 : 0;

    let rawTension =
      mentalNorm * 0.42 +
      finStress * 0.3 +
      insolventBoost +
      ageMilestoneProximity +
      partTimeTensionBoost -
      triageRelief * 0.46;

    if (ctx.launchMenuOpen) {
      // Calm, expectant harmonic threshold while choosing a household role
      rawTension *= 0.45;
    }

    if (ctx.style === 'deep-drone') {
      rawTension *= 0.72;
    } else if (ctx.style === 'stochastic-experimental') {
      rawTension = clamp(rawTension * 1.14 + 0.08, 0, 1);
    }

    const harmonicTension = clamp(rawTension, 0.04, 1);
    const mode = selectModeForContext(
      harmonicTension,
      ctx.telemetry.insolvent,
      triageRelief,
      ctx.activeChapter,
    );

    // Xenakis Poisson rate (events/sec)
    const speedLift = clamp(ctx.telemetry.cameraSpeed, 0, 1.5) * 0.16;
    let stochasticDensity = 0.24 + harmonicTension * 0.38 + speedLift;

    if (ctx.style === 'deep-drone') {
      stochasticDensity = 0.09 + harmonicTension * 0.12 + speedLift * 0.35;
    } else if (ctx.style === 'stochastic-experimental') {
      stochasticDensity = 0.46 + harmonicTension * 0.72 + speedLift * 0.85;
    }
    if (ctx.launchMenuOpen) {
      stochasticDensity *= 0.62;
    }
    if (partTimeCounterActive) {
      stochasticDensity *= 1.12;
    }

    // Asymmetrical Euclidean micro-pulse intensity:
    // Completely muted in `deep-drone` style OR when `triageRelief > 0.65` in Act VII!
    let euclideanIntensity = 0;
    const isAct7Relieved = ctx.activeChapter === 'act-7-survival' && triageRelief > 0.65;
    if (ctx.style !== 'deep-drone' && !isAct7Relieved && !ctx.launchMenuOpen) {
      if (ctx.telemetry.insolvent) {
        euclideanIntensity = 0.72 + harmonicTension * 0.28;
      } else if (ctx.hudMetrics.mentalLoadPct > 55) {
        const overloadNorm = clamp((ctx.hudMetrics.mentalLoadPct - 55) / 45, 0, 1);
        euclideanIntensity = 0.22 + overloadNorm * 0.68;
      } else if (
        ctx.persona === 'married-mother' &&
        ctx.motherWorkMode === 'part-time' &&
        ctx.hudMetrics.mentalLoadPct > 42
      ) {
        // Subtle domestic + W-2 part-time counter-rhythm
        euclideanIntensity = 0.26;
      }

      if (ctx.style === 'stochastic-experimental' && euclideanIntensity > 0) {
        euclideanIntensity = Math.min(1, euclideanIntensity * 1.2);
      }
      // Smoothly attenuate as triage relief approaches 0.65
      if (triageRelief > 0.25) {
        euclideanIntensity *= clamp(1 - (triageRelief - 0.25) / 0.45, 0, 1);
      }
    }

    const droneLevel =
      ctx.style === 'deep-drone'
        ? 0.48
        : ctx.style === 'stochastic-experimental'
          ? 0.26
          : 0.36;

    const textureDensity = clamp(
      0.2 +
        harmonicTension * 0.45 +
        (ctx.freeLookMode ? 0.14 : 0) +
        clamp(ctx.telemetry.cameraSpeed, 0, 1) * 0.18 +
        (ctx.style === 'stochastic-experimental' ? 0.16 : 0),
      0.08,
      1,
    );

    const textureBrightness = clamp(
      room.irBrightness * 0.62 +
        profile.brightnessBias * 0.25 +
        (ctx.freeLookMode ? 0.12 : 0) -
        (ctx.style === 'deep-drone' ? 0.16 : 0),
      0.12,
      0.95,
    );

    const textureGain =
      ctx.style === 'deep-drone'
        ? 0.18
        : ctx.style === 'stochastic-experimental'
          ? 0.22
          : 0.16;

    const stereoWidth = ctx.freeLookMode ? 0.96 : 0.68;

    return {
      profile,
      mode,
      room,
      harmonicTension,
      stochasticDensity: Math.round(stochasticDensity * 100) / 100,
      euclideanIntensity,
      droneLevel,
      textureDensity,
      textureBrightness,
      textureGain,
      stereoWidth,
      partTimeCounterActive,
    };
  }

  /**
   * Advances all generative layers across `[windowStart, windowEnd)` in Web Audio
   * clock time and returns all scheduled sound events for this lookahead slice.
   */
  scheduleWindow(
    windowStart: number,
    windowEnd: number,
    ctx: MusicalContext,
    derived: DerivedMusicalState,
  ): ScheduledSoundEvent[] {
    if (!this.initialized) {
      this.syncClock(windowStart);
    }

    const events: ScheduledSoundEvent[] = [];

    // Update normalized phases `[0..1)` for all 4 coprime Eno loops
    const elapsed = Math.max(0, windowStart - this.clockOrigin);
    for (let i = 0; i < this.loops.length; i++) {
      const loop = this.loops[i];
      this.currentLoopPhases[i] = ((elapsed % loop.periodSec) + loop.periodSec) % loop.periodSec / loop.periodSec;
    }

    // 1. Schedule 4 Eno-style incommensurate coprime tape loops
    for (const loop of this.loops) {
      const slotInterval = loop.periodSec / loop.slotCount;
      let guard = 0;
      while (loop.nextSlotTime < windowEnd && guard < 4) {
        guard++;
        const eventTime = Math.max(windowStart, loop.nextSlotTime);
        const symbol = loop.motif[loop.slotCursor % loop.motif.length];
        loop.slotCursor = (loop.slotCursor + 1) % loop.motif.length;

        // Slight organic micro-timing humanization (±28ms)
        const jitter = (Math.random() - 0.5) * 0.056;
        loop.nextSlotTime += slotInterval + jitter;

        const loopEvent = this.realizeTapeLoopSymbol(loop, symbol, eventTime, ctx, derived);
        if (loopEvent) {
          events.push(loopEvent);
        }
      }
    }

    // 2. Schedule Xenakis Poisson stochastic event cloud
    let poissonGuard = 0;
    while (this.nextPoissonTime < windowEnd && poissonGuard < 4) {
      poissonGuard++;
      const eventTime = Math.max(windowStart, this.nextPoissonTime);

      // Exact exponential inter-arrival time: -ln(1 - U) / lambda
      const u = Math.min(0.999999, Math.random());
      const lambda = Math.max(0.06, derived.stochasticDensity);
      const dt = clamp(-Math.log(1 - u) / lambda, 0.22, 13.5);
      this.nextPoissonTime += dt;

      const stochasticEvent = this.realizePoissonEvent(eventTime, ctx, derived);
      if (stochasticEvent) {
        events.push(stochasticEvent);
      }
    }

    // 3. Schedule Asymmetrical Bjorklund Euclidean poly-pulse (E(5,13) & E(7,19))
    const stepA = 0.41 - derived.harmonicTension * 0.08; // ~330–410ms meditative telemetry step
    const stepB = 0.53 - derived.harmonicTension * 0.09; // Incommensurate 2nd pulse rate

    let euclidGuard = 0;
    while (this.nextEuclidATime < windowEnd && euclidGuard < 4) {
      euclidGuard++;
      const eventTime = Math.max(windowStart, this.nextEuclidATime);
      const hit = this.euclidA[this.euclidACursor % this.euclidA.length];
      this.euclidACursor = (this.euclidACursor + 1) % this.euclidA.length;
      this.nextEuclidATime += stepA;

      if (hit === 1 && derived.euclideanIntensity > 0.02) {
        const ratio = derived.mode.ratios[this.euclidACursor % derived.mode.ratios.length];
        const freq = ratioToHz(derived.profile.rootHz, ratio, 4);
        const pan = ((this.euclidACursor % 5) / 4 - 0.5) * 1.1 * derived.stereoWidth;
        events.push({
          kind: 'euclidean-pulse',
          time: eventTime,
          freq,
          pan: clamp(pan, -0.85, 0.85),
          intensity: derived.euclideanIntensity,
        });
      }
    }

    let euclidBGuard = 0;
    while (this.nextEuclidBTime < windowEnd && euclidBGuard < 4) {
      euclidBGuard++;
      const eventTime = Math.max(windowStart, this.nextEuclidBTime);
      const hit = this.euclidB[this.euclidBCursor % this.euclidB.length];
      this.euclidBCursor = (this.euclidBCursor + 1) % this.euclidB.length;
      this.nextEuclidBTime += stepB;

      // Second counter-rhythm (E(7,19)) surfaces during intense overload, insolvency, or Married Mother part-time juggle
      const secondaryThreshold = derived.partTimeCounterActive ? 0.2 : 0.45;
      if (hit === 1 && derived.euclideanIntensity > secondaryThreshold) {
        const ratio =
          derived.mode.ratios[(this.euclidBCursor * 3) % derived.mode.ratios.length];
        const freq = ratioToHz(derived.profile.rootHz, ratio, 3) * 1.5;
        const pan = (0.5 - (this.euclidBCursor % 7) / 6) * 1.2 * derived.stereoWidth;
        events.push({
          kind: 'euclidean-pulse',
          time: eventTime,
          freq,
          pan: clamp(pan, -0.85, 0.85),
          intensity: derived.euclideanIntensity * 0.76,
        });
      }
    }

    return events;
  }

  getLoopPhases(): number[] {
    return this.currentLoopPhases.map((p) => Math.round(p * 1000) / 1000);
  }

  /**
   * Generates subtle, harmonically aligned Just Intonation musical gestures
   * in response to interactive user events.
   */
  planGestureEvents(
    type: GestureEventType,
    detail: GestureDetail,
    ctx: MusicalContext,
    derived: DerivedMusicalState,
    now: number,
  ): { events: ScheduledSoundEvent[]; label: string } {
    const root = derived.profile.rootHz;
    const mode = derived.mode;
    const width = derived.stereoWidth;

    switch (type) {
      case 'tool-swap': {
        const slot =
          typeof detail === 'number'
            ? clamp(Math.round(detail), 1, 6)
            : typeof detail === 'object' && detail && typeof detail.slot === 'number'
              ? clamp(Math.round(detail.slot), 1, 6)
              : 1;
        const toolRatios = [
          JI_CORE_RATIOS.unison.ratio,
          JI_CORE_RATIOS.majorSecond.ratio,
          JI_CORE_RATIOS.majorThird.ratio,
          JI_CORE_RATIOS.perfectFourth.ratio,
          JI_CORE_RATIOS.perfectFifth.ratio,
          JI_CORE_RATIOS.majorSixth.ratio,
        ];
        const r = toolRatios[slot - 1] ?? 1;
        const pan = ((slot - 3.5) / 3) * 0.55 * width;
        return {
          label: `Tool [${slot}] resonance`,
          events: [
            {
              kind: 'karplus-pluck',
              time: now + 0.008,
              freq: ratioToHz(root, r, 1),
              decaySec: 1.5,
              brightness: 0.58,
              gain: 0.11,
              pan,
            },
            {
              kind: 'euclidean-pulse',
              time: now + 0.01,
              freq: ratioToHz(root, r, 4),
              pan: -pan * 0.5,
              intensity: 0.55,
            },
          ],
        };
      }

      case 'citation-open': {
        // Delicate ascending 3-note crystalline FM glass arpeggio
        const triad = [mode.ratios[0], mode.ratios[4] ?? 1.5, mode.ratios[6] ?? 15 / 8];
        return {
          label: 'Citation glass arpeggio',
          events: triad.map((r, idx) => ({
            kind: 'fm-bell',
            time: now + 0.01 + idx * 0.068,
            freq: ratioToHz(root, r, idx === 2 ? 3 : 2),
            ratio: 1.41421356,
            modIndex: 1.8 - idx * 0.3,
            duration: 2.2 + idx * 0.55,
            gain: 0.055 - idx * 0.006,
            pan: (-0.35 + idx * 0.35) * width,
            beatHz: 0.25,
          })),
        };
      }

      case 'hotspot-inspect': {
        const r1 = mode.ratios[2] ?? 5 / 4;
        const r2 = mode.ratios[4] ?? 3 / 2;
        return {
          label: 'Hotspot harmonic inspect',
          events: [
            {
              kind: 'fm-bell',
              time: now + 0.01,
              freq: ratioToHz(root, r1, 2),
              ratio: 2.756,
              modIndex: 1.4,
              duration: 2.4,
              gain: 0.06,
              pan: -0.22 * width,
            },
            {
              kind: 'karplus-pluck',
              time: now + 0.055,
              freq: ratioToHz(root, r2, 1),
              decaySec: 2.1,
              brightness: 0.62,
              gain: 0.09,
              pan: 0.24 * width,
            },
          ],
        };
      }

      case 'age-milestone': {
        const ageVal =
          typeof detail === 'number'
            ? detail
            : typeof detail === 'object' && detail && typeof detail.age === 'number'
              ? detail.age
              : ctx.selectedAge;
        const octave = ageVal >= 55 ? 1 : 2;
        const milestoneRatio =
          ageVal >= 55
            ? JI_CORE_RATIOS.septimalSeventh.ratio
            : ageVal >= 50
              ? JI_CORE_RATIOS.perfectFifth.ratio
              : JI_CORE_RATIOS.majorThird.ratio;
        return {
          label: `Age ${ageVal} milestone bell`,
          events: [
            {
              kind: 'fm-bell',
              time: now + 0.012,
              freq: ratioToHz(root, milestoneRatio, octave),
              ratio: 2.756,
              modIndex: 2.4,
              duration: 5.2,
              gain: 0.088,
              pan: 0.08,
              beatHz: 0.42,
            },
            {
              kind: 'spectral-breath',
              time: now + 0.04,
              freqs: [ratioToHz(root, 1, 1), ratioToHz(root, 1.5, 1), ratioToHz(root, milestoneRatio, 2)],
              attackSec: 1.2,
              holdSec: 0.8,
              releaseSec: 3.4,
              tilt: 1.35,
              gain: 0.065,
              pan: -0.15,
            },
          ],
        };
      }

      case 'contradiction-toggle': {
        // Beating agency collision: tritone 45/32 rubbing gently against perfect fifth 3/2
        return {
          label: 'Agency contradiction beating',
          events: [
            {
              kind: 'fm-bell',
              time: now + 0.01,
              freq: ratioToHz(root, JI_CORE_RATIOS.tritone.ratio, 2),
              ratio: 3.14159265,
              modIndex: 2.8,
              duration: 3.2,
              gain: 0.062,
              pan: -0.52 * width,
            },
            {
              kind: 'fm-bell',
              time: now + 0.05,
              freq: ratioToHz(root, JI_CORE_RATIOS.perfectFifth.ratio, 2),
              ratio: 1.41421356,
              modIndex: 1.9,
              duration: 3.4,
              gain: 0.062,
              pan: 0.52 * width,
            },
          ],
        };
      }

      case 'probability-toggle': {
        // Brief 4-grain Xenakis stochastic micro-constellation
        const ratios = [
          mode.ratios[0],
          EXTENDED_SPECTRAL_RATIOS.undecimalFourth.ratio,
          mode.ratios[4] ?? 1.5,
          EXTENDED_SPECTRAL_RATIOS.ninth.ratio,
        ];
        return {
          label: 'Probability cloud ripple',
          events: ratios.map((r, i) => ({
            kind: 'fm-bell',
            time: now + 0.01 + i * 0.048,
            freq: ratioToHz(root, r, 2 + (i % 2)),
            ratio: 1.41421356 + i * 0.35,
            modIndex: 2.1,
            duration: 1.9 + i * 0.3,
            gain: 0.044,
            pan: (i % 2 === 0 ? -0.45 : 0.45) * width,
          })),
        };
      }

      case 'role-deploy': {
        // Lush harmonic welcome tuned to the deployed household persona
        const chordRatios = derived.profile.isFamilyHousehold
          ? [1, derived.profile.coreDroneRatios[1], derived.profile.familyOrbitalRatios[0], 2]
          : [1, derived.profile.coreDroneRatios[1], 2];
        return {
          label: `Deploy ${derived.profile.rootNoteName} (${ctx.persona})`,
          events: [
            {
              kind: 'spectral-breath',
              time: now + 0.015,
              freqs: chordRatios.map((r) => ratioToHz(root, r, 1)),
              attackSec: 1.4,
              holdSec: 1.0,
              releaseSec: 3.8,
              tilt: 1.1,
              gain: 0.095,
              pan: 0,
            },
            {
              kind: 'fm-bell',
              time: now + 0.06,
              freq: ratioToHz(root, chordRatios[1], 2),
              ratio: 1.41421356,
              modIndex: 1.6,
              duration: 4.1,
              gain: 0.068,
              pan: 0.25 * width,
            },
          ],
        };
      }

      case 'freelook-toggle': {
        return {
          label: ctx.freeLookMode ? 'Free-look binaural open' : 'Guided rail focus',
          events: [
            {
              kind: 'spectral-breath',
              time: now + 0.01,
              freqs: [ratioToHz(root, 1, 2), ratioToHz(root, 1.5, 2), ratioToHz(root, 2, 2)],
              attackSec: 0.55,
              holdSec: 0.35,
              releaseSec: 2.1,
              tilt: 1.25,
              gain: 0.065,
              pan: ctx.freeLookMode ? 0.65 : -0.35,
            },
          ],
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // Internal Realization Helpers
  // -------------------------------------------------------------------------

  private realizeTapeLoopSymbol(
    loop: EnoTapeLoop,
    symbol: string,
    time: number,
    ctx: MusicalContext,
    derived: DerivedMusicalState,
  ): ScheduledSoundEvent | null {
    // `.` is an explicit silence/breath slot
    if (symbol === '.') return null;

    // In `deep-drone` style, dramatically thin out loops 0 & 1 so long pads & drone dominate
    if (ctx.style === 'deep-drone' && (loop.index === 0 || loop.index === 1) && Math.random() < 0.62) {
      return null;
    }

    const mode = derived.mode;
    const len = mode.ratios.length;

    // Combine L-System contour direction with row-stochastic Markov pitch step
    let nextDegree = sampleMarkovStep(mode.transitionMatrix, loop.degreeCursor);
    if (symbol === '+') {
      nextDegree = (nextDegree + 1) % len;
    } else if (symbol === '-') {
      nextDegree = (nextDegree + len - 1) % len;
    } else if (symbol === '^') {
      nextDegree = Math.min(len - 1, nextDegree + 2);
    } else if (symbol === 'v') {
      nextDegree = Math.max(0, nextDegree - 2);
    }
    loop.degreeCursor = nextDegree;

    const ratio = mode.ratios[nextDegree];
    const root = derived.profile.rootHz;
    const width = derived.stereoWidth;

    switch (loop.index) {
      case 0: {
        // 7.3s Tape Loop: Crystalline FM glass bell
        const octave = symbol === '^' ? 3 : 2;
        const fmRatios = derived.profile.fmRatios;
        const fmRatio = fmRatios[loop.slotCursor % fmRatios.length];
        return {
          kind: 'fm-bell',
          time,
          freq: ratioToHz(root, ratio, octave),
          ratio: fmRatio,
          modIndex: 1.25 + derived.harmonicTension * 1.9,
          duration: 3.4 + (1 - derived.harmonicTension) * 2.4,
          gain: 0.052 + (ctx.style === 'stochastic-experimental' ? 0.015 : 0),
          pan: clamp((-0.55 + (nextDegree / Math.max(1, len - 1)) * 1.1) * width, -0.9, 0.9),
          beatHz: 0.28,
        };
      }

      case 1: {
        // 11.1s Tape Loop: Karplus-Strong physical-modeling string
        const octave = symbol === 'v' ? 0 : 1;
        return {
          kind: 'karplus-pluck',
          time,
          freq: ratioToHz(root, ratio, octave),
          decaySec: 2.3 + (1 - derived.harmonicTension) * 1.6,
          brightness: clamp(derived.profile.brightnessBias * 0.8 + derived.room.irBrightness * 0.3, 0.2, 0.92),
          gain: 0.105,
          pan: clamp((0.45 - (nextDegree / Math.max(1, len - 1)) * 0.9) * width, -0.85, 0.85),
        };
      }

      case 2: {
        // 13.7s Tape Loop: Slow additive spectral breath pad swell
        const voicings = mode.breathVoicings;
        const voicing = voicings[loop.slotCursor % voicings.length];
        const freqs = voicing.map((degIdx, i) => {
          const r = mode.ratios[degIdx % len];
          return ratioToHz(root, r, i === 0 ? 1 : 2);
        });
        return {
          kind: 'spectral-breath',
          time,
          freqs,
          attackSec: 2.6 + (ctx.style === 'deep-drone' ? 1.4 : 0),
          holdSec: 1.4,
          releaseSec: 4.8 + (ctx.style === 'deep-drone' ? 1.8 : 0),
          tilt: 1.2 + (1 - derived.profile.brightnessBias) * 0.5,
          gain: ctx.style === 'deep-drone' ? 0.11 : 0.075,
          pan: clamp((Math.sin(loop.slotCursor * 1.3) * 0.45) * width, -0.75, 0.75),
        };
      }

      default: {
        // 17.9s Tape Loop: Deep counter-melody bell / family braided resonance
        const octave = derived.partTimeCounterActive && symbol === '^' ? 2 : 1;
        const usePluck = derived.partTimeCounterActive && loop.slotCursor % 2 === 0;
        if (usePluck) {
          return {
            kind: 'karplus-pluck',
            time,
            freq: ratioToHz(root, ratio, 1),
            decaySec: 3.1,
            brightness: 0.48,
            gain: 0.1,
            pan: clamp(-0.32 * width, -0.8, 0.8),
          };
        }
        return {
          kind: 'fm-bell',
          time,
          freq: ratioToHz(root, ratio, octave),
          ratio: derived.harmonicTension > 0.62 ? 3.14159265 : 2.756,
          modIndex: 1.1 + derived.harmonicTension * 1.5,
          duration: 5.4,
          gain: 0.06,
          pan: clamp(0.28 * width, -0.8, 0.8),
          beatHz: 0.36,
        };
      }
    }
  }

  private realizePoissonEvent(
    time: number,
    ctx: MusicalContext,
    derived: DerivedMusicalState,
  ): ScheduledSoundEvent | null {
    const mode = derived.mode;
    const root = derived.profile.rootHz;
    const width = derived.stereoWidth;

    // Advance Poisson pitch via active mode's Markov transition matrix
    this.poissonDegree = sampleMarkovStep(mode.transitionMatrix, this.poissonDegree);
    let ratio = mode.ratios[this.poissonDegree];

    // Under high experimental stochasticity or insolvency, occasionally pull extended spectral partials
    if (
      (ctx.style === 'stochastic-experimental' || ctx.telemetry.insolvent) &&
      Math.random() < 0.24
    ) {
      const extPool = [
        EXTENDED_SPECTRAL_RATIOS.undecimalFourth.ratio,
        EXTENDED_SPECTRAL_RATIOS.tridecimalSixth.ratio,
        EXTENDED_SPECTRAL_RATIOS.ninth.ratio,
        EXTENDED_SPECTRAL_RATIOS.septimalFourteenth.ratio,
      ];
      ratio = extPool[Math.floor(Math.random() * extPool.length)];
    }

    const roll = Math.random();
    const pan = clamp((Math.random() * 2 - 1) * 0.78 * width, -0.92, 0.92);

    // Style- and room-shaped voice probabilities
    const breathThreshold =
      ctx.style === 'deep-drone'
        ? 0.58
        : ctx.activeChapter === 'act-1-awakening' || ctx.activeChapter === 'act-6-radar'
          ? 0.34
          : 0.22;

    const pluckThreshold =
      breathThreshold +
      (ctx.activeChapter === 'act-2-kitchen' || ctx.activeChapter === 'act-3-gauntlet'
        ? 0.42
        : 0.32);

    if (roll < breathThreshold) {
      const voicing =
        mode.breathVoicings[Math.floor(Math.random() * mode.breathVoicings.length)];
      const freqs = voicing.map((idx, i) =>
        ratioToHz(root, mode.ratios[idx % mode.ratios.length], i < 2 ? 1 : 2),
      );
      return {
        kind: 'spectral-breath',
        time,
        freqs,
        attackSec: 2.0 + Math.random() * 2.2,
        holdSec: 0.8 + Math.random() * 1.0,
        releaseSec: 3.4 + Math.random() * 2.8,
        tilt: 1.15 + Math.random() * 0.45,
        gain: ctx.style === 'deep-drone' ? 0.085 : 0.06,
        pan: pan * 0.7,
      };
    }

    if (roll < pluckThreshold) {
      return {
        kind: 'karplus-pluck',
        time,
        freq: ratioToHz(root, ratio, Math.random() < 0.35 ? 0 : 1),
        decaySec: 1.8 + Math.random() * 2.2,
        brightness: clamp(
          0.32 + derived.room.irBrightness * 0.45 + (Math.random() - 0.5) * 0.2,
          0.18,
          0.92,
        ),
        gain: 0.075 + Math.random() * 0.045,
        pan,
      };
    }

    // Sparse Chowning FM glass bell
    const fmRatios = derived.profile.fmRatios;
    const fmRatio = fmRatios[Math.floor(Math.random() * fmRatios.length)];
    const octave = Math.random() < 0.32 ? 3 : 2;
    return {
      kind: 'fm-bell',
      time,
      freq: ratioToHz(root, ratio, octave),
      ratio: fmRatio,
      modIndex: 1.1 + derived.harmonicTension * 2.6 + Math.random() * 0.8,
      duration: 2.4 + Math.random() * 4.0,
      gain: 0.042 + Math.random() * 0.032,
      pan,
      beatHz: 0.2 + Math.random() * 0.35,
    };
  }
}

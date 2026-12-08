/**
 * Pure Just Intonation ratio tables, extended spectral partials, persona
 * fundamental tunings, modal tension subsets, first-order Markov transition
 * matrices, Bjorklund Euclidean rhythm generator, and L-System motif expander.
 *
 * Loaded lazily as part of the `scoreEngine` dynamic chunk (never imported at
 * page startup while audio is muted).
 */

import type { ChapterId, PersonaId } from '@/types';
import type { RoomSpaceId, TensionZoneId } from './types';

// ---------------------------------------------------------------------------
// Pure Just Intonation & Extended Spectral Ratio Tables
// ---------------------------------------------------------------------------

export interface RatioInterval {
  readonly label: string;
  readonly numerator: number;
  readonly denominator: number;
  readonly ratio: number;
  readonly cents: number;
}

function makeRatio(label: string, numerator: number, denominator: number): RatioInterval {
  const ratio = numerator / denominator;
  return {
    label,
    numerator,
    denominator,
    ratio,
    cents: Math.round(1200 * Math.log2(ratio) * 10) / 10,
  };
}

/**
 * 13-interval core 5-limit + septimal Just Intonation chromatic table
 * (`1/1` through `2/1`).
 */
export const JI_CORE_RATIOS = {
  unison: makeRatio('1/1', 1, 1),
  minorSecond: makeRatio('16/15', 16, 15),
  majorSecond: makeRatio('9/8', 9, 8),
  minorThird: makeRatio('6/5', 6, 5),
  majorThird: makeRatio('5/4', 5, 4),
  perfectFourth: makeRatio('4/3', 4, 3),
  tritone: makeRatio('45/32', 45, 32),
  perfectFifth: makeRatio('3/2', 3, 2),
  minorSixth: makeRatio('8/5', 8, 5),
  majorSixth: makeRatio('5/3', 5, 3),
  septimalSeventh: makeRatio('7/4', 7, 4),
  majorSeventh: makeRatio('15/8', 15, 8),
  octave: makeRatio('2/1', 2, 1),
} as const;

export const JI_RATIO_TABLE: readonly RatioInterval[] = [
  JI_CORE_RATIOS.unison,
  JI_CORE_RATIOS.minorSecond,
  JI_CORE_RATIOS.majorSecond,
  JI_CORE_RATIOS.minorThird,
  JI_CORE_RATIOS.majorThird,
  JI_CORE_RATIOS.perfectFourth,
  JI_CORE_RATIOS.tritone,
  JI_CORE_RATIOS.perfectFifth,
  JI_CORE_RATIOS.minorSixth,
  JI_CORE_RATIOS.majorSixth,
  JI_CORE_RATIOS.septimalSeventh,
  JI_CORE_RATIOS.majorSeventh,
  JI_CORE_RATIOS.octave,
];

/**
 * Extended overtone / spectral ratios used for glassy FM bells, harmonic swells,
 * and high-tension overtone shimmer.
 */
export const EXTENDED_SPECTRAL_RATIOS = {
  undecimalFourth: makeRatio('11/8', 11, 8),
  tridecimalSixth: makeRatio('13/8', 13, 8),
  ninth: makeRatio('9/4', 9, 4),
  tenth: makeRatio('5/2', 5, 2),
  eleventh: makeRatio('11/4', 11, 4),
  twelfth: makeRatio('3/1', 3, 1),
  septimalFourteenth: makeRatio('7/2', 7, 2),
  majorFifteenth: makeRatio('15/4', 15, 4),
} as const;

// ---------------------------------------------------------------------------
// Persona Root Fundamentals & Acoustic Voicing Profiles
// ---------------------------------------------------------------------------

export interface PersonaTuningProfile {
  readonly persona: PersonaId;
  readonly rootNoteName: string;
  readonly rootHz: number;
  readonly character: string;
  readonly isFamilyHousehold: boolean;
  /** Core drone partial ratios anchored to `rootHz`. */
  readonly coreDroneRatios: readonly [number, number, number, number];
  /**
   * 3 orbital upper family voices (spouse + elementary child + teen)
   * active for Married Father & Married Mother (`isFamilyHousehold === true`).
   */
  readonly familyOrbitalRatios: readonly [number, number, number];
  /** Slight spectral tilt bias for bells and plucks (0 = dark, 1 = bright). */
  readonly brightnessBias: number;
  /** Default FM carrier:modulator ratio palette. */
  readonly fmRatios: readonly number[];
}

export const PERSONA_TUNING_PROFILES: Record<PersonaId, PersonaTuningProfile> = {
  'single-male': {
    persona: 'single-male',
    rootNoteName: 'D2',
    rootHz: 73.42,
    character: 'Austere solo fundamental',
    isFamilyHousehold: false,
    coreDroneRatios: [1, 3 / 2, 2, 3],
    familyOrbitalRatios: [5 / 4, 5 / 2, 3],
    brightnessBias: 0.44,
    fmRatios: [1.41421356, 2.756, 2.0, 3.14159265],
  },
  'single-female': {
    persona: 'single-female',
    rootNoteName: 'F♯2',
    rootHz: 92.5,
    character: 'Luminous crystalline fundamental',
    isFamilyHousehold: false,
    coreDroneRatios: [1, 5 / 4, 3 / 2, 2],
    familyOrbitalRatios: [5 / 3, 5 / 2, 15 / 4],
    brightnessBias: 0.68,
    fmRatios: [1.41421356, 3.14159265, 2.41421356, 2.756],
  },
  'married-father': {
    persona: 'married-father',
    rootNoteName: 'C2',
    rootHz: 65.41,
    character: 'Weighty 4-voice family foundation',
    isFamilyHousehold: true,
    coreDroneRatios: [1, 3 / 2, 2, 5 / 2],
    familyOrbitalRatios: [5 / 4, 3, 9 / 2],
    brightnessBias: 0.48,
    fmRatios: [1.41421356, 2.756, 2.41421356, 3.14159265],
  },
  'married-mother': {
    persona: 'married-mother',
    rootNoteName: 'E♭2',
    rootHz: 77.78,
    character: 'Warm braided poly-loop foundation',
    isFamilyHousehold: true,
    coreDroneRatios: [1, 5 / 4, 3 / 2, 2],
    familyOrbitalRatios: [5 / 3, 5 / 2, 15 / 4],
    brightnessBias: 0.58,
    fmRatios: [1.41421356, 2.41421356, 2.756, 3.14159265],
  },
};

// ---------------------------------------------------------------------------
// Modal Interval Subsets & Markov Transition Matrices per Tension Zone
// ---------------------------------------------------------------------------

export interface ModeDefinition {
  readonly id: TensionZoneId;
  readonly name: string;
  readonly ratios: readonly number[];
  readonly labels: readonly string[];
  /**
   * Row-stochastic Markov transition matrix (`N x N`, each row sums to `1.0`).
   * Row `i` gives transition probabilities from scale degree `i` to degree `j`.
   */
  readonly transitionMatrix: readonly (readonly number[])[];
  /** Preferred chordal partial indices for Spectral Breath Pads. */
  readonly breathVoicings: readonly (readonly number[])[];
}

export const MODES: Record<TensionZoneId, ModeDefinition> = {
  'serene-lydian': {
    id: 'serene-lydian',
    name: 'Serene Lydian (JI)',
    ratios: [1, 9 / 8, 5 / 4, 45 / 32, 3 / 2, 5 / 3, 15 / 8, 2],
    labels: ['1/1', '9/8', '5/4', '45/32', '3/2', '5/3', '15/8', '2/1'],
    transitionMatrix: [
      [0.18, 0.18, 0.24, 0.04, 0.22, 0.06, 0.02, 0.06],
      [0.24, 0.1, 0.26, 0.08, 0.18, 0.08, 0.02, 0.04],
      [0.18, 0.16, 0.14, 0.12, 0.24, 0.1, 0.04, 0.02],
      [0.06, 0.1, 0.22, 0.06, 0.38, 0.1, 0.06, 0.02],
      [0.2, 0.1, 0.2, 0.08, 0.14, 0.14, 0.06, 0.08],
      [0.1, 0.08, 0.16, 0.06, 0.28, 0.12, 0.1, 0.1],
      [0.06, 0.04, 0.1, 0.06, 0.2, 0.16, 0.08, 0.3],
      [0.22, 0.08, 0.14, 0.04, 0.24, 0.12, 0.08, 0.08],
    ],
    breathVoicings: [
      [0, 2, 4, 7],
      [0, 1, 4, 5],
      [0, 2, 4, 6],
      [2, 4, 5, 7],
    ],
  },
  'contemplative-dorian': {
    id: 'contemplative-dorian',
    name: 'Contemplative Dorian (JI)',
    ratios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 5 / 3, 7 / 4, 2],
    labels: ['1/1', '9/8', '6/5', '4/3', '3/2', '5/3', '7/4', '2/1'],
    transitionMatrix: [
      [0.16, 0.18, 0.22, 0.14, 0.18, 0.04, 0.04, 0.04],
      [0.2, 0.1, 0.24, 0.16, 0.16, 0.06, 0.04, 0.04],
      [0.18, 0.16, 0.14, 0.2, 0.18, 0.08, 0.04, 0.02],
      [0.12, 0.12, 0.22, 0.12, 0.24, 0.1, 0.06, 0.02],
      [0.16, 0.08, 0.16, 0.18, 0.14, 0.12, 0.1, 0.06],
      [0.08, 0.06, 0.14, 0.16, 0.24, 0.1, 0.14, 0.08],
      [0.12, 0.06, 0.12, 0.1, 0.2, 0.16, 0.1, 0.14],
      [0.2, 0.08, 0.14, 0.1, 0.2, 0.1, 0.12, 0.06],
    ],
    breathVoicings: [
      [0, 2, 4, 6],
      [0, 3, 4, 7],
      [0, 1, 2, 4],
      [2, 4, 5, 7],
    ],
  },
  'domestic-pentatonic': {
    id: 'domestic-pentatonic',
    name: 'Domestic Pentatonic (JI)',
    ratios: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2],
    labels: ['1/1', '9/8', '5/4', '3/2', '5/3', '2/1', '9/4', '5/2'],
    transitionMatrix: [
      [0.18, 0.2, 0.24, 0.2, 0.1, 0.06, 0.01, 0.01],
      [0.22, 0.12, 0.26, 0.2, 0.12, 0.06, 0.01, 0.01],
      [0.16, 0.18, 0.14, 0.26, 0.14, 0.08, 0.02, 0.02],
      [0.14, 0.12, 0.2, 0.16, 0.2, 0.12, 0.04, 0.02],
      [0.08, 0.08, 0.16, 0.24, 0.14, 0.2, 0.06, 0.04],
      [0.12, 0.06, 0.12, 0.2, 0.18, 0.12, 0.12, 0.08],
      [0.06, 0.06, 0.1, 0.14, 0.18, 0.22, 0.1, 0.14],
      [0.06, 0.04, 0.12, 0.16, 0.14, 0.24, 0.14, 0.1],
    ],
    breathVoicings: [
      [0, 2, 3, 5],
      [0, 1, 3, 4],
      [0, 2, 4, 5],
      [2, 3, 5, 7],
    ],
  },
  'bureaucratic-phrygian': {
    id: 'bureaucratic-phrygian',
    name: 'Bureaucratic Phrygian / Septimal',
    ratios: [1, 16 / 15, 6 / 5, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 7 / 4],
    labels: ['1/1', '16/15', '6/5', '4/3', '45/32', '3/2', '8/5', '7/4'],
    transitionMatrix: [
      [0.14, 0.28, 0.16, 0.12, 0.1, 0.1, 0.06, 0.04],
      [0.26, 0.12, 0.22, 0.12, 0.12, 0.06, 0.06, 0.04],
      [0.14, 0.22, 0.12, 0.18, 0.14, 0.1, 0.06, 0.04],
      [0.1, 0.12, 0.18, 0.12, 0.22, 0.14, 0.06, 0.06],
      [0.1, 0.12, 0.12, 0.18, 0.12, 0.2, 0.08, 0.08],
      [0.12, 0.1, 0.12, 0.14, 0.18, 0.1, 0.14, 0.1],
      [0.08, 0.12, 0.1, 0.1, 0.14, 0.2, 0.12, 0.14],
      [0.14, 0.16, 0.1, 0.08, 0.14, 0.12, 0.14, 0.12],
    ],
    breathVoicings: [
      [0, 1, 5, 7],
      [0, 2, 4, 6],
      [0, 3, 5, 7],
      [1, 2, 4, 7],
    ],
  },
  'insolvent-octatonic': {
    id: 'insolvent-octatonic',
    name: 'Insolvent Octatonic / Tritone',
    ratios: [1, 16 / 15, 6 / 5, 45 / 32, 3 / 2, 8 / 5, 7 / 4, 15 / 8],
    labels: ['1/1', '16/15', '6/5', '45/32', '3/2', '8/5', '7/4', '15/8'],
    transitionMatrix: [
      [0.1, 0.24, 0.14, 0.22, 0.08, 0.08, 0.06, 0.08],
      [0.2, 0.1, 0.2, 0.2, 0.08, 0.1, 0.06, 0.06],
      [0.12, 0.18, 0.1, 0.24, 0.1, 0.12, 0.08, 0.06],
      [0.16, 0.16, 0.16, 0.12, 0.1, 0.12, 0.1, 0.08],
      [0.1, 0.12, 0.14, 0.2, 0.08, 0.16, 0.1, 0.1],
      [0.08, 0.14, 0.12, 0.18, 0.12, 0.1, 0.14, 0.12],
      [0.1, 0.1, 0.1, 0.2, 0.08, 0.14, 0.1, 0.18],
      [0.18, 0.16, 0.08, 0.16, 0.08, 0.1, 0.14, 0.1],
    ],
    breathVoicings: [
      [0, 3, 6, 7],
      [0, 1, 3, 5],
      [0, 2, 3, 6],
      [1, 3, 5, 7],
    ],
  },
};

/**
 * Samples the next scale degree index from a row-stochastic Markov transition matrix.
 */
export function sampleMarkovStep(
  matrix: readonly (readonly number[])[],
  currentIndex: number,
  rng: () => number = Math.random,
): number {
  if (matrix.length === 0) return 0;
  const safeRowIdx = ((currentIndex % matrix.length) + matrix.length) % matrix.length;
  const row = matrix[safeRowIdx];
  const r = rng();
  let cumulative = 0;
  for (let i = 0; i < row.length; i++) {
    cumulative += row[i];
    if (r <= cumulative) {
      return i;
    }
  }
  return row.length - 1;
}

/**
 * Converts a Just Intonation ratio relative to `rootHz` into frequency in Hz.
 */
export function ratioToHz(rootHz: number, ratio: number, octaveShift = 0): number {
  return rootHz * ratio * Math.pow(2, octaveShift);
}

/**
 * Chooses the active Just Intonation modal zone from current simulation tension,
 * insolvency state, Act VII triage relief, and narrative chapter.
 */
export function selectModeForContext(
  harmonicTension: number,
  insolvent: boolean,
  triageRelief: number,
  activeChapter: ChapterId,
): ModeDefinition {
  if (insolvent || (activeChapter === 'act-6-radar' && harmonicTension >= 0.76)) {
    return MODES['insolvent-octatonic'];
  }
  if (activeChapter === 'act-7-survival' && triageRelief >= 0.5) {
    return MODES['domestic-pentatonic'];
  }
  if (
    harmonicTension >= 0.58 ||
    ((activeChapter === 'act-4-office' || activeChapter === 'act-5-clinic') &&
      triageRelief < 0.45 &&
      harmonicTension >= 0.45)
  ) {
    return MODES['bureaucratic-phrygian'];
  }
  if (activeChapter === 'act-1-awakening' || (harmonicTension < 0.3 && triageRelief >= 0.25)) {
    return MODES['serene-lydian'];
  }
  if (harmonicTension < 0.34) {
    return MODES['serene-lydian'];
  }
  return MODES['contemplative-dorian'];
}

// ---------------------------------------------------------------------------
// Architectural Room Impulse Response Profiles (Chapter -> Acoustic Space)
// ---------------------------------------------------------------------------

export interface RoomAcousticProfile {
  readonly id: RoomSpaceId;
  readonly label: string;
  readonly irDuration: number;
  readonly irDecay: number;
  readonly irBrightness: number;
  readonly irPreDelay: number;
  readonly wetMix: number;
  readonly delaySend: number;
  readonly masterFilterHz: number;
}

export const ROOM_ACOUSTIC_PROFILES: Record<RoomSpaceId, RoomAcousticProfile> = {
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom · Intimate 65°F (1.6s)',
    irDuration: 1.6,
    irDecay: 2.35,
    irBrightness: 0.42,
    irPreDelay: 0.012,
    wetMix: 0.36,
    delaySend: 0.2,
    masterFilterHz: 4600,
  },
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen · Bright Tile (2.2s)',
    irDuration: 2.2,
    irDecay: 2.05,
    irBrightness: 0.82,
    irPreDelay: 0.018,
    wetMix: 0.42,
    delaySend: 0.24,
    masterFilterHz: 6800,
  },
  utility: {
    id: 'utility',
    label: 'Utility Basement · Concrete (4.4s)',
    irDuration: 4.4,
    irDecay: 1.62,
    irBrightness: 0.36,
    irPreDelay: 0.032,
    wetMix: 0.54,
    delaySend: 0.3,
    masterFilterHz: 3900,
  },
  office: {
    id: 'office',
    label: 'Home Office · Dry Metallic (1.2s)',
    irDuration: 1.2,
    irDecay: 3.15,
    irBrightness: 0.68,
    irPreDelay: 0.008,
    wetMix: 0.28,
    delaySend: 0.22,
    masterFilterHz: 6200,
  },
  clinic: {
    id: 'clinic',
    label: 'Clinic Corridor · Cold Hall (3.5s)',
    irDuration: 3.5,
    irDecay: 1.88,
    irBrightness: 0.74,
    irPreDelay: 0.026,
    wetMix: 0.52,
    delaySend: 0.28,
    masterFilterHz: 5800,
  },
  porch: {
    id: 'porch',
    label: 'Dusk Porch · Expansive Shimmer (5.8s)',
    irDuration: 5.8,
    irDecay: 1.42,
    irBrightness: 0.64,
    irPreDelay: 0.042,
    wetMix: 0.62,
    delaySend: 0.36,
    masterFilterHz: 7400,
  },
  living: {
    id: 'living',
    label: 'Living Room Dusk · Sanctuary (5.0s)',
    irDuration: 5.0,
    irDecay: 1.56,
    irBrightness: 0.56,
    irPreDelay: 0.034,
    wetMix: 0.56,
    delaySend: 0.32,
    masterFilterHz: 6400,
  },
};

export const CHAPTER_ROOM_MAP: Record<ChapterId, RoomSpaceId> = {
  'act-1-awakening': 'bedroom',
  'act-2-kitchen': 'kitchen',
  'act-3-gauntlet': 'utility',
  'act-4-office': 'office',
  'act-5-clinic': 'clinic',
  'act-6-radar': 'porch',
  'act-7-survival': 'living',
};

// ---------------------------------------------------------------------------
// Bjorklund Euclidean Rhythm Generator (E(k, n))
// ---------------------------------------------------------------------------

/**
 * Computes the maximally even Bjorklund Euclidean binary pattern `E(k, n)`
 * containing `k` pulses distributed across `n` steps (Toussaint / Bjorklund).
 */
export function bjorklund(k: number, n: number): number[] {
  const steps = Math.max(0, Math.floor(n));
  if (steps === 0) return [];
  const pulses = Math.max(0, Math.min(steps, Math.floor(k)));
  if (pulses === 0) return new Array<number>(steps).fill(0);
  if (pulses === steps) return new Array<number>(steps).fill(1);

  let groups: number[][] = [];
  for (let i = 0; i < pulses; i++) {
    groups.push([1]);
  }
  let remainders: number[][] = [];
  for (let i = 0; i < steps - pulses; i++) {
    remainders.push([0]);
  }

  while (remainders.length > 1) {
    const pairCount = Math.min(groups.length, remainders.length);
    const nextGroups: number[][] = [];
    for (let i = 0; i < pairCount; i++) {
      nextGroups.push([...groups[i], ...remainders[i]]);
    }
    const leftoverGroups = groups.slice(pairCount);
    const leftoverRemainders = remainders.slice(pairCount);

    groups = nextGroups;
    remainders = leftoverGroups.length > 0 ? leftoverGroups : leftoverRemainders;
    if (leftoverGroups.length > 0 && leftoverRemainders.length > 0) {
      // Never occurs when pairCount === min(groups, remainders), kept for safety
      remainders = [...leftoverGroups, ...leftoverRemainders];
    }
  }

  return [...groups, ...remainders].flat();
}

/**
 * Rotates a rhythmic pattern by `shift` steps for polymetric phase offsets.
 */
export function rotatePattern(pattern: readonly number[], shift: number): number[] {
  if (pattern.length === 0) return [];
  const n = pattern.length;
  const offset = ((shift % n) + n) % n;
  return [...pattern.slice(offset), ...pattern.slice(0, offset)];
}

// ---------------------------------------------------------------------------
// L-System Motif Expander
// ---------------------------------------------------------------------------

export type LSystemRules = Readonly<Record<string, string>>;

/**
 * Deterministically expands a Lindenmayer System string from `axiom` using
 * parallel production `rules` over `iterations`, bounded to `maxLength`.
 *
 * Motif symbol vocabulary used by `composer.ts`:
 * - `+` step upward in current Markov/modal contour
 * - `-` step downward
 * - `^` leap upward (fifth / octave shimmer)
 * - `v` drop to low anchor
 * - `.` silent breath / rest slot
 * - `~` sustain / harmonic reflection
 */
export function expandLSystem(
  axiom: string,
  rules: LSystemRules,
  iterations: number,
  maxLength = 128,
): string {
  let current = axiom;
  const safeIters = Math.max(0, Math.min(10, Math.floor(iterations)));
  for (let iter = 0; iter < safeIters; iter++) {
    let next = '';
    for (let i = 0; i < current.length; i++) {
      const ch = current[i];
      next += rules[ch] ?? ch;
      if (next.length >= maxLength) {
        return next.slice(0, maxLength);
      }
    }
    current = next;
  }
  return current.slice(0, maxLength);
}

/**
 * 4 distinct organic L-System grammars driving the 4 incommensurate coprime
 * Eno tape loops (`7.3s`, `11.1s`, `13.7s`, `17.9s`).
 */
export const ENO_LOOP_LSYSTEMS: readonly {
  readonly periodSec: number;
  readonly axiom: string;
  readonly rules: LSystemRules;
  readonly iterations: number;
}[] = [
  {
    // Loop 0 (7.3s): Crystalline FM glass bell thread (non-degenerate botanical grammar)
    periodSec: 7.3,
    axiom: '+.~',
    rules: {
      '+': '+.^',
      '.': '.~',
      '~': '-+',
      '^': '.-',
      '-': '.+',
    },
    iterations: 4,
  },
  {
    // Loop 1 (11.1s): Warm Karplus-Strong plucked contour
    periodSec: 11.1,
    axiom: '+-.~',
    rules: {
      '+': '+.~-',
      '-': '.v+',
      '.': '~.',
      '~': '+.-',
      v: '.^',
      '^': '-.',
    },
    iterations: 4,
  },
  {
    // Loop 2 (13.7s): Slow additive spectral breath swell (spacious ~50% rests)
    periodSec: 13.7,
    axiom: '~.+',
    rules: {
      '~': '~.-',
      '.': '.~',
      '+': '.^.',
      '-': '+.',
      '^': '..~',
    },
    iterations: 4,
  },
  {
    // Loop 3 (17.9s): Deep counter-melody & family anchor
    periodSec: 17.9,
    axiom: 'v.~+',
    rules: {
      v: 'v.+~',
      '.': '.-',
      '~': '+.v',
      '+': '^.~',
      '-': '.+',
      '^': 'v.',
    },
    iterations: 4,
  },
];

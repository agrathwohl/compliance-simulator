/**
 * Composable Web Audio Unit Generators (UGens) for experimental, atmospheric,
 * Just Intonation acoustic synthesis:
 *
 * - `createAlgorithmicImpulseResponse`: Procedural room convolution IRs
 * - `JustIntonationDroneUGen`: Irrational-LFO beating drone + dynamic Family of 4 orbital voices
 * - `triggerFMGlassBell`: Chowning non-integer ratio FM glass bell with exponential index decay
 * - `triggerKarplusStrongPluck`: Physical-modeling plucked string with exact feedback cleanup
 * - `triggerSpectralBreathPad`: Additive sine partial swell with harmonic tilt
 * - `triggerEuclideanMicroPulse`: Ultra-delicate muted glass/wood high-Q telemetry impulse
 *
 * Every transient voice self-cleans all Web Audio nodes on `onended` to guarantee
 * zero memory or CPU leaks across hours of playback.
 */

// ---------------------------------------------------------------------------
// Shared Noise / Math Utilities
// ---------------------------------------------------------------------------

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function createSeededRng(initialSeed: number): () => number {
  let state = (initialSeed >>> 0) || 123456789;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state = state >>> 0;
    return state / 4294967296;
  };
}

// Cached short white-noise excitation buffer per AudioContext (WeakMap = zero leaks)
const excitationNoiseCache = new WeakMap<AudioContext, AudioBuffer>();

function getShortNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const existing = excitationNoiseCache.get(ctx);
  if (existing) return existing;

  // 40ms stereo noise pool for Karplus-Strong & resonant micro-pulse excitation
  const length = Math.max(256, Math.floor(ctx.sampleRate * 0.04));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const rng = createSeededRng(0x9e3779b9);

  for (let i = 0; i < length; i++) {
    // Soft triangular-shaped white noise (warmer than uniform full-scale)
    data[i] = (rng() + rng() - 1) * 0.9;
  }

  excitationNoiseCache.set(ctx, buffer);
  return buffer;
}

// ---------------------------------------------------------------------------
// 1. Procedural Room Convolution Impulse Response Generator
// ---------------------------------------------------------------------------

/**
 * Procedurally synthesizes a decorrelated stereo room convolution impulse response
 * (`AudioBuffer`) with prime-spaced architectural early reflections, time-varying
 * high-frequency air absorption, and subtle twilight shimmer on long spaces.
 */
export function createAlgorithmicImpulseResponse(
  ctx: AudioContext,
  duration: number,
  decay: number,
  brightness: number,
  preDelay = 0.015,
): AudioBuffer {
  const sr = ctx.sampleRate;
  const safeDuration = clamp(duration, 0.4, 7.5);
  const safeDecay = clamp(decay, 0.8, 5.0);
  const safeBrightness = clamp(brightness, 0.1, 1.0);
  const safePreDelay = clamp(preDelay, 0, 0.12);

  const totalSamples = Math.max(512, Math.floor(sr * safeDuration));
  const preDelaySamples = Math.min(totalSamples - 128, Math.floor(sr * safePreDelay));
  const tailSamples = Math.max(1, totalSamples - preDelaySamples);

  const buffer = ctx.createBuffer(2, totalSamples, sr);

  // Prime-spaced stereo early reflections in milliseconds for natural room width
  const earlyTapsMs = [5.3, 8.9, 13.7, 19.1, 27.3, 36.7, 48.1, 61.9];
  const shimmerActive = safeDuration >= 4.5;
  const hpAlpha = Math.exp((-2 * Math.PI * 95) / sr); // ~95 Hz gentle mud-control highpass on tail

  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    const early = new Float32Array(totalSamples);
    const tail = new Float32Array(totalSamples);
    const rng = createSeededRng(
      Math.floor(safeDuration * 1000) * 31 + Math.floor(safeBrightness * 997) + ch * 7919,
    );

    // 1. Early architectural reflections (offset slightly per ear for stereo bloom)
    let earlySumSq = 0;
    for (let t = 0; t < earlyTapsMs.length; t++) {
      const earOffsetMs = ch === 0 ? 0 : t % 2 === 0 ? 1.7 : -1.3;
      const tapSample = preDelaySamples + Math.floor(((earlyTapsMs[t] + earOffsetMs) / 1000) * sr);
      if (tapSample >= 0 && tapSample < totalSamples) {
        const sign = (t + ch) % 2 === 0 ? 1 : -1;
        const amp = (0.34 / Math.pow(t + 1, 0.68)) * (0.65 + safeBrightness * 0.35);
        const val = sign * amp;
        early[tapSample] += val;
      }
    }
    for (let i = 0; i < totalSamples; i++) {
      earlySumSq += early[i] * early[i];
    }

    // 2. Diffuse velvet-filtered stereo tail with progressive high-frequency air absorption
    let lpState = 0;
    let hpInPrev = 0;
    let hpOutPrev = 0;
    const baseAlpha = 0.08 + safeBrightness * 0.62;
    let tailSumSq = 0;

    for (let i = 0; i < tailSamples; i++) {
      const idx = preDelaySamples + i;
      const progress = i / tailSamples;

      // Smooth fade-in over first 14ms of tail to avoid harsh click after pre-delay
      const onsetSamples = Math.max(1, Math.floor(sr * 0.014));
      const onset = i < onsetSamples ? i / onsetSamples : 1;

      // Exponential architectural decay envelope
      const env =
        Math.pow(1 - progress, safeDecay) * Math.exp(-progress * (safeDecay * 1.15)) * onset;

      // Velvet/Gaussian-like diffuse excitation
      const rawNoise = (rng() + rng() - 1) * 0.72;

      // Progressive air absorption: tail darkens organically as it decays
      const alpha = Math.max(0.025, baseAlpha * (1 - progress * (0.72 - safeBrightness * 0.2)));
      lpState += alpha * (rawNoise - lpState);

      // Gentle ~95 Hz 1-pole highpass keeps bass drone clear without low-end reverb boom
      const hpOut = hpAlpha * (hpOutPrev + lpState - hpInPrev);
      hpInPrev = lpState;
      hpOutPrev = hpOut;

      // Subtle twilight harmonic shimmer on expansive outdoor/porch spaces (>= 4.5s)
      let shimmer = 0;
      if (shimmerActive) {
        const sec = i / sr;
        shimmer =
          Math.sin(2 * Math.PI * (ch === 0 ? 0.23 : 0.29) * sec) *
          0.08 *
          hpOut *
          Math.sin(progress * Math.PI);
      }

      const val = (hpOut + shimmer) * env;
      tail[idx] = val;
      tailSumSq += val * val;
    }

    // 3. Parseval L2 energy-norm calibration:
    //    Convolution gain scales with ||h||_2 = sqrt(sum(h[n]^2)), NOT per-sample RMS!
    //    Normalize early reflections and diffuse tail independently by L2 energy norm so
    //    all room sizes (1.2s..5.8s) stay unity-calibrated with clean headroom and zero clipping.
    const earlyScale = earlySumSq > 1e-12 ? 0.28 / Math.sqrt(earlySumSq) : 0;
    const tailScale = tailSumSq > 1e-12 ? 0.56 / Math.sqrt(tailSumSq) : 0;

    let combinedSumSq = 0;
    for (let i = 0; i < totalSamples; i++) {
      const sample = early[i] * earlyScale + tail[i] * tailScale;
      out[i] = sample;
      combinedSumSq += sample * sample;
    }

    // Final exact L2 energy norm (`targetL2 = 0.62`) yielding ~0 dB passband wet reverb
    // across all room lengths (1.2s Office through 5.8s Dusk Porch) with >10 dB headroom.
    const combinedL2 = Math.sqrt(combinedSumSq);
    const targetL2 = 0.62;
    if (combinedL2 > 1e-9) {
      const finalScale = targetL2 / combinedL2;
      for (let i = 0; i < totalSamples; i++) {
        out[i] = clamp(out[i] * finalScale, -0.95, 0.95);
      }
    }
  }

  return buffer;
}

// ---------------------------------------------------------------------------
// 2. JustIntonationDroneUGen (Oliveros / Lucier Acoustic Beating + Family Voices)
// ---------------------------------------------------------------------------

export interface DroneUpdateParams {
  rootHz: number;
  coreRatios: readonly [number, number, number, number];
  familyRatios: readonly [number, number, number];
  /** `true` for Married Father / Married Mother (+3 subtle upper family voices). */
  familyActive: boolean;
  /** `0..1` harmonic tension controlling filter cutoff, Q, and bandpass morph. */
  tension: number;
  /** `0..1` brightness bias from room & persona. */
  brightness: number;
  /** `-1..1` subtle spatial stereo bias from camera yaw / free-look. */
  stereoTilt: number;
  /** Overall drone level (`0..1`). */
  level: number;
}

interface DroneVoiceNodes {
  osc: OscillatorNode;
  lfo: OscillatorNode;
  lfoDepth: GainNode;
  gain: GainNode;
  panner: StereoPannerNode;
}

/**
 * Continuous Just Intonation beating harmonic drone driven by irrational LFO
 * detuning (`0.031`, `0.047`, `0.073`, `0.019 Hz`), resonant lowpass/bandpass
 * morphing, and 3 orbital upper voices that fade smoothly in for Married Family
 * of 4 households.
 */
export class JustIntonationDroneUGen {
  readonly output: GainNode;

  private readonly coreVoices: DroneVoiceNodes[] = [];
  private readonly familyVoices: DroneVoiceNodes[] = [];
  private readonly familyAmpLfos: Array<{ lfo: OscillatorNode; depth: GainNode }> = [];
  private readonly familyBus: GainNode;
  private readonly sumBus: GainNode;
  private readonly lpFilter: BiquadFilterNode;
  private readonly bpFilter: BiquadFilterNode;
  private readonly lpMix: GainNode;
  private readonly bpMix: GainNode;
  private readonly masterPanner: StereoPannerNode;

  private familyEnabled = false;
  private currentLevel = 0;
  private disposed = false;

  constructor(ctx: AudioContext, initialRootHz = 65.41) {
    this.sumBus = ctx.createGain();
    this.sumBus.gain.value = 1;

    this.familyBus = ctx.createGain();
    this.familyBus.gain.value = 0;
    this.familyBus.connect(this.sumBus);

    // Parallel resonant Lowpass + Bandpass morph path
    this.lpFilter = ctx.createBiquadFilter();
    this.lpFilter.type = 'lowpass';
    this.lpFilter.frequency.value = 520;
    this.lpFilter.Q.value = 1.1;

    this.bpFilter = ctx.createBiquadFilter();
    this.bpFilter.type = 'bandpass';
    this.bpFilter.frequency.value = 340;
    this.bpFilter.Q.value = 2.4;

    this.lpMix = ctx.createGain();
    this.lpMix.gain.value = 0.82;

    this.bpMix = ctx.createGain();
    this.bpMix.gain.value = 0.18;

    this.masterPanner = ctx.createStereoPanner();
    this.masterPanner.pan.value = 0;

    this.output = ctx.createGain();
    this.output.gain.value = 0;

    this.sumBus.connect(this.lpFilter);
    this.sumBus.connect(this.bpFilter);
    this.lpFilter.connect(this.lpMix);
    this.bpFilter.connect(this.bpMix);
    this.lpMix.connect(this.masterPanner);
    this.bpMix.connect(this.masterPanner);
    this.masterPanner.connect(this.output);

    const now = ctx.currentTime;

    // 4 Core Just Intonation foundation voices with irrational LFO beating rates
    const coreSpecs: Array<{
      type: OscillatorType;
      ratio: number;
      lfoHz: number;
      detuneCents: number;
      baseGain: number;
      pan: number;
    }> = [
      { type: 'sine', ratio: 1, lfoHz: 0.031, detuneCents: 2.8, baseGain: 0.34, pan: -0.14 },
      { type: 'triangle', ratio: 1, lfoHz: 0.047, detuneCents: 4.1, baseGain: 0.18, pan: 0.16 },
      { type: 'sine', ratio: 1.5, lfoHz: 0.073, detuneCents: 5.2, baseGain: 0.17, pan: -0.34 },
      { type: 'sine', ratio: 2, lfoHz: 0.019, detuneCents: 6.4, baseGain: 0.11, pan: 0.32 },
    ];

    for (const spec of coreSpecs) {
      const osc = ctx.createOscillator();
      osc.type = spec.type;
      osc.frequency.value = initialRootHz * spec.ratio;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = spec.lfoHz;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = spec.detuneCents;

      const gain = ctx.createGain();
      gain.gain.value = spec.baseGain;

      const panner = ctx.createStereoPanner();
      panner.pan.value = spec.pan;

      lfo.connect(lfoDepth);
      lfoDepth.connect(osc.detune);

      osc.connect(gain);
      gain.connect(panner);
      panner.connect(this.sumBus);

      osc.start(now);
      lfo.start(now);

      this.coreVoices.push({ osc, lfo, lfoDepth, gain, panner });
    }

    // +3 Orbital upper family voices (spouse + 2 children) with slow breathing envelopes
    const familySpecs: Array<{
      ratio: number;
      detuneLfoHz: number;
      ampLfoHz: number;
      detuneCents: number;
      baseGain: number;
      pan: number;
    }> = [
      { ratio: 1.25, detuneLfoHz: 0.037, ampLfoHz: 0.023, detuneCents: 4.5, baseGain: 0.085, pan: -0.52 },
      { ratio: 2.5, detuneLfoHz: 0.059, ampLfoHz: 0.031, detuneCents: 5.8, baseGain: 0.06, pan: 0.48 },
      { ratio: 3.0, detuneLfoHz: 0.083, ampLfoHz: 0.043, detuneCents: 7.2, baseGain: 0.045, pan: -0.2 },
    ];

    for (const spec of familySpecs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = initialRootHz * spec.ratio;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = spec.detuneLfoHz;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = spec.detuneCents;

      const gain = ctx.createGain();
      gain.gain.value = spec.baseGain;

      const ampLfo = ctx.createOscillator();
      ampLfo.type = 'sine';
      ampLfo.frequency.value = spec.ampLfoHz;

      const ampDepth = ctx.createGain();
      ampDepth.gain.value = spec.baseGain * 0.45;

      const panner = ctx.createStereoPanner();
      panner.pan.value = spec.pan;

      lfo.connect(lfoDepth);
      lfoDepth.connect(osc.detune);

      ampLfo.connect(ampDepth);
      ampDepth.connect(gain.gain);

      osc.connect(gain);
      gain.connect(panner);
      panner.connect(this.familyBus);

      osc.start(now);
      lfo.start(now);
      ampLfo.start(now);

      this.familyVoices.push({ osc, lfo, lfoDepth, gain, panner });
      this.familyAmpLfos.push({ lfo: ampLfo, depth: ampDepth });
    }
  }

  update(params: DroneUpdateParams, time: number, tc = 0.45): void {
    if (this.disposed) return;

    const root = clamp(params.rootHz, 45, 220);
    const tension = clamp(params.tension, 0, 1);
    const brightness = clamp(params.brightness, 0, 1);
    const level = clamp(params.level, 0, 1);

    this.familyEnabled = params.familyActive;
    this.currentLevel = level;

    // Smoothly glide core harmonic voices to active persona's Just Intonation root
    for (let i = 0; i < this.coreVoices.length; i++) {
      const voice = this.coreVoices[i];
      const ratio = params.coreRatios[i] ?? 1;
      // Voice 1 is warm doubling of fundamental (ratio 1), voice 2 & 3 follow coreRatios
      const targetFreq = i === 1 ? root * 1.0004 : root * ratio;
      voice.osc.frequency.setTargetAtTime(targetFreq, time, tc);
      // Tension gently widens acoustic beating depth (Oliveros beating shimmer)
      voice.lfoDepth.gain.setTargetAtTime(2.6 + i * 1.1 + tension * 5.2, time, tc);
    }

    // Smoothly glide and fade in/out the 3 Married Family orbital upper voices
    for (let i = 0; i < this.familyVoices.length; i++) {
      const voice = this.familyVoices[i];
      const ratio = params.familyRatios[i] ?? 2;
      voice.osc.frequency.setTargetAtTime(root * ratio, time, tc);
      voice.lfoDepth.gain.setTargetAtTime(4.2 + i * 1.4 + tension * 4.0, time, tc);
    }
    this.familyBus.gain.setTargetAtTime(params.familyActive ? 1.0 : 0.0, time, 0.7);

    // Resonant lowpass / bandpass morph filter driven by tension & room brightness
    const lpCutoff = 260 + brightness * 420 + (1 - tension) * 280 + tension * 620;
    const bpCenter = root * (2.5 + tension * 4.0 + brightness * 1.5);
    const morphToBandpass = clamp(0.14 + tension * 0.46, 0.1, 0.65);

    this.lpFilter.frequency.setTargetAtTime(clamp(lpCutoff, 180, 2600), time, tc);
    this.lpFilter.Q.setTargetAtTime(0.8 + tension * 3.1, time, tc);

    this.bpFilter.frequency.setTargetAtTime(clamp(bpCenter, 160, 1800), time, tc);
    this.bpFilter.Q.setTargetAtTime(1.8 + tension * 3.8, time, tc);

    this.lpMix.gain.setTargetAtTime(1 - morphToBandpass * 0.68, time, tc);
    this.bpMix.gain.setTargetAtTime(morphToBandpass * 0.72, time, tc);

    this.masterPanner.pan.setTargetAtTime(clamp(params.stereoTilt * 0.25, -0.35, 0.35), time, 0.2);
    this.output.gain.setTargetAtTime(level, time, tc);
  }

  getActiveVoiceCount(): number {
    if (this.disposed || this.currentLevel < 0.01) return 0;
    return this.familyEnabled ? 7 : 4;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    const allVoices = [...this.coreVoices, ...this.familyVoices];
    for (const v of allVoices) {
      try {
        v.osc.stop();
      } catch {
        // Ignore
      }
      try {
        v.lfo.stop();
      } catch {
        // Ignore
      }
      v.osc.disconnect();
      v.lfo.disconnect();
      v.lfoDepth.disconnect();
      v.gain.disconnect();
      v.panner.disconnect();
    }
    for (const a of this.familyAmpLfos) {
      try {
        a.lfo.stop();
      } catch {
        // Ignore
      }
      a.lfo.disconnect();
      a.depth.disconnect();
    }
    this.familyBus.disconnect();
    this.sumBus.disconnect();
    this.lpFilter.disconnect();
    this.bpFilter.disconnect();
    this.lpMix.disconnect();
    this.bpMix.disconnect();
    this.masterPanner.disconnect();
    this.output.disconnect();
  }
}

// ---------------------------------------------------------------------------
// 3. Chowning Inharmonic FM Glass Bell
// ---------------------------------------------------------------------------

export interface FMGlassBellOptions {
  /** Carrier:Modulator ratio (e.g. `1.4142`, `2.756`, `3.1416`). */
  ratio?: number;
  /** Initial FM modulation index (brightness of metallic transient). */
  modIndex?: number;
  /** Total ring duration in seconds (`1.2`..`9.0`). */
  duration?: number;
  /** Peak amplitude (`0.01`..`0.3`). */
  gain?: number;
  /** Stereo pan (`-1`..`1`). */
  pan?: number;
  /** Subtle detuned twin carrier beating in Hz (`0` = off). */
  beatHz?: number;
  onVoiceEnd?: () => void;
}

/**
 * Triggers a John Chowning non-integer ratio FM glass bell with exponential
 * modulation index decay and stereo placement. Cleans up every node on end.
 */
export function triggerFMGlassBell(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  freq: number,
  opts: FMGlassBellOptions = {},
): void {
  const safeFreq = clamp(freq, 80, 4800);
  const ratio = clamp(opts.ratio ?? 1.41421356, 0.5, 6.0);
  const modIndex = clamp(opts.modIndex ?? 2.2, 0.1, 8.0);
  const duration = clamp(opts.duration ?? 3.6, 0.4, 10.0);
  const peakGain = clamp(opts.gain ?? 0.085, 0.002, 0.35);
  const pan = clamp(opts.pan ?? 0, -1, 1);
  const beatHz = opts.beatHz ?? 0.32;

  const carrier = ctx.createOscillator();
  carrier.type = 'sine';
  carrier.frequency.setValueAtTime(safeFreq, time);

  const modulator = ctx.createOscillator();
  modulator.type = 'sine';
  modulator.frequency.setValueAtTime(safeFreq * ratio, time);

  // Exponential FM modulation index decay: shimmering glass onset -> singing pure sine tail
  const modGain = ctx.createGain();
  const peakModHz = Math.max(0.5, safeFreq * modIndex);
  const tailModHz = Math.max(0.05, peakModHz * 0.03);
  modGain.gain.setValueAtTime(peakModHz, time);
  modGain.gain.exponentialRampToValueAtTime(tailModHz, time + duration * 0.72);

  // Optional gentle beating companion sine for acoustic warmth
  let shimmerOsc: OscillatorNode | null = null;
  let shimmerGain: GainNode | null = null;
  if (beatHz > 0) {
    shimmerOsc = ctx.createOscillator();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(safeFreq + beatHz, time);
    shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.24;
  }

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(peakGain, time + 0.014);
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(pan, time);

  modulator.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.connect(env);

  if (shimmerOsc && shimmerGain) {
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(env);
  }

  env.connect(panner);
  panner.connect(dest);

  const stopAt = time + duration + 0.06;
  carrier.start(time);
  modulator.start(time);
  shimmerOsc?.start(time);

  carrier.stop(stopAt);
  modulator.stop(stopAt);
  shimmerOsc?.stop(stopAt);

  let cleaned = false;
  carrier.onended = () => {
    if (cleaned) return;
    cleaned = true;
    carrier.disconnect();
    modulator.disconnect();
    modGain.disconnect();
    shimmerOsc?.disconnect();
    shimmerGain?.disconnect();
    env.disconnect();
    panner.disconnect();
    opts.onVoiceEnd?.();
  };
}

// ---------------------------------------------------------------------------
// 4. Karplus-Strong Physical-Modeling Plucked String
// ---------------------------------------------------------------------------

export interface KarplusStrongOptions {
  /** String sustain decay time in seconds (`0.8`..`5.5`). */
  decaySec?: number;
  /** Brightness `0..1` mapping to loop lowpass damping cutoff. */
  brightness?: number;
  /** Peak output gain (`0.01`..`0.35`). */
  gain?: number;
  /** Stereo pan (`-1`..`1`). */
  pan?: number;
  onVoiceEnd?: () => void;
}

/**
 * Genuine Karplus-Strong physical-modeling plucked string:
 * Filtered noise burst excitation into a calibrated `DelayNode` feedback loop
 * with lowpass string damping + DC blocker, automatically folding high pitches
 * into Web Audio's exact feedback quantum range and breaking/disconnecting the
 * feedback cycle cleanly via a sample-accurate lifecycle source so zero nodes leak.
 */
export function triggerKarplusStrongPluck(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  freq: number,
  opts: KarplusStrongOptions = {},
): void {
  const decaySec = clamp(opts.decaySec ?? 2.6, 0.5, 6.0);
  const brightness = clamp(opts.brightness ?? 0.52, 0.05, 1.0);
  const gain = clamp(opts.gain ?? 0.14, 0.005, 0.35);
  const pan = clamp(opts.pan ?? 0, -1, 1);

  // Web Audio feedback cycles clamp DelayNode delayTime to >= 1 render quantum (128 samples).
  // Fold requested frequency down by octaves into the physically exact cycle range so tuning is pure JI.
  const minCycleDelay = 128 / ctx.sampleRate;
  const maxExactHz = Math.min(345, (1 / minCycleDelay) * 0.88);
  let stringHz = Math.max(55, freq);
  while (stringHz > maxExactHz && stringHz > 75) {
    stringHz *= 0.5;
  }

  // Compensate slightly (~0.5 sample) for the 1-pole/biquad damping filter phase lag
  const rawPeriod = 1 / stringHz;
  const delaySec = clamp(rawPeriod - 0.5 / ctx.sampleRate, minCycleDelay, 0.08);

  // Excitation: short shaped noise burst (duration ≈ 1.4 string periods, max 12ms)
  const burstDur = clamp(rawPeriod * 1.4, 0.0035, 0.012);
  const excitation = ctx.createBufferSource();
  excitation.buffer = getShortNoiseBuffer(ctx);

  const exciteFilter = ctx.createBiquadFilter();
  exciteFilter.type = 'lowpass';
  exciteFilter.frequency.setValueAtTime(900 + brightness * 3600, time);
  exciteFilter.Q.value = 0.7;

  const exciteGain = ctx.createGain();
  exciteGain.gain.setValueAtTime(0.001, time);
  exciteGain.gain.linearRampToValueAtTime(0.85, time + 0.0012);
  exciteGain.gain.exponentialRampToValueAtTime(0.0001, time + burstDur);

  // Resonator feedback loop: Delay -> Damping LP -> DC Blocker HP -> Feedback Gain -> Delay
  const delay = ctx.createDelay(0.1);
  delay.delayTime.setValueAtTime(delaySec, time);

  const damping = ctx.createBiquadFilter();
  damping.type = 'lowpass';
  damping.frequency.setValueAtTime(1100 + brightness * 4200, time);
  damping.Q.value = 0.5;

  const dcBlocker = ctx.createBiquadFilter();
  dcBlocker.type = 'highpass';
  dcBlocker.frequency.setValueAtTime(32, time);
  dcBlocker.Q.value = 0.5;

  // Analytically derive stable per-cycle feedback coefficient from desired decaySec
  const cyclesInDecay = Math.max(8, decaySec * stringHz);
  const feedbackCoeff = clamp(Math.pow(0.0018, 1 / cyclesInDecay), 0.84, 0.986);

  const feedbackGain = ctx.createGain();
  feedbackGain.gain.setValueAtTime(feedbackCoeff, time);
  feedbackGain.gain.setValueAtTime(feedbackCoeff, time + decaySec * 0.84);
  feedbackGain.gain.linearRampToValueAtTime(0, time + decaySec + 0.05);

  const outEnv = ctx.createGain();
  outEnv.gain.setValueAtTime(gain, time);
  outEnv.gain.setValueAtTime(gain, time + decaySec * 0.78);
  outEnv.gain.exponentialRampToValueAtTime(0.0001, time + decaySec + 0.06);

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(pan, time);

  // Connect excitation into resonator
  excitation.connect(exciteFilter);
  exciteFilter.connect(exciteGain);
  exciteGain.connect(delay);

  // Connect feedback loop
  delay.connect(damping);
  damping.connect(dcBlocker);
  dcBlocker.connect(feedbackGain);
  feedbackGain.connect(delay);

  // Tap resonant output
  dcBlocker.connect(outEnv);
  outEnv.connect(panner);
  panner.connect(dest);

  // Sample-accurate silent lifecycle clock to break & GC the feedback graph on exact decay end
  const lifecycleClock = ctx.createConstantSource();
  lifecycleClock.offset.value = 0;
  const silentSink = ctx.createGain();
  silentSink.gain.value = 0;
  lifecycleClock.connect(silentSink);
  silentSink.connect(panner);

  const cleanupAt = time + decaySec + 0.12;
  excitation.start(time, 0, burstDur + 0.005);
  lifecycleClock.start(time);
  lifecycleClock.stop(cleanupAt);

  let cleaned = false;
  lifecycleClock.onended = () => {
    if (cleaned) return;
    cleaned = true;
    excitation.disconnect();
    exciteFilter.disconnect();
    exciteGain.disconnect();
    delay.disconnect();
    damping.disconnect();
    dcBlocker.disconnect();
    feedbackGain.disconnect();
    outEnv.disconnect();
    panner.disconnect();
    lifecycleClock.disconnect();
    silentSink.disconnect();
    opts.onVoiceEnd?.();
  };
}

// ---------------------------------------------------------------------------
// 5. Additive Spectral Breath Pad
// ---------------------------------------------------------------------------

export interface SpectralBreathOptions {
  /** Slow swell attack in seconds (`1.2`..`5.0`). */
  attackSec?: number;
  /** Gentle hold duration in seconds (`0.4`..`3.0`). */
  holdSec?: number;
  /** Long release tail in seconds (`2.0`..`7.5`). */
  releaseSec?: number;
  /** Harmonic tilt exponent (higher = warmer/darker upper partials). */
  tilt?: number;
  /** Overall swell peak gain (`0.01`..`0.22`). */
  gain?: number;
  /** Stereo pan (`-1`..`1`). */
  pan?: number;
  onVoiceEnd?: () => void;
}

/**
 * Additive sine partial swell with slow cosine-like attack/release envelope,
 * organic partial micro-detuning, and spectral harmonic tilt.
 */
export function triggerSpectralBreathPad(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  freqs: readonly number[],
  opts: SpectralBreathOptions = {},
): void {
  if (freqs.length === 0) {
    opts.onVoiceEnd?.();
    return;
  }

  const attackSec = clamp(opts.attackSec ?? 2.4, 0.35, 6.0);
  const holdSec = clamp(opts.holdSec ?? 1.1, 0.1, 4.0);
  const releaseSec = clamp(opts.releaseSec ?? 4.2, 0.8, 9.0);
  const tilt = clamp(opts.tilt ?? 1.15, 0.4, 2.6);
  const peakGain = clamp(opts.gain ?? 0.085, 0.005, 0.25);
  const pan = clamp(opts.pan ?? 0, -1, 1);

  const env = ctx.createGain();
  const tPeak = time + attackSec;
  const tReleaseStart = tPeak + holdSec;
  const tEnd = tReleaseStart + releaseSec;

  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(peakGain, tPeak);
  env.gain.setValueAtTime(peakGain, tReleaseStart);
  env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(pan, time);
  // Subtle spatial drift across the duration of the breath
  panner.pan.linearRampToValueAtTime(clamp(pan * -0.5, -0.85, 0.85), tEnd);

  env.connect(panner);
  panner.connect(dest);

  const partials: Array<{ osc: OscillatorNode; gain: GainNode }> = [];
  let weightSum = 0;
  const weights: number[] = [];

  for (let i = 0; i < freqs.length; i++) {
    const w = 1 / Math.pow(i + 1, tilt);
    weights.push(w);
    weightSum += w;
  }

  const stopAt = tEnd + 0.08;
  for (let i = 0; i < freqs.length; i++) {
    const f = clamp(freqs[i], 55, 4200);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    // Gentle sub-cent organic beating per partial
    const driftCents = (i % 2 === 0 ? 1 : -1) * (1.2 + i * 0.7);
    osc.frequency.setValueAtTime(f, time);
    osc.detune.setValueAtTime(driftCents, time);
    osc.detune.linearRampToValueAtTime(-driftCents * 0.7, tEnd);

    const pGain = ctx.createGain();
    pGain.gain.value = weights[i] / Math.max(1e-4, weightSum);

    osc.connect(pGain);
    pGain.connect(env);

    osc.start(time);
    osc.stop(stopAt);
    partials.push({ osc, gain: pGain });
  }

  let cleaned = false;
  partials[0].osc.onended = () => {
    if (cleaned) return;
    cleaned = true;
    for (const p of partials) {
      p.osc.disconnect();
      p.gain.disconnect();
    }
    env.disconnect();
    panner.disconnect();
    opts.onVoiceEnd?.();
  };
}

// ---------------------------------------------------------------------------
// 6. Asymmetrical Euclidean Micro-Pulse (Muted Glass / Wood High-Q Telemetry)
// ---------------------------------------------------------------------------

/**
 * Emits an ultra-delicate muted glass/wood high-Q resonant impulse — subtle
 * bureaucratic telemetry surfacing ONLY under high Shadow Admin / Office
 * overload or insolvency (never a kick drum or dance beat).
 */
export function triggerEuclideanMicroPulse(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  freq: number,
  pan: number,
  intensity: number,
  onVoiceEnd?: () => void,
): void {
  const clampedIntensity = clamp(intensity, 0, 1);
  if (clampedIntensity < 0.02) {
    onVoiceEnd?.();
    return;
  }

  const safeFreq = clamp(freq, 520, 3600);
  const safePan = clamp(pan, -0.9, 0.9);
  const dur = 0.085;

  // Tiny 1.2ms filtered noise transient exciting a high-Q glass/wood resonator
  const impulse = ctx.createBufferSource();
  impulse.buffer = getShortNoiseBuffer(ctx);

  const impulseEnv = ctx.createGain();
  impulseEnv.gain.setValueAtTime(0.001, time);
  impulseEnv.gain.linearRampToValueAtTime(0.75, time + 0.0005);
  impulseEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.0022);

  // Primary high-Q glass overtone resonator
  const glassResonator = ctx.createBiquadFilter();
  glassResonator.type = 'bandpass';
  glassResonator.frequency.setValueAtTime(safeFreq, time);
  glassResonator.Q.setValueAtTime(16 + clampedIntensity * 10, time);

  // Subtle muted wooden body resonance an octave+fifth lower
  const woodResonator = ctx.createBiquadFilter();
  woodResonator.type = 'bandpass';
  woodResonator.frequency.setValueAtTime(Math.max(240, safeFreq * 0.42), time);
  woodResonator.Q.setValueAtTime(10, time);

  const woodMix = ctx.createGain();
  woodMix.gain.value = 0.42;

  const outEnv = ctx.createGain();
  const level = (0.018 + clampedIntensity * 0.048);
  outEnv.gain.setValueAtTime(level, time);
  outEnv.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(safePan, time);

  impulse.connect(impulseEnv);
  impulseEnv.connect(glassResonator);
  impulseEnv.connect(woodResonator);

  glassResonator.connect(outEnv);
  woodResonator.connect(woodMix);
  woodMix.connect(outEnv);

  outEnv.connect(panner);
  panner.connect(dest);

  // Exact cleanup after ring finishes
  const keeper = ctx.createConstantSource();
  keeper.offset.value = 0;
  const zeroSink = ctx.createGain();
  zeroSink.gain.value = 0;
  keeper.connect(zeroSink);
  zeroSink.connect(panner);

  impulse.start(time, 0, 0.005);
  keeper.start(time);
  keeper.stop(time + dur + 0.04);

  let cleaned = false;
  keeper.onended = () => {
    if (cleaned) return;
    cleaned = true;
    impulse.disconnect();
    impulseEnv.disconnect();
    glassResonator.disconnect();
    woodResonator.disconnect();
    woodMix.disconnect();
    outEnv.disconnect();
    panner.disconnect();
    keeper.disconnect();
    zeroSink.disconnect();
    onVoiceEnd?.();
  };
}

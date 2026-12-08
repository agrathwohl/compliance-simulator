/**
 * Inline Blob-URL `AudioWorkletProcessor` (`compliance-texture-processor`)
 * synthesizing sample-accurate velvet/pink atmospheric room dust, micro-granular
 * air bursts, and subtle slow-drifting architectural room tone modulated by
 * `AudioParam`s (`density`, `brightness`, `gain`).
 *
 * Includes a clean zero-dependency fallback (pre-computed stereo pink-noise +
 * velvet dust loop through a modulated filter bus) if `AudioWorklet` is
 * unavailable or blocked by strict CSP.
 */

export const TEXTURE_WORKLET_PROCESSOR_NAME = 'compliance-texture-processor';

/**
 * Self-contained pure JS source loaded into an AudioWorkletGlobalScope via
 * `Blob` URL. Uses Paul Kellet's pink-noise filter, a slow dual-frequency
 * drifting room-tone resonator, and sparse exponentially enveloped velvet dust.
 */
export const TEXTURE_WORKLET_SOURCE = `
class ComplianceTextureProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: 'density',
        defaultValue: 0.25,
        minValue: 0.0,
        maxValue: 1.0,
        automationRate: 'k-rate',
      },
      {
        name: 'brightness',
        defaultValue: 0.4,
        minValue: 0.05,
        maxValue: 1.0,
        automationRate: 'k-rate',
      },
      {
        name: 'gain',
        defaultValue: 0.0,
        minValue: 0.0,
        maxValue: 1.0,
        automationRate: 'k-rate',
      },
    ];
  }

  constructor() {
    super();
    this.seed = 2463534242 >>> 0;
    // Stereo Paul Kellet pink filter state
    this.bL = [0, 0, 0, 0, 0, 0, 0];
    this.bR = [0, 0, 0, 0, 0, 0, 0];
    // One-pole tone filters
    this.lpL = 0;
    this.lpR = 0;
    // Micro-granular velvet dust envelopes
    this.dustEnvL = 0;
    this.dustEnvR = 0;
    this.dustSignL = 1;
    this.dustSignR = 1;
    // Air-burst breath envelope
    this.airEnv = 0;
    this.airTarget = 0;
    // Slow-drifting room tone phase (irrational rates: 0.019 Hz & 0.031 Hz)
    this.phaseA = 0;
    this.phaseB = 1.37;
    this.roomTonePhase = 0;
    // Smoothed gain to avoid zipper artifacts
    this.smoothGain = 0;
  }

  nextRand() {
    let x = this.seed;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.seed = x >>> 0;
    return this.seed / 4294967296;
  }

  pinkSample(white, b) {
    b[0] = 0.99886 * b[0] + white * 0.0555179;
    b[1] = 0.99332 * b[1] + white * 0.0750759;
    b[2] = 0.96900 * b[2] + white * 0.1538520;
    b[3] = 0.86650 * b[3] + white * 0.3104856;
    b[4] = 0.55000 * b[4] + white * 0.5329522;
    b[5] = -0.7616 * b[5] - white * 0.0168980;
    const out = b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + white * 0.5362;
    b[6] = white * 0.115926;
    return out * 0.085;
  }

  process(_inputs, outputs, parameters) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;

    const outL = output[0];
    const outR = output.length > 1 ? output[1] : outL;
    const blockLen = outL.length;

    const density = parameters.density[0];
    const brightness = parameters.brightness[0];
    const targetGain = parameters.gain[0];

    // If completely muted and already settled to zero, output silence cheaply
    if (targetGain < 1e-5 && this.smoothGain < 1e-5) {
      outL.fill(0);
      if (outR !== outL) outR.fill(0);
      return true;
    }

    const sr = sampleRate || 48000;
    const invSr = 1 / sr;
    const twoPi = 6.283185307179586;

    // Filter alpha derived from brightness [0.05..1.0] -> cutoff ~[240 Hz .. 4600 Hz]
    const cutoffHz = 240 + Math.pow(brightness, 1.8) * 4360;
    const alpha = Math.min(0.85, (twoPi * cutoffHz) / (twoPi * cutoffHz + sr));

    // Sparse velvet micro-grain arrival rate (~1.2 to ~14 grains/sec per channel)
    const dustProb = (1.2 + density * 12.8) * invSr;
    const dustDecay = Math.exp(-invSr / (0.0022 + (1 - brightness) * 0.0045));

    // Rare soft micro-granular air bursts (~0.15 to ~0.95 bursts/sec)
    const airProb = (0.15 + density * 0.8) * invSr;
    const airDecay = Math.exp(-invSr / 0.16);

    const incA = twoPi * 0.019 * invSr;
    const incB = twoPi * 0.031 * invSr;
    const baseRoomHz = 54.5 + brightness * 11.5;

    for (let i = 0; i < blockLen; i++) {
      this.smoothGain += (targetGain - this.smoothGain) * 0.0018;

      const wL = this.nextRand() * 2 - 1;
      const wR = this.nextRand() * 2 - 1;

      const pL = this.pinkSample(wL, this.bL);
      const pR = this.pinkSample(wR, this.bR);

      // Sparse velvet dust impulses with gentle exponential decay
      if (this.nextRand() < dustProb) {
        this.dustEnvL = 0.09 + this.nextRand() * 0.16;
        this.dustSignL = this.nextRand() > 0.5 ? 1 : -1;
      }
      if (this.nextRand() < dustProb) {
        this.dustEnvR = 0.09 + this.nextRand() * 0.16;
        this.dustSignR = this.nextRand() > 0.5 ? 1 : -1;
      }
      this.dustEnvL *= dustDecay;
      this.dustEnvR *= dustDecay;

      // Occasional airy room breath burst
      if (this.nextRand() < airProb) {
        this.airTarget = 0.35 + this.nextRand() * 0.45;
      }
      this.airTarget *= airDecay;
      this.airEnv += (this.airTarget - this.airEnv) * 0.0012;

      // Slow-drifting subterranean architectural room tone
      this.phaseA += incA;
      this.phaseB += incB;
      if (this.phaseA > twoPi) this.phaseA -= twoPi;
      if (this.phaseB > twoPi) this.phaseB -= twoPi;

      const driftHz = baseRoomHz + Math.sin(this.phaseA) * 1.4 + Math.sin(this.phaseB) * 0.7;
      this.roomTonePhase += twoPi * driftHz * invSr;
      if (this.roomTonePhase > twoPi) this.roomTonePhase -= twoPi;

      const roomTone = Math.sin(this.roomTonePhase) * 0.042;
      const breathMod = 0.55 + 0.45 * Math.sin(this.phaseA * 0.7 + 0.4);

      const rawL =
        pL * (0.48 * breathMod + this.airEnv * 0.85) +
        this.dustEnvL * this.dustSignL * 0.24;
      const rawR =
        pR * (0.48 * breathMod + this.airEnv * 0.85) +
        this.dustEnvR * this.dustSignR * 0.24;

      this.lpL += alpha * (rawL - this.lpL);
      this.lpR += alpha * (rawR - this.lpR);

      const g = this.smoothGain;
      outL[i] = (this.lpL + roomTone) * g;
      if (outR !== outL) {
        outR[i] = (this.lpR + roomTone * 0.94) * g;
      }
    }

    return true;
  }
}

registerProcessor('${TEXTURE_WORKLET_PROCESSOR_NAME}', ComplianceTextureProcessor);
`;

export interface TextureBusHandle {
  readonly workletActive: boolean;
  readonly output: AudioNode;
  setParameters(
    density: number,
    brightness: number,
    gain: number,
    time: number,
    timeConstant?: number,
  ): void;
  dispose(): void;
}

/**
 * Generates a 4-second seamless stereo pink-noise + sparse velvet-dust buffer
 * used only when `AudioWorklet` is unavailable or blocked by CSP.
 */
function createFallbackTextureBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 4.0;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  let seed = 1983746251 >>> 0;
  const nextRand = (): number => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    seed = seed >>> 0;
    return seed / 4294967296;
  };

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    let dustEnv = 0;
    let dustSign = 1;
    const dustDecay = Math.exp(-1 / (sampleRate * 0.003));

    for (let i = 0; i < length; i++) {
      const white = nextRand() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.065;
      b6 = white * 0.115926;

      if (nextRand() < 6 / sampleRate) {
        dustEnv = 0.1 + nextRand() * 0.12;
        dustSign = nextRand() > 0.5 ? 1 : -1;
      }
      dustEnv *= dustDecay;

      // Smooth cosine loop crossfade near edges to prevent loop clicks
      const edgeSamples = Math.min(2048, Math.floor(length * 0.05));
      let fade = 1;
      if (i < edgeSamples) {
        fade = 0.5 - 0.5 * Math.cos((Math.PI * i) / edgeSamples);
      } else if (i > length - edgeSamples) {
        fade = 0.5 - 0.5 * Math.cos((Math.PI * (length - i)) / edgeSamples);
      }

      data[i] = (pink + dustEnv * dustSign * 0.18) * fade;
    }
  }

  return buffer;
}

function createFallbackTextureBus(ctx: AudioContext): TextureBusHandle {
  const source = ctx.createBufferSource();
  source.buffer = createFallbackTextureBuffer(ctx);
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  filter.Q.value = 0.7;

  const breathLfo = ctx.createOscillator();
  breathLfo.type = 'sine';
  breathLfo.frequency.value = 0.029;

  const breathDepth = ctx.createGain();
  breathDepth.gain.value = 0.18;

  const breathBus = ctx.createGain();
  breathBus.gain.value = 0.82;

  const output = ctx.createGain();
  output.gain.value = 0;

  breathLfo.connect(breathDepth);
  breathDepth.connect(breathBus.gain);

  source.connect(filter);
  filter.connect(breathBus);
  breathBus.connect(output);

  const now = ctx.currentTime;
  source.start(now);
  breathLfo.start(now);

  return {
    workletActive: false,
    output,
    setParameters(density, brightness, gain, time, tc = 0.18) {
      const clampedBright = Math.max(0.05, Math.min(1, brightness));
      const clampedDensity = Math.max(0, Math.min(1, density));
      const clampedGain = Math.max(0, Math.min(1, gain));
      const cutoff = 280 + Math.pow(clampedBright, 1.8) * 4100;
      filter.frequency.setTargetAtTime(cutoff, time, tc);
      // Scale effective level subtly by density to mirror AudioWorklet behavior
      const scaledGain = clampedGain * (0.65 + clampedDensity * 0.55);
      output.gain.setTargetAtTime(scaledGain, time, tc);
    },
    dispose() {
      try {
        source.stop();
      } catch {
        // Already stopped
      }
      try {
        breathLfo.stop();
      } catch {
        // Already stopped
      }
      source.disconnect();
      filter.disconnect();
      breathLfo.disconnect();
      breathDepth.disconnect();
      breathBus.disconnect();
      output.disconnect();
    },
  };
}

/**
 * Instantiates the custom Blob-URL `AudioWorkletNode` (`compliance-texture-processor`),
 * falling back cleanly to the looping stereo pink-noise/velvet-dust buffer bus
 * if `AudioWorklet` is unavailable or blocked.
 */
export async function createTextureBus(ctx: AudioContext): Promise<TextureBusHandle> {
  if (
    typeof AudioWorkletNode !== 'undefined' &&
    ctx.audioWorklet &&
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    let blobUrl: string | null = null;
    try {
      const blob = new Blob([TEXTURE_WORKLET_SOURCE], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(blobUrl);

      const workletNode = new AudioWorkletNode(ctx, TEXTURE_WORKLET_PROCESSOR_NAME, {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      });

      const densityParam = workletNode.parameters.get('density');
      const brightnessParam = workletNode.parameters.get('brightness');
      const gainParam = workletNode.parameters.get('gain');

      return {
        workletActive: true,
        output: workletNode,
        setParameters(density, brightness, gain, time, tc = 0.18) {
          const d = Math.max(0, Math.min(1, density));
          const b = Math.max(0.05, Math.min(1, brightness));
          const g = Math.max(0, Math.min(1, gain));
          densityParam?.setTargetAtTime(d, time, tc);
          brightnessParam?.setTargetAtTime(b, time, tc);
          gainParam?.setTargetAtTime(g, time, tc);
        },
        dispose() {
          workletNode.disconnect();
        },
      };
    } catch {
      // Fall back silently to buffer-based atmospheric texture
    } finally {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    }
  }

  return createFallbackTextureBus(ctx);
}

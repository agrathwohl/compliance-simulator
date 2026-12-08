import React, { useEffect, useRef } from 'react';
import {
  Activity,
  AlertCircle,
  Cpu,
  Loader2,
  Radio,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import { useAppStore } from '@/lib/appStore';
import {
  enableAudio,
  getLiveAnalyserData,
  setAudioConsoleOpen,
  setMasterVolume,
  setScoreStyle,
  toggleAudio,
  useAudioStore,
  type ScoreStyle,
} from '@/lib/audio';
import { cn } from '@/lib/cn';

const CANVAS_W = 320;
const CANVAS_H = 54;
const FFT_BAR_COUNT = 44;

const ENO_LOOP_PERIODS = ['7.3s', '11.1s', '13.7s', '17.9s'] as const;
const ENO_LOOP_BAR_CLASSES = [
  'bg-gradient-to-r from-amber-500 to-amber-300',
  'bg-gradient-to-r from-emerald-500 to-emerald-300',
  'bg-gradient-to-r from-cyan-500 to-sky-300',
  'bg-gradient-to-r from-sky-500 to-indigo-300',
] as const;

interface StyleOption {
  id: ScoreStyle;
  label: string;
  description: string;
}

const SCORE_STYLE_OPTIONS: ReadonlyArray<StyleOption> = [
  {
    id: 'bureaucratic-ambient',
    label: 'Bureaucratic Ambient',
    description: 'Eno · Sakamoto · Xenakis translucent JI clouds & coprime tape loops',
  },
  {
    id: 'deep-drone',
    label: 'Deep Drone',
    description: 'Oliveros · Lucier pure beating Just Intonation harmonics (pulse muted)',
  },
  {
    id: 'stochastic-experimental',
    label: 'Stochastic Exp.',
    description: 'Xenakis microtonal Poisson clouds, FM glass & irregular Euclidean clicks',
  },
];

function drawStaticDormantGrid(ctx: CanvasRenderingContext2D): void {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#04070e';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle dark oscilloscope reticle
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const y = Math.round((CANVAS_H * i) / 4);
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CANVAS_W, y + 0.5);
    ctx.stroke();
  }
  for (let x = 40; x < CANVAS_W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, CANVAS_H);
    ctx.stroke();
  }

  // Flat silent center horizon line
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(CANVAS_H / 2) + 0.5);
  ctx.lineTo(CANVAS_W, Math.round(CANVAS_H / 2) + 0.5);
  ctx.stroke();
}

/**
 * Floating dark-glass Aleatoric Score & UGen Console Drawer.
 *
 * ZERO-COMPUTATION GUARANTEE:
 * - Unmounts completely when `consoleOpen === false`.
 * - Runs ZERO `requestAnimationFrame` loops whenever `enabled === false` or
 *   `consoleOpen === false` (or while `launchMenuOpen === true`).
 * - Automatically shifts to `lg:right-[468px]` whenever `citationDrawerOpen` is true
 *   so it never overlaps the Citation Source Viewer Drawer.
 */
export function ScoreConsoleDrawer(): React.JSX.Element | null {
  const { citationDrawerOpen, launchMenuOpen } = useAppStore();
  const { enabled, initializing, masterVolume, style, consoleOpen, live, error } = useAudioStore();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldAnimateCanvas = enabled && consoleOpen && !launchMenuOpen;

  // Real-time 320x64 FFT spectrum + waveform visualizer — strictly gated on `enabled && consoleOpen`
  useEffect(() => {
    if (!consoleOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(CANVAS_W * dpr);
    const targetH = Math.round(CANVAS_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pure static single-paint frame when muted (ZERO rAF loop!)
    if (!shouldAnimateCanvas) {
      drawStaticDormantGrid(ctx);
      return;
    }

    const freqData = new Uint8Array(256);
    const timeData = new Uint8Array(512);
    let rafId = 0;

    // Precompute logarithmic-leaning bin windows across 256 FFT bins for balanced musical display
    const binRanges: Array<[number, number]> = [];
    for (let i = 0; i < FFT_BAR_COUNT; i++) {
      const t0 = i / FFT_BAR_COUNT;
      const t1 = (i + 1) / FFT_BAR_COUNT;
      const b0 = Math.max(1, Math.floor(Math.pow(t0, 1.75) * 180) + 1);
      const b1 = Math.max(b0, Math.min(255, Math.floor(Math.pow(t1, 1.75) * 180) + 1));
      binRanges.push([b0, b1]);
    }

    const barGradient = ctx.createLinearGradient(0, CANVAS_H, 0, 4);
    barGradient.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
    barGradient.addColorStop(0.55, 'rgba(16, 185, 129, 0.88)');
    barGradient.addColorStop(1, 'rgba(56, 189, 248, 0.95)');

    const drawFrame = () => {
      const active = getLiveAnalyserData(freqData, timeData);

      ctx.fillStyle = '#04070e';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle oscilloscope reticle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const y = Math.round((CANVAS_H * i) / 4);
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(CANVAS_W, y + 0.5);
        ctx.stroke();
      }
      for (let x = 64; x < CANVAS_W; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, CANVAS_H);
        ctx.stroke();
      }

      // FFT Spectrum Bars
      const slotW = CANVAS_W / FFT_BAR_COUNT;
      const barW = Math.max(2, slotW - 1.8);
      ctx.fillStyle = barGradient;

      for (let i = 0; i < FFT_BAR_COUNT; i++) {
        const [b0, b1] = binRanges[i];
        let peak = 0;
        if (active) {
          for (let b = b0; b <= b1; b++) {
            if (freqData[b] > peak) peak = freqData[b];
          }
        }
        const norm = Math.min(1, Math.pow((peak / 255) * 1.18, 0.88));
        const h = Math.max(1.5, norm * (CANVAS_H - 8));
        const x = i * slotW + 0.9;
        ctx.fillRect(x, CANVAS_H - h, barW, h);
      }

      // Time-Domain Waveform Overlay
      ctx.beginPath();
      const step = timeData.length / CANVAS_W;
      for (let x = 0; x < CANVAS_W; x++) {
        const sample = active ? (timeData[Math.floor(x * step)] - 128) / 128 : 0;
        const y = CANVAS_H * 0.5 - sample * (CANVAS_H * 0.42);
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 1.35;
      ctx.stroke();

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [consoleOpen, shouldAnimateCanvas]);

  if (!consoleOpen) return null;

  const volumePct = Math.round(masterVolume * 100);
  const tensionPct = Math.round(Math.max(0, Math.min(1, live.harmonicTension)) * 100);
  const activeStyleOption =
    SCORE_STYLE_OPTIONS.find((opt) => opt.id === style) ?? SCORE_STYLE_OPTIONS[0];

  const tensionBarClass =
    tensionPct >= 72
      ? 'bg-gradient-to-r from-amber-500 to-rose-500'
      : tensionPct >= 42
        ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
        : 'bg-gradient-to-r from-cyan-500 to-emerald-400';

  const tensionValueClass =
    tensionPct >= 72
      ? 'text-rose-300'
      : tensionPct >= 42
        ? 'text-amber-200'
        : 'text-emerald-300';

  const workletBadge = !enabled
    ? { label: 'Dormant', cls: 'border-slate-700/80 bg-slate-900/75 text-slate-400' }
    : live.workletActive
      ? { label: 'AudioWorklet', cls: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300' }
      : { label: 'Fallback', cls: 'border-amber-400/50 bg-amber-500/15 text-amber-200' };

  return (
    <aside
      id="score-console-drawer"
      role="region"
      aria-label="Aleatoric Score and UGen Console"
      data-lenis-prevent
      className={cn(
        'hud-panel hud-scanlines fixed top-[94px] right-4 z-40 flex max-h-[calc(100vh-256px)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#070c16]/95 text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.82)] transition-[transform,opacity] duration-200 ease-out will-change-transform',
        citationDrawerOpen && 'lg:-translate-x-[452px]',
        launchMenuOpen ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100',
      )}
    >
      {/* Subtle Top Signal Rail */}
      <div
        aria-hidden="true"
        className={cn(
          'h-0.5 w-full transition-colors duration-300',
          enabled
            ? 'bg-gradient-to-r from-emerald-400 via-amber-400 to-cyan-400'
            : 'bg-gradient-to-r from-slate-700 via-amber-500/50 to-slate-700',
        )}
      />

      {/* Drawer Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-950/75 px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              'h-2 w-2 shrink-0 rounded-full',
              enabled
                ? 'animate-pulse-soft bg-emerald-400 shadow-[0_0_8px_#10b981]'
                : 'bg-amber-500/50',
            )}
          />
          <span className="font-hud whitespace-nowrap text-[9.5px] font-semibold tracking-[0.13em] text-slate-200 uppercase">
            ALEATORIC SCORE · WEB AUDIO
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void toggleAudio()}
            className={cn(
              'font-hud inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[9.5px] font-semibold tracking-wider uppercase transition',
              enabled
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                : 'border-amber-400/50 bg-amber-500/12 text-amber-200 hover:border-amber-300 hover:bg-amber-500/25',
            )}
            title={enabled ? 'Mute Generative Score' : 'Enable Generative Score'}
          >
            {enabled ? (
              <>
                <Volume2 className="h-3 w-3" />
                <span>Mute</span>
              </>
            ) : initializing ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Init</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3 w-3" />
                <span>Enable</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setAudioConsoleOpen(false)}
            aria-label="Close Generative Score Console"
            title="Close Console"
            className="cursor-pointer rounded-md border border-slate-800 bg-slate-900/80 p-1 text-slate-400 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Compact Telemetry & Control Body */}
      <div className="flex flex-col gap-2 overflow-y-auto overscroll-contain p-2.5">
        {/* Explicit Zero-CPU Dormant Banner when Muted */}
        {!enabled && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-2">
            <p className="text-[10.5px] leading-snug text-amber-100/90">
              <span className="font-hud font-semibold text-amber-300">Dormant · 0% DSP CPU</span> — Zero
              AudioContext or score computation runs until you enable audio.
            </p>
            <button
              type="button"
              disabled={initializing}
              onClick={() => void enableAudio()}
              className="font-hud mt-1.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-300/75 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-slate-950 uppercase shadow-[0_8px_24px_rgba(245,158,11,0.28)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-75"
            >
              {initializing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Initializing DSP Engine…</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Enable Generative Score</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Runtime Web Audio Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-500/45 bg-rose-950/30 px-2 py-1.5 text-[10.5px] text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Master Volume Slider (0%–100%) */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="score-master-volume"
              className="font-hud flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.14em] text-slate-400 uppercase"
            >
              {volumePct === 0 ? (
                <VolumeX className="h-3 w-3 text-slate-500" />
              ) : (
                <Volume2 className="h-3 w-3 text-amber-400" />
              )}
              <span>Master Volume</span>
            </label>
            <span className="font-hud text-[10px] font-semibold text-amber-200">
              {volumePct}%
            </span>
          </div>
          <input
            id="score-master-volume"
            type="range"
            min={0}
            max={100}
            step={1}
            value={volumePct}
            onChange={(e) => setMasterVolume(Number(e.target.value) / 100)}
            className="tactical-slider"
          />
        </div>

        {/* Aesthetics Mode 3-Way Selector */}
        <div className="flex flex-col gap-1">
          <span className="font-hud flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
            <Waves className="h-3 w-3 text-cyan-400" />
            <span>Aesthetics Mode</span>
          </span>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Score aesthetics mode">
            {SCORE_STYLE_OPTIONS.map((opt) => {
              const isSelected = style === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setScoreStyle(opt.id)}
                  className={cn(
                    'font-hud flex cursor-pointer items-center justify-center rounded-lg border px-1.5 py-1 text-center text-[9px] leading-tight font-semibold transition',
                    isSelected
                      ? 'border-amber-400/75 bg-amber-500/18 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.16)]'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:bg-slate-800/80 hover:text-slate-100',
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="truncate text-[10px] leading-tight text-slate-400" title={activeStyleOption.description}>
            {activeStyleOption.description}
          </p>
        </div>

        {/* Real-Time Canvas Spectrum & Waveform Visualizer (320x54) */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-hud flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              <Activity className="h-3 w-3 text-emerald-400" />
              <span>Spectrum &amp; Waveform</span>
            </span>
            <span
              className={cn(
                'font-hud text-[8.5px] uppercase',
                enabled ? 'text-emerald-300' : 'text-slate-500',
              )}
            >
              {enabled ? 'LIVE FFT · 512pt' : 'STATIC · 0 RAF'}
            </span>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-slate-800/90 bg-[#04070e]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              aria-label="Live audio spectrum and waveform visualizer"
              className="block h-[54px] w-full"
            />
            {!enabled && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-hud rounded border border-slate-800/90 bg-[#070b14]/85 px-2 py-0.5 text-[8.5px] tracking-widest text-slate-400 uppercase">
                  Audio Graph Dormant
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live Generative Telemetry Grid */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-hud flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              <Radio className="h-3 w-3 text-amber-400" />
              <span>Live Generative Telemetry</span>
            </span>
            <span className="font-hud text-[8.5px] text-slate-500">
              ctx: {live.contextState}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {/* Tuning Root */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="font-hud text-[8px] tracking-wider text-slate-400 uppercase">
                Tuning Root
              </div>
              <div className="font-hud mt-0.5 truncate text-[10.5px] font-semibold text-amber-200">
                {live.rootNoteName} · {live.rootHz.toFixed(2)} Hz
              </div>
            </div>

            {/* Harmonic Mode */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="font-hud text-[8px] tracking-wider text-slate-400 uppercase">
                Harmonic Mode
              </div>
              <div className="font-hud mt-0.5 truncate text-[10px] font-semibold text-cyan-200">
                {live.modeName}
              </div>
            </div>

            {/* Room Convolver Space (full width) */}
            <div className="col-span-2 rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-hud text-[8px] tracking-wider text-slate-400 uppercase">
                  Room Convolver Space
                </span>
                <span className="font-hud text-[8px] text-slate-500">Dual IR A/B</span>
              </div>
              <div className="font-hud mt-0.5 truncate text-[10px] font-medium text-slate-100">
                {live.roomSpace}
              </div>
            </div>

            {/* Harmonic Tension */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="flex items-baseline justify-between gap-1">
                <span className="font-hud text-[8px] tracking-wider text-slate-400 uppercase">
                  Tension
                </span>
                <span className={cn('font-hud text-[10.5px] font-bold', tensionValueClass)}>
                  {tensionPct}%
                </span>
              </div>
              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800/90">
                <div
                  className={cn('h-full rounded-full transition-all duration-200', tensionBarClass)}
                  style={{ width: `${tensionPct}%` }}
                />
              </div>
            </div>

            {/* Stochastic Density λ */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="font-hud text-[8px] tracking-wider text-slate-400 uppercase">
                Stochastic λ
              </div>
              <div className="font-hud mt-0.5 flex items-baseline gap-1 text-[10.5px] font-bold text-slate-100">
                <span>{live.stochasticDensity.toFixed(2)}</span>
                <span className="text-[8.5px] font-normal text-slate-400">ev/s</span>
              </div>
            </div>

            {/* Active Voices */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="font-hud text-[8px] tracking-wider text-slate-400 uppercase">
                Active Voices
              </div>
              <div className="font-hud mt-0.5 flex items-center gap-1.5 text-[10.5px] font-bold text-slate-100">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    enabled && live.activeVoices > 0 ? 'bg-emerald-400' : 'bg-slate-600',
                  )}
                />
                <span>{live.activeVoices}</span>
                <span className="text-[8.5px] font-normal text-slate-400">UGens</span>
              </div>
            </div>

            {/* AudioWorklet vs Fallback Status */}
            <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
              <div className="font-hud flex items-center gap-1 text-[8px] tracking-wider text-slate-400 uppercase">
                <Cpu className="h-2.5 w-2.5 text-slate-500" />
                <span>Texture DSP</span>
              </div>
              <div className="mt-0.5">
                <span
                  className={cn(
                    'font-hud inline-flex rounded border px-1.5 py-0.5 text-[8.5px] leading-none font-semibold',
                    workletBadge.cls,
                  )}
                >
                  {workletBadge.label}
                </span>
              </div>
            </div>
          </div>

          {/* 4 Eno Coprime Tape-Loop Phase Indicators (7.3s / 11.1s / 13.7s / 17.9s) */}
          <div className="rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1.5">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-hud text-[8px] font-semibold tracking-wider text-slate-400 uppercase">
                Eno Coprime Tape Loops
              </span>
              <span className="font-hud text-[8px] text-slate-500">7.3 · 11.1 · 13.7 · 17.9s</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {ENO_LOOP_PERIODS.map((period, idx) => {
                const rawPhase = live.loopPhases[idx] ?? 0;
                const phase = Math.max(0, Math.min(1, Number.isFinite(rawPhase) ? rawPhase : 0));
                const phasePct = Math.round(phase * 100);
                return (
                  <div key={period} className="flex flex-col gap-0.5">
                    <div className="flex items-baseline justify-between gap-1 font-hud text-[8px]">
                      <span className="text-slate-300">{period}</span>
                      <span className="text-slate-500">{phasePct}%</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800/95">
                      <div
                        className={cn('h-full rounded-full', ENO_LOOP_BAR_CLASSES[idx])}
                        style={{ width: `${(phase * 100).toFixed(1)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Last Musical Gesture */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-900/65 px-2 py-1">
            <span className="font-hud flex shrink-0 items-center gap-1 text-[8px] tracking-wider text-slate-400 uppercase">
              <Sparkles className="h-2.5 w-2.5 text-amber-400" />
              <span>Last Gesture</span>
            </span>
            <span className="font-hud truncate text-[9.5px] font-medium text-amber-200">
              {live.lastGesture ?? 'Awaiting interaction'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

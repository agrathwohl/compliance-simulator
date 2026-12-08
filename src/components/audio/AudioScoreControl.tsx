import React, { useEffect, useRef } from 'react';
import { Loader2, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import {
  getLiveAnalyserData,
  toggleAudio,
  toggleAudioConsole,
  useAudioStore,
} from '@/lib/audio';
import { cn } from '@/lib/cn';

const MICRO_METER_BANDS: ReadonlyArray<readonly [number, number]> = [
  [1, 6], // Sub / Just Intonation drone root
  [7, 20], // Lower partials & warm harmonics
  [21, 56], // FM glass bells & Karplus plucks
  [57, 136], // Upper spectral air & texture shimmer
];

export interface AudioScoreControlProps {
  tabIndex?: number;
}

/**
 * Compact tactical top-HUD control group for the Generative Aleatoric Score.
 *
 * ZERO-COMPUTATION GUARANTEE:
 * - Audio defaults to muted (`enabled: false`).
 * - When `enabled === false`, renders pure static DOM with ZERO `requestAnimationFrame`
 *   loops and ZERO Web Audio allocations.
 * - Clicking the primary button invokes `toggleAudio()` synchronously inside the
 *   click event handler to satisfy browser Web Audio autoplay gesture policies.
 */
export function AudioScoreControl({ tabIndex }: AudioScoreControlProps): React.JSX.Element {
  const { enabled, initializing, consoleOpen } = useAudioStore();
  const barRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null, null]);

  // Run the 4-bar micro-meter rAF loop STRICTLY while audio is enabled
  useEffect(() => {
    if (!enabled) return;

    const freqData = new Uint8Array(256);
    const smoothed = new Float32Array(4);
    let rafId = 0;

    const tick = () => {
      const hasSignal = getLiveAnalyserData(freqData);
      for (let b = 0; b < MICRO_METER_BANDS.length; b++) {
        const [startBin, endBin] = MICRO_METER_BANDS[b];
        let sum = 0;
        const count = endBin - startBin + 1;
        if (hasSignal) {
          for (let i = startBin; i <= endBin; i++) {
            sum += freqData[i];
          }
        }
        const avg = count > 0 ? sum / (count * 255) : 0;
        // Perceptual gentle lift so ambient drone levels remain visibly alive
        const boosted = Math.min(1, Math.pow(avg * 2.4, 0.72));
        const target = hasSignal ? Math.max(0.18, boosted) : 0.16;
        smoothed[b] = smoothed[b] * 0.68 + target * 0.32;

        const barEl = barRefs.current[b];
        if (barEl) {
          barEl.style.transform = `scaleY(${smoothed[b].toFixed(3)})`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  const handleToggleAudio = () => {
    void toggleAudio();
  };

  return (
    <div className="inline-flex shrink-0 items-center" role="group" aria-label="Generative audio score controls">
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={handleToggleAudio}
        aria-pressed={enabled}
        data-audio-toggle="true"
        title={
          enabled
            ? 'Mute Generative Ambient Score (Shortcut: A)'
            : 'Enable Generative Ambient Score (Shortcut: A)'
        }
        className={cn(
          'font-hud inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-l-lg border px-2 py-1 text-[10px] font-semibold tracking-wide transition',
          enabled
            ? 'border-emerald-400/70 bg-emerald-500/18 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.24)] hover:bg-emerald-500/28'
            : initializing
              ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
              : 'border-amber-400/35 bg-slate-900/80 text-slate-200 hover:border-amber-300/75 hover:bg-slate-800/95 hover:text-amber-200',
        )}
      >
        {enabled ? (
          <>
            <span
              aria-hidden="true"
              className="inline-flex h-1.5 w-1.5 shrink-0 animate-pulse-soft rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]"
            />
            <Volume2 className="h-3 w-3 shrink-0 text-emerald-300" />
            <span>SCORE LIVE [A]</span>
            {/* Tiny 4-bar real-time micro-meter (mounted ONLY while enabled) */}
            <span
              aria-hidden="true"
              className="ml-0.5 inline-flex h-2.5 items-end gap-[2px]"
            >
              {MICRO_METER_BANDS.map((_, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    barRefs.current[idx] = el;
                  }}
                  style={{ transform: 'scaleY(0.22)' }}
                  className={cn(
                    'block h-full w-[2px] origin-bottom rounded-full will-change-transform',
                    idx < 2
                      ? 'bg-gradient-to-t from-emerald-500 to-emerald-300'
                      : 'bg-gradient-to-t from-amber-500 to-amber-300',
                  )}
                />
              ))}
            </span>
          </>
        ) : initializing ? (
          <>
            <Loader2 className="h-3 w-3 shrink-0 animate-spin text-amber-300" />
            <span>AUDIO INIT…</span>
          </>
        ) : (
          <>
            <VolumeX className="h-3 w-3 shrink-0 text-amber-400/80" />
            <span>AUDIO OFF [A]</span>
          </>
        )}
      </button>

      <button
        type="button"
        tabIndex={tabIndex}
        onClick={toggleAudioConsole}
        aria-expanded={consoleOpen}
        aria-controls="score-console-drawer"
        aria-label="Open Generative Score Console"
        data-audio-console-toggle="true"
        title="Open Generative Score Console"
        className={cn(
          'font-hud -ml-px inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-r-lg border px-1.5 py-1 text-[10px] transition',
          consoleOpen
            ? 'z-10 border-amber-400/75 bg-amber-500/22 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.22)]'
            : enabled
              ? 'border-emerald-400/55 bg-slate-900/85 text-emerald-300 hover:border-emerald-300 hover:bg-emerald-500/20'
              : 'border-amber-400/35 bg-slate-900/80 text-slate-300 hover:border-amber-300/75 hover:bg-slate-800/95 hover:text-amber-200',
        )}
      >
        <SlidersHorizontal className="h-3 w-3 shrink-0" />
      </button>
    </div>
  );
}

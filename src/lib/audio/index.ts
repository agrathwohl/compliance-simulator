/**
 * Public barrel for the non-linear generative & aleatoric Web Audio framework.
 *
 * Intentionally exports ONLY `types.ts` and the lightweight `audioStore.ts`
 * (NEVER `scoreEngine.ts`, `ugens.ts`, `composer.ts`, `scales.ts`, or
 * `workletSource.ts`) so Vite/Astro keeps the heavy Web Audio DSP engine in a
 * separate lazy chunk fetched strictly when the user enables audio.
 */

export * from './types';
export {
  subscribeAudioStore,
  getAudioState,
  getServerAudioState,
  useAudioStore,
  useAudioSelector,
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
  audioStoreActions,
} from './audioStore';

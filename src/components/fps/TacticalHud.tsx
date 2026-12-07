import React, { useEffect, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  FileText,
  Flag,
  Flame,
  KeyRound,
  Radio,
  Thermometer,
  X,
} from 'lucide-react';
import {
  getCameraTelemetry,
  requestCameraRoomJump,
  subscribeCameraTelemetry,
  type CameraTelemetry,
} from './cameraSpline';
import { CHAPTERS, TOOL_SLOTS, TOOL_SLOT_MAP } from '@/data/database';
import {
  openCitationById,
  setActiveChapter,
  setActiveTool,
  toggleFreeLookMode,
  useAppStore,
} from '@/lib/appStore';
import { cn } from '@/lib/cn';
import type { ChapterId, ToolSlotId } from '@/types';

const ROMAN_ACTS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

const COMPASS_MARKS: Array<{ deg: number; label: string; major: boolean }> = [
  { deg: 0, label: 'N', major: true },
  { deg: 45, label: 'NE', major: false },
  { deg: 90, label: 'E', major: true },
  { deg: 135, label: 'SE', major: false },
  { deg: 180, label: 'S', major: true },
  { deg: 225, label: 'SW', major: false },
  { deg: 270, label: 'W', major: true },
  { deg: 315, label: 'NW', major: false },
];

function ToolSlotIcon({ slot, className }: { slot: ToolSlotId; className?: string }): React.JSX.Element {
  switch (slot) {
    case 1:
      return <Thermometer className={className} />;
    case 2:
      return <Radio className={className} />;
    case 3:
      return <Flame className={className} />;
    case 4:
      return <KeyRound className={className} />;
    case 5:
      return <FileText className={className} />;
    case 6:
      return <Flag className={className} />;
  }
}

function shortestSignedAngle(targetDeg: number, currentDeg: number): number {
  let diff = ((targetDeg - currentDeg + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, n));
}

/**
 * Military-instrument-meets-editorial Tactical Citizen HUD overlay.
 * Container is `pointer-events-none` at `z-30` with `pointer-events-auto` interactive
 * controls, shifting cleanly left whenever `citationDrawerOpen` is true.
 */
export function TacticalHud(): React.JSX.Element {
  const { activeChapter, activeTool, freeLookMode, citationDrawerOpen, hudMetrics } = useAppStore();

  const [telemetry, setTelemetry] = useState<CameraTelemetry>(() => getCameraTelemetry());
  const [vitalsExpanded, setVitalsExpanded] = useState(true);

  useEffect(() => {
    return subscribeCameraTelemetry((next) => {
      setTelemetry(next);
    });
  }, []);

  // Context-aware default collapse/expand so Citizen Vitals never covers Story prose,
  // interactive cards, Act VII console, or the right-docked Citation Drawer.
  useEffect(() => {
    const syncVitalsDefault = () => {
      if (freeLookMode) {
        setVitalsExpanded(true);
        return;
      }
      const isWideDesktop = window.innerWidth >= 1280;
      const openIn3DZone =
        isWideDesktop && !citationDrawerOpen && activeChapter !== 'act-7-survival';
      setVitalsExpanded(openIn3DZone);
    };
    syncVitalsDefault();
    window.addEventListener('resize', syncVitalsDefault);
    return () => window.removeEventListener('resize', syncVitalsDefault);
  }, [freeLookMode, citationDrawerOpen, activeChapter]);

  const activeToolMeta = TOOL_SLOT_MAP[activeTool] ?? TOOL_SLOTS[0];
  const yawRounded = Math.round(telemetry.yawDeg) % 360;
  const isAct7Story = activeChapter === 'act-7-survival' && !freeLookMode;
  const hideCrosshair = isAct7Story;
  const dockVitalsInOpen3D = !freeLookMode && !citationDrawerOpen && !isAct7Story;

  // Derived progress bar percentages grounded directly in database totals
  const wakingPct = clampPct((hudMetrics.wakingHrsRemaining / 6205) * 100);
  const nonWorkFreeHrs = Math.max(0, Math.round(hudMetrics.wakingHrsRemaining - 2250));
  const compliancePct = clampPct((hudMetrics.complianceHrsSpent / 1167.54) * 100);
  const cashPct = clampPct((hudMetrics.postMortgageCashLeft / 34353) * 100);
  const ptoPct = clampPct((hudMetrics.ptoDaysLeft / 14) * 100);
  const shadowPct = clampPct(hudMetrics.mentalLoadPct);

  const handleChapterJump = (chapterId: ChapterId) => {
    setActiveChapter(chapterId, { syncTool: true, syncProgress: true });
    if (freeLookMode) {
      requestCameraRoomJump(chapterId);
      return;
    }
    const el = document.getElementById(chapterId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 select-none"
      aria-label="Tactical Citizen HUD"
    >
      {/* =================================================================== */}
      {/* TOP-CENTER COMPASS, LOCATION & CHAPTER JUMP BAR                     */}
      {/* =================================================================== */}
      <header
        className={cn(
          'pointer-events-none fixed left-3 right-3 top-3 flex flex-col items-center gap-1.5 transition-[padding] duration-300 ease-out',
          citationDrawerOpen && 'lg:pr-[456px]',
        )}
      >
        <div className="hud-panel hud-scanlines pointer-events-auto flex w-full max-w-[880px] flex-col gap-1.5 rounded-xl px-3 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.52)]">
          {/* Top telemetry strip: room, clock, live compass ribbon, Free-Look toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 md:flex-nowrap">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
              <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
              <span className="font-hud min-w-0 truncate text-[11px] font-semibold tracking-wider text-amber-200">
                {hudMetrics.activeRoom}
              </span>
              <span className="hidden shrink-0 text-slate-600 sm:inline">|</span>
              <span className="font-hud hidden shrink-0 text-[10px] text-slate-300 sm:inline">
                {hudMetrics.timeOfDay}
              </span>
              <span
                className={cn(
                  'font-hud hidden shrink-0 rounded border border-slate-700/70 bg-slate-900/75 px-1.5 py-0.5 text-[10px] text-slate-300',
                  citationDrawerOpen ? 'xl:inline' : 'md:inline',
                )}
              >
                DAY {hudMetrics.dayOfYear}/365
              </span>
              <span className="font-hud shrink-0 rounded border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                AGE {hudMetrics.age}
              </span>
            </div>

            {/* Live Yaw Degree Compass Ribbon */}
            <div
              className="relative hidden h-6 w-36 shrink-0 overflow-hidden rounded border border-slate-700/60 bg-slate-950/75 md:flex md:items-center md:justify-center"
              aria-hidden="true"
            >
              {/* Center lubber needle */}
              <div className="absolute left-1/2 top-0 h-1.5 w-px -translate-x-1/2 bg-amber-400" />
              <div className="relative h-full w-full">
                {COMPASS_MARKS.map((m) => {
                  const delta = shortestSignedAngle(m.deg, telemetry.yawDeg);
                  if (Math.abs(delta) > 78) return null;
                  const xPct = 50 + (delta / 75) * 50;
                  return (
                    <span
                      key={m.label}
                      style={{ left: `${xPct.toFixed(1)}%` }}
                      className={cn(
                        'font-hud absolute top-1/2 -translate-x-1/2 -translate-y-1/2 leading-none',
                        m.major
                          ? 'text-[10px] font-bold text-slate-100'
                          : 'text-[9px] text-slate-400',
                      )}
                    >
                      {m.label}
                    </span>
                  );
                })}
              </div>
              <span className="font-hud absolute right-1 top-0.5 rounded bg-slate-950/90 px-1 text-[8px] text-amber-400">
                {String(yawRounded).padStart(3, '0')}°
              </span>
            </div>

            {/* Free-Look Roam [F] Toggle Button */}
            <button
              type="button"
              onClick={toggleFreeLookMode}
              className={cn(
                'font-hud inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[10px] font-semibold tracking-wide transition',
                freeLookMode
                  ? 'border-emerald-400/75 bg-emerald-500/20 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.28)] hover:bg-emerald-500/30'
                  : 'border-amber-400/45 bg-amber-500/12 text-amber-200 hover:border-amber-300 hover:bg-amber-500/22',
              )}
              title="Toggle Counter-Strike Free-Look House Roam (Shortcut: F)"
            >
              {freeLookMode ? (
                <>
                  <X className="h-3 w-3" />
                  <span>Exit Roam [Esc]</span>
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3" />
                  <span>Free-Look Roam [F]</span>
                </>
              )}
            </button>
          </div>

          {/* Compact Chapter Jump Pills (Act I – VII) */}
          <nav
            className="flex items-center justify-between gap-1 border-t border-slate-700/45 pt-1.5"
            aria-label="Story chapter navigation"
          >
            <div className="flex flex-wrap items-center gap-1">
              {CHAPTERS.map((ch, idx) => {
                const isActive = activeChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleChapterJump(ch.id)}
                    title={`${ch.title} — ${ch.roomLabel}`}
                    className={cn(
                      'font-hud inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] transition',
                      isActive
                        ? 'border border-amber-400/60 bg-amber-500/20 font-semibold text-amber-200'
                        : 'border border-transparent bg-slate-900/55 text-slate-400 hover:border-slate-600/60 hover:bg-slate-800/75 hover:text-slate-100',
                    )}
                  >
                    <span>Act {ROMAN_ACTS[idx]}</span>
                    {isActive && (
                      <span className="hidden text-[9px] text-amber-300/90 sm:inline">
                        · {ch.shortTitle}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <span className="font-hud hidden items-center gap-1 text-[9px] text-slate-400 sm:inline-flex">
              <Compass className="h-3 w-3 text-slate-500" />
              <span>130 RECS</span>
            </span>
          </nav>
        </div>

        {/* Free-Look Roam Live Control Hint Banner */}
        {freeLookMode && (
          <div className="hud-panel pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border-emerald-500/35 px-3.5 py-1 text-[10px] text-slate-200">
            <span className="font-hud text-emerald-300">FREE-LOOK ACTIVE</span>
            <span className="text-slate-400">
              <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] text-slate-200">WASD</kbd>{' '}
              Walk Rooms
            </span>
            <span className="text-slate-400">
              <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] text-slate-200">DRAG</kbd>{' '}
              Look Around
            </span>
            <span className="text-slate-400">
              <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] text-slate-200">CLICK</kbd>{' '}
              Inspect 3D Directives
            </span>
            <span className="text-slate-400">
              <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] text-slate-200">1–6</kbd>{' '}
              Swap Tools
            </span>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* SUBTLE CENTER FPS CROSSHAIR                                         */}
      {/* =================================================================== */}
      {!hideCrosshair && (
        <div
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          aria-hidden="true"
        >
          <div
            className={cn(
              'relative flex h-5 w-5 items-center justify-center transition-all duration-150',
              telemetry.hoveredHotspot
                ? 'scale-125 opacity-95'
                : freeLookMode
                  ? 'scale-100 opacity-75'
                  : 'scale-90 opacity-30',
            )}
          >
            {/* 4 hairline precision ticks */}
            <span
              className={cn(
                'absolute top-0 h-1.5 w-px transition-colors',
                telemetry.hoveredHotspot ? 'bg-amber-400' : 'bg-slate-200',
              )}
            />
            <span
              className={cn(
                'absolute bottom-0 h-1.5 w-px transition-colors',
                telemetry.hoveredHotspot ? 'bg-amber-400' : 'bg-slate-200',
              )}
            />
            <span
              className={cn(
                'absolute left-0 h-px w-1.5 transition-colors',
                telemetry.hoveredHotspot ? 'bg-amber-400' : 'bg-slate-200',
              )}
            />
            <span
              className={cn(
                'absolute right-0 h-px w-1.5 transition-colors',
                telemetry.hoveredHotspot ? 'bg-amber-400' : 'bg-slate-200',
              )}
            />
            {/* Center precision dot */}
            <span
              className={cn(
                'h-1 w-1 rounded-full transition-colors',
                telemetry.hoveredHotspot
                  ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]'
                  : 'bg-slate-100',
              )}
            />
          </div>

          {telemetry.hoveredHotspot && (
            <div className="font-hud absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap rounded border border-amber-400/50 bg-[#070b14]/90 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-amber-200 shadow-lg">
              {telemetry.hoveredHotspot.label} · CLICK
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* CITIZEN VITALS CLUSTER (CS HP / ARMOR TELEMETRY)                    */}
      {/* Free-Look: bottom-left. Story Acts I–VI xl: docked in open 3D zone  */}
      {/* left of Loadout so story rail & interactive cards are 100% clear.   */}
      {/* =================================================================== */}
      <aside
        className={cn(
          'pointer-events-auto fixed bottom-3 left-3 z-30 transition-all duration-300 ease-out',
          vitalsExpanded ? 'w-[264px] sm:w-[284px]' : 'w-auto',
          dockVitalsInOpen3D && 'xl:left-auto xl:right-[364px]',
          dockVitalsInOpen3D && vitalsExpanded && 'xl:w-[272px]',
        )}
        aria-label="Citizen vitals telemetry"
      >
        <div className="hud-panel hud-scanlines overflow-hidden rounded-xl shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
          <button
            type="button"
            onClick={() => setVitalsExpanded((v) => !v)}
            className="flex w-full items-center justify-between gap-2.5 px-3 py-1.5 text-left hover:bg-white/[0.03]"
            aria-expanded={vitalsExpanded}
          >
            <span className="font-hud flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-300">
              <Activity className="h-3 w-3 text-amber-400" />
              <span>Citizen Vitals</span>
            </span>
            <span className="font-hud flex items-center gap-1.5 text-[10px] text-slate-400">
              {!vitalsExpanded && (
                <span className="text-amber-300">
                  {hudMetrics.complianceHrsSpent.toFixed(0)}h · {hudMetrics.mentalLoadPct}%
                </span>
              )}
              {vitalsExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" />
              )}
            </span>
          </button>

          {vitalsExpanded && (
            <div className="flex flex-col gap-2 border-t border-slate-700/45 px-3 py-2.5">
              {/* 1. WAKING HRS LEFT */}
              <VitalBarRow
                label="WAKING HRS LEFT"
                valueText={`${Math.round(hudMetrics.wakingHrsRemaining).toLocaleString()}h`}
                subText={`post-work ${nonWorkFreeHrs.toLocaleString()} / 3,955h`}
                pct={wakingPct}
                barClass="bg-gradient-to-r from-sky-500 to-cyan-300"
                valueClass="text-sky-200"
              />

              {/* 2. COMPLIANCE LOAD */}
              <VitalBarRow
                label="COMPLIANCE LOAD"
                valueText={`${hudMetrics.complianceHrsSpent.toFixed(1)}h`}
                subText="/ 1,168h yr"
                pct={compliancePct}
                barClass={
                  compliancePct > 75
                    ? 'bg-gradient-to-r from-amber-500 to-red-500'
                    : 'bg-gradient-to-r from-emerald-500 to-amber-400'
                }
                valueClass={compliancePct > 75 ? 'text-red-300' : 'text-amber-200'}
              />

              {/* 3. POST-MORTGAGE CASH */}
              <VitalBarRow
                label="POST-MORTGAGE CASH"
                valueText={`$${hudMetrics.postMortgageCashLeft.toLocaleString()}`}
                subText={`-$${hudMetrics.annualUsdSpent.toLocaleString()} spent`}
                pct={cashPct}
                barClass={
                  cashPct < 68
                    ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                    : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                }
                valueClass={cashPct < 68 ? 'text-amber-200' : 'text-emerald-200'}
              />

              {/* 4. PTO BANK + 5. SHADOW ADMIN compact 2-col row */}
              <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                <VitalBarRow
                  label="PTO BANK"
                  valueText={`${hudMetrics.ptoDaysLeft.toFixed(1)}d`}
                  subText="/ 7.0d sick"
                  pct={ptoPct}
                  barClass={
                    hudMetrics.ptoDaysLeft <= 9
                      ? 'bg-gradient-to-r from-red-500 to-amber-400'
                      : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                  }
                  valueClass={hudMetrics.ptoDaysLeft <= 9 ? 'text-amber-300' : 'text-slate-100'}
                  compact
                />
                <VitalBarRow
                  label="SHADOW ADMIN"
                  valueText={`${hudMetrics.mentalLoadPct}%`}
                  subText={hudMetrics.mentalLoadPct >= 80 ? 'OVERLOAD' : 'LOAD'}
                  pct={shadowPct}
                  barClass={
                    hudMetrics.mentalLoadPct >= 80
                      ? 'bg-gradient-to-r from-red-600 to-rose-400'
                      : 'bg-gradient-to-r from-amber-500 to-orange-400'
                  }
                  valueClass={hudMetrics.mentalLoadPct >= 80 ? 'text-red-300' : 'text-amber-200'}
                  compact
                />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* =================================================================== */}
      {/* BOTTOM-RIGHT LOADOUT SELECTOR ([1]–[6] NON-WEAPON COMPLIANCE TOOLS) */}
      {/* Shifts cleanly left when Citation Source Viewer Drawer is open!     */}
      {/* =================================================================== */}
      <aside
        className={cn(
          'pointer-events-auto fixed bottom-3 right-3 z-30 flex flex-col items-end gap-1.5 transition-[right] duration-300 ease-out',
          citationDrawerOpen && 'lg:right-[460px]',
        )}
        aria-label="Domestic compliance tool loadout"
      >
        {/* Active Tool Readout & Clickable Linked REC-ID Pills (hidden on Act VII Story so full-width deck stays clear) */}
        {!isAct7Story && (
          <div className="hud-panel hidden max-w-[332px] flex-col gap-1 rounded-xl px-3 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.5)] sm:flex">
            <div className="flex items-center justify-between gap-2">
              <span className="font-hud flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-100">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeToolMeta.accentHex }}
                />
                <span className="truncate">{activeToolMeta.fullName}</span>
              </span>
              <span className="font-hud shrink-0 text-[9px] text-slate-400">
                SLOT [{activeToolMeta.slot}]
              </span>
            </div>
            <p className="line-clamp-1 text-[10px] text-slate-300/90">{activeToolMeta.tagline}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              {activeToolMeta.featuredRecIds.slice(0, 4).map((recId) => (
                <button
                  key={recId}
                  type="button"
                  onClick={(e) => openCitationById(recId, { x: e.clientX, y: e.clientY })}
                  className="font-hud rounded border border-amber-400/35 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-medium text-amber-200 transition hover:border-amber-300 hover:bg-amber-500/25 hover:text-white"
                  title={`Inspect federal source for ${recId}`}
                >
                  {recId} ↗
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Interactive [1]–[6] Slot Strip */}
        <div className="hud-panel flex items-center gap-1 rounded-xl p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
          {TOOL_SLOTS.map((tool) => {
            const isActive = activeTool === tool.slot;
            return (
              <button
                key={tool.slot}
                type="button"
                onClick={() => setActiveTool(tool.slot)}
                title={`${tool.hudActionHint} — ${tool.fullName}`}
                className={cn(
                  'group relative flex flex-col items-center justify-center rounded-lg border px-2 py-1.5 transition-all duration-150',
                  isActive
                    ? 'border-amber-400/65 bg-slate-800/90 text-white shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                    : 'border-slate-700/45 bg-slate-950/60 text-slate-400 hover:border-slate-500/70 hover:bg-slate-900/80 hover:text-slate-100',
                )}
              >
                <span className="font-hud absolute left-1 top-0.5 text-[8px] opacity-75">
                  {tool.slot}
                </span>
                <ToolSlotIcon
                  slot={tool.slot}
                  className={cn(
                    'mt-1 h-3.5 w-3.5 transition-transform group-hover:scale-110',
                    isActive ? 'text-amber-300' : 'text-slate-400',
                  )}
                />
                <span className="font-hud mt-1 hidden text-[8px] font-medium tracking-tight sm:block">
                  {tool.shortName.split(' ')[0]}
                </span>
                {isActive && (
                  <span
                    className="absolute inset-x-1.5 bottom-0 h-0.5 rounded-full"
                    style={{ backgroundColor: tool.accentHex }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}

interface VitalBarRowProps {
  label: string;
  valueText: string;
  subText: string;
  pct: number;
  barClass: string;
  valueClass: string;
  compact?: boolean;
}

function VitalBarRow({
  label,
  valueText,
  subText,
  pct,
  barClass,
  valueClass,
  compact = false,
}: VitalBarRowProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-1.5">
        <span className="font-hud truncate text-[9px] font-medium tracking-wider text-slate-400">
          {label}
        </span>
        <div className="flex items-baseline gap-1">
          <span className={cn('font-hud text-[11px] font-bold leading-none', valueClass)}>
            {valueText}
          </span>
          {!compact && (
            <span className="font-hud text-[8.5px] text-slate-500">{subText}</span>
          )}
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
        <div
          className={cn('h-full rounded-full transition-all duration-300 ease-out', barClass)}
          style={{ width: `${pct.toFixed(1)}%` }}
        />
      </div>
      {compact && <span className="font-hud text-[8px] text-slate-500">{subText}</span>}
    </div>
  );
}

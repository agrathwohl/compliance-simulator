import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  EYE_HEIGHT,
  computeCompassYawDeg,
  createHouseCameraRig,
  publishCameraTelemetry,
  resolveWalkCollision,
  subscribeCameraRoomJump,
} from './cameraSpline';
import { createHeldToolsRig } from './heldTools';
import { buildFirstPersonHouse, type HotspotDef } from './houseGeometry';
import { getChapterMapForPersona } from '@/data/database';
import {
  getAppState,
  openCitationById,
  setActiveTool,
  setFreeLookMode,
  toggleFreeLookMode,
  useAppStore,
} from '@/lib/appStore';
import { getAudioState, pushCameraTelemetry, triggerAudioGesture } from '@/lib/audio';
import { cn } from '@/lib/cn';
import type { PersonaId, ToolSlotId } from '@/types';

const FALLBACK_HOTSPOTS: Array<{
  recId: string;
  label: string;
  room: string;
  personas?: PersonaId[];
}> = [
  { recId: 'REC-021', label: 'ALARM 06:00 · 7H SLEEP', room: 'Bedroom' },
  {
    recId: 'REC-131',
    label: 'MAMMOGRAM 40+ · REC-131',
    room: 'Bedroom',
    personas: ['married-mother', 'single-female'],
  },
  { recId: 'REC-031', label: 'FRIDGE 40°F · 4-DAY RULE', room: 'Kitchen' },
  {
    recId: 'REC-146',
    label: 'SCHOOL LUNCH · REC-146',
    room: 'Kitchen',
    personas: ['married-father', 'married-mother'],
  },
  {
    recId: 'REC-073',
    label: '4x WATER KIT · REC-073',
    room: 'Kitchen',
    personas: ['married-father', 'married-mother'],
  },
  { recId: 'REC-041', label: 'RADON 4.2 pCi/L · MITIGATE', room: 'Utility Bay' },
  {
    recId: 'REC-160',
    label: 'CHILD LOCKS · REC-160',
    room: 'Utility Bay',
    personas: ['married-father', 'married-mother'],
  },
  {
    recId: 'REC-088',
    label: 'FORM 1040 · PUB 523 BASIS',
    room: 'Home Office',
    personas: ['single-male', 'single-female'],
  },
  {
    recId: 'REC-177',
    label: 'MFJ 1040 / CTC · REC-177',
    room: 'Home Office',
    personas: ['married-father', 'married-mother'],
  },
  {
    recId: 'REC-182',
    label: 'TERM LIFE / 529 · REC-182',
    room: 'Home Office',
    personas: ['married-father', 'married-mother'],
  },
  {
    recId: 'REC-006',
    label: 'COLONOSCOPY · ADULT DRIVER',
    room: 'Entry Hallway',
    personas: ['single-male', 'single-female'],
  },
  {
    recId: 'REC-157',
    label: 'BOOSTER SEAT · REC-157',
    room: 'Entry Hallway',
    personas: ['married-father', 'married-mother'],
  },
  {
    recId: 'REC-138',
    label: 'WELL-CHILD VAX · REC-138',
    room: 'Entry Hallway',
    personas: ['married-father', 'married-mother'],
  },
  { recId: 'REC-111', label: '811 UTILITY DIG FLAGS', room: 'Front Yard' },
  {
    recId: 'REC-161',
    label: 'YOUTH HELMETS · REC-161',
    room: 'Front Yard',
    personas: ['married-father', 'married-mother'],
  },
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

function isHotspotActiveForPersona(
  personas: PersonaId[] | undefined,
  persona: PersonaId,
): boolean {
  return !personas || personas.includes(persona);
}

function isObjectTreeVisible(obj: THREE.Object3D | null): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (!curr.visible) return false;
    curr = curr.parent;
  }
  return true;
}

/**
 * Full-viewport fixed Three.js First-Person House & Viewmodel Renderer.
 * Projects diegetic 3D hotspot markers cleanly into DOM space (full interactive
 * reticle tags in Free-Look mode; restrained right-side ambient callouts in Story mode;
 * suppressed cleanly while the Launch Menu is open as the camera breathes cinematically).
 */
export function FirstPersonHouseCanvas(): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hotspotButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [hotspotsList, setHotspotsList] = useState<HotspotDef[]>([]);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);

  const {
    persona,
    motherWorkMode,
    launchMenuOpen,
    freeLookMode,
    activeChapter,
    citationDrawerOpen,
  } = useAppStore();

  // Store hovered DOM hotspot info in ref so RAF loop can publish cleanly to TacticalHud
  const domHoveredRef = useRef<{ recId: string; label: string } | null>(null);

  // Filter interactive DOM hotspots cleanly to the currently active persona
  const activeHotspots = useMemo(
    () => hotspotsList.filter((hs) => isHotspotActiveForPersona(hs.personas, persona)),
    [hotspotsList, persona],
  );

  // Clear hover state whenever persona switches or Launch Menu opens
  useEffect(() => {
    if (launchMenuOpen) {
      domHoveredRef.current = null;
      setHoveredHotspotId(null);
    }
  }, [launchMenuOpen, persona]);

  // Emit subtle spatial breath gesture on Free-Look mode transitions (keyboard [F]/[Esc] or HUD toggle)
  const prevFreeLookAudioRef = useRef<boolean>(freeLookMode);
  useEffect(() => {
    if (prevFreeLookAudioRef.current === freeLookMode) return;
    prevFreeLookAudioRef.current = freeLookMode;
    triggerAudioGesture('freelook-toggle', { active: freeLookMode });
  }, [freeLookMode]);

  // Global keyboard shortcuts: 1-6 swap compliance tools, F toggles Free-Look, Esc exits Free-Look
  // Suppressed completely while launchMenuOpen === true
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const current = getAppState();
      if (current.launchMenuOpen) return;

      if (e.key >= '1' && e.key <= '6') {
        const slot = Number(e.key) as ToolSlotId;
        setActiveTool(slot);
        triggerAudioGesture('tool-swap', { slot });
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFreeLookMode();
        return;
      }

      if (e.key === 'Escape') {
        // If a citation drawer or popup is open, let CitationSystemRoot dismiss it first
        if (!current.citationDrawerOpen && !current.hyperlinkPopup && current.freeLookMode) {
          setFreeLookMode(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main Three.js engine lifecycle (single WebGLRenderer across all persona switches!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setWebglUnavailable(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d16');
    scene.fog = new THREE.FogExp2('#0c111e', 0.022);

    const camera = new THREE.PerspectiveCamera(
      58,
      Math.max(0.2, window.innerWidth / Math.max(1, window.innerHeight)),
      0.08,
      110,
    );

    const initialState = getAppState();
    const house = buildFirstPersonHouse();
    house.setPersona(initialState.persona);
    scene.add(house.root);
    setHotspotsList(house.hotspots);

    let activeScenePersona: PersonaId = initialState.persona;

    const cameraRig = createHouseCameraRig();
    const heldTools = createHeldToolsRig(initialState.activeTool, initialState.persona);
    heldTools.resize(window.innerWidth / Math.max(1, window.innerHeight));

    // Initial spline pose (starts sunlit when Launch Menu is open)
    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const startProgress = initialState.launchMenuOpen ? 0.19 : initialState.scrollProgress;
    cameraRig.sampleSpline(startProgress, targetPos, targetLook);

    const currentPos = targetPos.clone();
    const currentLook = targetLook.clone();
    camera.position.copy(currentPos);
    camera.lookAt(currentLook);

    // Free-look & Launch-Menu cinematic drift state
    let prevFreeLook = initialState.freeLookMode;
    let prevLaunchMenu = initialState.launchMenuOpen;
    let menuDriftTime = 0;
    let freeYaw = 0;
    let freePitch = 0;
    let targetFreeYaw = 0;
    let targetFreePitch = 0;
    const freePos = currentPos.clone();
    const freeVel = new THREE.Vector3();
    let smoothFloorY = 0;

    // Input trackers
    const pressedKeys = new Set<string>();
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMovedDist = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let normMouseX = 0;
    let normMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let prevScrollProgress = initialState.scrollProgress;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    reducedMotionQuery.addEventListener?.('change', onMotionChange);

    // Sync Free-Look yaw/pitch from current camera direction
    const syncFreeLookFromCamera = () => {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      freePos.copy(camera.position);
      freeYaw = Math.atan2(-dir.x, -dir.z);
      freePitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.92, 0.92));
      targetFreeYaw = freeYaw;
      targetFreePitch = freePitch;
      freeVel.set(0, 0, 0);
      smoothFloorY = camera.position.y - EYE_HEIGHT;
    };

    // Handle Chapter Jump warps while in Free-Look mode
    const unsubJump = subscribeCameraRoomJump((chapterId) => {
      const st = getAppState();
      if (!st.freeLookMode || st.launchMenuOpen) return;
      const p = new THREE.Vector3();
      const l = new THREE.Vector3();
      cameraRig.getChapterPose(chapterId, p, l);
      freePos.copy(p);
      smoothFloorY = p.y - EYE_HEIGHT;
      const dir = l.clone().sub(p).normalize();
      freeYaw = Math.atan2(-dir.x, -dir.z);
      freePitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.88, 0.88));
      targetFreeYaw = freeYaw;
      targetFreePitch = freePitch;
      freeVel.set(0, 0, 0);
    });

    // Raycaster for direct clicks / aim hover on 3D hotspot meshes in Free-Look mode
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    function findHotspotAncestor(
      obj: THREE.Object3D | null,
      personaNow: PersonaId,
    ): { recId: string; label: string } | null {
      if (!isObjectTreeVisible(obj)) return null;
      let curr: THREE.Object3D | null = obj;
      while (curr) {
        if (typeof curr.userData?.hotspotRecId === 'string') {
          const allowed = curr.userData.hotspotPersonas as PersonaId[] | undefined;
          if (!isHotspotActiveForPersona(allowed, personaNow)) {
            return null;
          }
          return {
            recId: curr.userData.hotspotRecId,
            label: String(curr.userData.hotspotLabel ?? curr.userData.hotspotRecId),
          };
        }
        curr = curr.parent;
      }
      return null;
    }

    function raycastHotspotAtClient(
      clientX: number,
      clientY: number,
      personaNow: PersonaId,
    ): { recId: string; label: string } | null {
      const rect = canvas!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const wallHits =
        house.occluders.length > 0 ? raycaster.intersectObjects(house.occluders, false) : [];
      const maxRayDist = wallHits.length > 0 ? Math.min(14, wallHits[0].distance - 0.02) : 14;
      const hits = raycaster.intersectObjects(house.raycastTargets, true);
      for (const hit of hits) {
        if (hit.distance > maxRayDist) break;
        const found = findHotspotAncestor(hit.object, personaNow);
        if (found) return found;
      }
      return null;
    }

    // Event listeners
    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      heldTools.resize(w / h);
    };

    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const st = getAppState();
      if (st.launchMenuOpen) return;
      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ShiftLeft' ||
        code === 'ShiftRight'
      ) {
        pressedKeys.add(code);
        if (st.freeLookMode && code.startsWith('Arrow')) {
          e.preventDefault();
        }
      }
    };

    const onWindowKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
    };

    const onWindowBlur = () => {
      pressedKeys.clear();
      isDragging = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      normMouseX = (e.clientX / w) * 2 - 1;
      normMouseY = (e.clientY / h) * 2 - 1;

      const st = getAppState();
      if (isDragging && st.freeLookMode && !st.launchMenuOpen) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragMovedDist += Math.hypot(dx, dy);

        const sensitivity = 0.0042;
        targetFreeYaw -= dx * sensitivity;
        targetFreePitch = THREE.MathUtils.clamp(
          targetFreePitch - dy * sensitivity,
          -Math.PI * 0.34,
          Math.PI * 0.34,
        );
      }
    };

    const onCanvasPointerDown = (e: PointerEvent) => {
      const st = getAppState();
      if (!st.freeLookMode || st.launchMenuOpen) return;
      if (e.button !== 0) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragMovedDist = 0;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic events
      }
    };

    const onCanvasPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      const st = getAppState();
      if (st.freeLookMode && !st.launchMenuOpen && dragMovedDist < 7) {
        const hit = raycastHotspotAtClient(dragStartX, dragStartY, st.persona);
        if (hit) {
          triggerAudioGesture('hotspot-inspect', { recId: hit.recId });
          openCitationById(hit.recId, { x: e.clientX, y: e.clientY });
        }
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onWindowKeyDown);
    window.addEventListener('keyup', onWindowKeyUp);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    canvas.addEventListener('pointerup', onCanvasPointerUp);
    canvas.addEventListener('pointercancel', onCanvasPointerUp);

    // Scratch vectors allocated once (zero GC pressure in 60fps RAF loop)
    const scratchDir = new THREE.Vector3();
    const scratchRight = new THREE.Vector3();
    const scratchUp = new THREE.Vector3(0, 1, 0);
    const scratchLookFinal = new THREE.Vector3();
    const scratchForward = new THREE.Vector3();
    const scratchMove = new THREE.Vector3();
    const scratchProj = new THREE.Vector3();
    const scratchToSpot = new THREE.Vector3();
    const scratchBg = new THREE.Color();
    const bgDawn = new THREE.Color('#0c111e');
    const bgOffice = new THREE.Color('#070b14');
    const bgDusk = new THREE.Color('#131124');

    const clock = new THREE.Clock();
    let rafId = 0;
    let telemetryTimer = 0;
    let audioTelemetryTimer = 0;
    let rayHoverTimer = 0;
    let occlusionTimer = 0;
    let rayHoveredHotspot: { recId: string; label: string } | null = null;
    const occludedMap = new Map<string, boolean>();
    const occlusionRay = new THREE.Raycaster();
    const scratchSpotDir = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const app = getAppState();

      // Dynamically toggle familyGroup / soloGroup / femaleGroup without recreating WebGLRenderer
      if (app.persona !== activeScenePersona) {
        activeScenePersona = app.persona;
        house.setPersona(app.persona);
        occludedMap.clear();
        rayHoveredHotspot = null;
        domHoveredRef.current = null;
      }

      // Detect Launch Menu open/close transitions cleanly
      if (app.launchMenuOpen && !prevLaunchMenu) {
        isDragging = false;
        pressedKeys.clear();
        rayHoveredHotspot = null;
      } else if (!app.launchMenuOpen && prevLaunchMenu) {
        prevScrollProgress = app.scrollProgress;
        if (app.freeLookMode) {
          syncFreeLookFromCamera();
        }
      }
      prevLaunchMenu = app.launchMenuOpen;

      // Detect Free-Look entry transition cleanly (when menu is closed)
      if (!app.launchMenuOpen) {
        if (app.freeLookMode && !prevFreeLook) {
          syncFreeLookFromCamera();
        } else if (!app.freeLookMode && prevFreeLook) {
          isDragging = false;
          pressedKeys.clear();
          currentPos.copy(camera.position);
          camera.getWorldDirection(scratchDir);
          currentLook.copy(camera.position).addScaledVector(scratchDir, 3.0);
        }
        prevFreeLook = app.freeLookMode;
      }

      // Smooth mouse parallax
      const mouseDamp = 1 - Math.exp(-dt * 7);
      smoothMouseX = THREE.MathUtils.lerp(smoothMouseX, normMouseX, mouseDamp);
      smoothMouseY = THREE.MathUtils.lerp(smoothMouseY, normMouseY, mouseDamp);

      let moveIntensity = 0;
      let effectiveProgress = app.scrollProgress;

      if (app.launchMenuOpen) {
        // Cinematic slow-breathing camera drift across the sunlit house behind the Launch Menu
        if (!reducedMotion) {
          menuDriftTime += dt;
        }
        // Smooth oscillation across sunlit Bedroom -> Kitchen -> Hallway -> Porch (0.16..0.76)
        const wave = 0.5 - 0.5 * Math.cos(menuDriftTime * 0.085);
        effectiveProgress = reducedMotion ? 0.21 : 0.16 + wave * 0.6;

        cameraRig.sampleSpline(effectiveProgress, targetPos, targetLook);
        const driftDamp = reducedMotion ? 1 : 1 - Math.exp(-dt * 1.9);
        currentPos.lerp(targetPos, driftDamp);
        currentLook.lerp(targetLook, driftDamp);

        const breatheY = reducedMotion ? 0 : Math.sin(menuDriftTime * 0.65) * 0.035;
        camera.position.set(currentPos.x, currentPos.y + breatheY, currentPos.z);

        scratchDir.copy(currentLook).sub(camera.position);
        const dist = Math.max(0.5, scratchDir.length());
        scratchDir.normalize();
        scratchRight.crossVectors(scratchDir, scratchUp).normalize();

        const panWave = reducedMotion ? 0 : Math.sin(menuDriftTime * 0.28) * 0.14;
        const tiltWave = reducedMotion ? 0 : Math.cos(menuDriftTime * 0.21) * 0.035;
        scratchLookFinal
          .copy(currentLook)
          .addScaledVector(scratchRight, dist * (panWave + smoothMouseX * 0.04))
          .addScaledVector(scratchUp, dist * tiltWave);

        camera.lookAt(scratchLookFinal);
        moveIntensity = reducedMotion ? 0 : 0.16;
        rayHoveredHotspot = null;
      } else if (app.freeLookMode) {
        // Free-Look WASD + Mouse-drag Counter-Strike exploration
        const rotDamp = 1 - Math.exp(-dt * 16);
        freeYaw = THREE.MathUtils.lerp(freeYaw, targetFreeYaw, rotDamp);
        freePitch = THREE.MathUtils.lerp(freePitch, targetFreePitch, rotDamp);

        scratchForward.set(-Math.sin(freeYaw), 0, -Math.cos(freeYaw)).normalize();
        scratchRight.set(Math.cos(freeYaw), 0, -Math.sin(freeYaw)).normalize();

        scratchMove.set(0, 0, 0);
        if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) scratchMove.add(scratchForward);
        if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) scratchMove.sub(scratchForward);
        if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) scratchMove.add(scratchRight);
        if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) scratchMove.sub(scratchRight);

        const sprint = pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight');
        const speedLimit = sprint ? 5.0 : 3.35;

        if (scratchMove.lengthSq() > 0.001) {
          scratchMove.normalize().multiplyScalar(speedLimit);
        }
        const velDamp = 1 - Math.exp(-dt * 10);
        freeVel.lerp(scratchMove, velDamp);

        const nextX = freePos.x + freeVel.x * dt;
        const nextZ = freePos.z + freeVel.z * dt;
        const resolved = resolveWalkCollision(freePos.x, freePos.z, nextX, nextZ);
        freePos.x = resolved.x;
        freePos.z = resolved.z;

        smoothFloorY = THREE.MathUtils.lerp(smoothFloorY, resolved.floorY, 1 - Math.exp(-dt * 9));
        moveIntensity = Math.min(1.3, freeVel.length() / 3.4);

        const headBob = reducedMotion ? 0 : Math.sin(elapsed * 9.5) * 0.022 * moveIntensity;
        camera.position.set(freePos.x, smoothFloorY + EYE_HEIGHT + headBob, freePos.z);

        const cosPitch = Math.cos(freePitch);
        scratchDir.set(
          -Math.sin(freeYaw) * cosPitch,
          Math.sin(freePitch),
          -Math.cos(freeYaw) * cosPitch,
        );
        scratchLookFinal.copy(camera.position).add(scratchDir);
        camera.lookAt(scratchLookFinal);

        // Periodic center-reticle raycast in Free-Look (~12Hz), strictly wall-occluded
        rayHoverTimer += dt;
        if (rayHoverTimer >= 0.085) {
          rayHoverTimer = 0;
          pointerNdc.set(0, 0);
          raycaster.setFromCamera(pointerNdc, camera);
          const wallHits =
            house.occluders.length > 0 ? raycaster.intersectObjects(house.occluders, false) : [];
          const maxRayDist =
            wallHits.length > 0 ? Math.min(8.5, wallHits[0].distance - 0.02) : 8.5;
          const hits = raycaster.intersectObjects(house.raycastTargets, true);
          let found: { recId: string; label: string } | null = null;
          for (const hit of hits) {
            if (hit.distance > maxRayDist) break;
            found = findHotspotAncestor(hit.object, app.persona);
            if (found) break;
          }
          rayHoveredHotspot = found;
        }
      } else {
        // Story Mode Catmull-Rom walkthrough synced smoothly with scrollProgress
        cameraRig.sampleSpline(app.scrollProgress, targetPos, targetLook);
        const posDamp = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);
        currentPos.lerp(targetPos, posDamp);
        currentLook.lerp(targetLook, posDamp);

        const scrollDelta = Math.abs(app.scrollProgress - prevScrollProgress);
        prevScrollProgress = app.scrollProgress;
        moveIntensity = THREE.MathUtils.clamp((scrollDelta / Math.max(dt, 0.008)) * 5.2, 0, 1.25);

        const stepBob = reducedMotion ? 0 : Math.sin(elapsed * 8.5) * 0.015 * moveIntensity;
        camera.position.set(currentPos.x, currentPos.y + stepBob, currentPos.z);

        // Apply subtle ±5° mouse-look parallax around spline look target
        scratchDir.copy(currentLook).sub(camera.position);
        const dist = Math.max(0.5, scratchDir.length());
        scratchDir.normalize();
        scratchRight.crossVectors(scratchDir, scratchUp).normalize();

        const parallaxScale = reducedMotion ? 0 : 0.088; // ~5 degrees
        scratchLookFinal
          .copy(currentLook)
          .addScaledVector(scratchRight, smoothMouseX * dist * parallaxScale)
          .addScaledVector(scratchUp, -smoothMouseY * dist * (parallaxScale * 0.72));

        camera.lookAt(scratchLookFinal);
        rayHoveredHotspot = null;
      }

      // Dynamic fog & backdrop mood tint across chapters (or Launch Menu sunlit drift)
      if (effectiveProgress < 0.52) {
        scratchBg.lerpColors(bgDawn, bgOffice, THREE.MathUtils.clamp(effectiveProgress / 0.52, 0, 1));
      } else {
        scratchBg.lerpColors(bgOffice, bgDusk, THREE.MathUtils.clamp((effectiveProgress - 0.52) / 0.48, 0, 1));
      }
      scene.background = scratchBg;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scratchBg);
        scene.fog.density = effectiveProgress > 0.7 ? 0.015 : 0.022;
      }

      // Update live house props & persona-reactive held compliance tool viewmodel
      house.update(elapsed, dt, effectiveProgress, reducedMotion);
      heldTools.update({
        elapsed,
        dt,
        activeTool: app.activeTool,
        persona: app.persona,
        lookOffsetX: app.launchMenuOpen
          ? Math.sin(menuDriftTime * 0.4) * 0.25
          : app.freeLookMode
            ? (targetFreeYaw - freeYaw) * 2.2
            : smoothMouseX,
        lookOffsetY: app.launchMenuOpen
          ? Math.cos(menuDriftTime * 0.32) * 0.15
          : app.freeLookMode
            ? (targetFreePitch - freePitch) * 2.2
            : smoothMouseY,
        moveIntensity,
        reducedMotion,
        shiftLeftForDrawer: !app.launchMenuOpen && app.citationDrawerOpen && window.innerWidth >= 1024,
      });

      // Render Pass 1: 3D Architectural House & Yard
      renderer.clear();
      renderer.render(scene, camera);

      // Render Pass 2: First-Person Held Compliance Tool (never clips walls!)
      renderer.clearDepth();
      renderer.render(heldTools.scene, heldTools.camera);

      // Project interactive 3D hotspots into DOM overlay cleanly (zero React re-renders!)
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      camera.getWorldDirection(scratchForward);

      const suppressHotspots =
        app.launchMenuOpen || (!app.freeLookMode && app.activeChapter === 'act-7-survival');
      const rightViewportLimit = app.citationDrawerOpen && vw >= 1024 ? vw - 460 : vw;
      const storyRailRightEdge = vw >= 1024 ? Math.min(vw * 0.54, 780) : vw * 0.12;
      const bottomSafeLimit = app.freeLookMode ? vh - 128 : vh - 196;

      // Refresh wall line-of-sight occlusion cache (~12Hz) so hotspots never bleed through walls
      occlusionTimer += dt;
      const runOcclusionPass = occlusionTimer >= 0.085;
      if (runOcclusionPass) occlusionTimer = 0;

      // Collect visible candidates so Story mode prioritizes closest 3 unobstructed room hotspots
      const candidates: Array<{
        btn: HTMLButtonElement;
        sx: number;
        sy: number;
        halfW: number;
        halfH: number;
        safeLeft: number;
        safeRight: number;
        dist: number;
        maxDist: number;
      }> = [];

      for (let i = 0; i < house.hotspots.length; i++) {
        const hs = house.hotspots[i];
        const btn = hotspotButtonRefs.current[hs.id];
        if (!btn) continue;

        if (suppressHotspots || !isHotspotActiveForPersona(hs.personas, app.persona)) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        scratchToSpot.copy(hs.worldPos).sub(camera.position);
        const dist = scratchToSpot.length();
        const maxDist = app.freeLookMode ? 11.5 : 8.5;

        if (dist > maxDist || dist < 0.45) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        scratchSpotDir.copy(scratchToSpot).divideScalar(dist);
        const facingDot = scratchSpotDir.dot(scratchForward);
        if (facingDot < 0.35) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        scratchProj.copy(hs.worldPos).project(camera);
        if (scratchProj.z >= 1) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        const rawSx = (scratchProj.x * 0.5 + 0.5) * vw;
        const sy = (-scratchProj.y * 0.5 + 0.5) * vh;

        // Ensure centered pill never clips off viewport edge, citation drawer, or story rail
        const pillW = Math.max(180, btn.offsetWidth || 220);
        const pillH = Math.max(30, btn.offsetHeight || (app.freeLookMode ? 40 : 30));
        const halfW = pillW * 0.5;
        const halfH = pillH * 0.5;
        const safeRight = rightViewportLimit - halfW - 18;
        const safeLeft = app.freeLookMode
          ? halfW + 18
          : Math.max(storyRailRightEdge + halfW + 10, halfW + 18);

        const withinProjectedFrustum = app.freeLookMode
          ? rawSx >= 24 && rawSx <= rightViewportLimit - 24 && sy >= 126 && sy <= bottomSafeLimit
          : rawSx >= storyRailRightEdge &&
            rawSx <= rightViewportLimit - 24 &&
            sy >= 108 &&
            sy <= bottomSafeLimit;

        if (!withinProjectedFrustum || safeLeft > safeRight) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        const sx = THREE.MathUtils.clamp(rawSx, safeLeft, safeRight);

        if (runOcclusionPass || !occludedMap.has(hs.id)) {
          let blocked = false;
          if (dist > 1.1 && house.occluders.length > 0) {
            occlusionRay.set(camera.position, scratchSpotDir);
            occlusionRay.near = 0.15;
            occlusionRay.far = Math.max(0.2, dist - 0.32);
            const wallHits = occlusionRay.intersectObjects(house.occluders, false);
            blocked = wallHits.length > 0;
          }
          occludedMap.set(hs.id, blocked);
        }

        if (occludedMap.get(hs.id)) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        candidates.push({ btn, sx, sy, halfW, halfH, safeLeft, safeRight, dist, maxDist });
      }

      if (candidates.length > 1) {
        candidates.sort((a, b) => a.dist - b.dist);
      }

      // 2D screen-space de-overlap pass on sorted candidates so zero visible pills collide
      const minPillY = app.freeLookMode ? 132 : 112;
      const placedBoxes: Array<{ left: number; right: number; top: number; bottom: number }> = [];
      const padX = 6;
      const padY = 8;

      const collidesWithPlaced = (cx: number, cy: number, hw: number, hh: number): boolean => {
        const l = cx - hw - padX;
        const r = cx + hw + padX;
        const t = cy - hh - padY * 0.5;
        const b = cy + hh + padY * 0.5;
        for (let j = 0; j < placedBoxes.length; j++) {
          const p = placedBoxes[j];
          if (l < p.right && r > p.left && t < p.bottom && b > p.top) {
            return true;
          }
        }
        return false;
      };

      const maxVisible = app.freeLookMode ? 12 : 3;
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        if (i >= maxVisible) {
          c.btn.style.opacity = '0';
          c.btn.style.pointerEvents = 'none';
          continue;
        }

        const clampedMinY = minPillY + c.halfH;
        const clampedMaxY = bottomSafeLimit - c.halfH;
        const baseY = THREE.MathUtils.clamp(c.sy, clampedMinY, clampedMaxY);
        const stepY = c.halfH * 2 + padY;

        let finalX = c.sx;
        let finalY = baseY;
        let resolved = !collidesWithPlaced(finalX, finalY, c.halfW, c.halfH);

        // Nudge vertically outward (up / down alternating) to resolve overlap cleanly
        if (!resolved) {
          for (let step = 1; step <= 8 && !resolved; step++) {
            const tryUp = baseY - step * stepY;
            if (tryUp >= clampedMinY && !collidesWithPlaced(finalX, tryUp, c.halfW, c.halfH)) {
              finalY = tryUp;
              resolved = true;
              break;
            }
            const tryDown = baseY + step * stepY;
            if (tryDown <= clampedMaxY && !collidesWithPlaced(finalX, tryDown, c.halfW, c.halfH)) {
              finalY = tryDown;
              resolved = true;
              break;
            }
          }
        }

        // Secondary horizontal fallback if vertical column is completely packed
        if (!resolved) {
          const shiftX = c.halfW * 2 + padX * 2;
          for (const candidateX of [c.sx + shiftX, c.sx - shiftX]) {
            if (
              candidateX >= c.safeLeft &&
              candidateX <= c.safeRight &&
              !collidesWithPlaced(candidateX, baseY, c.halfW, c.halfH)
            ) {
              finalX = candidateX;
              finalY = baseY;
              resolved = true;
              break;
            }
          }
        }

        if (!resolved) {
          c.btn.style.opacity = '0';
          c.btn.style.pointerEvents = 'none';
          continue;
        }

        placedBoxes.push({
          left: finalX - c.halfW,
          right: finalX + c.halfW,
          top: finalY - c.halfH,
          bottom: finalY + c.halfH,
        });

        const distFade = THREE.MathUtils.clamp(1 - (c.dist - 3.2) / (c.maxDist - 2.6), 0.34, 1);
        const finalOpacity = app.freeLookMode ? distFade : distFade * 0.86;
        c.btn.style.transform = `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        c.btn.style.opacity = finalOpacity.toFixed(3);
        c.btn.style.pointerEvents = 'auto';
      }

      // Publish live compass yaw & hovered hotspot to TacticalHud (~20Hz)
      telemetryTimer += dt;
      if (telemetryTimer >= 0.05) {
        telemetryTimer = 0;
        const yawDeg = computeCompassYawDeg(camera, scratchDir);
        const pitchDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(scratchDir.y, -1, 1)));
        publishCameraTelemetry({
          yawDeg,
          pitchDeg,
          hoveredHotspot: app.launchMenuOpen ? null : (domHoveredRef.current ?? rayHoveredHotspot),
          speed: moveIntensity,
        });
      }

      // Stream camera yaw (radians) & locomotion speed to generative audio (~13.3Hz) ONLY when enabled
      if (getAudioState().enabled) {
        audioTelemetryTimer += dt;
        if (audioTelemetryTimer >= 0.075) {
          audioTelemetryTimer = 0;
          const yawRad = app.freeLookMode
            ? freeYaw
            : Math.atan2(-scratchForward.x, -scratchForward.z);
          pushCameraTelemetry(yawRad, moveIntensity);
        }
      } else {
        audioTelemetryTimer = 0;
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      unsubJump();
      reducedMotionQuery.removeEventListener?.('change', onMotionChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onWindowKeyDown);
      window.removeEventListener('keyup', onWindowKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      canvas.removeEventListener('pointerup', onCanvasPointerUp);
      canvas.removeEventListener('pointercancel', onCanvasPointerUp);
      house.dispose();
      heldTools.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglUnavailable) {
    const chapterMeta = getChapterMapForPersona(persona, motherWorkMode)[activeChapter];
    const personaFallbacks = FALLBACK_HOTSPOTS.filter((hs) =>
      isHotspotActiveForPersona(hs.personas, persona),
    );
    return (
      <div
        className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#060914] via-[#0e1628] to-[#1a131f]"
        aria-label="Architectural schematic fallback view"
      >
        <svg
          className="h-full w-full opacity-25"
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern id="bp-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#38bdf8" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="1200" height="800" fill="url(#bp-grid)" />
          <g stroke="#f59e0b" strokeWidth="1.5" fill="none" opacity="0.7">
            <rect x="640" y="140" width="460" height="470" rx="6" />
            <line x1="640" y1="300" x2="1100" y2="300" />
            <line x1="870" y1="140" x2="870" y2="610" />
          </g>
        </svg>
        {!launchMenuOpen && (
          <div
            className={cn(
              'pointer-events-auto fixed bottom-28 right-6 flex max-w-sm flex-col gap-2 rounded-xl border border-slate-700/60 bg-slate-950/80 p-4 backdrop-blur-md transition-all',
              citationDrawerOpen && 'lg:right-[464px]',
            )}
          >
            <div className="font-hud text-[11px] uppercase tracking-widest text-amber-400">
              Schematic Fallback · {chapterMeta.roomLabel}
            </div>
            <p className="text-xs text-slate-300">
              WebGL hardware acceleration is unavailable in this browser. Inspect interactive room
              directives directly below:
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {personaFallbacks.map((hs) => (
                <button
                  key={hs.recId}
                  type="button"
                  onClick={(e) => {
                    triggerAudioGesture('hotspot-inspect', { recId: hs.recId });
                    openCitationById(hs.recId, { x: e.clientX, y: e.clientY });
                  }}
                  className="font-hud rounded border border-amber-500/30 bg-slate-900/80 px-2 py-1 text-[10px] text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/15"
                >
                  {hs.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#070a10]">
        <canvas
          ref={canvasRef}
          className={cn(
            'block h-full w-full touch-none',
            freeLookMode && !launchMenuOpen
              ? 'cursor-grab active:cursor-grabbing'
              : 'pointer-events-none',
          )}
          aria-label="Interactive 3D first-person house walkthrough"
        />
        {/* Subtle cinematic vignette framing the 3D POV without obstructing center brightness */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 60% 50%, rgba(7,10,16,0) 42%, rgba(7,10,16,0.52) 100%)',
          }}
        />
      </div>

      {/* Projected Diegetic 3D Hotspot Markers Layer (filtered by active persona & suppressed while Launch Menu is open) */}
      <div
        className={cn(
          'pointer-events-none fixed inset-0 z-20 overflow-hidden transition-opacity duration-200',
          launchMenuOpen ? 'opacity-0' : 'opacity-100',
        )}
        aria-label="Interactive 3D house directive hotspots"
        aria-hidden={launchMenuOpen || undefined}
      >
        {activeHotspots.map((hs) => {
          const isHovered = hoveredHotspotId === hs.id;
          return (
            <button
              key={hs.id}
              ref={(el) => {
                hotspotButtonRefs.current[hs.id] = el;
              }}
              type="button"
              tabIndex={launchMenuOpen ? -1 : undefined}
              style={{ opacity: 0, pointerEvents: 'none', willChange: 'transform, opacity' }}
              onMouseEnter={() => {
                if (launchMenuOpen) return;
                setHoveredHotspotId(hs.id);
                domHoveredRef.current = { recId: hs.recId, label: hs.shortTag };
              }}
              onMouseLeave={() => {
                setHoveredHotspotId((curr) => (curr === hs.id ? null : curr));
                if (domHoveredRef.current?.recId === hs.recId) {
                  domHoveredRef.current = null;
                }
              }}
              onClick={(e) => {
                if (launchMenuOpen) return;
                e.stopPropagation();
                triggerAudioGesture('hotspot-inspect', { recId: hs.recId });
                openCitationById(hs.recId, { x: e.clientX, y: e.clientY });
              }}
              className={cn(
                'group fixed left-0 top-0 flex items-center gap-1.5 rounded-md border px-2 py-1 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-amber-400',
                freeLookMode
                  ? 'border-amber-400/50 bg-[#080d18]/86 shadow-[0_0_20px_rgba(0,0,0,0.65)] backdrop-blur-md hover:border-amber-300 hover:bg-[#101829]/95'
                  : 'border-slate-500/35 bg-[#080d18]/68 backdrop-blur-sm hover:border-amber-400/75 hover:bg-[#0c1424]/92',
              )}
              title={`${hs.shortTag} — ${hs.subtitle} (Click to inspect federal source)`}
            >
              {/* Diegetic targeting reticle dot */}
              <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                <span
                  className={cn(
                    'absolute inline-flex h-full w-full rounded-full opacity-55',
                    freeLookMode ? 'animate-ping' : '',
                  )}
                  style={{ backgroundColor: hs.accentHex }}
                />
                <span
                  className="relative inline-flex h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: hs.accentHex }}
                />
              </span>

              <span className="flex flex-col leading-tight">
                <span className="font-hud whitespace-nowrap text-[10px] font-semibold tracking-wider text-slate-100 group-hover:text-amber-200">
                  {hs.shortTag}
                </span>
                {(freeLookMode || isHovered) && (
                  <span className="max-w-[190px] truncate text-[9px] text-slate-300/90">
                    {hs.subtitle}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

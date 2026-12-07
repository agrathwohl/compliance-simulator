import * as THREE from 'three';
import { CHAPTER_MAP } from '@/data/database';
import type { ChapterId } from '@/types';

/**
 * Piecewise-mapped 3D first-person walkthrough spline + Free-Look roaming controller
 * with multi-room collision bounds and lightweight telemetry pub/sub for TacticalHud.
 */

export interface SplineKeyframe {
  progress: number;
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface WalkableZone {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floorY: number;
}

export interface CameraTelemetry {
  yawDeg: number;
  pitchDeg: number;
  hoveredHotspot: { recId: string; label: string } | null;
  speed: number;
}

export const EYE_HEIGHT = 1.62;

/**
 * Walkable interior + exterior porch/yard AABBs (including doorway connector strips)
 * so Free-Look WASD roaming flows cleanly room-to-room without clipping through walls.
 */
export const WALKABLE_ZONES: WalkableZone[] = [
  // Zone 1: Bedroom
  { id: 'bedroom', minX: -4.85, maxX: 0.05, minZ: -5.25, maxZ: -0.45, floorY: 0 },
  // Doorway 1 -> 2
  { id: 'door-bed-kit', minX: -0.25, maxX: 1.0, minZ: -1.75, maxZ: -0.55, floorY: 0 },
  // Zone 2: Kitchen (south/west open floor around island)
  { id: 'kitchen-west', minX: 0.9, maxX: 3.1, minZ: -4.4, maxZ: 0.05, floorY: 0 },
  { id: 'kitchen-south', minX: 0.9, maxX: 6.1, minZ: -1.6, maxZ: 0.1, floorY: 0 },
  { id: 'kitchen-north', minX: 1.1, maxX: 5.7, minZ: -4.45, maxZ: -3.25, floorY: 0 },
  { id: 'kitchen-east', minX: 4.9, maxX: 6.0, minZ: -4.2, maxZ: 0.05, floorY: 0 },
  // Doorway 2 -> 3
  { id: 'door-kit-util', minX: 4.45, maxX: 6.1, minZ: -0.2, maxZ: 1.35, floorY: -0.16 },
  // Zone 3: Sunken Utility Bay
  { id: 'utility', minX: 2.0, maxX: 7.25, minZ: 1.0, maxZ: 6.15, floorY: -0.32 },
  // Doorway 3 -> 4
  { id: 'door-util-office', minX: 0.85, maxX: 2.25, minZ: 2.65, maxZ: 4.35, floorY: -0.16 },
  // Zone 4: Home Office (open floor east/south of desk)
  { id: 'office-main', minX: -3.15, maxX: 1.05, minZ: 1.3, maxZ: 6.55, floorY: 0 },
  { id: 'office-south', minX: -5.5, maxX: 1.05, minZ: 4.55, maxZ: 6.55, floorY: 0 },
  // Doorway 4 -> 5
  { id: 'door-office-hall', minX: -2.35, maxX: -0.65, minZ: 6.4, maxZ: 7.9, floorY: 0 },
  // Zone 5: Entry Hallway
  { id: 'hallway', minX: -3.85, maxX: 0.75, minZ: 7.65, maxZ: 11.75, floorY: 0 },
  // Front Door 5 -> 6
  { id: 'door-front', minX: -1.75, maxX: -0.45, minZ: 11.55, maxZ: 12.85, floorY: 0 },
  // Zone 6: Front Porch
  { id: 'porch', minX: -3.95, maxX: 3.45, minZ: 12.6, maxZ: 14.85, floorY: 0 },
  // Porch Steps -> Yard
  { id: 'porch-steps', minX: -1.85, maxX: 0.65, minZ: 14.65, maxZ: 16.05, floorY: -0.26 },
  // Zone 6b: Front Yard & Curb
  { id: 'yard', minX: -6.4, maxX: 6.4, minZ: 15.85, maxZ: 21.4, floorY: -0.52 },
];

/**
 * Calibrated walkthrough keyframes mapped strictly to `CHAPTERS` progressRange:
 * - Act I   [0.00, 0.14] Bedroom
 * - Act II  [0.14, 0.28] Kitchen
 * - Act III [0.28, 0.44] Basement Utility Bay
 * - Act IV  [0.44, 0.60] Home Office
 * - Act V   [0.60, 0.74] Entry Hallway / Departure Station
 * - Act VI  [0.74, 0.88] Front Porch & Dusk Yard
 * - Act VII [0.88, 1.00] Twilight House Overlook
 *
 * Hero props are framed predominantly across the center-right of the viewport so the
 * left editorial reading column never obscures key 3D landmarks during story mode.
 */
export const CAMERA_KEYFRAMES: SplineKeyframe[] = [
  // Act I — Bedroom Awakening (06:00 AM)
  {
    progress: 0.0,
    position: [-4.25, 1.56, -2.05],
    lookAt: [-2.45, 1.06, -4.85],
  },
  {
    progress: 0.075,
    position: [-2.55, 1.62, -1.3],
    lookAt: [-1.15, 1.08, -3.9],
  },
  // Doorway 1 -> 2 reveal
  {
    progress: 0.14,
    position: [-0.05, 1.62, -1.12],
    lookAt: [3.2, 1.26, -4.15],
  },
  // Act II — Kitchen Thermal Zone
  {
    progress: 0.21,
    position: [1.55, 1.62, -1.45],
    lookAt: [4.05, 1.24, -4.85],
  },
  {
    progress: 0.28,
    position: [4.85, 1.6, -0.55],
    lookAt: [6.4, 1.22, 2.35],
  },
  // Act III — Utility Bay & Mechanical Gauntlet
  {
    progress: 0.345,
    position: [4.8, 1.34, 1.85],
    lookAt: [7.65, 1.22, 2.45],
  },
  {
    progress: 0.41,
    position: [4.55, 1.32, 3.25],
    lookAt: [6.5, 1.3, 6.45],
  },
  // Doorway 3 -> 4 transition into Home Office
  {
    progress: 0.455,
    position: [1.9, 1.52, 3.5],
    lookAt: [-3.4, 1.28, 3.9],
  },
  // Act IV — Home Office Shadow Executive
  {
    progress: 0.525,
    position: [-0.55, 1.6, 3.15],
    lookAt: [-4.45, 1.24, 4.15],
  },
  {
    progress: 0.6,
    position: [-1.45, 1.62, 6.2],
    lookAt: [-0.95, 1.34, 9.5],
  },
  // Act V — Entry Hallway / Departure Station
  {
    progress: 0.67,
    position: [-1.65, 1.62, 8.75],
    lookAt: [1.35, 1.34, 8.85],
  },
  {
    progress: 0.735,
    position: [-1.1, 1.62, 11.15],
    lookAt: [-0.35, 1.32, 16.0],
  },
  // Act VI — Front Porch & Dusk Yard
  {
    progress: 0.81,
    position: [-0.95, 1.62, 13.75],
    lookAt: [2.45, 1.1, 17.35],
  },
  {
    progress: 0.88,
    position: [-0.55, 1.18, 16.35],
    lookAt: [1.25, 1.14, 19.35],
  },
  // Act VII — Twilight House Overlook
  {
    progress: 1.0,
    position: [-2.65, 1.28, 19.15],
    lookAt: [0.35, 1.72, 12.8],
  },
];

export interface HouseCameraRig {
  sampleSpline: (progress: number, outPos: THREE.Vector3, outLookAt: THREE.Vector3) => void;
  getChapterPose: (chapterId: ChapterId, outPos: THREE.Vector3, outLookAt: THREE.Vector3) => void;
}

/**
 * Creates a smooth Catmull-Rom spline evaluator parameterized strictly by
 * each keyframe's `progress` value so Act boundaries always align with rooms.
 */
export function createHouseCameraRig(): HouseCameraRig {
  const posPoints = CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(...k.position));
  const lookPoints = CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(...k.lookAt));

  const posCurve = new THREE.CatmullRomCurve3(posPoints, false, 'centripetal', 0.5);
  const lookCurve = new THREE.CatmullRomCurve3(lookPoints, false, 'centripetal', 0.5);

  const segmentCount = CAMERA_KEYFRAMES.length - 1;

  function progressToCurveU(progress: number): number {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    for (let i = 0; i < segmentCount; i++) {
      const a = CAMERA_KEYFRAMES[i].progress;
      const b = CAMERA_KEYFRAMES[i + 1].progress;
      if (p <= b || i === segmentCount - 1) {
        const span = Math.max(0.0001, b - a);
        const localT = THREE.MathUtils.clamp((p - a) / span, 0, 1);
        return (i + localT) / segmentCount;
      }
    }
    return 1;
  }

  function sampleSpline(progress: number, outPos: THREE.Vector3, outLookAt: THREE.Vector3): void {
    const u = progressToCurveU(progress);
    posCurve.getPoint(u, outPos);
    lookCurve.getPoint(u, outLookAt);
  }

  function getChapterPose(
    chapterId: ChapterId,
    outPos: THREE.Vector3,
    outLookAt: THREE.Vector3,
  ): void {
    const meta = CHAPTER_MAP[chapterId];
    if (!meta) {
      sampleSpline(0, outPos, outLookAt);
      return;
    }
    const [startP, endP] = meta.progressRange;
    const midP = chapterId === 'act-1-awakening' ? 0.02 : startP + (endP - startP) * 0.45;
    sampleSpline(midP, outPos, outLookAt);
  }

  return { sampleSpline, getChapterPose };
}

/**
 * Checks if `(x, z)` lies inside any walkable room/doorway zone and returns its floor Y.
 */
export function findWalkableFloorY(x: number, z: number): number | null {
  for (let i = 0; i < WALKABLE_ZONES.length; i++) {
    const zone = WALKABLE_ZONES[i];
    if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
      return zone.floorY;
    }
  }
  return null;
}

/**
 * Resolves horizontal Free-Look movement with clean wall sliding across connected rooms.
 */
export function resolveWalkCollision(
  currentX: number,
  currentZ: number,
  targetX: number,
  targetZ: number,
): { x: number; z: number; floorY: number } {
  const fullFloor = findWalkableFloorY(targetX, targetZ);
  if (fullFloor !== null) {
    return { x: targetX, z: targetZ, floorY: fullFloor };
  }

  // Slide along X axis
  const slideXFloor = findWalkableFloorY(targetX, currentZ);
  if (slideXFloor !== null) {
    return { x: targetX, z: currentZ, floorY: slideXFloor };
  }

  // Slide along Z axis
  const slideZFloor = findWalkableFloorY(currentX, targetZ);
  if (slideZFloor !== null) {
    return { x: currentX, z: targetZ, floorY: slideZFloor };
  }

  // Fallback to current position (or nearest zone center if somehow out of bounds)
  const fallbackFloor = findWalkableFloorY(currentX, currentZ);
  if (fallbackFloor !== null) {
    return { x: currentX, z: currentZ, floorY: fallbackFloor };
  }

  // Snap safely to nearest walkable zone
  let bestX = currentX;
  let bestZ = currentZ;
  let bestFloor = 0;
  let bestDistSq = Infinity;
  for (const zone of WALKABLE_ZONES) {
    const cx = THREE.MathUtils.clamp(currentX, zone.minX, zone.maxX);
    const cz = THREE.MathUtils.clamp(currentZ, zone.minZ, zone.maxZ);
    const dx = cx - currentX;
    const dz = cz - currentZ;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestX = cx;
      bestZ = cz;
      bestFloor = zone.floorY;
    }
  }
  return { x: bestX, z: bestZ, floorY: bestFloor };
}

/**
 * Computes normalized compass yaw in degrees [0, 360) from a Three.js camera forward vector.
 * 0° = North (-Z), 90° = East (+X), 180° = South (+Z), 270° = West (-X).
 */
export function computeCompassYawDeg(camera: THREE.Camera, scratchDir: THREE.Vector3): number {
  camera.getWorldDirection(scratchDir);
  const rad = Math.atan2(scratchDir.x, -scratchDir.z);
  const deg = (THREE.MathUtils.radToDeg(rad) + 360) % 360;
  return deg;
}

// ---------------------------------------------------------------------------
// Lightweight Intra-FPS Telemetry & Room-Jump Channel
// (Avoids React global store churn on 60fps camera yaw / hover updates)
// ---------------------------------------------------------------------------

type TelemetryListener = (telemetry: CameraTelemetry) => void;
type RoomJumpListener = (chapterId: ChapterId) => void;

const telemetryListeners = new Set<TelemetryListener>();
const roomJumpListeners = new Set<RoomJumpListener>();

let latestTelemetry: CameraTelemetry = {
  yawDeg: 28,
  pitchDeg: -5,
  hoveredHotspot: null,
  speed: 0,
};

export function getCameraTelemetry(): CameraTelemetry {
  return latestTelemetry;
}

export function publishCameraTelemetry(next: CameraTelemetry): void {
  latestTelemetry = next;
  for (const listener of telemetryListeners) {
    listener(next);
  }
}

export function subscribeCameraTelemetry(listener: TelemetryListener): () => void {
  telemetryListeners.add(listener);
  listener(latestTelemetry);
  return () => {
    telemetryListeners.delete(listener);
  };
}

export function requestCameraRoomJump(chapterId: ChapterId): void {
  for (const listener of roomJumpListeners) {
    listener(chapterId);
  }
}

export function subscribeCameraRoomJump(listener: RoomJumpListener): () => void {
  roomJumpListeners.add(listener);
  return () => {
    roomJumpListeners.delete(listener);
  };
}

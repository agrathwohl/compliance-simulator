import * as THREE from 'three';
import type { PersonaId } from '@/types';

/**
 * Stylized architectural-diorama 3D house & dusk front yard for the First-Person
 * Federal Compliance experience. Built strictly with crisp PBR MeshStandardMaterial
 * and procedural HTML5 Canvas textures (zero postprocessing dependencies) so it
 * renders beautifully in both hardware GPU and headless SwiftShader WebGL.
 */

export interface HotspotDef {
  id: string;
  recId: string;
  shortTag: string;
  subtitle: string;
  room: string;
  worldPos: THREE.Vector3;
  accentHex: string;
  /** Optional persona filter; omitted means active for all 4 personas */
  personas?: PersonaId[];
  /** Optional mesh reference for direct 3D raycasting clicks in Free-Look mode */
  hitMesh?: THREE.Object3D;
}

export interface HouseSceneHandle {
  root: THREE.Group;
  familyGroup: THREE.Group;
  soloGroup: THREE.Group;
  femaleGroup: THREE.Group;
  hotspots: HotspotDef[];
  raycastTargets: THREE.Object3D[];
  occluders: THREE.Object3D[];
  setPersona: (persona: PersonaId) => void;
  update: (elapsed: number, dt: number, scrollProgress: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

// ---------------------------------------------------------------------------
// Procedural Canvas Texture Helpers
// ---------------------------------------------------------------------------

interface TextureRegistry {
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}

function makeCanvasTexture(
  registry: TextureRegistry,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number; srgb?: boolean },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (options?.repeatX || options?.repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  registry.textures.push(tex);
  return tex;
}

function createHardwoodTexture(
  reg: TextureRegistry,
  baseHex: string,
  grainHex: string,
  seamHex: string,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    reg,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      const planks = 8;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(0, y, w, ph);
        // Subtle grain lines
        ctx.strokeStyle = grainHex;
        ctx.lineWidth = 1;
        for (let g = 0; g < 10; g++) {
          const gy = y + (g + 0.5) * (ph / 10);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(w * 0.33, gy + ((i + g) % 3) - 1, w * 0.66, gy - ((i + g) % 2), w, gy);
          ctx.stroke();
        }
        // Horizontal seam
        ctx.fillStyle = seamHex;
        ctx.fillRect(0, y, w, 2);
        // Staggered vertical plank joint
        const jointX = ((i * 173 + 90) % (w - 60)) + 30;
        ctx.fillRect(jointX, y, 2, ph);
      }
    },
    { repeatX, repeatY },
  );
}

function createTileTexture(
  reg: TextureRegistry,
  lightHex: string,
  altHex: string,
  groutHex: string,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(
    reg,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = groutHex;
      ctx.fillRect(0, 0, w, h);
      const cells = 4;
      const cs = w / cells;
      const pad = 4;
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? lightHex : altHex;
          ctx.fillRect(c * cs + pad, r * cs + pad, cs - pad * 2, cs - pad * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(c * cs + pad, r * cs + pad, cs - pad * 2, 6);
        }
      }
    },
    { repeatX, repeatY },
  );
}

function createConcreteTexture(reg: TextureRegistry): THREE.CanvasTexture {
  return makeCanvasTexture(
    reg,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#333b46';
      ctx.fillRect(0, 0, w, h);
      // Deterministic speckle
      for (let i = 0; i < 1600; i++) {
        const x = (i * 97) % w;
        const y = (i * 193 + (i % 7) * 19) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)';
        ctx.fillRect(x, y, 3, 3);
      }
      // Subtle expansion joint grid
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    },
    { repeatX: 3, repeatY: 3 },
  );
}

function createSoftShadowTexture(reg: TextureRegistry): THREE.CanvasTexture {
  return makeCanvasTexture(
    reg,
    128,
    128,
    (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(2, 6, 14, 0.56)');
      grad.addColorStop(0.65, 'rgba(2, 6, 14, 0.22)');
      grad.addColorStop(1, 'rgba(2, 6, 14, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    { srgb: true },
  );
}

function createSkyDomeTexture(reg: TextureRegistry): THREE.CanvasTexture {
  return makeCanvasTexture(reg, 1024, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#050814');
    grad.addColorStop(0.28, '#0f1730');
    grad.addColorStop(0.46, '#262447');
    grad.addColorStop(0.56, '#7c3a2d');
    grad.addColorStop(0.64, '#d97706');
    grad.addColorStop(0.7, '#f59e0b');
    grad.addColorStop(0.78, '#1e2436');
    grad.addColorStop(1.0, '#090d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle twilight stars in upper sky
    for (let i = 0; i < 160; i++) {
      const sx = (i * 157 + 23) % w;
      const sy = (i * 71 + 11) % Math.floor(h * 0.42);
      const r = i % 5 === 0 ? 1.5 : 0.9;
      ctx.fillStyle = `rgba(241, 245, 249, ${0.25 + (i % 4) * 0.18})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stylized dusk storm cloud bands
    const clouds: Array<[number, number, number, number, string]> = [
      [160, 225, 190, 26, 'rgba(30, 27, 56, 0.62)'],
      [480, 205, 240, 32, 'rgba(38, 30, 58, 0.58)'],
      [810, 232, 210, 28, 'rgba(28, 25, 50, 0.64)'],
      [310, 268, 220, 20, 'rgba(180, 83, 9, 0.34)'],
      [690, 262, 230, 22, 'rgba(217, 119, 6, 0.32)'],
      [920, 256, 170, 18, 'rgba(124, 45, 18, 0.40)'],
    ];
    for (const [cx, cy, rx, ry, color] of clouds) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ---------------------------------------------------------------------------
// House Builder
// ---------------------------------------------------------------------------

export function buildFirstPersonHouse(): HouseSceneHandle {
  const reg: TextureRegistry = { textures: [], geometries: [], materials: [] };
  const root = new THREE.Group();
  root.name = 'FederalComplianceHouse';

  // Dynamic persona-reactive prop groups (toggled cleanly without recreating WebGLRenderer)
  const familyGroup = new THREE.Group();
  familyGroup.name = 'FamilyOfFourProps';
  root.add(familyGroup);

  const soloGroup = new THREE.Group();
  soloGroup.name = 'SoloHomeownerProps';
  soloGroup.visible = false;
  root.add(soloGroup);

  const femaleGroup = new THREE.Group();
  femaleGroup.name = 'FemalePreventiveProps';
  femaleGroup.visible = false;
  root.add(femaleGroup);

  const hotspots: HotspotDef[] = [];
  const raycastTargets: THREE.Object3D[] = [];
  const occluders: THREE.Object3D[] = [];

  // Track animated elements for smooth live motion
  const pulsingLeds: Array<{ mat: THREE.MeshStandardMaterial; speed: number; phase: number; min: number; max: number }> = [];
  const swayingObjects: Array<{ obj: THREE.Object3D; baseRotZ: number; amp: number; speed: number; phase: number }> = [];
  const steamWisps: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    reg.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    reg.materials.push(m);
    return m;
  };

  const makeStdMat = (params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial =>
    trackMat(new THREE.MeshStandardMaterial(params));

  const boxGeo = (w: number, h: number, d: number) => trackGeo(new THREE.BoxGeometry(w, h, d));
  const cylGeo = (rt: number, rb: number, h: number, seg = 20) =>
    trackGeo(new THREE.CylinderGeometry(rt, rb, h, seg));
  const planeGeo = (w: number, h: number) => trackGeo(new THREE.PlaneGeometry(w, h));

  const shadowTex = createSoftShadowTexture(reg);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    }),
  );

  function addContactShadow(
    x: number,
    y: number,
    z: number,
    sx: number,
    sz: number,
    parent: THREE.Object3D = root,
  ): void {
    const m = new THREE.Mesh(planeGeo(sx, sz), shadowMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y + 0.006, z);
    parent.add(m);
  }

  function registerHotspot(def: Omit<HotspotDef, 'worldPos'>, pos: [number, number, number], hitMesh?: THREE.Object3D): void {
    const hotspot: HotspotDef = {
      ...def,
      worldPos: new THREE.Vector3(...pos),
      hitMesh,
    };
    if (hitMesh) {
      hitMesh.userData.hotspotRecId = def.recId;
      hitMesh.userData.hotspotLabel = def.shortTag;
      hitMesh.userData.hotspotPersonas = def.personas;
      raycastTargets.push(hitMesh);
    }
    hotspots.push(hotspot);
  }

  function setPersona(persona: PersonaId): void {
    const isFamily = persona === 'married-father' || persona === 'married-mother';
    const isFemale = persona === 'married-mother' || persona === 'single-female';
    familyGroup.visible = isFamily;
    soloGroup.visible = !isFamily;
    femaleGroup.visible = isFemale;
  }

  // Reusable architectural materials
  const matWallWarm = makeStdMat({ color: '#cbd5e1', roughness: 0.88, metalness: 0.02 });
  const matWallBedAccent = makeStdMat({ color: '#2b3b52', roughness: 0.85, metalness: 0.04 });
  const matWallOffice = makeStdMat({ color: '#3b4d68', roughness: 0.84, metalness: 0.04 });
  const matWallUtility = makeStdMat({ color: '#526277', roughness: 0.9, metalness: 0.04 });
  const matWallHall = makeStdMat({ color: '#d6d3cd', roughness: 0.86, metalness: 0.02 });
  const matCeiling = makeStdMat({ color: '#2b3446', roughness: 0.92 });
  const matTrim = makeStdMat({ color: '#e2e8f0', roughness: 0.55, metalness: 0.05 });
  const matDarkWood = makeStdMat({ color: '#5c3f2c', roughness: 0.56, metalness: 0.05 });
  const matWarmOak = makeStdMat({ color: '#966844', roughness: 0.6, metalness: 0.04 });
  const matSteel = makeStdMat({ color: '#a3b3c6', roughness: 0.3, metalness: 0.76 });
  const matDarkMetal = makeStdMat({ color: '#314056', roughness: 0.38, metalness: 0.66 });
  const matCopper = makeStdMat({ color: '#b87333', roughness: 0.32, metalness: 0.82 });
  const matBrass = makeStdMat({ color: '#d4a146', roughness: 0.28, metalness: 0.84 });
  const matSiding = makeStdMat({ color: '#2e3e54', roughness: 0.78, metalness: 0.08 });

  // Procedural Floor Textures
  const bedWoodTex = createHardwoodTexture(reg, '#7a5438', 'rgba(42,24,14,0.28)', 'rgba(20,12,8,0.45)', 3, 3);
  const officeWoodTex = createHardwoodTexture(reg, '#684933', 'rgba(28,16,10,0.32)', 'rgba(14,8,6,0.52)', 3.5, 3);
  const hallWoodTex = createHardwoodTexture(reg, '#8a6242', 'rgba(60,36,20,0.22)', 'rgba(30,18,10,0.38)', 2.5, 3);
  const porchWoodTex = createHardwoodTexture(reg, '#5b4636', 'rgba(28,18,12,0.32)', 'rgba(12,8,6,0.6)', 4, 2);
  const kitTileTex = createTileTexture(reg, '#cbd5e1', '#b6c2d1', '#64748b', 5, 5);
  const utilConcreteTex = createConcreteTexture(reg);

  const WALL_H = 3.0;
  const WALL_T = 0.18;

  function addWall(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(boxGeo(w, h, d), mat);
    mesh.position.set(x, y + h / 2, z);
    root.add(mesh);
    // Register full-height architectural partition walls for hotspot line-of-sight occlusion
    if (h >= 2.2 && Math.max(w, d) >= 0.85 && Math.min(w, d) <= 0.6) {
      occluders.push(mesh);
    }
    return mesh;
  }

  function addDoorTrim(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    alongX: boolean,
  ): void {
    const t = 0.09;
    const depth = WALL_T + 0.05;
    if (alongX) {
      addWall(x - width / 2, y, z, t, height, depth, matTrim);
      addWall(x + width / 2, y, z, t, height, depth, matTrim);
      addWall(x, y + height, z, width + t, t, depth, matTrim);
    } else {
      addWall(x, y, z - width / 2, depth, height, t, matTrim);
      addWall(x, y, z + width / 2, depth, height, t, matTrim);
      addWall(x, y + height, z, depth, t, width + t, matTrim);
    }
  }

  // =========================================================================
  // GLOBAL LIGHTING & DUSK ATMOSPHERE
  // =========================================================================

  const hemiLight = new THREE.HemisphereLight('#cfe2ff', '#4b3b2d', 1.1);
  root.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#ffd59e', 0.95);
  sunLight.position.set(10, 14, -8);
  root.add(sunLight);

  // Localized Room PointLights (capped count for blazing GPU & SwiftShader speed)
  const bedLight = new THREE.PointLight('#ffbf70', 4.6, 11, 1.45);
  bedLight.position.set(-2.2, 2.0, -4.2);
  root.add(bedLight);

  const kitLight = new THREE.PointLight('#fff0d8', 5.6, 12.5, 1.5);
  kitLight.position.set(3.8, 2.55, -2.6);
  root.add(kitLight);

  const utilLight = new THREE.PointLight('#d7ebff', 5.5, 12.5, 1.45);
  utilLight.position.set(5.4, 2.55, 3.6);
  root.add(utilLight);

  const officeDeskLight = new THREE.PointLight('#64ceff', 6.8, 12.5, 1.3);
  officeDeskLight.position.set(-3.7, 1.85, 3.1);
  root.add(officeDeskLight);

  const officeWarmLight = new THREE.PointLight('#ffd093', 9.2, 14, 1.22);
  officeWarmLight.position.set(-2.5, 2.55, 3.25);
  root.add(officeWarmLight);

  const officeLampLight = new THREE.PointLight('#ffbd68', 4.6, 9, 1.35);
  officeLampLight.position.set(-4.3, 1.45, 2.15);
  root.add(officeLampLight);

  const hallLight = new THREE.PointLight('#ffe2ba', 4.8, 11, 1.55);
  hallLight.position.set(-0.6, 2.55, 9.5);
  root.add(hallLight);

  const porchLight = new THREE.PointLight('#ffae42', 6.8, 15, 1.5);
  porchLight.position.set(-1.1, 2.55, 13.5);
  root.add(porchLight);

  // =========================================================================
  // ZONE 1: BEDROOM (06:00 AM — X: [-5.5, 0.5], Z: [-6.0, 0.0], Y = 0)
  // =========================================================================

  const bedFloor = new THREE.Mesh(
    planeGeo(6.0, 6.0),
    makeStdMat({ map: bedWoodTex, roughness: 0.72, metalness: 0.04 }),
  );
  bedFloor.rotation.x = -Math.PI / 2;
  bedFloor.position.set(-2.5, 0, -3.0);
  root.add(bedFloor);

  const bedCeil = new THREE.Mesh(planeGeo(6.0, 6.0), matCeiling);
  bedCeil.rotation.x = Math.PI / 2;
  bedCeil.position.set(-2.5, WALL_H, -3.0);
  root.add(bedCeil);

  // Bedroom walls
  addWall(-5.5, 0, -3.0, WALL_T, WALL_H, 6.0, matWallBedAccent); // West wall
  addWall(-2.5, 0, 0.25, 6.1, WALL_H, 0.52, matWallWarm); // South solid divider (Z 0.0..0.5)

  // North wall with morning window at X: [-2.55, -0.65], Y: [0.95, 2.45]
  addWall(-4.05, 0, -6.0, 3.0, WALL_H, WALL_T, matWallWarm);
  addWall(-0.08, 0, -6.0, 1.15, WALL_H, WALL_T, matWallWarm);
  addWall(-1.6, 0, -6.0, 1.9, 0.95, WALL_T, matWallWarm);
  addWall(-1.6, 2.45, -6.0, 1.9, 0.55, WALL_T, matWallWarm);

  // Glowing morning dawn window pane + mullions + blackout curtains
  const dawnWindowMat = makeStdMat({
    color: '#ffe8c2',
    emissive: '#f59e0b',
    emissiveIntensity: 1.05,
    roughness: 0.2,
  });
  const bedWindowPane = new THREE.Mesh(boxGeo(1.88, 1.48, 0.04), dawnWindowMat);
  bedWindowPane.position.set(-1.6, 1.7, -6.02);
  root.add(bedWindowPane);
  // Window frame & crossbars
  addWall(-1.6, 1.66, -5.94, 1.9, 0.05, 0.06, matTrim);
  addWall(-1.6, 0.95, -5.94, 0.05, 1.5, 0.06, matTrim);
  // Blackout curtains (CDC sleep dark-room cue)
  const matCurtain = makeStdMat({ color: '#111827', roughness: 0.94 });
  addWall(-2.68, 0.35, -5.82, 0.42, 2.25, 0.1, matCurtain);
  addWall(-0.52, 0.35, -5.82, 0.42, 2.25, 0.1, matCurtain);
  const curtainRod = new THREE.Mesh(cylGeo(0.02, 0.02, 2.75, 10), matDarkMetal);
  curtainRod.rotation.z = Math.PI / 2;
  curtainRod.position.set(-1.6, 2.62, -5.82);
  root.add(curtainRod);

  // East wall between Bedroom & Kitchen (X = 0.5) with doorway Z: [-2.0, -0.2]
  addWall(0.5, 0, -4.0, WALL_T, WALL_H, 4.0, matWallWarm);
  addWall(0.5, 2.38, -1.1, WALL_T, 0.62, 1.8, matWallWarm);
  addWall(0.5, 0, -0.1, WALL_T, WALL_H, 0.2, matWallWarm);
  addDoorTrim(0.5, 0, -1.1, 1.8, 2.38, false);

  // Platform Bed against West-North side (X: [-5.3, -3.15], Z: [-5.45, -3.55])
  addContactShadow(-4.22, 0, -4.5, 2.4, 2.1);
  addWall(-5.32, 0, -4.5, 0.14, 1.18, 1.96, matDarkWood); // Headboard
  addWall(-4.22, 0.12, -4.5, 2.1, 0.24, 1.92, matDarkWood); // Frame
  addWall(-4.2, 0.36, -4.5, 2.0, 0.24, 1.82, makeStdMat({ color: '#e5e7eb', roughness: 0.9 })); // Mattress
  addWall(-3.82, 0.54, -4.5, 1.32, 0.12, 1.84, makeStdMat({ color: '#334155', roughness: 0.92 })); // Duvet
  addWall(-4.95, 0.6, -4.08, 0.38, 0.14, 0.68, makeStdMat({ color: '#f8fafc', roughness: 0.88 })); // Pillow 1

  // Family Bedroom Props (visible in married-father / married-mother):
  // 2nd pillow, warm woven throw blanket, under-window family bench + bedside clock/kids-sleep card
  {
    const pillow2 = new THREE.Mesh(
      boxGeo(0.38, 0.14, 0.68),
      makeStdMat({ color: '#f1f5f9', roughness: 0.88 }),
    );
    pillow2.position.set(-4.95, 0.67, -4.92);
    familyGroup.add(pillow2);

    const throwBlanket = new THREE.Mesh(
      boxGeo(0.42, 0.05, 1.86),
      makeStdMat({ color: '#1e40af', roughness: 0.92 }),
    );
    throwBlanket.position.set(-3.36, 0.625, -4.5);
    familyGroup.add(throwBlanket);

    // Low under-window bedroom dresser / bench with spouse clock & kids' sleep schedule card (REC-145)
    addContactShadow(-1.6, 0, -5.56, 1.28, 0.54, familyGroup);
    const benchBody = new THREE.Mesh(boxGeo(1.16, 0.46, 0.44), matWarmOak);
    benchBody.position.set(-1.6, 0.23, -5.56);
    familyGroup.add(benchBody);

    const famClockTex = makeCanvasTexture(reg, 256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('FAMILY ROLL CALL', 26, 36);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 40px monospace';
      ctx.fillText('05:45 AM', 26, 86);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('KIDS 9-12H / 8-10H', 22, 120);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText('REC-145 · CDC SLEEP', 26, 144);
    });
    const famBedsideCard = new THREE.Group();
    famBedsideCard.position.set(-1.55, 0.61, -5.5);
    famBedsideCard.rotation.y = -0.22;
    famBedsideCard.rotation.x = -0.25;
    const famCardBack = new THREE.Mesh(boxGeo(0.36, 0.24, 0.03), matDarkMetal);
    const famCardFace = new THREE.Mesh(
      planeGeo(0.32, 0.2),
      makeStdMat({ map: famClockTex, emissiveMap: famClockTex, emissive: '#ffffff', emissiveIntensity: 0.95 }),
    );
    famCardFace.position.z = 0.017;
    famBedsideCard.add(famCardBack, famCardFace);
    familyGroup.add(famBedsideCard);

    // Stacked children's bedtime storybooks on bench
    const book1 = new THREE.Mesh(boxGeo(0.24, 0.04, 0.18), makeStdMat({ color: '#0ea5e9', roughness: 0.72 }));
    book1.position.set(-1.95, 0.48, -5.54);
    book1.rotation.y = 0.18;
    const book2 = new THREE.Mesh(boxGeo(0.22, 0.035, 0.16), makeStdMat({ color: '#f59e0b', roughness: 0.72 }));
    book2.position.set(-1.95, 0.518, -5.54);
    book2.rotation.y = -0.1;
    familyGroup.add(book1, book2);

    registerHotspot(
      {
        id: 'hs-kids-sleep',
        recId: 'REC-145',
        shortTag: 'KIDS SLEEP · REC-145',
        subtitle: '9–12h elementary & 8–10h teen bedtime protocol (CDC)',
        room: 'Bedroom',
        accentHex: '#38bdf8',
        personas: ['married-father', 'married-mother'],
      },
      [-1.55, 0.88, -5.45],
      famBedsideCard,
    );
  }

  // Female Preventive Bedside Reminder Card (visible in married-mother & single-female: REC-131)
  {
    const wellWomanTex = makeCanvasTexture(reg, 256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9d174d';
      ctx.fillRect(0, 0, w, 64);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('WELL-WOMAN 40+', 26, 40);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('MAMMOGRAM', 44, 114);
      ctx.fillStyle = '#be185d';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('BIENNIAL · GRADE B', 18, 152);
      ctx.fillStyle = '#334155';
      ctx.font = '18px monospace';
      ctx.fillText('PAP / hrHPV q3-5y', 24, 200);
      ctx.fillText('HRSA ANNUAL VISIT', 24, 232);
      ctx.fillStyle = '#7c3aed';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('REC-131 / REC-133', 28, 286);
    });
    const reminderCard = new THREE.Group();
    reminderCard.position.set(-2.34, 0.72, -5.44);
    reminderCard.rotation.y = -0.32;
    reminderCard.rotation.x = -0.22;
    const cardFrame = new THREE.Mesh(
      boxGeo(0.22, 0.27, 0.018),
      makeStdMat({ color: '#fbcfe8', roughness: 0.5 }),
    );
    const cardFace = new THREE.Mesh(
      planeGeo(0.2, 0.25),
      makeStdMat({ map: wellWomanTex, emissiveMap: wellWomanTex, emissive: '#ffffff', emissiveIntensity: 0.4 }),
    );
    cardFace.position.z = 0.011;
    reminderCard.add(cardFrame, cardFace);
    femaleGroup.add(reminderCard);

    registerHotspot(
      {
        id: 'hs-mammogram-40',
        recId: 'REC-131',
        shortTag: 'MAMMOGRAM 40+ · REC-131',
        subtitle: 'Biennial mammography 40–74 & well-woman visit (USPSTF)',
        room: 'Bedroom',
        accentHex: '#ec4899',
        personas: ['married-mother', 'single-female'],
      },
      [-2.34, 1.02, -5.42],
      reminderCard,
    );
  }

  // Nightstand + Glowing 06:00 Alarm Clock (REC-021)
  addContactShadow(-2.52, 0, -5.3, 0.72, 0.62);
  addWall(-2.52, 0, -5.3, 0.56, 0.58, 0.48, matDarkWood);
  // Warm bedside lamp
  const lampBase = new THREE.Mesh(cylGeo(0.08, 0.11, 0.24, 14), matBrass);
  lampBase.position.set(-2.68, 0.7, -5.38);
  root.add(lampBase);
  const lampShade = new THREE.Mesh(
    cylGeo(0.11, 0.18, 0.24, 16),
    makeStdMat({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 0.65, roughness: 0.7 }),
  );
  lampShade.position.set(-2.68, 0.92, -5.38);
  root.add(lampShade);

  // Digital Alarm Clock (06:00 · 65°F · 7.0H SLEEP)
  const alarmTex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#ff3b30';
    ctx.font = 'bold 62px monospace';
    ctx.fillText('06:00', 22, 74);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('65°F · 7.0H MIN', 26, 108);
  });
  const alarmBody = new THREE.Mesh(boxGeo(0.28, 0.14, 0.12), matDarkMetal);
  alarmBody.position.set(-2.36, 0.65, -5.18);
  alarmBody.rotation.y = -0.35;
  root.add(alarmBody);
  const alarmFace = new THREE.Mesh(
    planeGeo(0.25, 0.11),
    makeStdMat({ map: alarmTex, emissiveMap: alarmTex, emissive: '#ffffff', emissiveIntensity: 1.15 }),
  );
  alarmFace.position.set(0, 0, 0.062);
  alarmBody.add(alarmFace);

  registerHotspot(
    {
      id: 'hs-alarm-clock',
      recId: 'REC-021',
      shortTag: 'ALARM 06:00 · 7H SLEEP',
      subtitle: '2,555 hrs/yr biological floor (CDC / NHLBI)',
      room: 'Bedroom',
      accentHex: '#ef4444',
    },
    [-2.36, 0.88, -5.18],
    alarmBody,
  );

  // Running Sneakers, Hex Dumbbells & Rolled Mat on Bedroom Floor (REC-001)
  const fitnessGroup = new THREE.Group();
  fitnessGroup.position.set(-0.95, 0, -3.1);
  root.add(fitnessGroup);
  addContactShadow(-0.95, 0, -3.1, 1.35, 1.0);

  // Yoga / mobility mat
  const matRoll = new THREE.Mesh(
    cylGeo(0.08, 0.08, 0.68, 16),
    makeStdMat({ color: '#0f766e', roughness: 0.85 }),
  );
  matRoll.rotation.z = Math.PI / 2;
  matRoll.rotation.y = 0.3;
  matRoll.position.set(0.18, 0.08, -0.22);
  fitnessGroup.add(matRoll);

  // Pair of hex dumbbells
  for (const offset of [
    [-0.18, 0.08, 0.12, 0.35],
    [0.08, 0.08, 0.24, -0.45],
  ] as const) {
    const db = new THREE.Group();
    db.position.set(offset[0], offset[1], offset[2]);
    db.rotation.y = offset[3];
    const bar = new THREE.Mesh(cylGeo(0.018, 0.018, 0.32, 10), matSteel);
    bar.rotation.z = Math.PI / 2;
    const bellL = new THREE.Mesh(cylGeo(0.075, 0.075, 0.09, 6), matDarkMetal);
    bellL.rotation.z = Math.PI / 2;
    bellL.position.x = -0.14;
    const bellR = bellL.clone();
    bellR.position.x = 0.14;
    db.add(bar, bellL, bellR);
    fitnessGroup.add(db);
  }

  // Pair of running sneakers
  const shoeMat = makeStdMat({ color: '#e2e8f0', roughness: 0.65 });
  const soleMat = makeStdMat({ color: '#f59e0b', roughness: 0.6 });
  for (const sx of [-0.36, -0.16]) {
    const shoe = new THREE.Group();
    shoe.position.set(sx, 0, -0.15);
    shoe.rotation.y = 0.45;
    const sole = new THREE.Mesh(boxGeo(0.11, 0.04, 0.29), soleMat);
    sole.position.y = 0.02;
    const upper = new THREE.Mesh(boxGeo(0.1, 0.08, 0.24), shoeMat);
    upper.position.set(0, 0.075, -0.01);
    shoe.add(sole, upper);
    fitnessGroup.add(shoe);
  }

  registerHotspot(
    {
      id: 'hs-fitness-gear',
      recId: 'REC-001',
      shortTag: 'SNEAKERS · 150 MIN/WK',
      subtitle: 'Aerobic + 2× resistance baseline (ODPHP)',
      room: 'Bedroom',
      accentHex: '#10b981',
    },
    [-0.95, 0.48, -3.1],
    fitnessGroup,
  );

  // =========================================================================
  // ZONE 2: KITCHEN (06:45 AM — X: [0.5, 7.5], Z: [-6.0, 0.5], Y = 0)
  // =========================================================================

  const kitFloor = new THREE.Mesh(
    planeGeo(7.0, 6.5),
    makeStdMat({ map: kitTileTex, roughness: 0.52, metalness: 0.06 }),
  );
  kitFloor.rotation.x = -Math.PI / 2;
  kitFloor.position.set(4.0, 0, -2.75);
  root.add(kitFloor);

  const kitCeil = new THREE.Mesh(planeGeo(7.0, 6.5), matCeiling);
  kitCeil.rotation.x = Math.PI / 2;
  kitCeil.position.set(4.0, WALL_H, -2.75);
  root.add(kitCeil);

  // Kitchen perimeter walls
  addWall(4.0, 0, -6.0, 7.0, WALL_H, WALL_T, matWallWarm); // North wall
  addWall(7.5, 0, -2.75, WALL_T, WALL_H, 6.5, matWallWarm); // East wall
  // South wall (Z = 0.5) with wide open archway X: [4.2, 6.4] into Utility Bay
  addWall(2.35, 0, 0.5, 3.7, WALL_H, WALL_T, matWallWarm);
  addWall(5.3, 2.42, 0.5, 2.2, 0.58, WALL_T, matWallWarm);
  addWall(6.95, 0, 0.5, 1.1, WALL_H, WALL_T, matWallWarm);
  addDoorTrim(5.3, 0, 0.5, 2.2, 2.42, true);

  // North kitchen cabinetry & quartz countertop (X: [0.7, 6.2], Z: [-5.88, -5.18])
  const matCabinet = makeStdMat({ color: '#334155', roughness: 0.58, metalness: 0.08 });
  const matCounter = makeStdMat({ color: '#e2e8f0', roughness: 0.35, metalness: 0.05 });
  addWall(3.45, 0, -5.53, 5.5, 0.88, 0.7, matCabinet);
  addWall(3.45, 0.88, -5.52, 5.56, 0.05, 0.74, matCounter);
  // Upper cabinets + warm under-cabinet LED strip
  addWall(1.4, 1.72, -5.7, 1.35, 0.9, 0.36, matCabinet);
  addWall(5.5, 1.72, -5.7, 1.35, 0.9, 0.36, matCabinet);
  const underCabLed = new THREE.Mesh(
    boxGeo(5.0, 0.03, 0.04),
    makeStdMat({ color: '#fffbeb', emissive: '#fde68a', emissiveIntensity: 1.3 }),
  );
  underCabLed.position.set(3.45, 1.7, -5.54);
  root.add(underCabLed);

  // Kitchen Sink, Gooseneck Faucet & Filter Pitcher (REC-042)
  const sinkBasin = new THREE.Mesh(boxGeo(0.78, 0.04, 0.5), matSteel);
  sinkBasin.position.set(2.25, 0.92, -5.5);
  root.add(sinkBasin);
  const faucetStem = new THREE.Mesh(cylGeo(0.018, 0.022, 0.34, 12), matSteel);
  faucetStem.position.set(2.25, 1.1, -5.72);
  root.add(faucetStem);
  const faucetSpout = new THREE.Mesh(cylGeo(0.014, 0.014, 0.22, 10), matSteel);
  faucetSpout.rotation.x = Math.PI / 2.6;
  faucetSpout.position.set(2.25, 1.24, -5.62);
  root.add(faucetSpout);
  const pitcher = new THREE.Mesh(
    cylGeo(0.075, 0.065, 0.22, 14),
    makeStdMat({ color: '#38bdf8', roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.78 }),
  );
  pitcher.position.set(1.65, 1.04, -5.45);
  root.add(pitcher);

  registerHotspot(
    {
      id: 'hs-kitchen-sink',
      recId: 'REC-042',
      shortTag: 'TAP FLUSH · CCR / PFAS',
      subtitle: 'Cold tap flush & municipal water audit (EPA)',
      room: 'Kitchen',
      accentHex: '#38bdf8',
    },
    [2.15, 1.34, -5.5],
    sinkBasin,
  );

  // Stove Range, Stainless Pot w/ Lid & Gentle Steam Wisps
  addWall(4.15, 0.02, -5.5, 0.86, 0.88, 0.72, matDarkMetal);
  const ovenWindow = new THREE.Mesh(
    boxGeo(0.62, 0.38, 0.03),
    makeStdMat({ color: '#0f172a', emissive: '#92400e', emissiveIntensity: 0.28, roughness: 0.2 }),
  );
  ovenWindow.position.set(4.15, 0.48, -5.13);
  root.add(ovenWindow);
  // Range hood
  addWall(4.15, 1.85, -5.62, 0.92, 0.22, 0.56, matSteel);
  addWall(4.15, 2.07, -5.72, 0.34, 0.92, 0.32, matSteel);
  // Stockpot & lid
  const potBody = new THREE.Mesh(cylGeo(0.15, 0.14, 0.19, 18), matSteel);
  potBody.position.set(4.02, 1.03, -5.44);
  root.add(potBody);
  const potLid = new THREE.Mesh(cylGeo(0.155, 0.155, 0.025, 18), matSteel);
  potLid.position.set(4.02, 1.135, -5.44);
  root.add(potLid);
  const steamMat = trackMat(
    new THREE.MeshBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0.22, depthWrite: false }),
  );
  for (let i = 0; i < 3; i++) {
    const wisp = new THREE.Mesh(planeGeo(0.14, 0.22), steamMat);
    wisp.position.set(4.02 + (i - 1) * 0.05, 1.28 + i * 0.14, -5.44);
    root.add(wisp);
    steamWisps.push({ mesh: wisp, baseY: 1.25, phase: i * 2.1 });
  }

  // Stainless Steel Refrigerator w/ 40°F Digital Thermometer & Day-4 Sticky Note (REC-031)
  addContactShadow(6.85, 0, -4.55, 1.15, 1.15);
  const fridgeBody = new THREE.Mesh(
    boxGeo(0.86, 2.08, 0.96),
    makeStdMat({ color: '#b4c0ce', roughness: 0.28, metalness: 0.78 }),
  );
  fridgeBody.position.set(6.88, 1.04, -4.55);
  root.add(fridgeBody);
  // Door seam & vertical handles (facing -X)
  addWall(6.44, 0.05, -4.55, 0.02, 1.98, 0.015, matDarkMetal);
  addWall(6.41, 1.02, -4.46, 0.04, 0.62, 0.025, matDarkMetal);
  addWall(6.41, 1.02, -4.64, 0.04, 0.62, 0.025, matDarkMetal);

  const fridgeDisplayTex = makeCanvasTexture(reg, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0a101c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('FRIDGE TEMP', 38, 46);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 64px monospace';
    ctx.fillText('40°F', 46, 120);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('FREEZER: 0°F', 46, 160);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(18, 182, w - 36, 54);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('DISCARD DAY 4', 44, 214);
  });
  const fridgeScreen = new THREE.Mesh(
    planeGeo(0.42, 0.42),
    makeStdMat({ map: fridgeDisplayTex, emissiveMap: fridgeDisplayTex, emissive: '#ffffff', emissiveIntensity: 0.95 }),
  );
  fridgeScreen.rotation.y = -Math.PI / 2;
  fridgeScreen.position.set(6.44, 1.56, -4.32);
  root.add(fridgeScreen);

  registerHotspot(
    {
      id: 'hs-fridge-40f',
      recId: 'REC-031',
      shortTag: 'FRIDGE 40°F · REC-031',
      subtitle: '165°F thermal probe & 3–4 day leftover clock (FSIS)',
      room: 'Kitchen',
      accentHex: '#f59e0b',
    },
    [6.32, 1.66, -4.32],
    fridgeBody,
  );

  // Butcher-Block Prep Island w/ Cutting Board, Groceries & Nutrition Facts Box (REC-004)
  addContactShadow(3.95, 0, -2.55, 1.8, 1.05);
  addWall(3.95, 0, -2.55, 1.56, 0.88, 0.82, matCabinet);
  addWall(3.95, 0.88, -2.55, 1.66, 0.06, 0.9, matWarmOak);
  // Warm pendant lamps over island
  for (const px of [3.55, 4.35]) {
    const cord = new THREE.Mesh(cylGeo(0.008, 0.008, 0.82, 8), matDarkMetal);
    cord.position.set(px, 2.58, -2.55);
    root.add(cord);
    const cone = new THREE.Mesh(
      cylGeo(0.06, 0.17, 0.16, 16),
      makeStdMat({ color: '#1e293b', emissive: '#f59e0b', emissiveIntensity: 0.35, roughness: 0.4 }),
    );
    cone.position.set(px, 2.12, -2.55);
    root.add(cone);
  }
  // Cutting board & fresh whole foods
  const boardMesh = new THREE.Mesh(
    boxGeo(0.46, 0.025, 0.32),
    makeStdMat({ color: '#c08552', roughness: 0.65 }),
  );
  boardMesh.position.set(3.7, 0.955, -2.5);
  root.add(boardMesh);
  // Stylized veggies (broccoli florets + tomatoes + salmon fillet)
  const broccoliMat = makeStdMat({ color: '#15803d', roughness: 0.82 });
  for (const [bx, bz] of [
    [3.58, -2.46],
    [3.64, -2.52],
    [3.61, -2.41],
  ]) {
    const b = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 10, 10)), broccoliMat);
    b.position.set(bx, 1.0, bz);
    root.add(b);
  }
  const salmon = new THREE.Mesh(
    boxGeo(0.18, 0.035, 0.09),
    makeStdMat({ color: '#fb7185', roughness: 0.5 }),
  );
  salmon.position.set(3.82, 0.985, -2.48);
  root.add(salmon);

  // Nutrition Facts Box (<2,300mg SODIUM)
  const nutritionTex = makeCanvasTexture(reg, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, 10, w - 20, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Nutrition Facts', 24, 41);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SODIUM CAP:', 18, 96);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('<2,300 mg', 18, 138);
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('WHOLE FOODS', 18, 194);
    ctx.fillStyle = '#334155';
    ctx.font = '18px monospace';
    ctx.fillText('2% U.S. MEN HIT', 18, 232);
    ctx.fillText('REC-004 · USDA', 18, 266);
  });
  const groceryBox = new THREE.Mesh(
    boxGeo(0.24, 0.34, 0.14),
    makeStdMat({ map: nutritionTex, roughness: 0.65 }),
  );
  groceryBox.position.set(4.36, 1.11, -2.58);
  groceryBox.rotation.y = -0.55;
  root.add(groceryBox);

  registerHotspot(
    {
      id: 'hs-nutrition-prep',
      recId: 'REC-004',
      shortTag: 'SCRATCH PREP · <2300MG Na',
      subtitle: '336.58 hrs/yr nutrition & food safety Pareto #1',
      room: 'Kitchen',
      accentHex: '#f59e0b',
    },
    [4.12, 1.38, -2.54],
    groceryBox,
  );

  // Recycling / Compost station near east kitchen wall
  addWall(6.88, 0, -2.25, 0.42, 0.68, 0.42, makeStdMat({ color: '#1d4ed8', roughness: 0.55 }));
  addWall(6.88, 0, -1.72, 0.42, 0.68, 0.42, makeStdMat({ color: '#15803d', roughness: 0.55 }));

  // Family Kitchen Props (visible in married-father / married-mother):
  // 1) Packed School Lunchboxes + Cold-Chain Ice Packs (REC-146) + Island Produce Crate
  // 2) Enlarged Family Pantry Rack / Bulk Crates + 4× FEMA Emergency Water Jugs (REC-073)
  {
    const lunchGroup = new THREE.Group();
    lunchGroup.position.set(5.48, 0.93, -5.46);
    familyGroup.add(lunchGroup);

    const lunchLabelTex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('SCHOOL LUNCH', 28, 52);
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('ICE PACK <40°F', 34, 92);
    });
    const lunchBox1 = new THREE.Mesh(
      boxGeo(0.28, 0.17, 0.21),
      makeStdMat({ map: lunchLabelTex, roughness: 0.52 }),
    );
    lunchBox1.position.set(-0.18, 0.085, 0);
    lunchBox1.rotation.y = 0.12;
    const lunchBox2 = new THREE.Mesh(
      boxGeo(0.28, 0.17, 0.21),
      makeStdMat({ color: '#10b981', roughness: 0.52 }),
    );
    lunchBox2.position.set(0.18, 0.085, 0.03);
    lunchBox2.rotation.y = -0.18;
    // Blue freezer cold-chain gel pack beside boxes + insulated thermoses
    const icePack = new THREE.Mesh(
      boxGeo(0.14, 0.025, 0.1),
      makeStdMat({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.25, roughness: 0.35 }),
    );
    icePack.position.set(0.01, 0.015, 0.12);
    const thermos1 = new THREE.Mesh(cylGeo(0.036, 0.036, 0.18, 12), makeStdMat({ color: '#f59e0b', roughness: 0.35, metalness: 0.4 }));
    thermos1.position.set(-0.34, 0.09, -0.06);
    const thermos2 = new THREE.Mesh(cylGeo(0.036, 0.036, 0.18, 12), makeStdMat({ color: '#ec4899', roughness: 0.35, metalness: 0.4 }));
    thermos2.position.set(0.35, 0.09, -0.04);
    lunchGroup.add(lunchBox1, lunchBox2, icePack, thermos1, thermos2);

    // Extra family bulk produce crate on kitchen island left side
    const produceCrate = new THREE.Mesh(boxGeo(0.38, 0.14, 0.32), matWarmOak);
    produceCrate.position.set(3.32, 1.01, -2.72);
    produceCrate.rotation.y = 0.15;
    familyGroup.add(produceCrate);
    for (const [ox, oz, col] of [
      [3.24, -2.76, '#ef4444'],
      [3.35, -2.72, '#f97316'],
      [3.42, -2.66, '#22c55e'],
      [3.28, -2.64, '#eab308'],
    ] as const) {
      const fruit = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.045, 10, 10)),
        makeStdMat({ color: col, roughness: 0.65 }),
      );
      fruit.position.set(ox, 1.09, oz);
      familyGroup.add(fruit);
    }

    registerHotspot(
      {
        id: 'hs-school-lunch',
        recId: 'REC-146',
        shortTag: 'SCHOOL LUNCH · REC-146',
        subtitle: 'USDA/FSIS cold-chain ice packs & youth allergen safety',
        room: 'Kitchen',
        accentHex: '#38bdf8',
        personas: ['married-father', 'married-mother'],
      },
      [5.48, 1.3, -5.44],
      lunchGroup,
    );

    // Enlarged Family Pantry Rack & 4× FEMA Emergency Water Jugs along East wall (X=6.82, Z=-3.25)
    const pantryGroup = new THREE.Group();
    pantryGroup.position.set(6.82, 0, -3.22);
    familyGroup.add(pantryGroup);
    addContactShadow(6.82, 0, -3.22, 0.85, 1.25, familyGroup);

    // Metal shelving uprights & 3 shelves
    for (const [px, pz] of [
      [-0.28, -0.52],
      [0.28, -0.52],
      [-0.28, 0.52],
      [0.28, 0.52],
    ]) {
      const post = new THREE.Mesh(cylGeo(0.016, 0.016, 1.72, 8), matDarkMetal);
      post.position.set(px, 0.86, pz);
      pantryGroup.add(post);
    }
    for (const sy of [0.62, 1.16, 1.66]) {
      const shelf = new THREE.Mesh(boxGeo(0.6, 0.035, 1.08), matDarkMetal);
      shelf.position.set(0, sy, 0);
      pantryGroup.add(shelf);
    }

    // 4× Blue FEMA Emergency Water Jugs (bottom floor level + shelf 1)
    const waterJugMat = makeStdMat({
      color: '#0ea5e9',
      emissive: '#0369a1',
      emissiveIntensity: 0.18,
      roughness: 0.25,
      metalness: 0.08,
    });
    const jugCapMat = makeStdMat({ color: '#f8fafc', roughness: 0.5 });
    const jugCoords: Array<[number, number, number]> = [
      [-0.08, 0.21, -0.34],
      [-0.08, 0.21, -0.11],
      [-0.08, 0.21, 0.12],
      [-0.08, 0.21, 0.35],
    ];
    for (const [jx, jy, jz] of jugCoords) {
      const jug = new THREE.Mesh(boxGeo(0.28, 0.42, 0.19), waterJugMat);
      jug.position.set(jx, jy, jz);
      const cap = new THREE.Mesh(cylGeo(0.035, 0.035, 0.05, 10), jugCapMat);
      cap.position.set(jx, jy + 0.23, jz);
      pantryGroup.add(jug, cap);
    }

    // Family Bulk Pantry Crates on middle & upper shelves
    const crateColors = ['#d97706', '#059669', '#2563eb', '#b45309'];
    for (let i = 0; i < 4; i++) {
      const crate = new THREE.Mesh(
        boxGeo(0.46, 0.28, 0.44),
        makeStdMat({ color: crateColors[i], roughness: 0.7 }),
      );
      crate.position.set(0, i < 2 ? 0.78 : 1.32, i % 2 === 0 ? -0.25 : 0.25);
      pantryGroup.add(crate);
    }

    // Crisp FEMA 4x Water Kit Placard facing -X toward kitchen island
    const femaWaterTex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#071525';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('4x FEMA WATER', 24, 48);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('12-56 GAL · 4P KIT', 18, 84);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('REC-073 · ROTATE 6M', 32, 112);
    });
    const waterPlacard = new THREE.Mesh(
      planeGeo(0.68, 0.34),
      makeStdMat({ map: femaWaterTex, emissiveMap: femaWaterTex, emissive: '#ffffff', emissiveIntensity: 0.55 }),
    );
    waterPlacard.rotation.y = -Math.PI / 2;
    waterPlacard.position.set(-0.31, 0.62, 0);
    pantryGroup.add(waterPlacard);

    registerHotspot(
      {
        id: 'hs-fema-water-4x',
        recId: 'REC-073',
        shortTag: '4x WATER KIT · REC-073',
        subtitle: '4-person 72h–2wk FEMA emergency water & pantry rotation',
        room: 'Kitchen',
        accentHex: '#0ea5e9',
        personas: ['married-father', 'married-mother'],
      },
      [6.45, 1.12, -3.22],
      pantryGroup,
    );
  }

  // =========================================================================
  // ZONE 3: BASEMENT / UTILITY BAY (09:15 AM — X: [1.5, 9.0], Z: [0.5, 7.0], Y = -0.32)
  // =========================================================================

  const UTIL_Y = -0.32;
  const utilFloor = new THREE.Mesh(
    planeGeo(7.5, 6.5),
    makeStdMat({ map: utilConcreteTex, roughness: 0.88, metalness: 0.05 }),
  );
  utilFloor.rotation.x = -Math.PI / 2;
  utilFloor.position.set(5.25, UTIL_Y, 3.75);
  root.add(utilFloor);

  // Step transitions at North archway & West archway
  addWall(5.3, UTIL_Y, 0.72, 2.2, 0.16, 0.44, matWallUtility);
  addWall(1.72, UTIL_Y, 3.5, 0.44, 0.16, 2.2, matWallUtility);

  const utilCeil = new THREE.Mesh(planeGeo(7.5, 6.5), makeStdMat({ color: '#1a202c', roughness: 0.94 }));
  utilCeil.rotation.x = Math.PI / 2;
  utilCeil.position.set(5.25, WALL_H, 3.75);
  root.add(utilCeil);

  // Overhead industrial fluorescent light tube + copper/PVC pipe runs
  const shopTube = new THREE.Mesh(
    boxGeo(2.2, 0.07, 0.16),
    makeStdMat({ color: '#f8fafc', emissive: '#e0f2fe', emissiveIntensity: 1.4 }),
  );
  shopTube.position.set(5.3, 2.86, 3.5);
  root.add(shopTube);
  const overheadPipe = new THREE.Mesh(cylGeo(0.035, 0.035, 6.4, 10), matCopper);
  overheadPipe.rotation.z = Math.PI / 2;
  overheadPipe.position.set(5.25, 2.74, 1.45);
  root.add(overheadPipe);

  // Utility outer walls
  addWall(5.25, UTIL_Y, 7.0, 7.6, WALL_H - UTIL_Y, WALL_T, matWallUtility); // South wall
  // East wall (X = 9.0) with glass yard door glimpse at Z: [4.9, 6.1]
  addWall(9.0, UTIL_Y, 2.7, WALL_T, WALL_H - UTIL_Y, 4.4, matWallUtility);
  addWall(9.0, UTIL_Y, 6.55, WALL_T, WALL_H - UTIL_Y, 0.9, matWallUtility);
  addWall(9.0, 2.25, 5.5, WALL_T, 0.75, 1.2, matWallUtility);
  // Glass yard door pane showing daylight & exterior ladder/flags hint
  const yardGlimpseMat = makeStdMat({
    color: '#bae6fd',
    emissive: '#38bdf8',
    emissiveIntensity: 0.35,
    roughness: 0.2,
    transparent: true,
    opacity: 0.42,
  });
  const sideDoorGlass = new THREE.Mesh(boxGeo(0.05, 1.95, 1.05), yardGlimpseMat);
  sideDoorGlass.position.set(9.0, UTIL_Y + 1.32, 5.5);
  root.add(sideDoorGlass);
  // Mini exterior diorama right outside glass door (X = 10.1, Z = 5.5)
  const sideYardGround = new THREE.Mesh(
    planeGeo(3.0, 4.0),
    makeStdMat({ color: '#1e3a29', roughness: 0.95 }),
  );
  sideYardGround.rotation.x = -Math.PI / 2;
  sideYardGround.position.set(10.5, UTIL_Y, 5.5);
  root.add(sideYardGround);
  for (let i = 0; i < 2; i++) {
    const fPost = new THREE.Mesh(cylGeo(0.008, 0.008, 0.55, 6), matSteel);
    fPost.position.set(9.85 + i * 0.4, UTIL_Y + 0.27, 5.2 + i * 0.45);
    root.add(fPost);
    const fCloth = new THREE.Mesh(
      boxGeo(0.16, 0.11, 0.01),
      makeStdMat({ color: i === 0 ? '#facc15' : '#ef4444', emissive: i === 0 ? '#ca8a04' : '#991b1b', emissiveIntensity: 0.3 }),
    );
    fCloth.position.set(9.92 + i * 0.4, UTIL_Y + 0.5, 5.2 + i * 0.45);
    root.add(fCloth);
  }

  // West wall (X = 1.5) dividing Utility Bay & Home Office, doorway Z: [2.4, 4.6]
  addWall(1.5, UTIL_Y, 1.45, WALL_T, WALL_H - UTIL_Y, 1.9, matWallUtility);
  addWall(1.5, 2.38, 3.5, WALL_T, 0.62, 2.2, matWallUtility);
  addWall(1.5, UTIL_Y, 5.8, WALL_T, WALL_H - UTIL_Y, 2.4, matWallUtility);
  addDoorTrim(1.5, 0, 3.5, 2.2, 2.38, false);

  // HVAC Furnace + Protruding Pleated MERV-13 Filter Slot (REC-055)
  addContactShadow(8.2, UTIL_Y, 2.0, 1.35, 1.35);
  const furnaceBody = new THREE.Mesh(
    boxGeo(0.88, 1.92, 0.96),
    makeStdMat({ color: '#64748b', roughness: 0.45, metalness: 0.62 }),
  );
  furnaceBody.position.set(8.25, UTIL_Y + 0.96, 2.0);
  root.add(furnaceBody);
  // Duct plenum rising to ceiling
  addWall(8.25, UTIL_Y + 1.92, 2.0, 0.68, 1.35, 0.72, matSteel);
  // Protruding MERV-13 Filter cartridge
  const mervTex = makeCanvasTexture(reg, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 4;
    for (let x = 12; x < w; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, h - 12);
      ctx.stroke();
    }
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(36, 98, 184, 58);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('MERV-13', 62, 136);
  });
  const mervFilter = new THREE.Mesh(
    boxGeo(0.54, 0.56, 0.06),
    makeStdMat({ map: mervTex, roughness: 0.75 }),
  );
  mervFilter.position.set(7.68, UTIL_Y + 0.85, 2.52);
  mervFilter.rotation.y = 0.25;
  root.add(mervFilter);

  registerHotspot(
    {
      id: 'hs-hvac-merv',
      recId: 'REC-055',
      shortTag: 'HVAC MERV-13 FILTER',
      subtitle: 'Quarterly filter swap & annual tune-up (DOE)',
      room: 'Utility Bay',
      accentHex: '#38bdf8',
    },
    [7.68, UTIL_Y + 1.35, 2.25],
    furnaceBody,
  );

  // Water Heater w/ 120°F Dial & Copper Pipes (REC-056)
  addContactShadow(8.22, UTIL_Y, 3.85, 1.05, 1.05);
  const waterHeater = new THREE.Mesh(
    cylGeo(0.36, 0.36, 1.78, 24),
    makeStdMat({ color: '#cbd5e1', roughness: 0.42, metalness: 0.38 }),
  );
  waterHeater.position.set(8.22, UTIL_Y + 0.89, 3.85);
  root.add(waterHeater);
  // Copper top lines
  for (const dz of [-0.14, 0.14]) {
    const p = new THREE.Mesh(cylGeo(0.02, 0.02, 1.25, 10), matCopper);
    p.position.set(8.22, UTIL_Y + 2.38, 3.85 + dz);
    root.add(p);
  }
  const dialTex = makeCanvasTexture(reg, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 54px monospace';
    ctx.fillText('120°F', 44, 134);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('SCALD / ENERGY', 52, 174);
  });
  const whDial = new THREE.Mesh(
    planeGeo(0.34, 0.34),
    makeStdMat({ map: dialTex, emissiveMap: dialTex, emissive: '#ffffff', emissiveIntensity: 0.85 }),
  );
  whDial.rotation.y = -Math.PI / 2;
  whDial.position.set(7.84, UTIL_Y + 1.18, 3.85);
  root.add(whDial);

  registerHotspot(
    {
      id: 'hs-water-heater',
      recId: 'REC-056',
      shortTag: 'WATER HEATER 120°F',
      subtitle: 'Scald cap vs Legionella & annual flush (DOE/CPSC)',
      room: 'Utility Bay',
      accentHex: '#f59e0b',
    },
    [7.72, UTIL_Y + 1.38, 3.85],
    waterHeater,
  );

  // Sump Pump Pit in SE Corner
  const sumpLid = new THREE.Mesh(cylGeo(0.32, 0.32, 0.05, 18), matDarkMetal);
  sumpLid.position.set(8.1, UTIL_Y + 0.025, 6.25);
  root.add(sumpLid);
  const sumpPipe = new THREE.Mesh(cylGeo(0.032, 0.032, 2.8, 10), matTrim);
  sumpPipe.position.set(8.1, UTIL_Y + 1.4, 6.25);
  root.add(sumpPipe);

  // Digital Radon Monitor (4.2 pCi/L) + Sub-Slab PVC Pipe (REC-041)
  const radonPipe = new THREE.Mesh(cylGeo(0.06, 0.06, 3.2, 12), matTrim);
  radonPipe.position.set(6.55, UTIL_Y + 1.6, 6.72);
  root.add(radonPipe);

  const radonTex = makeCanvasTexture(reg, 256, 192, (ctx, w, h) => {
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('RADON CONTINUOUS', 24, 38);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 58px monospace';
    ctx.fillText('4.2', 24, 110);
    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('pCi/L', 142, 110);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(20, 134, w - 40, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('MITIGATE >= 4.0', 42, 159);
  });
  const radonUnit = new THREE.Mesh(boxGeo(0.46, 0.34, 0.08), matDarkMetal);
  radonUnit.position.set(5.95, UTIL_Y + 1.48, 6.86);
  root.add(radonUnit);
  const radonScreen = new THREE.Mesh(
    planeGeo(0.41, 0.29),
    makeStdMat({ map: radonTex, emissiveMap: radonTex, emissive: '#ffffff', emissiveIntensity: 1.15 }),
  );
  radonScreen.rotation.y = Math.PI;
  radonScreen.position.set(0, 0, -0.044);
  radonUnit.add(radonScreen);

  registerHotspot(
    {
      id: 'hs-radon-meter',
      recId: 'REC-041',
      shortTag: 'RADON 4.2 pCi/L · REC-041',
      subtitle: 'Above EPA 4.0 pCi/L action threshold (EPA ORIA)',
      room: 'Utility Bay',
      accentHex: '#ef4444',
    },
    [5.95, UTIL_Y + 1.72, 6.72],
    radonUnit,
  );

  // Electrical Breaker Panel w/ GFCI Labels (REC-068)
  const breakerTex = makeCanvasTexture(reg, 256, 360, (ctx, w, h) => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 24, w - 48, 42);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('GFCI / AFCI TEST', 34, 52);
    for (let r = 0; r < 8; r++) {
      const y = 84 + r * 30;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(36, y, 76, 20);
      ctx.fillRect(144, y, 76, 20);
      ctx.fillStyle = r % 3 === 0 ? '#10b981' : '#f59e0b';
      ctx.fillRect(96, y + 4, 12, 12);
      ctx.fillRect(148, y + 4, 12, 12);
    }
  });
  const breakerBox = new THREE.Mesh(
    boxGeo(0.56, 0.78, 0.12),
    makeStdMat({ map: breakerTex, roughness: 0.5, metalness: 0.55 }),
  );
  breakerBox.position.set(4.15, UTIL_Y + 1.5, 6.86);
  root.add(breakerBox);

  registerHotspot(
    {
      id: 'hs-breaker-panel',
      recId: 'REC-068',
      shortTag: 'GFCI/AFCI PANEL · REC-068',
      subtitle: 'Monthly trip test & electrical safety (CPSC)',
      room: 'Utility Bay',
      accentHex: '#f59e0b',
    },
    [4.15, UTIL_Y + 1.92, 6.72],
    breakerBox,
  );

  // Red Class ABC Fire Extinguisher on South Wall (REC-067)
  const extGroup = new THREE.Group();
  extGroup.position.set(2.75, UTIL_Y + 1.05, 6.72);
  root.add(extGroup);
  const extCyl = new THREE.Mesh(
    cylGeo(0.085, 0.085, 0.48, 18),
    makeStdMat({ color: '#dc2626', roughness: 0.32, metalness: 0.35 }),
  );
  const extValve = new THREE.Mesh(cylGeo(0.03, 0.04, 0.1, 12), matBrass);
  extValve.position.y = 0.28;
  const extNozzle = new THREE.Mesh(cylGeo(0.015, 0.025, 0.18, 10), matDarkMetal);
  extNozzle.rotation.z = 0.7;
  extNozzle.position.set(-0.08, 0.28, -0.02);
  extGroup.add(extCyl, extValve, extNozzle);

  registerHotspot(
    {
      id: 'hs-fire-extinguisher',
      recId: 'REC-067',
      shortTag: 'ABC EXTINGUISHER · REC-067',
      subtitle: 'Monthly gauge audit & egress drill (USFA)',
      room: 'Utility Bay',
      accentHex: '#ef4444',
    },
    [2.75, UTIL_Y + 1.48, 6.65],
    extGroup,
  );

  // Ceiling Smoke/CO Interconnected Alarm w/ Pulsing Status LED (REC-064)
  const alarmPuck = new THREE.Mesh(
    cylGeo(0.14, 0.15, 0.05, 20),
    makeStdMat({ color: '#f1f5f9', roughness: 0.4 }),
  );
  alarmPuck.position.set(5.25, WALL_H - 0.03, 4.15);
  root.add(alarmPuck);
  const smokeLedMat = makeStdMat({
    color: '#ef4444',
    emissive: '#ef4444',
    emissiveIntensity: 2.2,
  });
  const smokeLed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 10, 10)), smokeLedMat);
  smokeLed.position.set(5.25, WALL_H - 0.06, 4.15);
  root.add(smokeLed);
  pulsingLeds.push({ mat: smokeLedMat, speed: 3.1, phase: 0, min: 0.2, max: 2.8 });

  registerHotspot(
    {
      id: 'hs-smoke-alarm',
      recId: 'REC-064',
      shortTag: 'SMOKE ALARM · REC-064',
      subtitle: 'Monthly push-test & 10-yr replacement (USFA)',
      room: 'Utility Bay',
      accentHex: '#ef4444',
    },
    [5.25, WALL_H - 0.16, 4.15],
    alarmPuck,
  );

  // Family Utility / Rec-Room Props (visible in married-father / married-mother):
  // 1) Anchored Media Cabinet & TV with Heavy-Duty Steel Anti-Tip Straps (REC-159)
  // 2) Child-Proof Cabinet Locks & High Locked Chemical / Button-Battery Shelf (REC-160)
  {
    const antiTipGroup = new THREE.Group();
    antiTipGroup.position.set(7.28, UTIL_Y, 6.52);
    familyGroup.add(antiTipGroup);
    addContactShadow(7.28, UTIL_Y, 6.52, 1.15, 0.62, familyGroup);

    // Media console cabinet + anchored flatscreen TV
    const mediaCab = new THREE.Mesh(boxGeo(1.02, 0.62, 0.46), matDarkWood);
    mediaCab.position.y = 0.31;
    const tvStand = new THREE.Mesh(boxGeo(0.22, 0.14, 0.14), matDarkMetal);
    tvStand.position.set(0, 0.68, 0.02);
    const tvFrame = new THREE.Mesh(boxGeo(0.92, 0.56, 0.06), matDarkMetal);
    tvFrame.position.set(0, 1.0, 0.02);

    const tvAntiTipTex = makeCanvasTexture(reg, 256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#09111f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('CPSC STURDY ACT', 34, 38);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('TV ANTI-TIP', 32, 82);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('WALL STRAP LOCKED', 24, 118);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText('REC-159 · STUD ANCHOR', 34, 144);
    });
    const tvScreen = new THREE.Mesh(
      planeGeo(0.84, 0.48),
      makeStdMat({ map: tvAntiTipTex, emissiveMap: tvAntiTipTex, emissive: '#ffffff', emissiveIntensity: 0.72 }),
    );
    tvScreen.rotation.y = Math.PI;
    tvScreen.position.set(0, 1.0, -0.015);

    // High-visibility orange & steel V-straps bolted from TV & cabinet top into rear masonry wall
    const strapMat = makeStdMat({ color: '#f97316', emissive: '#c2410c', emissiveIntensity: 0.25, roughness: 0.45 });
    for (const sx of [-0.28, 0.28]) {
      const strap = new THREE.Mesh(boxGeo(0.045, 0.36, 0.02), strapMat);
      strap.position.set(sx, 1.18, 0.22);
      strap.rotation.x = 0.62;
      const bracket = new THREE.Mesh(boxGeo(0.09, 0.09, 0.03), matSteel);
      bracket.position.set(sx, 1.32, 0.36);
      antiTipGroup.add(strap, bracket);
    }
    antiTipGroup.add(mediaCab, tvStand, tvFrame, tvScreen);

    registerHotspot(
      {
        id: 'hs-anti-tip-tv',
        recId: 'REC-159',
        shortTag: 'ANTI-TIP STRAP · REC-159',
        subtitle: 'CPSC STURDY Act TV/dresser wall anchor & blind cords',
        room: 'Utility Bay',
        accentHex: '#f97316',
        personas: ['married-father', 'married-mother'],
      },
      [7.28, UTIL_Y + 1.56, 6.44],
      antiTipGroup,
    );

    // Child-Proof Locked Lower Cabinet + High Locked Chemical & Button-Battery Shelf (REC-160)
    const childLockGroup = new THREE.Group();
    childLockGroup.position.set(5.06, UTIL_Y, 6.66);
    familyGroup.add(childLockGroup);

    const lowCab = new THREE.Mesh(boxGeo(0.96, 0.84, 0.42), makeStdMat({ color: '#334155', roughness: 0.6 }));
    lowCab.position.y = 0.42;
    // Bright yellow child-proof safety latch straps across cabinet doors
    const latchMat = makeStdMat({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.25, roughness: 0.4 });
    const latchBar = new THREE.Mesh(boxGeo(0.32, 0.06, 0.04), latchMat);
    latchBar.position.set(0, 0.66, -0.22);
    const latchLock = new THREE.Mesh(boxGeo(0.09, 0.11, 0.05), makeStdMat({ color: '#ef4444', roughness: 0.45 }));
    latchLock.position.set(0, 0.66, -0.235);

    // High out-of-reach chemical & Reese's Law button-battery shelf (Y = UTIL_Y + 1.92)
    const highShelf = new THREE.Mesh(boxGeo(1.06, 0.05, 0.34), matWarmOak);
    highShelf.position.set(0, 1.92, 0.04);
    const chemBottle1 = new THREE.Mesh(cylGeo(0.06, 0.065, 0.24, 12), makeStdMat({ color: '#f59e0b', roughness: 0.45 }));
    chemBottle1.position.set(-0.34, 2.06, 0.04);
    const chemBottle2 = new THREE.Mesh(boxGeo(0.14, 0.26, 0.1), makeStdMat({ color: '#2563eb', roughness: 0.45 }));
    chemBottle2.position.set(-0.12, 2.07, 0.04);
    const batteryVault = new THREE.Mesh(boxGeo(0.28, 0.18, 0.2), makeStdMat({ color: '#dc2626', roughness: 0.42 }));
    batteryVault.position.set(0.22, 2.03, 0.04);

    const childLockTex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('CHILD-PROOF LOCK', 16, 46);
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('HIGH CHEM + COIN CELL', 12, 82);
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('REC-160 · REESE LAW', 32, 110);
    });
    const lockSign = new THREE.Mesh(
      planeGeo(0.76, 0.36),
      makeStdMat({ map: childLockTex, emissiveMap: childLockTex, emissive: '#ffffff', emissiveIntensity: 0.3 }),
    );
    lockSign.rotation.y = Math.PI;
    lockSign.position.set(0, 1.54, 0.14);
    childLockGroup.add(lowCab, latchBar, latchLock, highShelf, chemBottle1, chemBottle2, batteryVault, lockSign);

    registerHotspot(
      {
        id: 'hs-child-locks',
        recId: 'REC-160',
        shortTag: 'CHILD LOCKS · REC-160',
        subtitle: "Reese's Law button-battery & poison-proof locks (CPSC)",
        room: 'Utility Bay',
        accentHex: '#facc15',
        personas: ['married-father', 'married-mother'],
      },
      [5.06, UTIL_Y + 1.72, 6.42],
      childLockGroup,
    );
  }

  // =========================================================================
  // ZONE 4: HOME OFFICE (03:45 PM — X: [-6.5, 1.5], Z: [0.5, 7.2], Y = 0)
  // =========================================================================

  const officeFloor = new THREE.Mesh(
    planeGeo(8.0, 6.7),
    makeStdMat({ map: officeWoodTex, roughness: 0.66, metalness: 0.05 }),
  );
  officeFloor.rotation.x = -Math.PI / 2;
  officeFloor.position.set(-2.5, 0, 3.85);
  root.add(officeFloor);

  const officeCeil = new THREE.Mesh(planeGeo(8.0, 6.7), matCeiling);
  officeCeil.rotation.x = Math.PI / 2;
  officeCeil.position.set(-2.5, WALL_H, 3.85);
  root.add(officeCeil);

  // Office perimeter walls
  addWall(-6.5, 0, 3.85, WALL_T, WALL_H, 6.7, matWallOffice); // West wall
  addWall(-2.5, 0, 0.5, 8.0, WALL_H, WALL_T, matWallOffice); // North wall
  // Crisp baseboard & chair-rail architectural trim to catch warm study fill
  addWall(-6.39, 0, 3.85, 0.04, 0.14, 6.5, matTrim);
  addWall(-2.5, 0, 0.61, 7.8, 0.14, 0.04, matTrim);
  // Warm recessed ceiling fixture & late-afternoon study window on West wall
  const officeCeilingPanel = new THREE.Mesh(
    cylGeo(0.28, 0.28, 0.04, 20),
    makeStdMat({ color: '#fff7e6', emissive: '#fcd38d', emissiveIntensity: 1.35 }),
  );
  officeCeilingPanel.position.set(-2.5, WALL_H - 0.03, 3.25);
  root.add(officeCeilingPanel);
  const officeWinGlow = new THREE.Mesh(
    boxGeo(0.05, 1.32, 1.48),
    makeStdMat({ color: '#fde6c2', emissive: '#e08b3e', emissiveIntensity: 0.72, roughness: 0.25 }),
  );
  officeWinGlow.position.set(-6.39, 1.68, 4.95);
  root.add(officeWinGlow);
  addWall(-6.35, 1.66, 4.95, 0.04, 0.05, 1.52, matTrim);
  addWall(-6.35, 1.02, 4.95, 0.04, 1.34, 0.05, matTrim);
  // South wall (Z = 7.2) with hallway doorway X: [-2.6, -0.4]
  addWall(-4.55, 0, 7.2, 3.9, WALL_H, WALL_T, matWallOffice);
  addWall(-1.5, 2.38, 7.2, 2.2, 0.62, WALL_T, matWallOffice);
  addWall(0.55, 0, 7.2, 1.9, WALL_H, WALL_T, matWallOffice);
  addDoorTrim(-1.5, 0, 7.2, 2.2, 2.38, true);

  // Executive Home Office Desk (facing +X along West side, X = -4.65, Z = 3.0)
  addContactShadow(-4.65, 0, 3.0, 1.25, 2.45);
  addWall(-4.65, 0.74, 3.0, 0.92, 0.06, 2.25, matWarmOak); // Rich walnut-oak desktop
  addWall(-4.65, 0, 2.02, 0.78, 0.74, 0.08, matDarkMetal); // North leg
  addWall(-4.65, 0, 3.98, 0.78, 0.74, 0.08, matDarkMetal); // South leg

  // Warm Brass Architect Desk Lamp at north desk corner
  const deskLampBase = new THREE.Mesh(cylGeo(0.09, 0.11, 0.035, 16), matBrass);
  deskLampBase.position.set(-4.58, 0.82, 2.08);
  root.add(deskLampBase);
  const deskLampStem = new THREE.Mesh(cylGeo(0.014, 0.016, 0.52, 10), matBrass);
  deskLampStem.position.set(-4.58, 1.08, 2.08);
  root.add(deskLampStem);
  const deskLampShade = new THREE.Mesh(
    cylGeo(0.08, 0.17, 0.16, 16),
    makeStdMat({ color: '#fef3c7', emissive: '#fbbf24', emissiveIntensity: 1.45, roughness: 0.4 }),
  );
  deskLampShade.position.set(-4.46, 1.32, 2.15);
  deskLampShade.rotation.z = -0.25;
  root.add(deskLampShade);

  // Dual Glowing Monitors
  const monitorLeftTex = makeCanvasTexture(reg, 512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#07101f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('IRS FORM 1040 · PUB 523 BASIS LOG', 16, 27);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 56, w - 32, 112);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('SINGLE SEC. 121 CAP: $250K', 28, 96);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px monospace';
    ctx.fillText('RECEIPT STREAMS: 102 / 130 (78.5%)', 28, 130);
    ctx.fillText('FILING DEADLINE: APR 15 · IP PIN ACTIVE', 28, 156);
    // Fake ledger bars
    const colors = ['#f59e0b', '#38bdf8', '#10b981', '#ef4444'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(16, 184 + i * 28, w - 32, 18);
      ctx.fillStyle = colors[i];
      ctx.fillRect(16, 184 + i * 28, 120 + i * 76, 18);
    }
  });

  const monitorRightTex = makeCanvasTexture(reg, 512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#06131f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f2942';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('LOGIN.GOV · CISA FIDO2 · 3-BUREAU FREEZE', 14, 27);
    const items = [
      ['EQUIFAX / EXPERIAN / TU', 'FROZEN', '#10b981'],
      ['HARDWARE FIDO2 PASSKEY', 'VERIFIED', '#38bdf8'],
      ['PORTAL STACK ACTIVE', '25+ GOV', '#f59e0b'],
      ['AIR-GAPPED SSD BACKUP', 'DUE 1ST SUN', '#ef4444'],
    ];
    items.forEach(([label, val, col], idx) => {
      const y = 66 + idx * 58;
      ctx.fillStyle = '#0d1b2a';
      ctx.fillRect(16, y, w - 32, 46);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(label, 28, y + 29);
      ctx.fillStyle = col;
      ctx.font = 'bold 18px monospace';
      ctx.fillText(val, 355, y + 29);
    });
  });

  function buildMonitor(zPos: number, rotY: number, tex: THREE.CanvasTexture): THREE.Group {
    const g = new THREE.Group();
    g.position.set(-4.84, 1.24, zPos);
    g.rotation.y = rotY;
    const bezel = new THREE.Mesh(boxGeo(0.05, 0.5, 0.84), matDarkMetal);
    const screen = new THREE.Mesh(
      planeGeo(0.78, 0.44),
      makeStdMat({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 1.05, roughness: 0.25 }),
    );
    screen.rotation.y = Math.PI / 2;
    screen.position.x = 0.028;
    const stand = new THREE.Mesh(boxGeo(0.05, 0.28, 0.08), matDarkMetal);
    stand.position.set(-0.02, -0.34, 0);
    const foot = new THREE.Mesh(boxGeo(0.24, 0.02, 0.3), matDarkMetal);
    foot.position.set(0.02, -0.46, 0);
    g.add(bezel, screen, stand, foot);
    root.add(g);
    return g;
  }

  const monLeft = buildMonitor(3.48, -0.22, monitorLeftTex);
  const monRight = buildMonitor(2.56, 0.16, monitorRightTex);

  registerHotspot(
    {
      id: 'hs-form-1040',
      recId: 'REC-088',
      shortTag: 'FORM 1040 · REC-088',
      subtitle: 'Federal tax filing & Pub 523 cost-basis log (IRS)',
      room: 'Home Office',
      accentHex: '#f59e0b',
      personas: ['single-male', 'single-female'],
    },
    [-4.72, 1.56, 3.48],
    monLeft,
  );

  // Family Home Office Props (visible in married-father / married-mother):
  // 1) Dual-Monitor MFJ / 529 / Term Life & COPPA / Minor Freeze Screen Overlays (REC-177)
  // 2) Kids' School FERPA & Homework Stack on desk (REC-169)
  // 3) COPPA Parental-Control Tablet on desk (REC-151)
  // 4) Term Life / 529 Estate Binder on credenza (REC-182)
  {
    const famMonitorLeftTex = makeCanvasTexture(reg, 512, 320, (ctx, w, h) => {
      ctx.fillStyle = '#071222';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0c2946';
      ctx.fillRect(0, 0, w, 42);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('IRS 1040 MFJ · $4,000 CTC · 529 / TERM LIFE', 12, 28);
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 56, w - 32, 114);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 25px monospace';
      ctx.fillText('MFJ SEC. 121 CAP: $500K', 28, 94);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('TAX SHIELD: -$7,437 vs. $37,006 HH SPEND', 28, 128);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '17px monospace';
      ctx.fillText('529 PLANS (2 KIDS) · TERM LIFE 10–12x', 28, 156);
      const bars: Array<[string, number, string]> = [
        ['MFJ + CTC', 360, '#38bdf8'],
        ['529 / HSA', 290, '#10b981'],
        ['TERM LIFE', 410, '#a78bfa'],
        ['4P HEALTH', 450, '#f59e0b'],
      ];
      bars.forEach(([lbl, width, col], i) => {
        const y = 186 + i * 28;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(16, y, w - 32, 18);
        ctx.fillStyle = col;
        ctx.fillRect(16, y, width, 18);
        ctx.fillStyle = '#071222';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(lbl, 22, y + 14);
      });
    });

    const famMonitorRightTex = makeCanvasTexture(reg, 512, 320, (ctx, w, h) => {
      ctx.fillStyle = '#06131f';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#11304a';
      ctx.fillRect(0, 0, w, 42);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('COPPA (<13) · MINOR FREEZES · FAMILY VAULT', 12, 28);
      const items = [
        ['2 KIDS 3-BUREAU FREEZE', 'LOCKED', '#10b981'],
        ['COPPA PARENTAL CONSENT', 'ACTIVE', '#38bdf8'],
        ['SHARED PASSKEY VAULT', 'SYNCED', '#a78bfa'],
        ['OSG <=3H SCREEN CURFEW', 'ENFORCED', '#f59e0b'],
      ];
      items.forEach(([label, val, col], idx) => {
        const y = 66 + idx * 58;
        ctx.fillStyle = '#0d1b2a';
        ctx.fillRect(16, y, w - 32, 46);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(label, 28, y + 29);
        ctx.fillStyle = col;
        ctx.font = 'bold 18px monospace';
        ctx.fillText(val, 352, y + 29);
      });
    });

    const famMonLeftWrap = new THREE.Group();
    famMonLeftWrap.position.set(-4.84, 1.24, 3.48);
    famMonLeftWrap.rotation.y = -0.22;
    const famMonLeftScreen = new THREE.Mesh(
      planeGeo(0.78, 0.44),
      makeStdMat({
        map: famMonitorLeftTex,
        emissiveMap: famMonitorLeftTex,
        emissive: '#ffffff',
        emissiveIntensity: 1.05,
        roughness: 0.25,
      }),
    );
    famMonLeftScreen.rotation.y = Math.PI / 2;
    famMonLeftScreen.position.x = 0.032;
    famMonLeftWrap.add(famMonLeftScreen);
    familyGroup.add(famMonLeftWrap);

    const famMonRightWrap = new THREE.Group();
    famMonRightWrap.position.set(-4.84, 1.24, 2.56);
    famMonRightWrap.rotation.y = 0.16;
    const famMonRightScreen = new THREE.Mesh(
      planeGeo(0.78, 0.44),
      makeStdMat({
        map: famMonitorRightTex,
        emissiveMap: famMonitorRightTex,
        emissive: '#ffffff',
        emissiveIntensity: 1.05,
        roughness: 0.25,
      }),
    );
    famMonRightScreen.rotation.y = Math.PI / 2;
    famMonRightScreen.position.x = 0.032;
    famMonRightWrap.add(famMonRightScreen);
    familyGroup.add(famMonRightWrap);

    registerHotspot(
      {
        id: 'hs-mfj-1040',
        recId: 'REC-177',
        shortTag: 'MFJ 1040 / CTC · REC-177',
        subtitle: 'Joint filing, $4,000 CTC & $500k Sec. 121 shield (IRS)',
        room: 'Home Office',
        accentHex: '#38bdf8',
        personas: ['married-father', 'married-mother'],
      },
      [-4.72, 1.56, 3.48],
      famMonLeftWrap,
    );

    // Kids' School FERPA & Homework Stack atop south desk corner
    const ferpaStack = new THREE.Group();
    ferpaStack.position.set(-4.42, 0.935, 3.84);
    familyGroup.add(ferpaStack);

    const hwBook1 = new THREE.Mesh(
      boxGeo(0.24, 0.03, 0.3),
      makeStdMat({ color: '#0284c7', roughness: 0.72 }),
    );
    hwBook1.rotation.y = 0.08;
    const hwBook2 = new THREE.Mesh(
      boxGeo(0.23, 0.028, 0.29),
      makeStdMat({ color: '#10b981', roughness: 0.72 }),
    );
    hwBook2.position.y = 0.03;
    hwBook2.rotation.y = -0.1;

    const ferpaTex = makeCanvasTexture(reg, 256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(0, 0, w, 58);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('ED FERPA / HW', 26, 38);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('DIRECTORY OPT-OUT', 20, 102);
      ctx.fillText('2 KIDS HOMEWORK', 20, 138);
      ctx.fillStyle = '#059669';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('34 CFR 99 SIGNED', 20, 186);
      ctx.fillStyle = '#475569';
      ctx.font = '16px monospace';
      ctx.fillText('REC-169 / REC-171', 26, 266);
    });
    const ferpaTopSheet = new THREE.Mesh(
      boxGeo(0.22, 0.012, 0.28),
      makeStdMat({ map: ferpaTex, roughness: 0.7 }),
    );
    ferpaTopSheet.position.y = 0.052;
    ferpaTopSheet.rotation.y = 0.04;
    const pencilCup = new THREE.Mesh(
      cylGeo(0.038, 0.032, 0.1, 12),
      makeStdMat({ color: '#f59e0b', roughness: 0.5 }),
    );
    pencilCup.position.set(0.16, 0.04, -0.14);
    ferpaStack.add(hwBook1, hwBook2, ferpaTopSheet, pencilCup);

    registerHotspot(
      {
        id: 'hs-ferpa-homework',
        recId: 'REC-169',
        shortTag: 'FERPA / HOMEWORK · REC-169',
        subtitle: 'ED student record opt-out & daily homework coaching',
        room: 'Home Office',
        accentHex: '#38bdf8',
        personas: ['married-father', 'married-mother'],
      },
      [-4.36, 1.18, 3.88],
      ferpaStack,
    );

    // COPPA Parental-Control Tablet on desktop stand (REC-151)
    const coppaTablet = new THREE.Group();
    coppaTablet.position.set(-4.36, 0.91, 2.74);
    coppaTablet.rotation.y = Math.PI / 2 - 0.25;
    coppaTablet.rotation.x = -0.35;
    familyGroup.add(coppaTablet);

    const coppaTex = makeCanvasTexture(reg, 256, 180, (ctx, w, h) => {
      ctx.fillStyle = '#071324';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('COPPA <13 LOCK', 28, 42);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('PARENTAL PIN', 28, 92);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('CURFEW 20:30 · ON', 26, 130);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText('REC-151 · FTC PRIVACY', 28, 160);
    });
    const tabBezel = new THREE.Mesh(boxGeo(0.28, 0.2, 0.018), matDarkMetal);
    const tabScreen = new THREE.Mesh(
      planeGeo(0.25, 0.17),
      makeStdMat({ map: coppaTex, emissiveMap: coppaTex, emissive: '#ffffff', emissiveIntensity: 0.95 }),
    );
    tabScreen.position.z = 0.011;
    coppaTablet.add(tabBezel, tabScreen);

    registerHotspot(
      {
        id: 'hs-coppa-tablet',
        recId: 'REC-151',
        shortTag: 'COPPA TABLET · REC-151',
        subtitle: 'FTC <13 verifiable parental consent & screen controls',
        room: 'Home Office',
        accentHex: '#38bdf8',
        personas: ['married-father', 'married-mother'],
      },
      [-4.28, 1.15, 2.74],
      coppaTablet,
    );

    // Term Life / 529 Estate Binder upright on office credenza (REC-182)
    const termLifeTex = makeCanvasTexture(reg, 256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('TERM LIFE 10x', 30, 88);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('+ UMBRELLA', 52, 128);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('529 PLANS ×2', 42, 186);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '16px monospace';
      ctx.fillText('SPOUSAL + MINOR', 46, 238);
      ctx.fillText('REC-182 / REC-180', 36, 272);
    });
    const termLifeBinder = new THREE.Mesh(
      boxGeo(0.26, 0.34, 0.08),
      makeStdMat({ map: termLifeTex, roughness: 0.52 }),
    );
    termLifeBinder.position.set(-2.12, 0.95, 0.96);
    termLifeBinder.rotation.y = 0.25;
    familyGroup.add(termLifeBinder);

    registerHotspot(
      {
        id: 'hs-term-life-529',
        recId: 'REC-182',
        shortTag: 'TERM LIFE / 529 · REC-182',
        subtitle: 'Breadwinner + homemaker term life, umbrella & 529s',
        room: 'Home Office',
        accentHex: '#a78bfa',
        personas: ['married-father', 'married-mother'],
      },
      [-2.12, 1.24, 1.02],
      termLifeBinder,
    );
  }

  registerHotspot(
    {
      id: 'hs-credit-freeze',
      recId: 'REC-094',
      shortTag: 'CREDIT FREEZE · REC-094',
      subtitle: 'Equifax / Experian / TransUnion lock (FTC/CFPB)',
      room: 'Home Office',
      accentHex: '#38bdf8',
    },
    [-4.72, 1.56, 2.56],
    monRight,
  );

  // Desktop stacks of Pub 523 receipts, keyboard, YubiKey FIDO2 fob
  addWall(-4.42, 0.8, 3.0, 0.16, 0.025, 0.44, matDarkMetal); // Keyboard
  // Manila receipt stacks
  const matManila = makeStdMat({ color: '#e6c78c', roughness: 0.84 });
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(boxGeo(0.24, 0.028, 0.31), matManila);
    f.position.set(-4.44, 0.814 + i * 0.03, 3.85);
    f.rotation.y = (i - 1.5) * 0.12;
    root.add(f);
  }
  // Metallic YubiKey FIDO2 fob on desk with glowing green LED
  const yubiBody = new THREE.Mesh(boxGeo(0.09, 0.015, 0.036), matDarkMetal);
  yubiBody.position.set(-4.36, 0.81, 2.48);
  yubiBody.rotation.y = 0.4;
  root.add(yubiBody);
  const yubiLedMat = makeStdMat({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 2.0 });
  const yubiRing = new THREE.Mesh(cylGeo(0.014, 0.014, 0.018, 12), yubiLedMat);
  yubiRing.position.set(-4.36, 0.816, 2.48);
  root.add(yubiRing);
  pulsingLeds.push({ mat: yubiLedMat, speed: 2.4, phase: 1.2, min: 0.6, max: 2.4 });

  // Office Chair tucked angled beside desk
  const chairSeat = new THREE.Mesh(boxGeo(0.52, 0.08, 0.52), matDarkMetal);
  chairSeat.position.set(-3.7, 0.48, 3.22);
  chairSeat.rotation.y = 0.55;
  root.add(chairSeat);
  const chairBack = new THREE.Mesh(boxGeo(0.08, 0.62, 0.48), matDarkMetal);
  chairBack.position.set(-3.48, 0.82, 3.35);
  chairBack.rotation.y = 0.55;
  root.add(chairBack);
  const chairPost = new THREE.Mesh(cylGeo(0.035, 0.035, 0.46, 10), matSteel);
  chairPost.position.set(-3.7, 0.23, 3.22);
  root.add(chairPost);

  // Fireproof EFFAK Steel Safe against North Office Wall (REC-075)
  addContactShadow(-3.55, 0, 1.05, 0.78, 0.72);
  const safeBox = new THREE.Mesh(
    boxGeo(0.58, 0.64, 0.54),
    makeStdMat({ color: '#3b4c63', roughness: 0.42, metalness: 0.62 }),
  );
  safeBox.position.set(-3.55, 0.32, 1.05);
  root.add(safeBox);
  const safeKeypad = new THREE.Mesh(
    boxGeo(0.14, 0.16, 0.02),
    makeStdMat({ color: '#0f172a', emissive: '#10b981', emissiveIntensity: 0.6 }),
  );
  safeKeypad.position.set(-3.55, 0.42, 1.33);
  root.add(safeKeypad);
  const effakBinder = new THREE.Mesh(
    boxGeo(0.32, 0.07, 0.26),
    makeStdMat({ color: '#d97706', roughness: 0.6 }),
  );
  effakBinder.position.set(-3.55, 0.675, 1.05);
  effakBinder.rotation.y = 0.14;
  root.add(effakBinder);

  registerHotspot(
    {
      id: 'hs-effak-safe',
      recId: 'REC-075',
      shortTag: 'EFFAK SAFE · REC-075',
      subtitle: 'Emergency Financial Kit & cash vault (FEMA)',
      room: 'Home Office',
      accentHex: '#a78bfa',
    },
    [-3.55, 0.96, 1.08],
    safeBox,
  );

  // Credenza + Blinking Wi-Fi Router & IoT Hub (REC-082)
  addContactShadow(-1.65, 0, 0.95, 1.45, 0.62);
  addWall(-1.65, 0, 0.95, 1.3, 0.78, 0.48, matDarkWood);
  const routerBox = new THREE.Mesh(boxGeo(0.36, 0.06, 0.22), matDarkMetal);
  routerBox.position.set(-1.65, 0.81, 0.95);
  root.add(routerBox);
  for (const ax of [-0.14, 0, 0.14]) {
    const ant = new THREE.Mesh(cylGeo(0.008, 0.01, 0.24, 8), matDarkMetal);
    ant.position.set(-1.65 + ax, 0.94, 0.86);
    ant.rotation.x = -0.18;
    root.add(ant);
  }
  const routerColors = ['#38bdf8', '#10b981', '#38bdf8', '#f59e0b', '#10b981'];
  routerColors.forEach((col, i) => {
    const ledMat = makeStdMat({ color: col, emissive: col, emissiveIntensity: 1.8 });
    const led = new THREE.Mesh(boxGeo(0.018, 0.014, 0.012), ledMat);
    led.position.set(-1.77 + i * 0.06, 0.81, 1.064);
    root.add(led);
    pulsingLeds.push({ mat: ledMat, speed: 3.5 + i * 1.4, phase: i * 1.3, min: 0.15, max: 2.5 });
  });

  registerHotspot(
    {
      id: 'hs-wifi-router',
      recId: 'REC-082',
      shortTag: 'WIFI ROUTER · REC-082',
      subtitle: 'Firmware patching & IoT VLAN segmentation (CISA/FBI)',
      room: 'Home Office',
      accentHex: '#38bdf8',
    },
    [-1.65, 1.15, 0.95],
    routerBox,
  );

  // Floating office bookshelf with under-shelf warm accent LED & colorful federal binder spines
  addWall(-3.0, 1.65, 0.68, 2.4, 0.05, 0.26, matWarmOak);
  const shelfLed = new THREE.Mesh(
    boxGeo(2.2, 0.025, 0.04),
    makeStdMat({ color: '#fffbeb', emissive: '#fbbf24', emissiveIntensity: 1.4 }),
  );
  shelfLed.position.set(-3.0, 1.635, 0.72);
  root.add(shelfLed);
  const binderColors = ['#2563eb', '#dc2626', '#059669', '#d97706', '#6366f1', '#64748b'];
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(
      boxGeo(0.07, 0.28 + (i % 3) * 0.03, 0.2),
      makeStdMat({ color: binderColors[i % binderColors.length], roughness: 0.72 }),
    );
    b.position.set(-4.02 + i * 0.17, 1.84, 0.7);
    root.add(b);
  }

  // =========================================================================
  // ZONE 5: FRONT ENTRY HALLWAY / DEPARTURE STATION (X: [-4.5, 2.2], Z: [7.2, 12.2])
  // =========================================================================

  const hallFloor = new THREE.Mesh(
    planeGeo(6.7, 5.0),
    makeStdMat({ map: hallWoodTex, roughness: 0.66, metalness: 0.04 }),
  );
  hallFloor.rotation.x = -Math.PI / 2;
  hallFloor.position.set(-1.15, 0, 9.7);
  root.add(hallFloor);

  // Woven runner rug
  const runnerRug = new THREE.Mesh(
    planeGeo(1.4, 3.6),
    makeStdMat({ color: '#3b2e3a', roughness: 0.95 }),
  );
  runnerRug.rotation.x = -Math.PI / 2;
  runnerRug.position.set(-1.1, 0.008, 9.7);
  root.add(runnerRug);

  const hallCeil = new THREE.Mesh(planeGeo(6.7, 5.0), matCeiling);
  hallCeil.rotation.x = Math.PI / 2;
  hallCeil.position.set(-1.15, WALL_H, 9.7);
  root.add(hallCeil);

  // Hallway West & East walls
  addWall(-4.5, 0, 9.7, WALL_T, WALL_H, 5.0, matWallHall);
  addWall(2.2, 0, 9.7, WALL_T, WALL_H, 5.0, matWallHall);

  // Entry Console Table along East Wall (X = 1.66, Z = 9.55)
  addContactShadow(1.66, 0, 9.55, 0.72, 2.15);
  addWall(1.66, 0.82, 9.55, 0.52, 0.05, 1.95, matDarkWood);
  addWall(1.66, 0, 8.68, 0.44, 0.82, 0.06, matDarkMetal);
  addWall(1.66, 0, 10.42, 0.44, 0.82, 0.06, matDarkMetal);

  // Key bowl & metallic car keys
  const bowl = new THREE.Mesh(cylGeo(0.11, 0.07, 0.055, 16), makeStdMat({ color: '#e2e8f0', roughness: 0.3 }));
  bowl.position.set(1.62, 0.895, 8.9);
  root.add(bowl);
  const keyFob = new THREE.Mesh(boxGeo(0.06, 0.02, 0.09), matDarkMetal);
  keyFob.position.set(1.62, 0.925, 8.9);
  keyFob.rotation.y = 0.4;
  root.add(keyFob);

  // Solo Medical Clipboard: COLONOSCOPY — ADULT DRIVER REQUIRED (REC-006, visible in soloGroup)
  const clipTex = makeCanvasTexture(reg, 256, 340, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(10, 14, w - 20, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('COLONOSCOPY', 42, 46);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('ADULT DRIVER', 36, 104);
    ctx.fillText('REQUIRED', 58, 134);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('NO UBER / LYFT', 40, 182);
    ctx.fillStyle = '#334155';
    ctx.font = '16px monospace';
    ctx.fillText('USPSTF GRADE A/B', 38, 232);
    ctx.fillText('12.0 HRS + ESCORT', 34, 260);
    ctx.fillText('REC-006 · AGE 45+', 34, 294);
  });
  const clipboardGroup = new THREE.Group();
  clipboardGroup.position.set(1.6, 1.05, 9.52);
  clipboardGroup.rotation.y = -Math.PI / 2;
  clipboardGroup.rotation.x = -0.38; // Tilted up toward camera for maximum legibility!
  soloGroup.add(clipboardGroup);
  const clipBack = new THREE.Mesh(boxGeo(0.32, 0.42, 0.02), matWarmOak);
  const clipPaper = new THREE.Mesh(
    planeGeo(0.28, 0.36),
    makeStdMat({ map: clipTex, emissiveMap: clipTex, emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.7 }),
  );
  clipPaper.position.z = 0.013;
  const clipMetal = new THREE.Mesh(boxGeo(0.11, 0.04, 0.03), matSteel);
  clipMetal.position.set(0, 0.19, 0.016);
  clipboardGroup.add(clipBack, clipPaper, clipMetal);

  registerHotspot(
    {
      id: 'hs-colonoscopy-slip',
      recId: 'REC-006',
      shortTag: 'COLONOSCOPY SLIP · REC-006',
      subtitle: 'Post-sedation adult escort required (USPSTF)',
      room: 'Entry Hallway',
      accentHex: '#ef4444',
      personas: ['single-male', 'single-female'],
    },
    [1.46, 1.32, 9.52],
    clipboardGroup,
  );

  // Solo Advance Directive & Financial POA Binder (REC-038, visible in soloGroup)
  const poaTex = makeCanvasTexture(reg, 256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4a146';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 26px serif';
    ctx.fillText('ADVANCE', 62, 108);
    ctx.fillText('DIRECTIVE', 48, 146);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('& FINANCIAL POA', 32, 198);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px monospace';
    ctx.fillText('SOLO INCAPACITY', 46, 250);
    ctx.fillText('REC-038 / REC-097', 38, 278);
  });
  const poaBinder = new THREE.Mesh(
    boxGeo(0.28, 0.07, 0.34),
    makeStdMat({ map: poaTex, roughness: 0.58 }),
  );
  poaBinder.position.set(1.62, 0.905, 10.16);
  poaBinder.rotation.y = -0.35;
  soloGroup.add(poaBinder);

  registerHotspot(
    {
      id: 'hs-advance-directive',
      recId: 'REC-038',
      shortTag: 'ADVANCE DIRECTIVE · REC-038',
      subtitle: 'No default spouse proxy — solo estate wall (NIA)',
      room: 'Entry Hallway',
      accentHex: '#a78bfa',
      personas: ['single-male', 'single-female'],
    },
    [1.5, 1.15, 10.16],
    poaBinder,
  );

  // Solo Large Compliance Wall Calendar Packed with Red PTO Deadlines (visible in soloGroup)
  const calendarTex = makeCanvasTexture(reg, 512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, w, 66);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('WEEKDAY PTO · 300.3 TRIGGERS/YR', 18, 42);
    const cols = 7;
    const rows = 5;
    const cw = (w - 28) / cols;
    const ch = (h - 90) / rows;
    const redDays = new Set([2, 4, 8, 10, 11, 15, 17, 19, 22, 24, 26, 29, 31]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c + 1;
        const x = 14 + c * cw;
        const y = 78 + r * ch;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cw, ch);
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(String(idx <= 31 ? idx : ''), x + 6, y + 18);
        if (redDays.has(idx)) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x + 5, y + 24, cw - 10, ch - 30);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(idx % 3 === 0 ? 'CLINIC' : idx % 2 === 0 ? 'PTO' : 'INSPECT', x + 8, y + 43);
        }
      }
    }
  });
  const wallCalendar = new THREE.Mesh(
    boxGeo(0.04, 0.88, 1.18),
    makeStdMat({ map: calendarTex, roughness: 0.72 }),
  );
  wallCalendar.position.set(2.08, 1.88, 9.55);
  soloGroup.add(wallCalendar);

  // Family Entry Hallway Props (visible in married-father / married-mother):
  // 1) Reciprocal Spousal Escort / School Pickup Roster Clipboard (REC-136)
  // 2) Family Reunification & Guardianship Binder (REC-163)
  // 3) Family Wall Calendar with Pediatric Vaccines / Mammogram / Soccer Markers (REC-138)
  // 4) Bright NHTSA High-Back Booster Seat (REC-157)
  // 5) Two Kids' Backpacks on Mudroom Hooks + Kids' Sneakers
  {
    // Reciprocal Spousal Escort / School Pickup Roster Clipboard (replaces solo clipboard)
    const famClipTex = makeCanvasTexture(reg, 256, 340, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(10, 14, w - 20, 48);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('SPOUSAL ESCORT', 34, 45);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('RECIPROCAL DRIVER', 26, 98);
      ctx.fillStyle = '#0284c7';
      ctx.font = 'bold 17px monospace';
      ctx.fillText('SCHOOL PICKUP LIST', 22, 138);
      ctx.fillStyle = '#334155';
      ctx.font = '15px monospace';
      ctx.fillText('[x] DAD  [x] MOM', 32, 182);
      ctx.fillText('[x] SEDATION COVER', 28, 214);
      ctx.fillText('[x] FMLA COORD', 28, 246);
      ctx.fillStyle = '#0f766e';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('REC-136 / REC-163', 32, 294);
    });
    const famClipboard = new THREE.Group();
    famClipboard.position.set(1.6, 1.05, 9.52);
    famClipboard.rotation.y = -Math.PI / 2;
    famClipboard.rotation.x = -0.38;
    const fClipBack = new THREE.Mesh(boxGeo(0.32, 0.42, 0.02), matWarmOak);
    const fClipPaper = new THREE.Mesh(
      planeGeo(0.28, 0.36),
      makeStdMat({ map: famClipTex, emissiveMap: famClipTex, emissive: '#ffffff', emissiveIntensity: 0.28, roughness: 0.7 }),
    );
    fClipPaper.position.z = 0.013;
    const fClipMetal = new THREE.Mesh(boxGeo(0.11, 0.04, 0.03), matSteel);
    fClipMetal.position.set(0, 0.19, 0.016);
    famClipboard.add(fClipBack, fClipPaper, fClipMetal);
    familyGroup.add(famClipboard);

    registerHotspot(
      {
        id: 'hs-spousal-escort',
        recId: 'REC-136',
        shortTag: 'SPOUSAL ESCORT · REC-136',
        subtitle: 'Reciprocal sedation driver & school pickup roster (WHD)',
        room: 'Entry Hallway',
        accentHex: '#10b981',
        personas: ['married-father', 'married-mother'],
      },
      [1.46, 1.32, 9.52],
      famClipboard,
    );

    // Family Ready Kids Reunification & Guardianship Binder (replaces solo POA binder)
    const reunifyTex = makeCanvasTexture(reg, 256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('READY KIDS', 52, 96);
      ctx.fillText('REUNIFICATION', 34, 132);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('& MINOR WILLS', 44, 184);
      ctx.fillStyle = '#bbf7d0';
      ctx.font = '16px monospace';
      ctx.fillText('SCHOOL GO-BAGS', 48, 236);
      ctx.fillText('REC-163 / REC-183', 36, 272);
    });
    const reunifyBinder = new THREE.Mesh(
      boxGeo(0.28, 0.07, 0.34),
      makeStdMat({ map: reunifyTex, roughness: 0.58 }),
    );
    reunifyBinder.position.set(1.62, 0.905, 10.16);
    reunifyBinder.rotation.y = -0.35;
    familyGroup.add(reunifyBinder);

    registerHotspot(
      {
        id: 'hs-school-reunification',
        recId: 'REC-163',
        shortTag: 'REUNIFICATION · REC-163',
        subtitle: 'FEMA Ready Kids school pickup registry & go-bags',
        room: 'Entry Hallway',
        accentHex: '#10b981',
        personas: ['married-father', 'married-mother'],
      },
      [1.5, 1.15, 10.16],
      reunifyBinder,
    );

    // Family Wall Calendar with Pediatric Vaccines / Mammogram / Soccer / PTA Markers (REC-138)
    const famCalTex = makeCanvasTexture(reg, 512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, w, 66);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('FAMILY OF 4 · VAX / MAMMO / SOCCER', 14, 42);
      const cols = 7;
      const rows = 5;
      const cw = (w - 28) / cols;
      const ch = (h - 90) / rows;
      const events: Record<number, [string, string]> = {
        2: ['VAX', '#0ea5e9'],
        4: ['SOCCER', '#10b981'],
        6: ['DENTAL', '#f59e0b'],
        8: ['MAMMO', '#ec4899'],
        11: ['SOCCER', '#10b981'],
        13: ['PTA', '#6366f1'],
        15: ['PEDIAT', '#0ea5e9'],
        18: ['SOCCER', '#10b981'],
        20: ['TDAP', '#ef4444'],
        22: ['DENTAL', '#f59e0b'],
        25: ['SOCCER', '#10b981'],
        27: ['SCHOOL', '#6366f1'],
        29: ['FLU', '#0ea5e9'],
      };
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c + 1;
          const x = 14 + c * cw;
          const y = 78 + r * ch;
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cw, ch);
          ctx.fillStyle = '#334155';
          ctx.font = 'bold 14px monospace';
          ctx.fillText(String(idx <= 31 ? idx : ''), x + 6, y + 18);
          const ev = events[idx];
          if (ev) {
            ctx.fillStyle = ev[1];
            ctx.fillRect(x + 4, y + 24, cw - 8, ch - 30);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(ev[0], x + 7, y + 43);
          }
        }
      }
    });
    const famCalendar = new THREE.Mesh(
      boxGeo(0.04, 0.88, 1.18),
      makeStdMat({ map: famCalTex, roughness: 0.72 }),
    );
    famCalendar.position.set(2.08, 1.88, 9.55);
    familyGroup.add(famCalendar);

    registerHotspot(
      {
        id: 'hs-well-child-vax',
        recId: 'REC-138',
        shortTag: 'WELL-CHILD VAX · REC-138',
        subtitle: 'CDC child/teen immunization schedule & school logs (ACIP)',
        room: 'Entry Hallway',
        accentHex: '#38bdf8',
        personas: ['married-father', 'married-mother'],
      },
      [1.92, 2.02, 9.55],
      famCalendar,
    );

    // Bright NHTSA High-Back Booster Seat along East Hallway (X=1.55, Z=8.02)
    const boosterGroup = new THREE.Group();
    boosterGroup.position.set(1.55, 0, 8.02);
    boosterGroup.rotation.y = -Math.PI / 2 - 0.18;
    familyGroup.add(boosterGroup);
    addContactShadow(1.55, 0, 8.02, 0.65, 0.65, familyGroup);

    const matBoosterShell = makeStdMat({ color: '#0284c7', roughness: 0.48, metalness: 0.08 });
    const matBoosterPad = makeStdMat({ color: '#f59e0b', roughness: 0.75 });
    const matBeltGuide = makeStdMat({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.25, roughness: 0.4 });
    const seatBase = new THREE.Mesh(boxGeo(0.46, 0.16, 0.44), matBoosterShell);
    seatBase.position.y = 0.08;
    const seatBack = new THREE.Mesh(boxGeo(0.42, 0.56, 0.12), matBoosterShell);
    seatBack.position.set(0, 0.42, -0.16);
    seatBack.rotation.x = -0.12;
    const headRest = new THREE.Mesh(boxGeo(0.38, 0.22, 0.14), matBoosterPad);
    headRest.position.set(0, 0.72, -0.19);
    // Side bolster wings & red belt-positioning shoulder clips
    for (const sx of [-0.21, 0.21]) {
      const wing = new THREE.Mesh(boxGeo(0.06, 0.34, 0.22), matBoosterPad);
      wing.position.set(sx, 0.34, -0.02);
      const arm = new THREE.Mesh(boxGeo(0.07, 0.08, 0.36), matBoosterShell);
      arm.position.set(sx, 0.2, 0.02);
      const redClip = new THREE.Mesh(boxGeo(0.08, 0.05, 0.08), matBeltGuide);
      redClip.position.set(sx * 0.88, 0.62, -0.11);
      boosterGroup.add(wing, arm, redClip);
    }
    const nhtsaTex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('NHTSA BOOSTER', 26, 48);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('TO 4\'9" · BACK <13', 18, 86);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('REC-157 · BELT FIT', 34, 114);
    });
    const nhtsaTag = new THREE.Mesh(
      planeGeo(0.34, 0.17),
      makeStdMat({ map: nhtsaTex, emissiveMap: nhtsaTex, emissive: '#ffffff', emissiveIntensity: 0.4 }),
    );
    nhtsaTag.position.set(0, 0.42, -0.092);
    boosterGroup.add(seatBase, seatBack, headRest, nhtsaTag);

    registerHotspot(
      {
        id: 'hs-booster-seat',
        recId: 'REC-157',
        shortTag: 'BOOSTER SEAT · REC-157',
        subtitle: "NHTSA belt-positioning booster to 4'9\" & backseat <13",
        room: 'Entry Hallway',
        accentHex: '#f59e0b',
        personas: ['married-father', 'married-mother'],
      },
      [1.42, 0.94, 8.02],
      boosterGroup,
    );

    // Two Kids' Backpacks on Wooden Mudroom Hooks (East Wall South of Console: Z=11.05 & 11.55)
    const hookRail = new THREE.Mesh(boxGeo(0.05, 0.14, 1.15), matWarmOak);
    hookRail.position.set(2.08, 1.44, 11.3);
    familyGroup.add(hookRail);

    const packs: Array<{ z: number; bodyHex: string; pocketHex: string; scale: number }> = [
      { z: 11.05, bodyHex: '#0ea5e9', pocketHex: '#facc15', scale: 0.88 }, // Elementary (~7)
      { z: 11.55, bodyHex: '#e11d48', pocketHex: '#334155', scale: 1.04 }, // Adolescent (~13)
    ];
    for (const pk of packs) {
      const hook = new THREE.Mesh(cylGeo(0.015, 0.015, 0.08, 8), matBrass);
      hook.rotation.z = Math.PI / 2;
      hook.position.set(2.04, 1.44, pk.z);
      familyGroup.add(hook);

      const bp = new THREE.Group();
      bp.position.set(1.96, 1.16, pk.z);
      bp.scale.setScalar(pk.scale);
      const mainBag = new THREE.Mesh(
        boxGeo(0.16, 0.42, 0.3),
        makeStdMat({ color: pk.bodyHex, roughness: 0.78 }),
      );
      const frontPocket = new THREE.Mesh(
        boxGeo(0.07, 0.2, 0.24),
        makeStdMat({ color: pk.pocketHex, roughness: 0.72 }),
      );
      frontPocket.position.set(-0.1, -0.08, 0);
      const refStrip = new THREE.Mesh(
        boxGeo(0.015, 0.035, 0.24),
        makeStdMat({ color: '#f8fafc', emissive: '#e2e8f0', emissiveIntensity: 0.4 }),
      );
      refStrip.position.set(-0.14, 0.04, 0);
      bp.add(mainBag, frontPocket, refStrip);
      familyGroup.add(bp);
    }

    // Two tiny pairs of kids' sneakers lined neatly under hooks
    const kidShoeCols = ['#38bdf8', '#f43f5e'];
    kidShoeCols.forEach((col, i) => {
      for (const dz of [-0.08, 0.08]) {
        const ks = new THREE.Mesh(boxGeo(0.2, 0.07, 0.09), makeStdMat({ color: col, roughness: 0.68 }));
        ks.position.set(1.88, 0.035, 11.05 + i * 0.5 + dz);
        familyGroup.add(ks);
      }
    });
  }

  // Coat Rack on West Hallway Side
  const coatPost = new THREE.Mesh(cylGeo(0.032, 0.04, 1.78, 12), matDarkWood);
  coatPost.position.set(-3.55, 0.89, 10.65);
  root.add(coatPost);
  const coatBase = new THREE.Mesh(cylGeo(0.24, 0.28, 0.05, 16), matDarkMetal);
  coatBase.position.set(-3.55, 0.025, 10.65);
  root.add(coatBase);
  const jacket = new THREE.Mesh(
    cylGeo(0.14, 0.2, 0.68, 12),
    makeStdMat({ color: '#1e293b', roughness: 0.9 }),
  );
  jacket.position.set(-3.45, 1.32, 10.65);
  root.add(jacket);

  // Front Entry Exterior Wall (Z = 12.2) with Open Front Door (X: [-2.0, -0.2]) & Dusk Sidelights
  addWall(-3.35, 0, 12.2, 2.7, WALL_H, WALL_T, matSiding);
  addWall(1.65, 0, 12.2, 3.7, WALL_H, WALL_T, matSiding);
  addWall(-1.1, 2.38, 12.2, 1.8, 0.62, WALL_T, matSiding);
  addDoorTrim(-1.1, 0, 12.2, 1.8, 2.38, true);

  // Open heavy front door swung inward with ANSI Grade-1 brass deadbolt (REC-119)
  const frontDoorGroup = new THREE.Group();
  frontDoorGroup.position.set(-1.95, 0, 12.14);
  frontDoorGroup.rotation.y = 1.25; // Open inward invitingly
  root.add(frontDoorGroup);
  const doorSlab = new THREE.Mesh(
    boxGeo(1.05, 2.32, 0.065),
    makeStdMat({ color: '#1e3a5f', roughness: 0.52, metalness: 0.1 }),
  );
  doorSlab.position.set(0.52, 1.16, 0);
  const deadbolt = new THREE.Mesh(cylGeo(0.036, 0.036, 0.09, 14), matBrass);
  deadbolt.rotation.x = Math.PI / 2;
  deadbolt.position.set(0.92, 1.12, 0);
  const handle = new THREE.Mesh(cylGeo(0.025, 0.025, 0.12, 12), matBrass);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0.92, 0.98, 0);
  frontDoorGroup.add(doorSlab, deadbolt, handle);

  // =========================================================================
  // ZONE 6: FRONT PORCH, DUSK YARD & STREETSCAPE (Z: [12.2, 26.0])
  // =========================================================================

  // Dusk Sky Dome
  const skyDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(68, 28, 20)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: createSkyDomeTexture(reg),
        side: THREE.BackSide,
        depthWrite: false,
      }),
    ),
  );
  skyDome.position.set(0, 6, 12);
  root.add(skyDome);

  // Exterior House Facade Upper Gable & Porch Overhang Roof
  addWall(-0.4, 3.0, 12.22, 8.6, 1.4, 0.25, matSiding);
  // Warm lit front window on facade (seen when turning back in Act VII!)
  const frontWinGlow = new THREE.Mesh(
    boxGeo(1.5, 1.25, 0.06),
    makeStdMat({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 0.85 }),
  );
  frontWinGlow.position.set(1.9, 1.65, 12.32);
  root.add(frontWinGlow);
  // Porch roof slab
  addWall(-0.25, 3.02, 13.75, 8.8, 0.18, 3.2, makeStdMat({ color: '#1e293b', roughness: 0.82 }));
  // Porch deck planks (Y = 0)
  const porchDeck = new THREE.Mesh(
    boxGeo(8.5, 0.18, 3.0),
    makeStdMat({ map: porchWoodTex, roughness: 0.8, metalness: 0.03 }),
  );
  porchDeck.position.set(-0.25, -0.09, 13.7);
  root.add(porchDeck);
  // Porch foundation skirting
  addWall(-0.25, -0.55, 13.7, 8.4, 0.46, 2.9, makeStdMat({ color: '#334155', roughness: 0.9 }));

  // White square porch columns
  for (const cx of [-4.2, -2.0, 0.8, 3.65]) {
    addWall(cx, 0, 15.05, 0.2, 3.02, 0.2, matTrim);
  }
  // Porch railings (leaving steps gap X: [-2.0, 0.8])
  addWall(-3.1, 0.82, 15.05, 2.1, 0.08, 0.1, matTrim);
  addWall(-3.1, 0.15, 15.05, 2.1, 0.06, 0.08, matTrim);
  addWall(2.22, 0.82, 15.05, 2.75, 0.08, 0.1, matTrim);
  addWall(2.22, 0.15, 15.05, 2.75, 0.06, 0.08, matTrim);
  // Balusters
  for (let x = -3.95; x <= -2.25; x += 0.34) {
    addWall(x, 0.18, 15.05, 0.04, 0.65, 0.04, matTrim);
  }
  for (let x = 1.05; x <= 3.45; x += 0.34) {
    addWall(x, 0.18, 15.05, 0.04, 0.65, 0.04, matTrim);
  }

  // Wooden porch steps down to yard (Y = 0 -> -0.52)
  addWall(-0.6, -0.18, 15.35, 2.7, 0.18, 0.36, makeStdMat({ map: porchWoodTex, roughness: 0.82 }));
  addWall(-0.6, -0.36, 15.72, 2.7, 0.18, 0.36, makeStdMat({ map: porchWoodTex, roughness: 0.82 }));

  // Porch Lantern & Motion Floodlight (REC-119) + Reflective E911 Number Plaque (REC-122)
  const floodHousing = new THREE.Mesh(boxGeo(0.28, 0.16, 0.16), matDarkMetal);
  floodHousing.position.set(-1.1, 2.72, 12.38);
  root.add(floodHousing);
  const floodLens = new THREE.Mesh(
    boxGeo(0.22, 0.1, 0.04),
    makeStdMat({ color: '#fffbeb', emissive: '#fbbf24', emissiveIntensity: 2.2 }),
  );
  floodLens.position.set(-1.1, 2.7, 12.46);
  root.add(floodLens);

  registerHotspot(
    {
      id: 'hs-porch-security',
      recId: 'REC-119',
      shortTag: 'DEADBOLT & FLOODLIGHT · REC-119',
      subtitle: 'ANSI Grade-1 lock & dusk motion deterrence (FBI)',
      room: 'Front Porch',
      accentHex: '#f59e0b',
    },
    [-1.1, 2.48, 12.55],
    floodHousing,
  );

  // Reflective E911 Address Plaque ("418") on Column
  const e911Tex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 68px monospace';
    ctx.fillText('418', 60, 88);
  });
  const e911Plaque = new THREE.Mesh(
    boxGeo(0.32, 0.18, 0.03),
    makeStdMat({ map: e911Tex, emissiveMap: e911Tex, emissive: '#ffffff', emissiveIntensity: 0.35 }),
  );
  e911Plaque.position.set(0.8, 1.72, 15.17);
  root.add(e911Plaque);

  registerHotspot(
    {
      id: 'hs-e911-numbers',
      recId: 'REC-122',
      shortTag: 'E911 ADDRESS · REC-122',
      subtitle: 'High-contrast street ID for solo EMS dispatch (FCC)',
      room: 'Front Porch',
      accentHex: '#38bdf8',
    },
    [0.8, 1.92, 15.22],
    e911Plaque,
  );

  // Front Yard Lawn, Flagstone Walkway & Dusk Street
  const YARD_Y = -0.52;
  const lawn = new THREE.Mesh(
    planeGeo(44, 24),
    makeStdMat({ color: '#1b3123', roughness: 0.96 }),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, YARD_Y, 21.0);
  root.add(lawn);

  // Flagstone garden walkway stones
  const matStone = makeStdMat({ color: '#64748b', roughness: 0.88 });
  for (let i = 0; i < 6; i++) {
    const stone = new THREE.Mesh(boxGeo(1.15, 0.05, 0.68), matStone);
    stone.position.set(-0.55 + i * 0.28, YARD_Y + 0.025, 16.45 + i * 0.85);
    stone.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.06;
    root.add(stone);
  }

  // Concrete Curb & Dusk Asphalt Street
  addWall(0, YARD_Y, 21.85, 44, 0.14, 0.35, makeStdMat({ color: '#94a3b8', roughness: 0.9 }));
  const road = new THREE.Mesh(
    planeGeo(44, 9),
    makeStdMat({ color: '#171c26', roughness: 0.92 }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, YARD_Y - 0.02, 26.5);
  root.add(road);

  // Curbside USPS Mailbox w/ Raised Red Flag (REC-123)
  const mailboxGroup = new THREE.Group();
  mailboxGroup.position.set(2.35, YARD_Y, 19.2);
  root.add(mailboxGroup);
  addContactShadow(2.35, YARD_Y, 19.2, 0.75, 0.75);
  const mbPost = new THREE.Mesh(boxGeo(0.11, 1.18, 0.11), matDarkWood);
  mbPost.position.y = 0.59;
  const mbTex = makeCanvasTexture(reg, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('U.S. MAIL', 34, 66);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('INFORMED DELIVERY', 34, 102);
  });
  const mbBox = new THREE.Mesh(
    boxGeo(0.28, 0.28, 0.54),
    makeStdMat({ map: mbTex, roughness: 0.45, metalness: 0.45 }),
  );
  mbBox.position.set(0, 1.28, 0);
  const mbTop = new THREE.Mesh(cylGeo(0.14, 0.14, 0.54, 16), matDarkMetal);
  mbTop.rotation.x = Math.PI / 2;
  mbTop.position.set(0, 1.4, 0);
  // Raised bright red USPS flag
  const mbFlagStem = new THREE.Mesh(
    boxGeo(0.02, 0.24, 0.03),
    makeStdMat({ color: '#ef4444', emissive: '#b91c1c', emissiveIntensity: 0.35 }),
  );
  mbFlagStem.position.set(-0.155, 1.45, 0.12);
  const mbFlagTip = new THREE.Mesh(
    boxGeo(0.025, 0.09, 0.11),
    makeStdMat({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.4 }),
  );
  mbFlagTip.position.set(-0.155, 1.54, 0.16);
  mailboxGroup.add(mbPost, mbBox, mbTop, mbFlagStem, mbFlagTip);

  registerHotspot(
    {
      id: 'hs-usps-mailbox',
      recId: 'REC-123',
      shortTag: 'MAILBOX · REC-123',
      subtitle: 'Informed Delivery & mail-theft defense (USPS)',
      room: 'Front Yard',
      accentHex: '#ef4444',
    },
    [2.35, YARD_Y + 1.82, 19.2],
    mailboxGroup,
  );

  // 811 Yellow/Red Utility Dig Flags Cluster (REC-111)
  const flagsGroup = new THREE.Group();
  flagsGroup.position.set(-0.35, YARD_Y, 17.85);
  root.add(flagsGroup);
  const flag811Tex = makeCanvasTexture(reg, 128, 96, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('811', 28, 46);
    ctx.font = 'bold 18px monospace';
    ctx.fillText('GAS LINE', 18, 76);
  });
  const flagElecTex = makeCanvasTexture(reg, 128, 96, (ctx, w, h) => {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('811', 28, 46);
    ctx.font = 'bold 18px monospace';
    ctx.fillText('ELECTRIC', 16, 76);
  });
  const flagPositions: Array<[number, number, boolean]> = [
    [-0.55, -0.1, true],
    [-0.08, 0.22, true],
    [0.42, 0.05, false],
    [0.85, 0.35, false],
  ];
  flagPositions.forEach(([fx, fz, isGas], idx) => {
    const holder = new THREE.Group();
    holder.position.set(fx, 0, fz);
    const wire = new THREE.Mesh(cylGeo(0.008, 0.008, 0.68, 6), matSteel);
    wire.position.y = 0.34;
    const banner = new THREE.Mesh(
      boxGeo(0.22, 0.15, 0.01),
      makeStdMat({
        map: isGas ? flag811Tex : flagElecTex,
        emissiveMap: isGas ? flag811Tex : flagElecTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.22,
      }),
    );
    banner.position.set(0.11, 0.62, 0);
    holder.add(wire, banner);
    flagsGroup.add(holder);
    swayingObjects.push({ obj: holder, baseRotZ: 0, amp: 0.055, speed: 1.9 + idx * 0.3, phase: idx * 1.1 });
  });

  registerHotspot(
    {
      id: 'hs-811-flags',
      recId: 'REC-111',
      shortTag: '811 FLAGS · REC-111',
      subtitle: 'Mandatory underground utility locate (PHMSA)',
      room: 'Front Yard',
      accentHex: '#facc15',
    },
    [-0.2, YARD_Y + 1.05, 17.95],
    flagsGroup,
  );

  // Native Pollinator Garden Bed & Ornamental Tree w/ Bird Nest (REC-116)
  const gardenBed = new THREE.Mesh(
    cylGeo(1.45, 1.55, 0.16, 18),
    makeStdMat({ color: '#3b2618', roughness: 0.96 }),
  );
  gardenBed.position.set(-3.3, YARD_Y + 0.08, 17.85);
  root.add(gardenBed);

  // Ornamental Tree + Nest
  const treeGroup = new THREE.Group();
  treeGroup.position.set(-3.45, YARD_Y + 0.15, 17.9);
  root.add(treeGroup);
  const trunk = new THREE.Mesh(cylGeo(0.1, 0.16, 1.95, 10), makeStdMat({ color: '#452c1e', roughness: 0.92 }));
  trunk.position.y = 0.95;
  const canopyMat = makeStdMat({ color: '#1e462f', roughness: 0.88 });
  const canopy1 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.95, 1)), canopyMat);
  canopy1.position.set(0, 2.25, 0);
  const canopy2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.68, 1)), canopyMat);
  canopy2.position.set(0.58, 1.92, 0.25);
  // Migratory bird nest on lower fork
  const nest = new THREE.Mesh(
    cylGeo(0.14, 0.1, 0.09, 12),
    makeStdMat({ color: '#78502c', roughness: 0.95 }),
  );
  nest.position.set(0.38, 1.58, 0.28);
  treeGroup.add(trunk, canopy1, canopy2, nest);
  swayingObjects.push({ obj: canopy1, baseRotZ: 0, amp: 0.025, speed: 1.1, phase: 0.4 });
  swayingObjects.push({ obj: canopy2, baseRotZ: 0, amp: 0.03, speed: 1.3, phase: 1.8 });

  // Native pollinator flower tufts
  const bloomColors = ['#f59e0b', '#a855f7', '#fb7185', '#facc15'];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const bloom = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.12, 8, 8)),
      makeStdMat({ color: bloomColors[i % bloomColors.length], roughness: 0.8 }),
    );
    bloom.position.set(-3.3 + Math.cos(angle) * 0.95, YARD_Y + 0.28, 17.85 + Math.sin(angle) * 0.95);
    root.add(bloom);
  }

  registerHotspot(
    {
      id: 'hs-native-bird-nest',
      recId: 'REC-116',
      shortTag: 'MBTA NEST · REC-116',
      subtitle: 'Migratory Bird Treaty Act pruning trap (USFWS)',
      room: 'Front Yard',
      accentHex: '#10b981',
    },
    [-3.05, YARD_Y + 1.95, 18.18],
    treeGroup,
  );

  // Aluminum Extension Ladder pitched at 75° against Porch Eave (REC-070)
  const ladderGroup = new THREE.Group();
  ladderGroup.position.set(4.35, YARD_Y, 15.1);
  ladderGroup.rotation.x = -0.26; // ~75 degrees safe NIOSH 4:1 pitch
  root.add(ladderGroup);
  const railL = new THREE.Mesh(boxGeo(0.045, 3.85, 0.06), matSteel);
  railL.position.set(-0.22, 1.92, 0);
  const railR = railL.clone();
  railR.position.x = 0.22;
  ladderGroup.add(railL, railR);
  for (let r = 0; r < 10; r++) {
    const rung = new THREE.Mesh(cylGeo(0.015, 0.015, 0.44, 8), matSteel);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.32 + r * 0.34, 0);
    ladderGroup.add(rung);
  }

  registerHotspot(
    {
      id: 'hs-ladder-75',
      recId: 'REC-070',
      shortTag: 'LADDER 75° · REC-070',
      subtitle: 'Solo fall lethality & NIOSH 4:1 ratio (CPSC/NIOSH)',
      room: 'Front Yard',
      accentHex: '#fb923c',
    },
    [4.35, YARD_Y + 2.05, 14.85],
    ladderGroup,
  );

  // Family Front Porch & Yard Props (visible in married-father / married-mother):
  // Two Kids' Bicycles (20" & 24") + Bright CPSC Youth Helmets + Soccer Ball & Play Cones (REC-161)
  {
    const yardKidsGroup = new THREE.Group();
    yardKidsGroup.position.set(2.65, YARD_Y, 17.05);
    familyGroup.add(yardKidsGroup);

    const tireMat = makeStdMat({ color: '#111827', roughness: 0.88 });
    const buildKidsBike = (
      x: number,
      z: number,
      rotY: number,
      scale: number,
      frameHex: string,
      helmetHex: string,
    ): THREE.Group => {
      const bike = new THREE.Group();
      bike.position.set(x, 0, z);
      bike.rotation.y = rotY;
      bike.rotation.z = 0.08; // Slight kickstand lean
      bike.scale.setScalar(scale);

      const frameMat = makeStdMat({ color: frameHex, roughness: 0.35, metalness: 0.45 });
      const wheelGeo = trackGeo(new THREE.TorusGeometry(0.26, 0.036, 10, 22));
      const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
      rearWheel.position.set(-0.42, 0.28, 0);
      const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
      frontWheel.position.set(0.42, 0.28, 0);

      // Frame triangle + fork + seat post + handlebars
      const downTube = new THREE.Mesh(cylGeo(0.02, 0.02, 0.62, 8), frameMat);
      downTube.position.set(0.04, 0.48, 0);
      downTube.rotation.z = -0.95;
      const topTube = new THREE.Mesh(cylGeo(0.018, 0.018, 0.52, 8), frameMat);
      topTube.position.set(-0.04, 0.64, 0);
      topTube.rotation.z = Math.PI / 2 - 0.14;
      const seatTube = new THREE.Mesh(cylGeo(0.018, 0.018, 0.56, 8), frameMat);
      seatTube.position.set(-0.22, 0.54, 0);
      seatTube.rotation.z = 0.24;
      const fork = new THREE.Mesh(cylGeo(0.018, 0.018, 0.64, 8), frameMat);
      fork.position.set(0.32, 0.56, 0);
      fork.rotation.z = 0.3;
      const seat = new THREE.Mesh(boxGeo(0.18, 0.05, 0.11), matDarkMetal);
      seat.position.set(-0.28, 0.84, 0);
      const handleBar = new THREE.Mesh(cylGeo(0.015, 0.015, 0.44, 8), matSteel);
      handleBar.rotation.x = Math.PI / 2;
      handleBar.position.set(0.24, 0.88, 0);

      // Bright CPSC Youth Bike Helmet resting on handlebars!
      const helmetShell = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)),
        makeStdMat({ color: helmetHex, emissive: helmetHex, emissiveIntensity: 0.18, roughness: 0.35 }),
      );
      helmetShell.position.set(0.22, 0.94, 0.1);
      helmetShell.rotation.z = -0.25;
      const helmetVisor = new THREE.Mesh(boxGeo(0.14, 0.025, 0.18), matDarkMetal);
      helmetVisor.position.set(0.32, 0.93, 0.1);

      bike.add(rearWheel, frontWheel, downTube, topTube, seatTube, fork, seat, handleBar, helmetShell, helmetVisor);
      return bike;
    };

    const bikeKid1 = buildKidsBike(-0.35, -0.18, 0.65, 0.86, '#06b6d4', '#84cc16'); // 20" elementary
    const bikeKid2 = buildKidsBike(0.42, 0.26, 0.42, 1.05, '#f97316', '#38bdf8'); // 24" adolescent
    yardKidsGroup.add(bikeKid1, bikeKid2);
    addContactShadow(2.3, YARD_Y, 16.87, 1.2, 0.75, familyGroup);
    addContactShadow(3.07, YARD_Y, 17.31, 1.4, 0.85, familyGroup);

    // Soccer ball & 2 orange youth agility cones on lawn
    const soccerTex = makeCanvasTexture(reg, 128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f172a';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if ((r + c) % 2 === 0) {
            ctx.beginPath();
            ctx.arc(c * 32 + 16, r * 32 + 16, 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    });
    const soccerBall = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.13, 14, 12)),
      makeStdMat({ map: soccerTex, roughness: 0.65 }),
    );
    soccerBall.position.set(-0.98, 0.13, 0.35);
    yardKidsGroup.add(soccerBall);

    const coneMat = makeStdMat({ color: '#fb923c', emissive: '#c2410c', emissiveIntensity: 0.22, roughness: 0.5 });
    for (const [cx, cz] of [
      [-1.32, 0.58],
      [-0.62, 0.78],
    ]) {
      const cone = new THREE.Mesh(cylGeo(0.02, 0.095, 0.2, 12), coneMat);
      cone.position.set(cx, 0.1, cz);
      yardKidsGroup.add(cone);
    }

    registerHotspot(
      {
        id: 'hs-youth-helmets',
        recId: 'REC-161',
        shortTag: 'YOUTH HELMETS · REC-161',
        subtitle: 'CPSC 16 CFR 1203 bike helmets & youth play safety',
        room: 'Front Yard',
        accentHex: '#84cc16',
        personas: ['married-father', 'married-mother'],
      },
      [2.65, YARD_Y + 1.24, 17.05],
      yardKidsGroup,
    );
  }

  // Distant Dusk Streetlamp & Neighborhood Silhouettes
  const pole = new THREE.Mesh(cylGeo(0.06, 0.09, 4.8, 10), matDarkMetal);
  pole.position.set(6.4, YARD_Y + 2.4, 21.4);
  root.add(pole);
  const streetGlobe = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 14, 12)),
    makeStdMat({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 2.2 }),
  );
  streetGlobe.position.set(6.4, YARD_Y + 4.9, 21.4);
  root.add(streetGlobe);

  const neighborMat = makeStdMat({ color: '#0f1624', roughness: 0.92 });
  const warmWinMat = makeStdMat({ color: '#fde68a', emissive: '#d97706', emissiveIntensity: 0.75 });
  for (const nx of [-12, -2, 9]) {
    addWall(nx, YARD_Y, 33.5, 6.2, 4.4, 4.2, neighborMat);
    const wGlow = new THREE.Mesh(boxGeo(1.1, 1.0, 0.08), warmWinMat);
    wGlow.position.set(nx - 1.1, YARD_Y + 2.1, 31.36);
    root.add(wGlow);
  }

  // =========================================================================
  // LIVE ANIMATION UPDATE & CLEAN DISPOSAL
  // =========================================================================

  const dawnColor = new THREE.Color('#ffd49e');
  const noonColor = new THREE.Color('#e2f0ff');
  const duskColor = new THREE.Color('#f97316');
  const sunScratch = new THREE.Color();

  function update(elapsed: number, _dt: number, scrollProgress: number, reducedMotion: boolean): void {
    // Shift outdoor sunlight color smoothly across story timeline (06:00 Dawn -> Midday -> Dusk)
    if (scrollProgress < 0.45) {
      sunScratch.lerpColors(dawnColor, noonColor, THREE.MathUtils.clamp(scrollProgress / 0.45, 0, 1));
      sunLight.intensity = 0.85 + 0.15 * (scrollProgress / 0.45);
    } else {
      sunScratch.lerpColors(noonColor, duskColor, THREE.MathUtils.clamp((scrollProgress - 0.45) / 0.55, 0, 1));
      sunLight.intensity = 1.0 - 0.35 * ((scrollProgress - 0.45) / 0.55);
    }
    sunLight.color.copy(sunScratch);

    if (reducedMotion) return;

    // Blinking alarm & router LEDs
    for (let i = 0; i < pulsingLeds.length; i++) {
      const led = pulsingLeds[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsed * led.speed + led.phase);
      led.mat.emissiveIntensity = led.min + (led.max - led.min) * (wave > 0.65 ? wave : wave * 0.35);
    }

    // Gentle outdoor flag & tree sway
    for (let i = 0; i < swayingObjects.length; i++) {
      const s = swayingObjects[i];
      s.obj.rotation.z = s.baseRotZ + Math.sin(elapsed * s.speed + s.phase) * s.amp;
    }

    // Gentle stove pot steam rise
    for (let i = 0; i < steamWisps.length; i++) {
      const w = steamWisps[i];
      const cycle = (elapsed * 0.45 + w.phase) % 1;
      w.mesh.position.y = w.baseY + cycle * 0.52;
      w.mesh.scale.setScalar(0.8 + cycle * 0.65);
    }

    // Subtle porch floodlight warm breath
    porchLight.intensity = 6.2 + Math.sin(elapsed * 1.8) * 0.35;
  }

  function dispose(): void {
    for (const tex of reg.textures) tex.dispose();
    for (const geo of reg.geometries) geo.dispose();
    for (const mat of reg.materials) mat.dispose();
  }

  return {
    root,
    familyGroup,
    soloGroup,
    femaleGroup,
    hotspots,
    raycastTargets,
    occluders,
    setPersona,
    update,
    dispose,
  };
}

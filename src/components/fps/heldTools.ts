import * as THREE from 'three';
import { getToolSlotsForPersona, PERSONA_META_MAP, TOOL_SLOT_MAP } from '@/data/database';
import type { PersonaId, ToolSlotId } from '@/types';

/**
 * Counter-Strike-inspired First-Person Viewmodel System (ZERO weapons!).
 * Renders the active domestic federal compliance tool (Slots 1–6) in a dedicated
 * cleared-depth foreground pass so held instruments never clip into walls or desks.
 * Dynamically adapts screen readouts, stamps, and rim-light tint to the active persona.
 */

export interface ViewmodelInput {
  elapsed: number;
  dt: number;
  activeTool: ToolSlotId;
  persona: PersonaId;
  /** Normalized mouse parallax target [-1, 1] */
  lookOffsetX: number;
  lookOffsetY: number;
  /** Movement intensity [0, 1+] from scroll velocity or WASD walking */
  moveIntensity: number;
  reducedMotion: boolean;
  /** Optional subtle shift left when right-docked Citation Drawer is open */
  shiftLeftForDrawer: boolean;
}

export interface HeldToolsHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  resize: (aspect: number) => void;
  update: (input: ViewmodelInput) => void;
  dispose: () => void;
}

interface ResourceBag {
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}

interface DynamicCanvasTex {
  tex: THREE.CanvasTexture;
  redraw: (draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => void;
}

function makeDynamicCanvasTex(
  bag: ResourceBag,
  w: number,
  h: number,
): DynamicCanvasTex {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  bag.textures.push(tex);
  return {
    tex,
    redraw(draw) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h);
      tex.needsUpdate = true;
    },
  };
}

export function createHeldToolsRig(
  initialTool: ToolSlotId = 3,
  initialPersona: PersonaId = 'married-father',
): HeldToolsHandle {
  const bag: ResourceBag = { textures: [], geometries: [], materials: [] };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    bag.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    bag.materials.push(m);
    return m;
  };
  const stdMat = (p: THREE.MeshStandardMaterialParameters) => trackMat(new THREE.MeshStandardMaterial(p));
  const box = (w: number, h: number, d: number) => trackGeo(new THREE.BoxGeometry(w, h, d));
  const cyl = (rt: number, rb: number, h: number, s = 18) => trackGeo(new THREE.CylinderGeometry(rt, rb, h, s));
  const plane = (w: number, h: number) => trackGeo(new THREE.PlaneGeometry(w, h));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.05, 10);
  camera.position.set(0, 0, 0);

  // Studio 3-point viewmodel lighting so instruments always read crisply in dark or bright rooms
  const vmHemi = new THREE.HemisphereLight('#dceeff', '#262b38', 1.15);
  scene.add(vmHemi);

  const vmKey = new THREE.DirectionalLight('#fff5e4', 1.45);
  vmKey.position.set(-1.5, 2.2, 2.0);
  scene.add(vmKey);

  const vmRim = new THREE.PointLight('#f59e0b', 1.85, 4.5, 1.5);
  vmRim.position.set(1.1, 0.65, -0.35);
  scene.add(vmRim);

  // Root anchor positioned in classic CS bottom-right foreground
  const handRig = new THREE.Group();
  handRig.position.set(0.32, -0.27, -0.68);
  scene.add(handRig);

  // Subtle dark slate cuff / wrist ergonomic anchor
  const matSleeve = stdMat({ color: '#1b2434', roughness: 0.88, metalness: 0.05 });
  const matGlove = stdMat({ color: '#273142', roughness: 0.78, metalness: 0.08 });
  const matSteel = stdMat({ color: '#cbd5e1', roughness: 0.24, metalness: 0.86 });
  const matDarkMetal = stdMat({ color: '#1e293b', roughness: 0.36, metalness: 0.72 });
  const matBrass = stdMat({ color: '#d4a146', roughness: 0.28, metalness: 0.84 });

  const wristGroup = new THREE.Group();
  wristGroup.position.set(0.11, -0.18, 0.14);
  wristGroup.rotation.set(0.42, -0.35, 0.2);
  const sleeve = new THREE.Mesh(cyl(0.055, 0.068, 0.28, 14), matSleeve);
  sleeve.position.y = -0.12;
  const palm = new THREE.Mesh(box(0.09, 0.075, 0.09), matGlove);
  palm.position.set(-0.01, 0.04, -0.02);
  wristGroup.add(sleeve, palm);
  handRig.add(wristGroup);

  const toolHolder = new THREE.Group();
  handRig.add(toolHolder);

  // Animated indicator references inside tools
  const animatedRings: THREE.MeshStandardMaterial[] = [];
  let flagClothMesh: THREE.Mesh | null = null;

  // Dynamic persona-reactive materials & canvas textures
  const slot1GripMat = stdMat({ color: '#f59e0b', roughness: 0.55 });
  const slot1Lcd = makeDynamicCanvasTex(bag, 256, 128);
  const slot1Card = makeDynamicCanvasTex(bag, 256, 320);

  const slot2ChassisMat = stdMat({ color: '#eab308', roughness: 0.45, metalness: 0.15 });
  const slot2Screen = makeDynamicCanvasTex(bag, 256, 256);
  const slot2Card = makeDynamicCanvasTex(bag, 256, 256);

  const slot3TankMat = stdMat({ color: '#dc2626', roughness: 0.3, metalness: 0.35 });
  const slot3Badge = makeDynamicCanvasTex(bag, 256, 128);
  const slot3Gauge = makeDynamicCanvasTex(bag, 128, 128);

  const slot4TouchRingMat = stdMat({
    color: '#38bdf8',
    emissive: '#38bdf8',
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.6,
  });
  const slot4Fob = makeDynamicCanvasTex(bag, 256, 160);

  const slot5Folder = makeDynamicCanvasTex(bag, 320, 384);

  const slot6Flag = makeDynamicCanvasTex(bag, 256, 160);
  const slot6Gauge = makeDynamicCanvasTex(bag, 256, 256);
  const slot6GaugeBodyMat = stdMat({ color: '#ea580c', roughness: 0.48 });

  // =========================================================================
  // SLOT 1: Digital Meat Thermometer + Nutrition / Family Lunch Card
  // =========================================================================
  const slot1 = new THREE.Group();
  {
    const thermBody = new THREE.Group();
    thermBody.position.set(-0.04, 0.03, -0.02);
    thermBody.rotation.set(0.18, -0.45, 0.22);

    const handle = new THREE.Mesh(box(0.052, 0.165, 0.028), matDarkMetal);
    const gripBand = new THREE.Mesh(box(0.055, 0.06, 0.031), slot1GripMat);
    gripBand.position.y = -0.04;

    const lcd = new THREE.Mesh(
      plane(0.042, 0.062),
      stdMat({ map: slot1Lcd.tex, emissiveMap: slot1Lcd.tex, emissive: '#ffffff', emissiveIntensity: 1.05 }),
    );
    lcd.position.set(0, 0.032, 0.0155);
    lcd.rotation.z = Math.PI / 2;

    const probe = new THREE.Mesh(cyl(0.0025, 0.005, 0.24, 12), matSteel);
    probe.position.set(0, 0.19, 0);
    const collar = new THREE.Mesh(cyl(0.011, 0.013, 0.02, 12), matSteel);
    collar.position.set(0, 0.088, 0);

    thermBody.add(handle, gripBand, lcd, collar, probe);

    const card = new THREE.Mesh(
      box(0.115, 0.148, 0.006),
      stdMat({ map: slot1Card.tex, roughness: 0.6 }),
    );
    card.position.set(0.075, 0.01, 0.025);
    card.rotation.set(0.14, -0.58, -0.14);

    slot1.add(thermBody, card);
  }

  // =========================================================================
  // SLOT 2: Handheld Radon / Media Monitor + MERV-13 / Anchor / Study Card
  // =========================================================================
  const slot2 = new THREE.Group();
  {
    const radonDev = new THREE.Group();
    radonDev.position.set(-0.02, 0.04, -0.03);
    radonDev.rotation.set(0.18, -0.42, 0.08);

    const chassis = new THREE.Mesh(box(0.108, 0.162, 0.038), slot2ChassisMat);
    const bezel = new THREE.Mesh(box(0.092, 0.118, 0.041), matDarkMetal);
    bezel.position.y = 0.01;

    const screen = new THREE.Mesh(
      plane(0.082, 0.096),
      stdMat({ map: slot2Screen.tex, emissiveMap: slot2Screen.tex, emissive: '#ffffff', emissiveIntensity: 1.08 }),
    );
    screen.position.set(0, 0.015, 0.022);

    const ledMat = stdMat({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 2.0 });
    animatedRings.push(ledMat);
    const ledDot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.006, 10, 10)), ledMat);
    ledDot.position.set(0.032, -0.056, 0.022);

    radonDev.add(chassis, bezel, screen, ledDot);

    const mervCard = new THREE.Mesh(
      box(0.14, 0.16, 0.022),
      stdMat({ map: slot2Card.tex, roughness: 0.72 }),
    );
    mervCard.position.set(0.095, -0.005, 0.045);
    mervCard.rotation.set(0.1, -0.62, -0.18);

    slot2.add(radonDev, mervCard);
  }

  // =========================================================================
  // SLOT 3: Smoke/CO Test Wand + Extinguisher / Booster / Pediatric Gauge
  // =========================================================================
  const slot3 = new THREE.Group();
  {
    const wand = new THREE.Group();
    wand.position.set(-0.07, 0.03, -0.08);
    wand.rotation.set(-0.68, 0.25, 0.22);
    const pole1 = new THREE.Mesh(cyl(0.011, 0.013, 0.22, 12), matDarkMetal);
    const pole2 = new THREE.Mesh(cyl(0.007, 0.009, 0.2, 12), matSteel);
    pole2.position.y = 0.18;
    const tipCup = new THREE.Mesh(
      cyl(0.024, 0.012, 0.032, 14),
      stdMat({ color: '#ef4444', roughness: 0.4 }),
    );
    tipCup.position.y = 0.285;
    const tipRingMat = stdMat({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 1.8 });
    animatedRings.push(tipRingMat);
    const tipRing = new THREE.Mesh(cyl(0.016, 0.016, 0.008, 12), tipRingMat);
    tipRing.position.y = 0.265;
    wand.add(pole1, pole2, tipCup, tipRing);

    const ext = new THREE.Group();
    ext.position.set(0.065, -0.02, 0.02);
    ext.rotation.set(0.18, -0.45, -0.08);
    const tank = new THREE.Mesh(cyl(0.056, 0.058, 0.18, 20), slot3TankMat);
    const valve = new THREE.Mesh(cyl(0.02, 0.026, 0.048, 14), matBrass);
    valve.position.y = 0.11;
    const lever = new THREE.Mesh(box(0.075, 0.014, 0.016), matDarkMetal);
    lever.position.set(0.03, 0.132, 0);
    lever.rotation.z = 0.25;
    const pinRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.014, 0.003, 8, 16)), matSteel);
    pinRing.position.set(-0.028, 0.118, 0.015);

    const gauge = new THREE.Mesh(
      cyl(0.022, 0.022, 0.012, 16),
      stdMat({ map: slot3Gauge.tex, emissiveMap: slot3Gauge.tex, emissive: '#ffffff', emissiveIntensity: 0.45 }),
    );
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(-0.005, 0.108, 0.028);

    // Crisp role-aware collar plaque on canister front
    const tankBadge = new THREE.Mesh(
      plane(0.088, 0.044),
      stdMat({ map: slot3Badge.tex, emissiveMap: slot3Badge.tex, emissive: '#ffffff', emissiveIntensity: 0.55 }),
    );
    tankBadge.position.set(0, 0.015, 0.059);

    ext.add(tank, valve, lever, pinRing, gauge, tankBadge);
    slot3.add(wand, ext);
  }

  // =========================================================================
  // SLOT 4: Metallic FIDO2 USB Security Key + COPPA / EOB / Vault Tablet Fob
  // =========================================================================
  const slot4 = new THREE.Group();
  {
    const keyGroup = new THREE.Group();
    keyGroup.position.set(-0.025, 0.045, -0.04);
    keyGroup.rotation.set(0.28, -0.44, 0.16);

    const body = new THREE.Mesh(box(0.056, 0.125, 0.014), matDarkMetal);
    const usbTip = new THREE.Mesh(box(0.032, 0.036, 0.01), matSteel);
    usbTip.position.y = 0.078;

    animatedRings.push(slot4TouchRingMat);
    const touchRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.017, 0.0035, 10, 22)), slot4TouchRingMat);
    touchRing.position.set(0, 0.008, 0.0085);

    const keyRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.02, 0.003, 8, 18)), matSteel);
    keyRing.position.set(0, -0.078, 0);

    keyGroup.add(body, usbTip, touchRing, keyRing);

    const fob = new THREE.Mesh(box(0.098, 0.07, 0.02), matDarkMetal);
    fob.position.set(0.068, -0.005, 0.018);
    fob.rotation.set(0.22, -0.52, -0.15);
    const fobFace = new THREE.Mesh(
      plane(0.086, 0.058),
      stdMat({ map: slot4Fob.tex, emissiveMap: slot4Fob.tex, emissive: '#ffffff', emissiveIntensity: 1.05 }),
    );
    fobFace.position.z = 0.011;
    fob.add(fobFace);

    slot4.add(keyGroup, fob);
  }

  // =========================================================================
  // SLOT 5: IRS Form 1040 (MFJ vs Single) / Well-Woman / Continuity Folder
  // =========================================================================
  const slot5 = new THREE.Group();
  {
    const folderGroup = new THREE.Group();
    folderGroup.position.set(0.01, 0.03, -0.02);
    folderGroup.rotation.set(0.18, -0.44, 0.06);

    const folderBody = new THREE.Mesh(
      box(0.168, 0.21, 0.018),
      stdMat({ map: slot5Folder.tex, roughness: 0.78 }),
    );
    const folderTab = new THREE.Mesh(
      box(0.068, 0.024, 0.016),
      stdMat({ color: '#dcb879', roughness: 0.8 }),
    );
    folderTab.position.set(-0.044, 0.114, -0.002);
    const receiptSlip = new THREE.Mesh(
      box(0.145, 0.032, 0.008),
      stdMat({ color: '#f8fafc', roughness: 0.85 }),
    );
    receiptSlip.position.set(0.008, 0.104, 0);
    receiptSlip.rotation.z = -0.04;

    const pen = new THREE.Mesh(cyl(0.0055, 0.0045, 0.165, 10), matDarkMetal);
    pen.position.set(0.088, 0.035, 0.014);
    pen.rotation.z = -0.18;
    const penTip = new THREE.Mesh(cyl(0.001, 0.0045, 0.024, 10), matBrass);
    penTip.position.set(0.104, -0.056, 0.014);
    penTip.rotation.z = -0.18;

    folderGroup.add(folderBody, folderTab, receiptSlip, pen, penTip);
    slot5.add(folderGroup);
  }

  // =========================================================================
  // SLOT 6: 811 Utility Dig Flag / Reunification + Booster / Ladder Gauge
  // =========================================================================
  const slot6 = new THREE.Group();
  {
    const flagGroup = new THREE.Group();
    flagGroup.position.set(-0.06, 0.04, -0.06);
    flagGroup.rotation.set(0.12, -0.22, 0.16);

    const wire = new THREE.Mesh(cyl(0.003, 0.003, 0.34, 8), matSteel);
    wire.position.y = 0.08;
    flagClothMesh = new THREE.Mesh(
      box(0.125, 0.082, 0.005),
      stdMat({ map: slot6Flag.tex, emissiveMap: slot6Flag.tex, emissive: '#ffffff', emissiveIntensity: 0.28 }),
    );
    flagClothMesh.position.set(0.062, 0.205, 0);
    flagGroup.add(wire, flagClothMesh);

    const gaugeGroup = new THREE.Group();
    gaugeGroup.position.set(0.062, 0.015, 0.015);
    gaugeGroup.rotation.set(0.18, -0.5, -0.06);

    const body = new THREE.Mesh(box(0.105, 0.105, 0.032), slot6GaugeBodyMat);
    const angleFace = new THREE.Mesh(
      plane(0.084, 0.084),
      stdMat({ map: slot6Gauge.tex, emissiveMap: slot6Gauge.tex, emissive: '#ffffff', emissiveIntensity: 1.05 }),
    );
    angleFace.position.z = 0.017;
    gaugeGroup.add(body, angleFace);

    slot6.add(flagGroup, gaugeGroup);
  }

  // =========================================================================
  // PERSONA-REACTIVE GRAPHICS UPDATER (in-place canvas redraws, zero leaks)
  // =========================================================================
  function applyPersonaGraphics(persona: PersonaId): void {
    const isMarried = persona === 'married-father' || persona === 'married-mother';
    const isMother = persona === 'married-mother';
    const isSingleFemale = persona === 'single-female';

    // --- Slot 1: Thermometer + Card ---
    slot1GripMat.color.set(isMother ? '#10b981' : isMarried ? '#38bdf8' : isSingleFemale ? '#a78bfa' : '#f59e0b');
    slot1Lcd.redraw((ctx, w, h) => {
      ctx.fillStyle = '#0c121e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = isMother ? '#10b981' : isMarried ? '#38bdf8' : '#f59e0b';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 54px monospace';
      ctx.fillText('165°F', 18, 70);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(
        isMother
          ? '4P CHEF · REC-146'
          : isMarried
            ? '4P SAFE · REC-146'
            : isSingleFemale
              ? 'IRON/Ca · REC-135'
              : 'SAFE · REC-031',
        16,
        108,
      );
    });

    slot1Card.redraw((ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = isMother ? '#065f46' : isMarried ? '#0c4a6e' : isSingleFemale ? '#4c1d95' : '#0f172a';
      ctx.fillRect(10, 10, w - 20, 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(
        isMother ? '4P MEAL CMD' : isMarried ? '4P LUNCH KIT' : isSingleFemale ? 'NUTRIENT LOG' : 'USDA LEDGER',
        20,
        40,
      );
      ctx.fillStyle = isMother ? '#059669' : isMarried ? '#0284c7' : isSingleFemale ? '#7c3aed' : '#dc2626';
      ctx.font = 'bold 32px monospace';
      ctx.fillText(
        isMother ? '426h/YR' : isMarried ? '$13,200' : isSingleFemale ? '18mg Fe' : '<2300mg',
        20,
        108,
      );
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(
        isMother ? '85% KITCHEN LOAD' : isMarried ? '4P WHOLE FOODS' : isSingleFemale ? '1200mg Ca 50+' : 'SODIUM LIMIT',
        20,
        142,
      );
      ctx.fillStyle = isMarried ? '#38bdf8' : '#f59e0b';
      ctx.fillRect(16, 178, w - 32, 46);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(isMarried ? 'ICE PACK <40°F' : '4-DAY LEFTOVER', 24, 208);
      ctx.fillStyle = '#475569';
      ctx.font = '18px monospace';
      ctx.fillText(
        isMarried ? 'REC-004 / 146' : isSingleFemale ? 'REC-004 / 135' : 'REC-004 / 031',
        24,
        274,
      );
    });

    // --- Slot 2: Radon / Anchor / Study-Media Console ---
    slot2ChassisMat.color.set(isMother ? '#059669' : isMarried ? '#0284c7' : '#eab308');
    slot2Screen.redraw((ctx, w, h) => {
      ctx.fillStyle = '#061018';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = isMother ? '#34d399' : '#10b981';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      if (isMother) {
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 21px monospace';
        ctx.fillText('MEDIA & STUDY', 30, 42);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 54px monospace';
        ctx.fillText('<=3H', 48, 122);
        ctx.fillStyle = '#0f766e';
        ctx.fillRect(18, 158, w - 36, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 19px monospace';
        ctx.fillText('OSG CURFEW ON', 40, 185);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px monospace';
        ctx.fillText('REC-149 · REC-171', 34, 232);
      } else {
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 21px monospace';
        ctx.fillText(isMarried ? 'RADON + KIDS AQI' : 'RADON SENSOR', 22, 42);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 64px monospace';
        ctx.fillText('4.2', 24, 126);
        ctx.fillStyle = '#fca5a5';
        ctx.font = 'bold 28px monospace';
        ctx.fillText('pCi/L', 146, 126);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(18, 160, w - 36, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(isMarried ? 'ANCHOR + EPA' : 'EPA >= 4.0', 46, 187);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px monospace';
        ctx.fillText(isMarried ? 'REC-041 / 159' : 'REC-041 · RH 44%', 30, 232);
      }
    });

    slot2Card.redraw((ctx, w, h) => {
      ctx.fillStyle = isMother ? '#ecfdf5' : '#eff6ff';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = isMother ? '#6ee7b7' : '#93c5fd';
      ctx.lineWidth = 6;
      for (let x = 14; x < w; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 12);
        ctx.lineTo(x, h - 12);
        ctx.stroke();
      }
      ctx.strokeStyle = isMother ? '#047857' : isMarried ? '#0284c7' : '#1d4ed8';
      ctx.lineWidth = 16;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(22, 92, 212, 66);
      ctx.fillStyle = isMother ? '#34d399' : '#38bdf8';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(isMother ? 'COPPA / HW' : isMarried ? 'STURDY FIT' : 'MERV-13', 44, 134);
    });

    // --- Slot 3: Alarm Wand + Extinguisher / Booster / Pediatric Gauge ---
    slot3TankMat.color.set(isMother ? '#e11d48' : '#dc2626');
    slot3Gauge.redraw((ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46, Math.PI * 0.8, Math.PI * 1.35);
      ctx.stroke();
      ctx.strokeStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46, Math.PI * 1.35, Math.PI * 1.75);
      ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46, Math.PI * 1.75, Math.PI * 2.2);
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2 + 8, 22);
      ctx.stroke();
    });
    slot3Badge.redraw((ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = isMother ? '#fb7185' : isMarried ? '#f59e0b' : '#ef4444';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(isMother ? 'PED TRIAGE' : isMarried ? "BOOSTER 4'9\"" : 'CLASS ABC', 28, 56);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(isMother ? 'VAX · REC-148' : isMarried ? 'DRILL · REC-157' : 'OK · REC-067', 26, 98);
    });

    // --- Slot 4: FIDO2 / COPPA Tablet / Well-Woman EOB ---
    const slot4Accent = isMother ? '#ec4899' : isMarried ? '#38bdf8' : '#38bdf8';
    slot4TouchRingMat.color.set(slot4Accent);
    slot4TouchRingMat.emissive.set(slot4Accent);
    slot4Fob.redraw((ctx, w, h) => {
      ctx.fillStyle = isMother ? '#1a0a18' : '#071320';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = slot4Accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(
        isMother ? 'WELL-WOMAN · EOB' : isMarried ? 'COPPA · FIDO2' : 'FIDO2 · VAULT',
        20,
        36,
      );
      ctx.fillStyle = slot4Accent;
      ctx.font = 'bold 38px monospace';
      ctx.fillText(isMother ? '40+ MAMMO' : isMarried ? '<13 LOCK' : '482 917', 20, 96);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(
        isMother ? '4P EOB · REC-131' : isMarried ? '2 KIDS FROZEN' : '25+ PORTALS LOCKED',
        20,
        136,
      );
    });

    // --- Slot 5: IRS 1040 MFJ vs Single / Well-Woman / Continuity Vault Folder ---
    slot5Folder.redraw((ctx, w, h) => {
      ctx.fillStyle = isMother ? '#dcefe8' : isMarried ? '#dce9f7' : isSingleFemale ? '#ede9fe' : '#e7c990';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = isMother ? '#10b981' : isMarried ? '#0284c7' : isSingleFemale ? '#7c3aed' : '#d4b274';
      ctx.fillRect(0, 0, w, 38);
      ctx.fillStyle = isMarried || isSingleFemale ? '#ffffff' : '#0f172a';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(
        isMother
          ? 'FAMILY CONTINUITY'
          : isMarried
            ? 'MARRIED FILING JOINTLY'
            : isSingleFemale
              ? 'SOLO FEMALE DOSSIER'
              : 'SOLO TAX ARCHIVE',
        18,
        26,
      );
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(
        isMother
          ? 'SPOUSAL IRA & 529'
          : isMarried
            ? 'IRS FORM 1040 MFJ'
            : isSingleFemale
              ? 'BI-RADS 40+ & POA'
              : 'IRS FORM 1040',
        20,
        84,
      );
      ctx.font = 'bold 17px monospace';
      ctx.fillText(
        isMother
          ? 'SHARED VAULT · REC-190'
          : isMarried
            ? '$4,000 CTC · TERM LIFE'
            : isSingleFemale
              ? 'MAMMO + DXA · SOLO 1040'
              : 'PUB 523 BASIS LOG',
        20,
        116,
      );
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(22, 146 + i * 22);
        ctx.lineTo(w - 22, 146 + i * 22);
        ctx.stroke();
      }
      // Official corner stamp
      ctx.save();
      ctx.translate(160, 294);
      ctx.rotate(-0.14);
      const stampColor = isMother ? '#047857' : isMarried ? '#0369a1' : isSingleFemale ? '#6d28d9' : '#dc2626';
      ctx.strokeStyle = stampColor;
      ctx.lineWidth = 5;
      ctx.strokeRect(-124, -34, 248, 64);
      ctx.fillStyle = stampColor;
      ctx.font = 'bold 22px monospace';
      ctx.fillText(
        isMother
          ? 'ERISA + GUARDIAN'
          : isMarried
            ? '$500K MFJ + 529'
            : isSingleFemale
              ? 'SOLO PROXY + 40+'
              : '$250K SINGLE CAP',
        -112,
        8,
      );
      ctx.restore();
    });

    // --- Slot 6: 811 Flag + Booster / Ladder / Safe-Route Gauge ---
    slot6GaugeBodyMat.color.set(isMother ? '#059669' : isMarried ? '#0284c7' : '#ea580c');
    slot6Flag.redraw((ctx, w, h) => {
      ctx.fillStyle = isMother ? '#fde047' : '#facc15';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 54px monospace';
      ctx.fillText(isMother ? 'SAFE' : '811', isMother ? 48 : 66, 82);
      ctx.font = 'bold 24px monospace';
      ctx.fillText(
        isMother ? 'SCHOOL REUNIFY' : isMarried ? '811 + REUNIFY' : 'CALL BEFORE DIG',
        18,
        132,
      );
    });
    slot6Gauge.redraw((ctx, w, h) => {
      ctx.fillStyle = '#09111b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = isMother ? '#34d399' : isMarried ? '#38bdf8' : '#fb923c';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = isMother ? '#34d399' : isMarried ? '#38bdf8' : '#fb923c';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(
        isMother ? 'BUS & DRILL LOCK' : isMarried ? '811 + BOOSTER' : 'NIOSH 4:1 PITCH',
        26,
        44,
      );
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 64px monospace';
      ctx.fillText(isMother ? '2-WAY' : isMarried ? "4'9\"" : '75°', isMother ? 26 : 52, 134);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(24, 168, w - 48, 28);
      ctx.fillStyle = '#06281c';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(
        isMother ? 'EGRESS + BOOSTER' : isMarried ? 'STRAP + 75° LOCK' : 'SAFE ANGLE LOCK',
        34,
        189,
      );
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText(
        isMother ? 'REC-163 / REC-168' : isMarried ? 'REC-157 / REC-111' : 'REC-070 / REC-111',
        32,
        232,
      );
    });
  }

  // Paint initial persona graphics immediately
  let activePersona: PersonaId = initialPersona;
  applyPersonaGraphics(activePersona);

  const slotMeshes: Record<ToolSlotId, THREE.Group> = {
    1: slot1,
    2: slot2,
    3: slot3,
    4: slot4,
    5: slot5,
    6: slot6,
  };

  for (const id of [1, 2, 3, 4, 5, 6] as ToolSlotId[]) {
    slotMeshes[id].visible = id === initialTool;
    toolHolder.add(slotMeshes[id]);
  }

  // Equip transition state machine (classic CS drop-out -> swap -> crisp raise)
  let displayedTool: ToolSlotId = initialTool;
  let pendingTool: ToolSlotId = initialTool;
  let equipPhase: 'idle' | 'lowering' | 'raising' = 'idle';
  let equipAmount = 1; // 1 = fully raised, 0 = tucked below viewport

  let smoothSwayX = 0;
  let smoothSwayY = 0;
  let smoothMove = 0;
  let walkCycle = 0;
  let smoothDrawerShift = 0;

  const rimColorTarget = new THREE.Color(TOOL_SLOT_MAP[initialTool].accentHex);
  const personaAccentScratch = new THREE.Color(PERSONA_META_MAP[initialPersona].accentHex);

  function resize(aspect: number): void {
    camera.aspect = Math.max(0.2, aspect);
    camera.updateProjectionMatrix();
  }

  function update(input: ViewmodelInput): void {
    const dt = Math.min(input.dt, 0.05);

    // React smoothly when persona switches (in-place canvas redraw + crisp inspect raise)
    if (input.persona !== activePersona) {
      activePersona = input.persona;
      applyPersonaGraphics(activePersona);
      if (!input.reducedMotion && equipPhase === 'idle') {
        equipAmount = 0.65;
        equipPhase = 'raising';
      }
    }

    // Trigger equip animation when activeTool changes
    if (input.activeTool !== pendingTool) {
      pendingTool = input.activeTool;
      if (input.reducedMotion) {
        slotMeshes[displayedTool].visible = false;
        displayedTool = pendingTool;
        slotMeshes[displayedTool].visible = true;
        equipPhase = 'idle';
        equipAmount = 1;
      } else if (displayedTool !== pendingTool) {
        equipPhase = 'lowering';
      }
    }

    if (equipPhase === 'lowering') {
      equipAmount = Math.max(0, equipAmount - dt * 7.5);
      if (equipAmount <= 0.01) {
        slotMeshes[displayedTool].visible = false;
        displayedTool = pendingTool;
        slotMeshes[displayedTool].visible = true;
        equipPhase = 'raising';
      }
    } else if (equipPhase === 'raising') {
      equipAmount = Math.min(1, equipAmount + dt * 5.2);
      if (equipAmount >= 0.999) {
        equipAmount = 1;
        equipPhase = 'idle';
      }
    }

    // Smooth rim-light accent blending persona tool accent with persona color
    const personaSlots = getToolSlotsForPersona(activePersona);
    const activeSlotMeta = personaSlots.find((s) => s.slot === displayedTool) ?? TOOL_SLOT_MAP[displayedTool];
    rimColorTarget.set(activeSlotMeta.accentHex);
    personaAccentScratch.set(PERSONA_META_MAP[activePersona].accentHex);
    rimColorTarget.lerp(personaAccentScratch, 0.35);
    vmRim.color.lerp(rimColorTarget, 1 - Math.exp(-dt * 8));

    // Smooth mouse parallax inertia + footstep bob
    const damp = 1 - Math.exp(-dt * 9);
    const motionScale = input.reducedMotion ? 0.08 : 1.0;

    smoothSwayX = THREE.MathUtils.lerp(smoothSwayX, input.lookOffsetX, damp);
    smoothSwayY = THREE.MathUtils.lerp(smoothSwayY, input.lookOffsetY, damp);
    smoothMove = THREE.MathUtils.lerp(smoothMove, THREE.MathUtils.clamp(input.moveIntensity, 0, 1.4), damp);
    walkCycle += dt * (4.2 + smoothMove * 5.6);

    const breathX = Math.cos(input.elapsed * 1.15) * 0.006 * motionScale;
    const breathY = Math.sin(input.elapsed * 2.1) * 0.007 * motionScale;

    const bobX = Math.cos(walkCycle) * 0.014 * smoothMove * motionScale;
    const bobY = Math.abs(Math.sin(walkCycle)) * 0.018 * smoothMove * motionScale;

    // Slight overshoot spring on raise
    const easedEquip =
      equipPhase === 'raising'
        ? 1 - Math.pow(1 - equipAmount, 3) + Math.sin(equipAmount * Math.PI) * 0.055
        : equipAmount * equipAmount;
    const dropOffset = (1 - easedEquip) * -0.44;
    const dropPitch = (1 - easedEquip) * -0.58;

    // Shift viewmodel gracefully left when right-docked Citation Drawer is open on desktop
    const targetShift = input.shiftLeftForDrawer ? -0.22 : 0;
    smoothDrawerShift = THREE.MathUtils.lerp(smoothDrawerShift, targetShift, 1 - Math.exp(-dt * 7));

    handRig.position.set(
      0.31 + smoothDrawerShift + breathX + bobX - smoothSwayX * 0.034 * motionScale,
      -0.27 + breathY - bobY + dropOffset + smoothSwayY * 0.024 * motionScale,
      -0.67 + Math.sin(walkCycle * 0.5) * 0.008 * smoothMove * motionScale,
    );

    handRig.rotation.set(
      dropPitch - smoothSwayY * 0.075 * motionScale + breathY * 1.4,
      -smoothSwayX * 0.095 * motionScale,
      -smoothSwayX * 0.05 * motionScale + Math.cos(walkCycle) * 0.018 * smoothMove * motionScale,
    );

    // Pulse LEDs & subtle 811 flag flutter
    if (!input.reducedMotion) {
      const pulse = 1.1 + Math.sin(input.elapsed * 3.4) * 0.85;
      for (let i = 0; i < animatedRings.length; i++) {
        animatedRings[i].emissiveIntensity = pulse;
      }
      if (flagClothMesh) {
        flagClothMesh.rotation.y = Math.sin(input.elapsed * 4.2) * 0.08;
      }
    }
  }

  function dispose(): void {
    for (const tex of bag.textures) tex.dispose();
    for (const geo of bag.geometries) geo.dispose();
    for (const mat of bag.materials) mat.dispose();
  }

  return { scene, camera, resize, update, dispose };
}

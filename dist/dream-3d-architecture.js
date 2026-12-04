// Authored 3D Multi-Plane Architectural Scenery for 《掀起你的头盖骨》 (DreamGame).
// Builds Far Skyline (Z = -390..-240), Midground Arcade (Z = -150..-74), and
// Near Framing Canopy/Piers (Z = +60..+90) for all 6 Story Chapters + Festival Stages.
// Pure presentation: viewport-culled, pause-deterministic, and reducedMotion-safe.

import { parseHexColor, mixRgb } from './webgl-3d-core.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);

/** Iterate visible repeating bays at a given world Z plane, accounting for off-axis yaw parallax. */
function forEachVisibleBay(view, zPlane, spacing, offset, margin, cb) {
  const dist = Math.max(260, view.camDist);
  // At world Z, off-axis camera eye shift `yawBias` shifts apparent X by -z * yawBias / dist
  const parallaxShift = (-zPlane * view.yawBias) / dist;
  const expand = Math.abs(zPlane / dist) * view.width * 0.55 + margin;
  const minX = view.left - parallaxShift - expand;
  const maxX = view.left + view.width - parallaxShift + expand;
  const first = Math.floor((minX - offset) / spacing);
  const last = Math.ceil((maxX - offset) / spacing);
  const cap = Math.min(last, first + 18);
  for (let i = first; i <= cap; i++) {
    cb(offset + i * spacing, i);
  }
}

/** Chapter 1 (苔灯站台): Viaduct Aqueduct & Night Train (Far), Iron Train-Shed Vaults (Mid), Canopy Beams (Near). */
function drawStationArchitecture(r, v) {
  const s = r.stack;
  const stone = mixRgb(v.groundRgb, v.mistRgb, 0.32);
  const darkIron = mixRgb(v.groundRgb, [0.16, 0.24, 0.28], 0.55);
  const trimIron = mixRgb(v.edgeRgb, v.mistRgb, 0.42);
  const warmWin = v.lightHex;

  // FAR (Z = -320): Stone Viaduct Aqueduct + Station Clock Campanile + Gliding Night Train
  forEachVisibleBay(v, -320, 340, 140, 260, (bx, i) => {
    // Viaduct pier + semicircular stone arch + parapet deck
    s.push().translate(bx, -410, -320);
    s.push().translate(-170, 0, 0).scale(22, 240, 38);
    r.draw('flutedPillar', stone, { roughness: 0.72, rim: 0.24 });
    s.pop();
    s.push().translate(0, 72, 0).scale(175, 95, 34);
    r.draw('arch', stone, { roughness: 0.70, rim: 0.26 });
    s.pop();
    s.push().translate(0, 152, 0).scale(342, 18, 46);
    r.draw('box', mixRgb(stone, v.edgeRgb, 0.28), { roughness: 0.65 });
    s.pop();

    // Every 3rd bay rises into a 3D Clock Campanile Tower!
    if (((i % 3) + 3) % 3 === 1) {
      s.push().translate(0, 248, -14);
      s.push().scale(76, 175, 68);
      r.draw('box', mixRgb(stone, v.mistRgb, 0.22), { roughness: 0.64, rim: 0.30 });
      s.pop();
      s.push().translate(0, 122, 0).scale(88, 72, 80);
      r.draw('gableRoof', darkIron, { roughness: 0.52, rim: 0.36 });
      s.pop();
      // Illuminated 3D Clock Dial on Tower Front
      s.push().translate(0, 34, 35).scale(22, 22, 4);
      r.draw('sphere', warmWin, { emissive: 0.72, roughness: 0.2 });
      s.pop();
      s.push().translate(0, 34, 36.5).rotateX(Math.PI / 2).scale(24, 3, 24);
      r.draw('thinTorus', '#d7ba80', { roughness: 0.24 });
      s.pop();
      s.pop();
    }
    s.pop();
  });

  // Distant Miniature Illuminated Night Express gliding along the viaduct deck (Y = -242, Z = -316)
  const trainSpan = Math.max(2400, v.worldWidth + 600);
  const trainX = v.reduced ? 620 : (((v.t * 46) % trainSpan) - 220);
  s.push().translate(trainX, -242, -316);
  for (let car = 0; car < 4; car++) {
    const cx = -car * 86;
    s.push().translate(cx, 0, 0);
    s.push().scale(74, 24, 24);
    r.draw('softBox', car === 0 ? '#3f5b63' : '#4a646b', { roughness: 0.48, rim: 0.35 });
    s.pop();
    for (let w = -1; w <= 1; w++) {
      s.push().translate(w * 20, 2, 12.2).scale(12, 8, 2);
      r.draw('box', warmWin, { emissive: 0.88 });
      s.pop();
    }
    if (car === 0) {
      s.push().translate(26, 16, 0).scale(4.5, 11, 4.5);
      r.draw('taperCyl', '#cfa972', { roughness: 0.35 });
      s.pop();
      s.push().translate(26, 22.4, 0).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.76 });
      s.pop();
      s.push().translate(14, 15.2, 0).scale(2.6, 2.1, 2.6);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      s.push().translate(37.5, 3.5, 0).scale(3.6);
      r.draw('lowSphere', '#fff4c4', { emissive: 0.96, roughness: 0.12 });
      s.pop();
      // Billowing 3D white-amber steam puffs trailing the night express!
      for (let pIdx = 0; pIdx < 4; pIdx++) {
        const u = v.reduced ? (pIdx + 1) * 0.22 : (((v.t * 0.85 + pIdx * 0.25) % 1));
        s.push().translate(24 - u * 54, 24 + u * 26, 2).scale(5.2 + u * 8.5, 4.2 + u * 6.5, 5.0 + u * 6.0);
        r.draw('lowSphere', '#eef2ea', { alpha: (1 - u * 0.82) * 0.55, emissive: 0.24, depthWrite: false });
        s.pop();
      }
    } else if (car === 3) {
      s.push().translate(-38.5, 4.2, 0).rotateY(v.reduced ? 0.3 : v.t * 2.2).scale(3.4);
      r.draw('star3d', '#ffb894', { emissive: 0.92 });
      s.pop();
    }
    s.pop();
  }
  s.pop();

  // MID (Z = -108): Wrought-Iron & Glass Train-Shed Vaulted Arcade + Waiting Benches
  forEachVisibleBay(v, -108, 360, 180, 220, (bx, i) => {
    const litBoost = v.seals > 0 ? 0.22 * v.seals : 0;
    s.push().translate(bx, -558, -108);

    // Cast-iron fluted columns (front & deep pair for true 3D colonnade depth!)
    for (const side of [-1, 1]) {
      for (const dz of [0, -38]) {
        s.push().translate(side * 162, 138, dz).scale(9.5, 276, 9.5);
        r.draw('flutedPillar', dz === 0 ? trimIron : darkIron, { roughness: 0.42, rim: 0.42 });
        s.pop();
      }
      // Cross-tie beam between front and back column
      s.push().translate(side * 162, 268, -19).scale(12, 10, 46);
      r.draw('box', darkIron, { roughness: 0.46 });
      s.pop();
    }

    // Soaring 3D Pointed Iron Conservatory / Station Vault Rib + Longitudinal Cornice
    s.push().translate(0, 274, -18).scale(192, 132, 44);
    r.draw('gothicArch', trimIron, { roughness: 0.38, rim: 0.45 });
    s.pop();
    s.push().translate(0, 272, 2).scale(362, 11, 18);
    r.draw('box', darkIron, { roughness: 0.48 });
    s.pop();

    // Recessed Back Wall Arched Station Windows & Wooden Waiting Bench
    s.push().translate(0, 96, -42);
    for (const wx of [-88, 0, 88]) {
      const warm = ((Math.abs(i * 3 + wx) % 3) <= v.seals);
      s.push().translate(wx, 24, 0).scale(44, 96, 8);
      r.draw('softBox', warm ? warmWin : '#2b454d', {
        alpha: 0.88,
        emissive: warm ? 0.48 + litBoost : 0.08,
        roughness: 0.22,
      });
      s.pop();
      s.push().translate(wx, 72, 2).scale(26, 26, 10);
      r.draw('arch', trimIron, { roughness: 0.46 });
      s.pop();
    }
    // 3D Wooden Station Bench + Stacked Leather Trunk
    s.push().translate(-36, -68, 18);
    s.push().scale(76, 8, 22);
    r.draw('softBox', '#7d624d', { roughness: 0.56 });
    s.pop();
    s.push().translate(0, 12, -8).scale(76, 16, 6);
    r.draw('softBox', '#6e5442', { roughness: 0.58 });
    s.pop();
    s.pop();

    // 3D Brass-Trimmed Station Luggage Trolley with Stacked Vintage Suitcases & Hatbox
    s.push().translate(58, -68, 18).rotateY(-0.24);
    s.push().scale(32, 3.4, 20);
    r.draw('softBox', '#4b5f66', { roughness: 0.50, rim: 0.36 });
    s.pop();
    s.push().translate(-15, 11, 0).rotateY(Math.PI / 2).scale(9.2, 12, 2.4);
    r.draw('arch', '#d8b87c', { roughness: 0.24 });
    s.pop();
    for (const wx of [-11, 11]) {
      for (const wz of [-8.8, 8.8]) {
        s.push().translate(wx, -3.2, wz).rotateX(Math.PI / 2).scale(3.6, 1.8, 3.6);
        r.draw('cylinder', '#273940', { roughness: 0.38 });
        s.pop();
      }
    }
    s.push().translate(-1, 7.2, 0).scale(22, 10.6, 15.5);
    r.draw('softBox', '#8c5d46', { roughness: 0.52, rim: 0.34 });
    s.pop();
    s.push().translate(-1, 7.2, 0).scale(3.2, 11.2, 16.2);
    r.draw('box', '#dfc084', { roughness: 0.24 });
    s.pop();
    s.push().translate(-1, 7.6, 8.3).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
    r.draw('crescent3d', '#ffe49c', { roughness: 0.18, emissive: 0.56 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(-1 + lSide * 3.1, 7.9, 8.2).rotateZ(lSide * -0.25).scale(lSide * 2.2, 1.1, 0.75);
      r.draw('wing', '#fff4d2', { roughness: 0.22, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(-3.5, 15.8, -1).rotateY(0.12).scale(15.5, 7.4, 12.2);
    r.draw('softBox', '#486c72', { roughness: 0.48 });
    s.pop();
    s.push().translate(7.8, 15.6, 1.8).scale(5.2, 6.8, 5.2);
    r.draw('cylinder', '#e2c8a2', { roughness: 0.40 });
    s.pop();
    s.pop();
    // Gently rising bioluminescent moss spores near cast-iron column bases
    for (const spSide of [-1, 1]) {
      const spU = v.reduced ? 0.45 : (((v.t * 0.28 + (spSide < 0 ? 0.15 : 0.65) + Math.abs(i) * 0.21) % 1));
      s.push().translate(spSide * 148, -42 + spU * 76, 12).scale((1 - spU * 0.4) * 2.4);
      r.draw('lowSphere', v.spiritHex, { alpha: (1 - spU * 0.65) * 0.78, emissive: 0.90, depthWrite: false });
      s.pop();
    }
    // Vintage Platform Departure Signpost + Brass Arrival Chime Bell on even bays, Illuminated Timetable Board on odd bays
    if (i % 2 === 0) {
      s.push().translate(106, -30, 18);
      s.push().scale(2.8, 86, 2.8);
      r.draw('cylinder', trimIron, { roughness: 0.38 });
      s.pop();
      s.push().translate(-14, 26, 2).scale(28, 10, 3.5);
      r.draw('softBox', '#38525a', { roughness: 0.42 });
      s.pop();
      s.push().translate(10.5, 32, 2).rotateZ(v.reduced ? 0 : Math.sin(v.t * 2.1 + i) * 0.12).scale(5.4, 6.2, 5.4);
      r.draw('bellDome', '#e5c27e', { roughness: 0.18, emissive: 0.28, aniso: 0.76 });
      s.pop();
      s.push().translate(0, 44, 2).scale(9.5, 9.5, 4.2);
      r.draw('sphere', warmWin, { emissive: 0.82, roughness: 0.2 });
      s.pop();
      s.push().translate(0, 54.5, 2.4).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
      r.draw('crescent3d', '#ffe49c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 10.6, 44.5, 2.4).rotateZ(wSide * -0.26).scale(wSide * 4.8, 2.4, 1.2);
        r.draw('wing', '#ffeab4', { roughness: 0.22, emissive: 0.58 });
        s.pop();
      }
      s.pop();
    } else {
      s.push().translate(-104, -26, 16);
      s.push().scale(36, 26, 4.2);
      r.draw('softBox', '#2c4148', { roughness: 0.46, rim: 0.36 });
      s.pop();
      s.push().translate(0, 16.5, 1.8).rotateZ(Math.PI * 0.5).scale(3.8, 3.8, 1.1);
      r.draw('crescent3d', '#ffe49c', { roughness: 0.18, emissive: 0.64 });
      s.pop();
      s.push().translate(0, 18.8, 2.2).scale(2.4);
      r.draw('star3d', warmWin, { emissive: 0.88 });
      s.pop();
      for (const ry of [6, 0, -6]) {
        s.push().translate(0, ry, 2.4).scale(28, 3.0, 0.8);
        r.draw('box', ry === 6 ? warmWin : v.spiritHex, { emissive: 0.72, roughness: 0.2 });
        s.pop();
      }
      s.pop();
    }
    s.pop();

    s.pop();
  });

  // NEAR (Z = +72): Overhead Station Canopy Girder & Hanging Brass Platform Bell-Lamps (high above HUD/play)
  forEachVisibleBay(v, 72, 520, 260, 180, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.1 + i) * 0.05;
    s.push().translate(bx, -36, 72);
    s.push().scale(524, 12, 22);
    r.draw('box', '#1d2d34', { roughness: 0.55, rim: 0.32 });
    s.pop();
    s.push().translate(0, -14, 0).rotateZ(sway);
    s.push().scale(2.2, 24, 2.2);
    r.draw('cylinder', '#8ea199', { roughness: 0.35 });
    s.pop();
    s.push().translate(0, -14.5, 0).scale(12.2, 8.2, 12.2);
    r.draw('bellDome', '#3d5a60', { roughness: 0.30, rim: 0.48, aniso: 0.68 });
    s.pop();
    s.push().translate(0, -9.2, 2.2).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#ffe49c', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 11.8, -14.2, 1.2).rotateZ(lSide * -0.26).scale(lSide * 4.8, 2.3, 1.2);
      r.draw('wing', '#f5dca2', { roughness: 0.22, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(0, -19, 0).scale(4.8, 5.2, 4.8);
    r.draw('sphere', warmWin, { emissive: 0.86 });
    s.pop();
    s.push().translate(0, -19, 0).rotateX(Math.PI * 0.5).scale(8.8, 8.8, 1.2);
    r.draw('ringedDisc', warmWin, { alpha: 0.32, emissive: 0.84, doubleSided: true, depthWrite: false });
    s.pop();
    s.pop();
    s.pop();
  });
}

/** Chapter 2 (倒流温室): Crystal Botanical Rotunda (Far), Ribbed Glasshouse & Planters (Mid), Mist Pipes & Vines (Near). */
function drawGreenhouseArchitecture(r, v) {
  const s = r.stack;
  const verdigris = mixRgb(v.edgeRgb, [0.34, 0.56, 0.48], 0.48);
  const deepMoss = mixRgb(v.groundRgb, [0.16, 0.30, 0.25], 0.5);
  const glassTint = mixRgb(v.spiritRgb, [0.68, 0.90, 0.82], 0.35);

  // FAR (Z = -340): Victorian Crystal Rotunda Domes + Brick Heating Chimney + Giant Mist Ferns
  forEachVisibleBay(v, -340, 560, 280, 300, (bx, i) => {
    s.push().translate(bx, -520, -340);
    // Central Crystal Rotunda Drum & Ribbed Glass Dome
    s.push().translate(0, 120, 0).scale(135, 190, 125);
    r.draw('cylinder', mixRgb(deepMoss, glassTint, 0.26), { alpha: 0.85, roughness: 0.28, rim: 0.52 });
    s.pop();
    s.push().translate(0, 215, 0).scale(138, 122, 128);
    r.draw('sphere', mixRgb(deepMoss, glassTint, 0.38), { alpha: 0.82, roughness: 0.22, rim: 0.58 });
    s.pop();
    s.push().translate(0, 342, 0).scale(14, 38, 14);
    r.draw('cone', verdigris, { roughness: 0.38 });
    s.pop();
    s.push().translate(0, 366, 2).rotateZ(Math.PI * 0.5).scale(8.8, 8.8, 2.2);
    r.draw('crescent3d', '#ffe6a2', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 16, 352, 2).rotateZ(dSide * -0.28).scale(dSide * 10.5, 5.2, 2.2);
      r.draw('wing', '#b8f4d4', { roughness: 0.24, emissive: 0.54 });
      s.pop();
    }
    // Flanking Pitched Glasshouse Wings
    for (const side of [-1, 1]) {
      s.push().translate(side * 175, 78, 12).scale(140, 120, 88);
      r.draw('box', deepMoss, { roughness: 0.42 });
      s.pop();
      s.push().translate(side * 175, 162, 12).scale(148, 52, 94);
      r.draw('gableRoof', verdigris, { roughness: 0.34, rim: 0.45 });
      s.pop();
    }
    // Tall Botanical Brick Chimney on alternate domes
    if (i % 2 === 0) {
      s.push().translate(225, 195, -24).scale(18, 290, 18);
      r.draw('taperCyl', '#6b5852', { roughness: 0.68 });
      s.pop();
    }
    s.pop();
  });

  // MID (Z = -112): Ribbed Glasshouse Conservatory Arches, Hanging Spore Pods & Raised Terracotta Planters
  forEachVisibleBay(v, -112, 350, 175, 220, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 0.9 + i) * 0.06;
    s.push().translate(bx, -558, -112);

    for (const side of [-1, 1]) {
      s.push().translate(side * 156, 145, -8).scale(8.8, 290, 8.8);
      r.draw('flutedPillar', verdigris, { roughness: 0.40, rim: 0.44 });
      s.pop();
      // Climbing Conservatory Rose Blooms & Emerald Leaves spiraling up the iron pillars
      for (const [ry, rCol] of [[68, '#f4a8ba'], [128, '#ffe2b6']]) {
        s.push().translate(side * 152, ry, 2);
        s.push().rotateZ(side * 0.45).scale(side * 8.5, 4.2, 4.0);
        r.draw('wing', '#64ae82', { roughness: 0.42, subsurface: 0.45 });
        s.pop();
        s.push().translate(side * -2.2, 2.4, 2.2).scale(4.6, 4.2, 4.6);
        r.draw('sphere', rCol, { roughness: 0.36, emissive: 0.24, subsurface: 0.45 });
        s.pop();
        s.pop();
      }
    }
    // Soaring Botanical Gothic Glass Arch + Purlin Ring
    s.push().translate(0, 286, -12).scale(186, 148, 38);
    r.draw('gothicArch', verdigris, { roughness: 0.34, rim: 0.50 });
    s.pop();
    s.push().translate(0, 284, 4).scale(352, 9, 16);
    r.draw('box', deepMoss, { roughness: 0.48 });
    s.pop();

    // Victorian Glass Bell-Jar Cloche Terrarium perched beside even planters
    if (i % 2 === 0) {
      s.push().translate(96, 16, -18);
      s.push().scale(12.5, 5.2, 12.5);
      r.draw('cylinder', '#cca870', { roughness: 0.26 });
      s.pop();
      s.push().translate(0, 8.8, 0).rotateZ(sway).scale(3.6, 10.5, 3.6);
      r.draw('crystalSpire', '#9cf8cc', { emissive: 0.68, roughness: 0.14, aniso: 0.92 });
      s.pop();
      s.push().translate(0, 12.2, 0).scale(11.6, 16.5, 11.6);
      r.draw('bellDome', glassTint, { alpha: 0.40, emissive: 0.36, roughness: 0.08, rim: 0.72, aniso: 1.05, depthWrite: false });
      s.pop();
      s.push().translate(0, 21.8, 0).scale(2.8, 2.4, 2.8);
      r.draw('bellDome', '#f2cf82', { roughness: 0.18, emissive: 0.52 });
      s.pop();
      for (const cSide of [-1, 1]) {
        s.push().translate(cSide * 4.8, 21.6, 0.8).rotateZ(cSide * -0.28).scale(cSide * 3.8, 1.9, 1.1);
        r.draw('wing', '#ccf8dc', { roughness: 0.22, emissive: 0.56 });
        s.pop();
      }
      s.pop();
    }

    // Raised Terracotta Planter Box with 3D Lush Foliage Fans + Reverse-Gravity Rising Dewdrop Pearls!
    s.push().translate(0, 22, -28);
    s.push().scale(132, 34, 32);
    r.draw('softBox', '#8c6452', { roughness: 0.60 });
    s.pop();
    for (let f = -2; f <= 2; f++) {
      const fanAng = f * 0.34 + sway;
      s.push().translate(f * 22, 28, 0).rotateZ(-fanAng).rotateX(0.22).scale(16, 44 + (Math.abs(f) % 2) * 14, 8);
      r.draw('wing', f % 2 === 0 ? '#5c9c78' : '#78ba8a', { roughness: 0.42, subsurface: 0.48, rim: 0.4 });
      s.pop();
    }
    // Blown-glass self-watering globe nestled in soil
    s.push().translate(44, 28, 8).rotateZ(-0.28).scale(7.2, 10.5, 7.2);
    r.draw('sphere', v.spiritHex, { alpha: 0.72, emissive: 0.48, roughness: 0.14 });
    s.pop();
    // Signature Chapter 2 "倒流温室" upward-drifting golden-mint dewdrop pearls & spiral dew stream!
    if (!v.reduced) {
      s.push().translate(0, 82, 8).rotateY(v.t * 1.4 + i).scale(2.2, 26, 2.2);
      r.draw('twistedRibbon', v.spiritHex, { alpha: 0.48, emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
    }
    for (let d = 0; d < 3; d++) {
      const riseU = v.reduced ? (d + 1) * 0.28 : (((v.t * 0.32 + d * 0.33 + Math.abs(i) * 0.17) % 1));
      const dx = (d - 1) * 34 + Math.sin(riseU * TAU + i) * 6;
      const dy = 38 + riseU * 185;
      s.push().translate(dx, dy, 10).scale((1 - riseU * 0.35) * 3.8);
      r.draw('lowSphere', d === 1 ? v.lightHex : v.spiritHex, { alpha: (1 - riseU * 0.65) * 0.88, emissive: 0.90, depthWrite: false });
      s.pop();
    }
    s.pop();

    // Hanging Bioluminescent Spore-Pod Lantern with Lotus Bell-Cap & Lunar Finial under Arch Apex
    s.push().translate(0, 348, -10).rotateZ(sway * 1.4);
    s.push().scale(1.6, 36, 1.6);
    r.draw('cylinder', verdigris, { roughness: 0.4 });
    s.pop();
    s.push().translate(0, -11.5, 0).scale(11.8, 6.2, 11.8);
    r.draw('bellDome', '#ebd094', { roughness: 0.22, emissive: 0.34, doubleSided: true });
    s.pop();
    s.push().translate(0, -6.8, 0).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.1);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, -22, 0).scale(10.5, 14.5, 10.5);
    r.draw('sphere', v.seals > 0 ? v.lightHex : v.spiritHex, { emissive: 0.72 + v.seals * 0.1, roughness: 0.2 });
    s.pop();
    s.pop();

    s.pop();
  });

  // NEAR (Z = +70): Overhead Copper Mist-Pipes, Trailing 3D Ivy Leaves & Hexagonal Sun-Catcher Crystal Prisms
  forEachVisibleBay(v, 70, 460, 210, 180, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.3 + i) * 0.08;
    s.push().translate(bx, -34, 70);
    s.push().rotateZ(Math.PI / 2).scale(5.5, 464, 5.5);
    r.draw('cylinder', '#4f7366', { roughness: 0.36, rim: 0.42 });
    s.pop();
    for (const lx of [-75, 65]) {
      s.push().translate(lx, -16, 4).rotateZ(sway + (lx < 0 ? 0.35 : -0.35)).scale(12, 30, 5);
      r.draw('wing', '#6eb588', { roughness: 0.44, subsurface: 0.45 });
      s.pop();
    }
    s.push().translate(-4, -10.5, 2).scale(2.2, 1.75, 2.2);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(-4, -8.8, 2).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.74 });
    s.pop();
    s.push().translate(-4, -18, 2).rotateY(v.reduced ? 0.4 : v.t * 0.9 + i).rotateZ(sway * 0.8).scale(4.2, 11.5, 4.2);
    r.draw('crystalSpire', '#b8f8e2', { alpha: 0.78, emissive: 0.82, roughness: 0.08, aniso: 0.96, depthWrite: false });
    s.pop();
    s.pop();
  });
}

/** Chapter 3 (借月剧场): Tiered Moonlit Amphitheatre (Far), Velvet Proscenium & Rigging (Mid), Valances & Footlights (Near). */
function drawTheatreArchitecture(r, v) {
  const s = r.stack;
  const plumStone = mixRgb(v.groundRgb, [0.34, 0.24, 0.38], 0.5);
  const velvet = mixRgb(v.accentRgb, [0.58, 0.24, 0.38], 0.55);
  const brass = '#dfb97a';

  // FAR (Z = -350): Grand Moonlit Amphitheatre Colonnade & Tiered Velvet Balcony Boxes
  forEachVisibleBay(v, -350, 540, 270, 300, (bx) => {
    s.push().translate(bx, -525, -350);
    // Grand Opera Facade Arch & Twin Domed Cupolas
    s.push().translate(0, 220, -20).scale(235, 195, 48);
    r.draw('arch', plumStone, { roughness: 0.58, rim: 0.34 });
    s.pop();
    for (let col = -3; col <= 3; col++) {
      s.push().translate(col * 68, 118, 0).scale(9.5, 220, 9.5);
      r.draw('flutedPillar', mixRgb(plumStone, [0.85, 0.76, 0.82], 0.25), { roughness: 0.48 });
      s.pop();
    }
    // Three Stepped 3D Balcony Seating Tiers + Gilded Crescent Balcony Medallion
    for (let row = 0; row < 3; row++) {
      s.push().translate(0, 32 + row * 28, 22 - row * 18).scale(390, 16, 22);
      r.draw('softBox', row % 2 === 0 ? velvet : plumStone, { roughness: 0.52, aniso: 0.4 });
      s.pop();
    }
    s.push().translate(0, 60, 16).rotateZ(0.32).scale(16, 16, 4.2);
    r.draw('crescent3d', brass, { roughness: 0.20, emissive: 0.38, aniso: 0.78 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 220, 285, -10);
      s.push().scale(36, 95, 36);
      r.draw('cylinder', plumStone, { roughness: 0.52 });
      s.pop();
      s.push().translate(0, 56, 0).scale(38, 36, 38);
      r.draw('sphere', brass, { roughness: 0.28, rim: 0.52 });
      s.pop();
      s.push().translate(0, 96, 2).rotateZ(Math.PI * 0.5).scale(8.5, 8.5, 2.6);
      r.draw('crescent3d', '#ffe6a2', { roughness: 0.18, emissive: 0.64 });
      s.pop();
      for (const cSide of [-1, 1]) {
        s.push().translate(cSide * 18, 92, 2).rotateZ(cSide * -0.26).scale(cSide * 9.5, 4.6, 2.2);
        r.draw('wing', '#fff4dc', { roughness: 0.22, emissive: 0.58 });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  });

  // MID (Z = -114): Gilded Proscenium Arches, Pleated Velvet Curtains, Fly-Loft Gears & Paper Moons
  forEachVisibleBay(v, -114, 420, 210, 240, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 0.8 + i) * 0.04;
    s.push().translate(bx, -558, -114);

    // Gilded Proscenium Pillars & Draped Velvet Side Wings
    for (const side of [-1, 1]) {
      s.push().translate(side * 184, 165, 0).scale(11, 330, 11);
      r.draw('flutedPillar', '#8e6d88', { roughness: 0.42, rim: 0.44 });
      s.pop();
      // Voluminous 3D Silk-Velvet Stage Curtain Wing (`coat` mesh with anisotropic silk sheen!)
      s.push().translate(side * 154, 172, 8).rotateZ(side * (0.06 + sway)).scale(28, 310, 22);
      r.draw('coat', velvet, { roughness: 0.44, subsurface: 0.30, rim: 0.52, aniso: 0.72, rimColor: '#f5c6d6' });
      s.pop();
      // Gold Rope Tieback Tassel
      s.push().translate(side * 152, 118, 12).scale(16, 4.5, 14);
      r.draw('torus', brass, { roughness: 0.24, emissive: 0.18 });
      s.pop();
    }

    // Overhead Fly-Loft Rigging Beam, Gilded Crescent-Lyre Crest & Brass Pulley Gears
    s.push().translate(0, 336, -6).scale(420, 14, 28);
    r.draw('box', '#543c54', { roughness: 0.52 });
    s.pop();
    s.push().translate(0, 344, 10);
    s.push().scale(22, 15, 5.5);
    r.draw('arch', brass, { roughness: 0.20, emissive: 0.26, rim: 0.58 });
    s.pop();
    s.push().translate(0, -3.5, 2.2).scale(4.4, 3.2, 4.4);
    r.draw('bellDome', '#f4cf7e', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 18.5, 6.5, 2.0).rotateZ(lSide * -0.26).scale(lSide * 7.8, 3.8, 1.8);
      r.draw('wing', '#fff6e0', { roughness: 0.20, emissive: 0.66 });
      s.pop();
    }
    s.push().translate(0, 6, 1.5).scale(4.8);
    r.draw('star3d', v.lightHex, { emissive: 0.88 });
    s.pop();
    s.pop();
    for (const gx of [-115, 115]) {
      const spin = v.reduced ? 0.3 : v.t * 0.5 * (gx < 0 ? 1 : -1);
      s.push().translate(gx, 326, 8).rotateZ(spin).scale(16, 16, 10);
      r.draw('gear3d', brass, { roughness: 0.24, rim: 0.55 });
      s.pop();
    }
    if (i % 2 === 0) {
      // Gilded Orchestra-Pit Golden Harp with Lunar-Winged Lyre Crown gleaming beside the velvet curtain
      s.push().translate(-118, 28, 12).rotateY(0.28);
      s.push().translate(0, -14, 0).scale(16, 5.2, 12);
      r.draw('softBox', '#6e4a62', { roughness: 0.45 });
      s.pop();
      s.push().rotateZ(-0.22).scale(13.5, 22, 3.8);
      r.draw('arch', brass, { roughness: 0.18, emissive: 0.28, rim: 0.6 });
      s.pop();
      s.push().translate(4.2, 21.5, 0.5).rotateZ(Math.PI * 0.5).scale(3.8, 3.8, 1.2);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.72 });
      s.pop();
      for (const hSide of [-1, 1]) {
        s.push().translate(4.2 + hSide * 4.8, 22.0, 0.4).rotateZ(hSide * -0.28).scale(hSide * 3.8, 1.9, 1.0);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.62 });
        s.pop();
      }
      for (const sx of [-4.2, 0, 4.2]) {
        s.push().translate(sx, 2, 0).scale(0.48, 16.5, 0.48);
        r.draw('cylinder', v.lightHex, { emissive: 0.78 });
        s.pop();
      }
      s.pop();
      s.push().translate(36, 265, -16).rotateZ(0.35 + sway);
      s.push().scale(28, 28, 8.5);
      r.draw('crescent3d', v.lightHex, { emissive: 0.68 + v.seals * 0.16, roughness: 0.18, aniso: 0.78 });
      s.pop();
      // Delicate Origami Paper-Bird Mobile suspended beside the Paper Moon
      for (const side of [-1, 1]) {
        s.push().translate(-68 + side * 4.5, -16, 4).rotateZ(side * (0.36 + sway * 2)).scale(side * 9.5, 4.2, 3.2);
        r.draw('wing', '#fff2dc', { emissive: 0.38, roughness: 0.32 });
        s.pop();
      }
      s.pop();
    } else {
      // Ornate 3D Tiered Crystal-Brass Star Chandelier with Helical Prism Ribbons in odd proscenium arches!
      s.push().translate(0, 282, -8).rotateZ(sway * 0.8);
      s.push().translate(0, 26, 0).scale(1.8, 48, 1.8);
      r.draw('cylinder', brass, { roughness: 0.24 });
      s.pop();
      s.push().translate(0, 14.2, 0).rotateZ(Math.PI * 0.5).scale(5.2, 5.2, 1.5);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.push().translate(0, 7.5, 0).scale(14, 9.5, 14);
      r.draw('bellDome', brass, { roughness: 0.20, emissive: 0.24, aniso: 0.72 });
      s.pop();
      s.push().rotateX(Math.PI * 0.5).scale(26, 26, 3.2);
      r.draw('thinTorus', brass, { roughness: 0.20, emissive: 0.28 });
      s.pop();
      for (let c = 0; c < 4; c++) {
        const ca = (c / 4) * TAU + (v.reduced ? 0 : v.t * 0.35);
        s.push().translate(Math.cos(ca) * 24, 3.5, Math.sin(ca) * 24).scale(3.4, 4.8, 3.4);
        r.draw('lowSphere', v.lightHex, { emissive: 0.90 });
        s.pop();
        s.push().translate(Math.cos(ca) * 26.5, 4.2, Math.sin(ca) * 26.5).rotateY(-ca).rotateZ(-0.24).scale(3.6, 1.8, 1.1);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.68 });
        s.pop();
        s.push().translate(Math.cos(ca) * 24, -4.5, Math.sin(ca) * 24).rotateY(ca).scale(1.4, 7.2, 1.4);
        r.draw('twistedRibbon', v.lightHex, { alpha: 0.68, emissive: 0.84, doubleSided: true, depthWrite: false });
        s.pop();
      }
      s.push().translate(0, -8, 0).rotateY(v.reduced ? 0.3 : v.t * 0.9).scale(6.2);
      r.draw('star3d', v.lightHex, { emissive: 0.92 });
      s.pop();
      s.pop();
    }
    s.pop();
  });

  // NEAR (Z = +74): Upper Velvet Valance Swags & Low Stage-Apron Brass Footlight Shells
  forEachVisibleBay(v, 74, 480, 240, 200, (bx) => {
    s.push().translate(bx, -30, 74);
    s.push().rotateZ(Math.PI).scale(125, 34, 22);
    r.draw('arch', '#4b283d', { roughness: 0.48, aniso: 0.65, rim: 0.42 });
    s.pop();
    s.pop();
    // Low footlight shell below floor edge (Y = -608, never blocking platforms)
    s.push().translate(bx, -608, 66);
    s.push().rotateX(-0.5).scale(16, 11, 14);
    r.draw('mushroom', brass, { roughness: 0.26, rim: 0.5 });
    s.pop();
    s.push().translate(0, 10.5, 1.5).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.1);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 8.2, 2.2).scale(2.4, 1.85, 2.4);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * 7.8, 9.6, 1.8).rotateZ(fSide * -0.26).scale(fSide * 4.2, 2.1, 1.1);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.64 });
      s.pop();
    }
    s.push().translate(0, 5, -3).scale(6, 6, 6);
    r.draw('sphere', v.lightHex, { emissive: 0.78 });
    s.pop();
    s.push().translate(0, 1.5, -8).rotateX(Math.PI * 0.5).scale(14, 10, 1.2);
    r.draw('ringedDisc', v.lightHex, { alpha: 0.30, emissive: 0.85, doubleSided: true, depthWrite: false });
    s.pop();
    s.pop();
  });
}

/** Chapter 4 (鲸落图书馆): Sunken Cathedral & Astral Leviathan (Far), Multi-Tiered Book Towers (Mid), Vault Ribs (Near). */
function drawLibraryArchitecture(r, v) {
  const s = r.stack;
  const slateBlue = mixRgb(v.groundRgb, [0.18, 0.34, 0.46], 0.52);
  const walnut = '#5d4756';
  const brass = '#d9b97c';

  // FAR (Z = -360): Sunken Cathedral Rose-Window Nave + Gliding 3D Astral Leviathan Whale!
  forEachVisibleBay(v, -360, 520, 260, 300, (bx, i) => {
    s.push().translate(bx, -530, -360);
    for (const side of [-1, 1]) {
      s.push().translate(side * 210, 180, 0).scale(16, 360, 36);
      r.draw('flutedPillar', slateBlue, { roughness: 0.58, rim: 0.35 });
      s.pop();
    }
    s.push().translate(0, 285, 0).scale(240, 175, 42);
    r.draw('gothicArch', slateBlue, { roughness: 0.54, rim: 0.40 });
    s.pop();
    if (i % 2 === 0) {
      // 3D Cathedral Rose Window
      s.push().translate(0, 285, 8).rotateX(Math.PI / 2).scale(52, 8, 52);
      r.draw('torus', mixRgb(slateBlue, v.mistRgb, 0.35), { roughness: 0.45 });
      s.pop();
      s.push().translate(0, 285, 6).scale(42, 42, 4);
      r.draw('sphere', v.seals > 0 ? v.lightHex : v.spiritHex, { alpha: 0.55, emissive: 0.52, depthWrite: false });
      s.pop();
    }
    s.pop();
  });

  // Majestic Distant 3D Astral Whale gliding silently behind the bookshelves at Z = -305!
  const whaleX = v.left + v.width * 0.52 - v.camera * 0.18 + (v.reduced ? 0 : Math.sin(v.t * 0.25) * 48);
  const whaleY = -215 + (v.reduced ? 0 : Math.sin(v.t * 0.6) * 10);
  const finFlap = v.reduced ? 0.2 : Math.sin(v.t * 1.1) * 0.24;
  s.push().translate(whaleX, whaleY, -305).rotateY(-0.28).rotateZ(v.reduced ? 0.03 : Math.sin(v.t * 0.5) * 0.05);
  s.push().scale(112, 44, 52);
  r.draw('sphere', '#4f829e', { roughness: 0.42, subsurface: 0.45, rim: 0.58, rimColor: v.spiritHex });
  s.pop();
  s.push().translate(-12, -16, 8).scale(86, 26, 40);
  r.draw('sphere', '#bfd8dc', { roughness: 0.52, subsurface: 0.35 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(-10, -20, side * 38).rotateX(side * (0.55 + finFlap)).scale(42, 6, 20);
    r.draw('wing', '#6da3be', { roughness: 0.42, rim: 0.5 });
    s.pop();
    s.push().translate(118, 10, side * 22).rotateY(side * 0.35).rotateZ(0.35).scale(32, 6, 22);
    r.draw('wing', '#7ab2cc', { roughness: 0.42 });
    s.pop();
  }
  s.push().translate(-72, 38, 0).rotateZ(Math.PI * 0.5).scale(14.5, 14.5, 3.2);
  r.draw('crescent3d', '#ffe6a2', { roughness: 0.18, emissive: 0.72 });
  s.pop();
  s.push().translate(-72, 46, 0).rotateY(v.reduced ? 0.2 : v.t * 1.4).scale(6.8);
  r.draw('star3d', '#fff6dc', { emissive: 0.94 });
  s.pop();
  s.push().translate(-84, 6, 36).scale(4.5);
  r.draw('sphere', v.lightHex, { emissive: 0.92 });
  s.pop();
  s.pop();

  // MID (Z = -108): Towering 3D Walnut Bookcase Arches, Colorful 3D Book Clusters, Rolling Ladders & Astrolabes
  const bookPalette = ['#c98b6b', '#5b8fa3', '#8c6d9c', '#c9ae6b', '#5a8f7b'];
  forEachVisibleBay(v, -108, 300, 150, 200, (bx, i) => {
    s.push().translate(bx, -558, -108);

    // Tall 3D Arched Walnut Bookcase Unit
    s.push().translate(0, 145, -18).scale(236, 290, 34);
    r.draw('box', walnut, { roughness: 0.58, rim: 0.30 });
    s.pop();
    s.push().translate(0, 290, -16).scale(122, 62, 38);
    r.draw('arch', '#72586b', { roughness: 0.52 });
    s.pop();

    // 4 Shelves with Recessed Backing & 3D Book-Spine Clusters
    for (let sh = 0; sh < 4; sh++) {
      const sy = 56 + sh * 62;
      s.push().translate(0, sy, -1).scale(216, 6, 36);
      r.draw('box', '#7b5f6e', { roughness: 0.50 });
      s.pop();
      for (let b = -3; b <= 3; b++) {
        const bh = 32 + ((Math.abs(i * 5 + sh * 3 + b * 7)) % 16);
        const col = bookPalette[Math.abs(i + sh + b) % bookPalette.length];
        s.push().translate(b * 27, sy + 3 + bh * 0.5, 4).scale(19, bh, 22);
        r.draw('box', col, { roughness: 0.48, rim: 0.28 });
        s.pop();
      }
    }

    // Warm Brass Reading Candle-Sconces flanking the walnut bookcase pilasters
    for (const side of [-1, 1]) {
      s.push().translate(side * 114, 196, 12);
      s.push().scale(4.6, 2.2, 5.2);
      r.draw('cylinder', brass, { roughness: 0.24 });
      s.pop();
      s.push().translate(0, 4.8, 0.8).scale(1.8, 6.8, 1.8);
      r.draw('cylinder', '#faf0da', { roughness: 0.42 });
      s.pop();
      s.push().translate(0, 9.8, 0.8).scale(1.7, 3.6, 1.7);
      r.draw('cone', v.lightHex, { emissive: 0.94 });
      s.pop();
      s.pop();
    }
    // Angled Rolling Library Ladder on even bays, Standing Celestial Globe & Astrolabe on odd bays
    if (i % 2 === 0) {
      s.push().translate(72, 138, 16).rotateX(-0.16);
      for (const lx of [-11, 11]) {
        s.push().translate(lx, 0, 0).scale(2.4, 265, 2.4);
        r.draw('cylinder', brass, { roughness: 0.28 });
        s.pop();
      }
      for (let rStep = -4; rStep <= 4; rStep++) {
        s.push().translate(0, rStep * 26, 0).scale(22, 2.2, 2.4);
        r.draw('box', '#cbb082', { roughness: 0.34 });
        s.pop();
      }
      s.pop();
    } else {
      const spin = v.reduced ? 0.5 : v.t * 0.45;
      s.push().translate(-84, 28, 18);
      s.push().translate(0, -10, 0).scale(9.5, 16, 9.5);
      r.draw('taperCyl', walnut, { roughness: 0.50 });
      s.pop();
      s.push().translate(0, 8, 0).rotateZ(0.38).rotateX(Math.PI * 0.42).scale(16.5, 16.5, 1.8);
      r.draw('ringedDisc', brass, { roughness: 0.18, emissive: 0.32, aniso: 0.82 });
      s.pop();
      s.push().translate(0, 8, 0).rotateY(spin).scale(11.4, 11.4, 11.4);
      r.draw('sphere', '#5b9db8', { roughness: 0.32, emissive: 0.26, rim: 0.48 });
      s.pop();
      s.push().translate(0, 21.2, 0).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.0);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.push().translate(0, 23.6, 0).rotateY(-spin * 1.4).scale(2.2);
      r.draw('star3d', v.lightHex, { emissive: 0.90 });
      s.pop();
      s.pop();
      s.push().translate(0, 336, 4);
      s.push().translate(0, 18.5, 0).scale(3.6, 3.2, 3.6);
      r.draw('bellDome', '#f4d286', { roughness: 0.18, emissive: 0.54 });
      s.pop();
      for (const aSide of [-1, 1]) {
        s.push().translate(aSide * 16.5, 6.2, 0).rotateZ(aSide * -0.26).scale(aSide * 6.4, 3.2, 1.4);
        r.draw('wing', '#fff4d6', { roughness: 0.22, emissive: 0.62 });
        s.pop();
      }
      s.push().rotateY(spin).rotateX(0.4).scale(19, 19, 2.0);
      r.draw('ringedDisc', brass, { alpha: 0.78, roughness: 0.20, emissive: 0.36, aniso: 0.85, depthWrite: false });
      s.pop();
      s.push().rotateY(-spin * 0.8).rotateZ(0.6).scale(14, 14, 14);
      r.draw('thinTorus', v.spiritHex, { roughness: 0.2, emissive: 0.55 });
      s.pop();
      s.push().rotateY(spin * 1.6).scale(4.2);
      r.draw('star3d', v.lightHex, { emissive: 0.92 });
      s.pop();
      s.pop();
    }

    // Levitating Open Illuminated Spellbook with Winged Knowledge-Wisps & Bioluminescent Jellyfish Reading Lamp!
    const floatBook = v.reduced ? 0 : Math.sin(v.t * 1.6 + i * 1.3) * 6.5;
    s.push().translate(i % 2 === 0 ? -68 : 66, 178 + floatBook, 22).rotateX(0.38).rotateY(i % 2 === 0 ? 0.28 : -0.28);
    for (const pSide of [-1, 1]) {
      const pageFlap = v.reduced ? 0.26 : (0.24 + Math.sin(v.t * 3.4 + i) * 0.12);
      s.push().translate(pSide * 7.5, 0, 0).rotateZ(pSide * -pageFlap).scale(14, 2.2, 11);
      r.draw('softBox', '#f8ecd4', { roughness: 0.38, emissive: 0.28 });
      s.pop();
      s.push().translate(pSide * 4.4, 8.6, 0).rotateZ(pSide * -0.28).scale(pSide * 3.4, 1.7, 1.0);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.76 });
      s.pop();
    }
    s.push().translate(0, 8.2, 0).rotateY(v.reduced ? 0.2 : v.t * 2.0).scale(3.2, 7.6, 3.2);
    r.draw('crystalSpire', v.spiritHex, { emissive: 0.92, roughness: 0.12, aniso: 0.95 });
    s.pop();
    s.pop();
    if (i % 2 !== 0) {
      s.push().translate(-72, 232 - floatBook * 0.7, 20);
      s.push().scale(10.5, 7.5, 10.5);
      r.draw('mushroom', v.spiritHex, { alpha: 0.76, emissive: 0.68, roughness: 0.20, depthWrite: false });
      s.pop();
      s.push().translate(0, 7.2, 0).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      s.push().translate(0, -3.5, 0).scale(4.2, 4.8, 4.2);
      r.draw('lowSphere', v.lightHex, { emissive: 0.94 });
      s.pop();
      for (const jSide of [-1, 1]) {
        s.push().translate(jSide * 8.6, 2.2, 0).rotateZ(jSide * -0.28).scale(jSide * 4.4, 2.2, 1.1);
        r.draw('wing', '#dffaf6', { alpha: 0.82, emissive: 0.74, depthWrite: false });
        s.pop();
        s.push().translate(jSide * 3.8, -11.5, 0).rotateY(v.reduced ? 0.3 : v.t * 1.8 * jSide).scale(1.5, 10.5, 1.5);
        r.draw('twistedRibbon', v.spiritHex, { alpha: 0.62, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      }
      s.pop();
    }

    s.pop();
  });

  // NEAR (Z = +70): Overhead Stone Library Ribbed Vaulting, Drifting Parchment Sheets & Unfurling Star-Chart Scrolls
  forEachVisibleBay(v, 70, 480, 240, 190, (bx, i) => {
    const floatY = v.reduced ? 0 : Math.sin(v.t * 1.2 + i) * 5;
    s.push().translate(bx, -32, 70);
    s.push().scale(484, 11, 20);
    r.draw('box', '#1c313f', { roughness: 0.58 });
    s.pop();
    s.push().translate(85, -24 + floatY, 6).rotateY(0.4 + i).rotateZ(0.24);
    s.push().scale(18, 12, 1.5);
    r.draw('softBox', '#f2e5cb', { roughness: 0.45, emissive: 0.20 });
    s.pop();
    s.push().translate(0, 0, 1.4).scale(2.2);
    r.draw('star3d', '#ffe898', { emissive: 0.90 });
    s.pop();
    s.pop();
    s.push().translate(-78, -22 - floatY * 0.7, 5).rotateZ(0.45).rotateY(v.reduced ? 0.3 : v.t * 0.6 + i);
    s.push().scale(3.6, 18, 2.4);
    r.draw('twistedRibbon', '#f7ebd2', { alpha: 0.78, roughness: 0.34, emissive: 0.32, aniso: 0.76, depthWrite: false });
    s.pop();
    s.push().translate(0, -10.5, 0).scale(1.95, 1.55, 1.95);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.pop();
    s.pop();
  });
}

/** Chapter 5 (钟摆海岸): Leaning Sea-Cliff Clocktower & Lighthouse (Far), Brass Gear Gantries & Piers (Mid), Tide Bollards (Near). */
function drawCoastArchitecture(r, v) {
  const s = r.stack;
  const basalt = mixRgb(v.groundRgb, [0.24, 0.27, 0.36], 0.5);
  const brass = '#d9b578';
  const copper = '#6e8c8e';

  // FAR (Z = -370): Monumental Leaning Sea-Cliff Clocktower + Rotating Escapement Gears + Headland Lighthouse
  forEachVisibleBay(v, -370, 680, 320, 340, (bx, i) => {
    const rot = v.reduced ? 0.2 : v.t * 0.22;
    s.push().translate(bx, -535, -370);
    if (i % 2 === 0) {
      // Leaning Broken Sea-Cliff Clocktower + Giant Exposed 3D Escapement Cogwheels
      s.push().rotateZ(-0.11);
      s.push().translate(0, 165, 0).scale(112, 330, 96);
      r.draw('box', basalt, { roughness: 0.66, rim: 0.34 });
      s.pop();
      s.push().translate(0, 355, 0).scale(126, 86, 108);
      r.draw('gableRoof', copper, { roughness: 0.48, rim: 0.42 });
      s.pop();
      s.push().translate(0, 245, 50).rotateX(Math.PI / 2).scale(46, 6, 46);
      r.draw('thinTorus', brass, { roughness: 0.24, emissive: 0.22 });
      s.pop();
      s.push().translate(64, 210, 24).rotateZ(rot).scale(44, 44, 14);
      r.draw('gear3d', brass, { roughness: 0.28, rim: 0.5 });
      s.pop();
      s.push().translate(-58, 275, 20).rotateZ(-rot * 1.4).scale(32, 32, 12);
      r.draw('gear3d', copper, { roughness: 0.34 });
      s.pop();
      s.pop();
    } else {
      // Distant Basalt Sea Stack + Striped Coastal Lighthouse with Warm Beacon Halo
      s.push().translate(0, 55, 0).scale(165, 110, 120);
      r.draw('cone', basalt, { roughness: 0.72 });
      s.pop();
      s.push().translate(0, 185, 0).scale(28, 175, 28);
      r.draw('taperCyl', '#d8d4c8', { roughness: 0.48, rim: 0.38 });
      s.pop();
      s.push().translate(0, 282, 0).scale(22, 28, 22);
      r.draw('cylinder', v.lightHex, { emissive: 0.92, roughness: 0.15 });
      s.pop();
      s.push().translate(0, 304, 0).scale(28, 22, 28);
      r.draw('cone', copper, { roughness: 0.42 });
      s.pop();
      s.push().translate(0, 322, 2).rotateZ(Math.PI * 0.5).scale(8.2, 8.2, 2.0);
      r.draw('crescent3d', '#ffe6a2', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      for (const lSide of [-1, 1]) {
        s.push().translate(lSide * 16, 314, 2).rotateZ(lSide * -0.28).scale(lSide * 10.5, 5.0, 2.0);
        r.draw('wing', '#fff6e0', { roughness: 0.22, emissive: 0.64 });
        s.pop();
      }
      s.push().translate(0, 330, 2).scale(5.6);
      r.draw('star3d', '#fff8dc', { emissive: 0.94 });
      s.pop();
      r.drawHalo?.(bx, -253, -366, 95, 55, v.lightHex, 0.30 + v.seals * 0.08);
    }
    s.pop();
  });

  // MID (Z = -106): Timber Tide-Pier Pilings, Open Brass Gearwork Gantries & Moored Wooden Rowboats
  forEachVisibleBay(v, -106, 380, 190, 220, (bx, i) => {
    const anyFrozen = v.anyFrozen;
    const gearTurn = v.reduced || anyFrozen ? 0.35 : v.t * 0.65;
    const waveBob = v.reduced ? 0 : Math.sin(v.t * 1.4 + i) * 3.5;

    s.push().translate(bx, -558, -106);
    // Twin Timber Pier Pilings + Brass Clockwork Arch Gantry
    for (const side of [-1, 1]) {
      s.push().translate(side * 145, 130, -6).scale(9.2, 260, 9.2);
      r.draw('cylinder', '#544b48', { roughness: 0.68, rim: 0.28 });
      s.pop();
      s.push().translate(side * 145, 258, -6).scale(12, 8, 12);
      r.draw('cylinder', brass, { roughness: 0.28 });
      s.pop();
    }
    s.push().translate(0, 258, -6).scale(152, 88, 24);
    r.draw('arch', copper, { roughness: 0.40, rim: 0.44 });
    s.pop();
    s.push().translate(0, 340, 8).rotateZ(Math.PI * 0.5).scale(6.8, 6.8, 1.8);
    r.draw('crescent3d', anyFrozen ? '#aef6ff' : '#ffe49c', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    // Coastal Brass Astrolabe Weather-Vane crowning the pier arch
    s.push().translate(0, 356, -4).rotateY(gearTurn * 0.7);
    s.push().scale(1.8, 26, 1.8);
    r.draw('cylinder', brass, { roughness: 0.22 });
    s.pop();
    s.push().translate(0, 6, 0).rotateZ(Math.PI / 2).scale(1.4, 26, 1.4);
    r.draw('cylinder', brass, { roughness: 0.20 });
    s.pop();
    s.push().translate(0, 14, 0).scale(4.6);
    r.draw('star3d', anyFrozen ? '#9ef2f6' : v.lightHex, { emissive: 0.86 });
    s.pop();
    s.pop();
    // Suspended Brass Coastal Sea-Bell + Lunar Tide-Yoke & Seabird Wings chiming gently beneath the pier arch
    s.push().translate(0, 298, -6).rotateZ(v.reduced || anyFrozen ? 0 : Math.sin(v.t * 1.5 + i) * 0.08);
    s.push().translate(0, 9.2, 0).rotateZ(Math.PI * 0.5).scale(4.8, 4.8, 1.5);
    r.draw('crescent3d', anyFrozen ? '#bff8ff' : '#ffe69c', { roughness: 0.18, emissive: anyFrozen ? 0.78 : 0.52 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 10.5, 5.4, 0).rotateZ(bSide * -0.26).scale(bSide * 5.2, 2.4, 1.2);
      r.draw('wing', anyFrozen ? '#dffaff' : '#fff6de', { roughness: 0.22, emissive: anyFrozen ? 0.72 : 0.44 });
      s.pop();
    }
    s.push().scale(11.5, 13.5, 11.5);
    r.draw('bellDome', anyFrozen ? '#9ef2f6' : brass, { roughness: 0.20, emissive: anyFrozen ? 0.42 : 0.18, aniso: 0.72 });
    s.pop();
    s.pop();
    // Meshing 3D Brass & Verdigris Cogwheels (freeze visibly when player freezes pendulums!)
    s.push().translate(-26, 286, 4).rotateZ(gearTurn).scale(24, 24, 9);
    r.draw('gear3d', anyFrozen ? '#9cebf0' : brass, { roughness: 0.24, emissive: anyFrozen ? 0.45 : 0.1 });
    s.pop();
    s.push().translate(22, 272, 6).rotateZ(-gearTurn * 1.33).scale(18, 18, 9);
    r.draw('gear3d', copper, { roughness: 0.30 });
    s.pop();
    // Bioluminescent Tide-Pool Sea-Stars, Pearl-Shell Caps & Tidal Chrono-Quartz Crystal Clusters along pier pilings
    for (const side of [-1, 1]) {
      s.push().translate(side * 141, 14.5, 3.6).scale(4.4, 2.8, 4.4);
      r.draw('bellDome', '#ffe8b8', { roughness: 0.26, emissive: 0.42 });
      s.pop();
      s.push().translate(side * 141, 18, 4).rotateZ(side * 0.42).scale(4.2, 4.2, 1.6);
      r.draw('star3d', side < 0 ? '#ff9e8a' : v.spiritHex, { emissive: 0.78, roughness: 0.24 });
      s.pop();
      s.push().translate(side * 134, 9.5, 8).rotateZ(side * -0.24).scale(3.4, 9.8, 3.4);
      r.draw('crystalSpire', anyFrozen ? '#aef6ff' : '#8ef0d8', { emissive: anyFrozen ? 0.90 : 0.64, roughness: 0.12, aniso: 0.92 });
      s.pop();
    }

    // Moored 3D Wooden Tide Boat with Storm-Lantern Mast & Pennant + Rolling 3D Sea-Foam Wave Crests & Cliff Seabirds!
    for (let wf = -1; wf <= 1; wf++) {
      const foamX = wf * 95 + (v.reduced ? 0 : Math.sin(v.t * 1.6 + i + wf) * 10);
      s.push().translate(foamX, 4 + waveBob * 0.5, -14).scale(38, 5.2, 12);
      r.draw('lowSphere', '#d8eef2', { alpha: 0.55, emissive: 0.32, depthWrite: false });
      s.pop();
    }
    if (i % 2 !== 0) {
      s.push().translate(0, 12 + waveBob, -28).rotateY(0.18).rotateZ(waveBob * 0.015);
      s.push().scale(48, 18, 26);
      r.draw('boatHull', '#7b6352', { roughness: 0.56, rim: 0.35 });
      s.pop();
      s.push().translate(16, 22, 0).scale(1.6, 28, 1.6);
      r.draw('cylinder', '#6b5546', { roughness: 0.52 });
      s.pop();
      s.push().translate(16, 36.5, 0).scale(4.2, 2.8, 4.2);
      r.draw('bellDome', brass, { roughness: 0.22, emissive: 0.28, doubleSided: true });
      s.pop();
      s.push().translate(16, 39.2, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.9);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const mSide of [-1, 1]) {
        s.push().translate(16, 36.2, mSide * 4.2).rotateY(mSide * 0.32).rotateZ(-0.24).scale(3.6, 1.8, 1.0);
        r.draw('wing', '#e8f8fc', { roughness: 0.22, emissive: 0.58 });
        s.pop();
      }
      s.push().translate(16, 33.8, 0).scale(2.8, 3.2, 2.8);
      r.draw('sphere', anyFrozen ? '#aef6ff' : v.lightHex, { emissive: 0.92, roughness: 0.12 });
      s.pop();
      s.push().translate(9.5, 34.5, 0).rotateZ(Math.PI * 0.46).scale(1.8, 11.5, 1.4);
      r.draw('twistedRibbon', v.spiritHex, { alpha: 0.78, emissive: 0.84, doubleSided: true, depthWrite: false });
      s.pop();
      s.pop();
    } else {
      const birdFlap = v.reduced ? 0.25 : Math.sin(v.t * 4.6 + i) * 0.34;
      s.push().translate(35, 326 + waveBob * 1.4, -42).rotateY(-0.25);
      for (const bSide of [-1, 1]) {
        s.push().translate(bSide * 5.2, 0, 0).rotateZ(bSide * (0.22 + birdFlap)).scale(bSide * 9.5, 2.2, 4.2);
        r.draw('wing', '#f2f6f8', { emissive: 0.35, roughness: 0.35 });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  });

  // NEAR (Z = +72): Overhead Bell-Gantry Beam & Lower Pier Mooring Bollards
  forEachVisibleBay(v, 72, 500, 250, 190, (bx, i) => {
    const spin = v.reduced || v.anyFrozen ? 0.2 : v.t * 0.4;
    s.push().translate(bx, -34, 72);
    s.push().scale(504, 11, 20);
    r.draw('box', '#282c3a', { roughness: 0.54 });
    s.pop();
    s.push().translate(0, -14, 6).rotateZ(spin * (i % 2 ? 1 : -1)).scale(15, 15, 8);
    r.draw('gear3d', brass, { roughness: 0.26 });
    s.pop();
    s.push().translate(0, -29.5, 6.5).scale(2.4, 1.95, 2.4);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    for (const gSide of [-1, 1]) {
      s.push().translate(gSide * 19.5, -14, 7.5).rotateZ(gSide * -0.26).scale(gSide * 4.2, 2.1, 1.1);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.64 });
      s.pop();
    }
    s.push().translate(16, -8, 8).rotateZ(0.45).scale(4.6, 4.6, 1.8);
    r.draw('crescent3d', '#ffe29a', { roughness: 0.20, emissive: 0.36 });
    s.pop();
    s.pop();
  });
}

/** Chapter 6 (黎明邮局): Terraced Dawn Town & Grand Post Cupola (Far), Pigeonhole Arcade & Pneumatic Tubes (Mid), Mail Rail (Near). */
function drawPostOfficeArchitecture(r, v) {
  const s = r.stack;
  const sandstone = mixRgb(v.groundRgb, [0.58, 0.46, 0.48], 0.48);
  const terracotta = '#a86c68';
  const copperDome = '#6d998d';
  const brass = '#e6c282';

  // FAR (Z = -355): Terraced Dawn Town Rooftops + Grand Central Post-Office Copper Cupola
  forEachVisibleBay(v, -355, 480, 240, 280, (bx, i) => {
    s.push().translate(bx, -530, -355);
    // Clustered Terraced Townhouses stepping up toward dawn
    for (const [tx, ty, tw, th, dz] of [[-145, 95, 115, 190, 12], [0, 125, 138, 250, -8], [148, 88, 112, 176, 16]]) {
      s.push().translate(tx, ty, dz);
      s.push().scale(tw, th, 78);
      r.draw('box', sandstone, { roughness: 0.62, rim: 0.34 });
      s.pop();
      s.push().translate(0, th * 0.5 + 28, 0).scale(tw + 12, 56, 86);
      r.draw('gableRoof', terracotta, { roughness: 0.50, rim: 0.38 });
      s.pop();
      // Dawn-lit attic dormer window
      s.push().translate(0, th * 0.22, 40).scale(22, 30, 4);
      r.draw('softBox', v.lightHex, { emissive: 0.62 + v.seals * 0.14 });
      s.pop();
      s.pop();
    }
    // Every 2nd bay crowns the central hall with the Grand Copper Post-Office Cupola & Spire!
    if (i % 2 === 0) {
      s.push().translate(0, 290, -10);
      s.push().scale(64, 58, 64);
      r.draw('sphere', copperDome, { roughness: 0.34, rim: 0.52 });
      s.pop();
      s.push().translate(0, 66, 0).scale(12, 42, 12);
      r.draw('cone', brass, { roughness: 0.22, emissive: 0.25 });
      s.pop();
      s.push().translate(0, 92, 4).rotateZ(Math.PI * 0.5).scale(9.2, 9.2, 2.2);
      r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      for (const cSide of [-1, 1]) {
        s.push().translate(cSide * 18, 82, 4).rotateZ(cSide * -0.28).scale(cSide * 11.5, 5.6, 2.2);
        r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.64 });
        s.pop();
      }
      s.push().translate(0, 100, 4).scale(6.4);
      r.draw('star3d', '#fff8dc', { emissive: 0.94 });
      s.pop();
      r.drawHalo?.(bx, -230, -365, 130, 85, v.lightHex, 0.26 + v.seals * 0.12);
      // Soaring 3D White Carrier-Doves carrying Dawn Letters toward the Post Cupola!
      for (const [dIdx, dxOff, dyOff] of [[0, -92, 44], [1, 88, 62]]) {
        const doveFlap = v.reduced ? 0.28 : Math.sin(v.t * 5.2 + dIdx * 1.7 + i) * 0.38;
        const doveDrift = v.reduced ? 0 : Math.sin(v.t * 0.9 + dIdx + i) * 14;
        s.push().translate(dxOff + doveDrift, dyOff, 26).rotateY(dxOff < 0 ? 0.35 : -0.35);
        s.push().scale(6.8, 4.4, 8.6);
        r.draw('sphere', '#fbf6ee', { emissive: 0.36, roughness: 0.34 });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 6.5, 1.5, 0).rotateZ(wSide * (0.24 + doveFlap)).scale(wSide * 10.5, 2.2, 5.0);
          r.draw('wing', '#fffaf2', { emissive: 0.42, roughness: 0.30 });
          s.pop();
        }
        s.push().translate(0, -4.6, 2.2).rotateX(0.32).scale(6.2, 4.2, 1.2);
        r.draw('softBox', v.lightHex, { emissive: 0.72 });
        s.pop();
        s.pop();
      }
      s.pop();
    }
    s.pop();
  });

  // MID (Z = -110): Sandstone Sorting-Hall Arcade, 3D Pigeonhole Letter Walls, Pneumatic Brass Tubes & Postboxes
  forEachVisibleBay(v, -110, 350, 175, 220, (bx, i) => {
    s.push().translate(bx, -558, -110);

    for (const side of [-1, 1]) {
      s.push().translate(side * 155, 148, 0).scale(10.2, 296, 10.2);
      r.draw('flutedPillar', sandstone, { roughness: 0.48, rim: 0.38 });
      s.pop();
    }
    s.push().translate(0, 294, -4).scale(164, 96, 34);
    r.draw('arch', mixRgb(sandstone, [0.88, 0.78, 0.72], 0.24), { roughness: 0.46, rim: 0.40 });
    s.pop();
    // Gilded Winged-Sun Dawn Post Crest crowning the sandstone arch
    s.push().translate(0, 352, 14);
    s.push().translate(0, 8.5, 0.8).rotateZ(Math.PI * 0.5).scale(5.4, 5.4, 1.5);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, -8.2, 0.8).scale(4.6, 3.4, 4.6);
    r.draw('bellDome', '#f6d588', { roughness: 0.20, emissive: 0.52 });
    s.pop();
    s.push().scale(9.2, 9.2, 3.6);
    r.draw('sphere', v.lightHex, { emissive: 0.85, roughness: 0.18 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 15, 1.5, -0.5).rotateZ(side * -0.18).scale(side * 13.5, 4.8, 2.2);
      r.draw('wing', brass, { roughness: 0.22, emissive: 0.28 });
      s.pop();
    }
    s.pop();

    // Overhead Pneumatic Brass Mail-Carrier Tube + Spiraling Golden Mail-Stream Ribbon
    s.push().translate(0, 332, 10).rotateZ(Math.PI / 2).scale(6.5, 352, 6.5);
    r.draw('cylinder', brass, { roughness: 0.22, rim: 0.55 });
    s.pop();
    s.push().translate(0, 332, 16).rotateZ(Math.PI / 2).rotateY(v.reduced ? 0.3 : v.t * 1.6).scale(4.2, 180, 3.2);
    r.draw('twistedRibbon', v.lightHex, { alpha: 0.48, emissive: 0.82, aniso: 0.90, depthWrite: false });
    s.pop();
    for (const rx of [-90, 90]) {
      s.push().translate(rx, 332, 10).rotateZ(Math.PI / 2).scale(9.2, 3.2, 9.2);
      r.draw('torus', '#f4d99b', { roughness: 0.20 });
      s.pop();
    }

    // Recessed Mahogany Pigeonhole Mail-Sorting Rack + Bundled White Letters
    s.push().translate(0, 105, -28);
    s.push().scale(196, 145, 24);
    r.draw('box', '#5c4652', { roughness: 0.58 });
    s.pop();
    for (let row = -1; row <= 1; row++) {
      s.push().translate(0, row * 38, 4).scale(186, 4.5, 26);
      r.draw('box', '#7c5f6c', { roughness: 0.5 });
      s.pop();
      for (let col = -2; col <= 2; col++) {
        if ((Math.abs(i + row + col) % 2) === 0) {
          s.push().translate(col * 34, row * 38 + 10, 8).rotateZ((col % 2) * 0.08).scale(18, 11, 14);
          r.draw('softBox', '#f7ebd4', { roughness: 0.38, emissive: 0.16 });
          s.pop();
        }
      }
    }
    s.pop();

    // Standing Cylindrical Dawn Postbox + Ascending Ribboned Dawn-Letters on even bays, Vintage Postman's Bicycle on odd bays
    if (i % 2 === 0) {
      s.push().translate(-112, 32, 14);
      s.push().scale(13, 58, 13);
      r.draw('cylinder', copperDome, { roughness: 0.38, rim: 0.42 });
      s.pop();
      s.push().translate(0, 30, 0).scale(14.5, 10, 14.5);
      r.draw('sphere', copperDome, { roughness: 0.34 });
      s.pop();
      s.push().translate(0, 39.5, 0).rotateZ(Math.PI * 0.5).scale(4.6, 4.6, 1.4);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.62 });
      s.pop();
      s.push().translate(0, 42.5, 0).scale(2.8);
      r.draw('star3d', '#fff6d8', { emissive: 0.88 });
      s.pop();
      s.push().translate(0, 16, 12.5).scale(10, 3.2, 2);
      r.draw('box', brass, { roughness: 0.22 });
      s.pop();
      const mailU = v.reduced ? 0.38 : (((v.t * 0.26 + Math.abs(i) * 0.31) % 1));
      s.push().translate(Math.sin(mailU * TAU) * 10, 42 + mailU * 96, 6).rotateZ(-0.16 + mailU * 0.3);
      s.push().scale(11.5, 7.6, 1.4);
      r.draw('softBox', '#fff4dc', { alpha: (1 - mailU * 0.55) * 0.92, emissive: 0.62, depthWrite: false });
      s.pop();
      for (const dSide of [-1, 1]) {
        const flap = v.reduced ? 0.22 : 0.22 + Math.sin(v.t * 5.2 + i) * 0.18;
        s.push().translate(dSide * 7.8, 1.8, 0.6).rotateZ(dSide * flap).scale(dSide * 4.4, 2.2, 1.0);
        r.draw('wing', '#fff8e6', { alpha: (1 - mailU * 0.55) * 0.90, emissive: 0.72, depthWrite: false });
        s.pop();
      }
      s.push().translate(0, -5.2, 0.4).scale(1.8, 6.4, 1.2);
      r.draw('twistedRibbon', '#e86f7c', { alpha: (1 - mailU * 0.55) * 0.85, emissive: 0.48, depthWrite: false });
      s.pop();
      s.pop();
      s.pop();
    } else {
      s.push().translate(106, 15, 16).rotateY(-0.22);
      for (const wx of [-16, 16]) {
        s.push().translate(wx, 0, 0).scale(11.5, 11.5, 2.2);
        r.draw('thinTorus', brass, { roughness: 0.22 });
        s.pop();
      }
      s.push().translate(0, 7.5, 0).rotateZ(0.22).scale(26, 2.2, 2.2);
      r.draw('box', copperDome, { roughness: 0.36 });
      s.pop();
      s.push().translate(-11, 15.5, 0).scale(7.5, 2.6, 4.8);
      r.draw('softBox', '#7c5344', { roughness: 0.5 });
      s.pop();
      s.push().translate(10.5, 20.5, 2.8).scale(2.2, 2.0, 2.2);
      r.draw('bellDome', brass, { roughness: 0.18, emissive: 0.38 });
      s.pop();
      s.push().translate(14, 15.5, 0).scale(6.8, 8.6, 8.2);
      r.draw('taperCyl', '#c99b68', { roughness: 0.52 });
      s.pop();
      s.push().translate(14, 17.2, 8.2).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.9);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const bSide of [-1, 1]) {
        s.push().translate(14, 16.5, bSide * 7.8).rotateZ(-0.22).scale(3.4, 1.8, 1.1);
        r.draw('wing', '#fff4dc', { roughness: 0.24, emissive: 0.56 });
        s.pop();
      }
      s.push().translate(14, 21.5, 0).rotateZ(-0.18).scale(7.5, 5.2, 2.2);
      r.draw('softBox', '#fff2d8', { emissive: 0.45 });
      s.pop();
      s.push().translate(-18.5, 12.2, 0).scale(2.4);
      r.draw('star3d', '#fff4c4', { emissive: 0.92 });
      s.pop();
      s.push().translate(19.5, 11.8, 0).scale(1.95, 1.55, 1.95);
      r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.pop();
    }

    s.pop();
  });

  // NEAR (Z = +72): Overhead Brass Mail-Trolley Rail & Gliding Outbound Letter Carrier
  forEachVisibleBay(v, 72, 480, 240, 190, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.4 + i) * 0.07;
    s.push().translate(bx, -34, 72);
    s.push().rotateZ(Math.PI / 2).scale(4.2, 484, 4.2);
    r.draw('cylinder', brass, { roughness: 0.24, rim: 0.5 });
    s.pop();
    s.push().translate(0, -14, 0).rotateZ(sway);
    s.push().translate(0, 8.2, 0).scale(3.6, 2.6, 3.6);
    r.draw('bellDome', '#f6d588', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 11.4, 0).rotateY(v.reduced ? 0.3 : v.t * 2.1 + i).scale(2.6);
    r.draw('star3d', '#ffe898', { emissive: 0.92 });
    s.pop();
    if (!v.reduced) {
      s.push().translate(-13.5, -2.5, 0).rotateZ(Math.PI * 0.5).rotateY(v.t * 2.8 + i).scale(1.5, 9.2, 1.5);
      r.draw('twistedRibbon', '#ffd89a', { alpha: 0.58, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().scale(18, 13, 7);
    r.draw('softBox', '#c4836a', { roughness: 0.44 });
    s.pop();
    s.push().translate(0, 1, 4).scale(14, 9, 2);
    r.draw('softBox', '#fff1d6', { emissive: 0.35 });
    s.pop();
    s.push().translate(0, 1.0, 5.4).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 10.5, 3.5, 4.2).rotateZ(wSide * -0.25).scale(wSide * 4.2, 2.2, 1.1);
      r.draw('wing', '#fff6e2', { emissive: 0.48 });
      s.pop();
    }
    s.pop();
    s.pop();
  });
}

/** Seasonal Festival Stages: 3D Festive Pavilion Colonnade & Draped Lantern Garlands. */
function drawFestivalArchitecture(r, v) {
  const s = r.stack;
  const lacquer = mixRgb(v.accentRgb, [0.68, 0.32, 0.40], 0.45);
  const gold = '#ecc882';

  forEachVisibleBay(v, -290, 520, 260, 280, (bx) => {
    s.push().translate(bx, -525, -290);
    for (const side of [-1, 1]) {
      s.push().translate(side * 165, 130, 0).scale(12, 260, 12);
      r.draw('flutedPillar', lacquer, { roughness: 0.46 });
      s.pop();
    }
    s.push().translate(0, 285, 0).scale(390, 68, 110);
    r.draw('gableRoof', mixRgb(v.groundRgb, lacquer, 0.38), { roughness: 0.48, rim: 0.4 });
    s.pop();
    // Gilded Crescent Roof-Ridge Finials & Eave Chime Bells crowning each Festive Pavilion!
    for (const side of [-1, 1]) {
      s.push().translate(side * 178, 326, 0).rotateZ(side * -0.45).scale(14.5, 14.5, 4.2);
      r.draw('crescent3d', gold, { roughness: 0.20, emissive: 0.38, aniso: 0.80 });
      s.pop();
      s.push().translate(side * 184, 266, 12).scale(6.8, 8.2, 6.8);
      r.draw('bellDome', gold, { roughness: 0.20, emissive: 0.44 });
      s.pop();
    }
    s.push().translate(0, 326, 4).rotateZ(Math.PI * 0.5).scale(11.5, 11.5, 2.6);
    r.draw('crescent3d', '#ffe69c', { emissive: 0.78, roughness: 0.18 });
    s.pop();
    for (const rSide of [-1, 1]) {
      s.push().translate(rSide * 22, 330, 4).rotateZ(rSide * -0.28).scale(rSide * 13.5, 6.8, 2.4);
      r.draw('wing', '#fff4d6', { roughness: 0.22, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(0, 336, 4).scale(9.2);
    r.draw('star3d', v.lightHex, { emissive: 0.88, roughness: 0.16 });
    s.pop();
    s.pop();
  });

  forEachVisibleBay(v, -104, 360, 180, 220, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.4 + i) * 2.5;
    s.push().translate(bx, -558, -104);
    for (const side of [-1, 1]) {
      s.push().translate(side * 150, 10, 0).scale(14.5, 20, 14.5);
      r.draw('cylinder', '#7d6968', { roughness: 0.54 });
      s.pop();
      s.push().translate(side * 150, 145, 0).scale(9.5, 290, 9.5);
      r.draw('flutedPillar', lacquer, { roughness: 0.42, rim: 0.44 });
      s.pop();
    }
    s.push().translate(0, 288, 0).scale(158, 72, 26);
    r.draw('arch', gold, { roughness: 0.28, rim: 0.5 });
    s.pop();
    for (const lx of [-68, 0, 68]) {
      s.push().translate(lx + sway * 0.2, 256 - (lx === 0 ? 12 : 0), 8);
      s.push().translate(0, 9.2, 0).scale(10.5, 5.2, 10.5);
      r.draw('bellDome', gold, { roughness: 0.20, emissive: 0.28, aniso: 0.72 });
      s.pop();
      s.push().translate(0, 13.6, 1.2).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.1);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const lSide of [-1, 1]) {
        s.push().translate(lSide * 10.8, 2.4, 0.8).rotateZ(lSide * -0.28).scale(lSide * 4.4, 2.2, 1.1);
        r.draw('wing', '#ffeab4', { roughness: 0.22, emissive: 0.62 });
        s.pop();
      }
      s.push().scale(9.5, 12.5, 9.5);
      r.draw('sphere', lx === 0 ? v.lightHex : v.accentHex, { emissive: 0.76, roughness: 0.22 });
      s.pop();
      s.push().translate(0, -16.5, 0).scale(2.4, 9.2, 1.8);
      r.draw('twistedRibbon', gold, { roughness: 0.28, emissive: 0.34 });
      s.pop();
      s.pop();
    }
    // Festive Lacquered Gift-Tea Stall Table + Astrolabe Tea-Carpet on even bays
    if (i % 2 === 0) {
      s.push().translate(0, 2.2, -16).rotateX(Math.PI * 0.5).rotateZ(v.reduced ? 0.2 : v.t * 0.35).scale(56, 22, 1.4);
      r.draw('ringedDisc', gold, { alpha: 0.38, emissive: 0.72, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 18, -16);
      s.push().scale(82, 24, 24);
      r.draw('softBox', '#6e4758', { roughness: 0.52 });
      s.pop();
      s.push().translate(0, 12.5, 0).scale(86, 3.2, 26);
      r.draw('softBox', '#f4dcb0', { roughness: 0.34 });
      s.pop();
      for (const tx of [-20, 18]) {
        s.push().translate(tx, 16.5, 2).scale(8.5, 4.2, 8.5);
        r.draw('cylinder', tx < 0 ? v.accentHex : gold, { roughness: 0.32, emissive: 0.2 });
        s.pop();
      }
      s.push().translate(0, 18.8, 3.2).scale(6.4, 4.2, 6.4);
      r.draw('bellDome', gold, { roughness: 0.20, emissive: 0.42, doubleSided: true });
      s.pop();
      s.push().translate(0, 21.4, 3.2).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      for (const tSide of [-1, 1]) {
        s.push().translate(tSide * 5.2, 20.6, 3.2).rotateZ(tSide * -0.26).scale(tSide * 3.2, 1.6, 1.0);
        r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.62 });
        s.pop();
      }
      s.push().translate(0, 22.8, 3.2).rotateY(v.reduced ? 0.2 : v.t * 1.6).scale(3.2);
      r.draw('star3d', v.lightHex, { emissive: 0.92 });
      s.pop();
      s.pop();
    }
    // Gently ascending warm 3D Festival Sky-Lanterns with gilded clamshell caps, wish-wings & trailing ribbons!
    const skyU = v.reduced ? 0.35 : (((v.t * 0.14 + Math.abs(i) * 0.29) % 1));
    s.push().translate((i % 2 === 0 ? -48 : 52) + sway * 0.8, 295 + skyU * 145, -62);
    s.push().translate(0, 9.8, 0).scale(6.6, 3.2, 6.6);
    r.draw('bellDome', gold, { alpha: (1 - skyU * 0.55) * 0.92, roughness: 0.22, emissive: 0.34 });
    s.pop();
    s.push().translate(0, 12.6, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
    r.draw('crescent3d', '#ffe8a4', { alpha: (1 - skyU * 0.55) * 0.90, roughness: 0.18, emissive: 0.72, depthWrite: false });
    s.pop();
    s.push().translate(0, 14.4, 0).rotateY(v.reduced ? 0.2 : v.t * 2.2 + i).scale(2.2);
    r.draw('star3d', '#fff4c4', { alpha: (1 - skyU * 0.55) * 0.92, emissive: 0.92, depthWrite: false });
    s.pop();
    for (const kSide of [-1, 1]) {
      const kFlap = v.reduced ? 0.22 : 0.22 + Math.sin(v.t * 3.8 + i) * 0.14;
      s.push().translate(kSide * 9.6, 2.2, 0).rotateZ(kSide * kFlap).scale(kSide * 4.2, 2.1, 1.1);
      r.draw('wing', '#fff4dc', { alpha: (1 - skyU * 0.55) * 0.88, emissive: 0.72, depthWrite: false });
      s.pop();
    }
    s.push().scale(8.2, 11.2, 8.2);
    r.draw('sphere', v.lightHex, { alpha: (1 - skyU * 0.55) * 0.9, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, -9.2, 0).scale(5.4, 2.0, 5.4);
    r.draw('cylinder', gold, { roughness: 0.28 });
    s.pop();
    s.push().translate(0, -11.4, 0).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#f6d588', { alpha: (1 - skyU * 0.55) * 0.90, roughness: 0.18, emissive: 0.66, depthWrite: false });
    s.pop();
    s.push().translate(0, -15.4, 0).rotateY(v.reduced ? 0.2 : v.t * 1.8 + i).scale(1.6, 8.4, 1.6);
    r.draw('twistedRibbon', gold, { alpha: (1 - skyU * 0.55) * 0.84, emissive: 0.64, depthWrite: false });
    s.pop();
    s.pop();
    s.pop();
  });
}

/** Fluffy 3D Storybook Pastel Sky Clouds & Warm Fairy String-Lights across all chapters & festivals! */
function drawCuteStorybookSkyAndGarlands(r, v) {
  const s = r.stack;
  const cloudTint = mixRgb(v.mistRgb, [1.0, 0.96, 0.94], 0.58);
  forEachVisibleBay(v, -385, 520, 210, 320, (bx, i) => {
    const drift = v.reduced ? 0 : Math.sin(v.t * 0.35 + i * 1.4) * 16;
    const cy = -112 - ((Math.abs(i * 37)) % 76);
    s.push().translate(bx + drift, cy, -385);
    for (const [ox, oy, oz, rx, ry, rz] of [
      [-28, -4, 0, 26, 17, 18],
      [0, 5, 4, 34, 23, 22],
      [29, -3, -2, 24, 16, 17],
    ]) {
      s.push().translate(ox, oy, oz).scale(rx, ry, rz);
      r.draw('sphere', cloudTint, { alpha: 0.42, roughness: 0.62, subsurface: 0.55, emissive: 0.18, depthWrite: false });
      s.pop();
    }
    if (((i % 2) + 2) % 2 === 0) {
      s.push().translate(18, 22, 8).rotateZ(v.reduced ? 0.2 : v.t * 0.8 + i).scale(4.8);
      r.draw('star3d', v.lightHex, { alpha: 0.72, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    // Chapter-Signature High-Sky Celestial Wonders nestled among every 3rd cloud bay!
    if (Math.abs(i) % 3 === 1) {
      s.push().translate(-42, 34, -12);
      if (v.mode === 'story' && v.chapterIndex === 0) {
        s.push().rotateZ(v.reduced ? 0.2 : v.t * 0.28).scale(13.5, 13.5, 2.0);
        r.draw('thinTorus', '#f6dc9b', { alpha: 0.78, emissive: 0.86, depthWrite: false });
        s.pop();
        s.push().translate(0, 13.2, 0.8).scale(3.4, 2.2, 3.4);
        r.draw('bellDome', '#f6d588', { alpha: 0.84, emissive: 0.82, depthWrite: false });
        s.pop();
        for (const sSide of [-1, 1]) {
          s.push().translate(sSide * 13.8, 3.2, 1.0).rotateZ(sSide * -0.26).scale(sSide * 4.6, 2.2, 1.2);
          r.draw('wing', '#fff6de', { alpha: 0.86, emissive: 0.88, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 10.5, 0).rotateZ(Math.PI * 0.5).scale(4.6, 4.6, 1.4);
        r.draw('crescent3d', '#ffe8a2', { alpha: 0.84, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().scale(4.6);
        r.draw('star3d', '#fff4cc', { alpha: 0.88, emissive: 0.92, depthWrite: false });
        s.pop();
      } else if (v.mode === 'story' && v.chapterIndex === 1) {
        s.push().rotateX(Math.PI * 0.48).rotateZ(v.reduced ? 0.2 : -v.t * 0.42).scale(12.2, 12.2, 1.4);
        r.draw('ringedDisc', '#b8fae2', { alpha: 0.54, emissive: 0.86, doubleSided: true, depthWrite: false });
        s.pop();
        for (const gSide of [-1, 1]) {
          s.push().translate(gSide * 7.4, -1.2, 0.8).rotateZ(gSide * -0.28).scale(gSide * 4.6, 2.2, 1.2);
          r.draw('wing', '#c8fae4', { alpha: 0.84, emissive: 0.86, depthWrite: false });
          s.pop();
        }
        s.push().rotateY(v.reduced ? 0.3 : v.t * 0.75).scale(5.2, 13.8, 5.2);
        r.draw('crystalSpire', '#a8fae0', { alpha: 0.80, emissive: 0.88, aniso: 0.96, depthWrite: false });
        s.pop();
      } else if (v.mode === 'story' && v.chapterIndex === 2) {
        s.push().rotateZ(0.36).scale(17, 17, 4.6);
        r.draw('crescent3d', '#ffe8a8', { alpha: 0.88, emissive: 0.90, aniso: 0.78, depthWrite: false });
        s.pop();
        s.push().translate(-3.5, 4.2, 2.2).rotateZ(v.reduced ? 0.2 : v.t * 1.2).scale(3.4);
        r.draw('star3d', '#fff4cc', { alpha: 0.90, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const mSide of [-1, 1]) {
          s.push().translate(mSide * 12.5, 3.6, 1.4).rotateZ(mSide * -0.26).scale(mSide * 4.4, 2.1, 1.2);
          r.draw('wing', '#f2dcff', { alpha: 0.82, emissive: 0.86, depthWrite: false });
          s.pop();
        }
        s.push().translate(9.5, -6.5, 1.2).rotateZ(-0.42).scale(2.6, 14.5, 2.0);
        r.draw('twistedRibbon', '#e2c8ff', { alpha: 0.68, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      } else if (v.mode === 'story' && v.chapterIndex === 3) {
        s.push().scale(11.5, 8.8, 11.5);
        r.draw('bellDome', v.spiritHex, { alpha: 0.72, emissive: 0.82, aniso: 0.95, depthWrite: false });
        s.pop();
        s.push().translate(0, 10.6, 0.8).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
        r.draw('crescent3d', '#ffe8a2', { alpha: 0.86, emissive: 0.90, depthWrite: false });
        s.pop();
        for (const lSide of [-1, 1]) {
          s.push().translate(lSide * 10.8, 2.4, 0.8).rotateZ(lSide * -0.26).scale(lSide * 4.4, 2.1, 1.2);
          r.draw('wing', '#fff6de', { alpha: 0.84, emissive: 0.86, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 8.2, 0).rotateY(v.reduced ? 0.3 : v.t * 1.4).scale(3.6);
        r.draw('star3d', '#fff4cc', { alpha: 0.88, emissive: 0.92, depthWrite: false });
        s.pop();
      } else if (v.mode === 'story' && v.chapterIndex === 4) {
        s.push().rotateZ(v.reduced ? 0.3 : v.t * 0.35).scale(16, 16, 2.2);
        r.draw('ringedDisc', '#f2cf88', { alpha: 0.78, emissive: 0.84, aniso: 0.85, depthWrite: false });
        s.pop();
        s.push().translate(0, 11.8, 1.2).rotateZ(Math.PI * 0.5).scale(4.4, 4.4, 1.3);
        r.draw('crescent3d', '#ffe69c', { alpha: 0.86, emissive: 0.90, depthWrite: false });
        s.pop();
        for (const cSide of [-1, 1]) {
          s.push().translate(cSide * 13.6, 2.8, 1.2).rotateZ(cSide * -0.25).scale(cSide * 4.8, 2.2, 1.3);
          r.draw('wing', '#fff8e8', { alpha: 0.84, emissive: 0.88, depthWrite: false });
          s.pop();
        }
        s.push().rotateZ(v.reduced ? -0.2 : -v.t * 0.7).scale(4.8);
        r.draw('star3d', '#fff6dc', { alpha: 0.90, emissive: 0.94, depthWrite: false });
        s.pop();
      } else if (v.mode === 'story' && v.chapterIndex === 5) {
        s.push().scale(17.5, 17.5, 1.8);
        r.draw('ringedDisc', '#ffebb4', { alpha: 0.68, emissive: 0.92, aniso: 0.88, depthWrite: false });
        s.pop();
        s.push().translate(0, 13.6, 1.6).rotateZ(Math.PI * 0.5).scale(4.8, 4.8, 1.4);
        r.draw('crescent3d', '#ffe8a2', { alpha: 0.88, emissive: 0.92, depthWrite: false });
        s.pop();
        s.push().translate(0, 17.2, 1.8).rotateZ(v.reduced ? 0.3 : v.t * 1.1).scale(3.6);
        r.draw('star3d', '#fff8e6', { alpha: 0.92, emissive: 0.96, depthWrite: false });
        s.pop();
        s.push().scale(12, 12, 4);
        r.draw('sphere', '#ffdf94', { alpha: 0.86, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const dSide of [-1, 1]) {
          s.push().translate(dSide * 14.5, 6.2, 1.5).rotateZ(dSide * -0.28).scale(dSide * 5.2, 2.4, 1.6);
          r.draw('wing', '#fffaf0', { alpha: 0.84, emissive: 0.88, depthWrite: false });
          s.pop();
        }
      }
      s.pop();
    }
    s.pop();
  });

  // Cozy Brass-Socketed Fairy Bulb Garland strung gently across the midground colonnade (Z = -102)
  forEachVisibleBay(v, -102, 360, 180, 220, (bx, i) => {
    const sway = v.reduced ? 0 : Math.sin(v.t * 1.5 + i) * 1.4;
    for (let b = -2; b <= 2; b++) {
      const u = b / 2;
      const sag = (1 - u * u) * 16;
      const bulbCol = (Math.abs(i + b) % 3 === 0) ? '#ffb8c9' : (Math.abs(i + b) % 2 === 0 ? v.lightHex : v.spiritHex);
      const gx = bx + b * 62;
      const gy = -238 - sag + sway * 0.4;
      if (b === 0) {
        s.push().translate(gx, gy + 7.2, -102).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.0);
        r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.62 });
        s.pop();
        s.push().translate(gx, gy + 4.8, -102).scale(4.6, 2.4, 4.6);
        r.draw('bellDome', '#f2cf88', { roughness: 0.22, emissive: 0.34 });
        s.pop();
        for (const gSide of [-1, 1]) {
          s.push().translate(gx + gSide * 5.8, gy + 5.8, -102).rotateZ(gSide * -0.26).scale(gSide * 3.4, 1.65, 0.95);
          r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.62 });
          s.pop();
        }
        s.push().translate(gx, gy - 5.6, -102).rotateY(v.reduced ? 0.2 : v.t * 1.4 + i).scale(1.25, 3.6, 1.25);
        r.draw('twistedRibbon', v.lightHex, { alpha: 0.82, emissive: 0.68, depthWrite: false });
        s.pop();
      } else if (Math.abs(b) === 2) {
        s.push().translate(gx, gy + 5.6, -102).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.85);
        r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.58 });
        s.pop();
      }
      s.push().translate(gx, gy + 3.6, -102).scale(1.9, 1.8, 1.9);
      r.draw('cylinder', '#dfb978', { roughness: 0.24 });
      s.pop();
      s.push().translate(gx, gy, -102).scale(3.6, 4.4, 3.6);
      r.draw('lowSphere', bulbCol, { alpha: 0.88, emissive: 0.88, roughness: 0.16 });
      s.pop();
    }
  });
}

const CHAPTER_BUILDERS = [
  drawStationArchitecture,
  drawGreenhouseArchitecture,
  drawTheatreArchitecture,
  drawLibraryArchitecture,
  drawCoastArchitecture,
  drawPostOfficeArchitecture,
];

/**
 * Render multi-plane 3D Far / Mid / Near architectural scenery for the current chapter or festival.
 */
export function draw3DChapterArchitecture(r, game, time = 0, cameraState = {}) {
  if (!r || !game || !game.level) return;
  const reduced = Boolean(game.options?.reducedMotion);
  const theme = game.level.theme || {};
  const litSeals = (game.lanterns || []).filter(l => l?.lit).length;
  const anyFrozen = (game.hazards || []).some(h => h?.frozen > 0);

  const view = {
    left: finite(cameraState.left, finite(game.camera, 0)),
    width: Math.max(320, finite(cameraState.width, finite(game.viewWidth, 960))),
    camera: finite(game.camera, 0),
    worldWidth: Math.max(960, finite(game.level.width, 2200)),
    camDist: Math.max(260, finite(cameraState.camDist, 760)),
    yawBias: finite(cameraState.yawBias, 0),
    pitchBias: finite(cameraState.pitchBias, 24),
    t: reduced ? 0 : finite(time, 0),
    reduced,
    mode: game.mode || 'story',
    chapterIndex: clamp(game.chapterIndex | 0, 0, CHAPTER_BUILDERS.length - 1),
    seals: clamp(litSeals, 0, 2),
    anyFrozen,
    lightHex: theme.light || '#f5d293',
    spiritHex: theme.spirit || '#a2ead9',
    accentHex: theme.accent || '#d4a8d8',
    groundRgb: parseHexColor(theme.ground, [0.20, 0.28, 0.32]),
    mistRgb: parseHexColor(theme.mist, [0.55, 0.68, 0.66]),
    edgeRgb: parseHexColor(theme.edge, [0.56, 0.68, 0.56]),
    spiritRgb: parseHexColor(theme.spirit, [0.64, 0.92, 0.85]),
    accentRgb: parseHexColor(theme.accent, [0.80, 0.66, 0.84]),
  };

  drawCuteStorybookSkyAndGarlands(r, view);

  if (game.mode === 'festival') {
    drawFestivalArchitecture(r, view);
    return;
  }
  const idx = clamp(game.chapterIndex | 0, 0, CHAPTER_BUILDERS.length - 1);
  CHAPTER_BUILDERS[idx](r, view);
}

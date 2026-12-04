// 3D Stereoscopic Cosmic Starlight Space & Cute-Danger Arena Renderer for 《头盖骨 · 再活一局》 (ArenaGame).
// - Dreamy Deep-Sapphire & Pastel Aurora Nebula Cosmos, Grand Celestial Astrolabe Observatory,
//   Deep-Space 3D Ringed Planets, Chibi Toy Rockets, Solar-Winged Satellites & Starlight Crystals.
// - Adorable 2-head-tall Chibi Mascot Heroes (Crown Cutie, Star Witch, Peach Bunny Rogue).
// - Unmistakable High-Visibility Cute-Danger Hazards: Red-Eyed Chibi Skulls, Winged Fuse-Bombs,
//   Spiked Naval-Mine Slimes, Skull-Staff Bomb Mages, Red TNT-Barrel Chargers & 3-Stage Skull-Bomb Bosses!
// - Zero blue diamonds (`gem`): XP drops are sunny 3D Golden Stars (`star3d`) & heals are Pink Hearts (`heart3d`).

import {
  createDioramaRenderer,
  buildArenaOrbitViewProj,
  buildShowcaseViewProj,
  projectWorldToViewport,
  drawParticleBatch,
} from './webgl-3d-core.js';

const TAU = Math.PI * 2;
const HALF_PI = Math.PI * 0.5;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);
function shortestAngleDelta(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

let sharedArenaRenderer = null;
function getArena3DRenderer() {
  if (sharedArenaRenderer && !sharedArenaRenderer.isLost()) return sharedArenaRenderer;
  sharedArenaRenderer = createDioramaRenderer();
  return sharedArenaRenderer;
}

/** Draw unmistakable +Z-Upright 3D Damaging Enemy Projectile (Lit Fuse-Bomb or Boss Horned Skull-Bomb). */
export function draw3DArenaEnemyShot(r, b, animT = 0, reduced = false) {
  const s = r.stack;
  const rad = Math.max(6.4, finite(b.r, 6) * 1.18);
  const spin = reduced ? 0.3 : animT * 5.8;
  const vx = finite(b.vx, 0), vy = finite(b.vy, 0);
  const shotYaw = Math.hypot(vx, vy) > 4 ? Math.atan2(vx, vy) : 0;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(b.x, -b.y, 2, rad * 2.8, rad * 2.8, '#ff3b4e', 0.38);
  }

  s.push().translate(b.x, -b.y, 14);
  // Crisp XY-plane crimson danger ring + boss `ringedDisc` warning aura under projectile
  if (b.boss) {
    s.push().translate(0, 0, -12.8).rotateZ(-spin * 0.4).rotateX(HALF_PI).scale(rad * 1.56, 1.8, rad * 1.56);
    r.draw('ringedDisc', '#ff3b4e', { alpha: 0.38, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 0, -12.5).rotateX(HALF_PI).scale(rad * 1.48, 2.6, rad * 1.48);
  r.draw('thinTorus', '#ff334b', { alpha: 0.84, emissive: 0.92, depthWrite: false });
  s.pop();

  if (b.boss) {
    // Upright (+Z) 3D Horned Crimson-Eyed Ivory Skull-Bomb facing travel vector!
    s.push().rotateX(HALF_PI).rotateY(shotYaw + Math.sin(spin * 0.5) * 0.22);
    s.push().scale(rad * 1.28, rad * 1.24, rad * 1.20);
    r.draw('head', '#fff6e8', { roughness: 0.24, emissive: 0.32, rim: 0.62, rimColor: '#ff334b' });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * rad * 1.18, rad * 0.15, -rad * 0.15).rotateZ(side * 0.28).scale(side * rad * 0.75, rad * 0.42, rad * 0.32);
      r.draw('wing', '#ff4757', { emissive: 0.76, roughness: 0.28 });
      s.pop();
      s.push().translate(side * rad * 0.86, rad * 0.78, 0).rotateZ(side * -0.45).scale(2.4, 5.6, 2.4);
      r.draw('cone', '#ff3b4e', { emissive: 0.80 });
      s.pop();
      s.push().translate(side * rad * 0.44, rad * 0.12, rad * 1.06).scale(2.3, 2.5, 1.3);
      r.draw('lowSphere', '#ff1f3d', { emissive: 0.99 });
      s.pop();
    }
    s.push().translate(0, rad * 0.98, 0).scale(rad * 0.92, 1.4, rad * 0.92);
    r.draw('thinTorus', '#ffd468', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    s.push().translate(0, rad * 1.14, 0.2).scale(rad * 0.42, 2.4, rad * 0.42);
    r.draw('bellDome', '#ffd452', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(0, rad * 0.72, rad * 1.08).rotateZ(HALF_PI).scale(rad * 0.48, rad * 0.48, 1.0);
    r.draw('crescent3d', '#ffe27a', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(0, rad * 1.42, 0).rotateY(spin).scale(4.6);
    r.draw('star3d', '#ffe855', { emissive: 0.99 });
    s.pop();
    s.pop();
  } else {
    // Upright (+Z) 3D Sizzling Glossy Black-Red Cartoon Fuse-Bomb + Ember Gyro-Disc!
    s.push().rotateX(HALF_PI).rotateY(shotYaw).rotateZ(Math.sin(spin) * 0.18);
    s.push().scale(rad * 1.22, rad * 1.22, rad * 1.22);
    r.draw('sphere', '#231c30', { roughness: 0.20, emissive: 0.08, rim: 0.68, rimColor: '#ff4757' });
    s.pop();
    s.push().rotateY(-spin * 0.6).scale(rad * 1.48, 1.2, rad * 1.48);
    r.draw('ringedDisc', '#ff8c42', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    // Horizontal red danger equator band + twin spinning lunar danger clasps & bat-wings
    s.push().scale(rad * 1.25, 2.6, rad * 1.25);
    r.draw('thinTorus', '#ff4757', { emissive: 0.78, roughness: 0.2 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().rotateY(spin * 0.8).translate(cSide * rad * 1.26, 0, 0).rotateZ(cSide * HALF_PI).scale(rad * 0.48, rad * 0.48, 0.9);
      r.draw('crescent3d', '#ffd468', { roughness: 0.16, emissive: 0.88 });
      s.pop();
      s.push().translate(cSide * rad * 1.18, rad * 0.18, -rad * 0.12).rotateZ(cSide * (0.26 + Math.sin(spin * 1.6) * 0.24)).scale(cSide * rad * 0.62, rad * 0.34, rad * 0.24);
      r.draw('wing', '#ff6b7e', { roughness: 0.28, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(0, rad * 1.15, 0).scale(rad * 0.45, 3.2, rad * 0.45);
    r.draw('cylinder', '#f0c46c', { roughness: 0.20 });
    s.pop();
    s.push().translate(0, rad * 1.32, 0).scale(rad * 0.48, 2.2, rad * 0.48);
    r.draw('bellDome', '#ffd868', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(2.0, rad * 1.65, 0).rotateY(spin).scale(4.5);
    r.draw('star3d', '#ffe855', { emissive: 0.99 });
    s.pop();
    s.pop();
  }
  s.pop();
  // Directional fiery spark wake pearls & sizzling helical ember ribbon behind moving enemy bombs
  if (!reduced && (Math.abs(vx) + Math.abs(vy) > 8)) {
    const trailAng = Math.atan2(vy, vx);
    s.push().translate(b.x - vx * 0.022, -(b.y - vy * 0.022), 13.5).rotateZ(-trailAng - HALF_PI).scale(b.boss ? 3.2 : 2.3, b.boss ? 12.5 : 9.2, b.boss ? 3.2 : 2.3);
    r.draw('twistedRibbon', b.boss ? '#ff3b4e' : '#ff8c42', { alpha: 0.66, emissive: 0.95, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(b.x - vx * 0.016, -(b.y - vy * 0.016), 14.2).rotateZ(-trailAng).scale(b.boss ? 4.2 : 3.2, b.boss ? 4.2 : 3.2, 1.1);
    r.draw('crescent3d', '#ffe278', { alpha: 0.86, emissive: 0.94, depthWrite: false });
    s.pop();
    for (const [ti, sc, col] of [[1, 2.6, '#ffb347'], [2, 1.7, '#ff5263']]) {
      const tx = b.x - vx * 0.018 * ti;
      const ty = b.y - vy * 0.018 * ti;
      s.push().translate(tx, -ty, 13).scale(sc);
      r.draw('lowSphere', col, { alpha: 0.78 - ti * 0.22, emissive: 0.94, depthWrite: false });
      s.pop();
    }
  }
}

/**
 * Draw +Z-Upright 3D Interactive Astral Shrine standing perpendicular to the XY cosmic plane.
 * Strictly uses ZERO `gem` and ZERO `head` meshes!
 */
export function draw3DAstralShrine(r, shrine, animT = 0, reduced = false) {
  const s = r.stack;
  const kind = shrine.kind || 'frenzy';
  const coreCol = kind === 'radiance' ? '#7ef2c8' : kind === 'wealth' ? '#7ee4ff' : '#ffb347';
  const accentCol = kind === 'radiance' ? '#ff7aa8' : kind === 'wealth' ? '#ffe278' : '#ffe680';
  const rad = Math.max(36, finite(shrine.r, 44));
  const charge = clamp(finite(shrine.charge, 0), 0, 1);
  const spin = reduced ? 0.4 : animT * 1.8;
  const bob = reduced ? 0 : Math.sin(animT * 3.2 + finite(shrine.id, 0)) * 3.4;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(shrine.x, -shrine.y, 0.8, rad * 1.32, rad * 1.32, coreCol, 0.34 + charge * 0.35);
  }

  s.push().translate(shrine.x, -shrine.y, 1.2);
  // Outer capture zone ring + Runic Sanctuary Floor Seal lying flat on the XY cosmic plane
  s.push().translate(0, 0, -0.4).rotateZ(-spin * 0.25).rotateX(HALF_PI).scale(rad * 0.92, 1.6, rad * 0.92);
  r.draw('ringedDisc', coreCol, { alpha: 0.22 + charge * 0.24, emissive: 0.86, aniso: 1.0, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateZ(spin * 0.35).rotateX(HALF_PI).scale(rad, 3.0, rad);
  r.draw('thinTorus', coreCol, { alpha: 0.58 + charge * 0.36, emissive: 0.88, depthWrite: false });
  s.pop();
  if (charge > 0.02) {
    const innerR = rad * (0.35 + charge * 0.62);
    s.push().translate(0, 0, 1.0).rotateZ(-spin * 0.9).rotateX(HALF_PI).scale(innerR, 3.8, innerR);
    r.draw('thinTorus', '#ffffff', { alpha: 0.48 + charge * 0.45, emissive: 0.98, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, 4.0 + charge * 30).rotateZ(spin * 1.4).rotateX(HALF_PI).scale(innerR * 0.88, 1.8, innerR * 0.88);
    r.draw('ringedDisc', '#ffffff', { alpha: 0.24 + charge * 0.36, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, 22 + charge * 18).rotateX(HALF_PI).scale(12 + charge * 16, 26 + charge * 38, 12 + charge * 16);
    r.draw('cone', coreCol, { alpha: 0.16 + charge * 0.28, emissive: 0.92, depthWrite: false });
    s.pop();
  }

  // 3D Sculpted Crystal Astrolabe Pedestal standing strictly perpendicular (+Z) to XY plane
  s.push().translate(0, 0, 6.5).rotateX(HALF_PI);
  s.push().translate(0, -4.5, 0).scale(15.5, 3.6, 15.5);
  r.draw('cylinder', '#1d2d6b', { roughness: 0.28, rim: 0.55, rimColor: coreCol });
  s.pop();
  s.push().translate(0, -2.2, 0).scale(16.2, 1.8, 16.2);
  r.draw('torus', '#f5c96b', { roughness: 0.20, emissive: 0.35 });
  s.pop();
  for (let cb = 0; cb < 4; cb++) {
    const ca = (cb / 4) * TAU;
    s.push().rotateY(ca).translate(15.2, -0.6, 0);
    s.push().scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 1.4, 0).rotateZ(HALF_PI).scale(1.9, 1.9, 0.75);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.16, emissive: 0.78 });
    s.pop();
    s.pop();
  }
  s.push().translate(0, 5.2, 0).scale(6.8, 14.5, 6.8);
  r.draw('flutedPillar', '#dce8ff', { roughness: 0.24, rim: 0.52 });
  s.pop();
  s.push().translate(0, 12.8, 0).rotateX(HALF_PI).rotateZ(spin * 0.7).scale(9.6, 9.6, 1.1);
  r.draw('ringedDisc', '#ffe8a8', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  // R026: 4 Orbiting Hexagonal `crystalSpire` Obelisk Pylons + Lunar Crescent & Apex Star Finials around Astral Shrine
  for (let pk = 0; pk < 4; pk++) {
    const pa = (pk / 4) * TAU + spin * 0.45;
    s.push().rotateY(pa).translate(17.5, 3.8 + Math.sin(spin + pk) * 1.6, 0);
    s.push().scale(3.2, 8.2, 3.2);
    r.draw('crystalSpire', '#dceeff', { roughness: 0.14, emissive: 0.48, aniso: 0.95 });
    s.pop();
    s.push().translate(0, 3.2, 0).scale(3.6, 2.2, 3.6);
    r.draw('bellDome', accentCol, { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(2.8, 2.4, 0).rotateZ(-0.26).scale(3.2, 1.6, 1.0);
    r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 4.6, 0).scale(2.4, 3.2, 2.4);
    r.draw('cone', '#dceeff', { roughness: 0.14, emissive: 0.56 });
    s.pop();
    s.push().translate(0, 6.4, 0).scale(1.2);
    r.draw('lowSphere', accentCol, { emissive: 0.96 });
    s.pop();
    s.push().translate(0, 7.9, 0).rotateZ(HALF_PI).scale(1.85, 1.85, 0.85);
    r.draw('crescent3d', accentCol, { roughness: 0.14, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 9.4, 0).rotateY(spin * 2).scale(1.35);
    r.draw('star3d', '#fff4be', { emissive: 0.96 });
    s.pop();
    s.pop();
  }

  // Dual counter-rotating celestial armillary rings + translucent bell canopy + floating 3D emblem
  s.push().translate(0, 22 + bob, 0);
  s.push().translate(0, 8.5, 0).scale(12.2, 7.6, 12.2);
  r.draw('bellDome', coreCol, { alpha: 0.24, emissive: 0.86, aniso: 1.1, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateY(spin).rotateX(0.62).scale(13.8, 2.2, 13.8);
  r.draw('thinTorus', accentCol, { alpha: 0.88, emissive: 0.85, roughness: 0.16 });
  s.pop();
  s.push().rotateY(-spin * 1.25).rotateZ(0.68).scale(10.8, 2.0, 10.8);
  r.draw('thinTorus', coreCol, { alpha: 0.84, emissive: 0.88, roughness: 0.16 });
  s.pop();
  s.push().rotateY(-spin * 1.8).scale(3.4 + charge * 1.8, 16.5 + charge * 4.5, 3.4 + charge * 1.8);
  r.draw('twistedRibbon', coreCol, { alpha: 0.42 + charge * 0.25, emissive: 0.92, aniso: 1.05, doubleSided: true, depthWrite: false });
  s.pop();
  if (charge > 0.02) {
    s.push().translate(0, 12.6 + charge * 2.4, 0).scale(3.4 + charge * 0.8, 2.5 + charge * 0.6, 3.4 + charge * 0.8);
    r.draw('bellDome', '#ffd86b', { alpha: 0.78 + charge * 0.20, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, 15.2 + charge * 2.8, 0).rotateZ(HALF_PI).scale(2.8 + charge * 0.8, 2.8 + charge * 0.8, 1.0);
    r.draw('crescent3d', '#ffe8a2', { alpha: 0.82 + charge * 0.16, emissive: 0.94, depthWrite: false });
    s.pop();
    const wBeat = reduced ? 0.26 : 0.26 + Math.sin(animT * 5.2) * 0.16;
    for (const sSide of [-1, 1]) {
      s.push().rotateY(spin * 0.8).translate(sSide * (11.5 + charge * 3.5), 1.8, 0).rotateZ(sSide * -wBeat).scale(sSide * (5.2 + charge * 1.8), 2.8, 1.3);
      r.draw('wing', '#fff6de', { alpha: 0.72 + charge * 0.24, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  }
  s.push().rotateY(spin * 1.5).scale(6.8 + charge * 2.2);
  r.draw(kind === 'radiance' ? 'heart3d' : 'star3d', kind === 'radiance' ? '#ff6e9c' : accentCol, {
    emissive: 0.96,
    roughness: 0.12,
  });
  s.pop();
  s.pop();

  s.pop();
  s.pop();
}

/**
 * Draw +Z-Upright 3D Ribboned Star-Gift Meteor Pod (`meteorPods`奇遇礼匣) — strictly ZERO `gem` and ZERO `head` meshes!
 */
export function draw3DMeteorPod(r, pod, animT = 0, reduced = false) {
  const s = r.stack;
  const spin = reduced ? 0.35 : animT * 1.65 + finite(pod.id, 0);
  const bob = reduced ? 0 : Math.sin(animT * 3.6 + finite(pod.id, 0)) * 3.2;
  const flash = finite(pod.flash, 0) > 0;
  const pop = flash && !reduced ? 1.12 : 1;
  const boxCol = flash ? '#fff6e0' : '#ff7ab8';
  const lidCol = flash ? '#fffaf0' : '#ff9fd0';

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(pod.x, -pod.y, 0.8, 32, 32, '#ff94c8', 0.40);
  }

  s.push().translate(pod.x, -pod.y, 1.2);
  if (flash && !reduced) {
    s.push().translate(0, 0, 10 + bob).rotateZ(-spin * 1.6).rotateX(HALF_PI).scale(32, 2.0, 32);
    r.draw('ringedDisc', '#ffe699', { alpha: 0.64, emissive: 0.98, doubleSided: true, depthWrite: false });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * 18.5, 0, 18 + bob).rotateX(HALF_PI).rotateZ(fSide * -0.28).scale(fSide * 6.4, 3.2, 1.4);
      r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.96, depthWrite: false });
      s.pop();
    }
  }
  // R027: Holographic `ringedDisc` Levitation Pad + Helical `twistedRibbon` Starlight Bow Streamers
  s.push().rotateZ(spin * 0.4).rotateX(HALF_PI).scale(26, 2.2, 26);
  r.draw('ringedDisc', '#ffb8dc', { alpha: 0.34, emissive: 0.82, aniso: 1.0, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateZ(-spin * 0.5).rotateX(HALF_PI).scale(24, 2.6, 24);
  r.draw('thinTorus', '#ff94c8', { alpha: 0.68, emissive: 0.88, depthWrite: false });
  s.pop();

  s.push().translate(0, 0, 11 + bob).rotateX(HALF_PI).rotateY(spin * 0.55).scale(pop, 2 - pop, pop);
  s.push().scale(17.5, 14.8, 17.5);
  r.draw('softBox', boxCol, { roughness: 0.30, subsurface: 0.35, rim: 0.52, rimColor: '#ffe28a' });
  s.pop();
  s.push().translate(0, 7.2, 0).scale(19.2, 4.4, 19.2);
  r.draw('softBox', lidCol, { roughness: 0.28, rim: 0.48 });
  s.pop();
  for (const cx of [-8.4, 8.4]) {
    for (const cz of [-8.4, 8.4]) {
      s.push().translate(cx, 9.6, cz).scale(1.35, 1.05, 1.35);
      r.draw('bellDome', '#ffd452', { roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(cx, 10.9, cz).scale(1.15);
      r.draw('star3d', '#fff4be', { emissive: 0.92 });
      s.pop();
    }
  }
  s.push().scale(18.4, 15.6, 4.2);
  r.draw('box', '#ffe278', { roughness: 0.20, emissive: 0.36 });
  s.pop();
  s.push().scale(4.2, 15.6, 18.4);
  r.draw('box', '#ffe278', { roughness: 0.20, emissive: 0.36 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 3.8, 10.6, 0).rotateZ(side * -0.55).scale(3.6, 3.6, 2.2);
    r.draw('heart3d', '#ffe680', { emissive: 0.72, roughness: 0.18 });
    s.pop();
    s.push().translate(side * 7.2, 6.4, 2.2).rotateZ(side * 0.45).scale(2.8, 9.5, 2.8);
    r.draw('twistedRibbon', '#ffe896', { emissive: 0.78, doubleSided: true });
    s.pop();
  }
  s.push().translate(0, 9.8, 0).scale(4.6, 3.2, 4.6);
  r.draw('bellDome', '#ffd86b', { emissive: 0.72, roughness: 0.18 });
  s.pop();
  s.push().translate(0, 12.2, 0).rotateZ(HALF_PI).scale(4.2, 4.2, 1.5);
  r.draw('crescent3d', '#ffe68a', { emissive: 0.88, roughness: 0.14 });
  s.pop();
  for (const pSide of [-1, 1]) {
    const pFlap = reduced ? 0.25 : 0.25 + Math.sin(animT * 4.8) * 0.15;
    s.push().translate(pSide * 5.8, 13.8, 0).rotateZ(pSide * -pFlap).scale(pSide * 4.2, 2.2, 1.1);
    r.draw('wing', '#fff6e8', { emissive: 0.84, roughness: 0.18 });
    s.pop();
    s.push().translate(pSide * 8.6, 11.4, 0).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#ffe8a4', { roughness: 0.18, emissive: 0.84 });
    s.pop();
  }
  s.push().translate(0, 14.2, 0).rotateZ(-spin * 1.4).rotateX(HALF_PI).scale(6.6, 1.0, 6.6);
  r.draw('ringedDisc', '#9ef6ff', { alpha: 0.62, emissive: 0.92, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 15.6, 0).rotateY(spin * 1.8).scale(5.4);
  r.draw('star3d', '#7ee8ff', { emissive: 0.96, roughness: 0.12 });
  s.pop();
  for (let wi = 0; wi < 4; wi++) {
    const wa = (wi / 4) * TAU + spin * 1.2;
    s.push().translate(Math.cos(wa) * 16.5, 4.5 + Math.sin(wa * 2) * 2.2, Math.sin(wa) * 16.5).rotateY(wa);
    s.push().translate(0, -1.6, 0).rotateZ(-HALF_PI).scale(1.85, 1.85, 0.75);
    r.draw('crescent3d', '#ffe69c', { alpha: 0.86, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, -2.75, 0).scale(1.35, 1.1, 1.35);
    r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(1.8, 0.4, 0).rotateZ(-0.26).scale(2.1, 1.05, 0.65);
    r.draw('wing', '#fff6de', { alpha: 0.84, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().scale(2.15);
    r.draw('star3d', wi % 2 === 0 ? '#ffe898' : '#9ef4ff', { alpha: 0.90, emissive: 0.95, depthWrite: false });
    s.pop();
    s.pop();
  }
  s.pop();

  s.pop();
}

/**
 * Draw 3D Nine-Mew Astronaut Cat Companion (`九喵宇航星宠`) — strictly ZERO `gem` and ZERO `head` meshes!
 */
export function draw3DStarMewPet(r, { royal = false, celebrating = false, time = 0, reducedMotion = false } = {}) {
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const bob = reducedMotion ? 0 : Math.sin(t * (celebrating ? 7.2 : 4.4)) * (celebrating ? 3.8 : 2.4);
  const tilt = reducedMotion ? 0 : Math.sin(t * 2.8) * 0.10;
  const joySpin = (!reducedMotion && celebrating) ? Math.sin(t * 6.4) * 0.45 : 0;
  const tailWag = reducedMotion ? 0.25 : Math.sin(t * (celebrating ? 9.5 : 6.2)) * (celebrating ? 0.52 : 0.35);

  s.push().translate(0, bob, 0).rotateY(joySpin).rotateZ(tilt);
  if (royal) {
    s.push().translate(0, -6.5, 0).rotateX(Math.PI * 0.5).rotateZ(t * 2.4).scale(11.5, 11.5, 1.8);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.78, emissive: 0.90, depthWrite: false });
    s.pop();
  }
  // Plump cream cat-dumpling body + coral-gold space collar
  s.push().scale(7.6, 7.2, 7.4);
  r.draw('sphere', '#fff7eb', { roughness: 0.32, subsurface: 0.55, rim: 0.45 });
  s.pop();
  s.push().translate(0, -3.8, 0).rotateX(HALF_PI).rotateZ(reducedMotion ? 0.2 : -t * 1.8).scale(8.2, 8.2, 1.0);
  r.draw('ringedDisc', royal ? '#ffe89c' : '#9ef6ff', { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -3.8, 0).scale(6.2, 1.6, 6.2);
  r.draw('torus', royal ? '#ffc857' : '#7ec8ff', { roughness: 0.22, emissive: 0.35 });
  s.pop();
  // Cat ears + inner pink
  for (const side of [-1, 1]) {
    s.push().translate(side * 4.8, 6.2, 0.4).rotateZ(side * -0.32);
    s.push().scale(2.5, 4.4, 2.2);
    r.draw('cone', '#fff7eb', { roughness: 0.34 });
    s.pop();
    s.push().translate(0, -0.3, 0.9).scale(1.4, 2.8, 1.0);
    r.draw('cone', '#ffa8c5', { roughness: 0.40 });
    s.pop();
    s.push().translate(0, 2.2, 0.2).rotateZ(HALF_PI).scale(0.92, 0.92, 0.42);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.82 });
    s.pop();
    s.pop();
    // Collar side fish-charm chime bells & star-studs
    s.push().translate(side * 5.9, -4.2, 2.2).scale(1.08, 0.92, 1.08);
    r.draw('bellDome', royal ? '#ffd86b' : '#ffb8d2', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(side * 6.2, -3.5, 2.5).scale(0.78);
    r.draw('star3d', '#fff4be', { emissive: 0.92 });
    s.pop();
    // Sparkling eyes + blush
    s.push().translate(side * 2.6, 0.8, 6.6).scale(1.25, 1.45, 0.7);
    r.draw('lowSphere', '#2b2038', { roughness: 0.16 });
    s.pop();
    s.push().translate(side * 4.2, -0.8, 6.1).scale(1.5, 0.9, 0.6);
    r.draw('lowSphere', '#ff8da8', { alpha: 0.72, depthWrite: false });
    s.pop();
    // Cute stubby cream front paws with rosy paw pads
    s.push().translate(side * 3.8, -4.6, 5.2).scale(1.95, 1.45, 2.2);
    r.draw('sphere', '#fff7eb', { roughness: 0.34 });
    s.pop();
    s.push().translate(side * 3.8, -4.7, 6.9).scale(0.82, 0.65, 0.45);
    r.draw('lowSphere', '#ff9cb5', { roughness: 0.45 });
    s.pop();
    if (celebrating || royal) {
      s.push().translate(side * 4.8, -3.4, 7.1).rotateZ(reducedMotion ? 0.2 : t * 3.2 * side).scale(0.72);
      r.draw('star3d', '#fff4be', { emissive: 0.94 });
      s.pop();
    }
  }
  // R028 + v81: Starfarer Lunar Ear-Bridge Diadem + Moon-Collar Bell + Twin Jetpack Ion Exhaust Rings
  s.push().translate(0, 7.4, 2.4).rotateZ(HALF_PI).scale(2.2, 2.2, 0.95);
  r.draw('crescent3d', royal ? '#ffe68c' : '#9eeeff', { emissive: 0.90, roughness: 0.14 });
  s.pop();
  s.push().translate(0, 8.9, 2.6).rotateY(reducedMotion ? 0.2 : t * 2.8).scale(1.25);
  r.draw('star3d', '#fff6d8', { emissive: 0.96, roughness: 0.12 });
  s.pop();
  s.push().translate(0, -4.4, 6.4).rotateZ(-HALF_PI).scale(2.0, 2.0, 1.5);
  r.draw('crescent3d', '#ffe278', { emissive: 0.88, roughness: 0.16 });
  s.pop();
  s.push().translate(0, -5.8, 6.5).scale(1.45, 1.35, 1.45);
  r.draw('bellDome', royal ? '#ffd86b' : '#9ef5e2', { emissive: 0.78, roughness: 0.18 });
  s.pop();
  s.push().translate(0, -4.1, 7.1).rotateZ(reducedMotion ? 0.3 : t * 3.2).scale(1.15);
  r.draw('star3d', '#fff4b8', { emissive: 0.96, roughness: 0.12 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 3.4, -1.2, -6.4).rotateX(0.18);
    s.push().scale(1.65, 4.4, 1.65);
    r.draw('taperCyl', '#dceeff', { roughness: 0.22, rim: 0.55 });
    s.pop();
    s.push().translate(side * 2.4, 0.4, -0.2).rotateZ(side * -0.28).scale(side * 3.4, 2.2, 0.85);
    r.draw('wing', royal ? '#ffe898' : '#bfefff', { alpha: 0.90, emissive: 0.65, roughness: 0.18 });
    s.pop();
    s.push().translate(0, -2.05, 0).scale(1.75, 1.15, 1.75);
    r.draw('bellDome', royal ? '#ffd86b' : '#9ef6ff', { roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.push().translate(0, -1.65, 1.2).rotateZ(HALF_PI).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.82 });
    s.pop();
    const jetLen = reducedMotion ? 3.2 : (3.0 + Math.sin(t * 16 + side) * 0.8);
    s.push().translate(0, -3.2, 0).scale(1.25, jetLen, 1.25);
    r.draw('cone', royal ? '#ffe268' : '#7ee8ff', { alpha: 0.78, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().translate(0, -4.6, 0).rotateX(HALF_PI).rotateZ(reducedMotion ? 0.2 : t * 4.5 * side).scale(2.4, 2.4, 0.8);
    r.draw('ringedDisc', royal ? '#ffe484' : '#8cecff', { alpha: 0.64, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    s.pop();
  }
  if (celebrating) {
    s.push().translate(0, 11.4, 0).rotateX(HALF_PI).rotateZ(-t * 3.2).scale(8.2, 8.2, 1.2);
    r.draw('ringedDisc', '#9ef6ff', { alpha: 0.56, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 12.6, 0).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 6.4, 11.8, 0).rotateZ(cSide * -0.28).scale(cSide * 3.6, 1.8, 1.0);
      r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    if (!reducedMotion) {
      for (const side of [-1, 1]) {
        s.push().translate(side * 8.6, 4.2, -2.5).rotateY(t * 4.2 * side).scale(1.45, 7.6, 1.45);
        r.draw('twistedRibbon', side < 0 ? '#ffe898' : '#8ceeff', { alpha: 0.68, emissive: 0.94, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
  }
  // Spinning Astrolabe Gyro-Ring + Tail-Tip Chime Bell & Lunar Clasp mounted behind Nine-Mew's Twin Jetpack Thrusters!
  s.push().translate(0, -0.4, -7.8).rotateZ(reducedMotion ? 0.4 : t * 2.8).scale(6.2, 6.2, 1.1);
  r.draw('ringedDisc', royal ? '#ffe278' : '#7ee8ff', { alpha: 0.72, emissive: 0.90, aniso: 0.96, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -2.5, -6.6).rotateX(0.65).rotateZ(tailWag);
  s.push().scale(1.6, 6.4, 1.6);
  r.draw('hairLock', '#ffe5b8', { roughness: 0.36 });
  s.pop();
  s.push().translate(0, 3.6, 0).rotateZ(HALF_PI).scale(1.35, 1.35, 0.55);
  r.draw('crescent3d', '#ffe8a2', { roughness: 0.16, emissive: 0.84 });
  s.pop();
  s.push().translate(0, 4.6, 0).scale(1.25, 1.05, 1.25);
  r.draw('bellDome', '#ffd978', { roughness: 0.18, emissive: 0.80 });
  s.pop();
  for (const tSide of [-1, 1]) {
    s.push().translate(tSide * 1.65, 4.4, 0).rotateZ(tSide * -0.28).scale(tSide * 1.65, 0.85, 0.55);
    r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.78 });
    s.pop();
  }
  s.push().translate(0, 5.8, 0).scale(1.05);
  r.draw('star3d', '#fff4be', { emissive: 0.94 });
  s.pop();
  s.pop();
  s.push().translate(0, -1.0, -7.4).rotateY(t * 5).scale(2.3);
  r.draw('star3d', royal ? '#ffe268' : '#8ce8ff', { emissive: 0.92 });
  s.pop();
  // Pearlescent thin-film astronaut bubble helmet + Visor Rim Collar, Commlink Chime Bells, Dorsal Lunar Crest & Stabilizer Wings
  s.push().scale(9.4, 9.2, 9.4);
  r.draw('sphere', '#9ee8ff', { alpha: 0.24, emissive: 0.42, roughness: 0.08, rim: 0.82, aniso: 1.15, depthWrite: false });
  s.pop();
  s.push().translate(0, -1.6, 0.4).rotateX(0.22).scale(9.6, 1.4, 9.6);
  r.draw('thinTorus', royal ? '#ffe484' : '#9eeeff', { alpha: 0.72, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.6, 1.8).rotateZ(HALF_PI).scale(1.85, 1.85, 0.72);
  r.draw('crescent3d', '#ffe8a2', { emissive: 0.90, roughness: 0.16 });
  s.pop();
  for (const hSide of [-1, 1]) {
    s.push().translate(hSide * 8.8, -0.6, 1.2).rotateZ(hSide * -HALF_PI).scale(1.35, 1.1, 1.35);
    r.draw('bellDome', '#ffd86b', { emissive: 0.84, roughness: 0.16 });
    s.pop();
    s.push().translate(hSide * 9.8, 0.6, 0.2).rotateZ(hSide * -0.26).scale(hSide * 2.4, 1.2, 0.75);
    r.draw('wing', '#fff6de', { emissive: 0.86, roughness: 0.18 });
    s.pop();
  }
  for (const side of [-1, 1]) {
    s.push().translate(side * 5.2, 8.8, 0.2).rotateZ(side * -0.36);
    s.push().scale(0.55, 3.2, 0.55);
    r.draw('cylinder', '#b8eeff', { roughness: 0.2, emissive: 0.45 });
    s.pop();
    s.push().translate(0, 1.4, 0).rotateZ(HALF_PI).scale(1.45, 1.45, 0.65);
    r.draw('crescent3d', royal ? '#ffe898' : '#aeefff', { emissive: 0.86, roughness: 0.16 });
    s.pop();
    s.push().translate(side * 1.2, 1.2, 0).rotateZ(side * -0.25).scale(side * 1.5, 0.85, 0.55);
    r.draw('wing', royal ? '#fff4c8' : '#dffaff', { emissive: 0.72, roughness: 0.20 });
    s.pop();
    s.push().translate(0, 2.1, 0).rotateY(t * 3.6).scale(1.35);
    r.draw('star3d', royal ? '#ffe478' : '#96f2ff', { emissive: 0.94 });
    s.pop();
    s.pop();
  }
  if (royal) {
    // Royal Star-Pass Golden Crown with Sovereign Lunar Brow & Winged Crown-Ears atop helmet!
    s.push().translate(0, 10.2, 0.4);
    s.push().scale(4.2, 2.8, 4.2);
    r.draw('taperCyl', '#ffc857', { roughness: 0.16, emissive: 0.42, rim: 0.6 });
    s.pop();
    s.push().translate(0, 0.6, 2.4).rotateZ(HALF_PI).scale(1.65, 1.65, 0.72);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.14, emissive: 0.92 });
    s.pop();
    s.push().translate(0, 1.8, 0).scale(1.9, 1.6, 1.9);
    r.draw('bellDome', '#ffd86b', { roughness: 0.16, emissive: 0.76 });
    s.pop();
    s.push().translate(0, 2.4, 0).rotateX(HALF_PI).rotateZ(t * 2.6).scale(5.4, 5.4, 0.8);
    r.draw('ringedDisc', '#ffe688', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    for (const rSide of [-1, 1]) {
      s.push().translate(rSide * 3.2, 0.9, 0.2).rotateZ(rSide * -0.28).scale(rSide * 2.5, 1.35, 0.75);
      r.draw('wing', '#fff6de', { roughness: 0.18, emissive: 0.86 });
      s.pop();
    }
    s.push().translate(0, 3.4, 0).rotateY(t * 3.2).scale(2.6);
    r.draw('star3d', '#fff099', { emissive: 0.98 });
    s.pop();
    s.pop();
  }
  s.pop();
}

/**
 * Draw Ultra-Cute 2-Head-Tall Chibi Toy Mascot Hero (小骨 / 骨巫 / 夜骨) with 360° forward heading,
 * Q-bounce squash & stretch, natural blinking, attack cast/slash recoil, hurt wince & level-up cheer!
 */
export function draw3DSurvivorHero(r, {
  variant = 'bone',
  boneColor = '#fff7ea',
  time = 0,
  walking = false,
  facing = 1,
  dashing = false,
  opacity = 1,
  yawOffset = 0,
  headingYaw = null,
  attackPulse = 0,
  hurtPulse = 0,
  celebrate = 0,
  reducedMotion = false,
}) {
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const atk = reducedMotion ? 0 : clamp(finite(attackPulse, 0), 0, 1);
  const hurt = clamp(finite(hurtPulse, 0), 0, 1);
  const cel = reducedMotion ? 0 : clamp(finite(celebrate, 0), 0, 1);

  const hopPhase = walking ? Math.abs(Math.sin(t * 9.8)) : 0;
  const breathe = Math.sin(t * 3.2);
  const bob = walking ? hopPhase * 3.8 : breathe * 1.65;
  const celJump = cel > 0.02 ? Math.abs(Math.sin(cel * Math.PI * 3)) * 6.4 : 0;
  const atkHop = atk > 0.02 ? Math.sin(atk * Math.PI) * 1.6 : 0;
  const stride = walking ? Math.sin(t * 9.8) * 5.6 : 0;
  const yaw = Number.isFinite(headingYaw) ? headingYaw : ((facing >= 0 ? 1.38 : -1.38) + yawOffset);
  const lean = dashing ? 0.36 : walking ? 0.14 : (hurt > 0.08 ? -0.10 : 0);
  const waddleRoll = (walking ? Math.sin(t * 9.8) * 0.062 : 0) + (cel > 0.02 ? Math.sin(cel * TAU * 2) * 0.12 : 0);

  // Volume-preserving Q-bounce marshmallow squash & stretch (keeps scaleXZ >= 0.95 for crisp forward heading)
  const squashY = dashing
    ? 0.93
    : walking
      ? (0.95 + hopPhase * 0.09)
      : (1 + breathe * 0.03 + celJump * 0.012);
  const squashXZ = dashing
    ? 1.06
    : walking
      ? (1.03 - hopPhase * 0.04)
      : (1 - breathe * 0.016);

  const faceCream = boneColor === '#cbb8f5' ? '#e5dcff' : boneColor === '#9ee8ff' ? '#d9f6ff' : '#fff7eb';
  const cloakCol = variant === 'witch' ? '#6c92f4' : variant === 'rogue' ? '#ff7a6b' : '#967cf2';
  const cloakTrim = variant === 'witch' ? '#fff3d6' : variant === 'rogue' ? '#fff0dc' : '#fff5e4';
  const bootCol = variant === 'witch' ? '#5674cc' : variant === 'rogue' ? '#e05a52' : '#7b63d4';
  const irisCol = variant === 'witch' ? '#3cd6b8' : variant === 'rogue' ? '#ff8b5e' : '#56b4ff';
  const irisGlowCol = variant === 'witch' ? '#b8fff0' : variant === 'rogue' ? '#ffe0b8' : '#b8ebff';
  const skinMat = { alpha: opacity, roughness: 0.36, subsurface: 0.65, rim: 0.44 };
  const cloakMat = { alpha: opacity, roughness: 0.44, subsurface: 0.32, rim: 0.48, aniso: 0.38 };
  const goldMat = { alpha: opacity, roughness: 0.16, rim: 0.62 };

  s.push().translate(0, bob + celJump + atkHop, 0).rotateY(yaw).rotateX(lean).rotateZ(waddleRoll).scale(squashXZ, squashY, squashXZ);

  // 1. Stubby Two-Tone Space-Plush Chibi Boots with Toe-Star Studs
  for (const side of [-1, 1]) {
    const fz = side < 0 ? stride : -stride;
    const fy = Math.max(0, (side < 0 ? -stride : stride) * 0.44);
    const footPitch = walking ? (side < 0 ? -stride : stride) * 0.035 : 0;
    s.push().translate(side * 6.2, 3.5 + fy, fz).rotateX(footPitch);
    s.push().scale(5.3, 3.9, 7.2);
    r.draw('sphere', bootCol, cloakMat);
    s.pop();
    s.push().translate(0, -1.6, 0.2).scale(5.5, 1.3, 7.4);
    r.draw('cylinder', cloakTrim, { alpha: opacity, roughness: 0.4 });
    s.pop();
    s.push().translate(0, 1.2, 6.1).rotateZ(HALF_PI).scale(1.35, 1.35, 0.55);
    r.draw('crescent3d', '#ffe8a2', { alpha: opacity, roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 1.85, 6.25).scale(0.84);
    r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.86 });
    s.pop();
    s.push().translate(side * 4.8, 1.1, 0.4).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.68 });
    s.pop();
    s.push().translate(side * 5.4, 1.9, -0.6).rotateY(side * 0.32).rotateZ(side * -0.26).scale(side * 2.2, 1.15, 0.75);
    r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 0.5, 6.3).scale(1.35);
    r.draw('lowSphere', '#ffe278', { alpha: opacity, emissive: 0.65 });
    s.pop();
    s.pop();
  }

  // 2. Multi-Layer Pleated Plush Cape + Cloud-Collar + Starlight Rim + Brooch + Twin Fluttering Ribbons
  const capeFlare = (dashing ? 1.4 : walking ? 0.65 : 0) + cel * 1.1;
  s.push().translate(0, 14.2, 0).scale(16.0 + capeFlare, 18.8, 14.2 + capeFlare);
  r.draw('coat', cloakCol, cloakMat);
  s.pop();
  s.push().translate(0, 6.0, 0).scale(14.8 + capeFlare, 1.85, 13.4 + capeFlare);
  r.draw('torus', cloakTrim, { alpha: opacity, roughness: 0.36 });
  s.pop();
  s.push().translate(0, 22.3, 0.6).scale(11.0, 3.1, 10.6);
  r.draw('torus', cloakTrim, { alpha: opacity, roughness: 0.34 });
  s.pop();
  s.push().translate(0, 23.6, 0.6).rotateX(Math.PI * 0.5).scale(11.8, 11.4, 2.2);
  r.draw('thinTorus', '#ffd86b', { alpha: opacity * 0.85, emissive: 0.48, roughness: 0.2 });
  s.pop();
  s.push().translate(0, 20.8, 10.5).scale(3.3 + atk * 0.6);
  r.draw(variant === 'witch' ? 'star3d' : 'heart3d', variant === 'witch' ? '#ffe066' : '#ff7aa2', {
    alpha: opacity,
    emissive: 0.72,
    roughness: 0.18,
  });
  s.pop();
  s.push().translate(0, 19.2, 10.7).rotateZ(-HALF_PI).scale(1.65, 1.65, 0.65);
  r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.76 });
  s.pop();
  s.push().translate(0, 17.8, 10.6).scale(1.25, 1.0, 1.25);
  r.draw('bellDome', variant === 'witch' ? '#9ef8e2' : '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.74 });
  s.pop();
  for (const cSide of [-1, 1]) {
    s.push().translate(cSide * 3.8, 21.0, 10.2).rotateZ(cSide * -0.26).scale(cSide * 2.6, 1.35, 0.85);
    r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.68 });
    s.pop();
    s.push().translate(cSide * 10.2, 6.45, 8.2).rotateZ(HALF_PI).scale(1.18, 1.18, 0.48);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.78 });
    s.pop();
    s.push().translate(cSide * 10.2, 5.6, 8.2).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#ffd452', { alpha: opacity, roughness: 0.18, emissive: 0.72 });
    s.pop();
  }

  for (const side of [-1, 1]) {
    const ribbonWave = Math.sin(t * 5.8 + side * 1.1) * (dashing ? 0.32 : 0.18);
    const ribbonLift = (dashing ? 0.38 : walking ? 0.16 : 0) + cel * 0.25;
    s.push().translate(side * 4.8, 19.4, -9.2).rotateX(0.42 + ribbonLift).rotateZ(side * (0.18 + ribbonWave));
    s.push().scale(2.4, 12.6, 1.9);
    r.draw('hairLock', cloakTrim, cloakMat);
    s.pop();
    s.push().translate(0, -3.9, -0.15).rotateZ(HALF_PI).scale(1.15, 1.15, 0.45);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.78 });
    s.pop();
    s.push().translate(0, -4.8, -0.2).scale(1.25, 1.0, 1.25);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(0, -6.2, -0.3).scale(1.95);
    r.draw('star3d', '#ffe27a', { alpha: opacity, emissive: 0.78 });
    s.pop();
    s.pop();
  }
  if (variant === 'bone') {
    // Royal plush star-studded shoulder pauldrons + embroidered cape-hem stars for Crown Cutie!
    for (const side of [-1, 1]) {
      s.push().translate(side * 10.6, 21.2, 0.8).rotateZ(side * -0.28);
      s.push().scale(4.6, 2.8, 5.2);
      r.draw('lowSphere', '#ffc864', goldMat);
      s.pop();
      s.push().translate(side * 3.2, 1.4, 0.4).rotateZ(side * -0.26).scale(side * 2.2, 1.15, 0.75);
      r.draw('wing', '#fff6de', { alpha: opacity * 0.90, emissive: 0.76 });
      s.pop();
      s.push().translate(side * 1.4, 1.8, 0.6).scale(1.55);
      r.draw('star3d', '#fff4cc', { alpha: opacity, emissive: 0.85 });
      s.pop();
      s.pop();
    }
    for (const ang of [-0.55, 0, 0.55]) {
      s.push().rotateY(ang).translate(0, 8.0, -13.6 - capeFlare * 0.8).scale(1.55);
      r.draw('star3d', '#ffe484', { alpha: opacity, emissive: 0.82 });
      s.pop();
    }
    // Royal Sculpted Lunar-Cradle Clasp + Floating Royal Astral Shield-Crest & Sovereign Bell behind Crown Cutie's cape!
    s.push().translate(0, 19.6, 10.9).rotateZ(-HALF_PI).scale(3.6, 3.4, 1.2);
    r.draw('crescent3d', '#ffe488', { alpha: opacity, roughness: 0.16, emissive: 0.78, aniso: 0.82 });
    s.pop();
    s.push().translate(0, 16.5, -15.2 - capeFlare * 0.55).rotateZ(t * 1.1);
    s.push().scale(6.6, 6.6, 1.1);
    r.draw('ringedDisc', '#ffe694', { alpha: opacity * 0.72, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI).scale(7.2, 1.1, 7.2);
    r.draw('thinTorus', '#ffe484', { alpha: opacity * 0.78, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, -0.8).scale(1.85, 1.45, 1.85);
    r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.92, roughness: 0.18, emissive: 0.82 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 5.8, 0.4, 0).rotateZ(bSide * -0.24).scale(bSide * 3.4, 1.7, 0.95);
      r.draw('wing', '#ffeab4', { alpha: opacity * 0.88, emissive: 0.80 });
      s.pop();
    }
    s.push().scale(2.6);
    r.draw('star3d', '#fff8d6', { alpha: opacity * 0.92, emissive: 0.94 });
    s.pop();
    s.pop();
  } else if (variant === 'witch') {
    // Levitating miniature Starlight Grimoire Spellbook (with Arcane Bell & Emerald Wings) + Right-Hip Glass Star-Potion Vial!
    const bookBob = Math.sin(t * 3.8) * 1.1;
    s.push().translate(0, 16.2, -14.8).rotateZ(-HALF_PI);
    s.push().rotateX(HALF_PI).scale(5.4, 1.0, 5.4);
    r.draw('thinTorus', '#9ef8e2', { alpha: opacity * 0.76, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().scale(4.8, 4.8, 1.2);
    r.draw('crescent3d', '#ffd984', { alpha: opacity * 0.90, emissive: 0.78, roughness: 0.16 });
    s.pop();
    s.push().rotateZ(t * 1.8).scale(2.15);
    r.draw('star3d', '#9ef8e2', { alpha: opacity * 0.94, emissive: 0.92 });
    s.pop();
    s.pop();
    s.push().translate(-14.6, 11.8 + bookBob, 5.8).rotateY(0.42).rotateX(0.38).rotateZ(-0.18);
    s.push().translate(0, -4.6, 0).rotateX(HALF_PI).rotateZ(t * 1.5).scale(6.6, 6.6, 1.0);
    r.draw('ringedDisc', '#8ef5de', { alpha: opacity * 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(5.4, 6.8, 1.8);
    r.draw('softBox', '#523c96', cloakMat);
    s.pop();
    s.push().translate(0.3, 0, 0.2).scale(4.8, 6.0, 1.3);
    r.draw('softBox', '#fff5dc', { alpha: opacity, roughness: 0.36 });
    s.pop();
    s.push().translate(0, 4.2, 0.8).scale(1.55, 1.25, 1.55);
    r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.92, roughness: 0.18, emissive: 0.80 });
    s.pop();
    for (const gSide of [-1, 1]) {
      s.push().translate(gSide * 4.2, 2.2, 0.6).rotateZ(gSide * -0.26).scale(gSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#9ef8e2', { alpha: opacity * 0.88, emissive: 0.84 });
      s.pop();
    }
    s.push().translate(0, 0.2, 1.15).scale(1.85);
    r.draw('star3d', '#84f5d6', { alpha: opacity, emissive: 0.92 });
    s.pop();
    s.push().translate(-4.2, 5.4 + Math.cos(t * 4.4) * 0.8, 1.4).rotateZ(0.34).scale(3.0, 3.8, 0.5);
    r.draw('softBox', '#fff8e6', { alpha: opacity * 0.92, emissive: 0.45 });
    s.pop();
    s.push().translate(0, -6.2, 0.2).rotateY(t * 2.6).scale(1.9, 6.4, 1.5);
    r.draw('twistedRibbon', '#9ef8e2', { alpha: opacity * 0.78, emissive: 0.90, aniso: 0.95, depthWrite: false });
    s.pop();
    s.pop();
    for (const eSide of [-1, 1]) {
      s.push().translate(eSide * 10.4, 21.0, 0.8).rotateZ(eSide * -0.26);
      s.push().rotateZ(HALF_PI).scale(2.1, 2.1, 0.75);
      r.draw('crescent3d', '#9ef8e2', { alpha: opacity * 0.90, emissive: 0.82 });
      s.pop();
      s.push().translate(0, -1.2, 0.2).scale(1.1, 0.9, 1.1);
      r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.92, emissive: 0.76 });
      s.pop();
      s.pop();
    }
    s.push().translate(11.4, 10.6, 6.0).rotateZ(0.24);
    s.push().scale(2.1, 3.2, 2.1);
    r.draw('cylinder', '#9ef8e2', { alpha: opacity * 0.86, roughness: 0.08, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 1.4, 1.6).rotateZ(HALF_PI).scale(1.5, 1.5, 0.65);
    r.draw('crescent3d', '#ffe69c', { alpha: opacity, roughness: 0.16, emissive: 0.82 });
    s.pop();
    s.push().translate(0, 3.1, 0).scale(1.05, 0.85, 1.05);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.78 });
    s.pop();
    for (const vSide of [-1, 1]) {
      s.push().translate(vSide * 2.4, 1.2, 0).rotateZ(vSide * -0.26).scale(vSide * 1.85, 0.95, 0.65);
      r.draw('wing', '#dffef2', { alpha: opacity * 0.90, emissive: 0.82 });
      s.pop();
    }
    s.push().translate(0, 2.1, 0).scale(1.25, 1.1, 1.25);
    r.draw('cylinder', '#d9a678', { alpha: opacity, roughness: 0.42 });
    s.pop();
    s.push().scale(1.25);
    r.draw('lowSphere', '#ffe680', { alpha: opacity * 0.95, emissive: 0.96 });
    s.pop();
    s.pop();
  } else if (variant === 'rogue') {
    // Cute puffy cream bunny cotton-tail + Shadow-Moon Shuriken Back Crest (with Gale Bell & Wings) + Twin Kunai Sheaths!
    const tailZ = -12.6 + Math.sin(t * 7.5) * 0.55;
    s.push().translate(0, 9.2, tailZ).scale(4.6, 4.4, 4.6);
    r.draw('sphere', '#fff7ee', skinMat);
    s.pop();
    s.push().translate(0, 12.2, tailZ - 1.2).rotateZ(HALF_PI).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.78 });
    s.pop();
    s.push().translate(0, 7.2, tailZ - 2.2).scale(1.25, 1.0, 1.25);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.76 });
    s.pop();
    s.push().translate(0, 15.8, -13.2).rotateZ(t * 2.4);
    s.push().scale(5.2, 5.2, 0.95);
    r.draw('ringedDisc', '#9ef2ff', { alpha: opacity * 0.62, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, -0.7).scale(1.75, 1.35, 1.75);
    r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.92, roughness: 0.18, emissive: 0.82 });
    s.pop();
    for (const rSide of [-1, 1]) {
      s.push().translate(rSide * 3.8, 0, 0.2).rotateZ(rSide * HALF_PI).scale(2.1, 2.1, 0.75);
      r.draw('crescent3d', '#a8f0ff', { alpha: opacity * 0.90, emissive: 0.88 });
      s.pop();
      s.push().translate(rSide * 5.2, 1.4, 0.1).rotateZ(rSide * -0.26).scale(rSide * 2.8, 1.4, 0.85);
      r.draw('wing', '#bff6ff', { alpha: opacity * 0.88, emissive: 0.84 });
      s.pop();
    }
    s.push().scale(2.45);
    r.draw('star3d', '#ffe68a', { alpha: opacity * 0.94, emissive: 0.94 });
    s.pop();
    s.pop();
    for (const kSide of [-1, 1]) {
      s.push().translate(kSide * 5.2, 13.0, -11.6).rotateZ(kSide * 0.52);
      s.push().scale(1.25, 5.4, 0.9);
      r.draw('crystalSpire', '#b8f6ff', { alpha: opacity * 0.94, roughness: 0.10, emissive: 0.72 });
      s.pop();
      s.push().translate(0, -3.1, 0).scale(1.25, 1.25, 0.7);
      r.draw('thinTorus', '#ffd478', goldMat);
      s.pop();
      s.push().translate(0, -4.1, 0).scale(0.95, 0.8, 0.95);
      r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.76 });
      s.pop();
      s.pop();
    }
    s.push().translate(0, 11.6, 0.4).scale(13.2, 1.25, 12.2);
    r.draw('torus', '#ffd478', goldMat);
    s.pop();
    s.push().translate(10.8, 10.6, 6.6).rotateY(0.55).rotateZ(-0.15);
    s.push().scale(3.8, 4.2, 2.4);
    r.draw('softBox', '#7b4c6e', cloakMat);
    s.pop();
    s.push().translate(0, 1.6, 1.35).rotateZ(HALF_PI).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffe8a2', { alpha: opacity, roughness: 0.16, emissive: 0.78 });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * 2.4, 0.8, 1.2).rotateZ(pSide * -0.26).scale(pSide * 1.85, 0.95, 0.6);
      r.draw('wing', '#fff6de', { alpha: opacity * 0.90, emissive: 0.76 });
      s.pop();
    }
    s.push().translate(0, 0.3, 1.4).scale(1.45);
    r.draw('star3d', '#ffe484', { alpha: opacity, emissive: 0.86 });
    s.pop();
    s.pop();
    const wingBeat = Math.sin(t * (dashing ? 16 : 8.5)) * (dashing ? 0.34 : 0.16);
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.2, 5.8, 0);
      s.push().rotateX(Math.PI * 0.5).scale(4.9, 4.9, 1.4);
      r.draw('thinTorus', '#ffe07d', { alpha: opacity * 0.9, emissive: 0.72 });
      s.pop();
      s.push().translate(side * 4.8, 1.4, -1.6).rotateY(side * (-0.35 - wingBeat)).rotateZ(side * 0.28).scale(side * 4.4, 2.4, 1.1);
      r.draw('wing', '#fff2be', { alpha: opacity * 0.92, emissive: 0.82, roughness: 0.22 });
      s.pop();
      if ((dashing || walking) && !reducedMotion) {
        s.push().translate(side * 2.2, 0.8, -6.2).rotateX(HALF_PI).rotateY(t * 4.2 * side).scale(1.35, 6.8, 1.35);
        r.draw('twistedRibbon', '#9ef6ff', { alpha: opacity * 0.62, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
      }
      s.pop();
    }
  }
  if (cel > 0.04) {
    s.push().translate(0, 52.5, 1.2).rotateX(HALF_PI).rotateZ(t * 2.4).scale(13.5, 13.5, 1.2);
    r.draw('ringedDisc', '#ffe688', { alpha: opacity * 0.62 * cel, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 14.5, 48.5, 4.0).rotateY(t * 3 * side).scale(2.1 * cel + 0.8);
      r.draw('heart3d', '#ff8fb1', { alpha: opacity * 0.92, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  }

  // 3. Articulated Chibi Sleeves, Puffy Cuffs, Mitten Paws & Expressive Weapon Cast/Slash
  for (const side of [-1, 1]) {
    const isCastArm = side === 1 && atk > 0.02;
    const armSwingZ = isCastArm ? Math.sin(atk * Math.PI) * 5.8 : (side < 0 ? -stride * 0.72 : stride * 0.72);
    const armPitchX = cel > 0.04 ? -2.35 : isCastArm ? -0.92 * Math.sin(atk * Math.PI) : 0;
    const armRollZ = cel > 0.04 ? side * -0.52 : isCastArm ? -0.40 * Math.sin(atk * Math.PI) : side * -0.32;

    s.push().translate(side * 11.8, 15.6 + (cel > 0.04 ? 3.0 : 0), armSwingZ).rotateX(armPitchX).rotateZ(armRollZ);
    s.push().scale(3.5, 8.8, 3.5);
    r.draw('cylinder', cloakCol, cloakMat);
    s.pop();
    s.push().translate(0, -3.6, 0.3).scale(3.7, 1.4, 3.7);
    r.draw('torus', cloakTrim, { alpha: opacity, roughness: 0.35 });
    s.pop();
    s.push().translate(side * 3.4, -3.6, 1.2).scale(0.95, 0.78, 0.95);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.74 });
    s.pop();
    s.push().translate(0, -3.5, 3.9).scale(0.85);
    r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.88 });
    s.pop();
    s.push().translate(side * 0.9, -5.0, 1.4).scale(3.35);
    r.draw('sphere', faceCream, skinMat);
    s.pop();

    if (variant === 'bone' && side === 1) {
      // R029: 3D Winged Star-Bone Royal Scepter with Sculpted `crescent3d` Moon-Cradle & Astrolabe Halo
      s.push().translate(1.8, -5.0, 4.6).rotateX(0.95 + atk * 0.35);
      s.push().scale(1.55, 15.6, 1.55);
      r.draw('cylinder', '#fff4dc', skinMat);
      s.pop();
      s.push().translate(0, 10.6, 0).rotateZ(t * 2.4).scale(6.8, 6.8, 0.95);
      r.draw('ringedDisc', '#ffe484', { alpha: opacity * 0.48, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 5.2, 0).scale(2.9, 1.8, 2.9);
      r.draw('bellDome', '#f6cf78', { alpha: opacity, roughness: 0.18, emissive: 0.48 });
      s.pop();
      s.push().translate(0, 6.8, 0).scale(2.6, 1.2, 2.6);
      r.draw('torus', '#ffd468', goldMat);
      s.pop();
      s.push().translate(0, 8.8, 0).rotateZ(HALF_PI).scale(4.2, 4.2, 2.6);
      r.draw('crescent3d', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.55 });
      s.pop();
      for (const ws of [-1, 1]) {
        s.push().translate(ws * 3.8, 8.2, -0.4).rotateZ(ws * -0.28).scale(ws * 4.4, 2.8, 1.6);
        r.draw('wing', '#fff7fc', { alpha: opacity, roughness: 0.28, emissive: 0.32, aniso: 0.85 });
        s.pop();
      }
      s.push().translate(0, 10.6, 0).rotateY(t * 2.8 + atk * 4).scale(4.4 + atk * 1.4);
      r.draw('star3d', '#ffe066', { alpha: opacity, emissive: 0.95, roughness: 0.12 });
      s.pop();
      s.pop();
    } else if (variant === 'witch' && side === 1) {
      // R030: Celestial Crescent-Astrolabe Bell-Staff (`crescent3d` Moon Cradle + `bellDome` Chime + Arcane Halo)
      s.push().translate(1.8, -5.0, 4.8).rotateX(0.88 + atk * 0.35);
      s.push().scale(1.45, 16.8, 1.45);
      r.draw('taperCyl', '#ffd6eb', { alpha: opacity, roughness: 0.24 });
      s.pop();
      s.push().translate(0, 10.2, 0).rotateZ(-t * 2.6).scale(7.4, 7.4, 0.95);
      r.draw('ringedDisc', '#9ef8e2', { alpha: opacity * 0.48, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 10.0, 0).rotateZ(0.45).scale(5.8, 5.8, 3.2);
      r.draw('crescent3d', '#ffe082', { alpha: opacity, emissive: 0.78, roughness: 0.14 });
      s.pop();
      s.push().translate(0, 6.8, 2.2).scale(2.2, 2.6, 2.2);
      r.draw('bellDome', '#9ef5e2', { alpha: opacity * 0.88, emissive: 0.76, doubleSided: true });
      s.pop();
      for (const sw of [-1, 1]) {
        s.push().translate(sw * 5.4, 9.8, 0).rotateZ(sw * -0.24).scale(sw * 4.2, 2.4, 1.4);
        r.draw('wing', '#dffef4', { alpha: opacity * 0.92, roughness: 0.20, emissive: 0.68 });
        s.pop();
      }
      s.push().translate(0, 10.2, 0).rotateY(t * 2.2).scale(6.4, 6.4, 1.8);
      r.draw('thinTorus', '#ffd86b', { alpha: opacity, emissive: 0.72, roughness: 0.16 });
      s.pop();
      s.push().translate(0, 10.2, 0).rotateY(-t * 3.2 - atk * 4).scale(5.0 + atk * 1.5);
      r.draw('star3d', '#ffe46b', { alpha: opacity, emissive: 0.96, roughness: 0.12 });
      s.pop();
      s.pop();
    } else if (variant === 'rogue') {
      // R031 + v107: Twin Sculpted `crescent3d` Star-Fang Crystal Blades with Guard Gale-Bells & Pommel Rings
      s.push().translate(side * 1.4, -5.0, 4.8).rotateX((side > 0 ? 1.25 : -1.15) + (side > 0 ? atk * 0.55 : 0));
      s.push().translate(0, -3.2, 0).scale(1.85, 1.85, 0.75);
      r.draw('thinTorus', '#9ef6ff', { alpha: opacity * 0.86, emissive: 0.88 });
      s.pop();
      s.push().translate(0, 0.6, 0).rotateZ(HALF_PI).scale(3.8, 3.6, 2.2);
      r.draw('crescent3d', '#ffd470', goldMat);
      s.pop();
      s.push().translate(0, -1.8, 0.4).scale(1.55, 1.25, 1.55);
      r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.92, roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(0, -0.4, 0.8).scale(2.1);
      r.draw('star3d', '#ff9ec4', { alpha: opacity, emissive: 0.78 });
      s.pop();
      s.push().translate(side * 2.8, 1.2, 0.5).rotateZ(side * -0.32).scale(side * 3.4, 1.8, 1.1);
      r.draw('wing', '#9ef6ff', { alpha: opacity * 0.92, roughness: 0.16, emissive: 0.74 });
      s.pop();
      s.push().translate(0, 6.4, 0).scale(2.3, 10.8, 1.25);
      r.draw('crystalSpire', '#eaffff', { alpha: opacity, emissive: 0.68, roughness: 0.10, aniso: 0.9 });
      s.pop();
      s.pop();
    }
    s.pop();
  }
  if (variant === 'rogue' && (walking || dashing) && !reducedMotion) {
    for (const side of [-1, 1]) {
      s.push().translate(side * 7.2, 13.5, -14.5).rotateX(1.18).rotateZ(side * 0.22).scale(3.2, dashing ? 18 : 11, 3.2);
      r.draw('twistedRibbon', '#ffd9a8', { alpha: opacity * (dashing ? 0.76 : 0.46), emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
    }
  }

  // R032: Snappy 3D `crescent3d` Energy Wave + Shockwave Ring when firing!
  if (atk > 0.06) {
    const arcScale = 13.5 + (1 - atk) * 10.5;
    const waveCol = variant === 'witch' ? '#8ef7dc' : variant === 'rogue' ? '#ffb088' : '#ffe680';
    s.push().translate(2.5, 16.5, 14.5).rotateX(Math.PI * 0.46).rotateZ((1 - atk) * 1.4);
    s.push().scale(arcScale, arcScale, 3.0);
    r.draw('thinTorus', waveCol, { alpha: opacity * atk * 0.84, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().scale(arcScale * 0.78, arcScale * 0.78, 3.6);
    r.draw('crescent3d', '#fff8dc', { alpha: opacity * atk * 0.72, emissive: 0.98, depthWrite: false });
    s.pop();
    s.push().translate(0, arcScale * 0.65, 1.2).scale(2.1, 1.8, 2.1);
    r.draw('bellDome', '#ffd86b', { alpha: opacity * atk * 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
    for (const aSide of [-1, 1]) {
      s.push().translate(aSide * arcScale * 0.72, 0, 0.8).rotateZ(aSide * -0.32).scale(aSide * 4.4, 2.2, 1.1);
      r.draw('wing', '#fff8e6', { alpha: opacity * atk * 0.86, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  if (cel > 0.02) {
    // Hero Level-Up Celebration Triumph Crown (strictly 0 `gem` and 0 extra `head`)
    s.push().translate(0, 52.5 + cel * 3.2, 1.4);
    s.push().rotateX(HALF_PI).rotateZ(t * 4.2).scale(12.8, 12.8, 1.2);
    r.draw('ringedDisc', '#ffe688', { alpha: opacity * 0.62, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(2.8, 2.4, 2.8);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 2.6, 0.8).rotateZ(HALF_PI).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#ffe494', { alpha: opacity * 0.92, emissive: 0.94 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 7.8, 1.8, 0.4).rotateZ(cSide * -0.28).scale(cSide * 5.2, 2.6, 1.2);
      r.draw('wing', '#fff6de', { alpha: opacity * 0.90, emissive: 0.92 });
      s.pop();
    }
    s.push().translate(0, 5.2, 1.0).rotateY(t * 5.2).scale(3.1);
    r.draw('star3d', '#ffffff', { alpha: opacity * 0.96, emissive: 0.99 });
    s.pop();
    s.pop();
  }

  if (variant === 'witch') {
    // Orbiting Winged Fairy-Star Familiar + `crystalSpire` Spell Prism!
    const orbA = t * 2.4;
    s.push().translate(Math.cos(orbA) * 20.5, 26.5 + Math.sin(orbA * 2) * 3.2, Math.sin(orbA) * 16.5).rotateY(t * 3.2);
    s.push().scale(4.3);
    r.draw('star3d', '#84f5d6', { alpha: opacity, emissive: 0.95, roughness: 0.12 });
    s.pop();
    s.push().translate(0, 4.6, 0).scale(1.6, 3.6, 1.6);
    r.draw('crystalSpire', '#d8fff4', { alpha: opacity * 0.9, emissive: 0.92 });
    s.pop();
    for (const ws of [-1, 1]) {
      s.push().translate(ws * 4.4, 0.6, -0.5).rotateZ(ws * (0.25 + Math.sin(t * 14) * 0.35)).scale(ws * 3.8, 2.2, 1.4);
      r.draw('wing', '#d8fff4', { alpha: opacity * 0.9, emissive: 0.55 });
      s.pop();
    }
    s.pop();
  }

  // 4. Marshmallow-Round 2-Head-Tall Mascot Head (`head` mesh oriented forward along +Z!)
  const headTiltZ = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.035;
  const headNodX = hurt > 0.08 ? 0.06 : 0;
  s.push().translate(0, 32.2, 1.6).rotateZ(headTiltZ).rotateX(headNodX);
  s.push().scale(17.6, 16.4, 16.6);
  r.draw('head', faceCream, skinMat);
  s.pop();

  const isBlinking = !reducedMotion && Math.sin(t * 1.85 + 0.7) > 0.965;
  const catchPulse = reducedMotion ? 1 : (1 + Math.sin(t * 5.2) * 0.08);

  // Dynamic Expressive Anime Eyes + Strawberry Blush Cheeks
  for (const side of [-1, 1]) {
    s.push().translate(side * 11.5, -2.6, 13.1).scale(4.1, 2.4, 1.4);
    r.draw('lowSphere', '#ff85a2', { alpha: opacity * (cel > 0.05 ? 0.88 : 0.74), depthWrite: false });
    s.pop();

    s.push().translate(side * 6.2, 0.6, 14.3).rotateY(side * 0.18);
    if (hurt > 0.06) {
      // Cute squeezed `> <` wince eyes + glistening tear drop!
      s.push().translate(0, 0.7, 1.3).rotateZ(side * -0.42).scale(3.9, 0.95, 1.1);
      r.draw('softBox', '#3b2642', { alpha: opacity, roughness: 0.3 });
      s.pop();
      s.push().translate(0, -0.7, 1.3).rotateZ(side * 0.42).scale(3.9, 0.95, 1.1);
      r.draw('softBox', '#3b2642', { alpha: opacity, roughness: 0.3 });
      s.pop();
      s.push().translate(side * 2.8, -2.2, 1.5).scale(1.15, 1.45, 0.9);
      r.draw('lowSphere', '#8ce8ff', { alpha: opacity, emissive: 0.92 });
      s.pop();
    } else if (cel > 0.05 || dashing || isBlinking) {
      // Joyful `^ ^` curved cheer eyes or peaceful natural blink!
      const happyArch = cel > 0.05 || dashing;
      s.push().translate(0, happyArch ? 0.8 : -0.2, 1.35).rotateZ(happyArch ? 0 : Math.PI).scale(3.8, happyArch ? 2.1 : 1.1, 1.2);
      r.draw('arch', '#2b2038', { alpha: opacity, roughness: 0.3 });
      s.pop();
    } else {
      s.push().scale(4.45, 5.1, 2.0);
      r.draw('sphere', '#2b2038', { alpha: opacity, roughness: 0.16 });
      s.pop();
      s.push().translate(0.2, -0.3, 1.48).scale(3.2, 3.6, 1.1);
      r.draw('lowSphere', irisCol, { alpha: opacity, emissive: 0.88, roughness: 0.1 });
      s.pop();
      s.push().translate(0.2, -1.45, 1.82).scale(2.2, 1.35, 0.8);
      r.draw('lowSphere', irisGlowCol, { alpha: opacity, emissive: 0.92 });
      s.pop();
      s.push().translate(-0.85, 1.55, 2.18).scale(1.30 * catchPulse, 1.35 * catchPulse, 0.6);
      r.draw('lowSphere', '#ffffff', { alpha: opacity, emissive: 0.99 });
      s.pop();
      s.push().translate(1.05, -1.1, 2.08).scale(0.68, 0.68, 0.5);
      r.draw('lowSphere', '#ffffff', { alpha: opacity, emissive: 0.95 });
      s.pop();
      const browTilt = atk > 0.12 ? side * -0.22 : side * 0.08;
      s.push().translate(0, 5.5, 1.4).rotateZ(browTilt).scale(3.5, 0.82, 1.0);
      r.draw('softBox', '#4e385e', { alpha: opacity, roughness: 0.35 });
      s.pop();
    }
    s.pop();
  }

  // Expressive Mouth (startled 'o', joyful open smile, or sweet smile arc)
  if (hurt > 0.06) {
    s.push().translate(0, -4.4, 15.8).scale(1.8, 2.1, 1.0);
    r.draw('sphere', '#c45b72', { alpha: opacity, roughness: 0.4 });
    s.pop();
  } else if (cel > 0.05 || atk > 0.25) {
    s.push().translate(0, -4.4, 15.7).scale(3.2, 2.2, 1.1);
    r.draw('sphere', '#d45c76', { alpha: opacity, roughness: 0.35 });
    s.pop();
  } else {
    s.push().translate(0, -4.4, 15.7).rotateZ(Math.PI).scale(2.9, 1.55, 1.1);
    r.draw('arch', '#c4687a', { alpha: opacity, roughness: 0.4 });
    s.pop();
  }

  // 5. Signature Plush Headgear & Secondary Hair/Ear/Scarf Physics
  if (variant === 'witch') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 13.8, 1.5, 6.2).rotateZ(side * (0.16 + Math.sin(t * 4.2 + side) * 0.08)).scale(3.8, 11.5, 3.6);
      r.draw('hairLock', '#d8c2ff', cloakMat);
      s.pop();
    }
    s.push().translate(0, 11.8, 0).rotateZ(-0.10 + Math.sin(t * 3.2) * 0.03);
    s.push().scale(25.4, 2.8, 25.4);
    r.draw('cylinder', '#7a68cc', cloakMat);
    s.pop();
    s.push().translate(0, 3.4, 0).scale(14.2, 3.4, 14.2);
    r.draw('torus', '#ffadd2', { alpha: opacity, roughness: 0.28 });
    s.pop();
    for (const bs of [-1, 1]) {
      s.push().translate(-11.5 + bs * 2.6, 4.2, 8.8).rotateZ(bs * 1.35).scale(2.8, 2.8, 1.8);
      r.draw('heart3d', '#ff8ab8', { alpha: opacity, emissive: 0.45 });
      s.pop();
    }
    s.push().translate(0, 0.4, 0).rotateX(Math.PI * 0.5).scale(25.8, 25.8, 1.8);
    r.draw('thinTorus', '#ffe48a', { alpha: opacity * 0.85, emissive: 0.68 });
    s.pop();
    s.push().translate(1.6, 13.2, -1).rotateZ(-0.22).scale(13.5, 22.4, 13.5);
    r.draw('cone', '#6654b8', cloakMat);
    s.pop();
    s.push().translate(0, 4.8, 14.4).scale(4.4, 4.4, 2.5);
    r.draw('star3d', '#ffe268', { alpha: opacity, emissive: 0.92 });
    s.pop();
    s.push().translate(6.8, 21.4, -1.2).rotateZ(0.38).scale(3.9, 3.9, 1.5);
    r.draw('crescent3d', '#ffe288', { alpha: opacity, emissive: 0.88, roughness: 0.16 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(6.8 + wSide * 3.6, 22.2, -1.2).rotateZ(wSide * -0.26).scale(wSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#9ef5e2', { alpha: opacity * 0.90, emissive: 0.84 });
      s.pop();
    }
    s.push().translate(6.8, 21.8, -1.2).rotateZ(t * 2.4).rotateX(HALF_PI).scale(4.6, 1.0, 4.6);
    r.draw('ringedDisc', '#9ef8e2', { alpha: opacity * 0.68, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(6.8, 23.4, -1.2).rotateY(t * 3.0).scale(3.4);
    r.draw('star3d', '#ffe878', { alpha: opacity, emissive: 0.95 });
    s.pop();
    for (const bSide of [-1, 1]) {
      const chimeSwing = Math.sin(t * 5.2 + bSide) * 0.14;
      s.push().translate(bSide * 14.2, -0.8, 4.5).rotateZ(chimeSwing).scale(2.1, 2.4, 2.1);
      r.draw('bellDome', '#9ef5e2', { alpha: opacity, emissive: 0.78, roughness: 0.18 });
      s.pop();
    }
    s.pop();
  } else if (variant === 'rogue') {
    s.push().translate(0, 3.2, -1.4).scale(18.8, 17.0, 17.8);
    r.draw('sphere', '#ff7a6b', cloakMat);
    s.pop();
    s.push().translate(0, 12.6, 15.8).rotateZ(HALF_PI).scale(3.8, 3.8, 1.4);
    r.draw('crescent3d', '#ffe488', { alpha: opacity, emissive: 0.86, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 14.2, 16.4).rotateZ(t * 2.6).scale(2.1);
    r.draw('star3d', '#9ef6ff', { alpha: opacity, emissive: 0.94 });
    s.pop();
    for (const side of [-1, 1]) {
      const earWag = Math.sin(t * (walking ? 9.8 : 4.2) + side * 1.2) * (walking ? 0.16 : 0.08);
      const dashFold = dashing ? -0.48 : 0;
      s.push().translate(side * 8.6, 18.6, 0.5).rotateX(dashFold).rotateZ(side * (-0.18 + earWag));
      s.push().scale(4.5, 11.8, 3.7);
      r.draw('cone', '#ff7a6b', cloakMat);
      s.pop();
      s.push().translate(0, -0.8, 1.55).scale(2.5, 7.6, 1.8);
      r.draw('cone', '#ffd0d8', { alpha: opacity, roughness: 0.4 });
      s.pop();
      s.push().translate(0, 3.6, 0.3).rotateZ(side * 0.16).scale(3.6, 0.95, 3.1);
      r.draw('thinTorus', '#ffe07d', goldMat);
      s.pop();
      s.push().translate(side * 2.6, 3.8, 1.9).rotateZ(t * 2.8 * side).scale(1.65);
      r.draw('star3d', '#fff4c2', { alpha: opacity, emissive: 0.92 });
      s.pop();
      // Cute pastel mint-gold ear-bow ribbon + lunar clasp + gale ear-bell & winglet at base of bunny ear!
      s.push().translate(side * 1.8, -6.4, 2.7).rotateZ(HALF_PI).scale(1.85, 1.85, 0.75);
      r.draw('crescent3d', '#ffe8a4', { alpha: opacity * 0.94, roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(side * 1.8, -8.2, 2.4).rotateZ(side * -0.25).scale(2.35, 2.35, 1.5);
      r.draw('heart3d', '#9ef5d8', { alpha: opacity, emissive: 0.52 });
      s.pop();
      s.push().translate(side * 1.8, -10.2, 2.6).scale(1.45, 1.2, 1.45);
      r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.94, roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(side * 3.8, -7.8, 2.4).rotateZ(side * -0.28).scale(side * 2.2, 1.15, 0.75);
      r.draw('wing', '#fff6de', { alpha: opacity * 0.90, emissive: 0.76 });
      s.pop();
      s.pop();
    }
    for (const [si, sx] of [[-11.5, 0.55], [-6.8, 0.36]].entries()) {
      const scarfWave = Math.sin(t * 5.6 + si * 1.1) * (dashing ? 0.34 : 0.20);
      s.push().translate(sx, -7.2, -6.5 - si * 2.2).rotateX(dashing ? 0.45 : 0.18).rotateZ(sx < -9 ? 0.55 + scarfWave : 0.34 - scarfWave)
        .scale(4.0 - si * 0.5, 17.2 - si * 2.4, 4.0);
      r.draw('hairLock', '#fff0d8', cloakMat);
      s.pop();
    }
  } else {
    for (const side of [-1, 1]) {
      const earWiggle = Math.sin(t * 4.4 + side) * 0.10;
      s.push().translate(side * 12.0, 12.8, 0.5).rotateZ(side * earWiggle);
      s.push().scale(5.4, 5.4, 3.9);
      r.draw('sphere', faceCream, skinMat);
      s.pop();
      s.push().translate(0, -0.2, 1.85).scale(3.1, 3.1, 1.8);
      r.draw('lowSphere', '#ffadc2', { alpha: opacity, roughness: 0.45 });
      s.pop();
      s.pop();
    }
    s.push().translate(0, 15.4, 0.8).rotateZ(0.06);
    s.push().translate(0, 1.2, 0).scale(7.6, 4.8, 7.6);
    r.draw('sphere', '#e85b88', cloakMat);
    s.pop();
    s.push().translate(0, 6.2, 0).rotateZ(HALF_PI).scale(3.2, 3.2, 1.3);
    r.draw('crescent3d', '#ffe696', goldMat);
    s.pop();
    s.push().translate(0, 4.6, 0).scale(2.2, 1.75, 2.2);
    r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.94, roughness: 0.16, emissive: 0.78 });
    s.pop();
    for (const kSide of [-1, 1]) {
      s.push().translate(kSide * 4.4, 6.8, 0).rotateZ(kSide * -0.26).scale(kSide * 2.8, 1.45, 0.85);
      r.draw('wing', '#fff6de', { alpha: opacity * 0.92, emissive: 0.82 });
      s.pop();
    }
    s.push().translate(0, 7.6, 0).rotateZ(-t * 2.2).rotateX(HALF_PI).scale(4.4, 0.95, 4.4);
    r.draw('ringedDisc', '#ffe89c', { alpha: opacity * 0.66, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 8.8, 0).rotateY(t * 2.8).scale(2.45);
    r.draw('star3d', '#fff6d2', { alpha: opacity, emissive: 0.96 });
    s.pop();
    s.push().translate(0, -2.2, 0).scale(10.2, 1.6, 10.2);
    r.draw('torus', '#ffe89c', goldMat);
    s.pop();
    s.push().scale(9.8, 5.5, 9.8);
    r.draw('taperCyl', '#ffc258', goldMat);
    s.pop();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      s.push().translate(Math.sin(a) * 8.1, 4.3, Math.cos(a) * 8.1).scale(2.4, 5.6, 2.4);
      r.draw('cone', '#ffdc78', goldMat);
      s.pop();
      s.push().translate(Math.sin(a) * 8.1, 7.6, Math.cos(a) * 8.1).scale(1.35);
      r.draw('lowSphere', i % 2 === 0 ? '#fff5d6' : '#7ee4ff', { alpha: opacity, emissive: 0.82 });
      s.pop();
    }
    s.push().translate(0, 0.9, 9.5).scale(3.0, 3.0, 1.9);
    r.draw('heart3d', '#ff6e9c', { alpha: opacity, emissive: 0.88 });
    s.pop();
    s.pop();
  }

  s.pop(); // head
  s.pop(); // root
}

/**
 * Draw Unmistakable Cute-Danger 3D Arena Enemy or 3-Stage Boss!
 * Features reactive hit-squash, chattering skull jaws, bomb-heave windups & TNT charge trembles — zero blue diamonds!
 */
export function draw3DArenaEnemy(r, e, time = 0, reduced = false, yawOffset = 0) {
  const s = r.stack;
  const age = Number.isFinite(e.age) ? e.age : time;
  const bob = reduced ? 0 : Math.sin(age * 4.8) * 2.4;
  const flash = e.flash > 0;
  const slow = e.slow > 0;
  const windup = clamp(finite(e.telegraph, 0) * 1.6, 0, 1);
  const hitPopX = flash && !reduced ? 1.09 : 1;
  const hitPopY = flash && !reduced ? 0.91 : 1;
  const tint = hex => (flash ? '#fff4da' : slow ? '#b8ecff' : hex);

  s.push().rotateY(yawOffset).scale(hitPopX, hitPopY, hitPopX);

  if (flash && !reduced) {
    const hitR = Math.max(14, (e.r || 16) * 1.12);
    s.push().translate(0, 14, 0).rotateX(HALF_PI).scale(hitR, hitR, 1.5);
    r.draw('ringedDisc', '#fff0a8', { alpha: 0.52, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
  }

  // Soft snowball puffs with frost-spirit wings & lunar cradles when chilled (NEVER sharp blue diamonds!)
  if (slow) {
    for (let i = 0; i < 3; i++) {
      const fa = (reduced ? 0 : time * 3.2) + (i / 3) * TAU;
      const rad = (e.r || 16) * 0.95;
      const sx = Math.cos(fa) * rad;
      const sy = 13 + (i % 2) * 4;
      const sz = Math.sin(fa) * rad;
      s.push().translate(sx, sy, sz).scale(3.6);
      r.draw('lowSphere', '#e6f9ff', { alpha: 0.90, emissive: 0.72, roughness: 0.2 });
      s.pop();
      s.push().translate(sx, sy + 2.4, sz).scale(1.45, 1.15, 1.45);
      r.draw('bellDome', '#9ef6ff', { alpha: 0.88, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(sx, sy - 1.4, sz).rotateY(-fa).rotateZ(HALF_PI).scale(2.6, 2.6, 0.9);
      r.draw('crescent3d', '#bff6ff', { alpha: 0.86, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(sx, sy + 1.2, sz).rotateY(-fa).scale(3.4, 1.8, 1.0);
      r.draw('wing', '#e8fcff', { alpha: 0.86, emissive: 0.86, depthWrite: false });
      s.pop();
    }
  }

  if (e.boss) {
    const stage = e.stage || 1;
    const scale = (e.r || 32) / 24;
    const jawChat = reduced ? 0 : Math.abs(Math.sin(age * (windup > 0 ? 15 : 7.5))) * (1.2 + windup * 1.6);
    s.push().translate(0, bob, 0).scale(scale, scale, scale);

    if (stage === 1) {
      // R038: Stage 1 Boss (提灯守墓人) + Grim Grave-Seal + Mantle Horns + Phantom Smoke Streamers!
      s.push().translate(0, 1.4, 0).rotateX(HALF_PI).rotateZ(reduced ? 0.2 : -age * 1.6).scale(24, 24, 1.5);
      r.draw('ringedDisc', '#ff5263', { alpha: 0.36, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      if (!reduced) {
        for (const side of [-1, 1]) {
          s.push().translate(side * 13, 18, -12).rotateY(age * 2.4 * side).scale(3.4, 16.5, 3.4);
          r.draw('twistedRibbon', '#ff7a92', { alpha: 0.58, emissive: 0.86, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
      s.push().translate(0, 16, 0).scale(20.5 + windup * 1.4, 29, 17.5 + windup * 1.2);
      r.draw('coat', tint('#4a253b'), { roughness: 0.50, rim: 0.52, rimColor: '#ff5263' });
      s.pop();
      s.push().translate(0, 27.5, 1.2).scale(16.2, 3.6, 15.2);
      r.draw('torus', tint('#6c3350'), { roughness: 0.44 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 16.5, 29.0, 0).rotateZ(side * -0.45).scale(5.4, 5.4, 3.2);
        r.draw('crescent3d', '#ff5c72', { roughness: 0.28, emissive: 0.42 });
        s.pop();
      }
      // Stage 1 Keeper's Swinging Brass Crypt Key-Ring & Phantom Lantern Smoke
      s.push().translate(-15.5, 16.5, 9.5).rotateZ(reduced ? 0 : Math.sin(age * 4.2) * 0.22);
      s.push().translate(0, 2.4, 0).rotateZ(HALF_PI).scale(2.4, 2.4, 0.9);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.push().translate(0, 1.2, 0.4).scale(1.5, 1.2, 1.5);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      for (const kSide of [-1, 1]) {
        s.push().translate(kSide * 3.2, 0.4, 0).rotateZ(kSide * -0.25).scale(kSide * 2.4, 1.2, 0.85);
        r.draw('wing', '#ffd478', { roughness: 0.20, emissive: 0.56 });
        s.pop();
      }
      s.push().scale(3.2, 3.2, 1.1);
      r.draw('thinTorus', '#f2c86c', { roughness: 0.20, emissive: 0.35 });
      s.pop();
      s.push().translate(0, -4.6, 0).scale(1.6, 5.2, 1.6);
      r.draw('crystalSpire', '#ffe28a', { roughness: 0.16, emissive: 0.55 });
      s.pop();
      s.pop();
      s.push().translate(0, 36, 2.5).scale(16.8, 16.4, 15.8);
      r.draw('head', tint('#fff4e2'), { roughness: 0.34, subsurface: 0.32, rim: 0.5, rimColor: '#ff5263' });
      s.pop();
      s.push().translate(0, 50.2, 3.0).rotateX(HALF_PI).rotateZ(reduced ? 0.2 : age * 2.0).scale(6.2, 6.2, 1.0);
      r.draw('ringedDisc', '#ffe488', { alpha: 0.58, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 52.8, 3.2).rotateZ(HALF_PI).scale(4.2, 4.2, 1.3);
      r.draw('crescent3d', '#ffd478', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      s.push().translate(0, 55.4, 3.4).rotateY(reduced ? 0.2 : age * 2.6).scale(2.1);
      r.draw('star3d', '#fff4be', { emissive: 0.94 });
      s.pop();
      s.push().translate(0, 50.6, 3.0).scale(3.4, 2.6, 3.4);
      r.draw('bellDome', '#f4cb72', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 6.0, 36.8, 17.0).scale(3.8 + windup * 0.6, 3.8 + windup * 0.6, 1.8);
        r.draw('lowSphere', '#ff2947', { emissive: 0.99 });
        s.pop();
        s.push().translate(side * 5.8, 41.2, 16.8).rotateZ(side * (-0.32 - windup * 0.14)).scale(4.2, 1.2, 1.2);
        r.draw('softBox', '#3b1d2e', { roughness: 0.4 });
        s.pop();
      }
      for (const tx of [-4.2, 0, 4.2]) {
        s.push().translate(tx, 23.8 - jawChat, 15.2).scale(2.2, 3.0, 1.6);
        r.draw('softBox', '#fffaf0', { roughness: 0.3 });
        s.pop();
      }
      const swing = (reduced ? 0 : Math.sin(age * 3.8) * 0.24) + windup * 0.35;
      const bombPulse = 1 + windup * 0.24;
      s.push().translate(22, 26 + windup * 4.5, 5);
      s.push().scale(2.4, 44, 2.4);
      r.draw('cylinder', '#6e473b', { roughness: 0.45 });
      s.pop();
      s.push().translate(-8.5, 16, 0).rotateZ(swing);
      for (const lSide of [-1, 1]) {
        s.push().translate(lSide * 10.2, 2.8, 0).rotateZ(lSide * -0.28).scale(lSide * 3.8, 1.9, 1.2);
        r.draw('wing', '#ffd478', { roughness: 0.22, emissive: 0.48 });
        s.pop();
      }
      s.push().translate(0, 2.2, 0).scale(10.8, 5.8, 10.8);
      r.draw('bellDome', '#f0c46c', { roughness: 0.24, emissive: 0.28, doubleSided: true });
      s.pop();
      s.push().translate(0, -5.5, 0).scale(8.6 * bombPulse, 8.6 * bombPulse, 8.6 * bombPulse);
      r.draw('sphere', '#231c30', { roughness: 0.20, rim: 0.68, rimColor: '#ff3b4e' });
      s.pop();
      s.push().translate(0, -5.5, 0).scale(9.6 * bombPulse, 9.6 * bombPulse, 1.8);
      r.draw('thinTorus', '#f0c46c', { roughness: 0.22, emissive: 0.32 });
      s.pop();
      s.push().translate(0, 3.2, 0).scale(3.2, 2.8, 3.2);
      r.draw('cylinder', '#f0c46c', { roughness: 0.22 });
      s.pop();
      s.push().translate(1.8, 7.2, 0).rotateZ(age * 7).scale(5.4 + windup * 2.0);
      r.draw('star3d', '#ffe855', { emissive: 0.99 });
      s.pop();
      if (!reduced) {
        s.push().translate(0, 11.8, 0).rotateY(age * 3.4).scale(2.8, 10.5, 2.8);
        r.draw('twistedRibbon', '#ff788e', { alpha: 0.56, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      }
      r.drawHalo?.(0, -5.5, 0, 22, 22, '#ff3b4e', 0.48);
      s.pop();
      s.pop();
    } else if (stage === 2) {
      // R039: Stage 2 Boss (腐败骑士) + Chivalry War-Standard Seal + Twin Battle-Halberd Blades & Dark Buckler!
      s.push().translate(0, 1.5, 0).rotateX(HALF_PI).rotateZ(reduced ? 0.3 : age * 1.8).scale(26, 26, 1.6);
      r.draw('ringedDisc', '#ff4757', { alpha: 0.38, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
      for (const pSide of [-1, 1]) {
        s.push().translate(pSide * 22.5, 34.5, 1.5).rotateZ(pSide > 0 ? 0.35 : Math.PI - 0.35).scale(4.6, 5.2, 1.8);
        r.draw('crescent3d', '#ffd468', { roughness: 0.20, emissive: 0.68 });
        s.pop();
      }
      s.push().translate(0, 18, -2).scale(21, 31, 17.5);
      r.draw('coat', tint('#6e2842'), { roughness: 0.44, rim: 0.55, rimColor: '#ff5964' });
      s.pop();
      s.push().translate(0, 23, 14.2).rotateZ(Math.PI).scale(10.5, 8.2, 2.8);
      r.draw('arch', '#ff5263', { roughness: 0.26, emissive: 0.42 });
      s.pop();
      s.push().translate(-19.5, 20.5, 8.0).rotateZ(0.35).rotateX(HALF_PI);
      s.push().scale(12.5, 2.2, 12.5);
      r.draw('ringedDisc', '#ff4757', { alpha: 0.72, emissive: 0.55, doubleSided: true });
      s.pop();
      s.push().translate(0, 2.0, 0).rotateX(HALF_PI).scale(5.2, 5.2, 1.4);
      r.draw('crescent3d', '#ffe898', { roughness: 0.18, emissive: 0.78 });
      s.pop();
      for (const bSide of [-1, 1]) {
        s.push().translate(bSide * 9.6, 1.8, 0).rotateX(HALF_PI).rotateZ(bSide * -0.26).scale(bSide * 4.2, 2.2, 1.2);
        r.draw('wing', '#ffd468', { roughness: 0.20, emissive: 0.68 });
        s.pop();
      }
      s.push().translate(0, 3.2, 0).scale(2.8, 6.2, 2.8);
      r.draw('crystalSpire', '#ffd468', { roughness: 0.16, emissive: 0.72 });
      s.pop();
      s.pop();
      // Stage 2 Corrupt Knight's Streaming Crimson Helm Plume + Lunar-Star Helm Crest
      s.push().translate(0, 52.0, 4.2).rotateX(HALF_PI).scale(7.2, 7.2, 1.1);
      r.draw('thinTorus', '#ffd468', { alpha: 0.72, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(0, 54.5, 4.5).rotateZ(HALF_PI).scale(4.6, 4.6, 1.4);
      r.draw('crescent3d', '#ffd468', { roughness: 0.18, emissive: 0.76 });
      s.pop();
      s.push().translate(0, 52.4, 4.2).scale(3.6, 2.8, 3.6);
      r.draw('bellDome', '#ffd468', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      for (const hSide of [-1, 1]) {
        s.push().translate(hSide * 6.8, 54.8, 4.4).rotateZ(hSide * -0.28).scale(hSide * 4.4, 2.2, 1.2);
        r.draw('wing', '#ffe078', { roughness: 0.18, emissive: 0.74 });
        s.pop();
        s.push().translate(hSide * 14.8, 32.5, 9.8).scale(1.85);
        r.draw('star3d', '#ffe898', { emissive: 0.92 });
        s.pop();
      }
      s.push().translate(0, 57.2, 4.8).rotateY(reduced ? 0.2 : age * 2.6).scale(2.6);
      r.draw('star3d', '#fff2b8', { emissive: 0.94 });
      s.pop();
      s.push().translate(0, 52.5, -5.5).rotateX(0.58).scale(3.6, 16.5, 3.6);
      r.draw('twistedRibbon', '#ff4757', { alpha: 0.86, emissive: 0.68, doubleSided: true });
      s.pop();
      s.push().translate(0, 38.5, 2.4).scale(17.2, 17.0, 16.2);
      r.draw('head', tint('#fff3df'), { roughness: 0.30, rim: 0.58, rimColor: '#ff4757' });
      s.pop();
      for (const tx of [-4.2, 0, 4.2]) {
        s.push().translate(tx, 25.6 - jawChat, 16.0).scale(2.2, 2.8, 1.5);
        r.draw('softBox', '#fffaf0', { roughness: 0.3 });
        s.pop();
      }
      for (const side of [-1, 1]) {
        s.push().translate(side * 19.5, 30, 1).rotateZ(side * -0.25);
        s.push().scale(9.6, 8.2, 9.6);
        r.draw('sphere', tint('#261e35'), { roughness: 0.22, rim: 0.6, rimColor: '#ff4757' });
        s.pop();
        s.push().translate(side * 4.2, 7.2, 0).rotateZ(side * -0.35).scale(3.0, 8.8, 3.0);
        r.draw('cone', '#ff4757', { emissive: 0.55 });
        s.pop();
        s.push().translate(side * 5.8, -5.2, 2.2).scale(2.2, 1.75, 2.2);
        r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.76 });
        s.pop();
        s.push().translate(side * 7.6, 2.2, 1.8).rotateZ(side * -0.28).scale(side * 3.8, 1.9, 1.1);
        r.draw('wing', '#ffeab8', { roughness: 0.20, emissive: 0.72 });
        s.pop();
        s.pop();

        s.push().translate(side * 13.5, 45.5, 0).rotateZ(side * -0.52).scale(3.8, 13.5, 3.8);
        r.draw('cone', '#ff5263', { roughness: 0.26, emissive: 0.35 });
        s.pop();
        s.push().translate(side * 6.0, 39.2, 17.0).scale(4.0 + windup * 0.6, 2.8 + windup * 0.6, 1.6);
        r.draw('lowSphere', '#ff1f3d', { emissive: 0.99 });
        s.pop();
      }
      const maceSwing = (reduced ? 0 : Math.sin(age * 3.4) * 0.14) - windup * 0.36;
      s.push().translate(24, 28 + windup * 4, 5).rotateZ(-0.08 + maceSwing);
      s.push().scale(2.5, 50, 2.5);
      r.draw('cylinder', '#5e464d', { roughness: 0.32 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 5.2, 22, 0).rotateZ(side > 0 ? 0 : Math.PI).scale(8.8, 10.5, 3.2);
        r.draw('crescent3d', '#ff5263', { roughness: 0.22, emissive: 0.58 });
        s.pop();
      }
      s.push().translate(0, 22, 0).scale(9.2 * (1 + windup * 0.2), 9.2 * (1 + windup * 0.2), 9.2 * (1 + windup * 0.2));
      r.draw('sphere', '#231c30', { roughness: 0.22, rim: 0.65, rimColor: '#ff4757' });
      s.pop();
      if (windup > 0.04) {
        s.push().translate(0, 22, 0).rotateZ(age * 6.5).scale(15.5 * (0.85 + windup * 0.35), 15.5 * (0.85 + windup * 0.35), 1.8);
        r.draw('ringedDisc', '#ff3b4e', { alpha: 0.38 + windup * 0.32, emissive: 0.94, doubleSided: true, depthWrite: false });
        s.pop();
      }
      for (let k = 0; k < 6; k++) {
        const ka = (k / 6) * TAU;
        s.push().translate(Math.cos(ka) * 10.5, 22 + Math.sin(ka) * 10.5, 0).rotateZ(ka - Math.PI * 0.5).scale(2.8, 6.5, 2.8);
        r.draw('cone', '#ffd452', { emissive: 0.65 });
        s.pop();
      }
      s.pop();
    } else {
      // R040: Stage 3 Boss (永夜骨王) + `ringedDisc` Abyssal Eclipse + `crystalSpire` Crown + `twistedRibbon` Streamers!
      const wingFlap = reduced ? 0.22 : Math.sin(age * (windup > 0 ? 9 : 4.2)) * (0.28 + windup * 0.16);
      for (const side of [-1, 1]) {
        s.push().translate(side * 12, 31, -8).rotateY(side * (-0.32 - wingFlap)).rotateZ(side * (0.28 + wingFlap * 0.5))
          .scale(side * 28, 16, 12);
        r.draw('wing', tint('#b82e46'), { roughness: 0.34, rim: 0.60, rimColor: '#ffba78', aniso: 0.9 });
        s.pop();
        s.push().translate(side * 14, 18, -11).rotateZ(side * 0.24).scale(4.8, 22, 4.8);
        r.draw('twistedRibbon', '#ff5263', { alpha: 0.78, emissive: 0.85, doubleSided: true });
        s.pop();
      }
      s.push().translate(0, 1.5, 0).rotateX(HALF_PI).rotateZ(reduced ? 0 : -age * 2.1).scale(28, 28, 1.8);
      r.draw('ringedDisc', '#ff2e4c', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 18, 0).scale(22.5, 33.5, 18.5);
      r.draw('coat', tint('#c93b4b'), { roughness: 0.40, rim: 0.58, rimColor: '#ffd278' });
      s.pop();
      s.push().translate(0, 39, 2.4).scale(18.2, 17.8, 17.0);
      r.draw('head', tint('#fff5e4'), { roughness: 0.30, subsurface: 0.34 });
      s.pop();
      for (const tx of [-4.5, 0, 4.5]) {
        s.push().translate(tx, 25.5 - jawChat, 16.8).scale(2.3, 3.0, 1.6);
        r.draw('softBox', '#fffaf0', { roughness: 0.3 });
        s.pop();
      }
      for (const side of [-1, 1]) {
        s.push().translate(side * 6.5, 39.5, 18.0).scale(4.2 + windup * 0.7, 3.8 + windup * 0.7, 2.0);
        r.draw('lowSphere', '#ff1f3d', { emissive: 0.99 });
        s.pop();
      }
      s.push().translate(0, 50.5, -9).rotateX(HALF_PI).rotateY(reduced ? 0 : age * 1.4).scale(25, 2.4, 25);
      r.draw('ringedDisc', '#ff3b4e', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 50.5, -8).rotateZ(reduced ? 0 : age * 1.4);
      s.push().scale(22, 22, 2.6);
      r.draw('thinTorus', '#ff3b4e', { alpha: 0.78, emissive: 0.92, depthWrite: false });
      s.pop();
      for (const scSide of [-1, 1]) {
        s.push().translate(scSide * 23.5, 0, 0).rotateZ(scSide > 0 ? 0 : Math.PI).scale(6.2, 8.4, 2.2);
        r.draw('crescent3d', '#ffd468', { roughness: 0.16, emissive: 0.86 });
        s.pop();
        s.push().translate(scSide * 26.8, 4.2, 0).rotateZ(scSide * -0.26).scale(scSide * 5.6, 2.8, 1.4);
        r.draw('wing', '#ffd875', { roughness: 0.18, emissive: 0.82 });
        s.pop();
      }
      s.pop();
      s.push().translate(0, 55.5, 1);
      s.push().translate(0, 12.2, 0).rotateX(HALF_PI).rotateZ(reduced ? 0.2 : -age * 2.2).scale(12.6, 12.6, 1.1);
      r.draw('ringedDisc', '#ffe89c', { alpha: 0.62, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 14.8, 0).rotateY(reduced ? 0.2 : age * 2.8).scale(3.4);
      r.draw('star3d', '#fff6dc', { emissive: 0.98 });
      s.pop();
      s.push().scale(13.8, 7.8, 13.8);
      r.draw('taperCyl', '#ffbe4d', { roughness: 0.18, rim: 0.65 });
      s.pop();
      for (let i = 0; i < 5; i++) {
        const ca = (i / 5) * TAU;
        const sx = Math.sin(ca) * 11.4, sz = Math.cos(ca) * 11.4;
        s.push().translate(sx, 6.6, sz).scale(3.4, 8.4, 3.4);
        r.draw('crystalSpire', '#ffe078', { roughness: 0.14, emissive: 0.42 });
        s.pop();
        s.push().translate(sx, 3.2, sz).scale(1.85, 1.45, 1.85);
        r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
        s.pop();
        s.push().translate(sx, 12.6, sz).rotateY(ca).rotateZ(HALF_PI).scale(1.85, 1.85, 0.75);
        r.draw('crescent3d', '#ffe8a2', { roughness: 0.16, emissive: 0.86 });
        s.pop();
        s.push().translate(sx, 11.2, sz).scale(1.75);
        r.draw('lowSphere', i % 2 === 0 ? '#ff2947' : '#fff2a6', { emissive: 0.96 });
        s.pop();
      }
      s.push().translate(0, 1.5, 13.6).scale(3.6, 3.6, 2.2);
      r.draw('star3d', '#ff2947', { emissive: 0.95 });
      s.pop();
      for (const cSide of [-1, 1]) {
        s.push().translate(cSide * 8.4, 14.5, 0).rotateZ(cSide * -0.28).scale(cSide * 5.2, 2.6, 1.4);
        r.draw('wing', '#ffe078', { roughness: 0.18, emissive: 0.78 });
        s.pop();
      }
      s.push().translate(0, 11.4, 0).scale(4.2, 3.2, 4.2);
      r.draw('bellDome', '#ffd468', { roughness: 0.18, emissive: 0.76 });
      s.pop();
      s.push().translate(0, 13.8, 0).rotateZ(HALF_PI).scale(6.2, 6.2, 1.6);
      r.draw('crescent3d', '#ffe278', { roughness: 0.14, emissive: 0.90 });
      s.pop();
      s.push().translate(0, 17.6, 0).rotateY(reduced ? 0.2 : age * 3.2).scale(3.6);
      r.draw('star3d', '#fff2b8', { emissive: 0.98 });
      s.pop();
      s.pop();

      for (let i = 0; i < 4; i++) {
        const ea = (reduced ? 0 : age * (2.8 + windup * 1.8)) + (i / 4) * TAU;
        const bScale = 5.4 * (1 + windup * 0.25);
        s.push().translate(Math.cos(ea) * 30, 28 + Math.sin(ea * 2) * 5 + windup * 3, Math.sin(ea) * 24);
        s.push().scale(bScale, bScale, bScale);
        r.draw('sphere', '#231c30', { roughness: 0.20, rim: 0.68, rimColor: '#ff3b4e' });
        s.pop();
        s.push().translate(0, 6.8, 0).rotateZ(age * 7).scale(3.6 + windup * 1.4);
        r.draw('star3d', '#ffe855', { emissive: 0.99 });
        s.pop();
        s.pop();
      }
    }
    s.pop();
    s.pop();
    return;
  }

  if (e.kind === 'ghost') {
    // R033: ☠ Chibi Bobble-Skull Imp + `twistedRibbon` Phantom Wisp Tail + Crossbones Cape!
    const step = reduced ? 0 : Math.sin(age * 11.5) * 3.4;
    const skullRoll = reduced ? 0 : Math.sin(age * 5.2) * 0.085;
    const jawDrop = reduced ? 0 : Math.abs(Math.sin(age * 9.5)) * 1.65;
    s.push().translate(0, 6.5 + bob, 0);
    for (const side of [-1, 1]) {
      const fz = side < 0 ? step : -step;
      s.push().translate(side * 4.5, -2.5 + Math.max(0, -fz * 0.3), fz).scale(3.4, 2.5, 4.6);
      r.draw('sphere', '#fff6e8', { roughness: 0.34 });
      s.pop();
    }
    s.push().translate(0, 3.0, -1.0).scale(11.5, 11.0, 10.5);
    r.draw('coat', tint('#452338'), { roughness: 0.48, rim: 0.5, rimColor: '#ff5263' });
    s.pop();
    s.push().translate(0, -1.8, -5.8).scale(1.65);
    r.draw('star3d', '#ffe8a2', { emissive: 0.88 });
    s.pop();
    s.push().translate(0, 2.0, -8.5).rotateX(0.95).scale(3.2, 9.0, 3.2);
    r.draw('twistedRibbon', '#ff5978', { alpha: 0.48, emissive: 0.72, doubleSided: true, depthWrite: false });
    s.pop();
    // Cute miniature ivory bone-club waved at right side with lunar bone-clasp & imp bell
    s.push().translate(10.2, 5.2, 4.8).rotateX(0.75 + step * 0.08);
    s.push().scale(1.25, 9.2, 1.25);
    r.draw('cylinder', '#fff4de', { roughness: 0.30 });
    s.pop();
    s.push().translate(0, 5.0, 0).scale(2.4, 1.8, 1.8);
    r.draw('lowSphere', '#fff4de', { roughness: 0.30 });
    s.pop();
    s.push().translate(0, 6.2, 0).rotateZ(HALF_PI).scale(1.65, 1.65, 0.65);
    r.draw('crescent3d', '#ffe484', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 3.4, 0).scale(1.55, 1.25, 1.55);
    r.draw('bellDome', '#ffd875', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    s.pop();
    for (const cr of [-0.65, 0.65]) {
      s.push().translate(0, 3.5, 8.6).rotateZ(cr).scale(1.3, 9.5, 1.2);
      r.draw('cylinder', '#fff6e8', { roughness: 0.30, emissive: 0.22 });
      s.pop();
    }
    s.push().translate(0, 7.2, 8.8).rotateZ(reduced ? 0 : Math.sin(age * 7.5) * 0.22).scale(2.1, 2.4, 2.1);
    r.draw('bellDome', '#f2cf78', { roughness: 0.20, emissive: 0.46, doubleSided: true });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 2.5, 7.5, 8.8).rotateZ(wSide * -0.28).scale(wSide * 2.1, 1.1, 0.8);
      r.draw('wing', '#ffe89c', { roughness: 0.24, emissive: 0.42 });
      s.pop();
    }
    s.push().translate(0, 16.5, 1.2).rotateZ(skullRoll);
    s.push().scale(15.2, 14.6, 14.2);
    r.draw('head', tint('#fff6e8'), { roughness: 0.28, subsurface: 0.35, rim: 0.55, rimColor: '#ff4757' });
    s.pop();
    s.push().translate(0, 10.6, 11.4).rotateZ(HALF_PI).scale(2.8, 2.8, 0.95);
    r.draw('crescent3d', '#ffd468', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    for (const side of [-1, 1]) {
      const eyePop = flash ? 1.28 : 1.0;
      s.push().translate(side * 5.4, 0.5, 13.0).scale(3.6 * eyePop, 3.8 * eyePop, 1.8);
      r.draw('lowSphere', '#ff2442', { emissive: 0.99 });
      s.pop();
      s.push().translate(side * 5.0, 4.5, 13.2).rotateZ(side * -0.34).scale(3.8, 1.0, 1.1);
      r.draw('softBox', '#3d1c2e', { roughness: 0.4 });
      s.pop();
      s.push().translate(side * 9.8, -2.3, 11.0).scale(2.6, 1.5, 1.0);
      r.draw('lowSphere', '#ff8fa3', { alpha: 0.58, depthWrite: false });
      s.pop();
    }
    for (const tx of [-3.2, 0, 3.2]) {
      s.push().translate(tx, -9.7 - jawDrop, 11.8).scale(1.8, 2.5, 1.4);
      r.draw('softBox', '#fffaf0', { roughness: 0.28 });
      s.pop();
    }
    s.pop();
    s.pop();
  } else if (e.kind === 'bat') {
    // R034: 💣 Winged Lit Cartoon Fuse-Bomb + `twistedRibbon` Sizzling Fuse-Smoke Curl!
    const flap = reduced ? 0.22 : Math.sin(age * 15) * 0.58;
    const pulse = reduced ? 1 : (1 + Math.sin(age * 10) * 0.065);
    const bank = reduced ? 0 : Math.sin(age * 6.5) * 0.13;
    const blinkScale = (!reduced && Math.sin(age * 2.4) > 0.96) ? 0.25 : (flash ? 1.25 : 1.0);
    s.push().translate(0, 16.5 + bob, 0).rotateZ(bank).scale(pulse, pulse, pulse);
    s.push().scale(12.2, 12.2, 12.2);
    r.draw('sphere', tint('#241d32'), { roughness: 0.20, rim: 0.68, rimColor: '#ff4757' });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(12.6, 12.6, 3.0);
    r.draw('thinTorus', '#ff4757', { emissive: 0.76, roughness: 0.22 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 10.5, 2.5, -1).rotateZ(side * (0.20 + flap)).scale(side * 14.8, 5.4, 8.6);
      r.draw('wing', tint('#ff596e'), { roughness: 0.35, emissive: 0.28 });
      s.pop();
      s.push().translate(side * 4.4, 2.2, 11.2).scale(2.8, 3.2 * blinkScale, 1.4);
      r.draw('lowSphere', '#ffe855', { emissive: 0.98 });
      s.pop();
      s.push().translate(side * 4.2, 5.6, 11.2).rotateZ(side * -0.35).scale(3.4, 0.95, 1.0);
      r.draw('softBox', '#ff4757', { emissive: 0.72 });
      s.pop();
    }
    s.push().translate(0, -2.8, 11.8).rotateZ(HALF_PI).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ffe268', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(0, -5.2, 11.2).scale(1.55, 1.25, 1.55);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.74 });
    s.pop();
    s.push().translate(0, 12.0, 0).scale(5.4, 3.2, 5.4);
    r.draw('bellDome', '#f6cf78', { roughness: 0.18, emissive: 0.34, doubleSided: true });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * 5.2, 12.6, 0).rotateZ(fSide * -0.28).scale(fSide * 3.4, 1.65, 0.95);
      r.draw('wing', '#ffd468', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(0, 12.2, 0).rotateX(HALF_PI).rotateZ(reduced ? 0.3 : age * 5.2).scale(9.6, 9.6, 1.2);
    r.draw('ringedDisc', '#ff6b81', { alpha: 0.42, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(1.8, 16.2, 0).rotateZ(-0.35).scale(1.6, 6.5, 1.6);
    r.draw('cylinder', '#e5cfa4', { roughness: 0.45 });
    s.pop();
    s.push().translate(5.2, 23.2, -1.5).rotateY(age * 4).scale(2.6, 6.8, 2.6);
    r.draw('twistedRibbon', '#ffd89a', { alpha: 0.52, emissive: 0.85, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(4.2, 21.6, 0).rotateZ(HALF_PI).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#ffe878', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(4.2, 19.8, 0).rotateZ(age * 9).scale(5.6);
    r.draw('star3d', '#ffe855', { emissive: 0.99 });
    s.pop();
    s.push().translate(4.2, 19.8, 0).rotateY(1.1).rotateZ(-age * 7).scale(3.8);
    r.draw('star3d', '#ff3b30', { emissive: 0.98 });
    s.pop();
    s.pop();
  } else if (e.kind === 'slime') {
    // R035: 💣 Spiked Sea-Urchin Mine Bomb + `ringedDisc` Naval-Mine Seam Flange!
    const hopWave = reduced ? 0 : Math.abs(Math.sin(age * 5.6));
    const wobble = reduced ? 0 : Math.sin(age * 5.6 * 2) * 0.11;
    const spikeSpin = reduced ? 0 : age * 1.35;
    s.push().translate(0, 14.0 + hopWave * 3.6, 0).scale(1 + wobble, 1 - wobble, 1 + wobble);
    s.push().scale(16.8, 15.2, 16.8);
    r.draw('sphere', tint('#36203d'), { roughness: 0.22, rim: 0.65, rimColor: '#ff4757' });
    s.pop();
    s.push().scale(19.2, 2.6, 19.2);
    r.draw('ringedDisc', '#ff4757', { alpha: 0.76, emissive: 0.52, doubleSided: true });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 19.4, 1.2, 0).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.74 });
      s.pop();
    }
    s.push().rotateX(Math.PI * 0.5).scale(21.5 + hopWave * 3.2, 21.5 + hopWave * 3.2, 1.6);
    r.draw('thinTorus', '#ffd452', { alpha: 0.48, emissive: 0.86, depthWrite: false });
    s.pop();
    for (let k = 0; k < 8; k++) {
      const ka = (k / 8) * TAU + spikeSpin;
      s.push().rotateY(ka).translate(0, 2.5, 16.8).rotateX(Math.PI * 0.42).scale(3.2, 7.8, 3.2);
      r.draw('cone', k % 2 === 0 ? '#ff4757' : '#ffd452', { roughness: 0.24, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(0, 15.5, 0).scale(5.0, 3.4, 5.0);
    r.draw('cylinder', '#f0c46c', { roughness: 0.22 });
    s.pop();
    s.push().translate(0, 17.5, 0).scale(5.6, 2.6, 5.6);
    r.draw('bellDome', '#ffd468', { roughness: 0.18, emissive: 0.42, doubleSided: true });
    s.pop();
    s.push().translate(0, 18.8, 0).rotateZ(HALF_PI).scale(3.6, 3.6, 1.2);
    r.draw('crescent3d', '#ffe484', { roughness: 0.16, emissive: 0.78 });
    s.pop();
    for (const mSide of [-1, 1]) {
      s.push().translate(mSide * 4.8, 18.2, 0).rotateZ(mSide * -0.32).scale(mSide * 3.4, 1.6, 1.0);
      r.draw('wing', '#ff6b81', { roughness: 0.22, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(0, 21.0, 0).rotateZ(age * 6.5).scale(5.0);
    r.draw('star3d', '#ffe855', { emissive: 0.99 });
    s.pop();
    s.push().translate(0, 1.5, 14.8).scale(7.6, 7.2, 4.2);
    r.draw('head', '#fff6e8', { roughness: 0.28, emissive: 0.30 });
    s.pop();
    s.push().translate(0, 8.2, 15.6).rotateZ(HALF_PI).scale(2.6, 2.6, 0.95);
    r.draw('crescent3d', '#ffd468', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(0, 6.8, 15.8).scale(1.85, 1.45, 1.85);
    r.draw('bellDome', '#f6cf78', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const ex of [-2.5, 2.5]) {
      s.push().translate(ex, 2.0, 18.4).scale(1.6, 1.8, 1.0);
      r.draw('lowSphere', '#ff2442', { emissive: 0.98 });
      s.pop();
    }
    s.pop();
  } else if (e.kind === 'mage') {
    // R036 + v83: ☠💣 Skull Bomb-Tosser + Brim Chime-Bells + Lunar Hat-Tip Cradle + Dark-Moon Staff Horns!
    const heaveLift = windup * 6.5;
    const bombSwell = 1 + windup * 0.34;
    s.push().translate(0, bob, 0).rotateX(-windup * 0.14);
    s.push().translate(0, 12.5, 0).scale(13.8, 19.5, 12.8);
    r.draw('coat', tint('#6e2c52'), { roughness: 0.46, rim: 0.50, rimColor: '#ff6b8b' });
    s.pop();
    s.push().translate(0, 24.5, 1.8).scale(12.2, 11.8, 11.6);
    r.draw('head', tint('#fff5e4'), { roughness: 0.30, emissive: 0.20 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.2, 24.8, 12.6).scale(2.8 + windup * 0.5, 3.0 + windup * 0.5, 1.4);
      r.draw('lowSphere', '#ff2e63', { emissive: 0.99 });
      s.pop();
    }
    s.push().translate(0, 33.5, 1.0).rotateZ(-0.12);
    s.push().scale(18.5, 2.4, 18.5);
    r.draw('cylinder', '#4a1f3a', { roughness: 0.45 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 13.8, -0.6, 3.2).rotateZ(reduced ? 0 : Math.sin(age * 5.2 + bSide) * 0.16).scale(2.1, 2.3, 2.1);
      r.draw('bellDome', '#ff9ec4', { roughness: 0.20, emissive: 0.56, doubleSided: true });
      s.pop();
    }
    s.push().translate(0, 2.2, 0).scale(10.8, 2.0, 10.8);
    r.draw('torus', '#ff7aa8', { roughness: 0.28, emissive: 0.38 });
    s.pop();
    s.push().translate(0, 2.5, 10.8).rotateZ(0.35).scale(3.0, 3.0, 1.1);
    r.draw('crescent3d', '#ffe084', { roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 8.5, 0).scale(10.2, 15.5, 10.2);
    r.draw('cone', '#5e2849', { roughness: 0.45 });
    s.pop();
    s.push().translate(0, 15.6, 0).rotateZ(HALF_PI).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ffe288', { roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.push().translate(0, 14.2, 0).scale(2.2, 1.8, 2.2);
    r.draw('bellDome', '#ffd478', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const hSide of [-1, 1]) {
      s.push().translate(hSide * 3.4, 15.8, 0).rotateZ(hSide * -0.30).scale(hSide * 2.8, 1.4, 0.85);
      r.draw('wing', '#ff9ec4', { roughness: 0.22, emissive: 0.74 });
      s.pop();
    }
    s.push().translate(0, 17.6, 0).rotateY(age * 2.5).scale(2.2);
    r.draw('star3d', '#ff9ec4', { emissive: 0.88 });
    s.pop();
    s.pop();
    // Giant Lit Fuse-Bomb heaved overhead before throwing!
    s.push().translate(-13.5 + windup * 5.0, 22.0 + heaveLift + (reduced ? 0 : Math.sin(age * 5) * 1.8), 6.8);
    s.push().rotateY(-age * 2.4).scale(10.5 * bombSwell, 1.4, 10.5 * bombSwell);
    r.draw('ringedDisc', '#ff78b8', { alpha: 0.36, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateY(age * 3.2).scale(9.8 * bombSwell, 1.6, 9.8 * bombSwell);
    r.draw('thinTorus', '#ff5988', { alpha: 0.72, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().scale(7.2 * bombSwell, 7.2 * bombSwell, 7.2 * bombSwell);
    r.draw('sphere', '#231c30', { roughness: 0.20, rim: 0.68, rimColor: '#ff4757' });
    s.pop();
    s.push().translate(1.5, 8.5 * bombSwell, 0).rotateZ(age * 8).scale(4.4 + windup * 2.2);
    r.draw('star3d', '#ffe855', { emissive: 0.99 });
    s.pop();
    s.pop();
    // Skull-topped staff in left hand with `crescent3d` horns, dark-moon wings & glowing ruby eye-gems
    s.push().translate(13.5, 17, 4).scale(1.8, 25, 1.8);
    r.draw('cylinder', '#7d5c52', { roughness: 0.4 });
    s.pop();
    s.push().translate(13.5, 31.2, 4.0).rotateZ(HALF_PI).scale(6.8, 6.8, 2.2);
    r.draw('crescent3d', '#ff6b96', { roughness: 0.22, emissive: 0.62 });
    s.pop();
    s.push().translate(13.5, 27.2, 4.2).scale(1.75, 1.4, 1.75);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.76 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(13.5 + sSide * 6.8, 32.2, 4.0).rotateZ(sSide * -0.26).scale(sSide * 3.8, 1.9, 1.0);
      r.draw('wing', '#ff9ec4', { roughness: 0.20, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(13.5, 31.5, 4.4).scale(5.4, 5.2, 4.8);
    r.draw('head', '#fff6e8', { roughness: 0.28, emissive: 0.30 });
    s.pop();
    for (const ex of [-1.8, 1.8]) {
      s.push().translate(13.5 + ex, 31.8, 8.8).scale(1.15, 1.25, 0.8);
      r.draw('lowSphere', '#ff2947', { emissive: 0.98 });
      s.pop();
    }
    s.pop();
  } else {
    // R037: 🧨 Red TNT Powder-Keg Horned Skull Charger + `crescent3d` Bull-Ram Bumper + Rear Nitro Flames!
    const chargeLean = e.telegraph > 0 ? 0.34 : 0.10;
    const shudderX = (e.telegraph > 0 && !reduced) ? Math.sin(time * 42) * 1.35 : 0;
    const wheelSpin = reduced ? 0 : age * (e.telegraph > 0 ? 15 : 8.5);
    s.push().translate(shudderX, 15.5 + bob * 0.6, 0).rotateX(chargeLean);
    for (const wx of [-12.5, 12.5]) {
      for (const wz of [-6.5, 6.5]) {
        s.push().translate(wx, -10.5, wz).rotateX(wheelSpin);
        s.push().rotateZ(Math.PI * 0.5).scale(4.6, 2.2, 4.6);
        r.draw('cylinder', '#2b2238', { roughness: 0.35 });
        s.pop();
        s.push().translate(wx < 0 ? -1.3 : 1.3, 0, 0).scale(0.6, 6.8, 1.4);
        r.draw('softBox', '#ffd452', { emissive: 0.45 });
        s.pop();
        s.push().translate(wx < 0 ? -1.55 : 1.55, 0, 0).rotateZ(HALF_PI).scale(1.6);
        r.draw('star3d', '#ffe878', { emissive: 0.72 });
        s.pop();
        s.pop();
      }
    }
    s.push().rotateX(Math.PI * 0.5).scale(15.2, 21.0, 15.2);
    r.draw('cylinder', tint('#e0384c'), { roughness: 0.34, rim: 0.55, rimColor: '#ffd452' });
    s.pop();
    for (const bz of [-5.5, 5.5]) {
      s.push().translate(0, 0, bz).scale(15.6, 15.6, 3.2);
      r.draw('torus', '#ffd452', { roughness: 0.24, emissive: 0.38 });
      s.pop();
    }
    // Twin rear nitro exhaust flame cones + Helical Nitro Smoke Streamers
    for (const exSide of [-5.2, 5.2]) {
      const jet = 5.5 + windup * 6.5;
      s.push().translate(exSide, 2.5, -11.2).rotateX(-HALF_PI).scale(2.1, 1.45, 2.1);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.76 });
      s.pop();
      s.push().translate(exSide, 4.4, -11.4).rotateZ(HALF_PI).scale(1.85, 1.85, 0.7);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.82 });
      s.pop();
      s.push().translate(exSide, 2.5, -13.5).rotateX(-HALF_PI).scale(2.8, jet, 2.8);
      r.draw('cone', windup > 0 ? '#ffe855' : '#ff6b4a', { alpha: 0.84, emissive: 0.96, depthWrite: false });
      s.pop();
      if (!reduced) {
        s.push().translate(exSide, 2.5, -18.5 - windup * 3).rotateX(-HALF_PI).rotateY(age * 5).scale(2.1, 7.5 + windup * 5, 2.1);
        r.draw('twistedRibbon', '#ffb46e', { alpha: 0.56, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(0, -5.5, 16.5).rotateX(HALF_PI).rotateZ(HALF_PI).scale(9.5, 9.5, 3.0);
    r.draw('crescent3d', '#ffd452', { roughness: 0.22, emissive: 0.45 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 10.6, -4.8, 15.2).rotateZ(cSide * -0.28).scale(cSide * 4.4, 2.1, 1.2);
      r.draw('wing', '#ffe278', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    if (windup > 0) {
      s.push().translate(0, -2.0, 21.5).rotateZ(reduced ? 0.3 : age * 6.4).scale(11.8 + windup * 3.2, 11.8 + windup * 3.2, 1.5);
      r.draw('ringedDisc', '#ff4757', { alpha: 0.46, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 16.0, -2.0).scale(3.8, 3.5, 3.8);
    r.draw('cylinder', '#2b2238', { roughness: 0.3 });
    s.pop();
    s.push().translate(0, 18.2, -2.0).scale(4.6, 2.4, 4.6);
    r.draw('bellDome', '#ffd452', { roughness: 0.20, emissive: 0.44, doubleSided: true });
    s.pop();
    s.push().translate(0, 21.2, -2.0).rotateZ(age * 9).scale(5.4 + windup * 2.4);
    r.draw('star3d', '#ffe855', { emissive: 0.99 });
    s.pop();
    s.push().translate(0, 1.5, 12.8).scale(12.2, 11.6, 8.8);
    r.draw('head', '#fff6e8', { roughness: 0.28, emissive: 0.24 });
    s.pop();
    s.push().translate(0, 11.8, 14.6).rotateZ(HALF_PI).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe478', { roughness: 0.18, emissive: 0.82 });
    s.pop();
    for (const nSide of [-1, 1]) {
      s.push().translate(nSide * 5.8, 12.2, 14.2).rotateZ(nSide * -0.28).scale(nSide * 3.8, 1.85, 1.0);
      r.draw('wing', '#ffd86b', { roughness: 0.20, emissive: 0.76 });
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.8, 7.5, 9.5).rotateZ(side * -0.58).rotateX(0.28).scale(4.2, 12.5, 4.2);
      r.draw('cone', '#ffd996', { roughness: 0.26 });
      s.pop();
      s.push().translate(side * 4.4, 2.2, 20.2).scale(2.8 + windup * 0.6, 2.8 + windup * 0.6, 1.4);
      r.draw('lowSphere', '#ff1f3d', { emissive: 0.99 });
      s.pop();
      if (e.telegraph > 0 && !reduced) {
        const puff = (time * 3.5 + (side > 0 ? 0.5 : 0)) % 1;
        s.push().translate(side * (7.5 + puff * 6), -3.5, 19.5 + puff * 4).scale((1 - puff * 0.5) * 2.6);
        r.draw('lowSphere', '#ffe8b0', { alpha: (1 - puff) * 0.85, emissive: 0.8, depthWrite: false });
        s.pop();
      }
    }
    s.pop();
  }

  s.pop(); // yawOffset
}

/** Render a crisp 3D Stereoscopic Hero Portrait onto a character-selection <canvas> with a Starlight Astrolabe pedestal. */
export function render3DSurvivorPortrait(targetCanvas, heroId = 'bone', color = '#fff7ea', time = 0.4, yawOffset = 0, customRenderer = null) {
  const r = customRenderer || getArena3DRenderer();
  if (!r || !targetCanvas) return false;
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return false;

  const dpr = Math.min(2, typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1);
  const cssW = targetCanvas.width || 116;
  const cssH = targetCanvas.height || 150;
  const pw = Math.round(cssW * dpr), ph = Math.round(cssH * dpr);
  r.resize(pw, ph);
  buildShowcaseViewProj(r.viewProj, r.eyePos, {
    aspect: pw / Math.max(1, ph),
    fovY: 0.72,
    eye: [0, 29, 104],
    target: [0, 21, 0],
  });

  r.clearLights();
  r.addPointLight(34, 52, 48, 180, '#ffe8a8', 0.95);
  r.addPointLight(-32, 28, 36, 150, '#7ed4ff', 0.65);
  if (!r.beginFrame({
    keyDir: [-0.36, 0.70, 0.62],
    keyColor: [1.06, 0.98, 0.92],
    skyAmb: [0.54, 0.62, 0.84],
    groundAmb: [0.28, 0.34, 0.56],
    rimColor: [0.92, 0.96, 1.08],
  })) return false;

  const s = r.stack;
  // R084: Sapphire-Crystal & Thin-Film `ringedDisc` Astrolabe Turntable + 4 `crystalSpire` Corner Pylons
  s.push().translate(0, -3.2, 0).scale(24.8, 2.6, 24.8);
  r.draw('cylinder', '#f5c96b', { roughness: 0.24, rim: 0.55 });
  s.pop();
  s.push().translate(0, -1.2, 0).scale(22.6, 1.8, 22.6);
  r.draw('cylinder', '#1c2b66', { roughness: 0.32, emissive: 0.18, rim: 0.5, rimColor: '#7ed8ff' });
  s.pop();
  s.push().translate(0, 0.1, 0).rotateX(Math.PI * 0.5).rotateZ(time * 0.65).scale(27.5, 27.5, 1.8);
  r.draw('ringedDisc', '#7ee4ff', { alpha: 0.44, emissive: 0.85, aniso: 1.05, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.4, 0).rotateX(Math.PI * 0.5).rotateZ(-time * 0.6).scale(29.2, 29.2, 1.4);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.56, emissive: 0.82, depthWrite: false });
  s.pop();
  s.push().translate(0, -1.2, 24.6).rotateZ(HALF_PI).scale(3.4, 3.4, 1.1);
  r.draw('crescent3d', '#ffe488', { roughness: 0.16, emissive: 0.84 });
  s.pop();
  for (const eSide of [-1, 1]) {
    s.push().translate(eSide * 4.6, -1.0, 24.4).rotateZ(eSide * -0.26).scale(eSide * 3.2, 1.6, 1.0);
    r.draw('wing', '#fff6dc', { roughness: 0.22, emissive: 0.68 });
    s.pop();
  }
  for (let pk = 0; pk < 4; pk++) {
    const pa = (pk / 4) * TAU + time * 0.5;
    s.push().translate(Math.cos(pa) * 23.5, 2.2, Math.sin(pa) * 23.5);
    s.push().scale(2.1, 5.4, 2.1);
    r.draw('crystalSpire', '#dceeff', { roughness: 0.12, emissive: 0.58, aniso: 0.95 });
    s.pop();
    s.push().translate(0, 2.4, 0).scale(2.5, 1.6, 2.5);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(Math.cos(pa) * 1.8, 1.8, Math.sin(pa) * 1.8).rotateY(-pa).rotateZ(-0.25).scale(2.4, 1.25, 0.85);
    r.draw('wing', '#fff8ee', { roughness: 0.20, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 3.6, 0).rotateZ(HALF_PI).scale(1.45, 1.45, 0.65);
    r.draw('crescent3d', '#ffe278', { roughness: 0.14, emissive: 0.86 });
    s.pop();
    s.pop();
  }
  for (let i = 0; i < 3; i++) {
    const sa = time * 1.15 + (i * TAU) / 3;
    s.push().translate(Math.cos(sa) * 24, 18 + Math.sin(sa * 2) * 8, Math.sin(sa) * 16).rotateY(time * 2.6).scale(2.5);
    r.draw('star3d', i === 0 ? '#ffe478' : '#9ae8ff', { alpha: 0.88, emissive: 0.95 });
    s.pop();
  }
  r.drawShadow(0, 0.1, 0, 17, 12, 0.34);
  const previewCast = Math.max(0, Math.sin(time * 1.5) - 0.65) * 1.9;
  draw3DSurvivorHero(r, {
    variant: heroId,
    boneColor: '#fff7eb',
    time,
    walking: false,
    facing: 1,
    headingYaw: 0.24 + yawOffset,
    attackPulse: previewCast,
  });

  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  ctx.drawImage(r.canvas, 0, 0, targetCanvas.width, targetCanvas.height);
  return true;
}

/** Render a 3D Stereoscopic Bestiary Hazard / Boss Portrait onto an enemy card <canvas>. */
export function render3DEnemyPortrait(targetCanvas, enemyId = 'ghost', time = 0.6, stage = 3, customRenderer = null) {
  const r = customRenderer || getArena3DRenderer();
  if (!r || !targetCanvas) return false;
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return false;

  const dpr = Math.min(2, typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1);
  const cssW = targetCanvas.width || 64;
  const cssH = targetCanvas.height || 64;
  const pw = Math.round(cssW * dpr), ph = Math.round(cssH * dpr);
  r.resize(pw, ph);

  const isBoss = enemyId === 'boss';
  buildShowcaseViewProj(r.viewProj, r.eyePos, {
    aspect: pw / Math.max(1, ph),
    fovY: 0.72,
    eye: isBoss ? [0, 38, 122] : [0, 24, 78],
    target: isBoss ? [0, 31, 0] : [0, 15, 0],
  });

  r.clearLights();
  r.addPointLight(28, 46, 44, 165, '#ff8e72', 0.95);
  if (!r.beginFrame({
    keyDir: [-0.36, 0.68, 0.65],
    keyColor: [1.04, 0.96, 0.90],
    skyAmb: [0.50, 0.56, 0.78],
    groundAmb: [0.26, 0.30, 0.48],
    rimColor: [1.0, 0.76, 0.86],
  })) return false;

  const s = r.stack;
  const ringR = isBoss ? 24 : 15;
  s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).rotateZ(time * 0.9).scale(ringR * 1.12, ringR * 1.12, 1.8);
  r.draw('ringedDisc', '#ff3b4e', { alpha: 0.38, emissive: 0.86, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.3, 0).rotateX(Math.PI * 0.5).scale(ringR, ringR, 2.2);
  r.draw('thinTorus', '#ff3b4e', { alpha: 0.68, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.45, 0).rotateX(Math.PI * 0.5).rotateZ(-time * 1.2).scale(ringR * 0.72, ringR * 0.72, 1.6);
  r.draw('thinTorus', '#ffd468', { alpha: 0.62, emissive: 0.88, depthWrite: false });
  s.pop();
  for (let pk = 0; pk < 4; pk++) {
    const pa = (pk / 4) * TAU - time * 0.6;
    s.push().translate(Math.cos(pa) * (ringR * 0.96), 1.8, Math.sin(pa) * (ringR * 0.96));
    s.push().scale(1.6, isBoss ? 4.6 : 3.2, 1.6);
    r.draw('crystalSpire', pk % 2 === 0 ? '#ffd468' : '#ff5978', { roughness: 0.14, emissive: 0.68 });
    s.pop();
    s.push().translate(0, isBoss ? 2.8 : 2.1, 0).rotateZ(HALF_PI).scale(1.35, 1.35, 0.6);
    r.draw('crescent3d', '#ffe288', { roughness: 0.16, emissive: 0.84 });
    s.pop();
    s.push().translate(0, -0.8, 0).scale(2.1, 1.4, 2.1);
    r.draw('bellDome', '#ff6b81', { roughness: 0.20, emissive: 0.42, doubleSided: true });
    s.pop();
    s.pop();
  }
  s.push().translate(0, 1.3, ringR * 0.98);
  s.push().rotateZ(HALF_PI).scale(isBoss ? 3.2 : 2.3, isBoss ? 3.2 : 2.3, 0.95);
  r.draw('crescent3d', '#ff6b81', { roughness: 0.16, emissive: 0.88 });
  s.pop();
  s.push().translate(0, 0.5, 0.5).rotateY(time * 2.4).scale(isBoss ? 1.9 : 1.4);
  r.draw('star3d', '#fff0b8', { roughness: 0.14, emissive: 0.96 });
  s.pop();
  for (const eSide of [-1, 1]) {
    s.push().translate(eSide * (isBoss ? 3.6 : 2.6), 0.35, -0.2).rotateZ(eSide * -0.26).scale(eSide * (isBoss ? 3.2 : 2.3), 1.45, 0.82);
    r.draw('wing', '#ffd468', { roughness: 0.18, emissive: 0.82 });
    s.pop();
  }
  s.pop();
  r.drawShadow(0, 0.1, 0, isBoss ? 22 : 14, isBoss ? 14 : 10, 0.34);
  s.push().rotateY(Math.sin(time * 0.9) * 0.38);
  draw3DArenaEnemy(r, {
    kind: enemyId,
    boss: isBoss,
    stage: isBoss ? stage : 1,
    r: isBoss ? 24 : 16,
    age: time,
    flash: 0,
    slow: 0,
    telegraph: Math.max(0, Math.sin(time * 1.4) - 0.7) * 0.8,
  }, time, false);
  s.pop();

  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  ctx.drawImage(r.canvas, 0, 0, targetCanvas.width, targetCanvas.height);
  return true;
}

/**
 * Draw Realistic 3D Deep-Space Interstellar Cosmos (ZERO square tiles, ZERO blocks, ZERO toy buildings):
 * - Luminous 3D Spiral Galaxy Core & Relativistic Accretion Disc deep beneath (0, 0) (Z = -92)
 * - Authentic Banded Gas Giants (Saturnian Cassini rings, Ice Giants, Jovian Worlds & Moons) (Z = -225..-82)
 * - Natural Silicate/Iron Asteroid Clusters, Active Ion-Tail Comets, Binary Pulsars & Volumetric 3D Starfield
 */
export function draw3DCosmicSpaceProps(r, camera, halfW, halfH, tiltBlend, animT, reduced) {
  const s = r.stack;

  // R009: 4-Arm Grand-Design Barred Spiral Galaxy & Relativistic Accretion Disc beneath (0, 0)
  if (Math.hypot(camera.x, camera.y) < Math.max(halfW, halfH) + 340) {
    const galSpin = reduced ? 0.35 : animT * 0.08;
    s.push().translate(0, 0, -96).rotateX(0.18).rotateZ(-0.24);
    r.drawHalo?.(0, 0, 0, 188, 175, '#6898ff', 0.25);
    r.drawHalo?.(0, 0, 2, 86, 78, '#ffd28a', 0.38);
    // Barred Galactic Bulge + Quasar Singularity Core + Relativistic Accretion Disc
    s.push().rotateZ(galSpin).scale(38, 14, 7);
    r.draw('lowSphere', '#ffcf86', { alpha: 0.56, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().scale(24, 24, 11);
    r.draw('lowSphere', '#f4b968', { alpha: 0.72, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().scale(11, 11, 8);
    r.draw('sphere', '#fff6df', { emissive: 0.98, roughness: 0.1 });
    s.pop();
    s.push().rotateZ(-galSpin * 2.2).scale(15.5);
    r.draw('star3d', '#fff9e6', { alpha: 0.92, emissive: 0.99, depthWrite: false });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().rotateZ(galSpin + (bSide > 0 ? 0 : Math.PI)).translate(28, 0, 1.5).scale(6.8, 12.4, 1.8);
      r.draw('crescent3d', '#ffe298', { alpha: 0.68, emissive: 0.92, depthWrite: false });
      s.pop();
      s.push().rotateZ(galSpin + (bSide > 0 ? 0 : Math.PI)).translate(34, bSide * 4.5, 1.8).rotateZ(bSide * -0.28).scale(bSide * 10.5, 4.8, 1.6);
      r.draw('wing', '#ffe8a8', { alpha: 0.48, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    // Bipolar Relativistic Fermi Gamma-Ray Bubbles & Polar Micro-Jet above/below Galactic Nucleus!
    for (const pole of [-1, 1]) {
      s.push().translate(0, 0, pole * 24).rotateX(pole > 0 ? HALF_PI : -HALF_PI).scale(22, 28, 22);
      r.draw('bellDome', pole > 0 ? '#9e7eff' : '#64d8ff', { alpha: 0.22, emissive: 0.88, aniso: 1.12, doubleSided: true, depthWrite: false });
      s.pop();
    }
    if (!reduced) {
      s.push().rotateX(HALF_PI).rotateY(galSpin * 4).scale(3.6, 52, 3.6);
      r.draw('twistedRibbon', '#ffe6a8', { alpha: 0.34, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
    }
    for (const armSide of [-1, 1]) {
      s.push().rotateZ(galSpin + (armSide > 0 ? 0.45 : Math.PI + 0.45)).translate(42, 0, 0).rotateZ(-0.62).scale(5.4, 46, 2.6);
      r.draw('twistedRibbon', armSide > 0 ? '#8ad8ff' : '#ffb8d8', { alpha: 0.28, emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().rotateZ(galSpin * 1.6).rotateX(HALF_PI).scale(64, 4.0, 64);
    r.draw('ringedDisc', '#ffd896', { alpha: 0.38, emissive: 0.82, aniso: 0.95, doubleSided: true, depthWrite: false });
    s.pop();
    // Coplanar Relativistic Dust & Ionized Gas Rings
    s.push().rotateZ(galSpin * 1.4).rotateX(HALF_PI).scale(48, 2.2, 48);
    r.draw('thinTorus', '#ffd896', { alpha: 0.56, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().rotateZ(-galSpin * 0.9).rotateX(HALF_PI).scale(96, 2.6, 96);
    r.draw('thinTorus', '#7ec8ff', { alpha: 0.38, emissive: 0.78, depthWrite: false });
    s.pop();
    s.push().rotateZ(galSpin * 0.6).rotateX(HALF_PI).scale(148, 3.0, 148);
    r.draw('thinTorus', '#9d86ff', { alpha: 0.26, emissive: 0.68, depthWrite: false });
    s.pop();
    // 4 Sweeping 3D Logarithmic Spiral Arms (2 primary grand-design arms + 2 secondary star-forming spurs)
    for (let arm = 0; arm < 4; arm++) {
      const isMajor = arm < 2;
      const armBase = (arm * HALF_PI) + galSpin + (isMajor ? 0 : 0.26);
      const steps = isMajor ? 14 : 9;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps;
        const rad = (isMajor ? 26 : 38) + u * (isMajor ? 172 : 128);
        const ang = armBase + u * (isMajor ? 2.85 : 2.25);
        const zWave = Math.sin(u * TAU + arm) * (isMajor ? 5.5 : 3.8);
        const starCol = i <= 3 ? '#ffe7b8' : (i % 4 === 0 ? '#ff98be' : (isMajor ? '#bfe0ff' : '#9ed6ff'));
        const sc = (isMajor ? 3.8 : 2.6) - u * (isMajor ? 1.5 : 1.1);
        s.push().orbitXY(rad, ang, zWave).scale(sc);
        r.draw('lowSphere', starCol, { alpha: (isMajor ? 0.84 : 0.62) - u * 0.30, emissive: 0.92, depthWrite: false });
        s.pop();
        if (isMajor && (i === 5 || i === 10)) {
          s.push().orbitXY(rad, ang, zWave - 1.5).rotateX(HALF_PI).scale(6.8, 5.2, 6.8);
          r.draw('bellDome', '#ff7eb8', { alpha: 0.24, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().orbitXY(rad, ang, zWave - 0.8).rotateZ(ang + HALF_PI).scale(5.4, 5.4, 1.2);
          r.draw('crescent3d', '#ffb8dc', { alpha: 0.56, emissive: 0.92, depthWrite: false });
          s.pop();
        }
      }
    }
    s.pop();
  }

  // 2. Deep-Field Astronomical Wonders: Ringed Gas/Ice Giants, Kerr Black Holes & Supernova Remnants (Z = -225..-88)
  const deepCell = 420;
  const dLeft = Math.floor((camera.x - halfW - 220) / deepCell);
  const dRight = Math.ceil((camera.x + halfW + 220) / deepCell);
  const dTop = Math.floor((camera.y - halfH - 220) / deepCell);
  const dBot = Math.ceil((camera.y + halfH + 220) / deepCell);
  // [bodyColor, bandColor, innerRing, outerRing, rimScatter, auroraTint]
  const planetClasses = [
    ['#dfc08a', '#be8e54', '#f2dfc0', '#b8cbe0', '#ffeac4', '#74f2ce'], // Saturnian Ochre Gas Giant
    ['#397fd4', '#285ea8', '#b8e8ff', '#7ec4f2', '#a8ebff', '#8cf5e2'], // Neptunian Azure Ice Giant
    ['#cc7e57', '#e8ceb0', '#dfc4a6', '#9eb4cc', '#ffd9b8', '#7ee8ff'], // Jovian Banded Storm Giant
    ['#46648c', '#2f4668', '#c8dcf2', '#8aa8cc', '#9ad8ff', '#6ef5c8'], // Super-Earth Ocean Exoplanet
  ];
  for (let dx = dLeft; dx <= dRight; dx++) {
    for (let dy = dTop; dy <= dBot; dy++) {
      const dHash = ((Math.imul(dx, 2654435761) ^ Math.imul(dy, 2246822519)) >>> 0);
      const slot = dHash % 7;
      const wx = dx * deepCell + 85 + (dHash % 250);
      const wy = dy * deepCell + 85 + ((dHash >>> 8) % 250);
      if (Math.hypot(wx, wy) < 235) continue;

      if (slot === 5 && ((dHash >>> 3) % 3) === 0) {
        // R010: Relativistic Kerr Black Hole + Gravitational Lensing Einstein Ring & Doppler Accretion Disc!
        const bhz = -148 - (dHash % 58);
        const bhSpin = reduced ? 0.5 : animT * 0.85 + dx;
        s.push().translate(wx, -wy, bhz).rotateZ(((dHash % 9) - 4) * 0.18);
        r.drawHalo?.(0, 0, -2, 56, 56, '#ff9e58', 0.28);
        s.push().scale(13.5);
        r.draw('sphere', '#05060f', { roughness: 0.95, rim: 0.92, rimColor: '#ffd89a' });
        s.pop();
        s.push().rotateX(HALF_PI - 0.24).rotateY(bhSpin).scale(38, 3.2, 38);
        r.draw('ringedDisc', '#ffb364', { alpha: 0.72, emissive: 0.92, aniso: 1.1, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateX(0.18).scale(16.8, 16.8, 2.2);
        r.draw('thinTorus', '#ffe6a8', { alpha: 0.68, emissive: 0.96, depthWrite: false });
        s.pop();
        s.push().translate(15.2, 0, 1.4).scale(6.8, 13.2, 1.6);
        r.draw('crescent3d', '#ffe898', { alpha: 0.86, emissive: 0.98, depthWrite: false });
        s.pop();
        for (const kSide of [-1, 1]) {
          s.push().translate(kSide * 22.5, kSide * 2.4, 1.2).rotateZ(kSide * -0.28).scale(kSide * 7.8, 3.6, 1.3);
          r.draw('wing', '#ffd898', { alpha: 0.62, emissive: 0.94, depthWrite: false });
          s.pop();
        }
        for (const pole of [-1, 1]) {
          s.push().translate(0, pole * 24, 0).rotateZ(pole < 0 ? Math.PI : 0).scale(4.6, 28, 4.6);
          r.draw('cone', '#7ee8ff', { alpha: 0.26, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, pole * 31.5, 0.8).rotateZ(pole < 0 ? Math.PI : 0).scale(4.4, 3.2, 4.4);
          r.draw('bellDome', '#8ceeff', { alpha: 0.44, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, pole * 26, 0).rotateY(bhSpin * 2.2 * pole).scale(2.6, 24, 2.6);
          r.draw('twistedRibbon', '#b8f4ff', { alpha: 0.38, emissive: 0.96, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, pole * 16.5, 1.2).rotateZ(bhSpin * 1.8).scale(3.8);
          r.draw('star3d', '#bff8ff', { alpha: 0.92, emissive: 0.99, depthWrite: false });
          s.pop();
        }
        s.pop();
        continue;
      }
      if (slot === 6 && ((dHash >>> 5) % 3) === 0) {
        // R011: Expanding Supernova Remnant (Crab / Veil Ionized Shockwave Filament Shell + Central Pulsar)!
        const snz = -162 - (dHash % 52);
        const snPulse = reduced ? 1 : (1 + Math.sin(animT * 0.7 + dy) * 0.04);
        s.push().translate(wx, -wy, snz).rotateZ((dHash % 11) * 0.3).scale(snPulse);
        r.drawHalo?.(0, 0, 0, 52, 46, '#ff6ea8', 0.22);
        r.drawHalo?.(0, 0, 1, 34, 34, '#64e8ff', 0.24);
        s.push().rotateX(0.42).scale(28, 28, 1.4);
        r.draw('ringedDisc', '#9ef2ff', { alpha: 0.32, emissive: 0.90, aniso: 1.05, doubleSided: true, depthWrite: false });
        s.pop();
        for (const dir of [-1, 1]) {
          s.push().rotateX(dir * 0.92).translate(0, 8, 0).scale(22, 16, 22);
          r.draw('bellDome', dir > 0 ? '#5ce4ff' : '#ff7ab8', {
            alpha: 0.26,
            emissive: 0.86,
            aniso: 1.15,
            doubleSided: true,
            depthWrite: false,
          });
          s.pop();
          s.push().translate(dir * 18.5, 0, 1.0).rotateZ(dir > 0 ? 0.15 : Math.PI + 0.15).scale(4.8, 9.6, 1.3);
          r.draw('crescent3d', '#ff9ec8', { alpha: 0.68, emissive: 0.94, depthWrite: false });
          s.pop();
        }
        s.push().rotateZ(reduced ? 0.2 : animT * 2.2 + dx).scale(4.6);
        r.draw('star3d', '#aef8ff', { alpha: 0.94, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().scale(2.8);
        r.draw('sphere', '#ebfbff', { emissive: 0.99 });
        s.pop();
        s.pop();
        continue;
      }
      if (slot === 3 && ((dHash >>> 3) % 3) === 0) {
        // v73: Hoag's Object Detached Ring Galaxy (`PGC 54559` Golden Core + Detached Sapphire OB Star Ring)!
        const hgz = -172 - (dHash % 48);
        const hgSpin = reduced ? 0.4 : animT * 0.22 + dx;
        s.push().translate(wx, -wy, hgz).rotateX(0.38).rotateZ(hgSpin * 0.4);
        r.drawHalo?.(0, 0, 0, 48, 42, '#72c8ff', 0.24);
        s.push().scale(6.8);
        r.draw('sphere', '#ffe6a6', { emissive: 0.96, roughness: 0.12 });
        s.pop();
        s.push().rotateZ(HALF_PI).scale(9.6, 9.6, 1.2);
        r.draw('crescent3d', '#ffe8a8', { alpha: 0.74, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().rotateZ(-hgSpin * 1.6).scale(8.8);
        r.draw('star3d', '#fff6d8', { alpha: 0.92, emissive: 0.99, depthWrite: false });
        s.pop();
        for (const hSide of [-1, 1]) {
          s.push().translate(hSide * 18.5, hSide * 2.2, 0.6).rotateZ(hSide * -0.28).scale(hSide * 7.2, 3.4, 1.2);
          r.draw('wing', '#9ed8ff', { alpha: 0.58, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().rotateX(HALF_PI).rotateY(hgSpin).scale(1.8, 18.5, 1.8);
        r.draw('twistedRibbon', '#9ed8ff', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(hgSpin).scale(26.5, 26.5, 1.6);
        r.draw('ringedDisc', '#72c8ff', { alpha: 0.56, emissive: 0.90, aniso: 1.05, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().scale(27.8, 27.8, 1.4);
        r.draw('thinTorus', '#bfe8ff', { alpha: 0.68, emissive: 0.92, depthWrite: false });
        s.pop();
        for (let hi = 0; hi < 6; hi++) {
          const ha = (hi / 6) * TAU + hgSpin;
          s.push().orbitXY(26.2, ha, 0.5).scale(1.85);
          r.draw('lowSphere', '#e8f8ff', { alpha: 0.92, emissive: 0.98, depthWrite: false });
          s.pop();
        }
        s.pop();
        continue;
      }
      if (slot === 4 && ((dHash >>> 4) % 3) === 0) {
        // v73: Red Supergiant Mass-Ejection Dust Shell (`Betelgeuse / VY CMa` Crimson Photosphere & Silicate Plume)!
        const rsz = -158 - (dHash % 50);
        const rsPulse = reduced ? 1 : (0.96 + Math.sin(animT * 1.1 + dy) * 0.04);
        s.push().translate(wx, -wy, rsz).rotateZ((dHash % 9) * 0.28).scale(rsPulse);
        r.drawHalo?.(0, 0, 0, 46, 46, '#ff6b4a', 0.28);
        s.push().scale(9.4);
        r.draw('sphere', '#ff6b4a', { emissive: 0.94, roughness: 0.22, rim: 0.72, rimColor: '#ffd488' });
        s.pop();
        s.push().rotateZ(reduced ? 0.3 : animT * 1.2 + dx).scale(11.6);
        r.draw('star3d', '#ffe298', { alpha: 0.90, emissive: 0.98, depthWrite: false });
        s.pop();
        s.push().translate(-8.5, -6.2, 1.2).rotateZ(0.45).scale(5.4, 9.6, 1.4);
        r.draw('crescent3d', '#ff9e68', { alpha: 0.68, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const pSide of [-1, 1]) {
          s.push().translate(pSide * 13.8, pSide * 3.2, 1.2).rotateZ(pSide * -0.28).scale(pSide * 6.8, 3.2, 1.2);
          r.draw('wing', '#ffc288', { alpha: 0.58, emissive: 0.90, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 4.5, 0).scale(19.5, 14.5, 19.5);
        r.draw('bellDome', '#ffb268', { alpha: 0.28, emissive: 0.84, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(6.5, 12.5, 1.0).rotateZ(-0.42).scale(3.8, 22, 3.8);
        r.draw('twistedRibbon', '#ffd494', { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.pop();
        continue;
      }
      if (slot >= 3) continue;

      const pz = -92 - (dHash % 118);
      const pRad = 19 + (dHash % 16);
      const pClass = (dHash >>> 4) % planetClasses.length;
      const [pBody, pBand, ringInner, ringOuter, pRim, auroraCol] = planetClasses[pClass];
      const driftZ = reduced ? 0 : Math.sin(animT * 0.45 + dx * 1.7 + dy) * 2.5;
      // Orient planet spin axis ~+Z with authentic astronomical axial obliquity (~24°-32°)
      s.push().translate(wx, -wy, pz + driftZ)
        .rotateZ(((dHash % 14) - 7) * 0.14)
        .rotateX(HALF_PI + ((dHash % 7) - 3) * 0.11);
      // Oblate Planetary Sphere + Dual Cloud Belts
      s.push().scale(pRad, pRad * 0.92, pRad);
      r.draw('sphere', pBody, { roughness: 0.56, subsurface: 0.22, rim: 0.62, rimColor: pRim });
      s.pop();
      s.push().scale(pRad * 0.99, pRad * 0.22, pRad * 0.99);
      r.draw('torus', pBand, { alpha: 0.55, roughness: 0.62 });
      s.pop();
      // R012: Polar Magnetospheric Aurora Ovals, Curtains & Magnetic-Pole Flares crowning North & South Poles!
      const aurPulse = reduced ? 0.52 : (0.42 + Math.sin(animT * 2.2 + dHash) * 0.16);
      for (const pole of [-1, 1]) {
        s.push().translate(0, pole * pRad * 0.84, 0).scale(pRad * 0.38, 1.4, pRad * 0.38);
        r.draw('thinTorus', auroraCol, { alpha: aurPulse, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().translate(0, pole * pRad * 0.92, 0).rotateZ(pole > 0 ? 0 : Math.PI).scale(pRad * 0.28, pRad * 0.18, pRad * 0.28);
        r.draw('bellDome', auroraCol, { alpha: aurPulse * 0.46, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, pole * pRad * 0.98, 0).rotateY(reduced ? 0.2 : animT * 1.4 * pole).scale(pRad * 0.12, pRad * 0.34, pRad * 0.12);
        r.draw('twistedRibbon', auroraCol, { alpha: aurPulse * 0.72, emissive: 0.94, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, pole * pRad * 1.06, 0).scale(pRad * 0.12);
        r.draw('star3d', '#e8ffff', { alpha: aurPulse * 0.88, emissive: 0.98, depthWrite: false });
        s.pop();
      }
      // R013: Jovian Great Red Spot Anticyclonic Storm Vortex & Eye-Wall Crescent on Banded Storm Giants
      if (pClass === 2) {
        const stormLon = (reduced ? 0.4 : animT * 0.24) + (dHash % 5);
        s.push().rotateY(stormLon).translate(0, -pRad * 0.22, pRad * 0.96);
        s.push().scale(pRad * 0.26, pRad * 0.16, pRad * 0.08);
        r.draw('lowSphere', '#e26b48', { roughness: 0.42, emissive: 0.22, rim: 0.45, rimColor: '#ffd9b8' });
        s.pop();
        s.push().translate(0, 0, pRad * 0.06).scale(pRad * 0.18, pRad * 0.14, 0.8);
        r.draw('crescent3d', '#ffd9b8', { alpha: 0.76, emissive: 0.84, depthWrite: false });
        s.pop();
        s.pop();
      }
      // R014: Coplanar Cassini-Division `ringedDisc` + Inner/Outer Shepherd Rings & Moonlets
      if (pClass <= 2) {
        s.push().scale(pRad * 1.98, 2.2, pRad * 1.98);
        r.draw('ringedDisc', ringInner, { alpha: 0.46, emissive: 0.24, roughness: 0.34, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().scale(pRad * 1.72, 1.8, pRad * 1.72);
        r.draw('thinTorus', ringInner, { alpha: 0.78, emissive: 0.26, roughness: 0.36 });
        s.pop();
        s.push().scale(pRad * 2.16, 1.4, pRad * 2.16);
        r.draw('thinTorus', ringOuter, { alpha: 0.54, emissive: 0.22, roughness: 0.40, depthWrite: false });
        s.pop();
        for (const arcSide of [-1, 1]) {
          const ra = (reduced ? 0.5 : animT * 0.22) + (arcSide > 0 ? 0 : Math.PI);
          s.push().rotateY(ra).translate(pRad * 1.94, 0, 0).rotateX(HALF_PI).scale(pRad * 0.22, pRad * 0.52, 1.0);
          r.draw('crescent3d', ringOuter, { alpha: 0.58, emissive: 0.46, depthWrite: false });
          s.pop();
        }
      }
      // R015 + v82: Natural Equatorial Moons + Enceladus-Style Helical Cryovolcanic Plume Geyser!
      const moonCount = 1 + ((dHash >>> 7) & 1);
      for (let mi = 0; mi < moonCount; mi++) {
        const ma = (reduced ? 0.9 : animT * (0.38 - mi * 0.14)) + dHash + mi * 2.4;
        const mDist = pRad * (2.46 + mi * 0.65);
        const mRad = pRad * (0.22 - mi * 0.05);
        s.push().translate(Math.cos(ma) * mDist, Math.sin(ma * 2) * 1.8, Math.sin(ma) * mDist);
        s.push().scale(mRad);
        r.draw('sphere', mi === 0 ? '#dce6f2' : '#e6d4b8', { roughness: 0.68, rim: 0.42, rimColor: pRim });
        s.pop();
        if (mi === 0 && pClass <= 1) {
          s.push().translate(0, -mRad * 2.1, 0).scale(mRad * 0.55, mRad * 2.4, mRad * 0.55);
          r.draw('cone', '#bfefff', { alpha: 0.42, emissive: 0.88, depthWrite: false });
          s.pop();
          for (const gSide of [-1, 1]) {
            s.push().translate(gSide * mRad * 1.4, -mRad * 2.2, 0).rotateZ(gSide * -0.28).scale(gSide * mRad * 1.1, mRad * 0.55, mRad * 0.4);
            r.draw('wing', '#dffaff', { alpha: 0.62, emissive: 0.92, depthWrite: false });
            s.pop();
          }
          s.push().translate(0, -mRad * 3.2, 0).rotateY(reduced ? 0.2 : animT * 2.4).scale(mRad * 0.45, mRad * 2.8, mRad * 0.45);
          r.draw('twistedRibbon', '#9ef4ff', { alpha: 0.48, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.pop();
      }
      s.pop();
    }
  }

  // 3. Mid-Space Interstellar Phenomena + Multi-Depth 3D Starfield (ZERO squares/blocks!)
  const cell = 260;
  const gLeft = Math.floor((camera.x - halfW - 140) / cell);
  const gRight = Math.ceil((camera.x + halfW + 140) / cell);
  const gTop = Math.floor((camera.y - halfH - 140) / cell);
  const gBot = Math.ceil((camera.y + halfH + 140) / cell);

  for (let gx = gLeft; gx <= gRight; gx++) {
    for (let gy = gTop; gy <= gBot; gy++) {
      const hash = ((Math.imul(gx, 374761393) ^ Math.imul(gy, 668265263)) >>> 0);
      const tx = gx * cell + 28 + (hash % 204);
      const ty = gy * cell + 28 + ((hash >>> 8) % 204);

      // Deep-field & mid-field 3D stars + subtle Z=0 battle-plane stardust motes for spatial reference
      const starZ = -175 + ((hash >>> 12) % 150);
      const starCol = (hash & 3) === 0 ? '#bfe0ff' : ((hash & 3) === 1 ? '#ffe5b4' : '#f4f8ff');
      s.push().translate(tx, -ty, starZ).scale(1.4 + (hash % 3) * 0.55);
      r.draw('lowSphere', starCol, { alpha: 0.82, emissive: 0.96, depthWrite: false });
      s.pop();
      const mx = gx * cell + ((hash >>> 15) % 220) + 20;
      const my = gy * cell + ((hash >>> 21) % 220) + 20;
      s.push().translate(mx, -my, -1.5).scale(0.95 + (hash & 1) * 0.35);
      r.draw('lowSphere', (hash & 2) ? '#9ed4ff' : '#ffe8c2', { alpha: 0.48, emissive: 0.90, depthWrite: false });
      s.pop();

      if (Math.hypot(tx, ty) <= 210) continue;

      const pick = hash % 26;
      if (pick <= 2) {
        // R017: Binary Silicate & Chondrite Asteroid System with Orbiting Dactyl Mini-Moonlet (zero blocks!)
        const spin = reduced ? 0.4 : animT * (0.35 + (hash % 3) * 0.12) + gx;
        const az = -46 - (hash % 32);
        const rockCol = (hash & 8) ? '#6c6763' : '#585a66';
        s.push().translate(tx, -ty, az);
        s.push().rotateX(0.55).scale(16.5, 16.5, 1.2);
        r.draw('thinTorus', '#9cb8dc', { alpha: 0.34, emissive: 0.68, depthWrite: false });
        s.pop();
        s.push().rotateX(spin * 0.7).rotateY(spin);
        s.push().scale(9.6, 6.8, 7.8);
        r.draw('lowSphere', rockCol, { roughness: 0.82, rim: 0.35, rimColor: '#9cb8dc' });
        s.pop();
        s.push().translate(-3.2, 5.6, 2.2).rotateZ(0.38).scale(1.6, 4.2, 1.6);
        r.draw('crystalSpire', '#bfe8ff', { roughness: 0.16, emissive: 0.78 });
        s.pop();
        s.push().translate(-3.2, 3.8, 2.2).scale(2.4, 1.6, 2.4);
        r.draw('bellDome', '#9ed8ff', { alpha: 0.48, emissive: 0.84, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(5.4, 1.8, -1.6).scale(5.6, 4.8, 5.2);
        r.draw('lowSphere', '#7d756d', { roughness: 0.85, rim: 0.30, rimColor: '#b8cbe0' });
        s.pop();
        s.pop();
        const moonA = (reduced ? 1.1 : animT * 0.95) + hash;
        s.push().orbitXY(16.5, moonA, Math.sin(moonA) * 3.2);
        s.push().scale(2.6, 2.1, 2.4);
        r.draw('lowSphere', '#857d76', { roughness: 0.80, rim: 0.35, rimColor: '#bcd2ec' });
        s.pop();
        s.push().translate(0, 0, 1.6).rotateX(HALF_PI).scale(2.1, 1.5, 2.1);
        r.draw('bellDome', '#bfe8ff', { alpha: 0.46, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 2.5).scale(1.35);
        r.draw('star3d', '#f0f8ff', { alpha: 0.90, emissive: 0.95, depthWrite: false });
        s.pop();
        s.push().rotateZ(moonA).scale(3.4, 3.4, 1.0);
        r.draw('crescent3d', '#cfe8ff', { alpha: 0.72, emissive: 0.86, depthWrite: false });
        s.pop();
        for (const dSide of [-1, 1]) {
          s.push().rotateZ(moonA).translate(dSide * 3.2, 0.4, 0).rotateZ(dSide * -0.26).scale(dSide * 2.2, 1.1, 0.75);
          r.draw('wing', '#cfe8ff', { alpha: 0.68, emissive: 0.88, depthWrite: false });
          s.pop();
        }
        s.pop();
        s.pop();
      } else if (pick === 3) {
        // v72: Helix Planetary Nebula ("Eye of God" `NGC 7293` O-III Inner Iris, H-Alpha Rim & Cometary Knots)!
        const hxz = -118 - (hash % 42);
        const hSpin = reduced ? 0.35 : animT * 0.28 + gy;
        s.push().translate(tx, -ty, hxz).rotateX(0.32).rotateZ(hSpin);
        r.drawHalo?.(0, 0, 0, 32, 26, '#58ecff', 0.28);
        s.push().scale(14.5, 11.8, 1.4);
        r.draw('ringedDisc', '#58ecff', { alpha: 0.54, emissive: 0.90, aniso: 1.05, doubleSided: true, depthWrite: false });
        s.pop();
        for (const lobe of [-1, 1]) {
          s.push().translate(0, 0, lobe * 4.5).rotateX(lobe > 0 ? HALF_PI : -HALF_PI).scale(9.2, 6.4, 9.2);
          r.draw('bellDome', '#72f2ff', { alpha: 0.22, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(lobe * 15.6, lobe * 2.4, 0.8).rotateZ(lobe > 0 ? -0.26 : 0.26).scale(lobe * 5.8, 2.8, 1.2);
          r.draw('wing', '#aefaff', { alpha: 0.64, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().scale(19.6, 15.8, 1.6);
        r.draw('thinTorus', '#ff7468', { alpha: 0.66, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().scale(21.4, 17.2, 1.2);
        r.draw('ringedDisc', '#ffd6a2', { alpha: 0.28, emissive: 0.86, doubleSided: true, depthWrite: false });
        s.pop();
        for (let ki = 0; ki < 6; ki++) {
          const ka = (ki / 6) * TAU;
          s.push().rotateZ(ka).translate(0, 9.8, 0.4).scale(1.4, 4.2, 1.4);
          r.draw('cone', '#ffd6a2', { alpha: 0.72, emissive: 0.86, depthWrite: false });
          s.pop();
          s.push().rotateZ(ka).translate(0, 8.2, 0.8).scale(1.5, 1.15, 1.5);
          r.draw('bellDome', '#aefaff', { alpha: 0.52, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().rotateZ(HALF_PI).scale(4.2, 4.2, 1.1);
        r.draw('crescent3d', '#ffe8a8', { alpha: 0.78, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().scale(2.3);
        r.draw('sphere', '#f2ffff', { emissive: 0.99 });
        s.pop();
        s.push().rotateZ(reduced ? 0.3 : animT * 1.6 + gy).scale(3.6);
        r.draw('star3d', '#ffffff', { alpha: 0.92, emissive: 1.0, depthWrite: false });
        s.pop();
        s.pop();
      } else if (pick === 4) {
        // v69 + v104: Active Galactic Nucleus Relativistic Blazar Jet & Accretion Torus (`M87*` MHD Shock Wings & Standing-Shock Bell)!
        const agnz = -138 - (hash % 42);
        const jSpin = reduced ? 0.4 : animT * 0.65 + gx;
        s.push().translate(tx, -ty, agnz).rotateZ(-0.52 + (hash % 5) * 0.18).rotateX(0.46);
        r.drawHalo?.(0, 0, 0, 32, 32, '#ffaa58', 0.28);
        s.push().rotateZ(jSpin).scale(16.5, 16.5, 1.6);
        r.draw('ringedDisc', '#ff9e48', { alpha: 0.78, emissive: 0.94, aniso: 1.08, doubleSided: true, depthWrite: false });
        s.pop();
        for (const mSide of [-1, 1]) {
          s.push().translate(mSide * 13.8, 1.6, 0.8).rotateZ(mSide * -0.26).scale(mSide * 5.6, 2.6, 1.2);
          r.draw('wing', '#ffd89c', { alpha: 0.68, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().translate(4.8, 0, 0.5).scale(3.8, 6.2, 1.2);
        r.draw('crescent3d', '#ffe294', { alpha: 0.84, emissive: 0.96, depthWrite: false });
        s.pop();
        s.push().scale(5.2, 5.2, 1.2);
        r.draw('thinTorus', '#ffe498', { alpha: 0.78, emissive: 0.96, depthWrite: false });
        s.pop();
        s.push().scale(3.4);
        r.draw('sphere', '#140c24', { roughness: 0.08, rim: 0.92, rimColor: '#ffd478' });
        s.pop();
        s.push().translate(0, -10.5, -1.2).rotateZ(Math.PI).scale(2.2, 16, 2.2);
        r.draw('cone', '#7ce8ff', { alpha: 0.24, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().translate(0, -14.2, -1.2).rotateZ(Math.PI).scale(2.8, 2.1, 2.8);
        r.draw('bellDome', '#7ce8ff', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 18.5, 1.5).scale(2.8, 32, 2.8);
        r.draw('taperCyl', '#6ce8ff', { alpha: 0.38, emissive: 0.96, depthWrite: false });
        s.pop();
        s.push().translate(0, 24.5, 1.5).scale(4.2, 3.2, 4.2);
        r.draw('bellDome', '#8ceeff', { alpha: 0.42, emissive: 0.94, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 17.5, 1.5).rotateY(jSpin * 2).scale(3.6, 28, 3.6);
        r.draw('twistedRibbon', '#aef6ff', { alpha: 0.62, emissive: 0.98, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 12.0, 1.6).rotateZ(jSpin * 1.5).scale(3.8);
        r.draw('star3d', '#ffe898', { alpha: 0.90, emissive: 0.99, depthWrite: false });
        s.pop();
        s.pop();
      } else if (pick === 5 || pick === 6) {
        // R016: Active Deep-Space Twin-Tail Ice Comet (`crystalSpire` ice nucleus + Coma Halo + Bow-Shock Wings + Twin Tails)!
        const cAng = -0.58 - (hash % 5) * 0.09;
        const cz = -58 - (hash % 36);
        const pulse = reduced ? 1 : (0.88 + Math.sin(animT * 3.2 + gx) * 0.12);
        s.push().translate(tx, -ty, cz).rotateZ(cAng);
        r.drawHalo?.(0, 0, 0, 18, 18, '#7ee8ff', 0.34);
        s.push().scale(8.8 * pulse, 8.8 * pulse, 1.2);
        r.draw('ringedDisc', '#9ef4ff', { alpha: 0.38, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(-3.8, 0, 0.4).scale(4.6, 6.8, 1.2);
        r.draw('crescent3d', '#9ef6ff', { alpha: 0.72, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const side of [-1, 1]) {
          s.push().translate(2.5, side * 4.8, 0).rotateZ(side * -0.45).scale(5.2, side * 2.6, 1.2);
          r.draw('wing', '#7ee8ff', { alpha: 0.46, emissive: 0.90, depthWrite: false });
          s.pop();
        }
        s.push().scale(4.6 * pulse, 4.2 * pulse, 4.2 * pulse);
        r.draw('sphere', '#eaffff', { emissive: 0.96, roughness: 0.15 });
        s.pop();
        s.push().translate(-1.8, 0, 0.4).rotateZ(HALF_PI).scale(5.4 * pulse, 3.8 * pulse, 5.4 * pulse);
        r.draw('bellDome', '#bff8ff', { alpha: 0.36, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(HALF_PI).scale(4.2, 7.8, 4.2);
        r.draw('crystalSpire', '#ffffff', { emissive: 0.98, roughness: 0.08 });
        s.pop();
        // Straight Anti-Solar Cyan Ion Plasma Tail + Magnetic Reconnection Lunar Knot & Bell
        s.push().translate(22, 0, -1).rotateZ(-HALF_PI).scale(3.6, 40, 3.6);
        r.draw('taperCyl', '#6ce0ff', { alpha: 0.36, emissive: 0.92, depthWrite: false });
        s.pop();
        s.push().translate(28, 0, -0.8).scale(3.4, 4.6, 1.0);
        r.draw('crescent3d', '#aef8ff', { alpha: 0.68, emissive: 0.92, depthWrite: false });
        s.pop();
        s.push().translate(25.5, 0, -0.4).rotateZ(HALF_PI).scale(2.8, 2.1, 2.8);
        r.draw('bellDome', '#7ee8ff', { alpha: 0.52, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(31.2, 0, -0.4).rotateZ(reduced ? 0.3 : animT * 3.2).scale(1.85);
        r.draw('star3d', '#e8fbff', { alpha: 0.92, emissive: 0.98, depthWrite: false });
        s.pop();
        // Curved Golden Silicate Helical Dust Tail
        s.push().translate(20, 5.2, -1.5).rotateZ(-HALF_PI + 0.24).scale(5.4, 34, 5.4);
        r.draw('twistedRibbon', '#ffe9c4', { alpha: 0.34, emissive: 0.86, doubleSided: true, depthWrite: false });
        s.pop();
        for (let di = 1; di <= 3; di++) {
          s.push().translate(di * 11.5, di * di * 1.15, -1.5).scale(2.3 - di * 0.42);
          r.draw('lowSphere', '#fff0cf', { alpha: 0.58 - di * 0.12, emissive: 0.86, depthWrite: false });
          s.pop();
        }
        s.pop();
      } else if (pick === 7) {
        // v66: Circumstellar Protoplanetary Debris Disc & Newborn T-Tauri Protostar with Forming Protoplanet!
        const pdSpin = reduced ? 0.5 : animT * 0.52 + gx;
        const pdz = -96 - (hash % 42);
        s.push().translate(tx, -ty, pdz).rotateX(0.62).rotateZ(((hash % 5) - 2) * 0.24);
        r.drawHalo?.(0, 0, 0, 28, 28, '#ffd494', 0.28);
        s.push().rotateZ(pdSpin * 0.45).scale(22, 22, 1.8);
        r.draw('ringedDisc', '#e8b678', { alpha: 0.72, emissive: 0.76, roughness: 0.24, aniso: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(-pdSpin * 0.3).scale(12.5, 12.5, 1.4);
        r.draw('ringedDisc', '#ffe5a8', { alpha: 0.82, emissive: 0.92, aniso: 1.02, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().scale(4.6);
        r.draw('sphere', '#fff4d2', { emissive: 0.98, roughness: 0.08 });
        s.pop();
        s.push().rotateZ(pdSpin * 1.4).scale(6.2);
        r.draw('star3d', '#fff8dc', { alpha: 0.92, emissive: 0.99, depthWrite: false });
        s.pop();
        for (const pole of [-1, 1]) {
          s.push().translate(0, 0, pole * 12.5).rotateX(pole > 0 ? HALF_PI : -HALF_PI).scale(2.6, 16.5, 2.6);
          r.draw('cone', '#9ef2ff', { alpha: 0.28, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, 0, pole * 19.2).rotateX(pole > 0 ? HALF_PI : -HALF_PI).rotateZ(HALF_PI).scale(3.2, 3.2, 1.0);
          r.draw('crescent3d', '#ffe6a2', { alpha: 0.72, emissive: 0.94, depthWrite: false });
          s.pop();
          if (!reduced) {
            s.push().translate(0, 0, pole * 14).rotateX(pole > 0 ? HALF_PI : -HALF_PI).rotateY(pdSpin * 2 * pole).scale(1.6, 14.5, 1.6);
            r.draw('twistedRibbon', '#ffe8b0', { alpha: 0.36, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
          }
        }
        s.push().scale(6.2, 4.2, 6.2);
        r.draw('bellDome', '#ffd898', { alpha: 0.24, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().orbitXY(16.8, pdSpin, 0.8);
        s.push().scale(2.1);
        r.draw('sphere', '#86dcff', { emissive: 0.72, roughness: 0.20, rim: 0.65 });
        s.pop();
        s.push().translate(0, 0, 1.4).rotateX(HALF_PI).scale(2.6, 1.8, 2.6);
        r.draw('bellDome', '#9ef6ff', { alpha: 0.46, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 2.6).rotateZ(-pdSpin * 2).scale(1.65);
        r.draw('star3d', '#e8fbff', { alpha: 0.92, emissive: 0.98, depthWrite: false });
        s.pop();
        s.push().rotateZ(pdSpin).scale(3.6, 3.6, 1.1);
        r.draw('crescent3d', '#aef4ff', { alpha: 0.78, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().rotateZ(pdSpin).translate(wSide * 3.8, 0.4, 0).rotateZ(wSide * -0.26).scale(wSide * 2.8, 1.4, 0.85);
          r.draw('wing', '#bfefff', { alpha: 0.78, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.pop();
        s.pop();
      } else if (pick === 8) {
        // v68 + v103: Supernova Remnant Pulsar-Wind Filament Shell (`Veil / Crab` Synchrotron Wings, Arcs & Pulsar Flare)!
        const snz = -114 - (hash % 42);
        const snSpin = reduced ? 0.35 : animT * 0.48 + gy;
        s.push().translate(tx, -ty, snz).rotateZ(snSpin * 0.32);
        r.drawHalo?.(0, 0, 0, 32, 32, '#ff78a8', 0.25);
        s.push().rotateX(0.48).scale(20.5, 20.5, 1.6);
        r.draw('ringedDisc', '#6ce8ff', { alpha: 0.44, emissive: 0.88, aniso: 1.05, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateX(0.48).rotateZ(-snSpin * 0.6).scale(22.2, 22.2, 1.2);
        r.draw('thinTorus', '#ff9ec4', { alpha: 0.56, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const pole of [-1, 1]) {
          s.push().translate(0, pole * 8.4, 0).rotateZ(pole > 0 ? 0 : Math.PI).scale(9.2, 6.8, 9.2);
          r.draw('bellDome', pole > 0 ? '#ff82b2' : '#72f5dc', { alpha: 0.28, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(pole * 14.2, 0, 0.8).rotateZ(pole > 0 ? 0.2 : Math.PI + 0.2).scale(3.8, 7.6, 1.1);
          r.draw('crescent3d', '#9ef6ff', { alpha: 0.68, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(pole * 16.4, pole * 4.2, 1.2).rotateZ(pole * -0.28).scale(pole * 6.8, 3.2, 1.2);
          r.draw('wing', pole > 0 ? '#ffb8d8' : '#8efae4', { alpha: 0.66, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        for (const [ang, fCol] of [[0.3, '#ff6e9c'], [1.35, '#72f5dc'], [2.4, '#ffd280']]) {
          s.push().rotateZ(ang).scale(3.4, 22.5, 3.4);
          r.draw('twistedRibbon', fCol, { alpha: 0.52, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 0, 1.8).rotateZ(reduced ? 0.2 : animT * 2.2).scale(3.4);
        r.draw('star3d', '#ffffff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().scale(2.6);
        r.draw('sphere', '#ecffff', { emissive: 0.99 });
        s.pop();
        s.pop();
      } else if (pick === 9) {
        // v71 + v88: Hierarchical Triple-Star System (`Alpha Centauri` Lagrange Star-Knot & Dwarf Wake Ribbon)!
        const tsz = -112 - (hash % 40);
        const inOrb = reduced ? 0.5 : animT * 1.55 + gx;
        const outOrb = reduced ? 1.8 : animT * 0.48 + gy;
        s.push().translate(tx, -ty, tsz).rotateX(0.48).rotateZ(((hash % 5) - 2) * 0.22);
        r.drawHalo?.(0, 0, 0, 30, 30, '#ffdca2', 0.28);
        s.push().rotateZ(inOrb * 0.35).scale(14.8, 14.8, 1.4);
        r.draw('ringedDisc', '#ffd896', { alpha: 0.52, emissive: 0.86, aniso: 0.98, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 1.4).rotateX(HALF_PI).scale(4.2, 2.8, 4.2);
        r.draw('bellDome', '#ffe8b8', { alpha: 0.36, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 0.9).rotateZ(-inOrb).scale(2.15);
        r.draw('star3d', '#fff6d8', { alpha: 0.92, emissive: 0.98, depthWrite: false });
        s.pop();
        s.push().rotateZ(inOrb).scale(4.6, 4.6, 1.0);
        r.draw('crescent3d', '#ffe6a2', { alpha: 0.72, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().orbitXY(6.2, inOrb, 0).scale(3.8);
        r.draw('sphere', '#fff0b8', { emissive: 0.98, roughness: 0.08 });
        s.pop();
        s.push().orbitXY(7.4, inOrb + Math.PI, 0).scale(3.1);
        r.draw('sphere', '#bfe8ff', { emissive: 0.96, roughness: 0.10 });
        s.pop();
        s.push().rotateX(0.32).scale(22.5, 22.5, 1.2);
        r.draw('thinTorus', '#ff9e78', { alpha: 0.38, emissive: 0.78, depthWrite: false });
        s.pop();
        s.push().orbitXY(22.5, outOrb, Math.sin(outOrb) * 4.5);
        s.push().scale(2.4);
        r.draw('sphere', '#ff8e68', { emissive: 0.90, roughness: 0.18 });
        s.pop();
        s.push().translate(0, 0, 1.2).rotateZ(HALF_PI).scale(2.8, 2.8, 0.9);
        r.draw('crescent3d', '#ffb894', { alpha: 0.74, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const pSide of [-1, 1]) {
          s.push().translate(pSide * 3.2, 0, 0.4).rotateZ(pSide * -0.28).scale(pSide * 3.4, 1.7, 0.9);
          r.draw('wing', '#ffd2b0', { alpha: 0.64, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().rotateZ(outOrb).translate(0, -4.5, 0).scale(1.4, 7.2, 1.4);
        r.draw('twistedRibbon', '#ffb894', { alpha: 0.54, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.pop();
        s.pop();
      } else if (pick === 10) {
        // Binary Star & Relativistic Millisecond Pulsar Lighthouse!
        const bOrb = reduced ? 0.6 : animT * 1.4 + gy;
        const bz = -72 - (hash % 34);
        s.push().translate(tx, -ty, bz).rotateX(0.55).rotateZ((hash % 7 - 3) * 0.22);
        r.drawHalo?.(0, 0, 0, 26, 26, '#8ad8ff', 0.28);
        s.push().scale(14.5, 14.5, 1.8);
        r.draw('thinTorus', '#7ad8ff', { alpha: 0.42, emissive: 0.88, depthWrite: false });
        s.pop();
        // Neutron Star + Sweeping Bipolar Relativistic Jet Cones + Roche-Lobe Accretion Stream
        s.push().rotateZ(bOrb - HALF_PI).scale(1.8, 18.5, 1.6);
        r.draw('twistedRibbon', '#ffcf86', { alpha: 0.58, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(Math.cos(bOrb) * 9.5, Math.sin(bOrb) * 9.5, 0).rotateY(reduced ? 0.2 : Math.sin(animT * 3.4) * 0.22);
        s.push().scale(3.4);
        r.draw('sphere', '#d8f6ff', { emissive: 0.98 });
        s.pop();
        s.push().translate(0, 0, 1.6).rotateZ(bOrb * 2).scale(2.4);
        r.draw('star3d', '#ffffff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
        s.pop();
        for (const dir of [-1, 1]) {
          s.push().translate(0, 0, dir * 11).rotateX(dir > 0 ? HALF_PI : -HALF_PI).scale(2.6, 19, 2.6);
          r.draw('cone', '#88e8ff', { alpha: 0.26, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, 0, dir * 5.8).rotateX(dir > 0 ? HALF_PI : -HALF_PI).scale(3.2, 2.4, 3.2);
          r.draw('bellDome', '#9ef6ff', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(dir * 5.2, 0, 0.8).rotateZ(dir * -0.32).scale(dir * 4.8, 2.4, 1.2);
          r.draw('wing', '#aef6ff', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.pop();
        s.push().rotateZ(bOrb).translate(0, 0, 0.9).scale(4.6, 4.6, 1.1);
        r.draw('crescent3d', '#ffe49e', { alpha: 0.72, emissive: 0.94, depthWrite: false });
        s.pop();
        // Mass-Transferring Companion K-Giant Star & Tidal Ring
        s.push().translate(-Math.cos(bOrb) * 12.5, -Math.sin(bOrb) * 12.5, 0);
        s.push().scale(4.8);
        r.draw('sphere', '#ffd088', { emissive: 0.90, roughness: 0.2 });
        s.pop();
        s.push().rotateZ(-bOrb).scale(7.2, 7.2, 1.1);
        r.draw('ringedDisc', '#ffd898', { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.pop();
        s.pop();
      } else if (pick === 11) {
        // v70 + v89: Magnetar Ultra-Field Starquake & Dipolar Magnetic Loops (`SGR 1806-20`)!
        const mgz = -122 - (hash % 42);
        const mSpin = reduced ? 0.45 : animT * 1.25 + gy;
        s.push().translate(tx, -ty, mgz).rotateX(0.42).rotateZ(mSpin * 0.4);
        r.drawHalo?.(0, 0, 0, 28, 28, '#8ae8ff', 0.28);
        s.push().translate(0, 0, 2.0).rotateZ(-mSpin * 1.8).scale(3.2);
        r.draw('star3d', '#ffe898', { alpha: 0.94, emissive: 0.99, depthWrite: false });
        s.pop();
        for (let ml = 0; ml < 4; ml++) {
          const ma = (ml / 4) * Math.PI;
          s.push().rotateY(ma).translate(8.2, 0, 0).scale(8.6, 12.4, 1.4);
          r.draw('thinTorus', ml % 2 === 0 ? '#7ce8ff' : '#c6a2ff', { alpha: 0.64, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().rotateX(0.38).scale(15.2, 15.2, 1.2);
        r.draw('ringedDisc', '#d6b8ff', { alpha: 0.56, emissive: 0.92, aniso: 1.05, doubleSided: true, depthWrite: false });
        s.pop();
        for (const dir of [-1, 1]) {
          s.push().translate(0, dir * 12.5, 0).rotateZ(dir > 0 ? 0 : Math.PI).scale(1.9, 8.2, 1.9);
          r.draw('crystalSpire', '#e8ffff', { alpha: 0.78, emissive: 0.96, depthWrite: false });
          s.pop();
          s.push().translate(0, dir * 16.4, 0.6).rotateZ(dir > 0 ? -HALF_PI : HALF_PI).scale(4.6, 4.6, 1.1);
          r.draw('crescent3d', '#9ef6ff', { alpha: 0.74, emissive: 0.95, depthWrite: false });
          s.pop();
          s.push().translate(dir * 11.2, 0, 0.6).rotateZ(dir * -0.30).scale(dir * 5.8, 2.8, 1.2);
          r.draw('wing', '#e2c8ff', { alpha: 0.54, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, dir * 15.8, 0).rotateZ(dir > 0 ? 0.14 : Math.PI + 0.14).scale(2.1, 7.6, 1.8);
          r.draw('twistedRibbon', '#9ef6ff', { alpha: 0.68, emissive: 0.95, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().scale(3.2);
        r.draw('sphere', '#f2ffff', { emissive: 0.99, roughness: 0.05 });
        s.pop();
        s.pop();
      } else if (pick === 12) {
        // v67: Gravitational Einstein-Ring Lensing Quasar (Relativistic Lensed Arcs & Micro-Quasar Core)!
        const eqSpin = reduced ? 0.4 : animT * 0.42 + gx;
        const eqz = -126 - (hash % 42);
        s.push().translate(tx, -ty, eqz).rotateX(0.34).rotateZ(eqSpin * 0.35);
        r.drawHalo?.(0, 0, 0, 30, 30, '#82e8ff', 0.30);
        s.push().scale(19.5, 19.5, 1.5);
        r.draw('ringedDisc', '#7ce8ff', { alpha: 0.56, emissive: 0.92, aniso: 1.08, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(-eqSpin * 0.6).scale(21.2, 21.2, 1.2);
        r.draw('thinTorus', '#ffe8a8', { alpha: 0.58, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const arcSide of [-1, 1]) {
          s.push().rotateZ(arcSide > 0 ? 0.35 : Math.PI + 0.35).translate(15.5, 0, 0.6).scale(5.4, 9.8, 1.4);
          r.draw('crescent3d', '#ffe39c', { alpha: 0.84, emissive: 0.96, aniso: 0.95, depthWrite: false });
          s.pop();
          s.push().translate(arcSide * 15.2, 0, 1.2).rotateX(HALF_PI).scale(3.4, 2.4, 3.4);
          r.draw('bellDome', '#aef8ff', { alpha: 0.42, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(arcSide * 11.8, arcSide * 4.2, 0.8).rotateZ(arcSide * -0.32).scale(arcSide * 6.2, 3.0, 1.2);
          r.draw('wing', '#d8f8ff', { alpha: 0.56, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, arcSide * 12.5, 1.2).rotateZ(arcSide > 0 ? 0.18 : Math.PI + 0.18).scale(1.8, 9.2, 1.6);
          r.draw('twistedRibbon', '#82e8ff', { alpha: 0.58, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().scale(3.6);
        r.draw('sphere', '#fff9e2', { emissive: 0.99, roughness: 0.05 });
        s.pop();
        s.push().translate(0, 0, 2.2).rotateZ(reduced ? 0.3 : animT * 1.8).scale(4.2);
        r.draw('star3d', '#aef8ff', { alpha: 0.94, emissive: 0.99, depthWrite: false });
        s.pop();
        s.pop();
      } else if (pick === 13) {
        // v72 + v87: Interacting Antennae Starburst Galaxies (`NGC 4038 / NGC 4039` Merger Shock Bridge & Starburst Flare)!
        const anz = -140 - (hash % 42);
        const aSpin = reduced ? 0.4 : animT * 0.24 + gx;
        s.push().translate(tx, -ty, anz).rotateX(0.44).rotateZ(aSpin * 0.35);
        r.drawHalo?.(0, 0, 0, 34, 28, '#ff82b8', 0.26);
        s.push().scale(6.8, 6.8, 1.1);
        r.draw('ringedDisc', '#ffb8dc', { alpha: 0.48, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(-aSpin * 0.6).scale(19.5, 19.5, 1.2);
        r.draw('thinTorus', '#9ed8ff', { alpha: 0.48, emissive: 0.90, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 1.4).rotateZ(reduced ? 0.3 : animT * 1.5).scale(2.6);
        r.draw('star3d', '#ffe898', { alpha: 0.94, emissive: 0.98, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 1.0).rotateZ(0.42).scale(5.4, 5.4, 1.2);
        r.draw('crescent3d', '#ffd6ec', { alpha: 0.72, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const cSide of [-1, 1]) {
          s.push().translate(cSide * 6.4, cSide * 2.4, 0);
          s.push().scale(9.6, 9.6, 1.3);
          r.draw('ringedDisc', '#ff82b8', { alpha: 0.58, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, 0, 1.2).rotateX(HALF_PI).scale(4.2, 2.8, 4.2);
          r.draw('bellDome', '#ffb8e2', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(cSide * 5.2, cSide * -2.2, 0.4).rotateZ(cSide * -0.32).scale(cSide * 6.6, 3.2, 1.4);
          r.draw('wing', '#ffb8e2', { alpha: 0.48, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().scale(3.2);
          r.draw('sphere', cSide > 0 ? '#fff2d6' : '#ffe4b8', { emissive: 0.98 });
          s.pop();
          s.push().translate(cSide * 9.5, cSide * 10.5, -0.8).rotateZ(cSide * -0.58).scale(2.8, 22.5, 2.2);
          r.draw('twistedRibbon', cSide > 0 ? '#9ed8ff' : '#cfeaff', { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          s.pop();
        }
        s.pop();
      } else if (pick === 14 || pick === 15) {
        // v87: Stellar Nursery Nebula Knot (Ionized Cocoon Disc + Newborn O-Type Protostar Flare)!
        const nz = -96 - (hash % 48);
        const nebCol = (hash & 16) ? '#ff7eb6' : '#5ed8ff';
        const pSway = reduced ? 0.18 : Math.sin(animT * 0.45 + gx) * 0.12;
        s.push().translate(tx, -ty, nz);
        r.drawHalo?.(0, 0, 0, 34, 24, nebCol, 0.22);
        s.push().rotateZ(reduced ? 0.25 : animT * 0.28).scale(11.6, 9.2, 1.1);
        r.draw('ringedDisc', nebCol, { alpha: 0.32, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 1.2, 1.6).rotateZ(reduced ? 0.2 : -animT * 1.4).scale(2.35);
        r.draw('star3d', '#ffffff', { alpha: 0.94, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().translate(0, 1.2, 1.1).rotateZ(0.48).scale(4.6, 4.6, 1.1);
        r.draw('crescent3d', '#ffe6a8', { alpha: 0.68, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const pSide of [-1, 1]) {
          s.push().translate(pSide * 6.2, pSide * 1.8, -1.5).rotateZ(pSide * (0.24 + pSway)).scale(3.2, 10.4, 2.8);
          r.draw('bellDome', nebCol, { alpha: 0.52, emissive: 0.84, depthWrite: false });
          s.pop();
          s.push().translate(pSide * 7.8, pSide * -1.4, 0.2).rotateZ(pSide * -0.30).scale(pSide * 5.8, 2.8, 1.3);
          r.draw('wing', '#bfefff', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(pSide * 5.8, pSide * 3.4, 0.5).rotateZ(pSide * (-0.18 + pSway)).scale(1.8, 8.2, 1.6);
          r.draw('twistedRibbon', '#ffd8a8', { alpha: 0.58, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
        }
        for (let si = 0; si < 3; si++) {
          const sa = si * 2.1 + hash;
          s.push().translate(Math.cos(sa) * 7.5, Math.sin(sa) * 5.2, si * 2 - 2).scale(1.9 - si * 0.35);
          r.draw('lowSphere', '#e8f6ff', { alpha: 0.88, emissive: 0.96, depthWrite: false });
          s.pop();
        }
        s.pop();
      } else if (pick === 16) {
        // v68: Interacting Whirlpool Twin Spiral Galaxies (`M51` Galactic Tidal Star-Bridge)!
        const m51z = -142 - (hash % 44);
        const gSpin = reduced ? 0.4 : animT * 0.26 + gx;
        s.push().translate(tx, -ty, m51z).rotateX(0.56).rotateZ((hash % 5) * 0.35);
        r.drawHalo?.(0, 0, 0, 34, 28, '#9ecbff', 0.26);
        s.push().rotateZ(gSpin).scale(19.5, 19.5, 1.5);
        r.draw('ringedDisc', '#9ecbff', { alpha: 0.68, emissive: 0.86, aniso: 1.02, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().scale(4.2);
        r.draw('sphere', '#fff2d2', { emissive: 0.98 });
        s.pop();
        s.push().translate(14.5, 5.2, 0.5).rotateZ(-0.95).scale(2.8, 16.5, 2.2);
        r.draw('twistedRibbon', '#bfe4ff', { alpha: 0.58, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(-15.5, -4.8, -0.4).rotateZ(2.45).scale(4.6, 9.2, 1.2);
        r.draw('crescent3d', '#cfe8ff', { alpha: 0.54, emissive: 0.88, depthWrite: false });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 11.4, wSide * -3.6, 0.4).rotateZ(wSide * -0.34).scale(wSide * 7.8, 3.8, 1.5);
          r.draw('wing', '#cfe8ff', { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(22.5, 9.5, 1.0);
        s.push().rotateZ(-gSpin * 1.2).scale(8.8, 8.8, 1.2);
        r.draw('ringedDisc', '#ffd996', { alpha: 0.72, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 1.2).rotateX(HALF_PI).scale(4.6, 3.2, 4.6);
        r.draw('bellDome', '#ffd898', { alpha: 0.36, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        for (const cSide of [-1, 1]) {
          s.push().translate(cSide * 5.8, cSide * -1.8, 0.6).rotateZ(cSide * -0.28).scale(cSide * 4.4, 2.2, 1.0);
          r.draw('wing', '#ffe8b8', { alpha: 0.56, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 0, 0.8).rotateZ(0.55).scale(4.8, 4.8, 1.1);
        r.draw('crescent3d', '#ffe6a8', { alpha: 0.72, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().scale(2.6);
        r.draw('sphere', '#fff6dc', { emissive: 0.98 });
        s.pop();
        s.push().translate(5.2, 3.2, 0.6).scale(1.65);
        r.draw('star3d', '#fff4c8', { alpha: 0.88, emissive: 0.95, depthWrite: false });
        s.pop();
        s.pop();
        s.pop();
      } else if (pick === 17) {
        // v71 + v120: Butterfly Bipolar Proto-Planetary Nebula (`M2-9 / NGC 6302` Symmetric Iridescent Ionized Wings & Polar Bells)!
        const bfz = -128 - (hash % 42);
        const bfPulse = reduced ? 1 : (0.96 + Math.sin(animT * 1.3 + gx) * 0.04);
        s.push().translate(tx, -ty, bfz).rotateZ(-0.42 + (hash % 6) * 0.24).scale(bfPulse);
        r.drawHalo?.(0, 0, 0, 34, 28, '#ff7eb8', 0.26);
        s.push().rotateX(HALF_PI).scale(7.8, 1.5, 7.8);
        r.draw('ringedDisc', '#e6a87c', { alpha: 0.72, emissive: 0.78, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateX(HALF_PI).scale(9.2, 1.1, 9.2);
        r.draw('thinTorus', '#ff9ec4', { alpha: 0.62, emissive: 0.90, depthWrite: false });
        s.pop();
        for (const wSide of [-1, 1]) {
          for (const vSign of [-1, 1]) {
            s.push().translate(wSide * 10.5, vSign * 5.8, 0).rotateZ(wSide * vSign * 0.48).scale(wSide * 13.5, 6.4, 4.2);
            r.draw('wing', vSign > 0 ? '#ff7eb8' : '#6cf0ff', { alpha: 0.46, emissive: 0.90, aniso: 1.1, doubleSided: true, depthWrite: false });
            s.pop();
          }
          s.push().translate(wSide * 9.2, 0, 0).rotateZ(wSide > 0 ? -HALF_PI : HALF_PI).scale(7.5, 12.5, 7.5);
          r.draw('bellDome', '#aef8ff', { alpha: 0.28, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(wSide * 18.8, 0, 0.8).rotateZ(wSide > 0 ? -HALF_PI : HALF_PI).scale(2.8, 2.2, 2.8);
          r.draw('bellDome', '#ffb8e6', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(wSide * 16.8, 0, 0.8).rotateZ(wSide > 0 ? 0 : Math.PI).scale(5.2, 5.2, 1.2);
          r.draw('crescent3d', '#ffe8b8', { alpha: 0.68, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(wSide * 15.2, 0, 0.5).rotateZ(wSide > 0 ? -HALF_PI : HALF_PI).scale(1.8, 9.6, 1.8);
          r.draw('twistedRibbon', '#ffb8e6', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 0, 1.6).rotateZ(reduced ? 0.3 : animT * 1.6).scale(2.9);
        r.draw('star3d', '#ffffff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().scale(2.5);
        r.draw('sphere', '#f5ffff', { emissive: 0.99 });
        s.pop();
        s.pop();
      } else if (pick === 18 || pick === 19) {
        // R018 + v120: Pillars of Creation Molecular Cloud Spires with Photo-Evaporating Protostar Tips & Ionization Halos!
        const pz2 = -108 - (hash % 44);
        s.push().translate(tx, -ty, pz2).rotateZ(-0.35 + (hash % 5) * 0.12);
        r.drawHalo?.(0, 0, 0, 36, 28, '#c97856', 0.20);
        for (let pi = 0; pi < 3; pi++) {
          const pxOff = (pi - 1) * 8.5;
          const pLen = 24 - pi * 4.5;
          s.push().translate(pxOff, pi * 2.5, -pi * 2).rotateZ((pi - 1) * 0.08);
          s.push().scale(4.8 - pi * 0.7, pLen, 4.8 - pi * 0.7);
          r.draw('cone', pi === 1 ? '#8c566e' : '#6c4e68', { alpha: 0.52, roughness: 0.72, rim: 0.78, rimColor: '#ffd699', depthWrite: false });
          s.pop();
          s.push().translate(0, pLen * 0.50, 0.3).scale(2.8 - pi * 0.3, 2.2 - pi * 0.2, 2.8 - pi * 0.3);
          r.draw('bellDome', '#ffb894', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, pLen * 0.52, 0.4).scale(4.2 - pi * 0.4, 4.2 - pi * 0.4, 0.85);
          r.draw('ringedDisc', '#ffd699', { alpha: 0.38, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, pLen * 0.58, 0.8).rotateZ(reduced ? 0.2 : animT * 1.8 + pi).scale(1.65 - pi * 0.15);
          r.draw('star3d', '#fff4c8', { alpha: 0.92, emissive: 0.98, depthWrite: false });
          s.pop();
          s.push().translate(0, pLen * 0.48, 0).scale(1.9 - pi * 0.25);
          r.draw('lowSphere', '#ffe8bc', { alpha: 0.92, emissive: 0.96, depthWrite: false });
          s.pop();
          s.push().translate(0, pLen * 0.54, 0.6).rotateZ(HALF_PI).scale(3.6 - pi * 0.4, 3.6 - pi * 0.4, 1.0);
          r.draw('crescent3d', '#ffe29e', { alpha: 0.68, emissive: 0.94, depthWrite: false });
          s.pop();
          if (pi === 1) {
            s.push().translate(0, pLen * 0.56, 0.8).rotateZ(reduced ? 0.2 : animT * 1.6).scale(2.5);
            r.draw('star3d', '#fff4d2', { alpha: 0.94, emissive: 0.98, depthWrite: false });
            s.pop();
            for (const wSide of [-1, 1]) {
              s.push().translate(wSide * 4.8, pLen * 0.46, 0.4).rotateZ(wSide * -0.32).scale(wSide * 5.2, 2.5, 1.2);
              r.draw('wing', '#ffc8a2', { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
              s.pop();
            }
            s.push().translate(0, pLen * 0.72, 0.4).rotateZ(0.24).scale(1.6, 8.2, 1.6);
            r.draw('twistedRibbon', '#ffb894', { alpha: 0.54, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
          }
          s.pop();
        }
        s.pop();
      } else if (pick === 20) {
        // v69 + v84: Pleiades Open Star Cluster & Merope Reflection Nebula (`M45` Seven Sisters + Alcyone Flare & Sapphire Halo)!
        const m45z = -124 - (hash % 40);
        s.push().translate(tx, -ty, m45z).rotateZ((hash % 6) * 0.28);
        r.drawHalo?.(0, 0, 0, 32, 26, '#74c8ff', 0.26);
        s.push().rotateZ(reduced ? 0.2 : animT * 0.25).scale(16.5, 13.5, 1.2);
        r.draw('ringedDisc', '#8ad8ff', { alpha: 0.34, emissive: 0.86, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(reduced ? -0.35 : -animT * 0.32).scale(19.2, 15.6, 1.2);
        r.draw('thinTorus', '#9edfff', { alpha: 0.46, emissive: 0.90, depthWrite: false });
        s.pop();
        for (const [wx, wy, wa] of [[-5, 2, 0.42], [6, -3, -0.36]]) {
          s.push().translate(wx, wy, -1.5).rotateZ(wa).scale(3.8, 22, 2.4);
          r.draw('twistedRibbon', '#74c8ff', { alpha: 0.38, emissive: 0.86, aniso: 1.0, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(2.8, 3.6, 1.2).rotateZ(reduced ? 0.3 : animT * 1.4).scale(3.4);
        r.draw('star3d', '#ffffff', { alpha: 0.94, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().translate(-3.2, 7.8, 1.1).rotateX(HALF_PI).scale(2.8, 2.2, 2.8);
        r.draw('bellDome', '#cfefff', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(2.8, 3.6, 0.6).rotateX(HALF_PI).scale(5.8, 3.8, 5.8);
        r.draw('bellDome', '#8ad8ff', { alpha: 0.32, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(2.8, 3.6, 0.9).rotateZ(0.65).scale(5.6, 5.6, 1.2);
        r.draw('crescent3d', '#cfefff', { alpha: 0.62, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 8.4, wSide * -1.8, -0.8).rotateZ(wSide * -0.32).scale(wSide * 8.6, 4.2, 1.6);
          r.draw('wing', '#9edfff', { alpha: 0.38, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
        }
        for (const [sx, sy, sr] of [[-9.5, 5.5, 2.2], [-3.2, 7.8, 1.8], [2.8, 3.6, 2.5], [9.6, 6.2, 1.9], [-6.4, -4.8, 1.7], [1.4, -6.5, 2.0], [8.8, -3.2, 1.6]]) {
          s.push().translate(sx, sy, 0.8).scale(sr);
          r.draw('lowSphere', '#e4f6ff', { alpha: 0.94, emissive: 0.99, depthWrite: false });
          s.pop();
        }
        s.pop();
      } else if (pick === 21) {
        // R019 + v84 + v97 + v121: Bipolar Hourglass Planetary Nebula (`MyCn 18` Ionized Shells + Polar Eye Bells & Stars)!
        const pnz = -118 - (hash % 40);
        s.push().translate(tx, -ty, pnz).rotateZ(0.42 + (hash % 6) * 0.2).rotateX(0.35);
        r.drawHalo?.(0, 0, 0, 28, 28, '#6ef2d8', 0.24);
        s.push().rotateX(HALF_PI).scale(8.8, 1.4, 8.8);
        r.draw('ringedDisc', '#ffe29c', { alpha: 0.64, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        for (const eSide of [-1, 1]) {
          s.push().translate(eSide * 9.8, 0, 0.5).rotateZ(eSide * -0.26).scale(eSide * 5.6, 2.6, 1.1);
          r.draw('wing', '#aef8ec', { alpha: 0.56, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        for (const lobe of [-1, 1]) {
          s.push().translate(0, lobe * 8.5, 0).rotateZ(lobe > 0 ? Math.PI : 0).scale(11.5, 14.5, 11.5);
          r.draw('bellDome', lobe > 0 ? '#6ef2d8' : '#ff8ec6', {
            alpha: 0.32,
            emissive: 0.88,
            aniso: 1.1,
            doubleSided: true,
            depthWrite: false,
          });
          s.pop();
          s.push().translate(0, lobe * 17.6, 0.9).rotateZ(lobe > 0 ? Math.PI : 0).scale(2.8, 2.2, 2.8);
          r.draw('bellDome', '#ffe8b8', { alpha: 0.54, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, lobe * 19.2, 1.2).rotateZ(reduced ? 0.2 : animT * 1.8 * lobe).scale(2.1);
          r.draw('star3d', '#b8fff2', { alpha: 0.90, emissive: 0.98, depthWrite: false });
          s.pop();
          s.push().translate(0, lobe * 15.8, 0.6).rotateZ(lobe > 0 ? -HALF_PI : HALF_PI).scale(5.4, 5.4, 1.2);
          r.draw('crescent3d', '#aef8ec', { alpha: 0.66, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, lobe * 11.2, 0).rotateY(reduced ? 0.3 : animT * 1.2 * lobe).scale(1.9, 9.6, 1.9);
          r.draw('twistedRibbon', '#ffb8de', { alpha: 0.48, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 0, 1.4).rotateZ(reduced ? 0.2 : animT * 1.6).scale(2.6);
        r.draw('star3d', '#ffffff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().scale(2.2);
        r.draw('sphere', '#effdff', { emissive: 0.99 });
        s.pop();
        s.pop();
      } else if (pick === 22) {
        // v70 + v105: Sombrero Edge-On Equatorial Dust-Lane Galaxy (`M104` Luminous Halo Bulge, Halo Wings & Lunar Corona)!
        const m104z = -146 - (hash % 40);
        const sRot = reduced ? 0.3 : animT * 0.22 + gx;
        s.push().translate(tx, -ty, m104z).rotateZ(-0.28 + (hash % 5) * 0.14).rotateX(1.22);
        r.drawHalo?.(0, 0, 0, 36, 22, '#ffe4b4', 0.28);
        s.push().rotateZ(sRot).scale(23.5, 23.5, 1.4);
        r.draw('ringedDisc', '#c89664', { alpha: 0.78, emissive: 0.68, roughness: 0.35, aniso: 0.95, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(-sRot * 0.6).scale(25.2, 25.2, 1.2);
        r.draw('thinTorus', '#9ecbff', { alpha: 0.62, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().scale(9.2, 9.2, 6.4);
        r.draw('sphere', '#fff0cf', { alpha: 0.88, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 7.2).rotateX(HALF_PI).rotateZ(HALF_PI).scale(5.4, 5.4, 1.2);
        r.draw('crescent3d', '#fff0c8', { alpha: 0.76, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().rotateZ(sRot * 1.8).scale(4.2);
        r.draw('star3d', '#fff6e0', { alpha: 0.94, emissive: 0.99, depthWrite: false });
        s.pop();
        for (const hPole of [-1, 1]) {
          s.push().translate(0, 0, hPole * 7.8).rotateX(HALF_PI).scale(2.6, 2.0, 2.6);
          r.draw('bellDome', '#ffe8c2', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(hPole * 12.6, 0, hPole * 6.8).rotateX(HALF_PI).rotateZ(hPole * -0.26).scale(hPole * 6.4, 3.0, 1.2);
          r.draw('wing', '#ffe8c2', { alpha: 0.62, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(hPole * 7.5, 0, hPole * 8.2).scale(1.65);
          r.draw('star3d', '#ffe8b8', { alpha: 0.86, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, 0, hPole * 9.5).rotateX(HALF_PI).rotateY(sRot * hPole).scale(1.8, 9.4, 1.8);
          r.draw('twistedRibbon', '#ffdcb0', { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.pop();
      } else if (pick === 23) {
        // R020 + v86 + v123: Resolved Globular Star Cluster (`M13` Ancient Halo Disc & Blue-Straggler Companion Stars)!
        const gcz = -132 - (hash % 46);
        s.push().translate(tx, -ty, gcz);
        r.drawHalo?.(0, 0, 0, 24, 24, '#ffe2a8', 0.26);
        s.push().rotateZ(reduced ? 0.3 : animT * 0.22).scale(15.2, 15.2, 1.2);
        r.draw('ringedDisc', '#ffe4a8', { alpha: 0.30, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(reduced ? -0.25 : -animT * 0.3).scale(16.8, 16.8, 1.2);
        r.draw('thinTorus', '#ffe8b8', { alpha: 0.52, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 1.2).rotateX(HALF_PI).scale(5.4, 3.6, 5.4);
        r.draw('bellDome', '#bfe2ff', { alpha: 0.34, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().scale(4.6);
        r.draw('lowSphere', '#fff3d6', { alpha: 0.78, emissive: 0.95, depthWrite: false });
        s.pop();
        s.push().translate(0, 0, 2.2).rotateZ(reduced ? 0.2 : animT * 1.4).scale(2.8);
        r.draw('star3d', '#dff2ff', { alpha: 0.94, emissive: 0.98, depthWrite: false });
        s.pop();
        for (const bSide of [-1, 1]) {
          const bAng = (reduced ? 0.6 : animT * 0.85) + (bSide > 0 ? Math.PI : 0);
          s.push().translate(Math.cos(bAng) * 8.4, Math.sin(bAng) * 8.4, 1.8).rotateZ(-bAng).scale(1.65);
          r.draw('star3d', '#9ef6ff', { alpha: 0.88, emissive: 0.98, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, 0, 1.6).rotateZ(0.52).scale(6.2, 6.2, 1.2);
        r.draw('crescent3d', '#cfe8ff', { alpha: 0.64, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const tSide of [-1, 1]) {
          s.push().translate(tSide * 10.6, tSide * 2.4, -0.8).rotateZ(tSide * -0.34).scale(tSide * 6.8, 3.2, 1.4);
          r.draw('wing', '#ffe8b8', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
        for (let ci = 0; ci < 9; ci++) {
          const ca = ci * 2.39996 + hash;
          const cr = 4.5 + (ci * 1.65);
          const czOff = ((ci % 3) - 1) * 3.5;
          s.push().orbitXY(cr, ca, czOff).scale(1.35 - ci * 0.06);
          r.draw('lowSphere', ci % 3 === 0 ? '#bfe2ff' : '#ffe8bd', { alpha: 0.86, emissive: 0.96, depthWrite: false });
          s.pop();
        }
        s.pop();
      } else if (pick === 24) {
        // v66 + v105: Wolf-Rayet Luminous Stellar Wind Bubble (Equatorial Ionization Wings, Bipolar Shock Crescents & Hypergiant Flare)!
        const wrz = -118 - (hash % 44);
        const wrPulse = reduced ? 1 : (0.95 + Math.sin(animT * 1.4 + gy) * 0.05);
        s.push().translate(tx, -ty, wrz).rotateZ(((hash % 7) - 3) * 0.32);
        r.drawHalo?.(0, 0, 0, 30, 30, '#7ce8ff', 0.28);
        s.push().rotateX(1.12).rotateZ(reduced ? 0.2 : animT * 0.35).scale(18.2 * wrPulse, 18.2 * wrPulse, 1.3);
        r.draw('ringedDisc', '#8cecff', { alpha: 0.36, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateX(1.12).rotateZ(reduced ? -0.2 : -animT * 0.5).scale(19.8 * wrPulse, 19.8 * wrPulse, 1.2);
        r.draw('thinTorus', '#aef8ff', { alpha: 0.56, emissive: 0.92, depthWrite: false });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 17.5, 0, 0.8).rotateZ(wSide * -0.26).scale(wSide * 6.8, 3.2, 1.2);
          r.draw('wing', '#9ef6ff', { alpha: 0.64, emissive: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(0, wSide * 16.2, 0.6).rotateZ(wSide > 0 ? HALF_PI : -HALF_PI).scale(4.8, 4.8, 1.1);
          r.draw('crescent3d', '#d8c2ff', { alpha: 0.68, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, wSide * 14.5, 0.4).rotateZ(wSide > 0 ? 0.16 : Math.PI + 0.16).scale(1.8, 8.6, 1.8);
          r.draw('twistedRibbon', '#d8c2ff', { alpha: 0.54, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        for (const pSide of [-1, 1]) {
          s.push().translate(0, pSide * 18.2, 0.9).rotateZ(pSide > 0 ? Math.PI : 0).scale(2.6, 2.0, 2.6);
          r.draw('bellDome', '#ffe8b8', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(pSide * 11.4, pSide * 6.2, 1.4).rotateZ(reduced ? 0.2 : animT * 1.6 * pSide).scale(1.85);
          r.draw('star3d', '#9ef6ff', { alpha: 0.90, emissive: 0.98, depthWrite: false });
          s.pop();
        }
        s.push().scale(3.4);
        r.draw('sphere', '#e8faff', { emissive: 0.99, roughness: 0.06 });
        s.pop();
        s.push().translate(0, 0, 2.4).rotateZ(reduced ? 0.4 : -animT * 1.8).scale(3.1);
        r.draw('star3d', '#ffffff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
        s.pop();
        s.push().translate(0, 4.2, 0).scale(16.5 * wrPulse, 12.2 * wrPulse, 16.5 * wrPulse);
        r.draw('bellDome', '#72e6ff', { alpha: 0.34, emissive: 0.86, roughness: 0.08, rim: 0.82, aniso: 1.15, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, -4.2, 0).rotateZ(Math.PI).scale(14.5 * wrPulse, 10.6 * wrPulse, 14.5 * wrPulse);
        r.draw('bellDome', '#c09eff', { alpha: 0.28, emissive: 0.80, roughness: 0.10, rim: 0.78, aniso: 1.12, doubleSided: true, depthWrite: false });
        s.pop();
        s.pop();
      } else if (pick === 25) {
        // v67 + v85 + v124: Cat's Eye Multi-Shell Planetary Nebula (`NGC 6543` Concentric Ejection Disc & Polar Micro-Jet Stars)!
        const cez = -134 - (hash % 40);
        const ceRot = reduced ? 0.5 : animT * 0.38 + gy;
        s.push().translate(tx, -ty, cez).rotateZ(ceRot * 0.4);
        r.drawHalo?.(0, 0, 0, 28, 28, '#6ef6d8', 0.26);
        s.push().scale(19.2, 19.2, 1.2);
        r.draw('ringedDisc', '#72f6e8', { alpha: 0.34, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateZ(-ceRot * 0.8).scale(9.2, 9.2, 1.0);
        r.draw('ringedDisc', '#ffe8a8', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        for (const [rx, ry, col] of [[0.65, 0.2, '#6ef6d8'], [-0.65, 0.85, '#ff8ec8']]) {
          s.push().rotateX(rx).rotateY(ry).scale(15.5, 15.5, 1.8);
          r.draw('thinTorus', col, { alpha: 0.58, emissive: 0.90, depthWrite: false });
          s.pop();
        }
        for (const dir of [-1, 1]) {
          s.push().translate(0, dir * 8.2, 0).rotateZ(dir > 0 ? 0 : Math.PI).scale(9.4, 6.2, 9.4);
          r.draw('bellDome', '#72f6e8', { alpha: 0.26, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(dir * 14.8, dir * 2.2, 0.6).rotateZ(dir * -0.28).scale(dir * 6.2, 3.0, 1.2);
          r.draw('wing', '#aefaff', { alpha: 0.62, emissive: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(0, dir * 18.8, 0.4).rotateZ(dir > 0 ? HALF_PI : -HALF_PI).scale(4.2, 4.2, 1.1);
          r.draw('crescent3d', '#ffe8b8', { alpha: 0.72, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().translate(0, dir * 20.6, 0.8).rotateZ(ceRot * 2.2 * dir).scale(1.95);
          r.draw('star3d', '#fff4d2', { alpha: 0.92, emissive: 0.98, depthWrite: false });
          s.pop();
          s.push().translate(0, dir * 13.5, 0).rotateZ(dir > 0 ? 0 : Math.PI).scale(2.4, 9.5, 2.4);
          r.draw('crystalSpire', '#aefaff', { alpha: 0.62, emissive: 0.94, aniso: 1.05, depthWrite: false });
          s.pop();
          s.push().translate(0, dir * 16.5, 0).rotateZ(dir > 0 ? 0.15 : Math.PI + 0.15).scale(1.8, 7.2, 1.8);
          r.draw('twistedRibbon', '#ffb8e2', { alpha: 0.52, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().scale(2.5);
        r.draw('sphere', '#f2ffff', { emissive: 0.99 });
        s.pop();
        s.pop();
      }
    }
  }
}

/**
 * Attach real-time 3D Cosmic Starlight Space & Cute-Danger Arena rendering, 360° forward-facing heroes & hazards,
 * wheel vertical 3D tumbling & mouse-drag horizontal 3D rotation to a live ArenaGame instance.
 */
export function attachArena3DStage(game, options = {}) {
  if (!game || !game.canvas) return null;
  const r = options.renderer || getArena3DRenderer();
  if (!r) return null;

  let enabled = options.enabled !== false;
  let targetAzimuth = clamp(finite(options.azimuth, 0), -2.2, 2.2);
  let smoothAzimuth = targetAzimuth;
  let targetTumble = clamp(finite(options.tumble ?? options.elevation, 0), -1, 1);
  let smoothTumble = targetTumble;
  let heroHeadingYaw = (game.player?.facing === -1 ? -1 : 1) * 0.42;
  let targetHeroHeading = heroHeadingYaw;
  let compassHudTimer = 0;
  let attackPulse = 0;
  let levelCelebrateTimer = 0;
  let prevFireTimer = finite(game.fireTimer, 0);
  let prevShotCount = Array.isArray(game.shots) ? game.shots.length : 0;
  let prevLevel = finite(game.level, 1);
  const dragState = { active: false, pointerId: null, lastX: 0 };

  const baseRender = game.render.bind(game);
  const baseUpdate = typeof game.update === 'function' ? game.update.bind(game) : null;
  const baseDestroy = typeof game.destroy === 'function' ? game.destroy.bind(game) : null;

  const canInteractCamera = () => (
    enabled
    && !game.destroyed
    && game.state === 'playing'
    && !globalThis.document?.querySelector?.('dialog[open]')
  );

  // Mouse wheel UP/DOWN -> True 3D Spherical Camera Elevation Pitch (bird's-eye overhead <-> low horizon view)
  const onWheel = event => {
    if (!canInteractCamera()) return;
    const dy = finite(event.deltaY, 0);
    if (Math.abs(dy) < 0.2) return;
    event.preventDefault?.();
    const step = clamp(dy / 220, -0.32, 0.32);
    const prev = targetTumble;
    const next = clamp(prev + step, -1.0, 1.0);
    targetTumble = (prev * next < 0 && Math.abs(prev) > 0.025 && Math.abs(step) < 0.12) ? 0 : next;
    compassHudTimer = 2.5;
    if (game.reducedMotion) smoothTumble = targetTumble;
  };

  // Mouse LEFT/RIGHT Drag -> True 3D 360° Turntable Orbit around World +Z (rotates characters & cosmos in lockstep!)
  const endDrag = () => {
    if (!dragState.active) return;
    const pid = dragState.pointerId;
    dragState.active = false;
    dragState.pointerId = null;
    try { if (pid !== null) game.canvas?.releasePointerCapture?.(pid); } catch { /* ignore */ }
    if (game.canvas?.style) game.canvas.style.cursor = '';
  };

  const onPointerDown = event => {
    if (!canInteractCamera()) return;
    if (event.pointerType === 'touch') return;
    if (event.button !== undefined && event.button !== 0) return;
    dragState.active = true;
    dragState.pointerId = event.pointerId ?? null;
    dragState.lastX = finite(event.clientX, 0);
    try { if (event.pointerId !== undefined) game.canvas.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
    if (game.canvas?.style) game.canvas.style.cursor = 'grabbing';
  };

  const onPointerMove = event => {
    if (!dragState.active) return;
    if (dragState.pointerId !== null && event.pointerId !== undefined && event.pointerId !== dragState.pointerId) return;
    if (!canInteractCamera()) { endDrag(); return; }
    const curX = finite(event.clientX, dragState.lastX);
    const dx = curX - dragState.lastX;
    dragState.lastX = curX;
    if (Math.abs(dx) < 0.2) return;
    const prev = targetAzimuth;
    const next = clamp(prev + dx / 240, -2.2, 2.2);
    targetAzimuth = (prev * next < 0 && Math.abs(prev) > 0.02 && Math.abs(dx) < 5) ? 0 : next;
    compassHudTimer = 2.5;
    if (game.reducedMotion) smoothAzimuth = targetAzimuth;
  };

  const resetCameraView = event => {
    if (!canInteractCamera()) return;
    if (event?.type === 'auxclick' && event.button !== 1) return;
    event?.preventDefault?.();
    targetAzimuth = 0;
    targetTumble = 0;
    compassHudTimer = 2.0;
    if (game.reducedMotion) {
      smoothAzimuth = 0;
      smoothTumble = 0;
    }
  };

  if (typeof game.canvas.addEventListener === 'function') {
    game.canvas.addEventListener('wheel', onWheel, { passive: false });
    game.canvas.addEventListener('pointerdown', onPointerDown);
    game.canvas.addEventListener('pointermove', onPointerMove);
    game.canvas.addEventListener('pointerup', endDrag);
    game.canvas.addEventListener('pointercancel', endDrag);
    game.canvas.addEventListener('lostpointercapture', endDrag);
    game.canvas.addEventListener('auxclick', resetCameraView);
    game.canvas.addEventListener('dblclick', resetCameraView);
  }

  if (baseUpdate) {
    game.update = function updateArenaWith3DCamera(dt) {
      const beforeLevel = finite(this.level, prevLevel);
      const beforeShots = Array.isArray(this.shots) ? this.shots.length : 0;
      const beforeFireTimer = finite(this.fireTimer, prevFireTimer);
      baseUpdate(dt);
      if (this.destroyed) return;
      if (finite(this.level, 1) > beforeLevel) {
        levelCelebrateTimer = 1.15;
      } else if (finite(this.level, 1) < beforeLevel) {
        levelCelebrateTimer = 0;
        attackPulse = 0;
      }
      prevLevel = finite(this.level, 1);
      if (this.state !== 'playing') return;
      const stepDt = Math.max(0, Number(dt) || 0);
      const curShots = Array.isArray(this.shots) ? this.shots.length : 0;
      const curFireTimer = finite(this.fireTimer, 0);
      if (curShots > beforeShots || (curFireTimer > beforeFireTimer + 0.08 && this.enemies?.length > 0)) {
        attackPulse = 1.0;
      } else if (attackPulse > 0) {
        attackPulse = Math.max(0, attackPulse - stepDt * 4.2);
      }
      prevShotCount = curShots;
      prevFireTimer = curFireTimer;
      if (levelCelebrateTimer > 0) levelCelebrateTimer = Math.max(0, levelCelebrateTimer - stepDt);

      const ix = finite(this.input?.x, 0);
      const iy = finite(this.input?.y, 0);
      if (Math.hypot(ix, iy) > 0.08) {
        targetHeroHeading = Math.atan2(ix, iy);
      }
      if (this.reducedMotion) {
        heroHeadingYaw = targetHeroHeading;
        smoothAzimuth = targetAzimuth;
        smoothTumble = targetTumble;
      } else {
        heroHeadingYaw += shortestAngleDelta(heroHeadingYaw, targetHeroHeading) * Math.min(1, stepDt * 16);
        const k = Math.min(1, stepDt * 10.5);
        smoothAzimuth += (targetAzimuth - smoothAzimuth) * k;
        smoothTumble += (targetTumble - smoothTumble) * k;
      }
      if (compassHudTimer > 0) compassHudTimer = Math.max(0, compassHudTimer - stepDt);
    };
  }

  if (baseDestroy) {
    game.destroy = function destroyArena3D() {
      endDrag();
      if (typeof game.canvas?.removeEventListener === 'function') {
        game.canvas.removeEventListener('wheel', onWheel);
        game.canvas.removeEventListener('pointerdown', onPointerDown);
        game.canvas.removeEventListener('pointermove', onPointerMove);
        game.canvas.removeEventListener('pointerup', endDrag);
        game.canvas.removeEventListener('pointercancel', endDrag);
        game.canvas.removeEventListener('lostpointercapture', endDrag);
        game.canvas.removeEventListener('auxclick', resetCameraView);
        game.canvas.removeEventListener('dblclick', resetCameraView);
      }
      return baseDestroy();
    };
  }

  game.render = function renderArena3D() {
    if (!enabled || this.destroyed || !this.player || !this.ctx || r.isLost()) {
      return baseRender();
    }
    const c = this.ctx, w = this.width, h = this.height;
    const shakeX = this.shake ? Math.sin(this.time * 79) * this.shake : 0;
    const shakeY = this.shake ? Math.cos(this.time * 61) * this.shake : 0;

    // True 3D Spherical Orbit Angles around World +Z (standing normal of the XY cosmic plane)
    const orbitYaw = smoothAzimuth * 1.42; // -179° .. +179° full 360° turntable orbit
    const orbitPitch = clamp(0.78 + smoothTumble * 0.62, 0.16, 1.42); // 9° overhead .. 45° default .. 81° horizon
    const tiltBlend = clamp((Math.abs(smoothAzimuth) + Math.abs(smoothTumble)) * 2.5, 0, 1);
    const skyYawShift = (orbitYaw / TAU) * (w + 360);
    const skyPitchShift = (orbitPitch - 0.78) * h * 0.52;

    // 1. Camera-Synchronized Deep-Field Interstellar Celestial Sphere (pans & pitches with 3D camera!)
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const bg = c.createRadialGradient(
      w * 0.5,
      clamp(h * 0.36 + skyPitchShift * 0.45, 0, h),
      20,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.92,
    );
    bg.addColorStop(0, '#0c132d');
    bg.addColorStop(0.50, '#060a1b');
    bg.addColorStop(1, '#02040b');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Diagonal Milky Way Galactic Star-Cloud Band rotating & pitching with the 3D celestial sphere
    if (typeof c.createLinearGradient === 'function') {
      c.save();
      c.translate(w * 0.5, h * 0.5 + skyPitchShift * 0.4);
      c.rotate(-Math.sin(orbitYaw) * Math.cos(orbitPitch) * 0.32);
      const mw = c.createLinearGradient(-w * 0.6, h * 0.45, w * 0.6, -h * 0.45);
      mw.addColorStop(0, 'rgba(18,28,68,0)');
      mw.addColorStop(0.35, 'rgba(56,88,168,0.11)');
      mw.addColorStop(0.52, 'rgba(188,152,225,0.12)');
      mw.addColorStop(0.68, 'rgba(64,116,192,0.10)');
      mw.addColorStop(1, 'rgba(18,28,68,0)');
      c.fillStyle = mw;
      c.fillRect(-w, -h, w * 2, h * 2);
      c.restore();
    }

    const nebWrap = (val, span) => ((val % span) + span) % span;
    const nebulae = [
      [nebWrap(w * 0.24 - this.camera.x * 0.04 + skyYawShift, w + 360) - 180, nebWrap(h * 0.28 - this.camera.y * 0.04 + skyPitchShift, h + 320) - 160, Math.max(w, h) * 0.44, '#9e346822', '#3d19580c'],
      [nebWrap(w * 0.78 - this.camera.x * 0.05 + skyYawShift, w + 360) - 180, nebWrap(h * 0.70 - this.camera.y * 0.05 + skyPitchShift, h + 320) - 160, Math.max(w, h) * 0.48, '#207ca824', '#102f6c0c'],
      [nebWrap(w * 0.54 - this.camera.x * 0.035 + skyYawShift, w + 360) - 180, nebWrap(h * 0.42 - this.camera.y * 0.035 + skyPitchShift, h + 320) - 160, Math.max(w, h) * 0.40, '#4c46b81f', '#1c18520a'],
      [nebWrap(w * 0.84 - this.camera.x * 0.025 + skyYawShift, w + 360) - 180, nebWrap(h * 0.20 - this.camera.y * 0.025 + skyPitchShift, h + 320) - 160, Math.max(w, h) * 0.28, '#d998481a', '#00000000'],
    ];
    for (const [nx, ny, nr, c0, c1] of nebulae) {
      const ng = c.createRadialGradient(nx, ny, 8, nx, ny, nr);
      ng.addColorStop(0, c0);
      ng.addColorStop(0.55, c1);
      ng.addColorStop(1, '#00000000');
      c.fillStyle = ng;
      c.fillRect(0, 0, w, h);
    }

    // Distant Andromeda Tilted Spiral Galaxy & Cassini-Ringed Saturn locked to the 3D sky dome
    const galX = nebWrap(w * 0.16 - this.camera.x * 0.03 + skyYawShift, w + 260) - 130;
    const galY = nebWrap(h * 0.20 - this.camera.y * 0.03 + skyPitchShift, h + 240) - 120;
    c.save();
    c.translate(galX, galY); c.rotate(-0.38 - orbitYaw * 0.25);
    c.fillStyle = '#7ca8ff18'; c.beginPath(); c.ellipse(0, 0, 56, 17, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffdba829'; c.beginPath(); c.ellipse(0, 0, 32, 10, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff5df78'; c.beginPath(); c.ellipse(0, 0, 10, 4.5, 0, 0, TAU); c.fill();
    c.restore();

    const satX = nebWrap(w * 0.84 - this.camera.x * 0.04 + skyYawShift, w + 280) - 140;
    const satY = nebWrap(h * 0.22 - this.camera.y * 0.04 + skyPitchShift, h + 280) - 140;
    c.save();
    c.translate(satX, satY); c.rotate(-0.28 - orbitYaw * 0.2);
    c.fillStyle = '#f2d29b14'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill();
    c.strokeStyle = '#e8cfa642'; c.lineWidth = 4.6;
    c.beginPath(); c.ellipse(0, 0, 52, 13.5, 0, Math.PI, TAU); c.stroke();
    c.strokeStyle = '#a8c6e62e'; c.lineWidth = 2.0;
    c.beginPath(); c.ellipse(0, 0, 61, 16, 0, Math.PI, TAU); c.stroke();
    c.fillStyle = '#cfa87278'; c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.fill();
    c.fillStyle = '#f5dfb848'; c.beginPath(); c.arc(-5, -5, 16, 0, TAU); c.fill();
    c.strokeStyle = '#f0dab466'; c.lineWidth = 4.8;
    c.beginPath(); c.ellipse(0, 0, 52, 13.5, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = '#b4d2f242'; c.lineWidth = 2.0;
    c.beginPath(); c.ellipse(0, 0, 61, 16, 0, 0, Math.PI); c.stroke();
    c.restore();

    // R021: Large & Small Magellanic Dwarf Irregular Satellite Galaxies locked to the Southern Celestial Sphere
    for (const [mxFrac, myFrac, rx, ry, rot, tintA, tintB] of [
      [0.44, 0.82, 46, 22, 0.32, '#78b4ff19', '#ff9ec81c'],
      [0.58, 0.88, 28, 14, -0.24, '#8ec8ff17', '#ffe2b018'],
    ]) {
      const lmcX = nebWrap(w * mxFrac - this.camera.x * 0.022 + skyYawShift, w + 240) - 120;
      const lmcY = nebWrap(h * myFrac - this.camera.y * 0.022 + skyPitchShift, h + 220) - 110;
      c.save();
      c.translate(lmcX, lmcY); c.rotate(rot - orbitYaw * 0.18);
      c.fillStyle = tintA; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
      c.fillStyle = tintB; c.beginPath(); c.ellipse(rx * 0.18, -ry * 0.12, rx * 0.56, ry * 0.48, 0, 0, TAU); c.fill();
      c.restore();
    }

    // R022: 9 Named Astronomical Star Constellations (Cassiopeia, Cygnus, Orion, Lyra, Corona Borealis, Ursa Major, Crux, Scorpius & Gemini)
    const constellations = [
      { ox: 0.34, oy: 0.18, col: '#ffe8c4b8', pts: [[-24, 8], [-12, -10], [0, 2], [12, -10], [24, 8]] },
      { ox: 0.66, oy: 0.30, col: '#cfe8ffb8', pts: [[-20, 0], [0, 0], [22, 0], [0, 0], [0, -16], [0, 18]] },
      { ox: 0.24, oy: 0.68, col: '#ffd9b8b8', pts: [[-14, -18], [12, -16], [4, 0], [-4, 2], [-12, 18], [14, 16], [4, 0]] },
      { ox: 0.78, oy: 0.62, col: '#d8f0ffb8', pts: [[0, -16], [-10, -4], [-6, 12], [8, 10], [6, -6], [-10, -4]] },
      { ox: 0.50, oy: 0.14, col: '#fff2d2b0', pts: [[-18, -4], [-10, 6], [0, 10], [10, 6], [18, -4]] },
      { ox: 0.14, oy: 0.36, col: '#e2f2ffb8', pts: [[-28, -6], [-16, -2], [-6, 4], [4, 4], [6, 16], [20, 15], [18, 3], [4, 4]] },
      { ox: 0.88, oy: 0.80, col: '#bfe6ffb8', pts: [[0, -16], [0, 16], [0, -2], [-12, 0], [12, -2]] },
      { ox: 0.40, oy: 0.76, col: '#ff9e80c4', pts: [[-16, -12], [-8, -6], [0, 0], [4, 10], [2, 18], [-6, 20], [-10, 14]] },
      { ox: 0.60, oy: 0.50, col: '#ffe6a8bf', pts: [[-10, -16], [-8, 0], [-6, 16], [8, 16], [10, 0], [12, -16], [-10, -16]] },
    ];
    c.save();
    for (let k = 0; k < constellations.length; k++) {
      const con = constellations[k];
      const cx0 = nebWrap(w * con.ox - this.camera.x * 0.025 + skyYawShift, w + 180) - 90;
      const cy0 = nebWrap(h * con.oy - this.camera.y * 0.025 + skyPitchShift, h + 180) - 90;
      c.strokeStyle = '#8ee4ff24';
      c.lineWidth = 1.05;
      c.beginPath();
      con.pts.forEach(([px, py], idx) => {
        if (idx === 0) c.moveTo(cx0 + px, cy0 + py);
        else c.lineTo(cx0 + px, cy0 + py);
      });
      c.stroke();
      for (let pi = 0; pi < con.pts.length; pi++) {
        const [px, py] = con.pts[pi];
        c.fillStyle = pi === 0 ? '#ffffffd8' : con.col;
        c.beginPath(); c.arc(cx0 + px, cy0 + py, pi === 0 ? 2.1 : 1.5, 0, TAU); c.fill();
      }
    }
    c.restore();

    // R023: Perseid Bolide Fireballs with Emerald-Cyan Ionization Wake & Warm Dust Trail
    if (!this.reducedMotion) {
      for (let ci = 0; ci < 3; ci++) {
        const cyc = (this.time * (0.19 + ci * 0.07) + ci * 0.37) % 1;
        if (cyc < 0.58) {
          const u = cyc / 0.58;
          const sx0 = nebWrap(w * (0.86 - ci * 0.31) - this.camera.x * 0.02 + skyYawShift, w) - u * w * 0.44;
          const sy0 = nebWrap(h * (0.07 + ci * 0.13) + skyPitchShift * 0.6, h) + u * h * 0.26;
          const fade = Math.sin(u * Math.PI);
          let strokeStyle = ci === 0 ? `rgba(126,245,212,${(0.62 * fade).toFixed(3)})` : `rgba(142,232,255,${(0.52 * fade).toFixed(3)})`;
          if (typeof c.createLinearGradient === 'function') {
            const grad = c.createLinearGradient(sx0, sy0, sx0 + 76, sy0 - 44);
            grad.addColorStop(0, ci === 0 ? `rgba(140,255,220,${(0.84 * fade).toFixed(3)})` : `rgba(255,238,168,${(0.78 * fade).toFixed(3)})`);
            grad.addColorStop(0.45, `rgba(126,220,255,${(0.36 * fade).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(142,232,255,0)');
            strokeStyle = grad;
          }
          c.save();
          c.strokeStyle = strokeStyle; c.lineWidth = ci === 0 ? 2.5 : 2.0; c.lineCap = 'round';
          c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx0 + 76, sy0 - 44); c.stroke();
          c.fillStyle = `rgba(255,252,235,${(0.95 * fade).toFixed(3)})`;
          c.beginPath(); c.arc(sx0, sy0, ci === 0 ? 2.7 : 2.2, 0, TAU); c.fill();
          c.restore();
        }
      }
    }

    // R024: Subtle Planetary Limb Atmospheric Airglow Arc when Pitching Camera Toward Low Horizon
    if (orbitPitch > 0.96 && typeof c.createLinearGradient === 'function') {
      const limbStrength = clamp((orbitPitch - 0.96) / 0.46, 0, 1) * 0.22;
      const limbH = h * 0.26;
      const lg = c.createLinearGradient(0, 0, 0, limbH);
      lg.addColorStop(0, `rgba(76,188,255,${limbStrength.toFixed(3)})`);
      lg.addColorStop(0.45, `rgba(92,235,198,${(limbStrength * 0.48).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(12,20,56,0)');
      c.fillStyle = lg;
      c.fillRect(0, 0, w, limbH);
    }

    const viewW = w / this.zoom;
    const viewH = h / this.zoom;
    const centerX = this.camera.x - shakeX / this.zoom;
    const centerY = -(this.camera.y - shakeY / this.zoom);

    r.resize(this.canvas.width, this.canvas.height);
    buildArenaOrbitViewProj(r.viewProj, r.eyePos, {
      centerX,
      centerY,
      centerZ: 14,
      width: viewW,
      height: viewH,
      camDist: 720,
      pitch: orbitPitch,
      azimuth: orbitYaw,
    });

    r.clearLights();
    r.addPointLight(this.player.x, -this.player.y, 48, 280, this.frenzyTimer > 0 ? '#ffd269' : '#fff0c2', this.frenzyTimer > 0 ? 0.95 : 0.68);
    for (const sh of (this.shrines || [])) {
      r.addPointLight(sh.x, -sh.y, 42, 220, sh.kind === 'radiance' ? '#7ef2c8' : sh.kind === 'wealth' ? '#7ee4ff' : '#ffb347', 0.82);
    }
    for (const pod of (this.pods || [])) {
      if (!pod.opened) r.addPointLight(pod.x, -pod.y, 38, 185, '#ff94c8', 0.78);
    }
    const activeBoss = this.enemies.find(e => e.boss && !e.dead);
    if (activeBoss) {
      r.addPointLight(activeBoss.x, -activeBoss.y, 58, 330, '#ff5263', 1.15);
    }
    if (this.arcs.length > 0) {
      const arc0 = this.arcs[0];
      r.addPointLight(arc0.bx, -arc0.by, 48, 230, '#8ad8ff', 0.95);
    }

    // Orbit-following key light keeps upright +Z characters sculpturally lit from every 360° camera angle
    const keySin = Math.sin(orbitYaw - 0.45), keyCos = Math.cos(orbitYaw - 0.45);
    if (r.beginFrame({
      keyDir: [-keySin * 0.56, -keyCos * 0.56, 0.78],
      keyColor: [1.06, 0.98, 0.92],
      skyAmb: [0.50, 0.58, 0.82],
      groundAmb: [0.44, 0.50, 0.74],
      rimColor: [0.88, 0.94, 1.08],
      fogColor: [0.05, 0.08, 0.20],
      fogStart: -150,
      fogSpan: 640,
      fogMax: 0.28,
    })) {
      const s = r.stack;
      const cullSpan = Math.max(viewW, viewH) * (0.68 + Math.sin(orbitPitch) * 0.52) + 220;
      const halfW = cullSpan, halfH = cullSpan;
      const animT = this.reducedMotion ? 0 : this.time;

      // 1. 3D Deep-Space Interstellar Cosmos (Spiral Galaxy, Ringed Gas Giants, Comets, Asteroids & 3D Stars)
      draw3DCosmicSpaceProps(r, this.camera, halfW, halfH, tiltBlend, animT, this.reducedMotion);

      // 1.5. +Z-Upright 3D Interactive Astral Shrines & Ribboned Meteor Gift Pods
      for (const sh of (this.shrines || [])) {
        if (Math.abs(sh.x - this.camera.x) > halfW + 60 || Math.abs(sh.y - this.camera.y) > halfH + 60) continue;
        draw3DAstralShrine(r, sh, animT, this.reducedMotion);
      }
      for (const pod of (this.pods || [])) {
        if (pod.opened || Math.abs(pod.x - this.camera.x) > halfW + 60 || Math.abs(pod.y - this.camera.y) > halfH + 60) continue;
        draw3DMeteorPod(r, pod, animT, this.reducedMotion);
      }

      // 2. +Z-Upright Pickups: Sunny 3D Golden Stars & Cherub-Winged Strawberry Hearts
      for (const g of this.gems) {
        if (Math.abs(g.x - this.camera.x) > halfW || Math.abs(g.y - this.camera.y) > halfH) continue;
        const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.8 + g.x) * 2.4;
        const rad = (g.rare ? 9.6 : 7.0) / Math.min(1, this.zoom);
        r.drawHalo?.(g.x, -g.y, 0.5, rad * 1.4, rad * 1.4, g.rare ? '#ffae42' : '#ffe04d', 0.26);
        s.push().translate(g.x, -g.y, 12 + bob).rotateX(HALF_PI).rotateY(animT * 2.8 + g.x).scale(rad, rad, rad);
        r.draw('star3d', g.rare ? '#ff9944' : '#ffe04d', { emissive: 0.92, roughness: 0.12, rim: 0.5 });
        s.pop();
        if (g.rare) {
          s.push().translate(g.x, -g.y, 12 + bob).rotateZ(animT * 3.4).rotateX(HALF_PI).scale(rad * 1.38, 1.8, rad * 1.38);
          r.draw('thinTorus', '#ffe484', { alpha: 0.72, emissive: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 17.5 + bob).rotateX(HALF_PI).scale(rad * 0.28, rad * 0.22, rad * 0.28);
          r.draw('bellDome', '#ffd86b', { alpha: 0.90, emissive: 0.88, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 19 + bob).rotateX(HALF_PI).rotateZ(HALF_PI).scale(rad * 0.48, rad * 0.48, 1.1);
          r.draw('crescent3d', '#ffe898', { alpha: 0.88, emissive: 0.94, depthWrite: false });
          s.pop();
          for (const gSide of [-1, 1]) {
            s.push().translate(g.x + gSide * rad * 0.95, -g.y, 14 + bob).rotateX(HALF_PI).rotateZ(gSide * -0.28).scale(gSide * rad * 0.56, rad * 0.32, 1.0);
            r.draw('wing', '#fff4c8', { alpha: 0.88, emissive: 0.90, depthWrite: false });
            s.pop();
          }
          s.push().translate(g.x, -g.y, 22.6 + bob).rotateZ(animT * 3.2).scale(rad * 0.44);
          r.draw('star3d', '#fff6d8', { alpha: 0.95, emissive: 0.98, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 2.2).rotateZ(-animT * 2.2).scale(rad * 1.55, rad * 1.55, 1.2);
          r.draw('ringedDisc', '#ffe694', { alpha: 0.52, emissive: 0.88, depthWrite: false });
          s.pop();
        } else {
          s.push().translate(g.x, -g.y, 2.0).rotateZ(animT * 2.1).rotateX(HALF_PI).scale(rad * 1.25, 1.2, rad * 1.25);
          r.draw('thinTorus', '#ffe898', { alpha: 0.58, emissive: 0.88, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 11.4 + bob).rotateX(HALF_PI).scale(rad * 0.34, rad * 0.28, rad * 0.34);
          r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: 0.90, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 9.2 + bob).rotateX(HALF_PI).rotateZ(HALF_PI).scale(rad * 0.42, rad * 0.42, 0.9);
          r.draw('crescent3d', '#ffe898', { alpha: 0.84, emissive: 0.90, depthWrite: false });
          s.pop();
        }
        const gdx = this.player.x - g.x, gdy = this.player.y - g.y;
        const gDist = Math.hypot(gdx, gdy);
        if (!this.reducedMotion && gDist > 12 && gDist < (this.stats?.pickup || 105) * 1.08) {
          const pullAng = Math.atan2(gdy, gdx);
          s.push().translate(g.x - Math.cos(pullAng) * 6, -(g.y - Math.sin(pullAng) * 6), 11.5 + bob).rotateZ(-pullAng - HALF_PI).scale(1.8, 8.5, 1.8);
          r.draw('twistedRibbon', g.rare ? '#ffc46b' : '#ffe88a', { alpha: 0.62, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
      for (const heart of this.hearts) {
        if (Math.abs(heart.x - this.camera.x) > halfW || Math.abs(heart.y - this.camera.y) > halfH) continue;
        const hBob = this.reducedMotion ? 0 : Math.sin(this.time * 4.0 + heart.x) * 2.5;
        const hFlap = this.reducedMotion ? 0.25 : Math.sin(this.time * 10 + heart.x) * 0.28;
        r.drawHalo?.(heart.x, -heart.y, 0.6, 18, 18, '#ff7aa2', 0.34);
        s.push().translate(heart.x, -heart.y, 2.0).rotateZ(animT * 1.8).scale(12.2, 12.2, 1.2);
        r.draw('ringedDisc', '#ffb8d2', { alpha: 0.50, emissive: 0.82, depthWrite: false });
        s.pop();
        s.push().translate(heart.x, -heart.y, 2.4).rotateZ(-animT * 2.4).rotateX(HALF_PI).scale(13.2, 1.8, 13.2);
        r.draw('thinTorus', '#ff9ec4', { alpha: 0.72, emissive: 0.90, depthWrite: false });
        s.pop();
        if (!this.reducedMotion) {
          for (const hSide of [-1, 1]) {
            s.push().translate(heart.x + hSide * 9.2, -heart.y, 9.5 + hBob * 0.5).rotateX(HALF_PI).rotateY(animT * 3.6 * hSide).scale(1.55, 7.8, 1.55);
            r.draw('twistedRibbon', hSide > 0 ? '#ffb8d2' : '#ffe8a2', { alpha: 0.64, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
          }
        }
        s.push().translate(heart.x, -heart.y, 13 + hBob).rotateX(HALF_PI).rotateY(animT * 2.1);
        s.push().scale(9.5, 9.5, 7.8);
        r.draw('heart3d', '#ff5e8e', { emissive: 0.70, roughness: 0.18, rim: 0.5 });
        s.pop();
        s.push().translate(0, 8.8, 0).scale(2.4, 1.8, 2.4);
        r.draw('bellDome', '#ffd86b', { emissive: 0.72, roughness: 0.18 });
        s.pop();
        s.push().translate(0, 9.6, 0).rotateZ(HALF_PI).scale(2.8, 2.8, 0.95);
        r.draw('crescent3d', '#ffe6a2', { emissive: 0.88, roughness: 0.16 });
        s.pop();
        s.push().translate(0, 11.4, 0).rotateY(animT * 3.2).scale(2.4);
        r.draw('star3d', '#fff2b8', { emissive: 0.94, roughness: 0.14 });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 8.2, 2.2, -1).rotateZ(wSide * (0.28 + hFlap)).scale(wSide * 6.4, 3.4, 2.2);
          r.draw('wing', '#fff6fc', { emissive: 0.48, roughness: 0.28 });
          s.pop();
          s.push().translate(wSide * 5.4, -3.2, 0).scale(1.35, 1.1, 1.35);
          r.draw('bellDome', '#ffb8d2', { emissive: 0.76, roughness: 0.18 });
          s.pop();
        }
        s.push().translate(0, 7.8, 0).rotateZ(0.4).scale(3.4, 1.8, 2.2);
        r.draw('wing', '#7ce8a6', { roughness: 0.35, emissive: 0.35 });
        s.pop();
        s.pop();
      }

      // 3. Strictly Perpendicular (+Z-Standing) Chibi Mascot Hero + Skull/Bomb Enemies & 3-Stage Bosses!
      const p = this.player;
      const fwdX = Math.sin(orbitYaw), fwdY = Math.cos(orbitYaw);
      const entities = [...this.enemies.filter(e => !e.dead), { ...p, isHero: true }]
        .sort((a, b) => (b.x * fwdX - b.y * fwdY) - (a.x * fwdX - a.y * fwdY));
      for (const ent of entities) {
        if (ent.isHero) {
          const heroAlpha = p.invincible > 0 && Math.floor(p.invincible * 18) % 2 === 0 ? 0.55 : 1;
          const walking = Math.hypot(this.input.x, this.input.y) > 0.1 && this.state === 'playing';
          r.drawHalo?.(p.x, -p.y, 0.4, 22, 22, '#060c28', 0.46);
          // Friendly XY-plane starlight-cyan foot ring right on Z = 0.8
          s.push().translate(p.x, -p.y, 0.8).rotateX(HALF_PI).scale(19.5, 2.2, 19.5);
          r.draw('thinTorus', '#7ed8ff', { alpha: 0.62, emissive: 0.84, depthWrite: false });
          s.pop();

          const heroHurt = (p.invincible > 0 && p.dashTime <= 0) ? clamp(p.invincible / 0.8, 0, 1) : 0;
          const heroCelebrate = levelCelebrateTimer > 0 ? clamp(levelCelebrateTimer / 1.15, 0, 1) : 0;

          if (p.dashTime > 0 && !this.reducedMotion) {
            const dirX = p.dashX || this.input.x || p.facing;
            const dirY = p.dashY || this.input.y || 0;
            for (const [, dist, tintCol, ghostAlpha] of [[0, 12, '#cbb8f5', 0.42], [1, 24, '#9ee8ff', 0.24]]) {
              s.push().translate(p.x - dirX * dist, -(p.y - dirY * dist), 0).rotateX(HALF_PI);
              draw3DSurvivorHero(r, {
                variant: this.characterId,
                boneColor: tintCol,
                time: animT,
                walking: true,
                facing: p.facing,
                dashing: true,
                opacity: ghostAlpha,
                headingYaw: heroHeadingYaw,
                reducedMotion: this.reducedMotion,
              });
              s.pop();
            }
            // 3D Sonic Star-Burst Ring + Astrolabe Slipstream Disc + Twin Helical Comet Streamers!
            const dashAng = Math.atan2(-dirY, dirX);
            s.push().translate(p.x - dirX * 8, -(p.y - dirY * 8), 18).rotateZ(dashAng).rotateZ(HALF_PI).scale(16.5, 2.2, 16.5);
            r.draw('thinTorus', '#9ef0ff', { alpha: 0.78, emissive: 0.94, depthWrite: false });
            s.pop();
            s.push().translate(p.x - dirX * 12, -(p.y - dirY * 12), 2.2).rotateZ(animT * 4.2).scale(18.5, 18.5, 1.2);
            r.draw('ringedDisc', '#7ee8ff', { alpha: 0.46, emissive: 0.90, depthWrite: false });
            s.pop();
            if (!this.reducedMotion) {
              s.push().translate(p.x + dirX * 10, -(p.y + dirY * 10), 16).rotateZ(dashAng).scale(5.2, 7.6, 1.6);
              r.draw('crescent3d', '#ffe898', { alpha: 0.84, emissive: 0.96, depthWrite: false });
              s.pop();
              s.push().translate(p.x - dirX * 8, -(p.y - dirY * 8), 21.8).rotateX(HALF_PI).rotateY(animT * 7).scale(2.85);
              r.draw('star3d', '#fff4be', { alpha: 0.95, emissive: 0.98, depthWrite: false });
              s.pop();
              for (const dSide of [-1, 1]) {
                s.push().translate(p.x - dirX * 16 - dirY * dSide * 6, -(p.y - dirY * 16 + dirX * dSide * 6), 16.5).rotateX(HALF_PI).scale(1.85, 1.45, 1.85);
                r.draw('bellDome', '#9ef6ff', { alpha: 0.86, emissive: 0.94, depthWrite: false });
                s.pop();
              }
              s.push().translate(p.x - dirX * 8, -(p.y - dirY * 8), 19.5).rotateX(HALF_PI).scale(2.8, 2.2, 2.8);
              r.draw('bellDome', '#ffd86b', { alpha: 0.90, emissive: 0.92, depthWrite: false });
              s.pop();
              for (const rSide of [-1, 1]) {
                const pxOff = -dirY * rSide * 6.5;
                const pyOff = dirX * rSide * 6.5;
                s.push().translate(p.x - dirX * 6 + pxOff * 0.6, -(p.y - dirY * 6 + pyOff * 0.6), 16 + rSide * 3).rotateZ(dashAng + rSide * -0.36).scale(6.8, rSide * 3.4, 1.4);
                r.draw('wing', '#aef8ff', { alpha: 0.78, emissive: 0.92, depthWrite: false });
                s.pop();
                s.push().translate(p.x - dirX * 16 + pxOff, -(p.y - dirY * 16 + pyOff), 17 + rSide * 2).rotateZ(dashAng - HALF_PI).scale(2.1, 14.5, 1.8);
                r.draw('twistedRibbon', rSide > 0 ? '#9ef6ff' : '#ffe898', { alpha: 0.68, emissive: 0.94, doubleSided: true, depthWrite: false });
                s.pop();
              }
            }
            for (let si = 0; si < 3; si++) {
              const sd = 10 + si * 9;
              s.push().translate(p.x - dirX * sd + (si - 1) * 4, -(p.y - dirY * sd), 16 + si * 3).rotateX(HALF_PI).rotateY(animT * 8 + si).scale(4.2 - si * 0.6);
              r.draw('star3d', si === 1 ? '#ffe680' : '#9ee8ff', { alpha: 0.88, emissive: 0.96, depthWrite: false });
              s.pop();
            }
          }

          // Hero standing 100% perpendicular (+Z spine = [0, 0, 1]) on the Z = 0 cosmic plane!
          s.push().translate(p.x, -p.y, 0).rotateX(HALF_PI);
          draw3DSurvivorHero(r, {
            variant: this.characterId,
            boneColor: '#fff7eb',
            time: animT,
            walking,
            facing: p.facing,
            dashing: p.dashTime > 0,
            opacity: heroAlpha,
            headingYaw: heroHeadingYaw,
            attackPulse,
            hurtPulse: heroHurt,
            celebrate: heroCelebrate,
            reducedMotion: this.reducedMotion,
          });
          s.pop();

          if (heroHurt > 0.02) {
            // Invulnerability Sanctuary Ward (strictly 0 `gem` and 0 extra `head`)
            s.push().translate(p.x, -p.y, 18);
            s.push().rotateZ(animT * 5.2).rotateX(HALF_PI).scale(28, 1.8, 28);
            r.draw('ringedDisc', '#9ef6ff', { alpha: heroHurt * 0.48, emissive: 0.94, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 12).rotateX(HALF_PI).scale(2.6, 2.2, 2.6);
            r.draw('bellDome', '#ffd86b', { alpha: heroHurt * 0.92, emissive: 0.90, depthWrite: false });
            s.pop();
            for (const wSide of [-1, 1]) {
              const wa = animT * 4.6 + (wSide > 0 ? Math.PI : 0);
              const wx = Math.cos(wa) * 24;
              const wy = Math.sin(wa) * 24;
              s.push().translate(wx, wy, 4).rotateZ(wa + HALF_PI).scale(4.4, 4.4, 1.3);
              r.draw('crescent3d', '#ffe698', { alpha: heroHurt * 0.88, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().translate(wx, wy, 5.2).rotateZ(wa).rotateX(HALF_PI).scale(4.8, 2.4, 1.2);
              r.draw('wing', '#fff8e6', { alpha: heroHurt * 0.88, emissive: 0.92, depthWrite: false });
              s.pop();
            }
            s.pop();
          }

          if (heroCelebrate > 0.02 && !this.reducedMotion) {
            const riseZ = (1 - heroCelebrate) * 24;
            s.push().translate(p.x, -p.y, 1.6).rotateZ(animT * 3.2).rotateX(HALF_PI).scale(32 * (1.15 - heroCelebrate * 0.25), 2.0, 32 * (1.15 - heroCelebrate * 0.25));
            r.draw('ringedDisc', '#ffe478', { alpha: heroCelebrate * 0.52, emissive: 0.94, aniso: 1.05, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().translate(p.x, -p.y, 34 + riseZ * 0.8).rotateZ(-animT * 3.6).rotateX(HALF_PI).scale(18 * heroCelebrate + 6, 1.6, 18 * heroCelebrate + 6);
            r.draw('thinTorus', '#9ef6ff', { alpha: heroCelebrate * 0.78, emissive: 0.96, depthWrite: false });
            s.pop();
            s.push().translate(p.x, -p.y, 44 + riseZ).rotateZ(animT * 4.4).scale(3.8 * heroCelebrate + 1.1);
            r.draw('star3d', '#fff6dc', { alpha: heroCelebrate * 0.96, emissive: 0.98, depthWrite: false });
            s.pop();
            for (const hSide of [-1, 1]) {
              s.push().translate(p.x + hSide * 16, -p.y, 18 + riseZ * 0.6).rotateX(HALF_PI).rotateY(animT * 4 * hSide).scale(3.2, 18 * heroCelebrate + 4, 3.2);
              r.draw('twistedRibbon', hSide > 0 ? '#7ee8ff' : '#ffe478', { alpha: heroCelebrate * 0.72, emissive: 0.95, doubleSided: true, depthWrite: false });
              s.pop();
            }
            for (let ci = 0; ci < 4; ci++) {
              const ca = animT * 4.8 + (ci / 4) * TAU;
              const cx = p.x + Math.cos(ca) * 24, cy = -p.y + Math.sin(ca) * 24;
              s.push().translate(cx, cy, 21.5 + riseZ).rotateX(HALF_PI).scale(1.9 * heroCelebrate + 0.6, 1.5 * heroCelebrate + 0.5, 1.9 * heroCelebrate + 0.6);
              r.draw('bellDome', '#ffd86b', { alpha: heroCelebrate * 0.92, emissive: 0.92, depthWrite: false });
              s.pop();
              s.push().translate(cx, cy, 22.8 + riseZ).rotateZ(ca + HALF_PI).scale(2.8 * heroCelebrate + 0.8, 2.8 * heroCelebrate + 0.8, 0.9);
              r.draw('crescent3d', '#ffe8a2', { alpha: heroCelebrate * 0.90, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().translate(cx, cy, 23.2 + riseZ).rotateZ(ca).rotateX(HALF_PI).scale(3.4 * heroCelebrate + 0.9, 1.7 * heroCelebrate + 0.5, 0.95);
              r.draw('wing', '#fff6de', { alpha: heroCelebrate * 0.88, emissive: 0.92, depthWrite: false });
              s.pop();
              s.push().translate(cx, cy, 24 + riseZ)
                .rotateX(HALF_PI).rotateY(animT * 5).scale(4.4 * heroCelebrate + 1.2);
              r.draw(ci % 2 === 0 ? 'star3d' : 'heart3d', ci % 2 === 0 ? '#ffe46b' : '#ff85a8', {
                alpha: heroCelebrate * 0.94,
                emissive: 0.95,
                depthWrite: false,
              });
              s.pop();
            }
          }

          if (this.upgrades.shield && this.shieldCooldown <= 0) {
            s.push().translate(p.x, -p.y, 18);
            s.push().rotateZ(-animT * 0.9).rotateX(HALF_PI).scale(30.5, 1.6, 30.5);
            r.draw('ringedDisc', '#8ce8ff', { alpha: 0.30, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateZ(animT * 0.8).rotateX(HALF_PI).scale(29, 3.2, 29);
            r.draw('thinTorus', '#8ce8ff', { alpha: 0.82, emissive: 0.90, depthWrite: false });
            s.pop();
            for (const sSide of [-1, 1]) {
              const sa = animT * 1.6 + (sSide > 0 ? Math.PI : 0);
              s.push().translate(Math.cos(sa) * 29, Math.sin(sa) * 29, 2.0).rotateZ(sa + HALF_PI);
              s.push().scale(4.2, 4.2, 1.3);
              r.draw('crescent3d', '#9ef6ff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().translate(0, 1.6, 1.4).rotateX(HALF_PI).scale(1.95, 1.55, 1.95);
              r.draw('bellDome', '#9ef6ff', { alpha: 0.90, emissive: 0.92, depthWrite: false });
              s.pop();
              s.push().translate(0, 1.8, 2.8).rotateX(HALF_PI).scale(2.15);
              r.draw('star3d', '#e8fbff', { alpha: 0.94, emissive: 0.96, depthWrite: false });
              s.pop();
              s.push().translate(0, 2.8, 0).rotateX(HALF_PI).scale(4.6, 2.4, 1.2);
              r.draw('wing', '#dffaff', { alpha: 0.86, emissive: 0.92, depthWrite: false });
              s.pop();
              s.pop();
            }
            s.pop();
          }

          // Tactical Buff 1: Starlight Aegis Tonic (`aegisCharges > 0`) — Emerald-Mint Force-Dome + Orbiting Crystal Shield Petals!
          if (this.aegisCharges > 0) {
            const count = Math.min(4, this.aegisCharges | 0);
            s.push().translate(p.x, -p.y, 18);
            s.push().translate(0, 0, 8).rotateX(HALF_PI).scale(29, 22, 29);
            r.draw('bellDome', '#7ef2c8', { alpha: 0.16, emissive: 0.88, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateZ(animT * 1.1).rotateX(HALF_PI).scale(34, 1.8, 34);
            r.draw('ringedDisc', '#6ce8b8', { alpha: 0.34, emissive: 0.90, aniso: 1.0, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateZ(-animT * 1.4).rotateX(HALF_PI).scale(33, 3.8, 33);
            r.draw('thinTorus', '#7ef2c8', { alpha: 0.72, emissive: 0.92, depthWrite: false });
            s.pop();
            for (let ai = 0; ai < count; ai++) {
              const aa = animT * 2.6 + (ai / count) * TAU;
              s.push().translate(Math.cos(aa) * 32, Math.sin(aa) * 32, Math.sin(animT * 4 + ai) * 2).rotateZ(aa + HALF_PI);
              s.push().scale(6.8, 2.4, 8.6);
              r.draw('softBox', '#6ce8b8', { alpha: 0.88, emissive: 0.76, roughness: 0.16 });
              s.pop();
              s.push().translate(0, 2.4, 0).rotateX(HALF_PI).scale(2.2, 1.6, 2.2);
              r.draw('bellDome', '#ffd86b', { alpha: 0.92, emissive: 0.78 });
              s.pop();
              for (const pSide of [-1, 1]) {
                s.push().translate(pSide * 4.6, 1.6, 0).rotateX(HALF_PI).rotateZ(pSide * -0.26).scale(pSide * 3.2, 1.65, 1.0);
                r.draw('wing', '#d8ffef', { alpha: 0.88, emissive: 0.88, depthWrite: false });
                s.pop();
              }
              s.push().translate(0, 2.1, -1.2).rotateX(HALF_PI).rotateZ(HALF_PI).scale(2.4, 2.4, 0.9);
              r.draw('crescent3d', '#b8ffdf', { alpha: 0.92, emissive: 0.90 });
              s.pop();
              s.push().translate(0, 1.8, 2.2).rotateX(HALF_PI).scale(2.8);
              r.draw('star3d', '#e4fff4', { alpha: 0.95, emissive: 0.96 });
              s.pop();
              s.pop();
            }
            s.push().translate(0, 0, 26.5).rotateZ(animT * 2.8).scale(3.4);
            r.draw('star3d', '#b8ffdf', { alpha: 0.92, emissive: 0.96, depthWrite: false });
            s.pop();
            s.pop();
          }

          // Tactical Buff 2: Hyper Star-Magnet (`xpBoostTimer > 0`) — Coplanar Golden-Cyan Magnetic Vortex Rings + Helical Coils!
          if (this.xpBoostTimer > 0) {
            const boostAlpha = clamp(this.xpBoostTimer / 1.5, 0.25, 0.88);
            s.push().translate(p.x, -p.y, 4);
            s.push().rotateZ(animT * 2.4).rotateX(HALF_PI).scale(42, 1.8, 42);
            r.draw('ringedDisc', '#7ee4ff', { alpha: boostAlpha * 0.34, emissive: 0.90, aniso: 1.05, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateZ(animT * 3.8).rotateX(HALF_PI).scale(40, 3.2, 40);
            r.draw('thinTorus', '#7ee4ff', { alpha: boostAlpha * 0.68, emissive: 0.92, depthWrite: false });
            s.pop();
            s.push().rotateZ(-animT * 4.6).rotateX(HALF_PI).scale(27, 2.8, 27);
            r.draw('thinTorus', '#ffe278', { alpha: boostAlpha * 0.65, emissive: 0.92, depthWrite: false });
            s.pop();
            for (const mPole of [-1, 1]) {
              const pa = (this.reducedMotion ? 0.5 : animT * 3.6) + (mPole > 0 ? Math.PI : 0);
              const mx = Math.cos(pa) * 20;
              const my = Math.sin(pa) * 20;
              s.push().translate(mx, my, 10).rotateZ(pa + HALF_PI).scale(4.2, 4.2, 1.4);
              r.draw('crescent3d', '#9ef6ff', { alpha: boostAlpha * 0.82, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().translate(mx, my, 11.4).rotateX(HALF_PI).scale(2.2, 1.8, 2.2);
              r.draw('bellDome', '#ffd86b', { alpha: boostAlpha * 0.88, emissive: 0.90, depthWrite: false });
              s.pop();
              s.push().translate(mx, my, 10.6).rotateZ(pa).rotateX(HALF_PI).scale(4.4, 2.2, 1.1);
              r.draw('wing', '#dffaff', { alpha: boostAlpha * 0.84, emissive: 0.92, depthWrite: false });
              s.pop();
            }
            if (!this.reducedMotion) {
              for (const side of [-1, 1]) {
                const ca = animT * 4.2 + (side > 0 ? Math.PI : 0);
                s.push().translate(Math.cos(ca) * 24, Math.sin(ca) * 24, 14).rotateX(HALF_PI).rotateY(animT * 4 * side).scale(2.2, 12.5, 2.2);
                r.draw('twistedRibbon', side < 0 ? '#7ee4ff' : '#ffe278', { alpha: boostAlpha * 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
                s.pop();
              }
              for (let mi = 0; mi < 3; mi++) {
                const mu = ((animT * 1.4 + mi / 3) % 1);
                const mr = (1 - mu) * 42 + 8;
                const ma = animT * 5.2 + mi * (TAU / 3);
                s.push().translate(Math.cos(ma) * mr, Math.sin(ma) * mr, 6 + mu * 22).rotateX(HALF_PI).rotateY(animT * 6).scale(3.2 * (1 - mu * 0.4));
                r.draw('star3d', mi === 0 ? '#ffe680' : '#8cecff', { alpha: boostAlpha, emissive: 0.96, depthWrite: false });
                s.pop();
              }
            }
            s.push().translate(0, 0, 38).rotateZ(-animT * 3.4).scale(3.6);
            r.draw('star3d', '#ffe898', { alpha: boostAlpha * 0.95, emissive: 0.98, depthWrite: false });
            s.pop();
            s.pop();
          }

          // Passive Guardian Crest: Immortal Star-Ankh + Golden Sanctuary Halo hovering above the upright hero's crown (Z ≈ 54)
          if (this.hasReviveAnkh && this.mode !== 'daily') {
            s.push().translate(p.x, -p.y, 54 + (this.reducedMotion ? 0 : Math.sin(animT * 2.8) * 1.8));
            s.push().rotateZ(animT * 2.2).scale(11.4, 11.4, 1.1);
            r.draw('ringedDisc', '#ffe484', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(9.2, 1.8, 9.2);
            r.draw('thinTorus', '#ffd86b', { alpha: 0.78, emissive: 0.90, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 2.8).rotateX(HALF_PI).rotateZ(-HALF_PI).scale(5.2, 5.2, 1.8);
            r.draw('crescent3d', '#ffe278', { alpha: 0.86, emissive: 0.92, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 1.6).rotateX(HALF_PI).scale(2.8, 2.4, 2.8);
            r.draw('bellDome', '#ffd970', { alpha: 0.90, emissive: 0.88, depthWrite: false });
            s.pop();
            for (const side of [-1, 1]) {
              s.push().translate(side * 8.2, 0, 3.6).rotateX(HALF_PI).rotateZ(side * -0.25).scale(side * 5.4, 3.2, 1.2);
              r.draw('wing', '#fff6e0', { alpha: 0.84, emissive: 0.88, depthWrite: false });
              s.pop();
              s.push().translate(side * 6.4, 0, 1.8).rotateX(HALF_PI).scale(1.45, 1.15, 1.45);
              r.draw('bellDome', '#ffe8a2', { alpha: 0.90, emissive: 0.90, depthWrite: false });
              s.pop();
            }
            s.push().translate(0, 0, 5.2).rotateX(HALF_PI).rotateY(animT * 2.4).scale(2.9);
            r.draw('star3d', '#fff0a6', { alpha: 0.92, emissive: 0.98, depthWrite: false });
            s.pop();
            s.pop();
          }

          // Astral Shrine Frenzy Overdrive OR High Combo Streak (>= 10): Solar Overdrive Halo, Seraph Wings, Lunar Crests & Stars!
          if (this.frenzyTimer > 0 || (this.combo || 0) >= 10) {
            const isFrenzy = this.frenzyTimer > 0;
            const auraAlpha = isFrenzy ? clamp(this.frenzyTimer / 1.2, 0.35, 0.92) : 0.72;
            if (isFrenzy) {
              s.push().translate(p.x, -p.y, 1.8).rotateZ(-animT * 3.8).rotateX(HALF_PI).scale(38, 2.0, 38);
              r.draw('ringedDisc', '#ffbe58', { alpha: auraAlpha * 0.44, emissive: 0.94, aniso: 1.05, doubleSided: true, depthWrite: false });
              s.pop();
              if (!this.reducedMotion) {
                for (const fSide of [-1, 1]) {
                  s.push().translate(p.x + fSide * 22, -p.y, 18).rotateX(HALF_PI).rotateY(animT * 5.2 * fSide).scale(3.4, 22, 3.4);
                  r.draw('twistedRibbon', fSide > 0 ? '#ffe478' : '#ff944d', { alpha: auraAlpha * 0.68, emissive: 0.96, doubleSided: true, depthWrite: false });
                  s.pop();
                }
              }
            }
            // Overhead Solar Triumph Crown hovering above hero during Frenzy / High-Combo Streak
            const crownZ = 50 + (this.reducedMotion ? 0 : Math.sin(animT * 4.4) * 1.8);
            s.push().translate(p.x, -p.y, crownZ);
            s.push().rotateZ(animT * 3.6).scale(10.5, 10.5, 1.1);
            r.draw('ringedDisc', '#ffe278', { alpha: auraAlpha * 0.54, emissive: 0.96, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 1.8).rotateX(HALF_PI).scale(2.5, 2.0, 2.5);
            r.draw('bellDome', '#ffd452', { alpha: auraAlpha * 0.92, emissive: 0.94, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 3.8).rotateZ(-animT * 4.2).scale(isFrenzy ? 2.65 : 2.05);
            r.draw('star3d', '#fff6c4', { alpha: auraAlpha * 0.96, emissive: 0.98, depthWrite: false });
            s.pop();
            for (const cSide of [-1, 1]) {
              s.push().translate(cSide * 7.2, 0, 2.2).rotateX(HALF_PI).rotateZ(cSide * -0.26).scale(cSide * 4.6, 2.3, 1.1);
              r.draw('wing', '#fff8e6', { alpha: auraAlpha * 0.88, emissive: 0.94, depthWrite: false });
              s.pop();
            }
            s.pop();
            s.push().translate(p.x, -p.y, 12);
            s.push().rotateZ(animT * (isFrenzy ? 5.6 : 3.4)).rotateX(HALF_PI).scale(36, 3.2, 36);
            r.draw('thinTorus', isFrenzy ? '#ffb347' : '#ffe066', { alpha: auraAlpha * 0.75, emissive: 0.95, depthWrite: false });
            s.pop();
            const flareCount = isFrenzy ? 4 : 3;
            for (let fi = 0; fi < flareCount; fi++) {
              const fa = animT * (isFrenzy ? 6.2 : 4.2) + (fi / flareCount) * TAU;
              const fx = Math.cos(fa) * 36;
              const fy = Math.sin(fa) * 36;
              s.push().translate(fx, fy, 4).rotateX(HALF_PI).rotateY(animT * 6).scale(isFrenzy ? 4.4 : 3.4);
              r.draw('star3d', fi % 2 === 0 ? '#ffe869' : '#ff9a52', { alpha: auraAlpha, emissive: 0.98, depthWrite: false });
              s.pop();
              s.push().translate(fx, fy, 3.2).rotateZ(fa + HALF_PI).scale(4.6, 4.6, 1.3);
              r.draw('crescent3d', '#ffd268', { alpha: auraAlpha * 0.88, emissive: 0.95, depthWrite: false });
              s.pop();
              s.push().translate(fx, fy, 6.2).rotateX(HALF_PI).scale(2.4, 1.85, 2.4);
              r.draw('bellDome', '#ffd86b', { alpha: auraAlpha * 0.88, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().translate(fx, fy, 4.8).rotateZ(fa).rotateX(HALF_PI).scale(4.8, 2.4, 1.2);
              r.draw('wing', '#ffeaa8', { alpha: auraAlpha * 0.86, emissive: 0.94, depthWrite: false });
              s.pop();
            }
            s.pop();
          }

          if (this.evolutions?.has('bone')) {
            // R041: Evolved `bone` (`白骨风暴`) — `ringedDisc` Golden Vortex + Crown Bell + 6 Orbiting `crescent3d` Storm Scythes!
            s.push().translate(p.x, -p.y, 46 + (this.reducedMotion ? 0 : Math.sin(animT * 3.8) * 1.6));
            s.push().rotateX(HALF_PI).scale(2.6, 2.1, 2.6);
            r.draw('bellDome', '#ffd452', { alpha: 0.90, emissive: 0.92, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 2.8).rotateX(HALF_PI).rotateY(animT * 4.5).scale(2.8);
            r.draw('star3d', '#fff4be', { alpha: 0.95, emissive: 0.98, depthWrite: false });
            s.pop();
            s.pop();
            s.push().translate(p.x, -p.y, 14).rotateZ(animT * 5.2);
            s.push().rotateX(HALF_PI).scale(54, 2.5, 54);
            r.draw('ringedDisc', '#ffe388', { alpha: 0.30, emissive: 0.88, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(52, 4.5, 52);
            r.draw('thinTorus', '#ffe388', { alpha: 0.55, emissive: 0.88, depthWrite: false });
            s.pop();
            for (let bi = 0; bi < 6; bi++) {
              const ba = (bi / 6) * TAU;
              s.push().orbitXY(50, ba, 2);
              s.push().translate(0, 0, -2.4).rotateZ(animT * 3.6).scale(6.6, 6.6, 0.95);
              r.draw('ringedDisc', '#ffe898', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
              s.pop();
              s.push().rotateZ(ba + HALF_PI).scale(6.8, 6.8, 2.6);
              r.draw('crescent3d', '#fff6dc', { emissive: 0.88, roughness: 0.14 });
              s.pop();
              s.push().rotateX(HALF_PI).scale(3.2, 2.2, 3.2);
              r.draw('bellDome', '#ffd86b', { emissive: 0.84, roughness: 0.18 });
              s.pop();
              s.push().rotateZ(ba).translate(0, -5.6, 1.2).rotateX(HALF_PI).scale(4.8, 2.5, 1.4);
              r.draw('wing', '#ffeab4', { alpha: 0.88, emissive: 0.92, depthWrite: false });
              s.pop();
              if (!this.reducedMotion) {
                s.push().rotateZ(ba).translate(0, -8.5, 0).rotateX(HALF_PI).scale(2.2, 9.5, 2.2);
                r.draw('twistedRibbon', '#ffe898', { alpha: 0.58, emissive: 0.90, doubleSided: true, depthWrite: false });
                s.pop();
              }
              s.push().rotateX(HALF_PI).rotateY(ba + 1.4).scale(4.6);
              r.draw('star3d', '#fff0a8', { emissive: 0.94, roughness: 0.16 });
              s.pop();
              s.pop();
            }
            s.pop();
          }
          if (this.evolutions?.has('orbit')) {
            // v76 + v118: Evolved `orbit` (`月蚀星轮`) — Lunar-Eclipse Crown-Bell + `ringedDisc` + 4 Orbiting `crescent3d` Gale Blades!
            s.push().translate(p.x, -p.y, 45 + (this.reducedMotion ? 0 : Math.sin(animT * 3.6) * 1.5));
            s.push().rotateX(HALF_PI).scale(2.5, 2.0, 2.5);
            r.draw('bellDome', '#9ef6ff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 2.6).rotateX(HALF_PI).rotateZ(HALF_PI).scale(2.8, 2.8, 0.95);
            r.draw('crescent3d', '#ffe8a4', { alpha: 0.92, emissive: 0.96, depthWrite: false });
            s.pop();
            s.pop();
            s.push().translate(p.x, -p.y, 12).rotateZ(animT * 4.8);
            s.push().rotateX(HALF_PI).scale(58, 2.2, 58);
            r.draw('ringedDisc', '#ffd878', { alpha: 0.30, emissive: 0.92, aniso: 1.05, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(56, 3.6, 56);
            r.draw('thinTorus', '#9ef6ff', { alpha: 0.62, emissive: 0.94, depthWrite: false });
            s.pop();
            for (let oi = 0; oi < 4; oi++) {
              const oa = (oi / 4) * TAU;
              s.push().orbitXY(56, oa, 2);
              s.push().translate(0, 0, -2.2).rotateZ(-animT * 3.8).scale(6.8, 6.8, 0.95);
              r.draw('ringedDisc', '#9ef6ff', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
              s.pop();
              s.push().rotateZ(oa + HALF_PI).scale(7.2, 7.2, 2.2);
              r.draw('crescent3d', '#fff4d2', { emissive: 0.92, roughness: 0.14 });
              s.pop();
              s.push().rotateX(HALF_PI).scale(3.0, 2.2, 3.0);
              r.draw('bellDome', '#ffd86b', { emissive: 0.86, roughness: 0.16 });
              s.pop();
              s.push().rotateZ(oa).translate(0, -6.5, 1.2).rotateX(HALF_PI).scale(4.6, 2.6, 1.4);
              r.draw('wing', '#9ef6ff', { alpha: 0.86, emissive: 0.90, depthWrite: false });
              s.pop();
              if (!this.reducedMotion) {
                s.push().rotateZ(oa).translate(0, -9.2, 0.4).rotateX(HALF_PI).scale(2.0, 8.8, 2.0);
                r.draw('twistedRibbon', '#9ef6ff', { alpha: 0.58, emissive: 0.92, doubleSided: true, depthWrite: false });
                s.pop();
              }
              s.push().translate(0, 0, 4.2).rotateX(HALF_PI).rotateY(oa + animT * 4).scale(3.4);
              r.draw('star3d', '#fff6d2', { emissive: 0.96 });
              s.pop();
              s.pop();
            }
            s.pop();
          }
          if (this.evolutions?.has('frost')) {
            // R042: Evolved `frost` (`极寒星爆`) — `ringedDisc` Glacial Halo + Boreal Aurora Crown + 6 Orbiting `crystalSpire` Ice Prisms!
            s.push().translate(p.x, -p.y, 44 + (this.reducedMotion ? 0 : Math.sin(animT * 3.4) * 1.5));
            s.push().rotateX(HALF_PI).scale(2.6, 2.1, 2.6);
            r.draw('bellDome', '#bff8ff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 2.8).rotateX(HALF_PI).rotateY(animT * 4.2).scale(2.8);
            r.draw('star3d', '#ffffff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
            s.pop();
            s.pop();
            s.push().translate(p.x, -p.y, 10).rotateZ(-animT * 3.6);
            s.push().rotateX(HALF_PI).scale(48, 2.4, 48);
            r.draw('ringedDisc', '#7ee4ff', { alpha: 0.32, emissive: 0.92, aniso: 1.1, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(46, 4.0, 46);
            r.draw('thinTorus', '#7ee4ff', { alpha: 0.62, emissive: 0.94, depthWrite: false });
            s.pop();
            for (let fi = 0; fi < 6; fi++) {
              const fa = (fi / 6) * TAU;
              s.push().orbitXY(46, fa, 2);
              s.push().translate(0, 0, -2.6).rotateZ(animT * 3.2).scale(6.4, 6.4, 0.95);
              r.draw('ringedDisc', '#bff8ff', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
              s.pop();
              s.push().rotateX(HALF_PI).scale(2.8, 7.6, 2.8);
              r.draw('crystalSpire', '#dffaff', { emissive: 0.94, roughness: 0.08, aniso: 1.1 });
              s.pop();
              s.push().translate(0, 0, 3.4).rotateX(HALF_PI).scale(2.4, 1.8, 2.4);
              r.draw('bellDome', '#9ef6ff', { alpha: 0.88, emissive: 0.92, depthWrite: false });
              s.pop();
              for (const fSide of [-1, 1]) {
                s.push().rotateZ(fa).translate(fSide * 3.4, 0, 2.2).rotateX(HALF_PI).rotateZ(fSide * -0.26).scale(fSide * 3.6, 1.85, 1.0);
                r.draw('wing', '#e6fcff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
                s.pop();
              }
              s.push().rotateZ(fa + HALF_PI).scale(4.4, 4.4, 1.3);
              r.draw('crescent3d', '#bff8ff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
              s.pop();
              if (!this.reducedMotion) {
                s.push().rotateZ(fa).translate(0, 7.5, 0).rotateX(HALF_PI).scale(1.9, 8.2, 1.9);
                r.draw('twistedRibbon', '#9ef6ff', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
                s.pop();
              }
              s.push().rotateX(HALF_PI).rotateY(fa).scale(4.2);
              r.draw('star3d', fi % 2 === 0 ? '#bff6ff' : '#7ee4ff', { emissive: 0.96, roughness: 0.12 });
              s.pop();
              s.pop();
            }
            s.pop();
          }
          if (this.evolutions?.has('lightning')) {
            // v72/v106/v118: Evolved `lightning` (`雷霆永动`) — Thunder-Conductor Crown-Bell + `ringedDisc` + 4 Orbiting `crystalSpire` Rods & Plasma Discs!
            s.push().translate(p.x, -p.y, 47 + (this.reducedMotion ? 0 : Math.sin(animT * 4.2) * 1.6));
            s.push().rotateX(HALF_PI).scale(2.6, 2.1, 2.6);
            r.draw('bellDome', '#ffe880', { alpha: 0.90, emissive: 0.96, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 2.8).rotateX(HALF_PI).rotateY(animT * 5.2).scale(2.75);
            r.draw('star3d', '#9ef6ff', { alpha: 0.95, emissive: 0.99, depthWrite: false });
            s.pop();
            s.pop();
            s.push().translate(p.x, -p.y, 16).rotateZ(animT * 4.4);
            s.push().rotateX(HALF_PI).scale(42, 2.0, 42);
            r.draw('ringedDisc', '#ffe880', { alpha: 0.28, emissive: 0.94, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(40, 3.2, 40);
            r.draw('thinTorus', '#9eeeff', { alpha: 0.64, emissive: 0.96, depthWrite: false });
            s.pop();
            for (let li = 0; li < 4; li++) {
              const la = (li / 4) * TAU;
              s.push().orbitXY(40, la, 3);
              s.push().translate(0, 0, -2.0).rotateZ(animT * 4.6).scale(6.2, 6.2, 0.95);
              r.draw('ringedDisc', '#9ef6ff', { alpha: 0.44, emissive: 0.94, doubleSided: true, depthWrite: false });
              s.pop();
              s.push().rotateX(HALF_PI).scale(2.4, 8.2, 2.4);
              r.draw('crystalSpire', '#e6fbff', { emissive: 0.96, roughness: 0.08, aniso: 1.1 });
              s.pop();
              s.push().translate(0, 0, 3.8).rotateX(HALF_PI).scale(2.4, 1.85, 2.4);
              r.draw('bellDome', '#ffd86b', { alpha: 0.90, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().rotateZ(la + HALF_PI).scale(3.8, 3.8, 1.2);
              r.draw('crescent3d', '#9ef6ff', { alpha: 0.88, emissive: 0.95, depthWrite: false });
              s.pop();
              for (const wSide of [-1, 1]) {
                s.push().rotateZ(la).translate(wSide * 3.2, 0, 2.6).rotateX(HALF_PI).rotateZ(wSide * -0.28).scale(wSide * 3.8, 2.1, 1.2);
                r.draw('wing', '#ffe888', { alpha: 0.88, emissive: 0.94, depthWrite: false });
                s.pop();
              }
              if (!this.reducedMotion) {
                s.push().rotateZ(la).translate(0, -7.8, 2.4).rotateX(HALF_PI).rotateY(animT * 7).scale(2.0, 8.8, 2.0);
                r.draw('twistedRibbon', '#ffe880', { alpha: 0.62, emissive: 0.96, doubleSided: true, depthWrite: false });
                s.pop();
              }
              s.push().translate(0, 0, 5.2).rotateX(HALF_PI).rotateY(animT * 6).scale(3.6);
              r.draw('star3d', '#ffe869', { emissive: 0.98 });
              s.pop();
              s.pop();
            }
            s.pop();
          }
          if (this.mode && this.mode !== 'daily') {
            const petOrbit = animT * 1.4;
            const petX = p.x - Math.sin(heroHeadingYaw) * 26 + Math.cos(petOrbit) * 4.5;
            const petY = p.y - Math.cos(heroHeadingYaw) * 20 + Math.sin(petOrbit) * 4.5;
            r.drawHalo?.(petX, -petY, 0.5, 10, 10, '#7ed8ff', 0.24);
            s.push().translate(petX, -petY, 26).rotateX(HALF_PI).rotateY(heroHeadingYaw);
            draw3DStarMewPet(r, {
              royal: Boolean(this.hasStarPass),
              celebrating: Boolean((this.heroCelebrate || 0) > 0.02 || (this.frenzyTimer || 0) > 0),
              time: animT,
              reducedMotion: this.reducedMotion,
            });
            s.pop();
          }
        } else if (Math.abs(ent.x - this.camera.x) < halfW && Math.abs(ent.y - this.camera.y) < halfH) {
          r.drawHalo?.(ent.x, -ent.y, 0.4, ent.r * 1.15, ent.r * 1.15, '#070618', 0.44);
          // Crisp XY-plane crimson hazard ring under every damaging enemy + Dual Overlord Rune Crest under Bosses!
          s.push().translate(ent.x, -ent.y, 0.8).rotateX(HALF_PI).scale(ent.r * 1.06, 2.5, ent.r * 1.06);
          r.draw('thinTorus', '#ff334b', {
            alpha: ent.telegraph > 0 ? 0.95 : 0.54,
            emissive: ent.telegraph > 0 ? 0.98 : 0.80,
            depthWrite: false,
          });
          s.pop();
          if (ent.boss) {
            s.push().translate(ent.x, -ent.y, 1.4).rotateZ(-animT * 1.6);
            s.push().rotateZ(animT * 2.4).rotateX(HALF_PI).scale(ent.r * 1.18, 1.6, ent.r * 1.18);
            r.draw('ringedDisc', '#ff4757', { alpha: 0.34, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(ent.r * 0.82, 2.4, ent.r * 0.82);
            r.draw('thinTorus', '#ffd468', { alpha: 0.76, emissive: 0.90, depthWrite: false });
            s.pop();
            for (let lc = 0; lc < 4; lc++) {
              const la = (lc / 4) * TAU + HALF_PI * 0.5;
              s.push().rotateZ(la).translate(0, ent.r * 0.96, 1.8).rotateX(HALF_PI).rotateZ(HALF_PI).scale(3.6, 3.6, 1.2);
              r.draw('crescent3d', '#ffd468', { alpha: 0.88, emissive: 0.92, depthWrite: false });
              s.pop();
            }
            for (let bk = 0; bk < 8; bk++) {
              const ba = (bk / 8) * TAU;
              s.push().rotateZ(ba).translate(0, ent.r * 1.15, 2.6).rotateX(HALF_PI).scale(2.4, 5.4, 2.4);
              r.draw('cone', bk % 2 === 0 ? '#ff4757' : '#ffd468', { emissive: 0.88 });
              s.pop();
            }
            s.pop();
          }
          if (ent.telegraph > 0) {
            const pulseR = ent.r + 11 + (this.reducedMotion ? 0 : Math.sin(this.time * 18) * 2.5);
            s.push().translate(ent.x, -ent.y, 1.8);
            s.push().rotateZ(-animT * 2.4).rotateX(HALF_PI).scale(pulseR * 0.94, 1.8, pulseR * 0.94);
            r.draw('ringedDisc', '#ff3d54', { alpha: 0.34, emissive: 0.95, aniso: 1.05, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(pulseR, 3.4, pulseR);
            r.draw('thinTorus', '#ff243b', { alpha: 0.92, emissive: 0.96, depthWrite: false });
            s.pop();
            for (let sp = 0; sp < 6; sp++) {
              const sa = (sp / 6) * TAU + animT * 3.5;
              s.push().rotateZ(sa).translate(0, pulseR + 3.5, 3.0);
              s.push().rotateX(HALF_PI).scale(3.0, 6.2, 3.0);
              r.draw('cone', '#ffd452', { emissive: 0.94 });
              s.pop();
              if (sp % 2 === 0) {
                s.push().translate(0, 0, 3.8).rotateX(HALF_PI).scale(2.1, 1.65, 2.1);
                r.draw('bellDome', '#ffd86b', { alpha: 0.92, emissive: 0.92, depthWrite: false });
                s.pop();
                s.push().translate(0, 1.2, 4.4).rotateZ(HALF_PI).scale(2.8, 2.8, 0.95);
                r.draw('crescent3d', '#ff8da2', { alpha: 0.90, emissive: 0.94, depthWrite: false });
                s.pop();
              }
              s.pop();
            }
            s.pop();
          }
          const edx = p.x - ent.x;
          const edy = p.y - ent.y;
          const enemyHeading = Math.hypot(edx, edy) > 2 ? Math.atan2(edx, edy) : 0;
          // Enemy / Boss standing 100% perpendicular (+Z spine = [0, 0, 1]) on the Z = 0 cosmic plane!
          s.push().translate(ent.x, -ent.y, 0).rotateX(HALF_PI);
          draw3DArenaEnemy(r, ent, animT, this.reducedMotion, enemyHeading);
          s.pop();
        }
      }

      // R043 + v86: Hero-Specific Sculpted 3D Projectiles & Signature Motion Accents at chest altitude (Z = 18)
      for (const b of this.shots) {
        if (Math.abs(b.x - this.camera.x) > halfW || Math.abs(b.y - this.camera.y) > halfH) continue;
        if (this.characterId === 'witch') {
          const wCol = b.crit ? '#ffe268' : '#7ef5dc';
          s.push().translate(b.x, -b.y, 18);
          s.push().rotateZ(-animT * 5).scale(b.r * 1.95, b.r * 1.95, 0.85);
          r.draw('ringedDisc', '#7ef5dc', { alpha: 0.44, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().rotateX(HALF_PI).rotateY(animT * 8.5).scale(b.r * 1.45);
          r.draw('star3d', wCol, { emissive: 0.96, roughness: 0.12 });
          s.pop();
          s.push().rotateZ(-b.angle - HALF_PI).scale(b.r * 0.55, b.r * 2.1, b.r * 0.55);
          r.draw('crystalSpire', '#e8ffff', { emissive: 0.98, roughness: 0.08 });
          s.pop();
          s.push().rotateZ(animT * 6).rotateX(HALF_PI).scale(b.r * 1.8, 1.5, b.r * 1.8);
          r.draw('thinTorus', '#bffaff', { alpha: 0.72, emissive: 0.92, depthWrite: false });
          s.pop();
          s.push().rotateZ(-b.angle).scale(b.r * 1.15, b.r * 1.15, 1.1);
          r.draw('crescent3d', '#bffaff', { alpha: 0.86, emissive: 0.94, depthWrite: false });
          s.pop();
          s.push().rotateZ(-b.angle - HALF_PI).translate(0, -2.4, 0.4).scale(b.r * 0.42, 1.9, b.r * 0.42);
          r.draw('bellDome', '#9ef5e2', { alpha: 0.90, emissive: 0.90, depthWrite: false });
          s.pop();
          for (const wSide of [-1, 1]) {
            s.push().rotateZ(-b.angle - HALF_PI).translate(wSide * (b.r * 0.92), -1.2, 0).rotateZ(wSide * -0.30).scale(wSide * 2.8, 1.5, 0.9);
            r.draw('wing', '#d8fff4', { alpha: 0.86, emissive: 0.92, depthWrite: false });
            s.pop();
          }
          if (!this.reducedMotion) {
            s.push().rotateZ(-b.angle - HALF_PI).translate(0, -b.r * 1.4, 0).scale(1.4, b.r * 1.8, 1.4);
            r.draw('twistedRibbon', '#7ef5dc', { alpha: 0.58, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
          }
          s.pop();
        } else if (this.characterId === 'rogue') {
          const dCol = b.crit ? '#ffe066' : '#a4f2ff';
          s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
          s.push().translate(0, 0.8, 0).rotateX(HALF_PI).scale(b.r * 1.25, 1.1, b.r * 1.25);
          r.draw('thinTorus', '#9ef6ff', { alpha: 0.68, emissive: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(0, 3.8, 0).scale(b.r * 0.65, 11.8, b.r * 0.52);
          r.draw('crystalSpire', dCol, { emissive: 0.90, roughness: 0.10 });
          s.pop();
          s.push().translate(0, -1.6, 0).rotateZ(HALF_PI).scale(b.r * 1.08, b.r * 0.95, 1.6);
          r.draw('crescent3d', '#ffd468', { roughness: 0.18, emissive: 0.62 });
          s.pop();
          s.push().translate(0, -3.6, 0).scale(b.r * 0.42, 2.2, b.r * 0.42);
          r.draw('bellDome', '#ffd874', { roughness: 0.18, emissive: 0.72 });
          s.pop();
          s.push().translate(0, -5.8, 0.2).rotateZ(animT * 7).scale(b.r * 0.52);
          r.draw('star3d', '#e8fbff', { emissive: 0.95, roughness: 0.10 });
          s.pop();
          for (const fSide of [-1, 1]) {
            s.push().translate(fSide * (b.r * 0.78), -2.4, 0).rotateZ(fSide * -0.34).scale(fSide * 2.6, 1.4, 0.9);
            r.draw('wing', '#bfefff', { alpha: 0.84, emissive: 0.86 });
            s.pop();
          }
          s.pop();
        } else {
          const bCol = b.crit ? '#ffe066' : '#fff8eb';
          const bMat = { emissive: b.crit ? 0.88 : 0.52, roughness: 0.22 };
          s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle + animT * 12);
          s.push().scale(b.r * 1.75, b.r * 1.75, 0.85);
          r.draw('ringedDisc', '#ffe484', { alpha: 0.40, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().scale(b.r * 0.60, 9.6, b.r * 0.60);
          r.draw('cylinder', bCol, bMat);
          s.pop();
          s.push().scale(b.r * 0.82, 1.8, b.r * 0.82);
          r.draw('torus', '#ffd468', { roughness: 0.2, emissive: 0.45 });
          s.pop();
          s.push().translate(0, 0, 1.2).rotateX(HALF_PI).scale(b.r * 0.44, 1.8, b.r * 0.44);
          r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.80 });
          s.pop();
          s.push().scale(b.r * 0.98, b.r * 0.98, 1.1);
          r.draw('crescent3d', '#ffe694', { roughness: 0.18, emissive: 0.78 });
          s.pop();
          for (const wSide of [-1, 1]) {
            s.push().translate(wSide * (b.r * 0.92), 0, 0).rotateZ(wSide * -0.32).scale(wSide * 2.7, 1.5, 0.9);
            r.draw('wing', '#fff2c6', { alpha: 0.86, emissive: 0.88 });
            s.pop();
          }
          s.push().rotateX(HALF_PI).scale(b.r * 0.95);
          r.draw('star3d', '#ffe27a', { emissive: 0.92, roughness: 0.14 });
          s.pop();
          for (const end of [-1, 1]) {
            s.push().translate(0, end * 9.2, 0).scale(b.r * 0.95, b.r * 0.72, b.r * 0.76);
            r.draw('lowSphere', bCol, bMat);
            s.pop();
          }
          s.pop();
        }
        if (b.crit) {
          s.push().translate(b.x, -b.y, 18).rotateZ(animT * 7).rotateX(HALF_PI).scale(b.r * 2.1, 1.2, b.r * 2.1);
          r.draw('ringedDisc', '#ffe68a', { alpha: 0.46, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(b.x, -b.y, 18.6).rotateZ(-b.angle).scale(b.r * 1.35, b.r * 1.35, 1.2);
          r.draw('crescent3d', '#ffe278', { alpha: 0.90, emissive: 0.96, depthWrite: false });
          s.pop();
          s.push().translate(b.x, -b.y, 19.2).rotateX(HALF_PI).scale(b.r * 0.45, 2.0, b.r * 0.45);
          r.draw('bellDome', '#ffd868', { alpha: 0.92, emissive: 0.88, depthWrite: false });
          s.pop();
          for (const wSide of [-1, 1]) {
            s.push().translate(b.x, -b.y, 18.2).rotateZ(-b.angle - HALF_PI).translate(wSide * (b.r * 1.15), -1.5, 0).rotateZ(wSide * -0.32).scale(wSide * 4.2, 2.2, 1.2);
            r.draw('wing', '#fff6d2', { alpha: 0.86, emissive: 0.92, depthWrite: false });
            s.pop();
          }
          if (!this.reducedMotion) {
            s.push().translate(b.x - b.vx * 0.016, -(b.y - b.vy * 0.016), 18).rotateZ(-b.angle - HALF_PI).scale(2.8, 12, 2.8);
            r.draw('twistedRibbon', '#ffe880', { alpha: 0.68, emissive: 0.95, doubleSided: true, depthWrite: false });
            s.pop();
          }
        } else if (!this.reducedMotion && (this.characterId === 'witch' || this.characterId === 'rogue')) {
          s.push().translate(b.x - b.vx * 0.014, -(b.y - b.vy * 0.014), 18).rotateZ(-b.angle - HALF_PI).scale(1.8, 8.6, 1.8);
          r.draw('twistedRibbon', this.characterId === 'witch' ? '#8ef8e4' : '#9ef2ff', { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
      for (const ps of (this.petShots || [])) {
        if (Math.abs(ps.x - this.camera.x) > halfW || Math.abs(ps.y - this.camera.y) > halfH) continue;
        const pAng = Math.atan2(ps.vy || 0, ps.vx || 1);
        s.push().translate(ps.x, -ps.y, 21.8).rotateZ(-animT * 5.2).scale(8.8, 8.8, 1.1);
        r.draw('ringedDisc', '#9ef6ff', { alpha: 0.52, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(ps.x, -ps.y, 22.0).rotateZ(animT * 6.4).rotateX(HALF_PI).scale(9.4, 1.5, 9.4);
        r.draw('thinTorus', '#ffd86b', { alpha: 0.78, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const beanAng of [-0.65, 0, 0.65]) {
          const ba = pAng + beanAng;
          s.push().translate(ps.x + Math.cos(ba) * 5.4, -(ps.y + Math.sin(ba) * 5.4), 22.6).scale(1.35);
          r.draw('lowSphere', '#ffb8d2', { alpha: 0.90, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().translate(ps.x, -ps.y, 22.4).rotateZ(-pAng).scale(4.2, 4.2, 1.1);
        r.draw('crescent3d', '#aef6ff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().translate(ps.x, -ps.y, 22.8).rotateX(HALF_PI).scale(2.2, 1.8, 2.2);
        r.draw('bellDome', '#ffd974', { alpha: 0.92, emissive: 0.86, depthWrite: false });
        s.pop();
        s.push().translate(ps.x, -ps.y, 22).rotateX(HALF_PI).rotateY(animT * 9).scale(7.2);
        r.draw('star3d', '#ffe268', { emissive: 0.98, roughness: 0.12 });
        s.pop();
        for (const pSide of [-1, 1]) {
          s.push().translate(ps.x, -ps.y, 22.2).rotateZ(-pAng - HALF_PI).translate(pSide * 5.2, -1.2, 0).rotateZ(pSide * -0.30).scale(pSide * 3.6, 1.85, 1.0);
          r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        if (!this.reducedMotion) {
          s.push().translate(ps.x - (ps.vx || 0) * 0.022, -(ps.y - (ps.vy || 0) * 0.022), 21.5).rotateZ(-pAng - HALF_PI).scale(2.2, 9.5, 2.2);
          r.draw('twistedRibbon', '#96ecff', { alpha: 0.64, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(ps.x - ps.vx * 0.018, -(ps.y - ps.vy * 0.018), 21).scale(3.4);
        r.draw('lowSphere', '#fff4b8', { alpha: 0.78, emissive: 0.92, depthWrite: false });
        s.pop();
      }
      for (const b of this.enemyShots) {
        if (Math.abs(b.x - this.camera.x) > halfW || Math.abs(b.y - this.camera.y) > halfH) continue;
        draw3DArenaEnemyShot(r, b, animT, this.reducedMotion);
      }

      // R044: +Z-Upright Pastel Winged Star-Guardians + Evolved `ringedDisc` Celestial Track for `orbit`
      if (this.upgrades.orbit) {
        const evolved = this.evolutions?.has('orbit');
        const rad = evolved ? 96 : 77;
        if (evolved) {
          s.push().translate(p.x, -p.y, 18).rotateZ(animT * 1.5).rotateX(HALF_PI).scale(rad * 1.04, 2.2, rad * 1.04);
          r.draw('ringedDisc', '#ffe688', { alpha: 0.24, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(p.x, -p.y, 18.8).rotateZ(-animT * 2.4).rotateX(HALF_PI).scale(rad * 0.86, 2.6, rad * 0.86);
          r.draw('thinTorus', '#9ee8ff', { alpha: 0.56, emissive: 0.94, depthWrite: false });
          s.pop();
        }
        for (let n = 0; n < this.upgrades.orbit; n++) {
          const a = animT * (evolved ? 3.1 : 2.2) + (n / this.upgrades.orbit) * TAU;
          const ox = p.x + Math.cos(a) * rad, oy = p.y + Math.sin(a) * rad;
          const gFlap = this.reducedMotion ? 0.24 : Math.sin(animT * 12 + n) * 0.32;
          s.push().translate(ox, -oy, 20).rotateX(HALF_PI).rotateY(-a);
          s.push().rotateX(HALF_PI).rotateZ(-animT * 3.6).scale(evolved ? 9.8 : 8.2, 1.15, evolved ? 9.8 : 8.2);
          r.draw('thinTorus', evolved ? '#ffe898' : '#9ef6ff', { alpha: 0.68, emissive: 0.92, depthWrite: false });
          s.pop();
          for (const wSide of [-1, 1]) {
            s.push().translate(wSide * 8.6, 1.5, -1).rotateZ(wSide * (0.26 + gFlap)).scale(wSide * 6.8, 3.6, 2.0);
            r.draw('wing', '#fff6fc', { emissive: 0.52, roughness: 0.26 });
            s.pop();
            s.push().translate(wSide * 12.2, 2.4 + gFlap * 2.2, -0.6).scale(1.15);
            r.draw('lowSphere', '#fff4be', { alpha: 0.90, emissive: 0.94, depthWrite: false });
            s.pop();
          }
          if (evolved) {
            s.push().translate(0, -6.5, 0).scale(5.4, 5.2, 5.4);
            r.draw('bellDome', '#ffe896', { alpha: 0.72, emissive: 0.82, doubleSided: true });
            s.pop();
            s.push().translate(0, 9.6, 0).rotateZ(HALF_PI).scale(3.6, 3.6, 1.2);
            r.draw('crescent3d', '#fff2be', { alpha: 0.88, emissive: 0.92, depthWrite: false });
            s.pop();
          }
          if (!this.reducedMotion) {
            s.push().translate(-7.5, 0, -2.5).rotateZ(HALF_PI).rotateY(animT * 5).scale(1.6, 8.2, 1.6);
            r.draw('twistedRibbon', evolved ? '#ffe898' : '#9ee8ff', { alpha: 0.56, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
          }
          s.push().translate(0, -7.2, 0).rotateX(HALF_PI).rotateZ(animT * 2.8).scale(evolved ? 9.4 : 7.6, evolved ? 9.4 : 7.6, 1.1);
          r.draw('ringedDisc', evolved ? '#ffe688' : '#8cecff', { alpha: 0.42, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, -4.8, 0).rotateZ(-HALF_PI).scale(3.2, 3.2, 1.1);
          r.draw('crescent3d', '#ffe69c', { alpha: 0.86, emissive: 0.88 });
          s.pop();
          s.push().translate(0, 8.8, 0).rotateZ(HALF_PI).scale(2.4, 2.4, 0.9);
          r.draw('crescent3d', '#9ef6ff', { alpha: 0.88, emissive: 0.92, depthWrite: false });
          s.pop();
          s.push().rotateZ(animT * 3.2).scale(evolved ? 10.5 : 8.8);
          r.draw('star3d', evolved ? '#ffe066' : '#a8dcff', { emissive: 0.90, roughness: 0.14 });
          s.pop();
          s.push().translate(0, 6.2, 0).scale(2.6, 2.1, 2.6);
          r.draw('bellDome', '#ffd978', { alpha: 0.88, emissive: 0.86, roughness: 0.16 });
          s.pop();
          s.push().translate(0, 7.8, 0).scale(4.6, 1.2, 4.6);
          r.draw('thinTorus', '#ffe688', { alpha: 0.78, emissive: 0.92, depthWrite: false });
          s.pop();
          s.pop();
          if (evolved) r.drawHalo?.(ox, -oy, 18, 22, 22, '#ffe284', 0.38);
        }
      }

      // R045: Helical `twistedRibbon` Plasma Coils on Skyward +Z Lightning Pillars
      const thunderEvolved = this.evolutions?.has('lightning');
      for (const a of this.arcs) {
        const la = clamp(a.life * 6.5, 0, 0.95);
        if (Number.isFinite(a.ax) && Number.isFinite(a.ay)) {
          for (const u of [0.33, 0.66]) {
            const jx = (u < 0.5 ? 1 : -1) * finite(a.offset, 0) * 0.7;
            const jy = (u < 0.5 ? -1 : 1) * finite(a.offset, 0) * 0.7;
            const nx = a.ax + (a.bx - a.ax) * u + jx;
            const ny = a.ay + (a.by - a.ay) * u + jy;
            s.push().translate(nx, -ny, 20).rotateZ(animT * 6).scale(thunderEvolved ? 7.2 : 5.4, thunderEvolved ? 7.2 : 5.4, 1.1);
            r.draw('ringedDisc', thunderEvolved ? '#ffe888' : '#8cecff', { alpha: la * 0.52, emissive: 0.94, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().translate(nx, -ny, 23.2).rotateX(HALF_PI).scale(thunderEvolved ? 2.4 : 1.85, 1.65, thunderEvolved ? 2.4 : 1.85);
            r.draw('bellDome', thunderEvolved ? '#ffd86b' : '#9ef6ff', { alpha: la * 0.88, emissive: 0.95, depthWrite: false });
            s.pop();
            s.push().translate(nx, -ny, 24.4).rotateX(HALF_PI).rotateZ(HALF_PI).scale(thunderEvolved ? 2.8 : 2.1, thunderEvolved ? 2.8 : 2.1, 0.9);
            r.draw('crescent3d', '#ffe898', { alpha: la * 0.86, emissive: 0.96, depthWrite: false });
            s.pop();
            for (const nSide of [-1, 1]) {
              s.push().translate(nx + nSide * 3.6, -ny, 20.6).rotateX(HALF_PI).rotateZ(nSide * -0.26).scale(nSide * (thunderEvolved ? 3.2 : 2.4), 1.5, 0.9);
              r.draw('wing', thunderEvolved ? '#fff4b8' : '#bff8ff', { alpha: la * 0.78, emissive: 0.94, depthWrite: false });
              s.pop();
            }
            s.push().translate(nx, -ny, 20).scale(thunderEvolved ? 3.8 : 2.8);
            r.draw('lowSphere', thunderEvolved ? '#ffe880' : '#bff6ff', { alpha: la * 0.88, emissive: 0.96, depthWrite: false });
            s.pop();
          }
        }
        s.push().translate(a.bx, -a.by, 2.2).rotateZ(-animT * 5).scale(thunderEvolved ? 14.5 : 10.8, thunderEvolved ? 14.5 : 10.8, 1.2);
        r.draw('ringedDisc', thunderEvolved ? '#ffe888' : '#8cecff', { alpha: la * 0.54, emissive: 0.94, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(a.bx, -a.by, 2.6).rotateZ(animT * 6.5).rotateX(HALF_PI).scale(thunderEvolved ? 15.8 : 11.8, 2.0, thunderEvolved ? 15.8 : 11.8);
        r.draw('thinTorus', thunderEvolved ? '#ffe278' : '#7ee8ff', { alpha: la * 0.76, emissive: 0.96, depthWrite: false });
        s.pop();
        for (let si = 0; si < 4; si++) {
          const sa = animT * 8 + (si / 4) * TAU;
          const sr = thunderEvolved ? 8.2 : 6.2;
          s.push().translate(a.bx + Math.cos(sa) * sr, -a.by + Math.sin(sa) * sr, 10 + si * 6.5).rotateX(HALF_PI).rotateY(sa).scale(thunderEvolved ? 2.6 : 2.0);
          r.draw('star3d', '#e8fbff', { alpha: la * 0.92, emissive: 0.98, depthWrite: false });
          s.pop();
        }
        s.push().translate(a.bx, -a.by, 26).rotateX(HALF_PI).scale(thunderEvolved ? 4.2 : 2.6, 36, thunderEvolved ? 4.2 : 2.6);
        r.draw('taperCyl', thunderEvolved ? '#ffe680' : '#9ee6ff', { alpha: la, emissive: 0.96, depthWrite: false });
        s.pop();
        s.push().translate(a.bx, -a.by, 26).rotateX(HALF_PI).rotateY(animT * 9).scale(thunderEvolved ? 8.5 : 5.8, 34, thunderEvolved ? 8.5 : 5.8);
        r.draw('twistedRibbon', thunderEvolved ? '#fff4b8' : '#7ee8ff', { alpha: la * 0.72, emissive: 0.98, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(a.bx, -a.by, 36.5).rotateX(HALF_PI).scale(thunderEvolved ? 4.8 : 3.6, thunderEvolved ? 3.6 : 2.8, thunderEvolved ? 4.8 : 3.6);
        r.draw('bellDome', thunderEvolved ? '#ffd86b' : '#9ef6ff', { alpha: la * 0.90, emissive: 0.96, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(a.bx, -a.by, 34).rotateX(HALF_PI).rotateZ(HALF_PI).scale(thunderEvolved ? 6.2 : 4.4, thunderEvolved ? 6.2 : 4.4, 1.4);
        r.draw('crescent3d', thunderEvolved ? '#ffe888' : '#9ef6ff', { alpha: la * 0.88, emissive: 0.96, depthWrite: false });
        s.pop();
        for (const tSide of [-1, 1]) {
          s.push().translate(a.bx + tSide * 7.5, -a.by, 32).rotateX(HALF_PI).rotateZ(tSide * -0.28).scale(tSide * (thunderEvolved ? 5.8 : 4.2), 2.6, 1.2);
          r.draw('wing', thunderEvolved ? '#fff4b8' : '#bff8ff', { alpha: la * 0.84, emissive: 0.95, depthWrite: false });
          s.pop();
        }
        s.push().translate(a.bx, -a.by, 16).rotateX(HALF_PI).rotateY(animT * 6).scale(thunderEvolved ? 10.5 : 7.5);
        r.draw('star3d', '#ffe869', { alpha: la, emissive: 0.98, depthWrite: false });
        s.pop();
      }

      // R046: XY-Coplanar `ringedDisc` + Dual-Wave Starlight Crown Shockwaves (`this.rings`)
      for (const ring of this.rings) {
        const ra = clamp(ring.life * 1.4, 0, 0.76);
        s.push().translate(ring.x, -ring.y, 2.5);
        s.push().rotateX(HALF_PI).scale(ring.r, 4.5, ring.r);
        r.draw('thinTorus', ring.color, { alpha: ra, emissive: 0.88, depthWrite: false });
        s.pop();
        if (ring.r > 24) {
          s.push().rotateX(HALF_PI).scale(ring.r * 0.94, 2.2, ring.r * 0.94);
          r.draw('ringedDisc', ring.color || '#ffe680', { alpha: ra * 0.26, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          if (!this.reducedMotion) {
            for (const vSide of [-1, 1]) {
              const va = animT * 3.2 + (vSide > 0 ? Math.PI : 0);
              s.push().translate(Math.cos(va) * ring.r * 0.72, Math.sin(va) * ring.r * 0.72, 9).rotateX(HALF_PI).rotateY(animT * 4 * vSide).scale(1.8, 9.5, 1.8);
              r.draw('twistedRibbon', ring.color || '#ffe680', { alpha: ra * 0.54, emissive: 0.92, doubleSided: true, depthWrite: false });
              s.pop();
            }
          }
          s.push().rotateZ(-animT * 2.8).rotateX(HALF_PI).scale(ring.r * 0.52, 1.6, ring.r * 0.52);
          r.draw('ringedDisc', '#fff4c8', { alpha: ra * 0.34, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, 0, 5.5).rotateZ(animT * 3.6).scale(Math.min(4.8, ring.r * 0.08));
          r.draw('star3d', '#fff6d8', { alpha: ra * 0.92, emissive: 0.98, depthWrite: false });
          s.pop();
          s.push().rotateX(HALF_PI).scale(ring.r * 0.68, 3.2, ring.r * 0.68);
          r.draw('thinTorus', '#fff2c2', { alpha: ra * 0.68, emissive: 0.92, depthWrite: false });
          s.pop();
          const isFrostRing = this.evolutions?.has('frost') && String(ring.color || '').toLowerCase().includes('e');
          for (let rk = 0; rk < (isFrostRing ? 6 : 4); rk++) {
            const ka = (rk / (isFrostRing ? 6 : 4)) * TAU + animT * 2.4;
            s.push().translate(Math.cos(ka) * ring.r * 0.96, Math.sin(ka) * ring.r * 0.96, 4);
            if (isFrostRing) {
              s.rotateZ(ka - HALF_PI).scale(2.2, 6.8, 2.2);
              r.draw('crystalSpire', '#e2fcff', { alpha: ra * 0.92, emissive: 0.96, aniso: 1.05, depthWrite: false });
            } else {
              s.rotateX(HALF_PI).rotateY(animT * 4).scale(3.2);
              r.draw('star3d', ring.color || '#ffe680', { alpha: ra * 0.9, emissive: 0.96, depthWrite: false });
            }
            s.pop();
            s.push().rotateZ(ka).translate(ring.r * 0.82, 0, 3.2).rotateX(HALF_PI).scale(2.8, 2.8, 0.95);
            r.draw('crescent3d', '#fff2c2', { alpha: ra * 0.84, emissive: 0.94, depthWrite: false });
            s.pop();
            s.push().rotateZ(ka).translate(ring.r * 0.85, 0, 5.2).rotateX(HALF_PI).scale(2.2, 1.75, 2.2);
            r.draw('bellDome', isFrostRing ? '#bff8ff' : '#ffd86b', { alpha: ra * 0.88, emissive: 0.92, depthWrite: false });
            s.pop();
            s.push().rotateZ(ka).translate(ring.r * 0.85, 0, 7.6).rotateX(HALF_PI).rotateY(animT * 5).scale(1.85);
            r.draw('star3d', isFrostRing ? '#bff8ff' : '#fff4be', { alpha: ra * 0.92, emissive: 0.96, depthWrite: false });
            s.pop();
            s.push().rotateZ(ka).translate(ring.r * 0.88, 0, 4.2).rotateX(HALF_PI).scale(3.8, 2.0, 1.1);
            r.draw('wing', isFrostRing ? '#dffaff' : '#fff6de', { alpha: ra * 0.86, emissive: 0.92, depthWrite: false });
            s.pop();
          }
        }
        s.pop();
      }
      if (this.particles.length > 0) {
        const arenaParticles = [];
        for (const q of this.particles) {
          const pa = clamp(q.life * 3, 0, 1);
          if (pa <= 0.005) continue;
          arenaParticles.push({ x: q.x, y: -q.y, z: 14, scale: q.size * 1.15, color: q.color, alpha: pa });
        }
        drawParticleBatch(r, 'lowSphere', arenaParticles, { emissive: 0.8, depthWrite: false });
      }

      r.endFrame?.({ bloom: !this.reducedMotion, bloomStrength: 0.22 });
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(r.canvas, 0, 0);
      c.restore();
    }

    const proj = (wx, wy, wz = 0) => projectWorldToViewport(r.viewProj, wx, wy, wz, w, h, 0, 0);

    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.save();
    for (const a of this.arcs) {
      const p0 = proj(a.ax, a.ay, 20);
      const p1 = proj((a.ax * 2 + a.bx) / 3 + a.offset, (a.ay * 2 + a.by) / 3 - a.offset, 22);
      const p2 = proj((a.ax + a.bx * 2) / 3 - a.offset, (a.ay + a.by * 2) / 3 + a.offset, 22);
      const p3 = proj(a.bx, a.by, 20);
      if (!p0 || !p1 || !p2 || !p3) continue;
      c.globalAlpha = Math.min(1, a.life * 7);
      c.strokeStyle = this.evolutions?.has('lightning') ? '#ffe268' : '#a8e8ff';
      c.lineWidth = (this.evolutions?.has('lightning') ? 3.6 : 3.0) * this.zoom;
      c.beginPath();
      c.moveTo(p0[0], p0[1]);
      c.lineTo(p1[0], p1[1]);
      c.lineTo(p2[0], p2[1]);
      c.lineTo(p3[0], p3[1]);
      c.stroke();
    }
    c.globalAlpha = 1;
    const shieldPips = (this.aegisCharges | 0) + (this.upgrades?.shield && this.shieldCooldown <= 0 ? 1 : 0);
    if (this.player.hp < this.stats.maxHp || shieldPips > 0) {
      // Anchor below hero's boots in 3D + screen-space downward offset so 360° orbit keeps HP bar under feet
      const hpPt = proj(this.player.x, this.player.y, 0);
      if (hpPt) {
        const hx = hpPt[0], hy = hpPt[1] + 12 * this.zoom;
        const bw = 44 * this.zoom, bh = 5.4 * this.zoom;
        const fillW = Math.max(0.5, bw * clamp(this.player.hp / Math.max(1, this.stats.maxHp), 0, 1));
        c.fillStyle = '#0b1230eb';
        c.beginPath(); c.roundRect(hx - bw * 0.5 - 1, hy - 1, bw + 2, bh + 2, 3.2); c.fill();
        c.fillStyle = this.player.hp / this.stats.maxHp < 0.3 ? '#ff5978' : '#6ce8b8';
        c.beginPath(); c.roundRect(hx - bw * 0.5, hy, fillW, bh, 2.6); c.fill();
        c.fillStyle = '#ffffff45';
        c.beginPath(); c.roundRect(hx - bw * 0.5, hy, fillW, bh * 0.42, 2); c.fill();
        for (let sp = 0; sp < Math.min(5, shieldPips); sp++) {
          c.fillStyle = '#8ef5dc';
          c.beginPath(); c.arc(hx - bw * 0.5 + 4 + sp * 7 * this.zoom, hy - 4 * this.zoom, 2.1 * this.zoom, 0, TAU); c.fill();
        }
      }
    }
    for (const e of this.enemies) {
      if (!e.dead && !e.boss && e.hp < e.maxHp) {
        // Project 3D point directly above the upright enemy's skull along +Z!
        const ep = proj(e.x, e.y, e.r * 1.65 + 16);
        if (!ep) continue;
        const bw = 28 * this.zoom, bh = 3.6 * this.zoom;
        c.fillStyle = '#121530d9';
        c.beginPath(); c.roundRect(ep[0] - bw * 0.5, ep[1], bw, bh, 2); c.fill();
        c.fillStyle = '#ff596e';
        c.beginPath(); c.roundRect(ep[0] - bw * 0.5, ep[1], Math.max(0.5, bw * e.hp / e.maxHp), bh, 2); c.fill();
      }
    }
    for (const pod of (this.pods || [])) {
      if (!pod.opened && pod.hp < pod.maxHp) {
        const pp = proj(pod.x, pod.y, 34);
        if (!pp) continue;
        const bw = 30 * this.zoom, bh = 3.8 * this.zoom;
        c.fillStyle = '#121530d9';
        c.beginPath(); c.roundRect(pp[0] - bw * 0.5, pp[1], bw, bh, 2); c.fill();
        c.fillStyle = '#ff94c8';
        c.beginPath(); c.roundRect(pp[0] - bw * 0.5, pp[1], Math.max(0.5, bw * pod.hp / pod.maxHp), bh, 2); c.fill();
      }
    }
    for (const q of this.labels) {
      const rise = (0.65 - clamp(q.life, 0, 0.65)) * 34;
      const lp = proj(q.x, q.y, 34 + rise);
      if (!lp) continue;
      c.globalAlpha = Math.min(1, q.life * 4);
      c.font = `${q.big ? '800 19px' : '700 12px'} system-ui,sans-serif`;
      c.textAlign = 'center';
      if (q.big && typeof c.roundRect === 'function') {
        const lw = (c.measureText?.(q.text)?.width || 64) + 18;
        c.fillStyle = '#14193cd9';
        c.beginPath(); c.roundRect(lp[0] - lw * 0.5, lp[1] - 17, lw, 23, 11); c.fill();
        c.strokeStyle = '#ffe27a88'; c.lineWidth = 1.1; c.stroke();
      }
      c.fillStyle = q.color;
      c.strokeStyle = '#0c122e';
      c.lineWidth = 3.2;
      c.strokeText(q.text, lp[0], lp[1]);
      c.fillText(q.text, lp[0], lp[1]);
    }
    c.globalAlpha = 1;
    c.restore();

    // Subtle deep-sapphire cosmic rim aura
    const cosmicEdge = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.78);
    cosmicEdge.addColorStop(0, '#00000000');
    cosmicEdge.addColorStop(1, '#04061652');
    c.fillStyle = cosmicEdge;
    c.fillRect(0, 0, w, h);

    if (this.player.hp / this.stats.maxHp < 0.25) {
      c.strokeStyle = '#ff4d6d66';
      c.lineWidth = 12;
      c.strokeRect(0, 0, w, h);
    }
    for (const sh of (this.shrines || [])) {
      const sp = proj(sh.x, sh.y, 16);
      const sx = sp ? sp[0] : ((sh.x - this.camera.x) * this.zoom + w / 2);
      const sy = sp ? sp[1] : ((sh.y - this.camera.y) * this.zoom + h / 2);
      if (sx < 32 || sx > w - 32 || sy < 32 || sy > h - 32) {
        const ix = clamp(sx, 30, w - 30), iy = clamp(sy, 24, h - 40);
        const ia = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(ix, iy); c.rotate(ia);
        c.fillStyle = sh.kind === 'radiance' ? '#7ef2c8' : sh.kind === 'wealth' ? '#7ee4ff' : '#ffb347';
        c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -6.5); c.lineTo(-2.5, 0); c.lineTo(-6, 6.5); c.closePath(); c.fill();
        c.restore();
      }
    }
    for (const pod of (this.pods || [])) {
      if (pod.opened) continue;
      const pp = proj(pod.x, pod.y, 16);
      const sx = pp ? pp[0] : ((pod.x - this.camera.x) * this.zoom + w / 2);
      const sy = pp ? pp[1] : ((pod.y - this.camera.y) * this.zoom + h / 2);
      if (sx < 32 || sx > w - 32 || sy < 32 || sy > h - 32) {
        const ix = clamp(sx, 30, w - 30), iy = clamp(sy, 24, h - 40);
        const ia = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(ix, iy); c.rotate(ia);
        c.fillStyle = '#ff94c8';
        c.beginPath(); c.moveTo(11, 0); c.lineTo(-6, -6); c.lineTo(-2.5, 0); c.lineTo(-6, 6); c.closePath(); c.fill();
        c.restore();
      }
    }
    if (activeBoss) {
      const bp = proj(activeBoss.x, activeBoss.y, 20);
      const sx = bp ? bp[0] : ((activeBoss.x - this.camera.x) * this.zoom + w / 2);
      const sy = bp ? bp[1] : ((activeBoss.y - this.camera.y) * this.zoom + h / 2);
      if (sx < 30 || sx > w - 30 || sy < 30 || sy > h - 30) {
        const ix = clamp(sx, 28, w - 28), iy = clamp(sy, 24, h - 38);
        const ia = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(ix, iy); c.rotate(ia);
        c.fillStyle = '#ff3b4e';
        c.beginPath(); c.moveTo(11, 0); c.lineTo(-7, -7); c.lineTo(-7, 7); c.closePath(); c.fill();
        c.restore();
      }
    }

    // Bottom-Left 3D Spherical Orbit Gimbal HUD pill (never blocks top or center sightline!)
    if (compassHudTimer > 0.02) {
      const alpha = clamp(compassHudTimer / 0.55, 0, 1) * 0.95;
      const yawDeg = Math.round((orbitYaw * 180) / Math.PI);
      const elevDeg = Math.round(90 - (orbitPitch * 180) / Math.PI);
      const yawLabel = Math.abs(yawDeg) <= 1 ? '环绕 0°' : (yawDeg < 0 ? `左转 ${Math.abs(yawDeg)}°` : `右转 +${yawDeg}°`);
      const pitchLabel = `仰角 ${elevDeg}°`;
      const text = `3D 视角 · ${yawLabel} · ${pitchLabel} · 双击归中`;
      c.save();
      c.globalAlpha = alpha;
      c.font = '11px system-ui,-apple-system,sans-serif';
      const tw = c.measureText(text).width;
      const pw = Math.min(w - 28, Math.max(210, tw + 44));
      const ph = 26;
      let px = w <= 640 ? 10 : 14;
      let py = Math.max(14, h - (w <= 640 ? 248 : 168));
      const hudEl = globalThis.document?.getElementById?.('hud-corner-left');
      const canvasRect = typeof this.canvas?.getBoundingClientRect === 'function' ? this.canvas.getBoundingClientRect() : null;
      const hudRect = typeof hudEl?.getBoundingClientRect === 'function' ? hudEl.getBoundingClientRect() : null;
      if (canvasRect && hudRect && hudRect.height > 0) {
        px = Math.max(10, hudRect.left - canvasRect.left);
        py = Math.max(12, hudRect.top - canvasRect.top - ph - 7);
      }
      c.beginPath();
      c.roundRect(px, py, pw, ph, 13);
      c.fillStyle = '#101a42e6';
      c.fill();
      c.strokeStyle = '#8ad4ff88';
      c.lineWidth = 1;
      c.stroke();
      const cx = px + 16, cy = py + ph * 0.5;
      c.strokeStyle = '#8ad8ff4d';
      c.lineWidth = 1;
      c.beginPath(); c.arc(cx, cy, 8.0, 0, TAU); c.stroke();
      c.strokeStyle = '#7ee4ff';
      c.lineWidth = 1.25;
      c.beginPath();
      c.ellipse(cx, cy, 6.6, Math.max(1.6, Math.abs(Math.cos(orbitPitch)) * 6.6), 0, 0, TAU);
      c.stroke();
      c.strokeStyle = '#ffe27a';
      c.beginPath();
      c.ellipse(cx, cy, Math.max(1.6, Math.abs(Math.sin(orbitYaw)) * 6.6), 6.6, 0, 0, TAU);
      c.stroke();
      c.fillStyle = '#fff6d8';
      c.beginPath(); c.arc(cx, cy, 1.6, 0, TAU); c.fill();
      c.fillStyle = '#f2f7ff';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(text, px + 29, cy + 0.5);
      c.restore();
    }
  };

  const controller = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = Boolean(value);
      if (!game.destroyed) game.render();
      return enabled;
    },
    getViewAngles: () => ({
      azimuth: smoothAzimuth,
      tumble: smoothTumble,
      elevation: smoothTumble,
      orbitYaw: smoothAzimuth * 1.42,
      orbitPitch: clamp(0.78 + smoothTumble * 0.62, 0.16, 1.42),
      targetAzimuth,
      targetTumble,
      targetElevation: targetTumble,
    }),
    setAzimuth(azimuth = 0, tumble = targetTumble) {
      targetAzimuth = clamp(finite(azimuth, 0), -2.2, 2.2);
      targetTumble = clamp(finite(tumble, 0), -1, 1);
      smoothAzimuth = targetAzimuth;
      smoothTumble = targetTumble;
      if (!game.destroyed && game.state === 'playing') game.render();
      return this.getViewAngles();
    },
    setTumble(tumble = 0) {
      return this.setAzimuth(targetAzimuth, tumble);
    },
    resetView() {
      return this.setAzimuth(0, 0);
    },
  };
  game.stage3D = controller;
  return controller;
}

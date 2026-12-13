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
/** shortestAngleDelta：封装当前模块的子流程逻辑并维护边界安全。 */
function shortestAngleDelta(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

let sharedArenaRenderer = null;
/** getArena3DRenderer：根据查询条件与状态安全解析并返回目标数据。 */
function getArena3DRenderer() {
  if (sharedArenaRenderer && !sharedArenaRenderer.isLost()) return sharedArenaRenderer;
  sharedArenaRenderer = createDioramaRenderer();
  return sharedArenaRenderer;
}

/** Draw unmistakable +Z-Upright 3D Damaging Enemy Projectile (Lit Fuse-Bomb or Boss Horned Skull-Bomb). */
/** 绘制《再活一局》高辨识度 3D 敌方投射物（点燃引信炸弹与首领角冠骷髅弹）。 */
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
    r.draw('sphere', '#b8253c', { roughness: 0.20, emissive: 0.22, rim: 0.72, rimColor: '#ff7a52' });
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
/** 绘制战场中的 3D 星界祭坛底座、悬浮符文环与充能光柱。 */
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
  // v129.0.0: Dark-Velvet Contrast Base Moat + Outer Capture Zone Ring & Sanctuary Seal
  s.push().translate(0, 0, -0.7).rotateX(HALF_PI).scale(rad * 1.04, 0.65, rad * 1.04);
  r.draw('cylinder', '#050818', { alpha: 0.58, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, -0.4).rotateZ(-spin * 0.25).rotateX(HALF_PI).scale(rad * 0.92, 1.6, rad * 0.92);
  r.draw('ringedDisc', coreCol, { alpha: 0.26 + charge * 0.24, emissive: 0.88, aniso: 1.0, doubleSided: true, depthWrite: false });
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
  s.push().translate(0, -4.8, 0).rotateX(HALF_PI).rotateZ(-spin * 0.65).scale(19.2, 19.2, 1.3);
  r.draw('thinTorus', coreCol, { alpha: 0.62, emissive: 0.88, depthWrite: false });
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
    s.push().translate(0, 2.5, 0).scale(1.15);
    r.draw('star3d', '#fff4cc', { emissive: 0.92 });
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
  for (const cSide of [-1, 1]) {
    s.push().rotateY(-spin * 1.1).translate(cSide * (7.8 + charge * 1.6), 0, 0).rotateZ(cSide * HALF_PI).scale(2.8, 2.8, 0.95);
    r.draw('crescent3d', '#ffe8a4', { alpha: 0.88, emissive: 0.92 });
    s.pop();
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
    r.drawHalo(pod.x, -pod.y, 0.8, 36, 36, '#ffd898', 0.46);
  }

  s.push().translate(pod.x, -pod.y, 1.2);
  // v129.0.0: Dark-Velvet Contrast Base Moat under Meteor Gift Pod
  s.push().translate(0, 0, -0.6).rotateX(HALF_PI).scale(27.5, 0.6, 27.5);
  r.draw('cylinder', '#050818', { alpha: 0.58, roughness: 0.92, depthWrite: false });
  s.pop();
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
  for (let ps = 0; ps < 4; ps++) {
    const pa = (ps / 4) * TAU - spin * 0.5;
    s.push().translate(Math.cos(pa) * 24, Math.sin(pa) * 24, 0.6).scale(1.35);
    r.draw('star3d', '#fff2be', { emissive: 0.92, depthWrite: false });
    s.pop();
  }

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
    s.push().translate(side * 5.2, 11.4, 0).rotateZ(side * HALF_PI).scale(2.1, 2.1, 0.8);
    r.draw('crescent3d', '#fff0a6', { emissive: 0.86, roughness: 0.16 });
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
  // v129.0.0: Dark-Velvet Contrast Cushion + Mini Sunrise-Apricot Courier Satchel + Celebrating Heart-Star Burst!
  s.push().translate(0, -6.8, 0).scale(10.6, 0.45, 10.6);
  r.draw('cylinder', '#050818', { alpha: 0.54, roughness: 0.92, depthWrite: false });
  s.pop();
  if (royal) {
    s.push().translate(0, -6.5, 0).rotateX(Math.PI * 0.5).rotateZ(t * 2.4).scale(11.8, 11.8, 1.8);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.82, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  if (celebrating) {
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 8.4, 7.6, 2.2).rotateZ(cSide * -0.22).scale(1.85, 1.85, 1.2);
      r.draw('heart3d', '#ff8db8', { alpha: 0.92, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  }
  // Plump cream cat-dumpling body + coral-gold space collar + mini astral courier satchel
  s.push().scale(7.6, 7.2, 7.4);
  r.draw('sphere', '#fff9ee', { roughness: 0.28, subsurface: 0.55, emissive: 0.28, rim: 0.72, rimColor: '#fff4c4' });
  s.pop();
  s.push().translate(-6.6, -1.6, -0.8).rotateZ(0.18).scale(1.85, 3.0, 3.4);
  r.draw('softBox', '#ff9438', { roughness: 0.36, emissive: 0.32, rim: 0.68, rimColor: '#fff4cc' });
  s.pop();
  s.push().translate(-7.6, -1.4, -0.8).rotateY(-HALF_PI).scale(0.85);
  r.draw('star3d', '#ffe888', { emissive: 0.92 });
  s.pop();
  s.push().translate(0, -3.8, 0).rotateX(HALF_PI).rotateZ(reducedMotion ? 0.2 : -t * 1.8).scale(8.5, 8.5, 1.0);
  r.draw('ringedDisc', '#ffe89c', { alpha: 0.52, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -3.8, 0).scale(6.2, 1.6, 6.2);
  r.draw('torus', royal ? '#ffc857' : '#ff9468', { roughness: 0.22, emissive: 0.44 });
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
    // Cute stubby cream front paws with rosy paw pads & starlight cuff rings
    s.push().translate(side * 3.8, -3.4, 4.4).rotateX(0.35).scale(1.9, 0.55, 1.9);
    r.draw('thinTorus', royal ? '#ffe484' : '#9eeeff', { alpha: 0.82, emissive: 0.84 });
    s.pop();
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
  s.push().translate(0, 10.6, 1.8).rotateZ(reducedMotion ? 0.2 : t * 2.2).scale(2.4, 2.4, 0.65);
  r.draw('thinTorus', '#9ef6ff', { alpha: 0.80, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 11.2, 1.8).scale(1.1);
  r.draw('star3d', '#fff6dc', { emissive: 0.94 });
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

  const faceCream = boneColor === '#cbb8f5' ? '#e5dcff' : boneColor === '#9ee8ff' ? '#d9f6ff' : '#fffaf0';
  const cloakCol = variant === 'witch' ? '#ff6fa8' : variant === 'rogue' ? '#ff844b' : '#ff9f43';
  const cloakTrim = variant === 'witch' ? '#fff4dc' : variant === 'rogue' ? '#fff3de' : '#fff6e4';
  const bootCol = variant === 'witch' ? '#e0528c' : variant === 'rogue' ? '#e8642c' : '#e67e22';
  const irisCol = variant === 'witch' ? '#3cd6b8' : variant === 'rogue' ? '#ff8b5e' : '#56b4ff';
  const irisGlowCol = variant === 'witch' ? '#b8fff0' : variant === 'rogue' ? '#ffe0b8' : '#b8ebff';
  const skinMat = { alpha: opacity, roughness: 0.32, subsurface: 0.65, emissive: 0.24, rim: 0.68, rimColor: '#fff6d8' };
  const cloakMat = { alpha: opacity, roughness: 0.36, subsurface: 0.34, emissive: 0.28, rim: 0.72, rimColor: '#ffeab4', aniso: 0.42 };
  const goldMat = { alpha: opacity, roughness: 0.16, emissive: 0.34, rim: 0.68, rimColor: '#fff8dc' };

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
  // v132.0.0: Sunlit Astral Waist Sash & Golden Buckle Star across all 3 Heroes!
  s.push().translate(0, 10.6, 0.2).rotateX(HALF_PI).scale(13.2, 12.6, 1.5);
  r.draw('thinTorus', '#ffe082', { alpha: opacity * 0.90, emissive: 0.56, roughness: 0.20 });
  s.pop();
  s.push().translate(0, 10.6, 12.6).rotateZ(t * 1.9).scale(2.05);
  r.draw('star3d', '#fff8de', { alpha: opacity, emissive: 0.94 });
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
      s.push().rotateY(ang).translate(0, 8.0, -13.5 - capeFlare * 0.8).scale(2.1, 2.1, 0.55);
      r.draw('thinTorus', '#ffd86b', { alpha: opacity * 0.85, emissive: 0.78 });
      s.pop();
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
    r.draw('softBox', '#d94f8a', cloakMat);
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
    r.draw('softBox', '#d95f4e', cloakMat);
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
      s.push().translate(0, 7.6, 0).scale(2.2, 1.5, 2.2);
      r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.16, emissive: 0.76 });
      s.pop();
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
    s.push().scale(arcScale * 0.62, arcScale * 0.62, 1.1);
    r.draw('ringedDisc', waveCol, { alpha: opacity * atk * 0.36, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(arcScale * 0.78, arcScale * 0.78, 3.6);
    r.draw('crescent3d', '#fff8dc', { alpha: opacity * atk * 0.72, emissive: 0.98, depthWrite: false });
    s.pop();
    s.push().translate(0, arcScale * 0.65, 1.2).scale(2.1, 1.8, 2.1);
    r.draw('bellDome', '#ffd86b', { alpha: opacity * atk * 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, arcScale * 0.82, 1.4).scale(2.2 + atk);
    r.draw('star3d', '#fff6dc', { alpha: opacity * atk * 0.94, emissive: 0.98, depthWrite: false });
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
      r.draw('hairLock', '#ffd6ea', cloakMat);
      s.pop();
    }
    s.push().translate(0, 11.8, 0).rotateZ(-0.10 + Math.sin(t * 3.2) * 0.03);
    s.push().scale(25.4, 2.8, 25.4);
    r.draw('cylinder', '#ff7eb3', cloakMat);
    s.pop();
    s.push().translate(0, 3.4, 0).scale(14.2, 3.4, 14.2);
    r.draw('torus', '#ffe488', { alpha: opacity, roughness: 0.24, emissive: 0.32 });
    s.pop();
    for (const bs of [-1, 1]) {
      s.push().translate(-11.5 + bs * 2.6, 4.2, 8.8).rotateZ(bs * 1.35).scale(2.8, 2.8, 1.8);
      r.draw('heart3d', '#ffe078', { alpha: opacity, emissive: 0.55 });
      s.pop();
    }
    s.push().translate(0, 0.4, 0).rotateX(Math.PI * 0.5).scale(25.8, 25.8, 1.8);
    r.draw('thinTorus', '#ffe48a', { alpha: opacity * 0.90, emissive: 0.78 });
    s.pop();
    s.push().translate(1.6, 13.2, -1).rotateZ(-0.22).scale(13.5, 22.4, 13.5);
    r.draw('cone', '#ec5b98', cloakMat);
    s.pop();
    s.push().translate(0, 4.8, 14.4).scale(4.4, 4.4, 2.5);
    r.draw('star3d', '#ffe268', { alpha: opacity, emissive: 0.92 });
    s.pop();
    // v131.0.0: Twin-Winged Sun-Gold Hat-Brim Brooch on Witch!
    for (const brSide of [-1, 1]) {
      s.push().translate(brSide * 4.8, 4.6, 13.8).rotateZ(brSide * -0.24).scale(brSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#fff6dc', { alpha: opacity * 0.94, emissive: 0.88 });
      s.pop();
    }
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
      s.push().translate(bSide * 14.2, -3.2, 4.5).rotateY(t * 2.6 * bSide).scale(1.25);
      r.draw('star3d', '#ffe888', { alpha: opacity, emissive: 0.92 });
      s.pop();
    }
    s.pop();
  } else if (variant === 'rogue') {
    s.push().translate(0, 3.2, -1.4).scale(18.8, 17.0, 17.8);
    r.draw('sphere', '#ff844b', cloakMat);
    s.pop();
    s.push().translate(0, 12.6, 15.8).rotateZ(HALF_PI).scale(3.8, 3.8, 1.4);
    r.draw('crescent3d', '#ffe488', { alpha: opacity, emissive: 0.86, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 14.2, 16.4).rotateZ(t * 2.6).scale(2.1);
    r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.96 });
    s.pop();
    for (const side of [-1, 1]) {
      const earWag = Math.sin(t * (walking ? 9.8 : 4.2) + side * 1.2) * (walking ? 0.16 : 0.08);
      const dashFold = dashing ? -0.48 : 0;
      s.push().translate(side * 8.6, 18.6, 0.5).rotateX(dashFold).rotateZ(side * (-0.18 + earWag));
      s.push().scale(4.5, 11.8, 3.7);
      r.draw('cone', '#ff844b', cloakMat);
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
    // v130.0.0: Twin Sunrise-Gold Shoulder Epaulette Clasps on Rogue!
    for (const eSide of [-1, 1]) {
      s.push().translate(eSide * 9.8, -11.2, 2.2).rotateZ(eSide * -0.24).scale(1.65, 1.25, 1.65);
      r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(eSide * 10.4, -10.2, 2.6).scale(1.15);
      r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.94 });
      s.pop();
    }
    s.push().translate(0.55, -18.4, -7.8).scale(1.45, 1.15, 1.45);
    r.draw('bellDome', '#ffd86b', { alpha: opacity, roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.push().translate(0.55, -20.2, -7.8).rotateY(t * 2.8).scale(1.35);
    r.draw('star3d', '#ffe898', { alpha: opacity, emissive: 0.90 });
    s.pop();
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
    // v130.0.0: Front Royal Sun-Crest Brow Star on Bone's Crown!
    s.push().translate(0, -1.6, 10.4).rotateZ(t * 2.1).scale(1.85);
    r.draw('star3d', '#fff8de', { alpha: opacity, emissive: 0.98 });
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
/** 根据怪物种族、精英词缀与受击状态绘制高对比度 3D 敌军立体模型。 */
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
  if (e.boss || windup > 0.08) {
    const warnR = Math.max(15, (e.r || 18) * (e.boss ? 1.18 : 1.05));
    s.push().translate(0, 0.8, 0).rotateX(HALF_PI).scale(warnR, warnR, 1.4);
    r.draw('thinTorus', '#ff4d6a', { alpha: e.boss ? 0.72 : 0.45 + windup * 0.4, emissive: 0.90, depthWrite: false });
    s.pop();
  }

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
      r.draw('coat', tint('#b82e4c'), { roughness: 0.42, emissive: 0.18, rim: 0.62, rimColor: '#ff7a8a' });
      s.pop();
      s.push().translate(0, 27.5, 1.2).scale(16.2, 3.6, 15.2);
      r.draw('torus', tint('#d93b5c'), { roughness: 0.36, emissive: 0.22 });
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
      r.draw('sphere', '#b8253c', { roughness: 0.20, emissive: 0.20, rim: 0.72, rimColor: '#ff7a52' });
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
      r.draw('coat', tint('#c92e4e'), { roughness: 0.38, emissive: 0.18, rim: 0.64, rimColor: '#ff7888' });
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
        r.draw('sphere', tint('#a82846'), { roughness: 0.22, emissive: 0.18, rim: 0.68, rimColor: '#ff6e7e' });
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
      r.draw('sphere', '#b8253c', { roughness: 0.22, emissive: 0.20, rim: 0.70, rimColor: '#ff7a52' });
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
        r.draw('sphere', '#b8253c', { roughness: 0.20, emissive: 0.20, rim: 0.72, rimColor: '#ff7a52' });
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
    r.draw('coat', tint('#c42b48'), { roughness: 0.40, emissive: 0.18, rim: 0.62, rimColor: '#ff7588' });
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
    r.draw('sphere', tint('#d6304a'), { roughness: 0.20, emissive: 0.20, rim: 0.72, rimColor: '#ffd468' });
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
    r.draw('sphere', tint('#c82d4c'), { roughness: 0.22, emissive: 0.20, rim: 0.70, rimColor: '#ffd452' });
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
    r.draw('coat', tint('#cc3366'), { roughness: 0.40, emissive: 0.20, rim: 0.62, rimColor: '#ff85a8' });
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
    r.draw('cylinder', '#a82452', { roughness: 0.40, emissive: 0.16 });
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
    r.draw('cone', '#c42b5e', { roughness: 0.40, emissive: 0.18 });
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
    r.draw('sphere', '#b8253c', { roughness: 0.20, emissive: 0.20, rim: 0.72, rimColor: '#ff7a52' });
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
        r.draw('cylinder', '#b83a4e', { roughness: 0.32, emissive: 0.18, rim: 0.55, rimColor: '#ffd452' });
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
    r.draw('cylinder', '#b83a4e', { roughness: 0.28, emissive: 0.18 });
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
/** 在备战角色卡画布上渲染带星盘底座的 3D 立体英雄肖像。 */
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
    keyColor: [1.08, 1.00, 0.92],
    skyAmb: [0.64, 0.68, 0.82],
    groundAmb: [0.42, 0.44, 0.58],
    rimColor: [1.06, 0.96, 0.82],
  })) return false;

  const s = r.stack;
  // v130.0.0: Dark-Velvet Contrast Cushion + Sapphire-Crystal & Golden Astrolabe Turntable
  s.push().translate(0, -0.2, 0).scale(26.2, 0.45, 26.2);
  r.draw('cylinder', '#050818', { alpha: 0.62, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, -3.2, 0).scale(24.8, 2.6, 24.8);
  r.draw('cylinder', '#f5c96b', { roughness: 0.24, rim: 0.55 });
  s.pop();
  s.push().translate(0, -1.2, 0).scale(22.6, 1.8, 22.6);
  r.draw('cylinder', '#1c2b66', { roughness: 0.32, emissive: 0.18, rim: 0.5, rimColor: '#7ed8ff' });
  s.pop();
  s.push().translate(0, 0.1, 0).rotateX(Math.PI * 0.5).rotateZ(time * 0.65).scale(27.5, 27.5, 1.8);
  r.draw('ringedDisc', '#7ee4ff', { alpha: 0.44, emissive: 0.85, aniso: 1.05, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.6, 0).rotateX(Math.PI * 0.5).rotateZ(time * 0.85).scale(19.5, 19.5, 1.1);
  r.draw('ringedDisc', '#ffe488', { alpha: 0.32, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.4, 0).rotateX(Math.PI * 0.5).rotateZ(-time * 0.6).scale(29.2, 29.2, 1.4);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.56, emissive: 0.82, depthWrite: false });
  s.pop();
  s.push().translate(0, -1.2, 24.6).rotateZ(HALF_PI).scale(3.4, 3.4, 1.1);
  r.draw('crescent3d', '#ffe488', { roughness: 0.16, emissive: 0.84 });
  s.pop();
  s.push().translate(0, -2.6, 24.8).scale(1.8, 1.4, 1.8);
  r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.74 });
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
/** 在怪物图鉴卡片画布上渲染 3D 立体怪物与首领肖像。 */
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
    keyColor: [1.06, 0.98, 0.92],
    skyAmb: [0.60, 0.64, 0.80],
    groundAmb: [0.38, 0.40, 0.54],
    rimColor: [1.04, 0.86, 0.88],
  })) return false;

  const s = r.stack;
  const ringR = isBoss ? 24 : 15;
  // v131.0.0: Dark-Obsidian Contrast Cushion on Bestiary 3D Turntable
  s.push().translate(0, -0.1, 0).scale(ringR * 1.18, 0.45, ringR * 1.18);
  r.draw('cylinder', '#050818', { alpha: 0.62, roughness: 0.92, depthWrite: false });
  s.pop();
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
 * Draw Serene, High-Contrast 3D Deep-Space Cosmos (v125.0.0 Anti-Clutter Redesign):
 * - Vast dark-velvet negative space so heroes, enemies, red danger rings & golden XP stars stay crystal-clear
 * - Calm distant Spiral Sanctuary far beneath (0, 0) (Z = -235)
 * - Ultra-sparse 1850px sector spacing (~50% empty void; at most 0-1 distant astronomical landmark per screen)
 * - Zero toy ornaments in background (0 star3d, 0 wing, 0 crescent3d, 0 twistedRibbon, 0 box/softBox/gem/head, 0 shadows)
 */
/** 绘制深空星云竞技场周边的立体陨石、星环与远景星轨装饰。 */
export function draw3DCosmicSpaceProps(r, camera, halfW, halfH, tiltBlend, animT, reduced) {
  // Support legacy 5-arg test calls: draw3DCosmicSpaceProps(r, cam, halfW, halfH, animT, reduced) or 4-arg
  let cam = camera || { x: 0, y: 0 };
  let hw = Number.isFinite(halfW) ? halfW : 960;
  let hh = Number.isFinite(halfH) ? halfH : 640;
  let t = Number.isFinite(animT) ? animT : (typeof tiltBlend === 'number' ? tiltBlend : 0);
  let isReduced = typeof reduced === 'boolean' ? reduced : Boolean(animT);
  if (typeof halfH === 'boolean') {
    hw = 960; hh = 640; t = Number.isFinite(halfW) ? halfW : 0; isReduced = halfH;
  } else if (typeof animT === 'boolean') {
    t = Number.isFinite(tiltBlend) ? tiltBlend : 0; isReduced = animT;
  }
  const s = r.stack;

  // 1. Calm Distant Grand-Design Spiral Galaxy Sanctuary deep beneath World Origin (0, 0) (Z = -235, strictly cool sapphire/cyan so warm heroes pop!)
  if (Math.hypot(cam.x, cam.y) < Math.max(hw, hh) + 420) {
    const galSpin = isReduced ? 0.25 : t * 0.035;
    s.push().translate(0, 0, -235).rotateX(0.24).rotateZ(-0.28);
    r.drawHalo?.(0, 0, 0, 210, 185, '#3b68c8', 0.16);
    r.drawHalo?.(0, 0, 2, 78, 68, '#66b8ff', 0.20);
    s.push().scale(22, 22, 8);
    r.draw('lowSphere', '#5caeff', { alpha: 0.34, emissive: 0.76, depthWrite: false });
    s.pop();
    s.push().scale(8.5, 8.5, 6.0);
    r.draw('sphere', '#fff6df', { alpha: 0.72, emissive: 0.90, roughness: 0.16, depthWrite: false });
    s.pop();
    s.push().rotateZ(galSpin).rotateX(HALF_PI).scale(68, 2.2, 68);
    r.draw('ringedDisc', '#88ceff', { alpha: 0.20, emissive: 0.72, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateZ(-galSpin * 0.6).rotateX(HALF_PI).scale(128, 1.8, 128);
    r.draw('thinTorus', '#7ec8ff', { alpha: 0.18, emissive: 0.68, depthWrite: false });
    s.pop();
    for (let arm = 0; arm < 2; arm++) {
      const armBase = arm * Math.PI + galSpin;
      for (let i = 1; i <= 12; i++) {
        const u = i / 12;
        const rad = 26 + u * 165;
        const ang = armBase + u * 2.55;
        const zOff = Math.sin(u * Math.PI) * 2.5;
        const starCol = i <= 3 ? '#cbe8ff' : (i % 3 === 0 ? '#b8d0ff' : '#9ecbff');
        s.push().orbitXY(rad, ang, zOff).scale(2.8 - u * 1.35);
        r.draw('lowSphere', starCol, { alpha: 0.46 - u * 0.25, emissive: 0.86, depthWrite: false });
        s.pop();
      }
    }
    s.pop();
  }

  // 2. Ultra-Sparse Deep-Abyss Astronomical Landmarks (1850px sector -> 0 to 1 quiet cool-toned landmark per screen, ZERO warm gold clash)
  const sector = 1850;
  const sLeft = Math.floor((cam.x - hw - 360) / sector);
  const sRight = Math.ceil((cam.x + hw + 360) / sector);
  const sTop = Math.floor((cam.y - hh - 360) / sector);
  const sBot = Math.ceil((cam.y + hh + 360) / sector);

  for (let sx = sLeft; sx <= sRight; sx++) {
    for (let sy = sTop; sy <= sBot; sy++) {
      const h = ((Math.imul(sx, 2654435761) ^ Math.imul(sy, 2246822519) ^ 0x9e3779b9) >>> 0);
      // Leave ~45% of vast 1850x1850 sectors completely empty dark void for natural breathing room
      if ((h % 11) < 5) continue;
      const wx = sx * sector + 360 + (h % 1130);
      const wy = sy * sector + 360 + ((h >>> 9) % 1130);
      // Keep wide peaceful clear zone around the origin sanctuary
      if (Math.hypot(wx, wy) < 920) continue;

      const kind = (h >>> 4) % 5;
      if (kind === 0) {
        // Serene Ringed Ice / Sapphire Giant drifting quietly in the deep abyss
        const pz = -295 - (h % 65);
        const pRad = 21 + (h % 11);
        const isAzure = ((h >>> 7) & 1) === 1;
        const bodyCol = isAzure ? '#397fd4' : '#468ce0';
        const bandCol = isAzure ? '#2a5694' : '#2f64ab';
        const ringCol = isAzure ? '#9ed4f5' : '#b4e2ff';
        s.push().translate(wx, -wy, pz).rotateZ(((h % 9) - 4) * 0.16).rotateX(HALF_PI + 0.36);
        s.push().scale(pRad, pRad * 0.92, pRad);
        r.draw('sphere', bodyCol, { roughness: 0.62, subsurface: 0.18, rim: 0.42, rimColor: ringCol });
        s.pop();
        s.push().scale(pRad * 1.005, pRad * 0.18, pRad * 1.005);
        r.draw('torus', bandCol, { alpha: 0.42, roughness: 0.65 });
        s.pop();
        s.push().scale(pRad * 1.92, 1.5, pRad * 1.92);
        r.draw('ringedDisc', ringCol, { alpha: 0.30, emissive: 0.18, roughness: 0.40, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().scale(pRad * 2.12, 1.1, pRad * 2.12);
        r.draw('thinTorus', ringCol, { alpha: 0.38, emissive: 0.20, depthWrite: false });
        s.pop();
        const moonA = (isReduced ? 0.8 : t * 0.16) + (h % 7);
        s.push().translate(Math.cos(moonA) * pRad * 2.6, 0, Math.sin(moonA) * pRad * 2.6).scale(pRad * 0.16);
        r.draw('sphere', '#d8e4f2', { roughness: 0.70, rim: 0.35, rimColor: ringCol });
        s.pop();
        s.pop();
      } else if (kind === 1) {
        // Distant Tilted Sapphire Spiral Galaxy
        const gz = -335 - (h % 55);
        const gSpin = isReduced ? 0.3 : t * 0.04 + sx;
        s.push().translate(wx, -wy, gz).rotateZ(((h % 11) - 5) * 0.24).rotateX(0.95);
        r.drawHalo?.(0, 0, 0, 58, 34, '#7aa6ff', 0.14);
        s.push().scale(6.2, 6.2, 4.2);
        r.draw('sphere', '#e4f4ff', { alpha: 0.78, emissive: 0.90, depthWrite: false });
        s.pop();
        s.push().rotateZ(gSpin).scale(32, 32, 1.2);
        r.draw('ringedDisc', '#9ecbff', { alpha: 0.22, emissive: 0.74, doubleSided: true, depthWrite: false });
        s.pop();
        for (let arm = 0; arm < 2; arm++) {
          const baseA = arm * Math.PI + gSpin;
          for (let k = 1; k <= 7; k++) {
            const u = k / 7;
            s.push().orbitXY(8 + u * 28, baseA + u * 2.1, 0).scale(1.9 - u * 0.8);
            r.draw('lowSphere', k <= 2 ? '#cce8ff' : '#b8dcff', { alpha: 0.46 - u * 0.22, emissive: 0.84, depthWrite: false });
            s.pop();
          }
        }
        s.pop();
      } else if (kind === 2) {
        // Tranquil Deep-Field Planetary Nebula (soft translucent ionized shell)
        const nz = -320 - (h % 50);
        s.push().translate(wx, -wy, nz).rotateZ((h % 7) * 0.35).rotateX(0.42);
        r.drawHalo?.(0, 0, 0, 42, 42, '#5ed8e8', 0.14);
        s.push().scale(2.1);
        r.draw('sphere', '#effaff', { alpha: 0.85, emissive: 0.95, depthWrite: false });
        s.pop();
        s.push().scale(22, 22, 1.1);
        r.draw('ringedDisc', '#72f6e8', { alpha: 0.18, emissive: 0.76, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().rotateX(HALF_PI).scale(16, 12, 16);
        r.draw('bellDome', '#72e6ff', { alpha: 0.14, emissive: 0.72, doubleSided: true, depthWrite: false });
        s.pop();
        s.pop();
      } else if (kind === 3) {
        // Quiet Deep-Space Ice Comet
        const cz = -265 - (h % 50);
        const cAng = ((h % 12) / 12) * TAU;
        s.push().translate(wx, -wy, cz).rotateZ(cAng);
        r.drawHalo?.(0, 0, 0, 22, 22, '#7ee8ff', 0.16);
        s.push().scale(2.8);
        r.draw('sphere', '#e8fbff', { alpha: 0.88, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().translate(0, -18, 0).scale(3.4, 34, 3.4);
        r.draw('taperCyl', '#6ce0ff', { alpha: 0.22, emissive: 0.82, depthWrite: false });
        s.pop();
        s.pop();
      } else {
        // Distant Relativistic Pulsar / Black-Hole Horizon (cool cyan-sapphire accretion disc)
        const bz = -330 - (h % 50);
        s.push().translate(wx, -wy, bz).rotateZ(((h % 8) - 4) * 0.22);
        r.drawHalo?.(0, 0, 0, 38, 38, '#7eb4ff', 0.14);
        s.push().scale(8.5);
        r.draw('sphere', '#050712', { roughness: 0.92, rim: 0.82, rimColor: '#8ad4ff' });
        s.pop();
        s.push().rotateX(1.18).scale(24, 24, 1.4);
        r.draw('ringedDisc', '#66b8ff', { alpha: 0.26, emissive: 0.80, doubleSided: true, depthWrite: false });
        s.pop();
        for (const pole of [-1, 1]) {
          s.push().translate(0, pole * 14, 0).rotateZ(pole > 0 ? 0 : Math.PI).scale(2.2, 16, 2.2);
          r.draw('cone', '#88e8ff', { alpha: 0.20, emissive: 0.84, depthWrite: false });
          s.pop();
        }
        s.pop();
      }
    }
  }

  // 3. Delicate, Jittered 2-Layer Pinpoint Starfield (540px cells -> cool silver-cyan stars so golden pickups & heroes pop)
  const starCell = 540;
  const gLeft = Math.floor((cam.x - hw - 180) / starCell);
  const gRight = Math.ceil((cam.x + hw + 180) / starCell);
  const gTop = Math.floor((cam.y - hh - 180) / starCell);
  const gBot = Math.ceil((cam.y + hh + 180) / starCell);
  const starPalette = ['#dcebff', '#e8f4ff', '#bdd8ff', '#cce8ff'];

  for (let gx = gLeft; gx <= gRight; gx++) {
    for (let gy = gTop; gy <= gBot; gy++) {
      const hash = ((Math.imul(gx, 374761393) ^ Math.imul(gy, 668265263)) >>> 0);
      // Deep-field pinpoint star (Z = -310..-180)
      const tx = gx * starCell + 44 + (hash % 452);
      const ty = gy * starCell + 44 + ((hash >>> 8) % 452);
      const starZ = -310 + ((hash >>> 16) % 130);
      s.push().translate(tx, -ty, starZ).scale(0.85 + (hash % 3) * 0.28);
      r.draw('lowSphere', starPalette[hash & 3], { alpha: 0.44, emissive: 0.90, depthWrite: false });
      s.pop();

      // Subtle mid-depth stardust speck for smooth movement reference (only in 50% of cells)
      if ((hash & 4) === 0) {
        const mx = gx * starCell + 52 + ((hash >>> 11) % 436);
        const my = gy * starCell + 52 + ((hash >>> 19) % 436);
        s.push().translate(mx, -my, -82).scale(0.68);
        r.draw('lowSphere', starPalette[(hash >>> 2) & 3], { alpha: 0.22, emissive: 0.82, depthWrite: false });
        s.pop();
      }
    }
  }
}

/**
 * Attach real-time 3D Cosmic Starlight Space & Cute-Danger Arena rendering, 360° forward-facing heroes & hazards,
 * wheel vertical 3D tumbling & mouse-drag horizontal 3D rotation to a live ArenaGame instance.
 */
/** 为《头盖骨 · 再活一局》挂载实时 WebGL 3D 竞技场渲染器与相机跟随管线。 */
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
  let rawInputX = finite(game.input?.x, 0);
  let rawInputY = finite(game.input?.y, 0);
  let hasRawInput = false;
  let renderCamX = finite(game.camera?.x, 0);
  let renderCamY = finite(game.camera?.y, 0);
  let lastEngineCamX = renderCamX;
  let lastEngineCamY = renderCamY;
  const dragState = { active: false, moved: false, pointerId: null, startX: 0, lastX: 0 };

  const baseRender = game.render.bind(game);
  const baseUpdate = typeof game.update === 'function' ? game.update.bind(game) : null;
  const baseSetInput = typeof game.setInput === 'function' ? game.setInput.bind(game) : null;
  const baseDestroy = typeof game.destroy === 'function' ? game.destroy.bind(game) : null;

  const applyCameraAlignedInput = (sx, sy) => {
    if (!baseSetInput) return;
    const yaw = enabled ? smoothAzimuth * 1.42 : 0;
    if (Math.abs(yaw) < 1e-5) {
      baseSetInput({ x: sx, y: sy });
      return;
    }
    const cy = Math.cos(yaw), syaw = Math.sin(yaw);
    baseSetInput({
      x: sx * cy - sy * syaw,
      y: sx * syaw + sy * cy,
    });
  };

  if (baseSetInput) {
    game.setInput = function setArena3DCameraAlignedInput(next = {}) {
      rawInputX = finite(next?.x, 0);
      rawInputY = finite(next?.y, 0);
      hasRawInput = true;
      applyCameraAlignedInput(rawInputX, rawInputY);
    };
  }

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

  // Mouse LEFT/RIGHT Drag -> True 3D 360° Turntable Orbit around World +Z (with 6px guard against casual clicks)
  const endDrag = () => {
    if (!dragState.active) return;
    const pid = dragState.pointerId;
    dragState.active = false;
    dragState.moved = false;
    dragState.pointerId = null;
    try { if (pid !== null) game.canvas?.releasePointerCapture?.(pid); } catch { /* ignore */ }
    if (game.canvas?.style) game.canvas.style.cursor = '';
  };

  const onPointerDown = event => {
    if (!canInteractCamera()) return;
    if (event.pointerType === 'touch') return;
    if (event.button !== undefined && event.button !== 0) return;
    const startX = finite(event.clientX, 0);
    dragState.active = true;
    dragState.moved = false;
    dragState.pointerId = event.pointerId ?? null;
    dragState.startX = startX;
    dragState.lastX = startX;
  };

  const onPointerMove = event => {
    if (!dragState.active) return;
    if (dragState.pointerId !== null && event.pointerId !== undefined && event.pointerId !== dragState.pointerId) return;
    if (!canInteractCamera()) { endDrag(); return; }
    const curX = finite(event.clientX, dragState.lastX);
    if (!dragState.moved) {
      if (Math.abs(curX - dragState.startX) < 6) return;
      dragState.moved = true;
      try { if (dragState.pointerId !== null) game.canvas?.setPointerCapture?.(dragState.pointerId); } catch { /* ignore */ }
      if (game.canvas?.style) game.canvas.style.cursor = 'grabbing';
    }
    const dx = curX - dragState.lastX;
    dragState.lastX = curX;
    if (Math.abs(dx) < 0.2) return;
    const prev = targetAzimuth;
    const next = clamp(prev + dx / 240, -2.2, 2.2);
    targetAzimuth = (prev * next < 0 && Math.abs(prev) > 0.02 && Math.abs(dx) < 5) ? 0 : next;
    compassHudTimer = 2.5;
    if (game.reducedMotion) smoothAzimuth = targetAzimuth;
    if (hasRawInput) applyCameraAlignedInput(rawInputX, rawInputY);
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
    if (hasRawInput) applyCameraAlignedInput(rawInputX, rawInputY);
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
      const stepDt = Math.max(0, Number(dt) || 0);
      if (enabled && this.state === 'playing') {
        if (this.reducedMotion) {
          smoothAzimuth = targetAzimuth;
          smoothTumble = targetTumble;
        } else {
          const kCam = Math.min(1, stepDt * 10.5);
          smoothAzimuth += (targetAzimuth - smoothAzimuth) * kCam;
          smoothTumble += (targetTumble - smoothTumble) * kCam;
        }
        if (hasRawInput) applyCameraAlignedInput(rawInputX, rawInputY);
      }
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
      if (this.player && this.camera) {
        const px = finite(this.player.x, 0), py = finite(this.player.y, 0);
        if (this.state !== 'playing' || finite(this.time, 0) < 0.04 || Math.hypot(px - renderCamX, py - renderCamY) > 620) {
          renderCamX = finite(this.camera.x, px);
          renderCamY = finite(this.camera.y, py);
        } else {
          const yawNow = enabled ? smoothAzimuth * 1.42 : 0;
          const cy = Math.cos(yawNow), syaw = Math.sin(yawNow);
          const dx = px - renderCamX, dy = py - renderCamY;
          let sr = clamp(dx * cy + dy * syaw, -108, 108);
          let sd = clamp(-dx * syaw + dy * cy, -72, 72);
          if (Math.hypot(finite(this.input?.x, 0), finite(this.input?.y, 0)) < 0.08 && !this.reducedMotion) {
            const relax = Math.max(0, 1 - stepDt * 1.35);
            sr *= relax;
            sd *= relax;
          }
          renderCamX = px - (sr * cy - sd * syaw);
          renderCamY = py - (sr * syaw + sd * cy);
        }
        lastEngineCamX = finite(this.camera.x, 0);
        lastEngineCamY = finite(this.camera.y, 0);
      }
      if (this.state !== 'playing') return;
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
      } else {
        heroHeadingYaw += shortestAngleDelta(heroHeadingYaw, targetHeroHeading) * Math.min(1, stepDt * 16);
      }
      if (compassHudTimer > 0) compassHudTimer = Math.max(0, compassHudTimer - stepDt);
    };
  }

  if (baseDestroy) {
    game.destroy = function destroyArena3D() {
      endDrag();
      if (baseSetInput) game.setInput = baseSetInput;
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
    const engCamX = finite(this.camera?.x, 0), engCamY = finite(this.camera?.y, 0);
    if (Math.abs(engCamX - lastEngineCamX) > 1e-3 || Math.abs(engCamY - lastEngineCamY) > 1e-3) {
      renderCamX = engCamX;
      renderCamY = engCamY;
      lastEngineCamX = engCamX;
      lastEngineCamY = engCamY;
    }
    const viewCam = { x: renderCamX, y: renderCamY };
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
    bg.addColorStop(0, '#090f24');
    bg.addColorStop(0.52, '#040714');
    bg.addColorStop(1, '#020309');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Serene Diagonal Milky Way Silk Veil (subtle, calm atmospheric depth with zero clutter)
    if (typeof c.createLinearGradient === 'function') {
      c.save();
      c.translate(w * 0.5, h * 0.5 + skyPitchShift * 0.35);
      c.rotate(-0.48 - Math.sin(orbitYaw) * Math.cos(orbitPitch) * 0.22);
      const mw = c.createLinearGradient(0, -h * 0.52, 0, h * 0.52);
      mw.addColorStop(0, 'rgba(14,22,54,0)');
      mw.addColorStop(0.38, 'rgba(46,76,152,0.055)');
      mw.addColorStop(0.50, 'rgba(128,116,196,0.065)');
      mw.addColorStop(0.62, 'rgba(42,88,158,0.050)');
      mw.addColorStop(1, 'rgba(14,22,54,0)');
      c.fillStyle = mw;
      c.fillRect(-w, -h, w * 2, h * 2);
      c.restore();
    }

    // Two wide, whisper-soft deep-space nebula washes on a vast non-repeating sky span
    const nebWrap = (val, span) => ((val % span) + span) % span;
    const spanW = Math.max(w * 2.2, 2600);
    const spanH = Math.max(h * 2.2, 2000);
    for (const [ox, oy, radScale, c0, c1] of [
      [0.28, 0.30, 0.52, '#225e9616', '#10285408'],
      [0.76, 0.72, 0.48, '#5a328614', '#1d144406'],
    ]) {
      const nx = nebWrap(w * ox - viewCam.x * 0.018 + skyYawShift * 0.7, spanW) - spanW * 0.22;
      const ny = nebWrap(h * oy - viewCam.y * 0.018 + skyPitchShift * 0.7, spanH) - spanH * 0.22;
      const nr = Math.max(w, h) * radScale;
      const ng = c.createRadialGradient(nx, ny, 16, nx, ny, nr);
      ng.addColorStop(0, c0);
      ng.addColorStop(0.58, c1);
      ng.addColorStop(1, '#00000000');
      c.fillStyle = ng;
      c.fillRect(0, 0, w, h);
    }

    // Single rare, quiet distant shooting star (~once every 16s)
    if (!this.reducedMotion) {
      const cyc = (this.time * 0.062) % 1;
      if (cyc < 0.14) {
        const u = cyc / 0.14;
        const sx0 = w * 0.78 - u * w * 0.30;
        const sy0 = h * 0.12 + u * h * 0.18;
        const fade = Math.sin(u * Math.PI);
        let strokeStyle = `rgba(168,224,255,${(0.36 * fade).toFixed(3)})`;
        if (typeof c.createLinearGradient === 'function') {
          const grad = c.createLinearGradient(sx0, sy0, sx0 + 58, sy0 - 34);
          grad.addColorStop(0, `rgba(235,248,255,${(0.56 * fade).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(142,212,255,0)');
          strokeStyle = grad;
        }
        c.save();
        c.strokeStyle = strokeStyle; c.lineWidth = 1.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx0 + 58, sy0 - 34); c.stroke();
        c.restore();
      }
    }

    // Subtle horizon airglow when pitching camera toward low horizon
    if (orbitPitch > 0.98 && typeof c.createLinearGradient === 'function') {
      const limbStrength = clamp((orbitPitch - 0.98) / 0.46, 0, 1) * 0.14;
      const limbH = h * 0.22;
      const lg = c.createLinearGradient(0, 0, 0, limbH);
      lg.addColorStop(0, `rgba(68,162,235,${limbStrength.toFixed(3)})`);
      lg.addColorStop(1, 'rgba(10,16,42,0)');
      c.fillStyle = lg;
      c.fillRect(0, 0, w, limbH);
    }

    const viewW = w / this.zoom;
    const viewH = h / this.zoom;
    const centerX = viewCam.x - shakeX / this.zoom;
    const centerY = -(viewCam.y - shakeY / this.zoom);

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
    r.addPointLight(this.player.x, -this.player.y, 52, 310, this.frenzyTimer > 0 ? '#ffd269' : '#fff2c6', this.frenzyTimer > 0 ? 1.05 : 0.88);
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
      keyColor: [1.08, 1.00, 0.92],
      skyAmb: [0.64, 0.68, 0.78],
      groundAmb: [0.54, 0.56, 0.66],
      rimColor: [1.05, 0.96, 0.82],
      fogColor: [0.03, 0.05, 0.13],
      fogStart: -120,
      fogSpan: 440,
      fogMax: 0.50,
    })) {
      const s = r.stack;
      const cullSpan = Math.max(viewW, viewH) * (0.68 + Math.sin(orbitPitch) * 0.52) + 220;
      const halfW = cullSpan, halfH = cullSpan;
      const animT = this.reducedMotion ? 0 : this.time;

      // 1. 3D Deep-Space Interstellar Cosmos (Spiral Galaxy, Ringed Gas Giants, Comets, Asteroids & 3D Stars)
      draw3DCosmicSpaceProps(r, viewCam, halfW, halfH, tiltBlend, animT, this.reducedMotion);

      // v130.0.0: Serene Origin Astrolabe Sanctuary Compass Dial at (0, 0, -2.5) (cool sapphire-cyan, zero clutter)
      if (Math.hypot(viewCam.x, viewCam.y) < halfW + 160) {
        s.push().translate(0, 0, -2.5);
        s.push().rotateX(HALF_PI).scale(64, 0.5, 64);
        r.draw('cylinder', '#050818', { alpha: 0.44, roughness: 0.92, depthWrite: false });
        s.pop();
        s.push().rotateZ(animT * 0.14).rotateX(HALF_PI).scale(62, 1.2, 62);
        r.draw('thinTorus', '#5eb8ff', { alpha: 0.36, emissive: 0.78, depthWrite: false });
        s.pop();
        s.push().rotateZ(-animT * 0.22).rotateX(HALF_PI).scale(42, 1.0, 42);
        r.draw('thinTorus', '#8ad8ff', { alpha: 0.28, emissive: 0.76, depthWrite: false });
        s.pop();
        // v131.0.0: 4 Cardinal Cool-Ice-Blue Compass Star Pointers at Origin
        for (let ci = 0; ci < 4; ci++) {
          const ca = (ci / 4) * TAU;
          s.push().translate(Math.cos(ca) * 62, Math.sin(ca) * 62, 0.6).rotateZ(ca).scale(2.4);
          r.draw('star3d', '#b8e4ff', { alpha: 0.54, emissive: 0.84, depthWrite: false });
          s.pop();
        }
        s.pop();
      }
      if (activeBoss && Math.abs(activeBoss.x - viewCam.x) < halfW + 120 && Math.abs(activeBoss.y - viewCam.y) < halfH + 120) {
        // v132.0.0: 3D Boss Duel Sanctuary Arena Ring framing Bomb King encounters!
        s.push().translate(activeBoss.x, -activeBoss.y, -1.8);
        s.push().rotateX(HALF_PI).scale(78, 0.5, 78);
        r.draw('cylinder', '#050818', { alpha: 0.48, roughness: 0.92, depthWrite: false });
        s.pop();
        s.push().rotateZ(animT * 0.45).rotateX(HALF_PI).scale(76, 1.5, 76);
        r.draw('thinTorus', '#ff4d6a', { alpha: 0.54, emissive: 0.88, depthWrite: false });
        s.pop();
        s.pop();
      }

      // 1.5. +Z-Upright 3D Interactive Astral Shrines & Ribboned Meteor Gift Pods
      for (const sh of (this.shrines || [])) {
        if (Math.abs(sh.x - viewCam.x) > halfW + 60 || Math.abs(sh.y - viewCam.y) > halfH + 60) continue;
        draw3DAstralShrine(r, sh, animT, this.reducedMotion);
      }
      for (const pod of (this.pods || [])) {
        if (pod.opened || Math.abs(pod.x - viewCam.x) > halfW + 60 || Math.abs(pod.y - viewCam.y) > halfH + 60) continue;
        draw3DMeteorPod(r, pod, animT, this.reducedMotion);
      }

      // 2. +Z-Upright Pickups: Sunny 3D Golden Stars & Cherub-Winged Strawberry Hearts
      for (const g of this.gems) {
        if (Math.abs(g.x - viewCam.x) > halfW || Math.abs(g.y - viewCam.y) > halfH) continue;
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
          s.push().translate(g.x, -g.y, 1.2).rotateX(HALF_PI).scale(rad * 1.65, 0.45, rad * 1.65);
          r.draw('cylinder', '#050818', { alpha: 0.54, roughness: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 2.2).rotateZ(-animT * 2.2).scale(rad * 1.55, rad * 1.55, 1.2);
          r.draw('ringedDisc', '#ffe694', { alpha: 0.56, emissive: 0.92, depthWrite: false });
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
        if (Math.abs(heart.x - viewCam.x) > halfW || Math.abs(heart.y - viewCam.y) > halfH) continue;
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
          // v128.0.0: Dark-Velvet Contrast Moat + Warm Golden Hero Spotlight + Solar-Flare Action Pulse
          r.drawHalo?.(p.x, -p.y, 0.5, 35, 35, '#ffe88e', 0.48);
          s.push().translate(p.x, -p.y, 0.35).rotateX(HALF_PI).scale(26.5, 0.7, 26.5);
          r.draw('cylinder', '#050818', { alpha: 0.64, roughness: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(p.x, -p.y, 0.65).rotateZ(animT * 0.65).rotateX(HALF_PI).scale(24.0, 1.4, 24.0);
          r.draw('ringedDisc', '#ffe88e', { alpha: 0.48, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(p.x, -p.y, 0.95).rotateX(HALF_PI).scale(23.2, 2.6, 23.2);
          r.draw('thinTorus', '#fff4be', { alpha: 0.90, emissive: 0.96, depthWrite: false });
          s.pop();
          s.push().translate(p.x, -p.y, 1.15).rotateX(HALF_PI).scale(16.8, 1.9, 16.8);
          r.draw('thinTorus', '#7efad8', { alpha: 0.78, emissive: 0.94, depthWrite: false });
          s.pop();
          if ((p.attackAnim > 0.08 || levelCelebrateTimer > 0) && !this.reducedMotion) {
            const flare = clamp(Math.max(p.attackAnim || 0, levelCelebrateTimer > 0 ? 0.85 : 0), 0, 1);
            const flareR = 25 + (1 - flare) * 14;
            s.push().translate(p.x, -p.y, 2.4).rotateZ(-animT * 3.2).rotateX(HALF_PI).scale(flareR, 1.6, flareR);
            r.draw('thinTorus', '#ffae42', { alpha: flare * 0.74, emissive: 0.98, depthWrite: false });
            s.pop();
          }
          for (let bi = 0; bi < 4; bi++) {
            const ba = animT * 1.35 + (bi / 4) * TAU;
            s.push().translate(p.x + Math.cos(ba) * 22.5, -(p.y + Math.sin(ba) * 22.5), 1.6).rotateZ(ba).scale(2.0);
            r.draw('star3d', '#fff6d2', { alpha: 0.92, emissive: 0.96, depthWrite: false });
            s.pop();
          }
          if (walking && !this.reducedMotion) {
            const moveDx = this.input.x || p.facing || 1;
            const moveDy = this.input.y || 0;
            for (let si = 1; si <= 3; si++) {
              const stepPhase = (animT * 5.2 + si * 0.33) % 1;
              const trailDist = 14 + si * 9 + stepPhase * 7;
              const mAlpha = (1 - stepPhase) * 0.72;
              s.push().translate(p.x - moveDx * trailDist, -(p.y - moveDy * trailDist), 1.4 + stepPhase * 3.2).rotateZ(animT * 3.5 + si).scale((1.15 - stepPhase * 0.45) * 2.4);
              r.draw('star3d', si % 2 === 0 ? '#ffe885' : '#ffd0a8', { alpha: mAlpha, emissive: 0.96, depthWrite: false });
              s.pop();
            }
          }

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

          if ((this.frenzyTimer > 0 || (this.combo || 0) >= 15) && !this.reducedMotion) {
            // v130.0.0: 3D Frenzy & High-Combo Orbiting Solar Star-Crown!
            s.push().translate(p.x, -p.y, 26).rotateZ(animT * 2.8).rotateX(HALF_PI).scale(24, 1.5, 24);
            r.draw('thinTorus', '#ffae42', { alpha: 0.72, emissive: 0.96, depthWrite: false });
            s.pop();
            for (let fi = 0; fi < 3; fi++) {
              const fa = animT * 3.6 + (fi / 3) * TAU;
              s.push().translate(p.x + Math.cos(fa) * 24, -(p.y + Math.sin(fa) * 24), 26.5).rotateZ(fa).scale(2.15);
              r.draw('star3d', '#ffe066', { alpha: 0.92, emissive: 0.98, depthWrite: false });
              s.pop();
            }
          }
          if (this.xpBoostTimer > 0 && !this.reducedMotion) {
            s.push().translate(p.x, -p.y, 12).rotateZ(-animT * 2.4).rotateX(HALF_PI).scale(27.5, 1.4, 27.5);
            r.draw('thinTorus', '#7ee4ff', { alpha: 0.74, emissive: 0.94, depthWrite: false });
            s.pop();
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
            s.push().translate(0, 0, 26.5).rotateZ(-animT * 2.2).scale(5.4, 5.4, 0.9);
            r.draw('thinTorus', '#9ef6df', { alpha: 0.72, emissive: 0.92, depthWrite: false });
            s.pop();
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
            s.push().rotateZ(-animT * 2.8).rotateX(HALF_PI).scale(25, 1.4, 25);
            r.draw('ringedDisc', '#ffe694', { alpha: boostAlpha * 0.28, emissive: 0.92, doubleSided: true, depthWrite: false });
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
            r.drawHalo?.(petX, -petY, 0.6, 15, 15, '#ffe694', 0.38);
            s.push().translate(petX, -petY, 26).rotateX(HALF_PI).rotateY(heroHeadingYaw);
            draw3DStarMewPet(r, {
              royal: Boolean(this.hasStarPass),
              celebrating: Boolean((this.heroCelebrate || 0) > 0.02 || (this.frenzyTimer || 0) > 0),
              time: animT,
              reducedMotion: this.reducedMotion,
            });
            s.pop();
          }
        } else if (Math.abs(ent.x - viewCam.x) < halfW && Math.abs(ent.y - viewCam.y) < halfH) {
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
        if (Math.abs(b.x - viewCam.x) > halfW || Math.abs(b.y - viewCam.y) > halfH) continue;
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
          s.push().scale(b.r * 1.95, b.r * 1.95, 0.95);
          r.draw('thinTorus', '#ffe898', { alpha: 0.72, emissive: 0.90, depthWrite: false });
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
        if (Math.abs(ps.x - viewCam.x) > halfW || Math.abs(ps.y - viewCam.y) > halfH) continue;
        const pAng = Math.atan2(ps.vy || 0, ps.vx || 1);
        if (!this.reducedMotion) {
          s.push().translate(ps.x - Math.cos(pAng) * 8.5, -(ps.y - Math.sin(pAng) * 8.5), 21.6).rotateZ(-pAng - HALF_PI).scale(1.6, 9.2, 1.6);
          r.draw('twistedRibbon', '#ffe888', { alpha: 0.68, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
        }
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
        if (Math.abs(b.x - viewCam.x) > halfW || Math.abs(b.y - viewCam.y) > halfH) continue;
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
        s.push().translate(a.bx, -a.by, 1.8).rotateZ(-animT * 4.5).rotateX(HALF_PI).scale(thunderEvolved ? 22 : 16, 1.4, thunderEvolved ? 22 : 16);
        r.draw('ringedDisc', '#fff2b2', { alpha: la * 0.56, emissive: 0.96, doubleSided: true, depthWrite: false });
        s.pop();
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
      const sx = sp ? sp[0] : ((sh.x - viewCam.x) * this.zoom + w / 2);
      const sy = sp ? sp[1] : ((sh.y - viewCam.y) * this.zoom + h / 2);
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
      const sx = pp ? pp[0] : ((pod.x - viewCam.x) * this.zoom + w / 2);
      const sy = pp ? pp[1] : ((pod.y - viewCam.y) * this.zoom + h / 2);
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
      const sx = bp ? bp[0] : ((activeBoss.x - viewCam.x) * this.zoom + w / 2);
      const sy = bp ? bp[1] : ((activeBoss.y - viewCam.y) * this.zoom + h / 2);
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

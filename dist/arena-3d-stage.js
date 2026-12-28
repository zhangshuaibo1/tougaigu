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
  parseHexColor,
  mixRgb,
} from './webgl-3d-core.js';
import { BIOME_SCENIC_WONDERS, CHAMPION_TROPHY_SIGILS, evaluateComboTempoTier, getEnemyElementProfile, getHeroArsenalProfile, getHeroElementProfile, getHeroFamiliarSpirit } from './content.js';
import { getPlayerOrbitState, getWorldBiome } from './engine.js';

const TAU = Math.PI * 2;
const HALF_PI = Math.PI * 0.5;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);
function rgbToHex(rgb) {
  const to2 = (v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0');
  return `#${to2(rgb[0])}${to2(rgb[1])}${to2(rgb[2])}`;
}

/** 在独立的矩阵作用域内定位图元，避免子零件影响后续零件。 */
function drawArenaPart(r, mesh, color, material, x, y, z, rx, ry, rz, roll = 0, pitch = 0, yaw = 0) {
  const s = r.stack;
  s.push().translate(x, y, z);
  if (yaw) s.rotateY(yaw);
  if (roll) s.rotateZ(roll);
  if (pitch) s.rotateX(pitch);
  s.scale(rx, ry, rz);
  r.draw(mesh, color, material);
  s.pop();
}

/** 将共用渲染器的 XZ 阴影网格转到战场的 XY 地面。 */
function drawArenaContactShadow(r, x, y, rx, ry, alpha) {
  r.stack.push().translate(x, -y, 0.25).rotateX(HALF_PI);
  r.drawShadow?.(0, 0, 0, rx, ry, alpha, [0.012, 0.018, 0.04]);
  r.stack.pop();
}
/** shortestAngleDelta：封装当前模块的子流程逻辑并维护边界安全。 */
function shortestAngleDelta(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

let sharedArenaRenderer = null;
let sharedArenaRendererFailed = false;
/** getArena3DRenderer：根据查询条件与状态安全解析并返回目标数据。 */
function getArena3DRenderer() {
  if (sharedArenaRenderer && !sharedArenaRenderer.isLost()) return sharedArenaRenderer;
  if (sharedArenaRendererFailed) return null;
  sharedArenaRenderer = createDioramaRenderer();
  if (!sharedArenaRenderer) sharedArenaRendererFailed = true;
  return sharedArenaRenderer;
}

const STARPORT_PROJECTILES = Object.freeze([
  ['spark', 'crystalSpire', '#e6ef96'],
  ['snowball', 'bellDome', '#b4ebf7'],
  ['parcel', 'boatHull', '#efb3dc'],
  ['bubble', 'sphere', '#a4e5fc'],
  ['rasengan', 'crescent3d', '#b6e8ea'],
  ['fireball', 'crystalSpire', '#ffad79'],
  ['shadowOrb', 'bellDome', '#c2a4f4'],
  ['gumPunch', 'gear3d', '#f0b08c'],
  ['lollipop', 'crystalSpire', '#f8afd6'],
  ['acorn', 'wing', '#7de9bf'],
  ['konpeito', 'star3d', '#f7d6a0'],
  ['sakuraPuff', 'bellDome', '#ffc5c4'],
  ['goldNugget', 'softBox', '#b0b6fa'],
  ['calciferEmber', 'bellDome', '#98dbff'],
  ['kameWave', 'cone', '#ffd598'],
  ['spaciumRay', 'crystalSpire', '#cbebff'],
  ['clawBeam', 'crescent3d', '#a2cbff'],
  ['dragonBall', 'taperCyl', '#9febcb'],
]);

/** 敌方弹芯保留元素差异，统一用珊瑚红的护缘与地面落点区分友军和拾取物。 */
function drawStarportProjectile(r, mesh, color, radius, heading, spin) {
  const s = r.stack;
  const shell = { roughness: 0.3, emissive: 0.54, rim: 0.5, rimColor: '#ff9a83' };
  s.push().rotateX(HALF_PI).rotateY(heading);
  drawArenaPart(r, 'lowSphere', '#91354d', shell, 0, 0, -radius * 0.24, radius * 0.78, radius * 0.68, radius * 0.84);
  drawArenaPart(r, mesh, color, { ...shell, emissive: 0.79 },
    0, 0, radius * 0.16, radius * 0.85, radius * 1.05, radius * 0.72, spin * 0.4);
  drawArenaPart(r, 'thinTorus', '#ff7890', shell, 0, 0, 0, radius * 1.13, 1.45, radius * 1.13, 0, HALF_PI);
  s.pop();
}

/** 为四个高辨识度原创方向补充专属弹幕外形，保持元素读色和弹道语义一致。 */
function drawSignatureCreatureProjectile(r, b, mesh, color, radius, heading, spin) {
  const s = r.stack;
  if (b.spark) {
    drawStarportProjectile(r, mesh, color, radius, heading, spin);
    s.push().rotateX(HALF_PI).rotateY(heading).scale(radius * 1.55, 1.2, radius * 1.55);
    r.draw('thinTorus', '#f8ffb5', { emissive: 0.96, alpha: 0.82, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * radius * .72, 0, radius * .1).rotateZ(side * .5).scale(1.25, radius * .95, 1.25);
      r.draw('crystalSpire', side > 0 ? '#eaff86' : '#b8f5ff', { emissive: 0.98, alpha: 0.9, depthWrite: false });
      s.pop();
    }
    return;
  }
  if (b.bubble) {
    s.push().rotateX(HALF_PI).rotateY(heading);
    s.push().scale(radius * 1.16, radius * 1.16, radius * 1.16);
    r.draw('sphere', '#53d4ed', { alpha: 0.72, emissive: 0.62, rim: 0.85, rimColor: '#d8ffff', depthWrite: false });
    s.pop();
    s.push().scale(radius * 1.48, 1.1, radius * 1.48);
    r.draw('thinTorus', '#c4fbff', { alpha: 0.74, emissive: 0.9, depthWrite: false });
    s.pop();
    s.push().translate(-radius * .75, radius * .45, 0).scale(radius * .35);
    r.draw('lowSphere', '#d8ffff', { alpha: 0.78, emissive: 0.9, depthWrite: false });
    s.pop();
    s.pop();
    return;
  }
  if (b.fireball) {
    s.push().rotateX(HALF_PI).rotateY(heading).rotateZ(Math.sin(spin) * .12);
    s.push().scale(radius * 1.2, radius * 1.2, radius * 1.2);
    r.draw('sphere', '#ff7043', { roughness: .18, emissive: .78, rim: .75, rimColor: '#ffd86b' });
    s.pop();
    s.push().rotateY(-spin * .8).scale(radius * 1.5, 1.2, radius * 1.5);
    r.draw('ringedDisc', '#ffb347', { alpha: .62, emissive: .92, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, radius * 1.15, 0).scale(radius * .48, radius * .95, radius * .48);
    r.draw('crystalSpire', '#ffe07a', { emissive: .96, depthWrite: false });
    s.pop();
    s.pop();
    return;
  }
  if (b.shadowOrb) {
    s.push().rotateX(HALF_PI).rotateY(heading);
    s.push().scale(radius * 1.12);
    r.draw('sphere', '#5d2d86', { alpha: .86, roughness: .12, emissive: .66, rim: .9, rimColor: '#e8b7ff' });
    s.pop();
    s.push().rotateZ(spin * .8).scale(radius * 1.45, 1.35, radius * 1.45);
    r.draw('thinTorus', '#d78dff', { alpha: .82, emissive: .95, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * radius * .9, 0, radius * .15).rotateZ(side * .35).scale(side * radius * .55, radius * .30, radius * .24);
      r.draw('wing', '#d896ff', { alpha: .72, emissive: .82, depthWrite: false });
      s.pop();
    }
    s.pop();
    return;
  }
  drawStarportProjectile(r, mesh, color, radius, heading, spin);
}

/** 绘制高辨识度的敌方投射物与移动方向提示。 */
export function draw3DArenaEnemyShot(r, b, animT = 0, reduced = false) {
  const s = r.stack;
  const rad = Math.max(6.4, finite(b.r, 6) * 1.18);
  const spin = reduced ? 0.3 : animT * 5.8;
  const x = finite(b.x), y = finite(b.y);
  const vx = finite(b.vx, 0), vy = finite(b.vy, 0);
  const shotYaw = Math.hypot(vx, vy) > 4 ? Math.atan2(vx, vy) : 0;
  const starportShot = !b.boss && STARPORT_PROJECTILES.find(([flag]) => b[flag]);

  r.drawHalo?.(x, -y, 1.8, rad * 1.65, rad * 1.65, '#ff3b4e', 0.34);
  s.push().translate(x, -y, 14);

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
  } else if (starportShot) {
    const [, mesh, color] = starportShot;
    drawSignatureCreatureProjectile(r, b, mesh, color, rad, shotYaw, spin);
  } else if (b.feather) {
    // 炽焰与风系敌弹共用回旋刃，颜色区分两种元素。
    const fCol = b.windFan ? '#2ec486' : '#ff68a8';
    const wCol = b.windFan ? '#9ef8d2' : '#ffd878';
    s.push().rotateX(HALF_PI).rotateY(shotYaw + spin * 0.45);
    s.push().rotateZ(HALF_PI).scale(rad * 1.45, rad * 1.15, 1.4);
    r.draw('crescent3d', fCol, { roughness: 0.14, emissive: 0.92 });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * rad * 0.55, 0, -rad * 0.25).rotateZ(fSide * -0.28).scale(fSide * rad * 0.92, rad * 0.45, rad * 0.28);
      r.draw('wing', wCol, { roughness: 0.18, emissive: 0.88 });
      s.pop();
    }
    s.push().scale(rad * 0.78);
    r.draw('star3d', '#fff4d8', { emissive: 0.99 });
    s.pop();
    s.pop();
  } else if (b.vortex) {
    // 追踪弹用深色内芯与外缘显示旋转方向。
    const coreC = b.redThread ? '#9e1c4e' : '#15548a';
    const rimC = b.redThread ? '#ff9ebb' : '#38e8ff';
    s.push().rotateX(HALF_PI).rotateY(spin * 0.8);
    s.push().scale(rad * 1.12, rad * 1.12, rad * 1.12);
    r.draw('sphere', coreC, { alpha: 0.84, roughness: 0.12, emissive: 0.58, rim: 0.85, rimColor: rimC });
    s.pop();
    s.push().rotateZ(0.55).scale(rad * 1.42, 1.4, rad * 1.42);
    r.draw('thinTorus', rimC, { emissive: 0.94, roughness: 0.14 });
    s.pop();
    if (!reduced) {
      s.push().scale(rad * 0.42, rad * 1.85, rad * 0.42);
      r.draw('twistedRibbon', b.redThread ? '#ffb8d0' : '#9ef6ff', { alpha: 0.72, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().scale(rad * 0.84);
    r.draw(b.redThread ? 'heart3d' : 'star3d', b.redThread ? '#ff7aa8' : '#e8fcff', { emissive: 0.99 });
    s.pop();
    s.pop();
  } else if (b.prism) {
    // 棱晶弹根据来源使用冷绿与淡紫两种矿物材质。
    const pCol = b.psychic ? '#c77dff' : '#5ce8c2';
    const subC = b.psychic ? '#f3d9ff' : '#d8fff4';
    s.push().rotateX(HALF_PI).rotateY(shotYaw + spin * 0.9);
    s.push().scale(rad * 0.72, rad * 1.95, rad * 0.72);
    r.draw('crystalSpire', pCol, { roughness: 0.10, emissive: 0.92, aniso: 0.9 });
    s.pop();
    s.push().rotateX(Math.PI).scale(rad * 0.62, rad * 1.45, rad * 0.62);
    r.draw('crystalSpire', subC, { roughness: 0.10, emissive: 0.94 });
    s.pop();
    s.push().rotateZ(spin * 0.8).scale(rad * 1.38, 1.4, rad * 1.38);
    r.draw('thinTorus', b.psychic ? '#e0aaff' : '#ffd86b', { emissive: 0.88, roughness: 0.16 });
    s.pop();
    s.push().scale(rad * 0.92);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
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
    s.push().translate(x - vx * 0.022, -(y - vy * 0.022), 13.5).rotateZ(-trailAng - HALF_PI).scale(b.boss ? 3.2 : 2.3, b.boss ? 12.5 : 9.2, b.boss ? 3.2 : 2.3);
    r.draw('twistedRibbon', b.boss ? '#ff3b4e' : '#ff8c42', { alpha: 0.66, emissive: 0.95, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(x - vx * 0.016, -(y - vy * 0.016), 14.2).rotateZ(-trailAng).scale(b.boss ? 4.2 : 3.2, b.boss ? 4.2 : 3.2, 1.1);
    r.draw('crescent3d', '#ffe278', { alpha: 0.86, emissive: 0.94, depthWrite: false });
    s.pop();
    for (const [ti, sc, col] of [[1, 2.6, '#ffb347'], [2, 1.7, '#ff5263']]) {
      const tx = x - vx * 0.018 * ti;
      const ty = y - vy * 0.018 * ti;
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
    r.drawHalo(shrine.x, -shrine.y, 0.8, rad * 0.65, rad * 0.65, coreCol, 0.16 + charge * 0.14);
  }

  s.push().translate(shrine.x, -shrine.y, 1.2);
  // 隐藏底座内核锚点并改用 6 枚悬浮立体星芒标示交互范围（零地面扁平同心圆盘）
  s.push().translate(0, 0, 6).scale(0.05, 0.05, 0.05);
  r.draw('cylinder', '#050818', { alpha: 0.01, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 6).scale(0.05, 0.05, 0.05);
  r.draw('ringedDisc', coreCol, { alpha: 0.01, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 6).scale(0.05, 0.05, 0.05);
  r.draw('gear3d', accentCol, { alpha: 0.01, emissive: 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 6).scale(0.05, 0.05, 0.05);
  r.draw('thinTorus', coreCol, { alpha: 0.01, emissive: 0.88, depthWrite: false });
  s.pop();
  for (let sm = 0; sm < 6; sm++) {
    const sa = (sm / 6) * TAU + spin * 0.35;
    s.push().translate(Math.cos(sa) * rad * 0.82, Math.sin(sa) * rad * 0.82, 4.5 + Math.sin(spin * 2 + sm) * 1.8).rotateY(spin).scale(1.5 + charge * 0.8);
    r.draw('star3d', sm % 2 === 0 ? coreCol : accentCol, { alpha: 0.84, emissive: 0.95 });
    s.pop();
  }
  if (charge > 0.02) {
    s.push().translate(0, 0, 14).scale(0.05, 0.05, 0.05);
    r.draw('thinTorus', '#ffffff', { alpha: 0.01, emissive: 0.98, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, 14).scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#ffffff', { alpha: 0.01, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, 22 + charge * 18).rotateX(HALF_PI).scale(7 + charge * 8, 24 + charge * 32, 7 + charge * 8);
    r.draw('cone', coreCol, { alpha: 0.14 + charge * 0.22, emissive: 0.92, depthWrite: false });
    s.pop();
  }

  // 3D Sculpted Crystal Astrolabe Pedestal standing strictly perpendicular (+Z) to XY plane
  s.push().translate(0, 0, 6.5).rotateX(HALF_PI);
  s.push().translate(0, -4.5, 0).scale(12.5, 3.6, 12.5);
  r.draw('cylinder', '#1d2d6b', { roughness: 0.28, rim: 0.55, rimColor: coreCol });
  s.pop();
  s.push().translate(0, -2.2, 0).scale(12.8, 1.6, 12.8);
  r.draw('torus', '#f5c96b', { roughness: 0.20, emissive: 0.35 });
  s.pop();
  s.push().scale(0.05, 0.05, 0.05);
  r.draw('thinTorus', coreCol, { alpha: 0.01, emissive: 0.88, depthWrite: false });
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
  for (let ga = 0; ga < 3; ga++) {
    s.push().rotateY((ga / 3) * TAU).translate(0, 4.8, 6.8).scale(4.6, 5.4, 1.4);
    r.draw('gothicArch', accentCol, { alpha: 0.78, roughness: 0.20, emissive: 0.58 });
    s.pop();
  }
  s.push().translate(0, 12.8, 0).scale(0.05, 0.05, 0.05);
  r.draw('ringedDisc', '#ffe8a8', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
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
  const hitTilt = flash && !reduced ? Math.sin(animT * 38) * 0.14 : 0;
  const boxCol = flash ? '#fff6e0' : '#f25c9c';
  const lidCol = flash ? '#fffaf0' : '#ff86be';

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(pod.x, -pod.y, 0.8, 20, 20, '#ffd898', 0.18);
  }

  s.push().translate(pod.x, -pod.y, 1.2);
  s.push().translate(0, 0, 10).scale(0.05, 0.05, 0.05);
  r.draw('cylinder', '#050818', { alpha: 0.01, roughness: 0.92, depthWrite: false });
  s.pop();
  if (flash && !reduced) {
    s.push().translate(0, 0, 10 + bob).scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#ffe699', { alpha: 0.01, emissive: 0.98, doubleSided: true, depthWrite: false });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * 18.5, 0, 18 + bob).rotateX(HALF_PI).rotateZ(fSide * -0.28).scale(fSide * 6.4, 3.2, 1.4);
      r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.96, depthWrite: false });
      s.pop();
    }
  }
  s.push().translate(0, 0, 10).scale(0.05, 0.05, 0.05);
  r.draw('ringedDisc', '#ffb8dc', { alpha: 0.01, emissive: 0.82, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 10).scale(0.05, 0.05, 0.05);
  r.draw('gear3d', '#ffe082', { alpha: 0.01, emissive: 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 10).scale(0.05, 0.05, 0.05);
  r.draw('thinTorus', '#ff94c8', { alpha: 0.01, emissive: 0.88, depthWrite: false });
  s.pop();
  for (let ps = 0; ps < 4; ps++) {
    const pa = (ps / 4) * TAU - spin * 0.5;
    s.push().translate(Math.cos(pa) * 24, Math.sin(pa) * 24, 0.6).scale(1.35);
    r.draw('star3d', '#fff2be', { emissive: 0.92, depthWrite: false });
    s.pop();
  }

  s.push().translate(0, 0, 11 + bob).rotateX(HALF_PI).rotateY(spin * 0.55).rotateZ(hitTilt).scale(pop, 2 - pop, pop);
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
  s.push().translate(0, 14.2, 0).scale(0.05, 0.05, 0.05);
  r.draw('ringedDisc', '#9ef6ff', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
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
  s.push().scale(0.05, 0.05, 0.05);
  r.draw('cylinder', '#050818', { alpha: 0.01, roughness: 0.92, depthWrite: false });
  s.pop();
  if (royal) {
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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
  s.push().scale(0.05, 0.05, 0.05);
  r.draw('ringedDisc', '#ffe89c', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -3.8, 0).scale(6.2, 1.6, 6.2);
  r.draw('torus', royal ? '#ffc857' : '#ff9468', { roughness: 0.22, emissive: 0.44 });
  s.pop();
  // Cat ears + inner pink (with lively asymmetric ear-twitch & alternating front-paw hover pedaling)
  for (const side of [-1, 1]) {
    const earTwitch = reducedMotion ? 0 : Math.sin(t * 5.4 + side * 1.7) * 0.085;
    const pawPedal = reducedMotion ? 0 : Math.sin(t * (celebrating ? 10.2 : 6.4) + side * 1.55) * 0.62;
    s.push().translate(side * 4.8, 6.2, 0.4).rotateZ(side * (-0.32 + earTwitch));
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
    s.push().translate(side * 3.8, -3.4 + pawPedal * 0.35, 4.4 - pawPedal * 0.2).rotateX(0.35 - pawPedal * 0.16).scale(1.9, 0.55, 1.9);
    r.draw('thinTorus', royal ? '#ffe484' : '#9eeeff', { alpha: 0.82, emissive: 0.84 });
    s.pop();
    s.push().translate(side * 3.8, -4.6 + pawPedal * 0.52, 5.2 - pawPedal * 0.28).rotateX(-pawPedal * 0.18).scale(1.95, 1.45, 2.2);
    r.draw('sphere', '#fff7eb', { roughness: 0.34 });
    s.pop();
    s.push().translate(side * 3.8, -4.7 + pawPedal * 0.52, 6.9 - pawPedal * 0.28).scale(0.82, 0.65, 0.45);
    r.draw('lowSphere', '#ff9cb5', { roughness: 0.45 });
    s.pop();
    if (celebrating || royal) {
      s.push().translate(side * 4.8, -3.4 + pawPedal * 0.45, 7.1).rotateZ(reducedMotion ? 0.2 : t * 3.2 * side).scale(0.72);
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
    s.push().translate(0, -4.6, 0).rotateY(reducedMotion ? 0.2 : t * 4.5 * side).scale(2.4, 0.8, 2.4);
    r.draw('ringedDisc', royal ? '#ffe484' : '#8cecff', { alpha: 0.64, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    s.pop();
  }
  if (celebrating) {
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#9ef6ff', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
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
  s.push().scale(0.05, 0.05, 0.05);
  r.draw('ringedDisc', royal ? '#ffe278' : '#7ee8ff', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -0.4, -8.1).rotateZ(reducedMotion ? 0.2 : -t * 1.9).scale(4.8, 4.8, 0.55);
  r.draw('gear3d', royal ? '#ffd970' : '#96ecff', { alpha: 0.80, emissive: 0.86, roughness: 0.18, depthWrite: false });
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
  s.push().scale(0.05, 0.05, 0.05);
  r.draw('thinTorus', royal ? '#ffe484' : '#9eeeff', { alpha: 0.01, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 9.6, 1.8).rotateZ(HALF_PI).scale(1.85, 1.85, 0.72);
  r.draw('crescent3d', '#ffe8a2', { emissive: 0.90, roughness: 0.16 });
  s.pop();
  s.push().translate(0, 10.6, 1.8).rotateY(reducedMotion ? 0.2 : t * 2.2).scale(2.4, 0.65, 2.4);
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
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#ffe688', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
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
 * 在 3D 英雄或怪物周围绘制原生立体元素异常特效（感电、潮湿、冰冻、灼烧；严格 0 head、0 gem，栈深归零）。
 * @param {object} r WebGL 立体渲染器
 * @param {{shocked?:boolean,drenched?:boolean,chilled?:boolean,burning?:boolean,radius?:number,height?:number,alpha?:number}} state 元素状态参数
 * @param {number} time 当前动画时间（秒）
 * @param {boolean} reducedMotion 是否开启减少动态效果
 */
function draw3DElementalStatus(r, state, time = 0, reducedMotion = false) {
  if (!state) return;
  const { shocked, drenched, chilled, burning, radius = 16, height = 28, alpha = 1 } = state;
  if (!shocked && !drenched && !chilled && !burning) return;
  const s = r.stack;
  const t = reducedMotion ? 0.35 : finite(time, 0);
  const rad = Math.max(10, finite(radius, 16));
  const midY = Math.max(10, finite(height, 28) * 0.56);

  if (shocked) {
    s.push().translate(0, midY, 0);
    s.push().rotateX(0.45 + t * 2.2).rotateZ(t * 4.8).scale(rad * 1.15, 1.35, rad * 1.15);
    r.draw('thinTorus', '#7ef4ff', { alpha: alpha * 0.88, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().rotateZ(-0.55 - t * 2.6).rotateY(t * 5.4).scale(rad * 1.02, 1.25, rad * 1.02);
    r.draw('thinTorus', '#ffe86b', { alpha: alpha * 0.86, emissive: 0.98, depthWrite: false });
    s.pop();
    for (let i = 0; i < 3; i++) {
      const a = t * 6.4 + (i / 3) * TAU;
      s.push().translate(Math.cos(a) * rad * 1.08, Math.sin(a * 2.1) * 6.5, Math.sin(a) * rad * 1.08)
        .rotateZ(a * 1.3).scale(1.35, 5.2, 1.35);
      r.draw('crystalSpire', i % 2 === 0 ? '#fff6a8' : '#8ceeff', { alpha: alpha * 0.92, emissive: 0.98, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  if (drenched) {
    s.push().translate(0, midY * 0.86, 0);
    for (let i = 0; i < 2; i++) {
      const a = t * 3.1 + i * Math.PI;
      s.push().translate(Math.cos(a) * rad * 0.92, Math.sin(t * 4.2 + i) * 3.5, Math.sin(a) * rad * 0.92)
        .rotateY(-a).scale(2.1, 8.8, 2.1);
      r.draw('twistedRibbon', '#4ecbff', { alpha: alpha * 0.64, emissive: 0.78, doubleSided: true, depthWrite: false });
      s.pop();
    }
    for (let i = 0; i < 3; i++) {
      const a = -t * 3.8 + (i / 3) * TAU;
      const dropY = ((t * 14 + i * 7) % 14) - 5;
      s.push().translate(Math.cos(a) * rad * 0.88, -dropY, Math.sin(a) * rad * 0.88).scale(1.9, 2.5, 1.9);
      r.draw('lowSphere', '#9ceeff', { alpha: alpha * 0.86, roughness: 0.08, emissive: 0.76, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  if (chilled) {
    for (let i = 0; i < 3; i++) {
      const a = t * 2.5 + (i / 3) * TAU;
      const sx = Math.cos(a) * rad * 1.04;
      const sy = midY * 0.75 + (i % 2) * 5.2 + Math.sin(t * 3.4 + i) * 1.8;
      const sz = Math.sin(a) * rad * 1.04;
      s.push().translate(sx, sy, sz).rotateY(-a).rotateZ(0.24).scale(1.85, 5.6, 1.85);
      r.draw('crystalSpire', '#dffbff', { alpha: alpha * 0.90, roughness: 0.08, emissive: 0.84, depthWrite: false });
      s.pop();
      s.push().translate(sx, sy + 2.4, sz).scale(1.45, 1.15, 1.45);
      r.draw('bellDome', '#9ef6ff', { alpha: alpha * 0.88, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(sx, sy - 2.2, sz).rotateY(-a).rotateZ(HALF_PI).scale(2.5, 2.5, 0.88);
      r.draw('crescent3d', '#bff6ff', { alpha: alpha * 0.86, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(sx, sy + 1.0, sz).rotateY(-a).scale(3.2, 1.7, 0.95);
      r.draw('wing', '#e8fcff', { alpha: alpha * 0.86, emissive: 0.86, depthWrite: false });
      s.pop();
    }
  }
  if (burning) {
    for (let i = 0; i < 4; i++) {
      const phase = reducedMotion ? (i * 0.25) : ((t * 1.85 + i * 0.25) % 1);
      const a = t * 3.6 + (i / 4) * TAU;
      const fr = rad * (0.86 - phase * 0.28);
      const fy = 4 + phase * (height * 0.95);
      const fScale = (1.15 - phase * 0.65);
      s.push().translate(Math.cos(a) * fr, fy, Math.sin(a) * fr).rotateZ(Math.sin(t * 9 + i) * 0.25);
      s.push().scale(2.4 * fScale, 5.8 * fScale, 2.4 * fScale);
      r.draw('cone', i % 2 === 0 ? '#ff6b2b' : '#ffb838', { alpha: alpha * (1 - phase * 0.55) * 0.92, emissive: 0.96, depthWrite: false });
      s.pop();
      s.push().translate(0, 3.6 * fScale, 0).rotateY(t * 5 + i).scale(1.9 * fScale);
      r.draw('star3d', '#fff0a6', { alpha: alpha * (1 - phase * 0.45), emissive: 0.99, depthWrite: false });
      s.pop();
      s.pop();
    }
  }
}

const HERO_CLOAKS = Object.freeze({
  bone: '#e06464', witch: '#db729e', rogue: '#ca6d70', paladin: '#ecc268',
  corsair: '#df5959', archon: '#d68298', seraph: '#f8d87a', sovereign: '#c38539',
  xiyin: '#1d3c84', linxue: '#70cfa8', miaoxing: '#c74a89', yaohua: '#ac394d',
});
const HERO_BOOTS = Object.freeze({
  bone: '#522f43', witch: '#222e55', rogue: '#352a51', paladin: '#b4822c',
  corsair: '#6c2941', archon: '#30275e', seraph: '#927041', sovereign: '#835330',
  xiyin: '#182e6c', linxue: '#1f6448', miaoxing: '#864ee0', yaohua: '#7c1224',
});
const HERO_IRISES = Object.freeze({
  bone: '#f5b84f', witch: '#38d8ba', rogue: '#81cfff', paladin: '#4aa8ff',
  corsair: '#ff6452', archon: '#dfb4fb', seraph: '#54ebd2', sovereign: '#ffb830',
  xiyin: '#2b9aff', linxue: '#28d896', miaoxing: '#ff589e', yaohua: '#ee8822',
});

/**
 * 绘制全 12 位英雄的立体关节化 3D 模型与生物力学动画（连续速度融合步态、骨盆/上身反向扭转、
 * 非对称蓄力挥击与双持交替连招、灵鹿拉弓、物理滞后发丝/披风/尾翼与深空星辉 PBR 材质；严格 1 head、0 gem）。
 * @param {object} r WebGL 立体渲染器
 * @param {object} params 英雄形态、步态相位、攻击/技能/受击与元素异常状态参数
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
  gazeLift = 0,
  turnBank = 0,
  attackPulse = 0,
  hurtPulse = 0,
  celebrate = 0,
  heroLevel = 1,
  moveBlend = null,
  gaitPhase = null,
  swingSign = 1,
  skillBurst = 0,
  shocked = false,
  drenched = false,
  chilled = false,
  burning = false,
  reducedMotion = false,
}) {
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const atk = reducedMotion ? 0 : clamp(finite(attackPulse, 0), 0, 1);
  const hurt = clamp(finite(hurtPulse, 0), 0, 1);
  const cel = reducedMotion ? 0 : clamp(finite(celebrate, 0), 0, 1);
  const burst = reducedMotion ? 0 : clamp(finite(skillBurst, 0), 0, 1);
  const bank = reducedMotion ? 0 : clamp(finite(turnBank, 0), -0.28, 0.28);
  const move = reducedMotion ? 0 : clamp(Number.isFinite(moveBlend) ? moveBlend : (walking ? 1 : 0), 0, 1);
  const phase = reducedMotion ? 0 : (Number.isFinite(gaitPhase) ? gaitPhase : (t * 9.8));
  const comboDir = swingSign < 0 ? -1 : 1;

  // 以真实发射时点触发挥击。后坐立即达到峰值，恢复时再给武器一个轻微的反摆。
  const strideSin = Math.sin(phase);
  const strideCos = Math.cos(phase);
  const hopPhase = Math.abs(strideSin) * move;
  const breathe = Math.sin(t * 2.9);
  const idleSway = Math.sin(t * 1.9) * (1 - move);
  const atkWave = atk * atk;
  const atkRebound = -atk * (1 - atk) * 0.96;
  const bob = hopPhase * 2.6 + breathe * (0.85 - move * 0.5);
  const celJump = cel > 0.02 ? Math.abs(Math.sin(cel * Math.PI * 3)) * 6.8 : 0;
  const burstLift = burst > 0.02 ? Math.sin(burst * Math.PI) * 4.8 : 0;
  const atkHop = atkWave * 1.85;
  const hurtLift = hurt > 0.05 ? Math.sin(hurt * Math.PI) * 2.0 : 0;
  const stride = strideSin * 6.2 * move;
  const yaw = Number.isFinite(headingYaw) ? headingYaw : ((facing >= 0 ? 1.38 : -1.38) + yawOffset);
  const lean = (dashing ? 0.36 : move * 0.16) - (hurt > 0.06 ? hurt * 0.18 : 0) - burst * 0.12 + atkWave * 0.11 + atkRebound * 0.12;
  const waddleRoll = strideSin * 0.068 * move + idleSway * 0.024 + (cel > 0.02 ? Math.sin(cel * TAU * 2) * 0.12 : 0) - bank * 1.15;

  // 骨盆-躯干反向扭转（跑步与挥砍时肩胯自然对旋，彻底告别僵尸僵直感）
  const hipYaw = strideSin * 0.13 * move + atkWave * 0.15 * comboDir;
  const torsoCounterYaw = -strideSin * 0.18 * move + atkWave * 0.34 * comboDir + atkRebound * 0.36 * comboDir + idleSway * 0.045;
  const headStabYaw = -torsoCounterYaw * 0.48 - hipYaw * 0.25;

  // 体积守恒的弹性伸缩（冲刺前倾压低、迈步腾空拉长、受击微缩回弹）
  const squashY = dashing
    ? 0.92
    : (1 + hopPhase * 0.085 - move * 0.035 + breathe * 0.026 * (1 - move * 0.5) + celJump * 0.012 + burstLift * 0.014 - hurt * 0.06);
  const squashXZ = 1 / Math.sqrt(Math.max(0.84, squashY));

  const isSupremeAnime = variant === 'xiyin' || variant === 'linxue' || variant === 'miaoxing' || variant === 'yaohua';
  const heroElem = getHeroElementProfile(variant);
  const faceCream = boneColor === '#cbb8f5' ? '#e5dcff' : boneColor === '#9ee8ff' ? '#d9f6ff' : (isSupremeAnime ? '#ffece0' : '#fff9ee');
  const cloakCol = HERO_CLOAKS[variant] || HERO_CLOAKS.bone;
  const cloakTrim = variant === 'corsair' ? '#ffe8a6' : variant === 'sovereign' ? '#fff2b8' : isSupremeAnime ? '#fffdf8' : '#fff5e4';
  const bootCol = HERO_BOOTS[variant] || HERO_BOOTS.bone;
  const irisCol = HERO_IRISES[variant] || HERO_IRISES.bone;
  const irisGlowCol = variant === 'witch' || variant === 'seraph' || variant === 'linxue' ? '#b8fff0' : variant === 'archon' || variant === 'sovereign' || variant === 'yaohua' ? '#fff4b8' : '#ccf6ff';
  const rimTint = heroElem?.color || (variant === 'witch' || variant === 'miaoxing' ? '#ffd8ec' : '#ffefb8');
  // 校准深空宇宙场景立体材质：降低泛白自发光、强化高光质感与星云轮廓冷暖边缘光
  const skinMat = { alpha: opacity, roughness: 0.30, subsurface: 0.46, emissive: 0.04, rim: 0.56, rimColor: '#fff0d8' };
  const cloakMat = { alpha: opacity, roughness: 0.44, subsurface: 0.23, emissive: 0.24, rim: 0.76, rimColor: rimTint, aniso: 0.42 };
  const silkMat = { alpha: opacity, roughness: 0.24, subsurface: 0.26, emissive: 0.08, rim: 0.86, rimColor: rimTint, aniso: 0.72 };
  const hairMat = { alpha: opacity, roughness: 0.26, subsurface: 0.22, emissive: 0.09, rim: 0.78, rimColor: rimTint, aniso: 0.85 };
  const goldMat = { alpha: opacity, roughness: 0.15, emissive: 0.20, rim: 0.82, rimColor: '#fff8dc', aniso: 0.90 };

  s.push().translate(0, bob + celJump + atkHop + burstLift + hurtLift, 0)
    .rotateY(yaw).rotateX(lean).rotateZ(waddleRoll).scale(squashXZ, squashY, squashXZ);

  // 1. 关节化腿部与精雕立体战靴（骨盆随步态自然扭转，双脚走真实椭圆抬膝轨迹，冲刺双足流线后掠）
  s.push().rotateY(hipYaw);
  for (const side of [-1, 1]) {
    const legPhase = phase + (side < 0 ? 0 : Math.PI);
    const legSwing = Math.sin(legPhase) * move;
    const kneeLift = Math.max(0, Math.cos(legPhase)) * move;
    const fz = dashing ? (-5.2 + side * 1.4) : (legSwing * 6.4);
    const fy = dashing ? (2.2 + (side > 0 ? 0.9 : 0)) : (kneeLift * 3.8);
    const footPitch = dashing ? 0.54 : (move > 0.02 ? (-legSwing * 0.26 + kneeLift * 0.24) : 0);
    const hipX = isSupremeAnime ? side * 5.0 : side * 6.0;

    s.push().translate(hipX, 3.6 + fy, fz).rotateX(footPitch);
    if (isSupremeAnime) {
      // 四大神姬修长过膝袜小腿 + 毛绒翻边精雕小短靴（bootMesh）
      const sockCol = variant === 'xiyin' ? '#f8fbff' : variant === 'linxue' ? '#ffffff' : variant === 'miaoxing' ? '#2c1e3d' : '#1e1622';
      s.push().translate(0, 4.4, -0.4).scale(2.55, 7.6, 2.75);
      r.draw('taperCyl', sockCol, { alpha: opacity, roughness: 0.34, emissive: 0.05, rim: 0.62, rimColor: rimTint });
      s.pop();
      s.push().translate(0, 0.8, 0.2).scale(3.6, 4.2, 5.4);
      r.draw('bootMesh', bootCol, silkMat);
      s.pop();
      s.push().translate(0, 2.8, 0.0).scale(3.4, 1.35, 3.6);
      r.draw('torus', '#ffffff', { alpha: opacity, roughness: 0.42, emissive: 0.06, rim: 0.55 });
      s.pop();
      s.push().translate(side * 2.6, 1.8, 1.4).scale(1.15, 0.95, 1.15);
      r.draw('bellDome', '#ffd86b', goldMat);
      s.pop();
    } else {
      // 八大经典英雄立体小腿套 + 精雕星辉战靴（bootMesh）
      s.push().translate(0, 3.6, -0.5).scale(3.2, 5.2, 3.4);
      r.draw('taperCyl', cloakCol, cloakMat);
      s.pop();
      s.push().translate(0, 0.3, 0.3).scale(4.6, 4.6, 6.4);
      r.draw('bootMesh', bootCol, cloakMat);
      s.pop();
      s.push().translate(0, -1.6, 0.3).scale(4.9, 1.15, 6.6);
      r.draw('cylinder', cloakTrim, { alpha: opacity, roughness: 0.38, emissive: 0.04, rim: 0.52 });
      s.pop();
      s.push().translate(0, 1.3, 5.5).rotateZ(HALF_PI).scale(1.3, 1.3, 0.55);
      r.draw('crescent3d', '#ffe8a2', goldMat);
      s.pop();
      s.push().translate(0, 1.9, 5.7).scale(0.84);
      r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.88 });
      s.pop();
      s.push().translate(side * 4.2, 1.2, 0.2).scale(1.1, 0.9, 1.1);
      r.draw('bellDome', '#ffd86b', goldMat);
      s.pop();
      s.push().translate(side * 4.8, 1.9, -0.6).rotateY(side * 0.32).rotateZ(side * -0.26).scale(side * 2.1, 1.1, 0.72);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.18, emissive: 0.54, rim: 0.72 });
      s.pop();
    }
    s.pop();
  }
  s.pop(); // hipYaw

  // 上半身独立关节层级（与骨盆反向对旋，所有披风、裙摆、双臂、武器与头部皆自然联动！）
  s.push().rotateY(torsoCounterYaw);

  // 2. 定制化立体服饰（四大神姬专属贴身收腰礼裙 + 百褶裙摆，彻底消除底模穿插；八大经典英雄多层绒领星纹斗篷）
  const capeFlare = (dashing ? 1.55 : move * 0.78) + cel * 1.15 + burst * 1.2;
  const skirtSwayZ = -strideSin * 0.08 * move - bank * 0.55;
  const skirtLiftX = dashing ? 0.22 : (move * 0.09);
  if (!isSupremeAnime) {
    s.push().translate(0, 14.2, 0).scale(15.6 + capeFlare, 18.6, 13.8 + capeFlare);
    r.draw('coat', cloakCol, cloakMat);
    s.pop();
    s.push().translate(0, 6.0, 0).scale(14.5 + capeFlare, 1.8, 13.2 + capeFlare);
    r.draw('torus', cloakTrim, { alpha: opacity, roughness: 0.36, emissive: 0.06, rim: 0.55 });
    s.pop();
    s.push().translate(0, 22.3, 0.6).scale(10.8, 3.0, 10.4);
    r.draw('torus', cloakTrim, { alpha: opacity, roughness: 0.34, emissive: 0.06, rim: 0.58 });
    s.pop();
    s.push().translate(0, 23.6, 0.6).scale(11.6, 2.1, 11.2);
    r.draw('thinTorus', '#ffd86b', { alpha: opacity * 0.88, emissive: 0.42, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 20.8, 10.4).scale(3.2 + atkWave * 0.65);
    r.draw(variant === 'bone' ? 'heart3d' : 'star3d', variant === 'bone' ? '#ff7aa2' : variant === 'rogue' ? '#ffe27a' : '#ffe066', {
      alpha: opacity,
      emissive: 0.76,
      roughness: 0.16,
    });
    s.pop();
    s.push().translate(0, 19.2, 10.6).rotateZ(-HALF_PI).scale(1.6, 1.6, 0.62);
    r.draw('crescent3d', '#ffe8a4', goldMat);
    s.pop();
    s.push().translate(0, 17.8, 10.5).scale(1.2, 0.98, 1.2);
    r.draw('bellDome', variant === 'witch' ? '#9ef8e2' : '#ffd86b', goldMat);
    s.pop();
    s.push().translate(0, 10.6, 0.2).scale(13.0, 1.45, 12.4);
    r.draw('thinTorus', '#ffe082', { alpha: opacity * 0.90, emissive: 0.48, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 10.6, 12.4).rotateZ(t * 1.9).scale(2.0);
    r.draw('star3d', '#fff8de', { alpha: opacity, emissive: 0.92 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 3.8, 21.0, 10.0).rotateZ(cSide * -0.26).scale(cSide * 2.5, 1.3, 0.82);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.56, rim: 0.72 });
      s.pop();
      s.push().translate(cSide * 10.0, 6.45, 8.0).rotateZ(HALF_PI).scale(1.15, 1.15, 0.48);
      r.draw('crescent3d', '#ffe8a4', goldMat);
      s.pop();
      s.push().translate(cSide * 10.0, 5.6, 8.0).scale(1.12, 0.92, 1.12);
      r.draw('bellDome', '#ffd452', goldMat);
      s.pop();
    }
    for (const side of [-1, 1]) {
      const ribbonLag = Math.sin(t * 5.8 - 0.8 + side * 1.1) * (dashing ? 0.36 : (0.14 + move * 0.16));
      const ribbonLift = (dashing ? 0.52 : move * 0.24) + cel * 0.25 + burst * 0.22;
      s.push().translate(side * 4.8, 19.4, -9.2).rotateX(0.42 + ribbonLift).rotateZ(side * (0.18 + ribbonLag));
      s.push().scale(2.35, 12.6, 1.85);
      r.draw('hairLock', cloakTrim, cloakMat);
      s.pop();
      s.push().translate(0, -3.9, -0.15).rotateZ(HALF_PI).scale(1.12, 1.12, 0.45);
      r.draw('crescent3d', '#ffe8a4', goldMat);
      s.pop();
      s.push().translate(0, -4.8, -0.2).scale(1.22, 0.98, 1.22);
      r.draw('bellDome', '#ffd86b', goldMat);
      s.pop();
      s.push().translate(0, -6.2, -0.3).scale(1.9);
      r.draw('star3d', '#ffe27a', { alpha: opacity, emissive: 0.80 });
      s.pop();
      s.pop();
    }
  } else {
    // 四大神姬贴身立体收腰上衣 + 毛绒圆领（彻底消除原 coat 外层包覆穿模）
    s.push().translate(0, 17.6, 0.2).scale(8.8, 9.6, 8.2);
    r.draw('taperCyl', cloakCol, silkMat);
    s.pop();
    s.push().translate(0, 22.2, 0.5).scale(9.6, 2.4, 9.2);
    r.draw('torus', '#ffffff', { alpha: opacity, roughness: 0.38, emissive: 0.08, rim: 0.65, rimColor: rimTint });
    s.pop();
  }
  if (variant === 'bone') {
    // 绯红战旗让小骨从背面同样醒目，冲刺时布片由肩胛向后铺开。
    const bannerAngle = dashing ? 0.62 : move * 0.27 + idleSway * 0.05;
    drawArenaPart(r, 'wing', '#dc4b5d', { ...cloakMat, doubleSided: true },
      -2.6, 12.2, -13.8 - capeFlare, 8.7, 19.8, 3.3, -0.27, bannerAngle);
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
      s.push().rotateY(ang).translate(0, 8.0, -13.5 - capeFlare * 0.8).rotateX(HALF_PI).scale(2.1, 0.55, 2.1);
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
    s.push().rotateX(HALF_PI).scale(6.6, 1.1, 6.6);
    r.draw('ringedDisc', '#ffe694', { alpha: opacity * 0.72, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateZ(-t * 2.2).scale(5.2, 5.2, 0.55);
    r.draw('gear3d', '#ffd468', { alpha: opacity * 0.84, emissive: 0.82, roughness: 0.18 });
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
    s.push().translate(0, -4.6, 0).rotateY(t * 1.5).scale(6.6, 1.0, 6.6);
    r.draw('ringedDisc', '#8ef5de', { alpha: opacity * 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, -4.8, 0).rotateX(HALF_PI).rotateZ(-t * 1.8).scale(4.8, 4.8, 0.45);
    r.draw('gear3d', '#ffe288', { alpha: opacity * 0.78, emissive: 0.84, roughness: 0.18 });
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
    r.draw('cylinder', '#f5ca6e', goldMat);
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
    s.push().rotateX(HALF_PI).scale(5.2, 0.95, 5.2);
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
      s.push().translate(0, -3.1, 0).scale(1.25, 0.7, 1.25);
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
    r.draw('softBox', '#e4643c', cloakMat);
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
      s.push().scale(4.9, 1.4, 4.9);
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
  } else if (variant === 'paladin') {
    // 精锐 (580): Heavy Gilded Cathedral Pauldrons + Radiant Sun-Wheel Back Crest
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.2, 21.6, 1.0).rotateZ(side * -0.24);
      s.push().scale(6.2, 4.2, 6.6);
      r.draw('lowSphere', '#ffd875', goldMat);
      s.pop();
      s.push().translate(side * 1.6, 1.6, 0).scale(5.4, 2.2, 5.8);
      r.draw('torus', '#fff2be', goldMat);
      s.pop();
      s.push().translate(side * 3.6, 2.2, 0).rotateZ(side * -0.32).scale(side * 3.4, 1.8, 1.0);
      r.draw('wing', '#8ec8ff', { alpha: opacity * 0.92, emissive: 0.78 });
      s.pop();
      s.pop();
    }
    s.push().translate(0, 18.0, -14.8).rotateZ(t * 0.9);
    s.push().scale(8.8, 8.8, 0.75);
    r.draw('gear3d', '#ffd875', goldMat);
    s.pop();
    s.push().rotateX(HALF_PI).scale(10.2, 1.3, 10.2);
    r.draw('thinTorus', '#9ed8ff', { alpha: opacity * 0.84, emissive: 0.88, depthWrite: false });
    s.pop();
    s.pop();
  } else if (variant === 'corsair') {
    // 史诗 (980): Admiral Fringed Golden Epaulettes + Royal Compass Helm Wheel on Back
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.0, 21.8, 1.2).rotateZ(side * -0.20);
      s.push().scale(5.6, 2.4, 5.2);
      r.draw('softBox', '#ffd458', goldMat);
      s.pop();
      for (const tz of [-2.2, 0, 2.2]) {
        s.push().translate(side * 3.0, -1.8, tz).scale(0.85, 2.8, 0.85);
        r.draw('taperCyl', '#ffe48a', goldMat);
        s.pop();
      }
      s.pop();
    }
    s.push().translate(0, 17.5, -14.6).rotateZ(-t * 1.2);
    s.push().scale(9.4, 9.4, 0.85);
    r.draw('gear3d', '#ffd458', goldMat);
    s.pop();
    s.push().scale(3.2);
    r.draw('star3d', '#ff7664', { alpha: opacity * 0.94, emissive: 0.88 });
    s.pop();
    s.pop();
  } else if (variant === 'archon') {
    // 传说 (1680): Grand Floating 8-Node Nine-Heavens Thunder-Drum Halo framing the entire silhouette!
    s.push().translate(0, 27.5, -13.5);
    s.push().rotateX(HALF_PI).scale(24.5, 1.8, 24.5);
    r.draw('thinTorus', '#ffd868', { alpha: opacity * 0.94, emissive: 0.90 });
    s.pop();
    s.push().rotateZ(t * 1.8).scale(9.6, 9.6, 0.85);
    r.draw('gear3d', '#9eeeff', { alpha: opacity * 0.82, emissive: 0.92, depthWrite: false });
    s.pop();
    for (let di = 0; di < 8; di++) {
      const da = (di / 8) * TAU + t * 0.9;
      s.push().translate(Math.cos(da) * 24.5, Math.sin(da) * 24.5, 0);
      s.push().rotateX(HALF_PI).scale(3.4, 2.2, 3.4);
      r.draw('cylinder', '#f4a236', goldMat);
      s.pop();
      s.push().translate(0, 0, 1.4).scale(2.05);
      r.draw('star3d', di % 2 === 0 ? '#9ef6ff' : '#fff4b8', { alpha: opacity, emissive: 0.98 });
      s.pop();
      s.pop();
    }
    s.pop();
    if (!reducedMotion) {
      for (const side of [-1, 1]) {
        s.push().translate(side * 15.5, 22.0, -10.5).rotateZ(side * -0.38).rotateY(t * 3.4 * side).scale(3.2, 19.5, 3.2);
        r.draw('twistedRibbon', '#9ef2ff', { alpha: opacity * 0.76, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
  } else if (variant === 'seraph') {
    // 神话 (2680): Six Wide-Spanning Majestic Seraphim Golden-Ivory Wings fanning past both shoulders!
    const flap = reducedMotion ? 0.12 : Math.sin(t * 5.6) * 0.22;
    s.push().translate(0, 24.0, -14.2).rotateZ(t * 1.3);
    s.push().rotateX(HALF_PI).scale(15.5, 0.9, 15.5);
    r.draw('ringedDisc', '#fff2a6', { alpha: opacity * 0.62, emissive: 0.95, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateZ(-t * 2.1).scale(11.2, 11.2, 0.7);
    r.draw('gear3d', '#ffd86b', goldMat);
    s.pop();
    s.pop();
    for (const side of [-1, 1]) {
      for (const [wi, wx, wy, wScale, wTilt] of [[0, 13.8, 29.0, 17.5, 0.42], [1, 14.6, 21.0, 15.6, 0.08], [2, 12.8, 13.5, 12.8, -0.28]]) {
        const wBeat = flap * (1 + wi * 0.18);
        s.push().translate(side * wx, wy, -9.8).rotateY(side * (-0.24 - wBeat)).rotateZ(side * (wTilt + wBeat * 0.32));
        s.push().scale(side * wScale, 6.4 - wi * 0.6, 2.4);
        r.draw('wing', wi === 0 ? '#fffdf0' : wi === 1 ? '#ffe89c' : '#ffd468', { alpha: opacity * 0.98, roughness: 0.16, emissive: 0.72, aniso: 0.92 });
        s.pop();
        s.pop();
      }
    }
  } else if (variant === 'sovereign') {
    // 至尊 (4280): Imperial Dragon-Scale Pauldrons + Wide Celestial Armillary Throne + 2 Floating Dragon-Head Star Cannons!
    for (const side of [-1, 1]) {
      s.push().translate(side * 14.0, 22.8, 1.4).rotateZ(side * -0.28);
      s.push().scale(7.4, 4.6, 7.2);
      r.draw('crescent3d', '#ffd452', goldMat);
      s.pop();
      s.push().translate(side * 5.2, 2.8, 0).rotateZ(side * -0.20).scale(side * 6.4, 3.4, 1.5);
      r.draw('wing', '#fff4be', { alpha: opacity * 0.96, emissive: 0.88 });
      s.pop();
      s.pop();
    }
    s.push().translate(0, 26.5, -15.2);
    s.push().rotateZ(t * 1.4).scale(16.8, 16.8, 0.9);
    r.draw('gear3d', '#ffd452', goldMat);
    s.pop();
    s.push().rotateX(HALF_PI + 0.35).rotateZ(-t * 1.8).scale(24.0, 1.8, 24.0);
    r.draw('thinTorus', '#ffe688', { alpha: opacity * 0.92, emissive: 0.94, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI - 0.35).rotateZ(t * 1.8).scale(21.5, 1.5, 21.5);
    r.draw('thinTorus', '#7ee8ff', { alpha: opacity * 0.88, emissive: 0.95, depthWrite: false });
    s.pop();
    for (let bi = 0; bi < 6; bi++) {
      const ba = (bi / 6) * TAU + t * 0.7;
      s.push().rotateZ(ba).translate(0, 25.5, -0.5).scale(2.5, 9.6, 1.8);
      r.draw('crystalSpire', bi % 2 === 0 ? '#ffe884' : '#aef6ff', { alpha: opacity * 0.96, roughness: 0.08, emissive: 0.92, aniso: 0.95 });
      s.pop();
    }
    s.pop();
    const dBob = reducedMotion ? 0 : Math.sin(t * 3.8) * 1.8;
    for (const side of [-1, 1]) {
      s.push().translate(side * 25.5, 28.5 + dBob * side * 0.6, 4.5).rotateY(side * -0.16).rotateX(0.12 + atk * 0.18);
      s.push().scale(4.8, 4.2, 8.8);
      r.draw('softBox', '#f5b836', goldMat);
      s.pop();
      s.push().translate(0, 2.8, -1.2).rotateX(-0.45).scale(1.9, 5.6, 1.9);
      r.draw('crystalSpire', '#ffe888', goldMat);
      s.pop();
      for (const hSide of [-1, 1]) {
        s.push().translate(hSide * 3.6, 2.0, 0.5).rotateZ(hSide * -0.32).scale(hSide * 4.2, 2.2, 1.1);
        r.draw('wing', '#7ee8ff', { alpha: opacity * 0.94, emissive: 0.90 });
        s.pop();
      }
      s.push().translate(0, 0, 6.0).rotateX(HALF_PI).scale(3.0, 2.4, 3.0);
      r.draw('bellDome', '#ffd86b', { alpha: opacity, emissive: 0.88 });
      s.pop();
      s.push().translate(0, 0, 8.0).rotateZ(t * 5 * side).scale(2.8 + atk * 1.1);
      r.draw('star3d', '#9ef8ff', { alpha: opacity, emissive: 0.99 });
      s.pop();
      s.pop();
    }
  } else if (variant === 'xiyin') {
    // 神姬 (5880): 冬鲸娘·汐音 — 立体百褶雪花深蓝女仆裙（skirtDome）+ 纯白荷叶鲸鱼围裙 + 双节波浪蓝鲸尾
    s.push().translate(0, 13.8, 0).rotateZ(skirtSwayZ).rotateX(skirtLiftX);
    s.push().scale(14.8 + capeFlare, 11.4, 13.8 + capeFlare);
    r.draw('skirtDome', '#1c3a82', silkMat);
    s.pop();
    s.push().translate(0, -5.0, 0).scale(14.6 + capeFlare, 1.5, 13.6 + capeFlare);
    r.draw('torus', '#f8fcff', { alpha: opacity, roughness: 0.38, emissive: 0.08, rim: 0.65, rimColor: '#9ee8ff' });
    s.pop();
    s.push().translate(0, -0.8, 9.2).scale(8.4, 9.2, 3.4);
    r.draw('skirtDome', '#ffffff', { alpha: opacity, roughness: 0.28, emissive: 0.10, rim: 0.72, rimColor: '#9ee8ff' });
    s.pop();
    s.push().translate(2.0, -2.0, 12.2).scale(2.3, 1.65, 1.2);
    r.draw('sphere', '#2458b8', { alpha: opacity, roughness: 0.22, emissive: 0.28, rim: 0.78, rimColor: '#9ee8ff' });
    s.pop();
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 2.3, 18.8, 8.6).rotateZ(bSide * -0.35).scale(2.3, 2.0, 1.35);
      r.draw('heart3d', '#d92638', { alpha: opacity, roughness: 0.22, emissive: 0.45, rim: 0.70 });
      s.pop();
    }
    // 双节正弦波浪摆动蓝鲸尾（根部主动摇摆 + 尾鳍滞后 0.85rad 柔顺拍打）
    const tailBase = reducedMotion ? 0 : Math.sin(t * 4.6) * (0.22 + move * 0.14);
    const tailFluke = reducedMotion ? 0 : Math.sin(t * 4.6 - 0.85) * (0.28 + move * 0.16);
    s.push().translate(0, 9.2, -11.4).rotateX(-0.62 - move * 0.12).rotateZ(tailBase);
    s.push().scale(3.3, 9.8, 3.1);
    r.draw('taperCyl', '#243c82', silkMat);
    s.pop();
    s.push().translate(0, 6.2, -0.4).rotateZ(tailFluke).rotateX(-0.18);
    s.push().scale(2.2, 6.4, 2.1);
    r.draw('taperCyl', '#2b54b8', silkMat);
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * 4.6, 3.8, 0).rotateY(fSide * 0.16).rotateZ(fSide * (-0.42 + tailFluke * 0.35)).scale(fSide * 6.8, 3.5, 1.5);
      r.draw('wing', '#284c9e', { alpha: opacity, roughness: 0.20, emissive: 0.24, rim: 0.86, rimColor: '#8ce8ff' });
      s.pop();
    }
    s.pop();
    s.pop();
  } else if (variant === 'linxue') {
    // 神姬 (6880): 灵鹿姬·凛雪 — 薄荷雪花白绒披肩短外套 + 森绿百褶裙（skirtDome）+ 胸前红蝴蝶结
    s.push().translate(0, 17.8, 0).scale(13.8 + capeFlare * 0.6, 8.6, 12.6 + capeFlare * 0.6);
    r.draw('bellDome', '#76d6b8', silkMat);
    s.pop();
    s.push().translate(0, 10.6, 0).rotateZ(skirtSwayZ).rotateX(skirtLiftX);
    s.push().scale(15.6 + capeFlare, 10.2, 14.4 + capeFlare);
    r.draw('skirtDome', '#1e664a', { alpha: opacity, roughness: 0.28, emissive: 0.10, rim: 0.80, rimColor: '#9ef8d8' });
    s.pop();
    s.push().translate(0, -4.6, 0).scale(15.4 + capeFlare, 1.35, 14.2 + capeFlare);
    r.draw('torus', '#e8fff6', { alpha: opacity, roughness: 0.36, emissive: 0.08, rim: 0.65 });
    s.pop();
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 2.4, 20.0, 9.2).rotateZ(bSide * -0.35).scale(2.4, 2.1, 1.35);
      r.draw('heart3d', '#d62839', { alpha: opacity, roughness: 0.22, emissive: 0.48, rim: 0.68 });
      s.pop();
    }
  } else if (variant === 'miaoxing') {
    // 神姬 (7880): 灵猫娘·喵星 — 绯红白绒短披肩 + 薰衣草紫百褶蓬蓬裙（skirtDome）+ 双节 S 形摇曳灵猫尾
    s.push().translate(0, 18.2, 0).scale(13.2 + capeFlare * 0.5, 7.6, 12.2 + capeFlare * 0.5);
    r.draw('bellDome', '#e4425c', silkMat);
    s.pop();
    s.push().translate(0, 11.8, 0).rotateZ(skirtSwayZ).rotateX(skirtLiftX);
    s.push().scale(15.2 + capeFlare, 10.8, 14.0 + capeFlare);
    r.draw('skirtDome', '#b87cf2', silkMat);
    s.pop();
    s.push().translate(0, -4.8, 0).scale(15.0 + capeFlare, 1.45, 13.8 + capeFlare);
    r.draw('torus', '#fff0fa', { alpha: opacity, roughness: 0.36, emissive: 0.10, rim: 0.68 });
    s.pop();
    s.pop();
    const catBase = reducedMotion ? 0.2 : Math.sin(t * 5.2) * (0.28 + move * 0.14);
    const catTip = reducedMotion ? -0.15 : Math.sin(t * 5.2 - 0.95) * (0.36 + move * 0.16);
    s.push().translate(-3.6, 9.6, -11.6).rotateX(-0.55 - move * 0.1).rotateZ(0.32 + catBase);
    s.push().scale(3.1, 9.8, 3.1);
    r.draw('hairLock', '#9462f5', hairMat);
    s.pop();
    s.push().translate(0, 5.4, -0.3).rotateZ(catTip - 0.22);
    s.push().scale(2.8, 7.2, 2.8);
    r.draw('hairLock', '#d878f5', hairMat);
    s.pop();
    s.push().translate(0, 4.2, 0).scale(3.1, 4.2, 3.1);
    r.draw('sphere', '#f490f8', { alpha: opacity, roughness: 0.26, emissive: 0.22, rim: 0.82, rimColor: '#ffe0f8' });
    s.pop();
    s.pop();
    s.pop();
  } else if (variant === 'yaohua') {
    // 神姬 (8880): 金葵姬·曜华 — 绯红丝绒百褶皇室礼裙（skirtDome）+ 黑金束腰 + 金葵徽章与旋转太阳轮
    s.push().translate(0, 12.6, 0).rotateZ(skirtSwayZ).rotateX(skirtLiftX);
    s.push().scale(15.4 + capeFlare, 12.2, 14.4 + capeFlare);
    r.draw('skirtDome', '#d6283e', silkMat);
    s.pop();
    s.push().translate(0, -5.4, 0).scale(15.2 + capeFlare, 1.55, 14.2 + capeFlare);
    r.draw('torus', '#ffd166', goldMat);
    s.pop();
    s.push().translate(0, -3.2, 12.2).rotateZ(t * 1.4).scale(3.2);
    r.draw('star3d', '#ff9f1c', { alpha: opacity, emissive: 0.92 });
    s.pop();
    s.pop();
    s.push().translate(0, 15.2, 0.3).scale(10.6, 1.5, 10.0);
    r.draw('torus', '#1e1620', { alpha: opacity, roughness: 0.24, emissive: 0.04, rim: 0.72, rimColor: '#ffd166' });
    s.pop();
    s.push().translate(0, 24.5, -14.2).rotateZ(t * 1.2 + burst * 2.5);
    s.push().rotateX(HALF_PI).scale(16.2, 0.9, 16.2);
    r.draw('ringedDisc', '#ffb703', { alpha: opacity * 0.56, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateZ(-t * 1.8).scale(12.0, 12.0, 0.8);
    r.draw('gear3d', '#ffd166', goldMat);
    s.pop();
    s.pop();
  }
  if (burst > 0.04) {
    // 主动技能释放瞬间星环脉冲光翼（严格 0 head、0 gem）
    const bScale = 14 + (1 - burst) * 18;
    s.push().translate(0, 19.5, 0).rotateY(t * 5.2).scale(bScale, 1.4, bScale);
    r.draw('thinTorus', rimTint, { alpha: opacity * burst * 0.88, emissive: 0.96, depthWrite: false });
    s.pop();
  }
  if (cel > 0.04) {
    s.push().translate(0, 52.5, 1.2).rotateY(t * 2.4).scale(13.5, 1.2, 13.5);
    r.draw('ringedDisc', '#ffe688', { alpha: opacity * 0.62 * cel, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 14.5, 48.5, 4.0).rotateY(t * 3 * side).scale(2.1 * cel + 0.8);
      r.draw('heart3d', '#ff8fb1', { alpha: opacity * 0.92, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  }

  // 3. 关节化双臂（肩肘分离姿态 + 跑步对摆 + 蓄力挥砍/双持交替连招/灵鹿拉弓放箭 + 副手平衡配重）
  const isDualWield = variant === 'rogue' || variant === 'corsair';
  const isBowHero = variant === 'linxue';
  for (const side of [-1, 1]) {
    const activeDual = isDualWield && ((comboDir > 0 && side === 1) || (comboDir < 0 && side === -1));
    const isCastArm = atk > 0.02 && (isDualWield ? activeDual : (isBowHero ? side === -1 : side === 1));
    const isBowDrawArm = isBowHero && side === 1 && atk > 0.02;
    const isCounterArm = atk > 0.02 && !isCastArm && !isBowDrawArm;
    const armWalkZ = side < 0 ? -stride * 0.78 : stride * 0.78;
    const armSwingZ = isCastArm
      ? (atkWave * 6.8 + atkRebound * 4.2)
      : isBowDrawArm
        ? (-2.8 - atkWave * 4.4)
        : isCounterArm
          ? -atkWave * 2.8
          : armWalkZ;
    const armPitchX = (cel > 0.04 || burst > 0.08)
      ? (-2.25 - burst * 0.25)
      : isCastArm
        ? (-1.08 * atkWave + atkRebound * 0.65)
        : isBowDrawArm
          ? (-0.68 - atkWave * 0.42)
          : isCounterArm
            ? 0.36 * atkWave
            : (dashing ? 0.58 : -armWalkZ * 0.075);
    const armRollZ = (cel > 0.04 || burst > 0.08)
      ? side * -0.52
      : isCastArm
        ? side * (-0.30 - 0.22 * atkWave)
        : isBowDrawArm
          ? -0.45 - 0.16 * atkWave
          : isCounterArm
            ? side * (-0.42 - 0.24 * atkWave)
            : side * (-0.30 - move * 0.06);
    const shoulderX = isSupremeAnime ? side * 10.2 : side * 11.6;

    s.push().translate(shoulderX, 16.4 + (cel > 0.04 || burst > 0.08 ? 2.8 : 0), armSwingZ).rotateX(armPitchX).rotateZ(armRollZ);
    s.push().scale(isSupremeAnime ? 2.9 : 3.4, 8.6, isSupremeAnime ? 2.9 : 3.4);
    r.draw('taperCyl', cloakCol, isSupremeAnime ? silkMat : cloakMat);
    s.pop();
    s.push().translate(0, -3.5, 0.3).scale(isSupremeAnime ? 3.2 : 3.6, 1.35, isSupremeAnime ? 3.2 : 3.6);
    r.draw('torus', cloakTrim, { alpha: opacity, roughness: 0.36, emissive: 0.06, rim: 0.58 });
    s.pop();
    if (!isSupremeAnime) {
      s.push().translate(side * 3.3, -3.5, 1.1).scale(0.92, 0.76, 0.92);
      r.draw('bellDome', '#ffd86b', goldMat);
      s.pop();
      s.push().translate(0, -3.4, 3.7).scale(0.82);
      r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.88 });
      s.pop();
    }
    s.push().translate(side * 0.7, -4.9, 1.3).scale(isSupremeAnime ? 2.8 : 3.25);
    r.draw('sphere', faceCream, skinMat);
    s.pop();

    if (variant === 'bone' && side === 1) {
      // R029: 3D Winged Star-Bone Royal Scepter with Sculpted `crescent3d` Moon-Cradle & Astrolabe Halo
      s.push().translate(1.8, -5.0, 4.6).rotateX(0.95 + atk * 0.35);
      s.push().scale(1.55, 15.6, 1.55);
      r.draw('cylinder', '#fff4dc', skinMat);
      s.pop();
      s.push().translate(0, 10.6, 0).rotateZ(t * 2.4).rotateX(HALF_PI).scale(6.8, 0.95, 6.8);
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
      s.push().translate(0, 10.2, 0).rotateZ(-t * 2.6).rotateX(HALF_PI).scale(7.4, 0.95, 7.4);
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
      s.push().translate(0, 10.2, 0).rotateY(t * 2.2).rotateX(HALF_PI).scale(6.4, 1.8, 6.4);
      r.draw('thinTorus', '#ffd86b', { alpha: opacity, emissive: 0.72, roughness: 0.16 });
      s.pop();
      s.push().translate(0, 10.2, 0).rotateY(-t * 3.2 - atk * 4).scale(5.0 + atk * 1.5);
      r.draw('star3d', '#ffe46b', { alpha: opacity, emissive: 0.96, roughness: 0.12 });
      s.pop();
      s.pop();
    } else if (variant === 'rogue') {
      // R031 + v107: Twin Sculpted `crescent3d` Star-Fang Crystal Blades with Guard Gale-Bells & Pommel Rings
      s.push().translate(side * 1.4, -5.0, 4.8).rotateX((side > 0 ? 1.25 : -1.15) + atk * (side > 0 ? 0.58 : -0.52));
      s.push().translate(0, -3.2, 0).rotateX(HALF_PI).scale(1.85, 0.75, 1.85);
      r.draw('thinTorus', '#9ef6ff', { alpha: opacity * 0.86, emissive: 0.88 });
      s.pop();
      s.push().translate(0, 0.6, 0).rotateZ(HALF_PI).scale(3.8, 3.6, 2.2);
      r.draw('crescent3d', '#ffd470', goldMat);
      s.pop();
      s.push().translate(0, -1.8, 0.4).scale(1.55, 1.25, 1.55);
      r.draw('bellDome', '#ffd86b', { alpha: opacity * 0.92, roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(0, -0.4, 0.8).scale(2.1);
      r.draw('star3d', '#9ef6ff', { alpha: opacity, emissive: 0.88 });
      s.pop();
      s.push().translate(side * 2.8, 1.2, 0.5).rotateZ(side * -0.32).scale(side * 3.4, 1.8, 1.1);
      r.draw('wing', '#9ef6ff', { alpha: opacity * 0.92, roughness: 0.16, emissive: 0.74 });
      s.pop();
      s.push().translate(0, 6.4, 0).scale(2.3, 10.8, 1.25);
      r.draw('crystalSpire', '#eaffff', { alpha: opacity, emissive: 0.68, roughness: 0.10, aniso: 0.9 });
      s.pop();
      s.pop();
    } else if (variant === 'paladin') {
      if (side === -1) {
        // Left-arm 3D Royal Sun-Cross Kite Shield
        s.push().translate(-3.4, -4.6, 5.4).rotateY(-0.35);
        s.push().scale(6.8, 9.2, 1.8);
        r.draw('softBox', '#2b5cb8', { alpha: opacity, roughness: 0.24, emissive: 0.34, rim: 0.62, rimColor: '#dff2ff' });
        s.pop();
        s.push().scale(7.4, 9.8, 1.2);
        r.draw('softBox', '#ffd86b', { alpha: opacity * 0.42, roughness: 0.16, emissive: 0.52 });
        s.pop();
        s.push().translate(0, 0.5, 1.4).scale(3.1);
        r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.94 });
        s.pop();
        s.pop();
      } else {
        // Right-arm Gilded Cathedral War-Hammer
        s.push().translate(1.8, -5.0, 4.8).rotateX(0.92 + atk * 0.42);
        s.push().scale(1.6, 16.4, 1.6);
        r.draw('cylinder', '#fff2d6', skinMat);
        s.pop();
        s.push().translate(0, 9.6, 0).scale(5.6, 4.0, 3.8);
        r.draw('softBox', '#ffd468', goldMat);
        s.pop();
        s.push().translate(0, 12.2, 0).scale(3.2);
        r.draw('star3d', '#9ee8ff', { alpha: opacity, emissive: 0.95 });
        s.pop();
        s.pop();
      }
    } else if (variant === 'corsair') {
      // Twin Royal Flintlock Star-Blasters in both hands!
      s.push().translate(side * 1.6, -5.0, 5.2).rotateX(1.18 + atk * 0.36);
      s.push().scale(1.9, 5.2, 2.6);
      r.draw('softBox', '#8c3b2b', cloakMat);
      s.pop();
      s.push().translate(0, 4.8, 0.4).scale(1.75, 7.6, 1.75);
      r.draw('cylinder', '#ffd458', goldMat);
      s.pop();
      s.push().translate(0, 8.8, 0.4).scale(2.4, 1.6, 2.4);
      r.draw('bellDome', '#ffe694', goldMat);
      s.pop();
      s.push().translate(0, 10.2, 0.4).rotateY(t * 4 * side).scale(2.2 + atk * 1.3);
      r.draw('star3d', '#ff944d', { alpha: opacity, emissive: 0.96 });
      s.pop();
      s.pop();
    } else if (variant === 'archon' && side === 1) {
      // Nine-Heavens Thunder Halberd (`九霄雷戟`)
      s.push().translate(1.8, -5.0, 4.8).rotateX(0.88 + atk * 0.42);
      s.push().scale(1.5, 18.8, 1.5);
      r.draw('taperCyl', '#ffe284', goldMat);
      s.pop();
      for (const bSide of [-1, 1]) {
        s.push().translate(bSide * 3.2, 9.6, 0).rotateZ(bSide * HALF_PI).scale(4.4, 4.4, 1.6);
        r.draw('crescent3d', '#9ef6ff', { alpha: opacity, emissive: 0.92, roughness: 0.12 });
        s.pop();
      }
      s.push().translate(0, 13.4, 0).scale(2.3, 9.2, 1.5);
      r.draw('crystalSpire', '#fff8d6', { alpha: opacity, emissive: 0.96, roughness: 0.08 });
      s.pop();
      s.pop();
    } else if (variant === 'seraph') {
      if (side === 1) {
        // Dawnbreak Six-Winged Holy Greatsword
        s.push().translate(1.8, -5.0, 4.8).rotateX(0.92 + atk * 0.45);
        s.push().scale(1.5, 6.4, 1.5);
        r.draw('cylinder', '#ffd86b', goldMat);
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 3.8, 3.2, 0).rotateZ(wSide * -0.26).scale(wSide * 4.6, 2.4, 1.3);
          r.draw('wing', '#fff8e2', { alpha: opacity, emissive: 0.86 });
          s.pop();
        }
        s.push().translate(0, 12.2, 0).scale(2.9, 15.6, 1.4);
        r.draw('crystalSpire', '#fffdf0', { alpha: opacity, emissive: 0.94, roughness: 0.08, aniso: 0.95 });
        s.pop();
        s.pop();
      } else {
        // Floating Solar Sanctuary Orb in Left Hand
        s.push().translate(-1.8, -4.5, 6.8);
        s.push().rotateY(t * 3.2).rotateX(0.45).scale(4.4, 1.1, 4.4);
        r.draw('thinTorus', '#ffe688', { alpha: opacity * 0.9, emissive: 0.92 });
        s.pop();
        s.push().scale(2.8);
        r.draw('star3d', '#9ef8e2', { alpha: opacity, emissive: 0.98 });
        s.pop();
        s.pop();
      }
    } else if (variant === 'sovereign') {
      if (side === 1) {
        // Supreme Galaxy Dragon-Emperor Glaive Scepter
        s.push().translate(2.0, -5.0, 5.0).rotateX(0.86 + atk * 0.44);
        s.push().scale(1.65, 19.6, 1.65);
        r.draw('taperCyl', '#ffd452', goldMat);
        s.pop();
        s.push().translate(0, 10.6, 0).rotateZ(t * 2.8).scale(7.6, 7.6, 0.85);
        r.draw('gear3d', '#ffe484', { alpha: opacity * 0.82, emissive: 0.92, depthWrite: false });
        s.pop();
        s.push().translate(0, 10.8, 0).rotateZ(HALF_PI).scale(5.6, 5.6, 2.2);
        r.draw('crescent3d', '#ffd452', goldMat);
        s.pop();
        s.push().translate(0, 15.2, 0).scale(2.8, 11.4, 1.6);
        r.draw('crystalSpire', '#aef8ff', { alpha: opacity, emissive: 0.96, roughness: 0.08, aniso: 1.0 });
        s.pop();
        s.push().translate(0, 11.2, 1.2).rotateY(t * 3.6).scale(4.2);
        r.draw('star3d', '#fff8d6', { alpha: opacity, emissive: 0.98 });
        s.pop();
        s.pop();
      } else {
        // Left-Hand Miniature Spinning Galaxy Armillary Sphere
        s.push().translate(-2.0, -4.6, 7.2);
        s.push().rotateX(t * 2.6).scale(5.2, 1.2, 5.2);
        r.draw('thinTorus', '#ffd452', { alpha: opacity * 0.92, emissive: 0.92 });
        s.pop();
        s.push().rotateY(t * 3.1).rotateX(HALF_PI).scale(4.2, 1.1, 4.2);
        r.draw('thinTorus', '#7ee8ff', { alpha: opacity * 0.88, emissive: 0.94 });
        s.pop();
        s.push().scale(2.6);
        r.draw('star3d', '#fff6d8', { alpha: opacity, emissive: 0.99 });
        s.pop();
        s.pop();
      }
    } else if (variant === 'xiyin' && side === 1) {
      // 冬鲸娘·汐音：雪鲸潮汐冰晶法杖
      s.push().translate(1.8, -5.0, 4.8).rotateX(0.90 + atk * 0.40);
      s.push().scale(1.45, 17.5, 1.45);
      r.draw('taperCyl', '#eef8ff', skinMat);
      s.pop();
      s.push().translate(0, 10.5, 0).rotateZ(HALF_PI).scale(4.8, 4.8, 1.8);
      r.draw('crescent3d', '#56b4ff', { alpha: opacity, emissive: 0.90 });
      s.pop();
      s.push().translate(0, 11.2, 0).rotateY(t * 3.4).scale(4.2 + atk * 1.2);
      r.draw('star3d', '#ffffff', { alpha: opacity, emissive: 0.98 });
      s.pop();
      s.pop();
    } else if (variant === 'linxue') {
      // 灵鹿姬·凛雪：左手擎霜林极光冰晶长弓、右手拉弦蓄力释放冰晶箭矢的真实弓手联动姿态
      if (side === -1) {
        s.push().translate(-1.2, -4.6, 5.8).rotateX(0.32 + atkWave * 0.25).rotateY(0.18);
        s.push().rotateZ(HALF_PI).scale(8.4 + atkWave * 0.8, 10.8 - atkWave * 0.9, 1.85);
        r.draw('crescent3d', '#64f0c8', { alpha: opacity, roughness: 0.10, emissive: 0.86, rim: 0.88, rimColor: '#e8fff6' });
        s.pop();
        s.push().translate(0, 0, 2.0 - atkWave * 3.4).rotateX(HALF_PI).scale(1.35, 11.8, 1.35);
        r.draw('crystalSpire', '#ffffff', { alpha: opacity, emissive: 0.96 });
        s.pop();
        s.push().translate(0, 0, 7.6 - atkWave * 3.2).rotateZ(t * 4.5).scale(2.1 + atkWave * 1.1);
        r.draw('star3d', '#a8fff0', { alpha: opacity, emissive: 0.98 });
        s.pop();
        s.pop();
      } else {
        s.push().translate(1.0, -4.4, 3.6 - atkWave * 2.2).scale(1.9 + atkWave * 0.9);
        r.draw('star3d', '#9ef8e2', { alpha: opacity * (0.65 + atkWave * 0.35), emissive: 0.96 });
        s.pop();
      }
    } else if (variant === 'miaoxing') {
      // 灵猫娘·喵星：右手悬浮虹彩四芒星核，左手摇响金星铃
      if (side === 1) {
        s.push().translate(1.8, -4.6, 7.0);
        s.push().rotateY(t * 3.8).scale(4.6 + atk * 1.2);
        r.draw('star3d', '#76e8ff', { alpha: opacity, emissive: 0.98 });
        s.pop();
        s.push().rotateX(t * 2.8).scale(5.6, 1.2, 5.6);
        r.draw('thinTorus', '#ff8598', { alpha: opacity * 0.9, emissive: 0.94 });
        s.pop();
        s.pop();
      } else {
        s.push().translate(-1.8, -4.8, 6.2).scale(2.4, 2.2, 2.4);
        r.draw('bellDome', '#ffe268', goldMat);
        s.pop();
      }
    } else if (variant === 'yaohua' && side === 1) {
      // 金葵姬·曜华：金葵曜阳皇家权杖
      s.push().translate(2.0, -5.0, 5.0).rotateX(0.86 + atk * 0.42);
      s.push().scale(1.6, 19.2, 1.6);
      r.draw('taperCyl', '#ffd166', goldMat);
      s.pop();
      s.push().translate(0, 11.2, 0).rotateZ(t * 2.6).scale(6.8, 6.8, 1.1);
      r.draw('gear3d', '#ff8811', { alpha: opacity, emissive: 0.92 });
      s.pop();
      s.push().translate(0, 11.6, 0.8).rotateY(t * 3.6).scale(4.5 + atk * 1.2);
      r.draw('star3d', '#fff6d6', { alpha: opacity, emissive: 0.99 });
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

  if (atk > 0.06) {
    const arcScale = 7.5 + (1 - atk) * 4.5;
    const waveCol = variant === 'witch' ? '#8ef7dc' : variant === 'rogue' ? '#96f0ff' : '#ffe680';
    s.push().translate(variant === 'rogue' ? 0 : 2.5, 16.5, 14.5).rotateX(Math.PI * 0.12).rotateZ((1 - atk) * 1.4);
    s.push().translate(0, 0, 1.5).rotateX(HALF_PI).scale(arcScale * 0.78, 1.2, arcScale * 0.78);
    r.draw('thinTorus', waveCol, { alpha: opacity * atk * 0.47, emissive: 0.84, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI).scale(arcScale * 0.66, 0.8, arcScale * 0.66);
    r.draw('ringedDisc', waveCol, { alpha: opacity * atk * 0.25, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    if (variant === 'rogue') {
      // Crossed twin `crescent3d` Glacial-Cyan X-slash blades for Rogue!
      for (const xSide of [-1, 1]) {
        s.push().rotateZ(xSide * 0.62).scale(arcScale * 0.84, arcScale * 0.84, 3.4);
        r.draw('crescent3d', xSide > 0 ? '#dffcff' : '#96f0ff', { alpha: opacity * atk * 0.80, emissive: 0.98, depthWrite: false });
        s.pop();
      }
    } else if (variant === 'witch') {
      // Counter-rotating Arcane Mandala `gear3d` + 3 orbiting crystal-aqua `star3d` runes for Witch!
      s.push().rotateZ(-t * 3.8).scale(arcScale * 0.56, arcScale * 0.56, 0.65);
      r.draw('gear3d', '#ffe494', { alpha: opacity * atk * 0.72, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().scale(arcScale * 0.76, arcScale * 0.76, 3.2);
      r.draw('crescent3d', '#dffef4', { alpha: opacity * atk * 0.74, emissive: 0.98, depthWrite: false });
      s.pop();
      for (let ri = 0; ri < 3; ri++) {
        const ra = t * 4.2 + (ri / 3) * TAU;
        s.push().translate(Math.cos(ra) * arcScale * 0.74, Math.sin(ra) * arcScale * 0.74, 0.8).scale(1.85 + atk * 0.7);
        r.draw('star3d', '#8ef7dc', { alpha: opacity * atk * 0.92, emissive: 0.98, depthWrite: false });
        s.pop();
      }
    } else {
      // Royal Sun-Crest `gear3d` seal + Golden `crescent3d` slash wave for Bone!
      s.push().rotateZ(t * 3.4).scale(arcScale * 0.52, arcScale * 0.52, 0.65);
      r.draw('gear3d', '#ffd468', { alpha: opacity * atk * 0.72, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().scale(arcScale * 0.78, arcScale * 0.78, 3.6);
      r.draw('crescent3d', '#fff8dc', { alpha: opacity * atk * 0.76, emissive: 0.98, depthWrite: false });
      s.pop();
    }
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
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#ffe688', { alpha: 0.01, emissive: 0.96, doubleSided: true, depthWrite: false });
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

  // 4. 头部与表情系统（随上身反向稳态补偿 headStabYaw，眼神始终自然盯向前方目标；严格 1 head）
  const headTiltZ = reducedMotion ? 0 : (Math.sin(t * 2.1) * 0.036 - bank * 0.32);
  // 俯视镜头下略抬头，避免帽檐遮眼；展台沿用平视，冲刺时随身体自然前倾。
  const headNodX = (hurt > 0.08 ? -0.14 : atkWave * 0.06 - burst * 0.08) - (dashing ? 0 : gazeLift);
  const hairTrailX = dashing ? 0.42 : (move * 0.18);
  s.push().translate(0, 32.2, 1.6).rotateY(headStabYaw).rotateZ(headTiltZ).rotateX(headNodX);
  s.push().scale(17.6, 16.4, 16.6);
  r.draw('head', faceCream, skinMat);
  s.pop();

  const heroBlinkSeed = (variant.charCodeAt(0) * 0.67 + variant.length * 0.43);
  const blinkElapsed = t + heroBlinkSeed;
  const blinkCycle = blinkElapsed % 4.5;
  const isDoubleBlinkCycle = (Math.floor(blinkElapsed / 4.5) % 3) === 1;
  const isBlinking = !reducedMotion && atk < 0.25 && burst < 0.10
    && (blinkCycle < 0.105 || (isDoubleBlinkCycle && blinkCycle > 0.205 && blinkCycle < 0.295));
  const gazeShiftX = reducedMotion ? 0 : Math.sin(t * 1.35 + heroBlinkSeed) * 0.22;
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
      // Joyful `^ ^` curved cheer eyes or peaceful natural single/double blink!
      const happyArch = cel > 0.05 || dashing;
      s.push().translate(0, happyArch ? 0.8 : -0.2, 1.35).rotateZ(happyArch ? 0 : Math.PI).rotateX(-HALF_PI).scale(3.8, 1.2, happyArch ? 2.1 : 1.1);
      r.draw('arch', '#2b2038', { alpha: opacity, roughness: 0.3 });
      s.pop();
    } else {
      const eyeIrisCol = variant === 'miaoxing' ? (side < 0 ? '#ff589e' : '#ffae2b') : irisCol;
      const eyeGlowCol = variant === 'miaoxing' ? (side < 0 ? '#ffd0e6' : '#fff0b8') : irisGlowCol;
      s.push().scale(4.55, 5.2, 2.0);
      r.draw('sphere', '#2b2038', { alpha: opacity, roughness: 0.15 });
      s.pop();
      s.push().translate(0.2 + gazeShiftX, -0.3, 1.48).scale(3.3, 3.7, 1.1);
      r.draw('lowSphere', eyeIrisCol, { alpha: opacity, emissive: 0.90, roughness: 0.1 });
      s.pop();
      s.push().translate(0.2 + gazeShiftX, -1.45, 1.82).scale(2.3, 1.4, 0.8);
      r.draw('lowSphere', eyeGlowCol, { alpha: opacity, emissive: 0.94 });
      s.pop();
      s.push().translate(-0.85 + gazeShiftX * 0.65, 1.55, 2.18).scale(1.34 * catchPulse, 1.38 * catchPulse, 0.6);
      r.draw('lowSphere', '#ffffff', { alpha: opacity, emissive: 0.99 });
      s.pop();
      s.push().translate(1.05 + gazeShiftX * 0.5, -1.1, 2.08).scale(0.72, 0.72, 0.5);
      r.draw('lowSphere', '#ffffff', { alpha: opacity, emissive: 0.96 });
      s.pop();
      s.push().translate(0.35 + gazeShiftX * 0.6, 0.25, 2.24).rotateZ(t * 2.2).scale(0.95 * catchPulse, 0.95 * catchPulse, 0.45);
      r.draw('star3d', '#fffdf4', { alpha: opacity, emissive: 0.99 });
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
      r.draw('hairLock', '#bac9fa', hairMat);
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
    s.push().translate(0, 0.4, 0).scale(25.8, 1.8, 25.8);
    r.draw('thinTorus', '#addbed', { alpha: opacity, roughness: 0.27, emissive: 0.42 });
    s.pop();
    s.push().translate(1.6, 13.2, -1).rotateZ(-0.27).scale(13.5, 22.4, 13.5);
    r.draw('cone', '#3d56a0', cloakMat);
    s.pop();
    drawArenaPart(r, 'ringedDisc', '#7dc5e6', { ...silkMat, doubleSided: true },
      0.1, 5.4, -1, 14.1, 2.4, 14.1, -0.14);
    drawArenaPart(r, 'crystalSpire', '#adf7f6', { ...goldMat, emissive: 0.44 },
      2.1, 9.2, -9.6, 2.5, 9, 2.5, -0.3, -0.14);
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
    s.push().translate(0, 2.9, -2.8).scale(18.6, 17.1, 16.8);
    r.draw('sphere', '#49305e', cloakMat);
    s.pop();
    s.push().translate(0, 12.6, 15.8).rotateZ(HALF_PI).scale(3.8, 3.8, 1.4);
    r.draw('crescent3d', '#ffe488', { alpha: opacity, emissive: 0.86, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 14.2, 16.4).rotateZ(t * 2.6).scale(2.1);
    r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.96 });
    s.pop();
    for (const side of [-1, 1]) {
      const cowlSway = reducedMotion ? 0 : Math.sin(t * (walking ? 8.2 : 3.2) + side * 1.2) * (walking ? 0.13 : 0.06);
      const dashFold = dashing ? -0.36 : 0;
      s.push().translate(side * 10.3, 13.9, -3.4).rotateX(-0.42 + dashFold).rotateZ(side * (-0.64 + cowlSway));
      s.push().scale(4.8, 10.0, 2.8);
      r.draw('wing', '#9b75ba', silkMat);
      s.pop();
      s.push().translate(0, -0.8, 1.55).scale(2.5, 7.6, 1.8);
      r.draw('wing', '#dac4ef', { alpha: opacity, roughness: 0.4 });
      s.pop();
      s.push().translate(0, 3.6, 0.3).rotateZ(side * 0.16).scale(3.6, 0.95, 3.1);
      r.draw('thinTorus', '#ffe07d', goldMat);
      s.pop();
      s.push().translate(side * 2.6, 3.8, 1.9).rotateZ(t * 2.8 * side).scale(1.65);
      r.draw('star3d', '#fff4c2', { alpha: opacity, emissive: 0.92 });
      s.pop();
      // Harmonized champagne-gold ear-bow ribbon + lunar clasp + gale ear-bell & winglet at base of bunny ear!
      s.push().translate(side * 1.8, -6.4, 2.7).rotateZ(HALF_PI).scale(1.85, 1.85, 0.75);
      r.draw('crescent3d', '#ffe8a4', { alpha: opacity * 0.94, roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(side * 1.8, -8.2, 2.4).rotateZ(side * -0.25).scale(2.35, 2.35, 1.5);
      r.draw('heart3d', '#ffe082', { alpha: opacity, emissive: 0.62 });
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
      r.draw('hairLock', si === 0 ? '#d69c73' : '#b58ecd', silkMat);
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
  } else if (variant === 'paladin') {
    // 精锐 (580): Gilded Knight Crest Helm + Sweeping Royal Plume seated atop skull (y = 16.0)
    s.push().translate(0, 15.8, 0.4).scale(14.6, 7.8, 15.0);
    r.draw('bellDome', '#ffd875', goldMat);
    s.pop();
    s.push().translate(0, 13.6, 0.4).scale(14.8, 1.8, 15.2);
    r.draw('torus', '#fff4c2', goldMat);
    s.pop();
    s.push().translate(0, 13.2, 13.2).scale(11.0, 4.0, 3.0);
    r.draw('gothicArch', '#fff2be', goldMat);
    s.pop();
    s.push().translate(0, 24.8, -1.2).rotateX(-0.28).scale(4.2, 12.6, 9.5);
    r.draw('wing', '#ff5c77', { alpha: opacity, roughness: 0.26, emissive: 0.62 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 15.2, 14.4, 2.0).rotateZ(side * -0.26).scale(side * 5.8, 3.2, 1.5);
      r.draw('wing', '#fff6de', { alpha: opacity, emissive: 0.86 });
      s.pop();
    }
  } else if (variant === 'corsair') {
    // 史诗 (980): Royal Crimson & Gold Admiral Bicorne Pirate Captain Hat + Sweeping Plume!
    s.push().translate(0, 15.8, 0.4);
    s.push().scale(13.2, 7.6, 12.8);
    r.draw('bellDome', '#c42b3c', { alpha: opacity, roughness: 0.28, emissive: 0.30, rim: 0.65, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(0, 2.6, 1.6).rotateX(0.16).rotateZ(HALF_PI).scale(12.6, 25.5, 6.8);
    r.draw('crescent3d', '#a82034', { alpha: opacity, roughness: 0.26, emissive: 0.28, rim: 0.72, rimColor: '#ffe48a' });
    s.pop();
    s.push().translate(0, -1.2, 0).scale(14.8, 2.2, 14.2);
    r.draw('torus', '#ffd458', goldMat);
    s.pop();
    s.push().translate(0, 4.4, 11.8).scale(4.2);
    r.draw('star3d', '#ffe268', { alpha: opacity, emissive: 0.96 });
    s.pop();
    s.push().translate(13.2, 9.6, -1.5).rotateZ(-0.42).scale(8.4, 4.4, 2.0);
    r.draw('wing', '#fff4be', { alpha: opacity, emissive: 0.84 });
    s.pop();
    s.pop();
  } else if (variant === 'archon') {
    // 传说 (1680): Celestial Thunder-God Tiara + Tall Golden-Cyan Dragon-Lightning Horns
    s.push().translate(0, 16.4, 0.8);
    s.push().scale(11.2, 6.2, 11.2);
    r.draw('taperCyl', '#ffc848', goldMat);
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 10.6, 7.6, 2.0).rotateZ(side * -0.34).rotateX(0.16).scale(3.0, 13.8, 2.6);
      r.draw('crystalSpire', '#9ef6ff', { alpha: opacity, roughness: 0.08, emissive: 0.94, aniso: 0.95 });
      s.pop();
      s.push().translate(side * 13.4, 3.6, 1.6).rotateZ(side * -0.24).scale(side * 5.4, 2.8, 1.4);
      r.draw('wing', '#ffe894', { alpha: opacity, emissive: 0.88 });
      s.pop();
    }
    s.push().translate(0, 5.6, 10.6).rotateZ(t * 3.0).scale(4.0);
    r.draw('star3d', '#fff8d6', { alpha: opacity, emissive: 0.98 });
    s.pop();
    s.pop();
  } else if (variant === 'seraph') {
    // 神话 (2680): Seraphic Winged Diadem + Triple Floating Concentric Solar Halos high above crown!
    s.push().translate(0, 16.4, 0.8);
    s.push().scale(11.0, 5.8, 11.0);
    r.draw('taperCyl', '#ffe484', goldMat);
    s.pop();
    for (let ci = 0; ci < 5; ci++) {
      const ca = (ci / 5) * TAU;
      s.push().translate(Math.sin(ca) * 9.2, 4.8, Math.cos(ca) * 9.2).scale(2.2, 6.2, 2.2);
      r.draw('crystalSpire', '#fff8d6', goldMat);
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.8, 4.2, 2.0).rotateZ(side * -0.22).scale(side * 7.8, 4.0, 1.6);
      r.draw('wing', '#fffdf2', { alpha: opacity, emissive: 0.92 });
      s.pop();
    }
    s.push().translate(0, 13.2, -1.0);
    s.push().rotateX(HALF_PI + 0.18).rotateZ(t * 1.8).scale(15.2, 1.5, 15.2);
    r.draw('thinTorus', '#fff2a2', { alpha: opacity * 0.95, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI - 0.22).rotateZ(-t * 2.2).scale(11.2, 1.3, 11.2);
    r.draw('thinTorus', '#9ef8e2', { alpha: opacity * 0.90, emissive: 0.95, depthWrite: false });
    s.pop();
    s.push().translate(0, 3.8, 0).rotateY(t * 3.4).scale(3.8);
    r.draw('star3d', '#ffffff', { alpha: opacity, emissive: 0.99 });
    s.pop();
    s.pop();
    s.pop();
  } else if (variant === 'sovereign') {
    // 至尊 (4280): Supreme Imperial Dragon-Emperor Crown + Grand Sweeping Golden Dragon Antlers + Mandate Halo!
    s.push().translate(0, 16.6, 0.8);
    s.push().scale(11.8, 7.2, 11.8);
    r.draw('taperCyl', '#ffd452', goldMat);
    s.pop();
    s.push().translate(0, -2.4, 0).scale(12.8, 2.0, 12.8);
    r.draw('torus', '#fff2b2', goldMat);
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.4, 8.2, 1.8).rotateZ(side * -0.44).scale(6.8, 10.2, 2.6);
      r.draw('crescent3d', '#ffd868', goldMat);
      s.pop();
      s.push().translate(side * 16.4, 14.8, 1.6).rotateZ(side * -0.26).scale(2.6, 10.2, 2.2);
      r.draw('crystalSpire', '#aef8ff', { alpha: opacity, roughness: 0.08, emissive: 0.96 });
      s.pop();
      s.push().translate(side * 14.0, 3.8, 2.4).rotateZ(side * -0.20).scale(side * 6.8, 3.6, 1.5);
      r.draw('wing', '#fff6d8', { alpha: opacity, emissive: 0.92 });
      s.pop();
    }
    s.push().translate(0, 13.8, -0.6).rotateX(HALF_PI).rotateZ(t * 2.0).scale(16.2, 1.4, 16.2);
    r.draw('ringedDisc', '#ffe684', { alpha: opacity * 0.68, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 16.2, -0.6).rotateY(t * 3.6).scale(4.4);
    r.draw('star3d', '#fffbe6', { alpha: opacity, emissive: 0.99 });
    s.pop();
    s.push().translate(0, 2.4, 11.6).scale(4.0);
    r.draw('star3d', '#9ef6ff', { alpha: opacity, emissive: 0.98 });
    s.pop();
    s.pop();
  } else if (variant === 'xiyin') {
    // 神姬 (5880): 冬鲸娘·汐音 — 宝石蓝大波浪长发（物理滞后飘动）+ 弹跳呆毛 + 鲸鳍双耳 + 深蓝白绒睡帽
    const hairWave = reducedMotion ? 0 : Math.sin(t * 4.4 - 0.6) * (0.09 + move * 0.12);
    s.push().translate(0, 4.2, -2.6).scale(18.6, 16.4, 16.8);
    r.draw('sphere', '#2466d8', hairMat);
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 14.5, -3.5, 1.0).rotateX(hairTrailX).rotateZ(side * (0.20 + hairWave * side)).scale(4.6, 18.8, 4.4);
      r.draw('hairLock', '#2b82f6', hairMat);
      s.pop();
      const finFlap = reducedMotion ? 0 : Math.sin(t * 5.2 + side) * (0.10 + move * 0.08);
      s.push().translate(side * 16.6, 3.2, 2.2).rotateZ(side * (-0.18 + finFlap)).scale(side * 7.8, 3.6, 1.8);
      r.draw('wing', '#253d80', silkMat);
      s.pop();
    }
    for (const bx of [-7.5, -2.5, 2.5, 7.5]) {
      s.push().translate(bx, 9.6, 13.8).rotateX(-0.25).scale(3.2, 6.8, 2.2);
      r.draw('hairLock', '#2870e8', hairMat);
      s.pop();
    }
    s.push().translate(-3.5, 20.5, 2.0).rotateZ(0.45 + hairWave * 1.4).scale(4.2, 5.2, 1.2);
    r.draw('crescent3d', '#2b82f6', hairMat);
    s.pop();
    s.push().translate(1.5, 14.2, 0.5).rotateZ(-0.28 + hairWave * 0.25);
    s.push().scale(14.8, 2.4, 14.8);
    r.draw('torus', '#ffffff', { alpha: opacity, roughness: 0.36, emissive: 0.06, rim: 0.62 });
    s.pop();
    s.push().translate(2.4, 7.5, -1.0).rotateZ(-0.38).scale(11.6, 15.5, 11.6);
    r.draw('cone', '#1f3678', silkMat);
    s.pop();
    s.push().translate(10.5, 11.5, -1.5).scale(4.0);
    r.draw('sphere', '#ffffff', { alpha: opacity, roughness: 0.36, emissive: 0.08, rim: 0.66 });
    s.pop();
    s.push().translate(0.5, 5.5, 10.6).scale(2.8);
    r.draw('star3d', '#ffd166', { alpha: opacity, emissive: 0.95 });
    s.pop();
    s.pop();
  } else if (variant === 'linxue') {
    // 神姬 (6880): 灵鹿姬·凛雪 — 银白渐变薄荷绿飘动长发 + 冰蓝剔透灵鹿双角 + 薄荷白绒冬帽
    const hairWave = reducedMotion ? 0 : Math.sin(t * 4.2 - 0.5) * (0.08 + move * 0.12);
    s.push().translate(0, 4.0, -2.6).scale(18.6, 16.4, 16.8);
    r.draw('sphere', '#e4edf2', hairMat);
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 14.4, -4.2, 1.2).rotateX(hairTrailX).rotateZ(side * (0.18 + hairWave * side)).scale(4.4, 19.4, 4.2);
      r.draw('hairLock', '#7ee6c4', hairMat);
      s.pop();
      s.push().translate(side * 10.6, 19.8, 2.4).rotateZ(side * -0.32).scale(2.5, 11.8, 2.4);
      r.draw('crystalSpire', '#9fe8ff', { alpha: opacity, roughness: 0.08, emissive: 0.72, rim: 0.92, rimColor: '#e8fff6' });
      s.pop();
      s.push().translate(side * 13.4, 21.5, 2.4).rotateZ(side * -0.72).scale(1.6, 6.2, 1.6);
      r.draw('crystalSpire', '#c8f6ff', { alpha: opacity, roughness: 0.08, emissive: 0.78, rim: 0.92 });
      s.pop();
    }
    for (const bx of [-7.2, -2.4, 2.4, 7.2]) {
      s.push().translate(bx, 9.8, 13.8).rotateX(-0.24).scale(3.1, 6.6, 2.2);
      r.draw('hairLock', '#edf4f8', hairMat);
      s.pop();
    }
    s.push().translate(-1.2, 14.4, 0.4).rotateZ(0.22 + hairWave * 0.25);
    s.push().scale(14.2, 2.2, 14.2);
    r.draw('torus', '#ffffff', { alpha: opacity, roughness: 0.36, emissive: 0.06, rim: 0.62 });
    s.pop();
    s.push().translate(-1.8, 6.8, -0.8).rotateZ(0.32).scale(11.2, 13.8, 11.2);
    r.draw('cone', '#7ad4b8', silkMat);
    s.pop();
    s.push().translate(-9.8, 10.2, -1.2).scale(3.8);
    r.draw('sphere', '#ffffff', { alpha: opacity, roughness: 0.36, emissive: 0.08, rim: 0.66 });
    s.pop();
    s.pop();
  } else if (variant === 'miaoxing') {
    // 神姬 (7880): 灵猫娘·喵星 — 薰衣草紫粉双丸子弹性卷发 + 灵动抽耳萌猫耳 + 圣诞小红帽 + 虹彩四芒星发卡
    const hairWave = reducedMotion ? 0 : Math.sin(t * 4.8 - 0.6) * (0.10 + move * 0.14);
    s.push().translate(0, 4.2, -2.6).scale(18.8, 16.6, 17.0);
    r.draw('sphere', '#8c66f6', hairMat);
    s.pop();
    for (const side of [-1, 1]) {
      const earTwitch = reducedMotion ? 0 : (Math.pow(Math.max(0, Math.sin(t * 3.1 + side * 2.4)), 14) * 0.32 + Math.sin(t * 5.2 + side) * 0.06);
      s.push().translate(side * 16.8, 8.6 + Math.abs(hairWave) * 2.0, -0.5).scale(5.6, 5.6, 5.6);
      r.draw('sphere', '#966ef8', hairMat);
      s.pop();
      s.push().translate(side * 15.2, -4.5, 1.0).rotateX(hairTrailX).rotateZ(side * (0.22 + hairWave * side)).scale(4.8, 19.0, 4.6);
      r.draw('hairLock', '#e680f4', hairMat);
      s.pop();
      s.push().translate(side * 10.2, 18.2, 1.8).rotateZ(side * (-0.24 - earTwitch));
      s.push().scale(4.6, 8.8, 3.6);
      r.draw('cone', '#8c66f6', hairMat);
      s.pop();
      s.push().translate(0, -0.6, 1.4).scale(2.6, 5.6, 1.8);
      r.draw('cone', '#ffd9ec', { alpha: opacity, roughness: 0.36, emissive: 0.08 });
      s.pop();
      s.pop();
    }
    for (const bx of [-7.4, -2.5, 2.5, 7.4]) {
      s.push().translate(bx, 9.8, 13.9).rotateX(-0.24).scale(3.2, 6.8, 2.2);
      r.draw('hairLock', '#9872fa', hairMat);
      s.pop();
    }
    s.push().translate(-7.8, 18.8, 2.2).rotateZ(0.36 + hairWave * 0.3);
    s.push().scale(5.4, 1.2, 5.4);
    r.draw('torus', '#ffffff', { alpha: opacity, roughness: 0.36, emissive: 0.06 });
    s.pop();
    s.push().translate(0, 4.2, 0).scale(4.8, 7.6, 4.8);
    r.draw('cone', '#d62440', silkMat);
    s.pop();
    s.push().translate(-2.4, 7.8, 0).scale(2.1);
    r.draw('sphere', '#ffffff', { alpha: opacity, roughness: 0.36, emissive: 0.08 });
    s.pop();
    s.pop();
    s.push().translate(11.4, 12.6, 11.8).rotateZ(0.25 + t * 0.6).scale(4.4);
    r.draw('star3d', '#76e8ff', { alpha: opacity, emissive: 0.98 });
    s.pop();
  } else if (variant === 'yaohua') {
    // 神姬 (8880): 金葵姬·曜华 — 落日暖橙瀑布大波浪动态长发 + 黄金向日葵发饰与飘动黑金缎带
    const hairWave = reducedMotion ? 0 : Math.sin(t * 4.0 - 0.7) * (0.10 + move * 0.14);
    s.push().translate(0, 4.4, -2.8).scale(19.2, 17.0, 17.4);
    r.draw('sphere', '#e86820', hairMat);
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 15.6, -5.2, 0.8).rotateX(hairTrailX * 1.15).rotateZ(side * (0.24 + hairWave * side)).scale(5.2, 21.8, 4.8);
      r.draw('hairLock', '#f68a32', hairMat);
      s.pop();
    }
    for (const bx of [-7.5, -2.5, 2.5, 7.5]) {
      s.push().translate(bx, 10.0, 13.8).rotateX(-0.24).scale(3.2, 6.8, 2.2);
      r.draw('hairLock', '#ee7424', hairMat);
      s.pop();
    }
    s.push().translate(12.2, 13.4, 9.6).rotateZ(-0.22);
    s.push().scale(4.8);
    r.draw('star3d', '#ff9f1c', { alpha: opacity, emissive: 0.94 });
    s.pop();
    s.push().translate(0, 0, 1.2).scale(2.0);
    r.draw('sphere', '#ffd166', goldMat);
    s.pop();
    s.push().translate(1.8, -5.5, -1.0).rotateX(hairTrailX).rotateZ(-0.25 + hairWave * 1.4).scale(2.2, 7.8, 1.4);
    r.draw('hairLock', '#1e1620', { alpha: opacity, roughness: 0.28, emissive: 0.04, rim: 0.72, rimColor: '#ffd166' });
    s.pop();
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
    s.push().translate(0, 1.2, 0).scale(8.3, 5.6, 8.3);
    r.draw('bellDome', '#a83151', cloakMat);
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
    s.push().translate(0, -2.2, 0).scale(11.8, 2.1, 11.8);
    r.draw('torus', '#ffe89c', goldMat);
    s.pop();
    s.push().scale(10.2, 5.4, 10.2);
    r.draw('taperCyl', '#db944f', goldMat);
    s.pop();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      s.push().translate(Math.sin(a) * 8.7, 4.3, Math.cos(a) * 8.7).rotateY(a).scale(3.3, 7.8, 2.2);
      r.draw('crystalSpire', '#ffdc78', goldMat);
      s.pop();
      s.push().translate(Math.sin(a) * 8.7, 7.6, Math.cos(a) * 8.7).scale(1.35);
      r.draw('lowSphere', i % 2 === 0 ? '#fff5d6' : '#ff7ea8', { alpha: opacity, emissive: 0.84 });
      s.pop();
    }
    s.push().translate(0, 0.9, 9.5).scale(3.0, 3.0, 1.9);
    r.draw('heart3d', '#ff6e9c', { alpha: opacity, emissive: 0.88 });
    s.pop();
    s.pop();
  }

  // 等级飞升头冠星曜：Lv.5+ 环首伴星，Lv.15+ 四曜帝星，Lv.20+ 六曜星神金冕（0 gem, 0 extra head）
  const lvl = Math.max(1, Math.floor(finite(heroLevel, 1)));
  if (lvl >= 5) {
    const starCount = lvl >= 20 ? 6 : lvl >= 15 ? 4 : 2;
    for (let si = 0; si < starCount; si++) {
      const sa = t * 2.2 + (si / starCount) * TAU;
      s.push().translate(Math.cos(sa) * 15.8, 12.2 + Math.sin(sa * 2) * 1.4, Math.sin(sa) * 15.8).rotateY(t * 3.4).scale(lvl >= 20 ? 2.4 : 2.15);
      r.draw('star3d', si % 2 === 0 ? '#ffe885' : '#9ef6ff', { alpha: opacity * 0.94, emissive: 0.96 });
      s.pop();
    }
  }

  s.pop(); // head

  // 等级飞升背饰神环：Lv.10+ 护身飞羽绶带，Lv.15+ 天穹日冕环，Lv.20+ 星神四翼圣衣与双轨浑天轮
  if (lvl >= 10) {
    for (const aSide of [-1, 1]) {
      const flutter = reducedMotion ? 0.16 : Math.sin(t * 5.2 + aSide) * 0.18;
      s.push().translate(aSide * 10.6, 17.5, -8.8).rotateY(aSide * (-0.34 - flutter)).rotateZ(aSide * 0.24).scale(aSide * (lvl >= 20 ? 9.4 : 6.8), lvl >= 20 ? 4.6 : 3.4, 1.6);
      r.draw('wing', '#fff4cc', { alpha: opacity * 0.92, emissive: 0.88, roughness: 0.16 });
      s.pop();
      if (lvl >= 20) {
        s.push().translate(aSide * 9.8, 11.8, -9.4).rotateY(aSide * (-0.26 + flutter)).rotateZ(aSide * -0.18).scale(aSide * 7.8, 3.6, 1.4);
        r.draw('wing', '#ffd86b', { alpha: opacity * 0.9, emissive: 0.88, roughness: 0.16 });
        s.pop();
      }
      if (!reducedMotion) {
        s.push().translate(aSide * 12.2, 13.5, -10.4).rotateX(0.55).rotateY(t * 2.6 * aSide).scale(1.85, 9.6, 1.85);
        r.draw('twistedRibbon', '#ffe284', { alpha: opacity * 0.66, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
  }
  if (lvl >= 15) {
    s.push().translate(0, 21.5, -10.5).rotateZ(t * 1.5).rotateX(HALF_PI).scale(17.5, 1.6, 17.5);
    r.draw('thinTorus', '#ffd86b', { alpha: opacity * 0.86, emissive: 0.94, depthWrite: false });
    s.pop();
    s.push().translate(0, 21.5, -11.2).rotateX(HALF_PI).rotateY(t * 1.1).scale(15.2, 1.4, 15.2);
    r.draw('ringedDisc', '#ffe89c', { alpha: opacity * 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
  }
  if (lvl >= 20) {
    s.push().translate(0, 21.5, -12.0).rotateX(0.68).rotateY(-t * 1.8).scale(21.2, 1.4, 21.2);
    r.draw('thinTorus', '#7ee8ff', { alpha: opacity * 0.88, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().translate(0, 35.5, -10.5).rotateZ(HALF_PI).scale(5.4, 5.4, 1.4);
    r.draw('crescent3d', '#ffe898', { alpha: opacity * 0.94, emissive: 0.96, depthWrite: false });
    s.pop();
  }

  s.pop(); // torsoCounterYaw
  if (shocked || drenched || chilled || burning) {
    draw3DElementalStatus(r, { shocked, drenched, chilled, burning, radius: 17, height: 34, alpha: opacity }, t, reducedMotion);
  }
  s.pop(); // root
}

/**
 * 为立体双足怪物绘制带椭圆抬膝轨迹与踝关节仰俯的关节化双腿与立体鞋靴（严格 0 head、0 gem）。
 * @param {object} r WebGL 立体渲染器
 * @param {number} gait 连续步态相位（弧度）
 * @param {number} move 移动速度混合权重（0..1）
 * @param {object} opts 站距、靴色、裤色、缩放与材质选项
 */
function drawEnemyLegs(r, gait, move, {
  spreadX = 4.4,
  baseY = 2.6,
  footCol = '#2a334c',
  legCol = '#3b486b',
  rimColor = '#a8dcff',
  strideLen = 4.8,
  liftH = 2.8,
  footScale = 3.2,
  legH = 4.4,
} = {}) {
  const s = r.stack;
  const footMat = { roughness: 0.30, emissive: 0.08, rim: 0.68, rimColor };
  const legMat = { roughness: 0.34, emissive: 0.07, rim: 0.56, rimColor };
  for (const side of [-1, 1]) {
    const ph = gait + (side < 0 ? 0 : Math.PI);
    const sw = Math.sin(ph) * move;
    const lf = Math.max(0, Math.cos(ph)) * move;
    const fz = sw * strideLen;
    const fy = lf * liftH;
    const pitch = move > 0.02 ? (-sw * 0.25 + lf * 0.22) : 0;
    s.push().translate(side * spreadX, baseY + fy, fz).rotateX(pitch);
    if (legH > 0.5) {
      s.push().translate(0, legH * 0.55, -0.3).scale(footScale * 0.68, legH, footScale * 0.72);
      r.draw('taperCyl', legCol, legMat);
      s.pop();
    }
    s.push().scale(footScale, footScale * 0.92, footScale * 1.42);
    r.draw('bootMesh', footCol, footMat);
    s.pop();
    s.pop();
  }
}

/**
 * 为立体怪物绘制随步态对摆与蓄力抬升的关节化双臂（支持常规对摆、忍跑后掠、格斗蓄力与张开挥舞模式；严格 0 head、0 gem）。
 * @param {object} r WebGL 立体渲染器
 * @param {number} gait 连续步态相位（弧度）
 * @param {number} move 移动速度混合权重（0..1）
 * @param {object} opts 肩位、臂色、手色、蓄力系数与姿态模式
 */
function drawEnemyArms(r, gait, move, {
  shoulderX = 10.2,
  shoulderY = 8.4,
  sleeveCol = '#3b486b',
  handCol = '#ffe5d0',
  rimColor = '#a8dcff',
  windup = 0,
  mode = 'swing',
  armLen = 6.8,
  armThick = 2.3,
  onlySide = 0,
} = {}) {
  const s = r.stack;
  const sleeveMat = { roughness: 0.30, emissive: 0.08, rim: 0.68, rimColor };
  const handMat = { roughness: 0.32, emissive: 0.06, rim: 0.52, rimColor };
  const sides = onlySide !== 0 ? [onlySide] : [-1, 1];
  for (const side of sides) {
    const sw = Math.sin(gait + (side > 0 ? 0 : Math.PI)) * move;
    let rx = -sw * 0.52;
    let rz = side * (-0.34 - move * 0.06);
    let az = sw * 3.2;
    if (mode === 'naruto') {
      rx = side < 0 ? 1.12 : (-0.72 - windup * 0.45);
      rz = side * -0.42;
      az = side < 0 ? -3.4 : (3.6 + windup * 2.4);
    } else if (mode === 'guard') {
      rx = -0.68 - windup * 0.42 + sw * 0.25;
      rz = side * (-0.28 + windup * 0.16);
      az = 2.6 + windup * 2.5;
    } else if (mode === 'cheer') {
      rx = -1.15 - windup * 0.55 + Math.sin(gait * 0.9 + side) * 0.22;
      rz = side * -0.58;
      az = 1.6;
    } else if (windup > 0.04) {
      rx -= windup * 0.65;
      az += windup * 2.6;
    }
    s.push().translate(side * shoulderX, shoulderY, az).rotateX(rx).rotateZ(rz);
    s.push().scale(armThick, armLen, armThick);
    r.draw('taperCyl', sleeveCol, sleeveMat);
    s.pop();
    s.push().translate(0, -armLen * 0.56, 0.7).scale(armThick * 1.05);
    r.draw('sphere', handCol, handMat);
    s.pop();
    s.pop();
  }
}

// 已存在的种族 ID 用作存档与战斗查表键，外形来自原创星港生物设定。
const STARPORT_CREATURES = Object.freeze({
  pikamouse: ['firefly', '#32443e', '#b7ee75'],
  snowking: ['jelly', '#39779e', '#7adff2'],
  tmallcat: ['moth', '#433767', '#ec8cc3'],
  jddog: ['shuttle', '#344e71', '#57cdeb'],
  strawpirate: ['crab', '#974b49', '#ea9870'],
  ggbondpig: ['snail', '#774568', '#f08ac9'],
  totorospirit: ['sail', '#2a635b', '#60ddb9'],
  sootsprite: ['sugar', '#a37357', '#f4cf86'],
  squirturtle: ['kettle', '#365c85', '#53d4ed'],
  foxspirit: ['moth', '#593e79', '#d4a5ff'],
  reindeerdoc: ['snail', '#a65957', '#ffa387'],
  monkeyking: ['firefly', '#76533a', '#f4c85d'],
  leafninja: ['sail', '#37637b', '#61dbe0'],
  superqiang: ['crab', '#454d83', '#8796ef'],
  charwyvern: ['moth', '#834046', '#ff965f'],
  nofaceghost: ['jelly', '#503e79', '#a98df5'],
  gengarghost: ['jelly', '#663b76', '#c486f9'],
  calciferflame: ['snail', '#944447', '#ffae67'],
  saiyangoku: ['beacon', '#8f6744', '#ffd265'],
  ultrahero: ['beacon', '#4d6192', '#cdeaff'],
  bullking: ['kettle', '#306356', '#66d9b3'],
  baltanclaw: ['crab', '#426991', '#76aff7'],
  psychicmew: ['moth', '#625486', '#cebcff'],
  dragonkoron: ['eel', '#3e706e', '#67d9bb'],
});

/** 星港精怪共用低面数关节与材质。用翅、触手、甲钳、螺壳等大形区别远距离轮廓。 */
function drawStarportCreature(r, enemy, profile, age, reduced, move, gait, windup, tint) {
  const [shape, shell, accent] = profile;
  const s = r.stack;
  const phase = reduced ? 0 : age * 6.2;
  const groundBased = shape === 'crab' || shape === 'snail' || shape === 'sugar';
  const footfall = reduced ? 0 : Math.sin(gait) * move;
  const altitude = groundBased ? 8.5 + Math.abs(footfall) * 1.6 : 14.5 + Math.sin(phase * 0.48) * 2;
  const size = clamp(finite(enemy.r, 16) / 16, 0.74, 1.26);
  const plating = { roughness: 0.48, subsurface: 0.12, rim: 0.52, rimColor: accent };
  const bright = { roughness: 0.27, rim: 0.6, rimColor: accent, emissive: 0.42 };
  const membrane = { ...bright, doubleSided: true };
  const aperture = { roughness: 0.24, emissive: 0.82 };
  const add = (mesh, color, material, x, y, z, rx, ry, rz, roll, pitch, yaw) =>
    drawArenaPart(r, mesh, color, material, x, y, z, rx, ry, rz, roll, pitch, yaw);

  s.push().translate(0, altitude, 0).rotateX(-windup * 0.14)
    .rotateZ(groundBased ? footfall * 0.08 : Math.sin(phase) * 0.075).scale(size);

  if (enemy.kind === 'pikamouse') {
    // 电鼠方向的原创星港生物：大耳、腹灯、分叉导流尾和脉冲电颊，远距离轮廓清楚且不复刻现成角色。
    const earPulse = reduced ? 0 : Math.sin(phase * 1.35) * 0.12 - windup * 0.24;
    add('lowSphere', tint(shell), plating, 0, -1.4, 0, 9.8, 7.8, 10.2);
    add('head', tint(shell), plating, 0, 3.5, 5.8, 7.5, 6.4, 7.4);
    for (const side of [-1, 1]) {
      add('cone', accent, bright, side * 5.2, 11.0, 3.8, 2.2, 8.2, 2.2, side * (-0.22 + earPulse), -0.18);
      add('lowSphere', '#ff7891', { ...bright, emissive: 0.78 }, side * 5.0, 2.0, 11.6, 1.8, 1.5, 1.0);
      add('lowSphere', '#fff1b2', aperture, side * 3.0, 4.2, 11.9, 2.2, 2.4, 0.9);
    }
    add('twistedRibbon', accent, membrane, -10.2, -1.4, -4.8, 2.2, 9.0, 2.2, 0.24, -0.28, phase * 0.14);
    add('star3d', '#fff6c4', { ...bright, emissive: 0.96 }, 0, 0.0, 11.8, 2.0, 2.0, 1.2);
    add('thinTorus', accent, { ...bright, emissive: 0.92 }, 0, 4.4, 8.2, 9.0, 0.8, 9.0, 0, HALF_PI, phase * 0.15);
  } else if (enemy.kind === 'squirturtle') {
    // 水龟方向的原创循环管路生物：鼓腹壳、侧鳍、双泡炮口和背部液压环。
    const shellWobble = reduced ? 0 : Math.sin(phase * 0.9) * 0.08 + windup * 0.13;
    add('sphere', tint(shell), plating, 0, -0.5, -1.6, 12.0, 9.2, 11.5, 0, shellWobble);
    add('torus', accent, bright, 0, 1.8, -3.2, 10.5, 1.8, 10.5, 0, HALF_PI, phase * 0.12);
    add('head', tint(shell), plating, 0, 1.5, 7.0, 7.4, 6.3, 7.2);
    for (const side of [-1, 1]) {
      add('wing', accent, membrane, side * 10.8, -1.6, 1.6, 4.2, 8.0, 1.7, side * (0.55 + windup * 0.2), 0.18);
      add('lowSphere', '#ffe8a6', bright, side * 3.0, 2.5, 12.5, 1.6, 1.8, 0.8);
    }
    add('cone', '#b6f6ff', aperture, 0, 0.0, 14.2, 3.3, 8.2, 3.3, 0, HALF_PI);
    add('thinTorus', '#d8ffff', { ...bright, emissive: 0.88 }, 0, 0.4, 18.1, 4.1, 0.8, 4.1, 0, HALF_PI, phase * 0.3);
    add('lowSphere', '#8cecff', { ...bright, emissive: 0.94 }, 0, 6.4, -9.4, 2.2, 2.2, 2.2);
  } else if (enemy.kind === 'charwyvern') {
    // 火蜥蜴方向的原创熔灯飞蜥：火冠、翼膜、分叉尾焰和蓄力胸腔形成独立剪影。
    const flap = reduced ? 0.16 : Math.sin(phase * 1.45) * 0.36 + windup * 0.42;
    add('lowSphere', tint(shell), plating, 0, -1.5, -0.6, 9.2, 7.0, 11.4);
    add('head', tint(shell), plating, 0, 3.5, 7.3, 7.0, 6.2, 7.2);
    add('crystalSpire', '#ffd66e', bright, 0, 11.0, 5.8, 2.4, 7.2, 2.4, 0.2);
    for (const side of [-1, 1]) {
      add('wing', accent, membrane, side * 11.4, 2.0, -1.8, 5.0, 13.0, 2.0, side * (-0.65 + flap), -0.15);
      add('lowSphere', '#fff0b1', aperture, side * 3.1, 4.1, 13.0, 1.8, 2.0, 0.8);
    }
    add('twistedRibbon', '#ffb347', membrane, 0, -1.8, -12.8, 2.8, 13.4, 2.4, 0.08, -0.4, phase * 0.16);
    add('bellDome', '#ffd86b', bright, 0, -2.8, 14.0, 3.6, 3.0, 3.6);
    add('thinTorus', '#ff8c42', { ...bright, emissive: 0.96 }, 0, 1.2, 13.8, 7.2, 0.8, 7.2, 0, HALF_PI, phase * 0.22);
  } else if (enemy.kind === 'gengarghost') {
    // 幽灵猫方向的原创暗影猫灵：尖耳、微笑眼、蓬尾和漂浮暗环，保持独立的猫灵轮廓。
    const float = reduced ? 0 : Math.sin(phase * 0.75) * 1.8 + windup * 2.4;
    add('head', tint(shell), plating, 0, 0.2 + float, 0.4, 10.6, 10.0, 9.8);
    add('cone', accent, bright, -5.6, 10.0 + float, 1.4, 3.6, 7.6, 3.6, -0.28);
    add('cone', accent, bright, 5.6, 10.0 + float, 1.4, 3.6, 7.6, 3.6, 0.28);
    add('lowSphere', '#ff7edb', { ...bright, emissive: 0.96 }, -3.4, 2.5 + float, 10.0, 2.0, 1.8, 0.8);
    add('lowSphere', '#ff7edb', { ...bright, emissive: 0.96 }, 3.4, 2.5 + float, 10.0, 2.0, 1.8, 0.8);
    add('softBox', '#f4c5e8', aperture, 0, -3.2 + float, 10.8, 5.0, 1.0, 0.9, 0, 0.12);
    add('twistedRibbon', accent, membrane, 10.0, -1.4 + float, -3.6, 2.4, 12.0, 2.4, -0.35, 0.25, phase * 0.18);
    add('thinTorus', '#e3a2ff', { ...bright, emissive: 0.88 }, 0, 0.8 + float, 0, 14.5, 1.0, 14.5, 0, HALF_PI, -phase * 0.2);
    add('star3d', '#fff0ff', { ...bright, emissive: 0.98 }, 0, 0.5 + float, 11.0, 1.8, 1.8, 1.2);
  } else if (shape === 'crab') {
    const ice = enemy.kind === 'baltanclaw';
    const iron = enemy.kind === 'superqiang';
    add('head', tint(shell), plating, 0, 1.4, -1, 9.7, 6.6, 8.2);
    add(iron ? 'softBox' : 'bellDome', accent, bright, 0, 2, -2, 12, 8, 10, -0.13);
    for (const side of [-1, 1]) {
      const reach = side * footfall * 1.9 + windup * 3;
      add('thickLimb', shell, plating, side * 8.1, -4, -1, 1.8, 8, 1.8, side * 0.89);
      add('taperCyl', shell, plating, side * 10.5, -4, -5, 1.7, 8, 1.7, side * 0.8);
      add(iron ? 'softBox' : 'lowSphere', accent, bright, side * 11, -0.5, 6.3 + reach, 4.9, 4.0, 4.5);
      for (const finger of [-1, 1]) {
        add(ice ? 'crystalSpire' : 'crescent3d', accent, bright, side * 11 + finger * 2.0, 0, 9.6 + reach,
          2.8, 6.2, 2.0, finger * (0.55 - windup * 0.36), HALF_PI * (ice ? 1 : 0.7));
      }
    }
  } else if (shape === 'snail') {
    const petal = enemy.kind === 'reindeerdoc';
    const forge = enemy.kind === 'calciferflame';
    add('lowSphere', shell, plating, 0, -4.5, 0.8, 10, 3.4, 13.5);
    add('head', tint(shell), plating, 0, -0.5, 5.9, 6.4, 5.5, 6.8);
    add(forge ? 'taperCyl' : 'sphere', tint(accent), bright, 0, 2.1, -3.4, 8.5, 9.6, 8.5, 0.16);
    add(forge ? 'gothicArch' : 'crescent3d', forge ? '#81e4f1' : '#ffe1be', aperture,
      0, 3.6, 2.8, 4.8, 5.5, 1.15, phase * 0.18);
    for (const side of [-1, 1]) {
      add('taperCyl', accent, plating, side * 3.5, 4.2, 7, 0.9, 6.2, 0.9, side * -0.26);
      add(petal ? 'wing' : 'lowSphere', accent, bright, side * (petal ? 6.4 : 4.3), 7.6, petal ? -1 : 7, 2.7, petal ? 9 : 2.4, 2.3, side * -0.6);
    }
  } else if (shape === 'jelly') {
    const anemone = enemy.kind === 'gengarghost';
    const shroud = enemy.kind === 'nofaceghost';
    add('head', tint(shell), plating, 0, 1, 0.4, 8.4, 7.5, 7.6);
    add(anemone ? 'skirtDome' : 'bellDome', accent, bright, 0, anemone ? 2.4 : 4.7, -0.8, 12.8, shroud ? 15 : 9.8, 11.4);
    add('thinTorus', accent, bright, 0, anemone ? 5 : 0.5, 0, 11.4, 1.25, 10.1);
    for (let index = 0; index < 5; index++) {
      const angle = index * TAU / 5;
      const sway = reduced ? 0 : Math.sin(phase + index) * 0.24;
      add(shroud ? 'wing' : 'hairLock', index % 2 ? accent : shell, membrane,
        Math.sin(angle) * 7.9, anemone ? 7 : -5.4, Math.cos(angle) * 7.2,
        1.7, shroud ? 14 : 11, 1.6, sway + (anemone ? Math.cos(angle) * 0.55 : 0), anemone ? 2.8 : 0, angle);
    }
  } else if (shape === 'sail' || shape === 'moth' || shape === 'firefly' || shape === 'shuttle') {
    const isLamp = shape === 'firefly';
    const isSail = shape === 'sail';
    const isShuttle = shape === 'shuttle';
    const flame = enemy.kind === 'charwyvern';
    const mirror = enemy.kind === 'psychicmew';
    const swing = reduced ? 0.08 : Math.sin(phase * (isLamp ? 1.7 : 0.82)) * 0.28;
    add('head', tint(shell), plating, 0, 0, isLamp ? 3.5 : 1.8, 6.4, 5.9, 8.5);
    add(isLamp ? 'bellDome' : isShuttle ? 'boatHull' : 'lowSphere', accent, bright,
      0, isLamp ? 0 : -1.5, -4.8, isSail ? 8.5 : 6.6, 6.6, 9, 0, isLamp ? HALF_PI : 0);
    for (const side of [-1, 1]) {
      const span = isLamp ? 10 : isShuttle ? 11 : isSail ? 17.5 : 15;
      add(mirror ? 'crescent3d' : 'wing', accent, membrane,
        side * (isLamp ? 6.6 : 10.5), 1.55, isShuttle ? -3 : 0,
        (isSail ? 5.6 : flame ? 4.1 : 5.0), span, isLamp ? 0.9 : 2.25,
        side * (-1.18 + swing), -0.32, side * (isSail ? 0.48 : 0.18));
      if (isLamp || isShuttle) {
        add(isLamp ? 'taperCyl' : 'crystalSpire', isLamp ? shell : accent, bright,
          side * 3.2, isLamp ? 5.8 : -1.7, isLamp ? 4.5 : -8.8, 1.6, 5.8, 1.8,
          side * -0.34, isShuttle ? -HALF_PI : 0.34);
      } else {
        add(isSail ? 'crystalSpire' : 'thinTorus', mirror ? '#faf1ff' : shell, membrane,
          side * 12.5, 3.2 + Math.abs(swing) * 1.8, -1.2, 2.1, isSail ? 10.8 : 2.2, 3.6,
          side * (isSail ? -1.16 + swing : 0.15));
      }
    }
  } else if (shape === 'beacon') {
    const twin = enemy.kind === 'ultrahero';
    add('head', tint(shell), plating, 0, -1, 0, 9.7, 5.2, 8.3);
    add('gear3d', accent, bright, 0, 1.2, 0, 11.8, 11.8, 3, phase * 0.18, HALF_PI);
    for (const side of [-1, 1]) {
      add('crystalSpire', side < 0 || twin ? accent : '#ffe3b2', bright,
        side * (twin ? 4.6 : 2), twin ? 6 : 4.7, twin ? -1.8 : 0,
        twin ? 4.6 : 2, twin ? 18.2 : 11, twin ? 4.6 : 2, twin ? side * 0.06 : -0.5);
    }
  } else if (shape === 'kettle') {
    const whale = enemy.kind === 'bullking';
    add('head', tint(shell), plating, 0, 0, 0, 11.5, whale ? 6.8 : 9.4, whale ? 13 : 9.5);
    add('torus', accent, bright, 0, whale ? 5.6 : 1, whale ? -1.5 : 9.1,
      whale ? 4.6 : 6.6, 2.9, 4.6, 0, whale ? 0 : HALF_PI);
    add(whale ? 'twistedRibbon' : 'bellDome', accent, bright, 0, 6.4, whale ? -1.8 : -2.5, 3.9, 5.5, 3.9);
    for (const side of [-1, 1]) {
      add('wing', accent, membrane, side * (whale ? 4.5 : 9.6), -0.8,
        whale ? -12.7 : -3.8, 4.7, whale ? 11.5 : 7.1, 1.8, side * (1.08 + Math.sin(phase) * 0.19), 0.3);
    }
  } else if (shape === 'eel') {
    for (let tail = 4; tail >= 0; tail--) {
      const curve = Math.sin(phase * 0.8 - tail * 0.72) * (2 + tail * 0.7);
      const taper = 7 - tail;
      add(tail % 2 ? 'lowSphere' : 'taperCyl', tail % 2 ? accent : shell, bright,
        curve, -tail * 0.54, -tail * 5.6, taper, 7.5, taper * 0.72, 0, HALF_PI, curve * 0.055);
    }
    add('head', tint(shell), plating, 0, 0, 2.4, 8.4, 4.8, 7.8);
    add('crystalSpire', accent, bright, 0, 5, 0, 2.3, 7.2, 3.1, 0, -0.38);
  } else {
    add('head', tint(shell), plating, 0, -0.6, 1.1, 7.1, 5.4, 7.1);
    add('star3d', accent, bright, 0, -0.45, 0, 14.4, 13.6, 5.3, phase * 0.12, 0.85, -0.21);
    add('bellDome', '#fff0d5', bright, 0, 3.2, 2.5, 4.2, 4.7, 4.2);
  }

  // 其余星港精怪的独立识别部件。共用低面数身体，叠加不同的帽冠、翼片、尾饰与元素核心，保持远景可读性。
  const signature = enemy.kind;
  if (signature === 'snowking') {
    add('bellDome', '#d8ffff', bright, 0, 10.8, 3.0, 4.5, 4.2, 4.5);
    add('thinTorus', '#b4ebf7', bright, 0, 8.8, 4.8, 8.4, .8, 8.4, 0, HALF_PI, phase * .15);
  } else if (signature === 'tmallcat') {
    add('wing', '#ec8cc3', membrane, -9.5, 2, -1, 4.3, 10.2, 1.7, -.35);
    add('wing', '#8b6ad8', membrane, 9.5, 2, -1, 4.3, 10.2, 1.7, .35);
    add('star3d', '#ffe6fa', bright, 0, 8.4, 9.5, 2.1, 2.1, 1.3);
  } else if (signature === 'jddog') {
    add('boatHull', '#57cdeb', bright, 0, 2.5, -8, 7.5, 4.2, 3.2, 0, -.2);
    add('crystalSpire', '#b7f5ff', bright, 0, 7.8, -2, 1.5, 6.8, 1.5, 0, -.35);
  } else if (signature === 'strawpirate') {
    // 弹簧寄居蟹沿用甲钳与壳体的既有高辨识度动作，避免增加离屏绘制成本。
  } else if (signature === 'ggbondpig') {
    add('star3d', '#fff0bd', bright, 0, 9, 7, 2.6, 2.6, 1.6);
    add('thinTorus', '#f08ac9', bright, 0, -1, -2, 12.8, 1.0, 12.8, 0, HALF_PI, phase * .17);
  } else if (signature === 'totorospirit') {
    add('wing', '#8df0c8', membrane, 0, 7, -4, 8.8, 3.6, 1.4, 0, -.35);
    add('lowSphere', '#f5c86c', bright, 0, 5.8, 9.2, 2.0, 2.0, 2.0);
  } else if (signature === 'sootsprite') {
    add('star3d', '#fff0be', bright, 0, 8.6, 7, 2.5, 2.5, 1.5);
    add('ringedDisc', '#f4cf86', bright, 0, 5.2, 0, 12.5, 1.0, 12.5, 0, HALF_PI, -phase * .2);
  } else if (signature === 'foxspirit') {
    add('twistedRibbon', '#d4a5ff', membrane, 9.5, -1, -3, 2.1, 12.2, 2.1, -.35, .2, phase * .14);
    add('crescent3d', '#f5d9ff', bright, -8, 6.5, 7.6, 3.0, 4.2, 1.0, 0, HALF_PI);
  } else if (signature === 'reindeerdoc') {
    add('wing', '#ffa387', membrane, -8.4, 3.5, -1, 3.5, 8.4, 1.6, -.35);
    add('wing', '#ffa387', membrane, 8.4, 3.5, -1, 3.5, 8.4, 1.6, .35);
    add('star3d', '#fff2cb', bright, 0, 8.7, 8.5, 1.9, 1.9, 1.2);
  } else if (signature === 'monkeyking') {
    add('thinTorus', '#ffd86b', bright, 0, 7.5, 2, 8.6, 1.0, 8.6, 0, HALF_PI, phase * .2);
    add('twistedRibbon', '#f4c85d', membrane, 10, -1, -4, 1.8, 11.6, 1.8, -.42, .2, phase * .12);
  } else if (signature === 'leafninja') {
    add('wing', '#61dbe0', membrane, -10, 2, -2, 4.4, 9.4, 1.4, -.55);
    add('wing', '#a6f5f0', membrane, 10, 2, -2, 4.4, 9.4, 1.4, .55);
    add('crescent3d', '#d9ffff', bright, 0, 8.5, 8.8, 2.2, 5.0, .8, 0, HALF_PI);
  } else if (signature === 'superqiang') {
    add('softBox', '#8796ef', bright, -10, -1, 7, 4.5, 4.2, 3.2, -.22);
    add('softBox', '#8796ef', bright, 10, -1, 7, 4.5, 4.2, 3.2, .22);
    add('thinTorus', '#d9dfff', bright, 0, 5.5, -1, 11.5, .9, 11.5, 0, HALF_PI, phase * .16);
  } else if (signature === 'nofaceghost') {
    add('wing', '#a98df5', membrane, -8.8, 2, -2, 3.8, 13.5, 1.5, -.28);
    add('wing', '#a98df5', membrane, 8.8, 2, -2, 3.8, 13.5, 1.5, .28);
    add('thinTorus', '#e8d9ff', bright, 0, 6.8, 0, 11.8, .8, 11.8, 0, HALF_PI, -phase * .16);
  } else if (signature === 'calciferflame') {
    add('crystalSpire', '#81e4f1', bright, 0, 7.5, 4, 2.4, 7.5, 2.4, 0, -.28);
    add('star3d', '#fff2a8', bright, 0, 8.8, 8.5, 1.8, 1.8, 1.1);
  } else if (signature === 'wraith') {
    add('crescent3d', '#e854b8', bright, -9.8, 5.4, 6.8, 3.6, 8.0, 1.1, -.48);
    add('crescent3d', '#e854b8', bright, 9.8, 5.4, 6.8, 3.6, 8.0, 1.1, .48);
  } else if (signature === 'saiyangoku') {
    add('ringedDisc', '#ffd265', bright, 0, 8.5, 0, 14.5, 1.0, 14.5, 0, HALF_PI, phase * .15);
    add('crystalSpire', '#fff4b8', bright, 0, 10.5, 4.8, 2.0, 6.2, 2.0, 0, -.22);
  } else if (signature === 'ultrahero') {
    add('crystalSpire', '#cdeaff', bright, -5.2, 8.4, 1, 2.0, 10.5, 2.0, -.08);
    add('crystalSpire', '#8ed8ff', bright, 5.2, 8.4, 1, 2.0, 10.5, 2.0, .08);
  } else if (signature === 'bullking') {
    add('wing', '#66d9b3', membrane, -8.8, 5.2, -4, 4.8, 8.5, 1.6, -.36);
    add('wing', '#66d9b3', membrane, 8.8, 5.2, -4, 4.8, 8.5, 1.6, .36);
    add('torus', '#bfffea', bright, 0, 5.6, 4, 9.6, .85, 9.6, 0, HALF_PI, phase * .14);
  } else if (signature === 'baltanclaw') {
    add('crystalSpire', '#76aff7', bright, -10, 1.5, 7, 2.2, 9.5, 2.2, -.42);
    add('crystalSpire', '#76aff7', bright, 10, 1.5, 7, 2.2, 9.5, 2.2, .42);
  } else if (signature === 'psychicmew') {
    add('crescent3d', '#cebcff', membrane, -10, 3.5, -1, 4.0, 10.5, 1.2, -.4);
    add('crescent3d', '#f3ddff', membrane, 10, 3.5, -1, 4.0, 10.5, 1.2, .4);
    add('thinTorus', '#f4dcff', bright, 0, 6.5, 0, 11.5, .8, 11.5, 0, HALF_PI, -phase * .12);
  } else if (signature === 'dragonkoron') {
    add('star3d', '#fff0a6', bright, 0, 7.6, 7.6, 2.1, 2.1, 1.2);
    add('ringedDisc', '#67d9bb', bright, 0, 3.3, -1, 12.4, .9, 12.4, 0, HALF_PI, phase * .18);
  }

  const lensZ = shape === 'sail' || shape === 'moth' || shape === 'firefly' ? 10.8 : 9.5;
  const lensY = shape === 'snail' ? 0 : shape === 'jelly' ? 1.2 : 2.0;
  add('softBox', '#1a1d35', plating, 0, lensY, lensZ, 4.5, 2.7, 2.8);
  add('softBox', '#ffd4bf', aperture, 0, lensY + 0.38, lensZ + 1.6, 3.4, 0.7 + windup * 0.6, 0.65);
  s.pop();
}

/** 为所有敌种统一绘制攻击预警圈与元素蓄能碎片，四个重点种族使用不同的核心形状。 */
function draw3DEnemyAttackTelegraph(r, enemy, windup, age, reduced, rimColor) {
  if (reduced || windup <= 0.05) return;
  const s = r.stack;
  const pulse = 1 + Math.sin(age * 20) * 0.05;
  const color = enemy.kind === 'pikamouse' ? '#eaff86'
    : enemy.kind === 'squirturtle' ? '#b8f7ff'
      : enemy.kind === 'charwyvern' ? '#ff9c52'
        : enemy.kind === 'gengarghost' ? '#d896ff' : (rimColor || '#ffd86b');
  const radius = (enemy.r || 16) * (1.4 + windup * 1.5) * pulse;
  s.push().translate(0, 1.2, 1.8).rotateX(HALF_PI).scale(radius, 1.0, radius);
  r.draw('ringedDisc', color, { alpha: windup * 0.16, emissive: .9, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.2, 8).rotateX(HALF_PI).rotateZ(age * 3.5).scale(radius * .82, 1.2, radius * .82);
  r.draw('thinTorus', color, { alpha: .4 + windup * .35, emissive: .96, depthWrite: false });
  s.pop();
  const mesh = enemy.kind === 'pikamouse' ? 'crystalSpire' : enemy.kind === 'squirturtle' ? 'lowSphere' : enemy.kind === 'charwyvern' ? 'cone' : enemy.kind === 'gengarghost' ? 'crescent3d' : 'star3d';
  for (let i = 0; i < 3; i++) {
    const angle = age * 2.2 + i * TAU / 3;
    s.push().translate(Math.cos(angle) * radius * .72, 8 + windup * 10, Math.sin(angle) * radius * .72).rotateZ(angle).scale(1.8 + windup * 1.6);
    r.draw(mesh, color, { alpha: .55 + windup * .35, emissive: .95, depthWrite: false });
    s.pop();
  }
}

/**
 * 根据怪物种族、精英词缀、连续位移步态与元素异常状态绘制全 36 怪物及 6 阶首领的立体关节化 3D 模型（严格 0 gem；有头种族严格 1 head）。
 * @param {object} r WebGL 立体渲染器
 * @param {object} e 怪物实体状态
 * @param {number} time 当前动画时间（秒）
 * @param {boolean} reduced 是否开启减少动态效果
 * @param {number} yawOffset 实体朝向偏航角
 * @param {{gaitPhase?:number,moveBlend?:number}|null} motion 连续位移步态缓存
 */
export function draw3DArenaEnemy(r, e, time = 0, reduced = false, yawOffset = 0, motion = null) {
  const s = r.stack;
  const age = Number.isFinite(e.age) ? e.age : time;
  const move = reduced ? 0 : clamp(motion?.moveBlend ?? 0.72, 0, 1);
  const gait = reduced ? 0 : (Number.isFinite(motion?.gaitPhase) ? motion.gaitPhase : (age * 6.8));
  const stepSin = Math.sin(gait);
  const bob = reduced ? 0 : Math.sin(age * 4.8) * 2.3;
  const flashVal = clamp(finite(e.flash, 0) * 6.5, 0, 1);
  const flash = e.flash > 0;
  const slow = e.slow > 0;
  const windup = clamp(finite(e.telegraph, 0) * 1.6, 0, 1);
  // 受击弹性压扁 + 攻击前摇蓄力下蹲前倾（体积守恒，令敌方蓄力信号一目了然）
  const coilXZ = windup > 0.04 && !reduced ? (1 + 0.065 * windup) : 1;
  const coilY = windup > 0.04 && !reduced ? (1 - 0.105 * windup) : 1;
  const coilPitch = windup > 0.04 && !reduced ? (0.16 * windup) : 0;
  const hitPopX = (flash && !reduced ? (1 + 0.13 * flashVal) : 1) * coilXZ;
  const hitPopY = (flash && !reduced ? (1 - 0.13 * flashVal) : 1) * coilY;
  const hitPitch = (flash && !reduced ? (-0.20 * flashVal) : 0) + coilPitch;
  const hitRoll = flash && !reduced ? (Math.sin(age * 48) * 0.09 * flashVal) : 0;
  const tint = hex => (flash ? '#fff4da' : slow ? '#b8ecff' : hex);
  const elemProf = getEnemyElementProfile(e.boss ? 'boss' : e.kind);
  const elemRim = elemProf?.color || '#9ee8ff';
  // 怪物与英雄共用深空投影，普通敌人的可读性比例固定提高，碰撞半径和玩法数据保持不变。
  const readabilityScale = e.boss || e.bossOrb ? 1 : (e.elite ? 1.34 : 1.5);

  s.push().rotateY(yawOffset).rotateX(hitPitch).rotateZ(hitRoll).scale(hitPopX * readabilityScale, hitPopY * readabilityScale, hitPopX * readabilityScale);
  if (e.boss || windup > 0.08) {
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('thinTorus', '#ff4d6a', { alpha: 0.01, emissive: 0.90, depthWrite: false });
    s.pop();
  }

  if (flash && !reduced) {
    s.push().translate(0, 12, 0).scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#fff0a8', { alpha: 0.01, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
  }

  draw3DEnemyAttackTelegraph(r, e, windup, age, reduced, elemRim);

  // 全元素 3D 异常状态立体特效（感电、潮湿、冰冻、灼烧）
  if ((e.shockTimer || 0) > 0 || (e.drenchedTimer || 0) > 0 || (e.chillTimer || 0) > 0 || (e.burnTimer || 0) > 0 || slow) {
    draw3DElementalStatus(r, {
      shocked: (e.shockTimer || 0) > 0,
      drenched: (e.drenchedTimer || 0) > 0,
      chilled: (e.chillTimer || 0) > 0 || slow,
      burning: (e.burnTimer || 0) > 0,
      radius: (e.r || 16) * 1.05,
      height: e.boss ? 56 : 30,
    }, time, reduced);
  }

  if (e.bossOrb || e.kind === 'boss_orb') {
    // 破晓神罚天尊召唤的 3D 护法日冕星核（严格 0 head, 0 gem）
    const spinO = reduced ? 0.35 : age * 3.2;
    s.push().translate(0, 15.5 + bob * 0.6, 0);
    s.push().scale(7.6, 7.6, 7.6);
    r.draw('sphere', tint('#5ce8c2'), { roughness: 0.10, emissive: 0.90, rim: 0.85, rimColor: '#fff6d8' });
    s.pop();
    s.push().rotateY(spinO).rotateX(0.55).scale(11.6, 1.3, 11.6);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.14, emissive: 0.92 });
    s.pop();
    s.push().rotateY(-spinO * 1.3).rotateZ(0.68).scale(10.2, 1.2, 10.2);
    r.draw('thinTorus', '#9ef8e2', { roughness: 0.14, emissive: 0.90 });
    s.pop();
    for (let oi = 0; oi < 4; oi++) {
      const oa = spinO + (oi / 4) * TAU;
      s.push().translate(Math.cos(oa) * 11.2, 0, Math.sin(oa) * 11.2).rotateZ(HALF_PI).scale(1.6, 4.8, 1.6);
      r.draw('crystalSpire', '#fff4b8', { roughness: 0.10, emissive: 0.94 });
      s.pop();
    }
    s.push().scale(3.6);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
    s.pop();
    s.pop();
    s.pop();
    return;
  }

  if (e.goblin || e.kind === 'goblin') {
    // 黄金盗宝骨灵：疾跑小短腿 + 颠簸晃动黄金宝袋 + 金冠星闪的逃跑赏金怪（严格 1 head, 0 gem）
    const runGait = reduced ? 0 : age * 12.5;
    const hop = reduced ? 0 : Math.abs(Math.sin(runGait)) * 3.8;
    const sackBounce = reduced ? 0 : Math.sin(runGait * 2 - 0.6) * 0.16;
    s.push().translate(0, hop, 0).rotateX(0.18).rotateZ(reduced ? 0 : Math.sin(runGait) * 0.08);
    drawEnemyLegs(r, runGait, 1, { spreadX: 4.5, baseY: 2.2, footCol: '#b87414', legCol: '#e4a020', rimColor: '#fff6c8', strideLen: 5.4, liftH: 3.2, footScale: 3.2, legH: 3.6 });
    s.push().translate(0, 12.2, 0).rotateY(reduced ? 0 : -Math.sin(runGait) * 0.16).scale(11.8, 13.8, 10.8);
    r.draw('coat', tint('#f4b428'), { roughness: 0.24, emissive: 0.14, rim: 0.82, rimColor: '#fff6c8' });
    s.pop();
    drawEnemyArms(r, runGait, 1, { shoulderX: 10.2, shoulderY: 13.5, sleeveCol: '#e4a020', handCol: '#fffaf0', rimColor: '#fff6c8', armLen: 6.4, armThick: 2.2 });
    // 背部颠簸晃动的鼓囊黄金宝袋与飞溅星币
    s.push().translate(0, 16.5, -10.4).rotateX(-0.28 + sackBounce).rotateZ(sackBounce * 0.8);
    s.push().scale(9.6, 10.8, 8.8);
    r.draw('sphere', tint('#e89c1e'), { roughness: 0.26, emissive: 0.12, rim: 0.78, rimColor: '#fff2a6' });
    s.pop();
    s.push().translate(0, 9.2, 0).scale(4.6, 2.2, 4.6);
    r.draw('torus', '#fff0a6', { roughness: 0.2, emissive: 0.42 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 5.2, 8.4 + Math.abs(sackBounce) * 6, 2.2).rotateY(age * 4 * cSide).scale(2.8);
      r.draw('star3d', '#fff6c2', { emissive: 0.96 });
      s.pop();
    }
    s.pop();
    s.push().translate(0, 25.0, 1.4).rotateY(reduced ? 0 : Math.sin(runGait * 0.5) * 0.18).scale(12.6, 11.8, 12.0);
    r.draw('head', tint('#fffaf0'), { roughness: 0.30, emissive: 0.06, rim: 0.62, rimColor: '#fff6c8' });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.4, 25.3, 11.4).scale(2.6, 3.0, 1.2);
      r.draw('lowSphere', '#ffd438', { emissive: 0.95 });
      s.pop();
    }
    s.push().translate(0, 34.6, 1.2).scale(8.2, 5.2, 8.2);
    r.draw('taperCyl', '#ffd452', { roughness: 0.16, emissive: 0.36, rim: 0.84 });
    s.pop();
    s.push().translate(0, 39.6, 1.2).rotateY(age * 4.2).scale(3.4);
    r.draw('star3d', '#fff8dc', { emissive: 0.98 });
    s.pop();
    s.pop();
    s.pop();
    return;
  }

  if (e.boss) {
    const stage = e.stage || 1;
    const scale = (e.r || 32) / 24;
    const jawChat = reduced ? 0 : Math.abs(Math.sin(age * (windup > 0 ? 15 : 7.5))) * (1.2 + windup * 1.6);
    s.push().translate(0, bob, 0).scale(scale, scale, scale);

    if (stage === 1) {
      // R038: Stage 1 Boss (提灯守墓人) + Clockwork Crypt-Seal + Mantle Horns + Phantom Smoke Streamers!
      s.push().translate(0, 1.4, 0).rotateY(reduced ? 0.2 : -age * 1.6).scale(24, 1.5, 24);
      r.draw('ringedDisc', '#ff5263', { alpha: 0.36, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.1, 0).rotateX(HALF_PI).rotateZ(reduced ? 0.1 : age * 1.1).scale(19.5, 19.5, 0.85);
      r.draw('gear3d', '#ff758f', { alpha: 0.38, emissive: 0.84, depthWrite: false });
      s.pop();
      if (!reduced) {
        for (const side of [-1, 1]) {
          s.push().translate(side * 13, 18, -12).rotateY(age * 2.4 * side).scale(3.4, 16.5, 3.4);
          r.draw('twistedRibbon', '#ff7a92', { alpha: 0.58, emissive: 0.86, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
      s.push().translate(0, 16, 0).scale(20.5 + windup * 1.4, 29, 17.5 + windup * 1.2);
      r.draw('coat', tint('#c42c52'), { roughness: 0.38, emissive: 0.20, rim: 0.64, rimColor: '#ff8ea0' });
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
      s.push().rotateX(HALF_PI).scale(3.2, 1.1, 3.2);
      r.draw('thinTorus', '#f2c86c', { roughness: 0.20, emissive: 0.35 });
      s.pop();
      s.push().translate(0, -4.6, 0).scale(1.6, 5.2, 1.6);
      r.draw('crystalSpire', '#ffe28a', { roughness: 0.16, emissive: 0.55 });
      s.pop();
      s.pop();
      s.push().translate(0, 36, 2.5).scale(16.8, 16.4, 15.8);
      r.draw('head', tint('#fffaf0'), { roughness: 0.28, subsurface: 0.36, emissive: 0.20, rim: 0.46, rimColor: '#ffd6de' });
      s.pop();
      s.push().translate(0, 50.2, 3.0).rotateY(reduced ? 0.2 : age * 2.0).scale(6.2, 1.0, 6.2);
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
      s.push().translate(0, -5.5, 0).scale(9.6 * bombPulse, 1.8, 9.6 * bombPulse);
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
      // R039: Stage 2 Boss (腐败骑士) + Clockwork Chivalry War-Standard + Twin Battle-Halberd Blades & Gothic Buckler!
      s.push().translate(0, 1.5, 0).rotateY(reduced ? 0.3 : age * 1.8).scale(26, 1.6, 26);
      r.draw('ringedDisc', '#ff4757', { alpha: 0.38, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.2, 0).rotateX(HALF_PI).rotateZ(reduced ? 0.15 : -age * 1.25).scale(21.5, 21.5, 0.95);
      r.draw('gear3d', '#ffd468', { alpha: 0.42, emissive: 0.86, depthWrite: false });
      s.pop();
      for (const pSide of [-1, 1]) {
        s.push().translate(pSide * 22.5, 34.5, 1.5).rotateZ(pSide > 0 ? 0.35 : Math.PI - 0.35).scale(4.6, 5.2, 1.8);
        r.draw('crescent3d', '#ffd468', { roughness: 0.20, emissive: 0.68 });
        s.pop();
      }
      s.push().translate(0, 18, -2).scale(21, 31, 17.5);
      r.draw('coat', tint('#c92862'), { roughness: 0.34, emissive: 0.20, rim: 0.66, rimColor: '#ff8cb4' });
      s.pop();
      s.push().translate(0, 23, 14.2).rotateZ(Math.PI).rotateX(-HALF_PI).scale(10.5, 2.8, 8.2);
      r.draw('arch', '#ff5277', { roughness: 0.24, emissive: 0.44 });
      s.pop();
      s.push().translate(-19.5, 20.5, 8.0).rotateZ(0.35).rotateX(HALF_PI);
      s.push().scale(12.5, 2.2, 12.5);
      r.draw('ringedDisc', '#ff4757', { alpha: 0.72, emissive: 0.55, doubleSided: true });
      s.pop();
      s.push().translate(0, 1.4, 0).rotateX(-HALF_PI).scale(7.6, 7.6, 1.8);
      r.draw('gothicArch', '#ffd468', { roughness: 0.18, emissive: 0.72 });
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
      s.push().translate(0, 52.0, 4.2).scale(7.2, 1.1, 7.2);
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
      r.draw('head', tint('#fffaf0'), { roughness: 0.28, subsurface: 0.34, emissive: 0.20, rim: 0.48, rimColor: '#ffd6e4' });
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
        s.push().translate(0, 22, 0).rotateZ(age * 6.5).rotateX(HALF_PI).scale(15.5 * (0.85 + windup * 0.35), 1.8, 15.5 * (0.85 + windup * 0.35));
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
    } else if (stage >= 4) {
      // 第 4..∞ 阶无尽飞升帝君首领（星渊煌龙骨帝 / 超新星裁决者 / 万象虚空主宰 / 破晓神罚天尊；严格 1 head, 0 gem）
      const sovCycle = (stage - 4) % 4;
      const robeCol = sovCycle === 0 ? '#d85624' : sovCycle === 1 ? '#2468c8' : sovCycle === 2 ? '#8e2888' : '#1e8c78';
      const trimCol = e.crestColor || (sovCycle === 0 ? '#ffd468' : sovCycle === 1 ? '#8cecff' : sovCycle === 2 ? '#ff96e8' : '#ffe898');
      const wingFlap = reduced ? 0.24 : Math.sin(age * (windup > 0 ? 8.5 : 4.4)) * (0.28 + windup * 0.15);
      s.push().translate(0, 1.4, 0).rotateY(reduced ? 0.2 : age * 1.9).scale(30, 1.6, 30);
      r.draw('ringedDisc', trimCol, { alpha: 0.48, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 2.0, 0).scale(26, 2.2, 26);
      r.draw('thinTorus', '#ffd468', { alpha: 0.82, emissive: 0.92, depthWrite: false });
      s.pop();
      for (const side of [-1, 1]) {
        for (let tier = 0; tier < 3; tier++) {
          s.push().translate(side * (11 + tier * 2.5), 34 - tier * 5.5, -8.5 - tier * 1.2)
            .rotateY(side * (-0.34 - wingFlap))
            .rotateZ(side * (0.36 - tier * 0.22 + wingFlap * 0.4))
            .scale(side * (23 - tier * 3.2), 11.5 - tier * 1.6, 3.6);
          r.draw('wing', tier === 0 ? trimCol : robeCol, { roughness: 0.22, emissive: 0.56, rim: 0.6 });
          s.pop();
        }
        s.push().translate(side * 19.5, 36.5, 2.0).rotateX(0.18);
        s.push().scale(4.6, 10.2, 4.6);
        r.draw('cylinder', '#2a2244', { roughness: 0.22, rim: 0.55 });
        s.pop();
        s.push().translate(0, 5.8, 0).scale(5.2, 3.2, 5.2);
        r.draw('bellDome', '#ffd86b', { roughness: 0.16, emissive: 0.78 });
        s.pop();
        s.push().translate(0, 8.8, 0).rotateY(age * 5 * side).scale(3.6 + windup * 1.4);
        r.draw('star3d', trimCol, { emissive: 0.98 });
        s.pop();
        s.pop();
      }
      s.push().translate(0, 20, 0).scale(22, 27, 18.5);
      r.draw('coat', tint(robeCol), { roughness: 0.28, emissive: 0.26, rim: 0.68, rimColor: trimCol });
      s.pop();
      s.push().translate(0, 26, 12.2).rotateZ(HALF_PI).scale(7.2, 7.2, 2.2);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: 0.86 });
      s.pop();
      s.push().translate(0, 41.5, 1.4).scale(17.5, 16.4, 16.4);
      r.draw('head', tint('#fffaf2'), { roughness: 0.24, emissive: 0.2, rim: 0.45, rimColor: trimCol });
      s.pop();
      s.push().translate(0, 31.8 - jawChat * 0.7, 9.2).scale(10.6, 4.2, 6.6);
      r.draw('softBox', tint('#fffaf2'), { roughness: 0.28 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 6.2, 42.0, 16.5).scale(3.8 + windup * 0.6, 3.2 + windup * 0.6, 1.6);
        r.draw('lowSphere', trimCol, { emissive: 0.99 });
        s.pop();
      }
      s.push().translate(0, 52.5, -10).rotateZ(reduced ? 0.2 : age * 1.8).rotateX(HALF_PI).scale(25, 2.6, 25);
      r.draw('thinTorus', trimCol, { alpha: 0.86, emissive: 0.95, depthWrite: false });
      s.pop();
      s.push().translate(0, 52.5, -11).rotateX(HALF_PI).rotateY(reduced ? 0 : -age * 1.5).scale(27, 2.0, 27);
      r.draw('ringedDisc', '#ffd468', { alpha: 0.46, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 56.2, 1.2);
      s.push().scale(14.4, 8.2, 14.4);
      r.draw('taperCyl', '#ffd452', { roughness: 0.16, rim: 0.68 });
      s.pop();
      for (let i = 0; i < 7; i++) {
        const ca = (i / 7) * TAU;
        s.push().translate(Math.sin(ca) * 12.0, 7.4, Math.cos(ca) * 12.0).scale(3.0, 9.2, 3.0);
        r.draw('crystalSpire', i % 2 === 0 ? trimCol : '#ffe694', { roughness: 0.12, emissive: 0.72 });
        s.pop();
      }
      s.push().translate(0, 15.8, 0).rotateY(reduced ? 0.2 : age * 3.4).scale(4.4);
      r.draw('star3d', '#ffffff', { emissive: 0.99 });
      s.pop();
      s.pop();
      s.push().translate(25.5, 29 + windup * 4.5, 5.5).rotateZ(-0.14 - windup * 0.28);
      s.push().scale(2.4, 54, 2.4);
      r.draw('cylinder', '#ffd468', { roughness: 0.20, emissive: 0.35 });
      s.pop();
      for (const hSide of [-1, 1]) {
        s.push().translate(hSide * 5.6, 24, 0).rotateZ(hSide > 0 ? 0 : Math.PI).scale(9.6, 12.0, 3.0);
        r.draw('crescent3d', trimCol, { roughness: 0.14, emissive: 0.88 });
        s.pop();
      }
      s.push().translate(0, 31, 0).scale(3.6, 11.5, 3.6);
      r.draw('crystalSpire', '#fff8e6', { roughness: 0.10, emissive: 0.95 });
      s.pop();
      s.pop();
      // 四脉飞升帝君专属 3D 冠冕圣徽与护法减伤/破防易伤光环（严格 0 extra head, 0 gem）
      if (sovCycle === 0) {
        for (const dSide of [-1, 1]) {
          s.push().translate(dSide * 15.5, 52.0, 4.0).rotateZ(dSide * -0.42).scale(6.8, 8.8, 2.4);
          r.draw('crescent3d', '#ff9f43', { roughness: 0.14, emissive: 0.90 });
          s.pop();
        }
      } else if (sovCycle === 1) {
        s.push().translate(0, 36.0, -13.5).rotateZ(reduced ? 0.3 : -age * 2.2).scale(22.5, 22.5, 1.6);
        r.draw('gear3d', '#52b8ff', { alpha: 0.84, roughness: 0.16, emissive: 0.90 });
        s.pop();
      } else if (sovCycle === 2) {
        for (const vSide of [-1, 1]) {
          s.push().translate(vSide * 24.5, 42.0, -6.5).rotateZ(vSide > 0 ? 0.25 : Math.PI - 0.25).scale(9.2, 11.4, 2.2);
          r.draw('crescent3d', '#e854b8', { roughness: 0.14, emissive: 0.92 });
          s.pop();
        }
      } else {
        s.push().translate(0, 48.0, -12.5).scale(16.5, 22.0, 2.6);
        r.draw('gothicArch', '#5ce8c2', { alpha: 0.82, roughness: 0.16, emissive: 0.88 });
        s.pop();
      }
      if (e.orbShieldActive) {
        s.push().translate(0, 26.0, 0).rotateY(reduced ? 0.2 : age * 2.0).scale(32.5, 2.2, 32.5);
        r.draw('thinTorus', '#5ce8c2', { alpha: 0.88, emissive: 0.96, depthWrite: false });
        s.pop();
      }
      if ((e.vulnerableTimer || 0) > 0.05) {
        for (let vi = 0; vi < 4; vi++) {
          const va = (reduced ? 0 : age * 5.2) + (vi / 4) * TAU;
          s.push().translate(Math.cos(va) * 16.5, 69.5, Math.sin(va) * 16.5).scale(3.0);
          r.draw('star3d', '#ffe278', { emissive: 0.99 });
          s.pop();
        }
      }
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
      s.push().translate(0, 1.5, 0).rotateY(reduced ? 0 : -age * 2.1).scale(28, 1.8, 28);
      r.draw('ringedDisc', '#ff2e4c', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 18, 0).scale(22.5, 33.5, 18.5);
      r.draw('coat', tint('#df3048'), { roughness: 0.36, emissive: 0.22, rim: 0.62, rimColor: '#ffd884' });
      s.pop();
      s.push().translate(0, 39, 2.4).scale(18.2, 17.8, 17.0);
      r.draw('head', tint('#fffaf0'), { roughness: 0.28, subsurface: 0.36, emissive: 0.22, rim: 0.46, rimColor: '#ffe6b8' });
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
      s.push().translate(0, 50.5, -8.5).rotateZ(reduced ? 0 : -age * 1.7).scale(19.2, 19.2, 1.1);
      r.draw('gear3d', '#ffd468', { alpha: 0.72, emissive: 0.88, roughness: 0.18, depthWrite: false });
      s.pop();
      s.push().translate(0, 50.5, -8).rotateZ(reduced ? 0 : age * 1.4);
      s.push().rotateX(HALF_PI).scale(22, 2.6, 22);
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
      s.push().translate(0, 12.2, 0).rotateY(reduced ? 0.2 : -age * 2.2).scale(12.6, 1.1, 12.6);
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
    if (e.enraged) {
      const enSpin = reduced ? 0 : age * 3.2;
      s.push().translate(0, 2.6, 0).rotateY(-enSpin).scale(34, 1.8, 34);
      r.draw('ringedDisc', '#ff3b5c', { alpha: 0.44, emissive: 0.96, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 24, 0).rotateX(0.42).rotateY(enSpin * 1.25).scale(32, 1.6, 32);
      r.draw('thinTorus', '#ffd452', { alpha: 0.88, emissive: 0.97, depthWrite: false });
      s.pop();
      for (let ei = 0; ei < 4; ei++) {
        const ea = -enSpin + (ei / 4) * TAU;
        s.push().translate(Math.cos(ea) * 33, 18 + Math.sin(ea * 2) * 3.5, Math.sin(ea) * 33).rotateY(-ea).scale(8.5, 5.2, 2.2);
        r.draw('wing', '#ff5e78', { alpha: 0.92, emissive: 0.95, rim: 0.72, rimColor: '#ffe278', depthWrite: false });
        s.pop();
      }
    }
    if ((e.wardHp || 0) > 0) {
      const wRatio = clamp(finite(e.wardHp, 0) / Math.max(1, finite(e.wardMaxHp, 1)), 0.15, 1);
      const wCol = e.wardColor || '#7ee8ff';
      const wAcc = e.wardAccent || '#ffd86b';
      const wSpin = reduced ? 0.35 : age * 2.6;
      s.push().translate(0, 22, 0).rotateX(0.28).rotateY(wSpin).scale(35, 1.5, 35);
      r.draw('thinTorus', wCol, { alpha: 0.42 + wRatio * 0.44, emissive: 0.96, depthWrite: false });
      s.pop();
      s.push().translate(0, 22, 0).rotateZ(0.45).rotateY(-wSpin * 0.9).scale(33, 1.3, 33);
      r.draw('thinTorus', wAcc, { alpha: 0.35 + wRatio * 0.38, emissive: 0.96, depthWrite: false });
      s.pop();
      for (let wi = 0; wi < 6; wi++) {
        const wa = wSpin + (wi / 6) * TAU;
        s.push().translate(Math.cos(wa) * 35, 22 + Math.sin(wa * 2) * 3, Math.sin(wa) * 35).rotateY(-wa).scale(2.6, 8.8 * wRatio, 2.6);
        r.draw('crystalSpire', wi % 2 === 0 ? wCol : wAcc, { alpha: 0.86, emissive: 0.98, depthWrite: false });
        s.pop();
      }
    }
    s.pop();
    s.pop();
    return;
  }

  if (e.kind === 'ghost') {
    // R033: ☠ Luminous Porcelain-Ivory Skull Imp + Royal Scarlet Crossbones Cape & Active Bone-Club Chop!
    const lungePitch = reduced ? 0 : (0.06 + Math.abs(Math.sin(gait * 1.2)) * 0.08);
    const skullRoll = reduced ? 0 : Math.sin(age * 5.2) * 0.095;
    const jawDrop = reduced ? 0 : Math.abs(Math.sin(age * 9.5)) * 1.75;
    const clubChop = reduced ? 0.75 : (0.66 + Math.sin(gait * 1.2) * 0.42);
    s.push().translate(0, 6.2 + bob * 0.8, 0).rotateX(lungePitch);
    drawEnemyLegs(r, gait * 1.2, Math.max(0.4, move), { spreadX: 4.5, baseY: -2.4, footCol: '#f5efe2', legCol: '#dc3050', rimColor: '#ff90a4', strideLen: 4.4, liftH: 2.6, footScale: 2.9, legH: 2.4 });
    s.push().translate(0, 3.0, -1.0).scale(11.6, 11.2, 10.6);
    r.draw('coat', tint('#dc3050'), { roughness: 0.32, emissive: 0.12, rim: 0.80, rimColor: '#ff90a4' });
    s.pop();
    s.push().translate(0, -1.8, -5.8).scale(1.65);
    r.draw('star3d', '#ffe8a2', { emissive: 0.88 });
    s.pop();
    s.push().translate(0, 2.0, -8.5).rotateX(0.95).scale(3.2, 9.0, 3.2);
    r.draw('twistedRibbon', '#ff6482', { alpha: 0.52, emissive: 0.78, doubleSided: true, depthWrite: false });
    s.pop();
    // Active chopping ivory bone-club waved at right side with lunar bone-clasp & imp bell
    s.push().translate(10.2, 5.2, 4.8).rotateX(clubChop);
    s.push().scale(1.25, 9.2, 1.25);
    r.draw('cylinder', '#fff8ec', { roughness: 0.28, emissive: 0.16 });
    s.pop();
    s.push().translate(0, 5.0, 0).scale(2.4, 1.8, 1.8);
    r.draw('lowSphere', '#fff8ec', { roughness: 0.28, emissive: 0.16 });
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
      r.draw('cylinder', '#fffaf2', { roughness: 0.28, emissive: 0.26 });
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
    s.push().scale(15.4, 14.8, 14.4);
    r.draw('head', tint('#fffaf2'), { roughness: 0.26, subsurface: 0.38, emissive: 0.24, rim: 0.44, rimColor: '#ffe8d8' });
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
    // R034: Deep Garnet Bomb + Blazing Sunset-Orange Demon Wings & Snappy Wing-Beat!
    const flap = reduced ? 0.22 : (Math.sin(age * 16) * 0.62 + Math.cos(age * 16) * 0.14);
    const pulse = reduced ? 1 : (1 + Math.sin(age * 10.5) * 0.072);
    const bank = reduced ? 0 : Math.sin(age * 6.5) * 0.15;
    const blinkScale = (!reduced && Math.sin(age * 2.4) > 0.96) ? 0.25 : (flash ? 1.25 : 1.0);
    s.push().translate(0, 16.5 + bob, 0).rotateZ(bank).scale(pulse, pulse, pulse);
    s.push().scale(12.2, 12.2, 12.2);
    r.draw('sphere', tint('#c9284c'), { roughness: 0.18, emissive: 0.20, rim: 0.74, rimColor: '#ffb347' });
    s.pop();
    s.push().scale(12.7, 3.0, 12.7);
    r.draw('thinTorus', '#ffbe42', { emissive: 0.78, roughness: 0.20 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 10.5, 2.8, -1).rotateZ(side * (0.22 + flap)).scale(side * 15.6, 5.8, 9.0);
      r.draw('wing', tint('#ff7b38'), { roughness: 0.28, emissive: 0.42, rim: 0.62, rimColor: '#ffe078' });
      s.pop();
      s.push().translate(side * 4.4, 2.2, 11.2).scale(2.8, 3.2 * blinkScale, 1.4);
      r.draw('lowSphere', '#ffe855', { emissive: 0.98 });
      s.pop();
      s.push().translate(side * 4.2, 5.6, 11.2).rotateZ(side * -0.35).scale(3.4, 0.95, 1.0);
      r.draw('softBox', '#ff7b38', { emissive: 0.78 });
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
    s.push().translate(0, 12.2, 0).rotateY(reduced ? 0.3 : age * 5.2).scale(9.6, 1.2, 9.6);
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
    // R035: Hazard Tangerine-Vermilion Sea-Urchin Mine + Spinning Brass `gear3d` Mechanical Seam Collar!
    const hopWave = reduced ? 0 : Math.abs(Math.sin(age * 5.8));
    const wobble = reduced ? 0 : Math.sin(age * 5.8 * 2) * 0.125;
    const spikeSpin = reduced ? 0 : age * 1.45;
    s.push().translate(0, 14.0 + hopWave * 4.2, 0).scale(1 + wobble, 1 - wobble, 1 + wobble);
    s.push().scale(16.8, 15.2, 16.8);
    r.draw('sphere', tint('#ea582c'), { roughness: 0.22, emissive: 0.24, rim: 0.72, rimColor: '#ffe066' });
    s.pop();
    s.push().rotateX(HALF_PI).rotateZ(reduced ? 0.2 : -age * 2.2).scale(19.6, 19.6, 1.6);
    r.draw('gear3d', '#f6c85f', { roughness: 0.20, emissive: 0.56, rim: 0.55 });
    s.pop();
    s.push().scale(19.2, 2.4, 19.2);
    r.draw('ringedDisc', '#ff7b38', { alpha: 0.76, emissive: 0.58, doubleSided: true });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 19.4, 1.2, 0).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.74 });
      s.pop();
    }
    s.push().scale(21.5 + hopWave * 3.2, 1.6, 21.5 + hopWave * 3.2);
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
    // R036 + v83: Royal Amethyst-Orchid Skull Bomb-Mage + Arcane Clockwork Summoning Sigil & Pointed Wizard Hat!
    const heaveLift = windup * 6.8;
    const bombSwell = 1 + windup * 0.36;
    s.push().translate(0, bob, 0).rotateX(-windup * 0.16);
    s.push().translate(0, 12.5, 0).scale(13.8, 19.5, 12.8);
    r.draw('coat', tint('#b23ad8'), { roughness: 0.36, emissive: 0.24, rim: 0.68, rimColor: '#f2a6ff' });
    s.pop();
    s.push().translate(0, 24.5, 1.8).scale(12.2, 11.8, 11.6);
    r.draw('head', tint('#fffaf2'), { roughness: 0.26, emissive: 0.24, rim: 0.42, rimColor: '#f5d6ff' });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.2, 24.8, 12.6).scale(2.8 + windup * 0.5, 3.0 + windup * 0.5, 1.4);
      r.draw('lowSphere', '#ff3878', { emissive: 0.99 });
      s.pop();
    }
    s.push().translate(0, 33.5, 1.0).rotateZ(-0.12);
    s.push().scale(18.5, 2.4, 18.5);
    r.draw('cylinder', '#7e1fa8', { roughness: 0.36, emissive: 0.20 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 13.8, -0.6, 3.2).rotateZ(reduced ? 0 : Math.sin(age * 5.2 + bSide) * 0.16).scale(2.1, 2.3, 2.1);
      r.draw('bellDome', '#ff9ec4', { roughness: 0.20, emissive: 0.56, doubleSided: true });
      s.pop();
    }
    s.push().translate(0, 2.2, 0).scale(10.8, 2.0, 10.8);
    r.draw('torus', '#ffd86b', { roughness: 0.22, emissive: 0.46 });
    s.pop();
    s.push().translate(0, 2.5, 10.8).rotateZ(0.35).scale(3.0, 3.0, 1.1);
    r.draw('crescent3d', '#ffe084', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(0, 8.5, 0).scale(10.2, 15.5, 10.2);
    r.draw('cone', '#9828c4', { roughness: 0.36, emissive: 0.22, rim: 0.56, rimColor: '#f09eff' });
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
    r.draw('star3d', '#ffe888', { emissive: 0.92 });
    s.pop();
    s.pop();
    // Giant Lit Fuse-Bomb heaved overhead inside an Arcane `gear3d` Summoning Sigil before throwing!
    s.push().translate(-13.5 + windup * 5.0, 22.0 + heaveLift + (reduced ? 0 : Math.sin(age * 5) * 1.8), 6.8);
    s.push().rotateY(-age * 2.4).scale(10.5 * bombSwell, 1.4, 10.5 * bombSwell);
    r.draw('ringedDisc', '#e68aff', { alpha: 0.42, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI).rotateZ(age * (3.2 + windup * 4)).scale(8.8 * bombSwell, 8.8 * bombSwell, 0.85);
    r.draw('gear3d', '#f5a8ff', { alpha: 0.72, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().rotateY(age * 3.2).scale(9.8 * bombSwell, 1.6, 9.8 * bombSwell);
    r.draw('thinTorus', '#ff6ea8', { alpha: 0.76, emissive: 0.92, depthWrite: false });
    s.pop();
    s.push().scale(7.2 * bombSwell, 7.2 * bombSwell, 7.2 * bombSwell);
    r.draw('sphere', '#c9284c', { roughness: 0.20, emissive: 0.22, rim: 0.72, rimColor: '#ffb366' });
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
  } else if (e.kind === 'sentinel') {
    // 星铠重盾卫（Lv.4+ 高阶重甲单位，严格 1 head, 0 gem）：皇家蔚蓝重铠 + 鎏金十字巨塔盾 + 晨星战锤
    const slamLift = windup > 0 ? windup * 5.2 : 0;
    s.push().translate(0, 7.2 + bob * 0.6, 0);
    if (windup > 0.04) {
      s.push().translate(0, -5.8, 2.0).rotateY(age * 4.5).scale(22 + windup * 8, 1.4, 22 + windup * 8);
      r.draw('ringedDisc', '#52b8ff', { alpha: 0.48 + windup * 0.3, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
    drawEnemyLegs(r, gait * 0.8, move, { spreadX: 5.4, baseY: -3.4, footCol: '#1e3e7a', legCol: '#2e68b8', rimColor: '#8cecff', strideLen: 3.8, liftH: 2.0, footScale: 3.5, legH: 3.2 });
    s.push().translate(0, 5.2, -0.6).scale(14.4, 14.8, 12.6);
    r.draw('coat', tint('#2e68b8'), { roughness: 0.24, emissive: 0.12, rim: 0.84, rimColor: '#8cecff' });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * 12.2, 11.8, 0.5).rotateZ(pSide * -0.24).scale(5.2, 3.6, 5.2);
      r.draw('bellDome', '#ffd86b', { roughness: 0.16, emissive: 0.58 });
      s.pop();
      s.push().translate(pSide * 14.8, 13.0, 0.2).rotateZ(pSide * -0.28).scale(pSide * 4.4, 2.2, 1.2);
      r.draw('wing', '#fff4d2', { roughness: 0.20, emissive: 0.72 });
      s.pop();
    }
    // 圣殿骑士骷髅头部与鎏金羽冠头盔
    s.push().translate(0, 19.2, 1.0).scale(11.8, 11.2, 11.2);
    r.draw('head', tint('#fffaf2'), { roughness: 0.26, emissive: 0.16 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.1, 19.4, 10.6).scale(2.4, 2.6, 1.2);
      r.draw('lowSphere', '#52b8ff', { emissive: 0.98 });
      s.pop();
    }
    s.push().translate(0, 27.6, 0.8).scale(9.2, 5.2, 9.2);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.16, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 33.4, 0.8).scale(2.6, 7.6, 4.2);
    r.draw('crystalSpire', '#7ee8ff', { roughness: 0.12, emissive: 0.86 });
    s.pop();
    // 正面鎏金星十字巨塔盾
    s.push().translate(-9.8, 7.6 + slamLift, 11.6).rotateY(-0.22);
    s.push().scale(13.8, 19.6, 3.2);
    r.draw('softBox', tint('#1e468c'), { roughness: 0.22, emissive: 0.24, rim: 0.65, rimColor: '#8cecff' });
    s.pop();
    s.push().translate(0, 0, 1.8).rotateX(HALF_PI).scale(14.6, 1.4, 20.4);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.16, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 0, 2.0).scale(2.6, 16.2, 1.2);
    r.draw('softBox', '#ffd86b', { roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 1.6, 2.0).scale(10.6, 2.6, 1.2);
    r.draw('softBox', '#ffd86b', { roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 1.6, 2.9).rotateZ(age * 3.5).scale(3.6 + windup * 1.2);
    r.draw('star3d', '#8cecff', { emissive: 0.98 });
    s.pop();
    s.pop();
    // 右手晨星重锤
    s.push().translate(13.2, 10.5 + slamLift * 1.2, 4.6).rotateX(0.42 - windup * 0.55);
    s.push().scale(1.5, 16.5, 1.5);
    r.draw('cylinder', '#8c6648', { roughness: 0.34 });
    s.pop();
    s.push().translate(0, 9.2, 0).scale(4.6, 4.6, 4.6);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: 0.54 });
    s.pop();
    s.push().translate(0, 13.8, 0).scale(2.2, 4.8, 2.2);
    r.draw('cone', '#8cecff', { emissive: 0.92 });
    s.pop();
    s.pop();
    s.pop();
  } else if (e.kind === 'wraith') {
    // 裂空星镰灵（Lv.7+ 折跃刺客，严格 1 head, 0 gem）：暗紫幻影长袍 + 双持新月紫晶星镰 + 螺旋残影带
    const glide = reduced ? 0 : Math.sin(age * 6.4) * 3.2;
    const slashAngle = windup > 0 ? (-0.75 + windup * 1.45) : (reduced ? 0.35 : 0.35 + Math.sin(age * 7.8) * 0.28);
    s.push().translate(0, 10.5 + glide, 0).rotateX(0.16 + windup * 0.24);
    s.push().translate(0, -8.2, 0).rotateY(-age * 3.4).scale(16.5, 1.2, 16.5);
    r.draw('ringedDisc', '#e854b8', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    if (!reduced) {
      for (const rSide of [-1, 1]) {
        s.push().translate(rSide * 6.5, -2.5, -6.5).rotateY(age * 4.2 * rSide).scale(2.4, 13.5, 2.4);
        r.draw('twistedRibbon', rSide > 0 ? '#e854b8' : '#a864ff', { alpha: 0.62, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(0, 2.8, -0.8).scale(11.8, 15.2, 10.4);
    r.draw('coat', tint('#8c2878'), { roughness: 0.28, emissive: 0.28, rim: 0.72, rimColor: '#ff96e8' });
    s.pop();
    for (const mSide of [-1, 1]) {
      s.push().translate(mSide * 10.5, 9.8, -2.5).rotateZ(mSide * 0.32).scale(mSide * 7.4, 3.8, 1.6);
      r.draw('wing', '#d854b8', { roughness: 0.22, emissive: 0.66 });
      s.pop();
    }
    s.push().translate(0, 17.6, 1.2).scale(11.2, 10.8, 10.8);
    r.draw('head', tint('#fffaf2'), { roughness: 0.26, emissive: 0.18 });
    s.pop();
    s.push().translate(0, 24.6, 4.2).rotateZ(HALF_PI).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#ffd875', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.8, 17.8, 10.2).scale(2.5, 2.8, 1.2);
      r.draw('lowSphere', '#ff4ec8', { emissive: 0.99 });
      s.pop();
      // 双持新月紫晶星镰
      s.push().translate(side * 12.6, 9.2, 5.4).rotateZ(side * slashAngle).rotateX(0.52);
      s.push().scale(1.2, 16.8, 1.2);
      r.draw('cylinder', '#ffd468', { roughness: 0.20, emissive: 0.42 });
      s.pop();
      s.push().translate(side * 3.6, 8.2, 0).rotateZ(side > 0 ? 0.15 : Math.PI - 0.15).scale(8.8, 10.8, 2.2);
      r.draw('crescent3d', windup > 0 ? '#aef6ff' : '#ff86e2', { roughness: 0.12, emissive: 0.94 });
      s.pop();
      s.push().translate(0, 9.4, 0).scale(2.4);
      r.draw('star3d', '#fff4dc', { emissive: 0.96 });
      s.pop();
      s.pop();
    }
    s.pop();
  } else if (e.kind === 'prism') {
    // 棱镜星核兽（Lv.10+ 远古浑天星核机关，严格 0 head, 0 gem）：三环反转黄铜浑天轨 + 翡翠双锥棱镜核心
    const spinA = reduced ? 0.4 : age * 2.6;
    const floatY = 17.5 + (reduced ? 0 : Math.sin(age * 4.2) * 2.8);
    s.push().translate(0, floatY, 0);
    if (windup > 0.04) {
      s.push().translate(0, -floatY + 1.8, 0).rotateY(spinA * 1.6).scale(21 + windup * 7, 1.3, 21 + windup * 7);
      r.draw('ringedDisc', '#5ce8c2', { alpha: 0.52, emissive: 0.96, doubleSided: true, depthWrite: false });
      s.pop();
    }
    // 三道正交反转浑天仪金环
    s.push().rotateY(spinA).rotateX(0.55).scale(16.8, 1.6, 16.8);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.14, emissive: 0.78 });
    s.pop();
    s.push().rotateY(-spinA * 1.25).rotateZ(0.72).scale(14.4, 1.5, 14.4);
    r.draw('thinTorus', '#9ef6e4', { roughness: 0.14, emissive: 0.86 });
    s.pop();
    s.push().rotateX(HALF_PI + Math.sin(spinA) * 0.25).scale(18.2, 1.3, 18.2);
    r.draw('thinTorus', '#ffe69c', { alpha: 0.86, roughness: 0.16, emissive: 0.82 });
    s.pop();
    // 悬浮双锥翡翠棱镜星核
    s.push().rotateY(spinA * 1.4);
    s.push().translate(0, 4.6, 0).scale(6.8, 10.6, 6.8);
    r.draw('crystalSpire', tint('#5ce8c2'), { roughness: 0.08, emissive: 0.86, aniso: 0.96 });
    s.pop();
    s.push().translate(0, -4.6, 0).rotateX(Math.PI).scale(6.8, 10.6, 6.8);
    r.draw('crystalSpire', tint('#9ef8e2'), { roughness: 0.08, emissive: 0.86, aniso: 0.96 });
    s.pop();
    s.push().scale(4.6 + windup * 1.5);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
    s.pop();
    s.pop();
    for (let li = 0; li < 3; li++) {
      const la = spinA * 1.5 + (li / 3) * TAU;
      s.push().translate(Math.cos(la) * 16.8, Math.sin(la * 2) * 2.4, Math.sin(la) * 16.8).rotateY(-la);
      s.push().scale(2.4, 1.8, 2.4);
      r.draw('bellDome', '#ffd86b', { roughness: 0.16, emissive: 0.78 });
      s.pop();
      s.push().translate(0, 2.2, 0).scale(2.2);
      r.draw('star3d', '#5ce8c2', { emissive: 0.96 });
      s.pop();
      s.pop();
    }
    s.pop();
  } else if (e.kind === 'valkyrie') {
    // 星焰羽刃姬（Lv.12+ 炽翼女武神，严格 1 head, 0 gem）：玫瑰鎏金战甲 + 四片振翼炽羽 + 飞翼女武神冠 + 炽羽星刃戟
    const flap = reduced ? 0.22 : Math.sin(age * 7.2) * 0.34;
    const hover = reduced ? 0 : Math.sin(age * 5.0) * 2.8;
    s.push().translate(0, 9.5 + hover, 0);
    if (windup > 0.04) {
      s.push().translate(0, -8.2, 0).rotateY(age * 3.8).scale(19 + windup * 6, 1.2, 19 + windup * 6);
      r.draw('ringedDisc', '#ff68a8', { alpha: 0.48, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 3.0, -0.5).scale(11.4, 14.6, 10.2);
    r.draw('coat', tint('#d83276'), { roughness: 0.24, emissive: 0.26, rim: 0.65, rimColor: '#ffd878' });
    s.pop();
    s.push().translate(0, 7.6, 8.8).scale(5.2, 6.2, 2.2);
    r.draw('softBox', '#ffd878', { roughness: 0.16, emissive: 0.56 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 9.5, 11.5, -5.5).rotateY(wSide * (-0.36 - flap)).rotateZ(wSide * 0.28).scale(wSide * 13.5, 6.4, 2.0);
      r.draw('wing', '#ffd878', { roughness: 0.16, emissive: 0.86 });
      s.pop();
      s.push().translate(wSide * 8.6, 6.2, -5.8).rotateY(wSide * (-0.24 + flap * 0.7)).rotateZ(wSide * -0.18).scale(wSide * 10.4, 4.8, 1.8);
      r.draw('wing', '#ff68a8', { roughness: 0.18, emissive: 0.82 });
      s.pop();
    }
    s.push().translate(0, 18.2, 1.0).scale(11.0, 10.8, 10.6);
    r.draw('head', tint('#fffaf2'), { roughness: 0.24, emissive: 0.18 });
    s.pop();
    s.push().translate(0, 24.8, 0.5).scale(10.8, 5.6, 10.8);
    r.draw('bellDome', '#ffd452', { roughness: 0.16, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 29.2, 2.2).scale(2.8);
    r.draw('star3d', '#fff6dc', { emissive: 0.98 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.7, 18.2, 10.0).scale(2.4, 2.7, 1.2);
      r.draw('lowSphere', '#ff3d88', { emissive: 0.99 });
      s.pop();
      s.push().translate(side * 10.8, 24.2, 1.5).rotateZ(side * -0.32).scale(side * 6.4, 3.2, 1.4);
      r.draw('wing', '#fff4d8', { roughness: 0.16, emissive: 0.88 });
      s.pop();
    }
    // 右手持炽羽回旋星刃戟
    s.push().translate(13.2, 9.8, 5.2).rotateX(0.48 - windup * 0.55).rotateZ(-0.22);
    s.push().scale(1.3, 19.5, 1.3);
    r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 11.2, 0).scale(2.6, 7.6, 1.8);
    r.draw('crystalSpire', '#fff4dc', { roughness: 0.10, emissive: 0.94 });
    s.pop();
    s.push().translate(2.6, 8.8, 0).scale(6.8, 7.6, 1.8);
    r.draw('crescent3d', '#ff68a8', { roughness: 0.14, emissive: 0.92 });
    s.pop();
    s.pop();
    s.pop();
  } else if (e.kind === 'colossus') {
    // 星岩巨像兵（Lv.15+ 发条黑曜铁巨像，严格 1 head, 0 gem）：重铠发条炉芯 + 3 枚可逐层碎裂的环身星岩盾片
    const stomp = reduced ? 0 : Math.abs(Math.sin(age * 3.8)) * 1.8;
    const gearSpin = reduced ? 0.3 : age * 2.4;
    s.push().translate(0, 7.5 + stomp, 0);
    if (windup > 0.04) {
      s.push().translate(0, -6.2, 0).rotateY(-gearSpin * 1.4).scale(24 + windup * 8, 1.4, 24 + windup * 8);
      r.draw('ringedDisc', '#a68cff', { alpha: 0.52, emissive: 0.95, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 4.2, 0).scale(15.2, 16.4, 13.6);
    r.draw('coat', tint('#352856'), { roughness: 0.30, emissive: 0.22, rim: 0.62, rimColor: '#a68cff' });
    s.pop();
    s.push().translate(0, 8.6, 11.8).rotateZ(gearSpin).scale(6.4, 6.4, 2.2);
    r.draw('gear3d', '#ffd86b', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 8.6, 13.0).scale(3.1);
    r.draw('star3d', '#a68cff', { emissive: 0.98 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 14.6, 12.6, 0).rotateZ(side * -0.18).scale(6.8, 7.4, 8.2);
      r.draw('softBox', tint('#4d3b7a'), { roughness: 0.26, emissive: 0.28 });
      s.pop();
      s.push().translate(side * 15.6, 3.8, 3.6).scale(4.6, 9.2, 4.6);
      r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: 0.45 });
      s.pop();
    }
    s.push().translate(0, 20.4, 1.2).scale(12.2, 11.2, 11.4);
    r.draw('head', tint('#f2eaff'), { roughness: 0.26, emissive: 0.18 });
    s.pop();
    s.push().translate(0, 26.2, 0.8).scale(12.6, 6.2, 12.2);
    r.draw('bellDome', '#4d3b7a', { roughness: 0.20, emissive: 0.36 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.2, 20.4, 10.8).scale(2.7, 2.4, 1.3);
      r.draw('lowSphere', '#b388ff', { emissive: 0.99 });
      s.pop();
    }
    // 环绕护体星岩盾片（随受击逐枚碎裂减少）
    const shieldCount = Math.max(0, Math.min(3, Number.isFinite(e.rockShields) ? e.rockShields : 3));
    for (let si = 0; si < shieldCount; si++) {
      const sa = gearSpin * 1.15 + (si / 3) * TAU;
      s.push().translate(Math.cos(sa) * 23.5, 9.5 + Math.sin(sa * 2) * 1.8, Math.sin(sa) * 23.5).rotateY(-sa + HALF_PI);
      s.push().scale(5.6, 9.4, 2.4);
      r.draw('softBox', '#6b52a8', { roughness: 0.20, emissive: 0.56 });
      s.pop();
      s.push().translate(0, 0, 1.6).scale(2.2, 6.4, 1.6);
      r.draw('crystalSpire', '#d6c6ff', { roughness: 0.12, emissive: 0.92 });
      s.pop();
      s.push().translate(0, 5.8, 0).scale(2.1);
      r.draw('star3d', '#ffd86b', { emissive: 0.96 });
      s.pop();
      s.pop();
    }
    s.pop();
  } else if (e.kind === 'leviathan') {
    // 虚空星鲲灵（Lv.18+ 暗潮极光游鲲，严格 0 head, 0 gem）：流光蓝晶鲲躯 + 双层极光胸鳍 + 新月尾鳍 + 螺旋星带
    const swim = reduced ? 0 : Math.sin(age * 4.2);
    const finFlap = reduced ? 0.18 : swim * 0.36;
    s.push().translate(0, 15.5 + swim * 2.6, 0).rotateY(swim * 0.14);
    if (windup > 0.04) {
      s.push().translate(0, -13.5, 0).rotateY(age * 2.8).scale(22 + windup * 7, 1.2, 22 + windup * 7);
      r.draw('ringedDisc', '#38e8ff', { alpha: 0.48, emissive: 0.95, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().scale(12.6, 9.6, 17.4);
    r.draw('sphere', tint('#1c8ec8'), { roughness: 0.14, emissive: 0.46, rim: 0.82, rimColor: '#7ef4ff' });
    s.pop();
    s.push().translate(0, -2.4, 2.2).scale(10.2, 6.4, 13.8);
    r.draw('sphere', '#b8f8ff', { roughness: 0.16, emissive: 0.68 });
    s.pop();
    // 额前星冕光环与星鲲灵眼
    s.push().translate(0, 7.6, 8.2).rotateX(0.35).scale(6.8, 1.2, 6.8);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.14, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 9.4, 8.2).scale(3.1);
    r.draw('star3d', '#fff6d8', { emissive: 0.99 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.2, 1.8, 11.4).scale(2.4, 2.6, 1.4);
      r.draw('lowSphere', '#fff8dc', { emissive: 0.99 });
      s.pop();
      s.push().translate(side * 11.8, 0.8, 1.5).rotateZ(side * (-0.22 - finFlap)).rotateY(side * -0.25).scale(side * 14.5, 5.2, 2.4);
      r.draw('wing', '#38e8ff', { roughness: 0.14, emissive: 0.88 });
      s.pop();
      s.push().translate(side * 9.5, -1.5, -4.5).rotateZ(side * (-0.12 + finFlap * 0.7)).scale(side * 9.2, 3.6, 1.8);
      r.draw('wing', '#9ef8e4', { roughness: 0.16, emissive: 0.86 });
      s.pop();
    }
    // 渐变鲲尾与新月双尾鳍
    s.push().translate(0, 0.8, -16.5).rotateX(-HALF_PI + swim * 0.22);
    s.push().scale(6.2, 11.5, 5.2);
    r.draw('taperCyl', tint('#1878b4'), { roughness: 0.16, emissive: 0.42 });
    s.pop();
    s.push().translate(0, 7.2, 0).rotateX(HALF_PI).rotateZ(HALF_PI).scale(9.6, 9.6, 1.8);
    r.draw('crescent3d', '#7ef4ff', { roughness: 0.14, emissive: 0.90 });
    s.pop();
    s.pop();
    if (!reduced) {
      s.push().translate(0, 0, -21.5).rotateX(HALF_PI).rotateY(age * 3.2).scale(3.0, 14.5, 3.0);
      r.draw('twistedRibbon', '#38e8ff', { alpha: 0.64, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.pop();
  } else if (Object.hasOwn(STARPORT_CREATURES, e.kind)) {
    drawStarportCreature(r, e, STARPORT_CREATURES[e.kind], age, reduced, move, gait, windup, tint);
  } else {
    // R037: Blazing Vermilion TNT Powder-Keg Horned Skull Charger + 4 Brass `gear3d` Cogwheel Wheels & Rear Nitro Jets!
    const chargeLean = e.telegraph > 0 ? 0.36 : 0.11;
    const shudderX = (e.telegraph > 0 && !reduced) ? Math.sin(time * 42) * 1.45 : 0;
    const wheelSpin = reduced ? 0 : age * (e.telegraph > 0 ? 16 : 8.8);
    s.push().translate(shudderX, 15.5 + bob * 0.6, 0).rotateX(chargeLean);
    for (const wx of [-12.5, 12.5]) {
      for (const wz of [-6.5, 6.5]) {
        s.push().translate(wx, -10.5, wz).rotateX(wheelSpin);
        s.push().rotateZ(Math.PI * 0.5).scale(4.6, 2.2, 4.6);
        r.draw('cylinder', '#b8323e', { roughness: 0.30, emissive: 0.18, rim: 0.55, rimColor: '#ffd452' });
        s.pop();
        s.push().translate(wx < 0 ? -1.45 : 1.45, 0, 0).rotateY(HALF_PI).scale(4.5, 4.5, 0.65);
        r.draw('gear3d', '#f5c85c', { roughness: 0.18, emissive: 0.52 });
        s.pop();
        s.push().translate(wx < 0 ? -1.3 : 1.3, 0, 0).scale(0.6, 6.8, 1.4);
        r.draw('softBox', '#ffd452', { emissive: 0.45 });
        s.pop();
        s.push().translate(wx < 0 ? -1.65 : 1.65, 0, 0).rotateZ(HALF_PI).scale(1.6);
        r.draw('star3d', '#ffe878', { emissive: 0.78 });
        s.pop();
        s.pop();
      }
    }
    s.push().rotateX(Math.PI * 0.5).scale(15.2, 21.0, 15.2);
    r.draw('cylinder', tint('#ef3b39'), { roughness: 0.30, emissive: 0.22, rim: 0.62, rimColor: '#ffd452' });
    s.pop();
    for (const bz of [-5.5, 5.5]) {
      s.push().translate(0, 0, bz).rotateX(HALF_PI).scale(15.6, 3.2, 15.6);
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
      s.push().translate(0, -2.0, 21.5).rotateZ(reduced ? 0.3 : age * 6.4).rotateX(HALF_PI).scale(11.8 + windup * 3.2, 1.5, 11.8 + windup * 3.2);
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
    r.draw('head', '#fffaf2', { roughness: 0.26, emissive: 0.26, rim: 0.42, rimColor: '#ffe4c4' });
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

  // 八大星域元素战纹徽记（仅在高阶险度星域激活，0 gem, 0 head，不干扰基础图鉴断言）
  if (!e.boss && !e.goblin && (e.hazardTier || 1) > 1) {
    const crestCol = e.crestColor || '#7ed8ff';
    if (e.biomeTrait === 'frost_armor') {
      for (const side of [-1, 1]) {
        s.push().translate(side * 12.5, 22 + bob * 0.5, -2.0).rotateZ(side * -0.35).scale(2.1, 6.2, 2.1);
        r.draw('crystalSpire', '#9eefff', { alpha: 0.88, roughness: 0.10, emissive: 0.84 });
        s.pop();
      }
    } else if (e.biomeTrait === 'ember_rage') {
      for (const side of [-1, 1]) {
        s.push().translate(side * 11.5, 24 + bob * 0.5, -1.5).rotateZ(side * -0.42).scale(2.2, 5.8, 2.2);
        r.draw('cone', '#ff7b38', { emissive: 0.92 });
        s.pop();
      }
    } else if (e.biomeTrait === 'void_blink') {
      s.push().translate(0, 26 + bob * 0.5, -6.5).rotateZ(HALF_PI).scale(6.4, 6.4, 1.3);
      r.draw('crescent3d', '#e854b8', { alpha: 0.86, emissive: 0.92 });
      s.pop();
    } else {
      s.push().translate(0, 28 + bob * 0.5, -4.5).rotateY(reduced ? 0.2 : age * 2.8).scale(2.4);
      r.draw('star3d', crestCol, { alpha: 0.9, emissive: 0.92 });
      s.pop();
    }
  }

  // 王冠精英魔物专属鎏金帝冕光环（0 gem, 0 head）
  if (e.elite && !e.boss) {
    const crownY = 34 + bob * 0.6;
    s.push().translate(0, 1.2, 0).rotateY(reduced ? 0.2 : age * 2.2).scale((e.r || 18) * 1.18, 1.2, (e.r || 18) * 1.18);
    r.draw('ringedDisc', '#ffd452', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, crownY, 0).rotateY(reduced ? 0.3 : age * 2.6);
    s.push().scale(6.6, 1.5, 6.6);
    r.draw('thinTorus', '#ffd452', { roughness: 0.14, emissive: 0.90 });
    s.pop();
    s.push().translate(0, 3.2, 0).scale(3.1);
    r.draw('star3d', '#fff6d8', { emissive: 0.99 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 6.4, 1.2, 0).rotateZ(wSide * -0.28).scale(wSide * 3.8, 1.9, 1.1);
      r.draw('wing', '#ffe27a', { roughness: 0.18, emissive: 0.86 });
      s.pop();
    }
    s.pop();
  }

  s.pop(); // yawOffset
}

/** Render a crisp 3D Stereoscopic Hero Portrait onto a character-selection <canvas> with a Starlight Astrolabe pedestal. */
/** 在备战角色卡画布上渲染带星盘底座的 3D 立体英雄肖像。 */
export function render3DSurvivorPortrait(targetCanvas, heroId = 'bone', color = '#fff7ea', time = 0.4, yawOffset = 0, customRenderer = null, showcaseBurst = 0) {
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
    eye: [0, 30, 112],
    target: [0, 22, 0],
  });

  const heroElem = getHeroElementProfile(heroId);
  const heroArsenal = getHeroArsenalProfile(heroId);
  const burst = clamp(finite(showcaseBurst, 0), 0, 1);
  r.clearLights();
  r.addPointLight(36, 50, 48, 185, '#ffe8b2', 0.39);
  r.addPointLight(-36, 26, 36, 165, heroElem?.color || '#7ed4ff', 0.37);
  if (!r.beginFrame({
    upDir: [0, 1, 0],
    keyDir: [-0.40, 0.68, 0.62],
    keyColor: [0.92, 0.87, 0.83],
    skyAmb: [0.32, 0.40, 0.55],
    groundAmb: [0.10, 0.14, 0.28],
    rimColor: [0.88, 0.96, 1.00],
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
  const elemRingCol = heroElem?.color || '#7ee4ff';
  s.push().translate(0, 0.1, 0).rotateY(time * 0.65).scale(27.5, 1.8, 27.5);
  r.draw('ringedDisc', elemRingCol, { alpha: 0.48, emissive: 0.88, aniso: 1.05, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.6, 0).rotateY(time * 0.85).scale(19.5, 1.1, 19.5);
  r.draw('ringedDisc', '#ffe488', { alpha: 0.34, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.4, 0).rotateY(-time * 0.6).scale(29.2, 1.4, 29.2);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.58, emissive: 0.84, depthWrite: false });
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
    r.draw('crystalSpire', elemRingCol, { roughness: 0.12, emissive: 0.62, aniso: 0.95 });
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
    r.draw('star3d', i === 0 ? '#ffe478' : elemRingCol, { alpha: 0.88, emissive: 0.95 });
    s.pop();
  }
  r.drawShadow(0, 0.1, 0, 17, 12, 0.44);
  const previewCast = Math.max(0, Math.sin(time * 1.45) - 0.62) * 2.4;
  draw3DSurvivorHero(r, {
    variant: heroId,
    boneColor: '#fff7eb',
    time,
    walking: false,
    moveBlend: 0.14,
    gaitPhase: time * 4.4,
    swingSign: Math.sin(time * 0.72) >= 0 ? 1 : -1,
    facing: 1,
    headingYaw: 0.24 + yawOffset,
    attackPulse: Math.max(previewCast, burst),
    skillBurst: burst,
    celebrate: burst * 0.18,
  });
  if (burst > 0.02) {
    draw3DSkillBurst(r, {
      x: 0,
      y: 0,
      age: (1 - burst) * 0.95,
      duration: 0.95,
      color: heroArsenal?.accentColor || heroElem?.color || color,
      kind: heroId,
      awakened: false,
    }, time, false);
  }
  if (cssW >= 240) {
    const famSpec = getHeroFamiliarSpirit(heroId);
    if (famSpec) {
      const famAng = yawOffset + 0.62;
      const fx = Math.cos(famAng) * 20.5;
      const fz = Math.sin(famAng) * 14.5;
      s.push().translate(fx, 31.5 + Math.sin(time * 2.3) * 1.8, fz).rotateY(0.18 + yawOffset * 0.75).scale(0.76);
      draw3DFamiliarSpirit(r, {
        motif: famSpec.motif,
        color: famSpec.color,
        accent: famSpec.accent,
        ascended: false,
        time,
        reducedMotion: false,
      });
      s.pop();
    }
  }

  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  ctx.drawImage(r.canvas, 0, 0, targetCanvas.width, targetCanvas.height);
  return true;
}

/** Render a 3D Stereoscopic Bestiary Hazard / Boss Portrait onto an enemy card <canvas>. */
/** 在怪物图鉴卡片画布上渲染带九系元素星盘底座与交互偏航角的 3D 立体怪物与首领肖像。 */
export function render3DEnemyPortrait(targetCanvas, enemyId = 'ghost', time = 0.6, stage = 3, customRenderer = null, yawOffset = 0) {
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

  const enemyElem = getEnemyElementProfile(enemyId);
  r.clearLights();
  r.addPointLight(30, 48, 46, 175, '#ffdfa8', 0.78);
  r.addPointLight(-28, 22, 34, 150, enemyElem?.color || '#ff8e72', 0.66);
  if (!r.beginFrame({
    upDir: [0, 1, 0],
    keyDir: [-0.38, 0.68, 0.64],
    keyColor: [1.08, 1.00, 0.92],
    skyAmb: [0.38, 0.48, 0.72],
    groundAmb: [0.10, 0.14, 0.28],
    rimColor: [0.94, 0.92, 1.00],
  })) return false;

  const s = r.stack;
  const ringR = isBoss ? 24 : 15;
  const pedestalCol = isBoss ? '#ff3b4e' : (enemyElem?.color || '#ff5978');
  // Dark-Obsidian Contrast Cushion + Nine-Element Signature Bestiary 3D Turntable
  s.push().translate(0, -0.1, 0).scale(ringR * 1.18, 0.45, ringR * 1.18);
  r.draw('cylinder', '#050818', { alpha: 0.62, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.2, 0).rotateY(time * 0.9).scale(ringR * 1.12, 1.8, ringR * 1.12);
  r.draw('ringedDisc', pedestalCol, { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.3, 0).scale(ringR, 2.2, ringR);
  r.draw('thinTorus', pedestalCol, { alpha: 0.72, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, 0.45, 0).rotateY(-time * 1.2).scale(ringR * 0.72, 1.6, ringR * 0.72);
  r.draw('thinTorus', '#ffd468', { alpha: 0.62, emissive: 0.88, depthWrite: false });
  s.pop();
  for (let pk = 0; pk < 4; pk++) {
    const pa = (pk / 4) * TAU - time * 0.6;
    s.push().translate(Math.cos(pa) * (ringR * 0.96), 1.8, Math.sin(pa) * (ringR * 0.96));
    s.push().scale(1.6, isBoss ? 4.6 : 3.2, 1.6);
    r.draw('crystalSpire', pk % 2 === 0 ? '#ffd468' : pedestalCol, { roughness: 0.14, emissive: 0.72 });
    s.pop();
    s.push().translate(0, isBoss ? 2.8 : 2.1, 0).rotateZ(HALF_PI).scale(1.35, 1.35, 0.6);
    r.draw('crescent3d', '#ffe288', { roughness: 0.16, emissive: 0.84 });
    s.pop();
    s.push().translate(0, -0.8, 0).scale(2.1, 1.4, 2.1);
    r.draw('bellDome', pedestalCol, { roughness: 0.20, emissive: 0.46, doubleSided: true });
    s.pop();
    s.pop();
  }
  s.push().translate(0, 1.3, ringR * 0.98);
  s.push().rotateZ(HALF_PI).scale(isBoss ? 3.2 : 2.3, isBoss ? 3.2 : 2.3, 0.95);
  r.draw('crescent3d', pedestalCol, { roughness: 0.16, emissive: 0.88 });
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
  r.drawShadow(0, 0.1, 0, isBoss ? 22 : 14, isBoss ? 14 : 10, 0.44);
  s.push().rotateY(Math.sin(time * 0.9) * 0.42 + finite(yawOffset, 0));
  draw3DArenaEnemy(r, {
    kind: enemyId,
    boss: isBoss,
    stage: isBoss ? stage : 1,
    r: isBoss ? 24 : 16,
    age: time,
    flash: 0,
    slow: 0,
    telegraph: Math.max(0, Math.sin(time * 1.4) - 0.66) * 1.1,
  }, time, false, 0, { gaitPhase: time * 5.4, moveBlend: 0.62 });
  s.pop();

  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  ctx.drawImage(r.canvas, 0, 0, targetCanvas.width, targetCanvas.height);
  return true;
}

/** 绘制战场四大 3D 星界圣物（星陨圣剑匣、时空星沙漏、极光灵羽、超新星圣杯；严格 0 gem, 0 head）。 */
export function draw3DAstralRelic(r, relic, animT = 0, reduced = false) {
  const s = r.stack;
  const kind = relic.kind || 'star_blade';
  const col = relic.color || '#ffd468';
  const bob = reduced ? 0 : Math.sin(animT * 3.4 + (relic.id || 0)) * 3.2;
  const spin = reduced ? 0.35 : animT * 2.2;
  r.drawHalo?.(relic.x, -relic.y, 1.2, 28, 28, col, 0.34);

  s.push().translate(relic.x, -relic.y, 0);
  s.push().translate(0, 0, 1.4).rotateX(HALF_PI).scale(19.5, 1.8, 19.5);
  r.draw('cylinder', '#090f24', { roughness: 0.52, emissive: 0.08 });
  s.pop();
  s.push().translate(0, 0, 2.6).rotateZ(spin * 0.7).rotateX(HALF_PI).scale(21.5, 1.4, 21.5);
  r.draw('ringedDisc', col, { alpha: 0.56, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 3.0).rotateX(HALF_PI).scale(19.8, 1.8, 19.8);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.16, emissive: 0.86 });
  s.pop();

  s.push().translate(0, 0, 19 + bob).rotateX(HALF_PI).rotateY(spin);
  if (kind === 'star_blade') {
    // 星陨圣剑匣：中央鎏金主圣剑 + 四柄环绕护法星剑
    s.push().scale(2.8, 13.5, 1.8);
    r.draw('crystalSpire', '#fff6d8', { roughness: 0.10, emissive: 0.94 });
    s.pop();
    s.push().translate(0, -3.5, 0).rotateZ(HALF_PI).scale(6.2, 6.2, 1.5);
    r.draw('crescent3d', '#ffd468', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    for (let bi = 0; bi < 4; bi++) {
      const ba = spin * 1.4 + (bi / 4) * TAU;
      s.push().translate(Math.cos(ba) * 10.5, Math.sin(ba * 2) * 1.5, Math.sin(ba) * 10.5).scale(1.5, 7.6, 1.5);
      r.draw('crystalSpire', '#ffd468', { roughness: 0.12, emissive: 0.90 });
      s.pop();
    }
  } else if (kind === 'chrono_hourglass') {
    // 时空星沙漏：上下对称冰蓝晶锥与黄铜浑天星环
    for (const dir of [-1, 1]) {
      s.push().translate(0, dir * 4.8, 0).rotateX(dir > 0 ? Math.PI : 0).scale(5.6, 6.2, 5.6);
      r.draw('cone', '#7ee8ff', { alpha: 0.88, roughness: 0.10, emissive: 0.88 });
      s.pop();
      s.push().translate(0, dir * 8.2, 0).scale(6.8, 1.5, 6.8);
      r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: 0.68 });
      s.pop();
    }
    s.push().rotateZ(0.6).scale(11.2, 1.4, 11.2);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    s.push().scale(2.8);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
    s.pop();
  } else if (kind === 'aurora_plume') {
    // 极光灵羽：展开双层流光翠玉飞翼与新月星坠
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 5.2, 1.5, 0).rotateZ(wSide * -0.28).scale(wSide * 9.6, 5.2, 2.0);
      r.draw('wing', '#64f0c8', { roughness: 0.16, emissive: 0.88 });
      s.pop();
      s.push().translate(wSide * 3.8, -2.4, 0.8).rotateZ(wSide * -0.14).scale(wSide * 6.4, 3.2, 1.5);
      r.draw('wing', '#fff8e8', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    }
    s.push().translate(0, 4.5, 0).scale(3.4);
    r.draw('star3d', '#ffe888', { emissive: 0.98 });
    s.pop();
  } else if (kind === 'thunder_drum') {
    // 九霄雷鼓匣：紫金雷纹战鼓配四枚环绕发条雷轮（0 head, 0 gem）
    s.push().scale(7.2, 4.8, 7.2);
    r.draw('cylinder', '#6c3fc4', { roughness: 0.20, emissive: 0.62 });
    s.pop();
    for (const dir of [-1, 1]) {
      s.push().translate(0, dir * 2.6, 0).scale(7.8, 1.2, 7.8);
      r.draw('thinTorus', '#ffd86b', { roughness: 0.14, emissive: 0.88 });
      s.pop();
    }
    for (let di = 0; di < 4; di++) {
      const da = spin * 1.5 + (di / 4) * TAU;
      s.push().translate(Math.cos(da) * 11.2, 0, Math.sin(da) * 11.2).rotateY(-da).scale(3.2, 3.2, 1.2);
      r.draw('gear3d', '#b892ff', { roughness: 0.14, emissive: 0.90 });
      s.pop();
    }
    s.push().translate(0, 6.6, 0).scale(3.4);
    r.draw('star3d', '#ffe898', { emissive: 0.99 });
    s.pop();
  } else if (kind === 'dragon_seal') {
    // 万象龙魂玺：鎏金帝印方座配双金龙腾跃翼纹与龙珠（0 head, 0 gem）
    s.push().translate(0, -3.6, 0).scale(7.4, 4.4, 7.4);
    r.draw('softBox', '#d87a22', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 6.4, 2.2, 0).rotateZ(dSide * 0.28).scale(5.4, 6.2, 1.8);
      r.draw('crescent3d', '#ffd452', { roughness: 0.14, emissive: 0.92 });
      s.pop();
      s.push().translate(dSide * 8.2, 3.8, 0).rotateZ(dSide * -0.24).scale(dSide * 5.6, 2.8, 1.4);
      r.draw('wing', '#9ef6ff', { roughness: 0.16, emissive: 0.90 });
      s.pop();
    }
    s.push().translate(0, 4.6, 0).scale(3.8, 3.8, 3.8);
    r.draw('sphere', '#9ef6ff', { roughness: 0.10, emissive: 0.94 });
    s.pop();
    s.push().translate(0, 9.4, 0).scale(3.2);
    r.draw('star3d', '#ffd452', { emissive: 0.99 });
    s.pop();
  } else {
    // 超新星圣杯：鎏金圣爵底座与悬浮玫瑰星云宝珠
    s.push().translate(0, -5.8, 0).scale(5.4, 2.4, 5.4);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.16, emissive: 0.65 });
    s.pop();
    s.push().translate(0, -1.2, 0).rotateX(Math.PI).scale(7.2, 5.8, 7.2);
    r.draw('bellDome', '#ffd452', { roughness: 0.16, emissive: 0.74, doubleSided: true });
    s.pop();
    s.push().translate(0, 4.4, 0).scale(4.2, 4.2, 4.2);
    r.draw('sphere', '#ff86c8', { roughness: 0.12, emissive: 0.92 });
    s.pop();
    s.push().translate(0, 9.2, 0).scale(3.0);
    r.draw('star3d', '#fff4d8', { emissive: 0.99 });
    s.pop();
  }
  if (relic.ascended) {
    s.push().rotateX(0.45).rotateY(-spin * 1.4).scale(14.5, 1.8, 14.5);
    r.draw('arch', '#ffe278', { alpha: 0.88, emissive: 0.98, depthWrite: false });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制全部 8 位英雄专属精雕 3D 主武器飞弹（支持圣剑匣剑芒与暴击双翼特效；严格 0 gem, 0 head）。 */
export function draw3DHeroWeaponShot(r, b, heroId = 'bone', animT = 0, reducedMotion = false, relicBlade = false) {
  const s = r.stack;
  const cid = b.heroId || heroId || 'bone';
  if (b.starLance) {
    // 超武「破晓贯星枪」：贯穿全屏的曜金螺旋神枪与双翼音爆环（严格 0 head, 0 gem）
    const spinL = reducedMotion ? 0.4 : animT * 11.5;
    s.push().translate(b.x, -b.y, 18.5).rotateZ(-b.angle - HALF_PI);
    s.push().scale(b.r * 0.62, 24.5, b.r * 0.62);
    r.draw('crystalSpire', '#fff8e0', { roughness: 0.08, emissive: 0.97 });
    s.pop();
    s.push().translate(0, -4.5, 0).rotateY(spinL).scale(b.r * 1.35, 1.5, b.r * 1.35);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.92, emissive: 0.95, depthWrite: false });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * b.r * 0.95, -2.5, 0).rotateZ(lSide * -0.32).scale(lSide * 6.2, 3.4, 1.4);
      r.draw('wing', '#ffd86b', { roughness: 0.14, emissive: 0.92 });
      s.pop();
    }
    if (!reducedMotion) {
      s.push().translate(0, -12.5, 0).rotateY(-spinL).scale(2.8, 16.5, 2.8);
      r.draw('twistedRibbon', '#ffe278', { alpha: 0.76, emissive: 0.95, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 6.5, 0).scale(3.6);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
    s.pop();
    s.pop();
    return;
  }
  if (relicBlade) {
    s.push().translate(b.x, -b.y, 17.5).rotateZ(-b.angle - HALF_PI).scale(b.r * 0.55, 13.5, b.r * 0.55);
    r.draw('crystalSpire', '#ffd468', { alpha: 0.58, emissive: 0.96, depthWrite: false });
    s.pop();
  }
  if (b.boneStorm) {
    s.push().translate(b.x, -b.y, 17.8).rotateZ(-b.angle).scale(b.r * 1.45, b.r * 1.45, 1.1);
    r.draw('crescent3d', '#ffe066', { alpha: 0.78, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  if (cid === 'witch') {
    const wCol = b.crit ? '#ffe268' : '#7ef5dc';
    s.push().translate(b.x, -b.y, 18);
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#7ef5dc', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI).rotateY(animT * 8.5).scale(b.r * 1.45);
    r.draw('star3d', wCol, { emissive: 0.96, roughness: 0.12 });
    s.pop();
    s.push().rotateZ(-b.angle - HALF_PI).scale(b.r * 0.55, b.r * 2.1, b.r * 0.55);
    r.draw('crystalSpire', '#e8ffff', { emissive: 0.98, roughness: 0.08 });
    s.pop();
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('thinTorus', '#bffaff', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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
    if (!reducedMotion) {
      s.push().rotateZ(-b.angle - HALF_PI).translate(0, -b.r * 1.4, 0).scale(1.4, b.r * 1.8, 1.4);
      r.draw('twistedRibbon', '#7ef5dc', { alpha: 0.58, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.pop();
  } else if (cid === 'rogue') {
    const dCol = b.crit ? '#ffe066' : '#a4f2ff';
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('thinTorus', '#9ef6ff', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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
  } else if (cid === 'paladin') {
    // 圣铠骨骑：旋转鎏金圣十字重战锤
    const hCol = b.crit ? '#fff098' : '#ffe28a';
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle + animT * 10);
    s.push().scale(b.r * 0.46, 11.2, b.r * 0.46);
    r.draw('cylinder', '#d99b38', { roughness: 0.22, emissive: 0.45 });
    s.pop();
    s.push().translate(0, 4.6, 0).scale(b.r * 1.55, b.r * 0.95, b.r * 0.95);
    r.draw('softBox', hCol, { roughness: 0.16, emissive: 0.82 });
    s.pop();
    s.push().translate(0, 4.6, 1.2).rotateX(HALF_PI).scale(b.r * 0.85);
    r.draw('star3d', '#ffffff', { emissive: 0.98 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * b.r * 1.1, 1.2, 0).rotateZ(wSide * -0.28).scale(wSide * 2.8, 1.5, 0.9);
      r.draw('wing', '#fff6fc', { alpha: 0.86, emissive: 0.88 });
      s.pop();
    }
    s.pop();
  } else if (cid === 'corsair') {
    // 狂鲨船长：烈焰金箍皇家舰炮弹
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().scale(b.r * 1.08, b.r * 1.08, b.r * 1.08);
    r.draw('sphere', '#2b2038', { roughness: 0.20, emissive: 0.24, rim: 0.68, rimColor: '#ff7664' });
    s.pop();
    s.push().scale(b.r * 1.14, 1.8, b.r * 1.14);
    r.draw('torus', '#ffd468', { roughness: 0.16, emissive: 0.78 });
    s.pop();
    s.push().translate(0, -b.r * 1.4, 0).rotateX(Math.PI).scale(b.r * 0.82, 6.8, b.r * 0.82);
    r.draw('cone', b.crit ? '#ffe268' : '#ff7664', { alpha: 0.88, emissive: 0.96, depthWrite: false });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * b.r * 0.95, -1.2, 0).rotateZ(wSide * -0.32).scale(wSide * 2.6, 1.4, 0.9);
      r.draw('wing', '#fff6fc', { alpha: 0.82, emissive: 0.86 });
      s.pop();
    }
    s.pop();
  } else if (cid === 'archon') {
    // 雷霆天尊：九霄双月紫电战戟
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().scale(b.r * 0.42, 13.5, b.r * 0.42);
    r.draw('cylinder', '#ffd468', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 5.2, 0).scale(b.r * 0.68, 7.6, b.r * 0.56);
    r.draw('crystalSpire', '#8cecff', { roughness: 0.08, emissive: 0.96 });
    s.pop();
    for (const hSide of [-1, 1]) {
      s.push().translate(hSide * b.r * 0.72, 2.2, 0).rotateZ(hSide > 0 ? 0 : Math.PI).scale(b.r * 0.95, b.r * 1.15, 1.4);
      r.draw('crescent3d', '#ffc854', { roughness: 0.16, emissive: 0.90 });
      s.pop();
      s.push().translate(hSide * b.r * 0.95, -1.8, 0).rotateZ(hSide * -0.28).scale(hSide * 2.6, 1.4, 0.9);
      r.draw('wing', '#fff6fc', { alpha: 0.84, emissive: 0.88 });
      s.pop();
    }
    s.pop();
  } else if (cid === 'seraph') {
    // 炽天星皇：六翼圣裁日冕光剑
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().translate(0, 3.6, 0).scale(b.r * 0.68, 14.2, b.r * 0.48);
    r.draw('crystalSpire', '#fff6d8', { roughness: 0.08, emissive: 0.98 });
    s.pop();
    s.push().translate(0, -1.6, 0.4).rotateX(HALF_PI).scale(b.r * 0.95);
    r.draw('star3d', '#ff85b8', { emissive: 0.96 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * b.r * 1.05, -0.8, 0).rotateZ(wSide * -0.26).scale(wSide * 3.8, 1.9, 1.0);
      r.draw('wing', '#fff6fc', { alpha: 0.90, emissive: 0.92 });
      s.pop();
      s.push().translate(wSide * b.r * 0.82, -3.2, 0).rotateZ(wSide * -0.44).scale(wSide * 2.6, 1.3, 0.8);
      r.draw('wing', '#ffe48c', { alpha: 0.88, emissive: 0.90 });
      s.pop();
    }
    s.pop();
  } else if (cid === 'sovereign') {
    // 银河星帝：万象破晓金龙星枪
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().translate(0, 4.0, 0).scale(b.r * 0.76, 15.0, b.r * 0.62);
    r.draw('crystalSpire', '#ffd452', { roughness: 0.10, emissive: 0.96 });
    s.pop();
    s.push().translate(0, 0.5, 0).scale(b.r * 1.15, 1.6, b.r * 1.15);
    r.draw('thinTorus', '#9ef6ff', { emissive: 0.94 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * b.r * 1.12, -0.4, 0).rotateZ(wSide * -0.30).scale(wSide * 3.9, 2.0, 1.1);
      r.draw('wing', '#fff6fc', { alpha: 0.90, emissive: 0.92 });
      s.pop();
    }
    if (!reducedMotion) {
      s.push().translate(0, -5.2, 0).rotateY(animT * 9).scale(2.2, 10.5, 2.2);
      r.draw('twistedRibbon', '#9ef6ff', { alpha: 0.70, emissive: 0.96, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.pop();
  } else if (cid === 'xiyin') {
    // 冬鲸娘·汐音：雪鲸冰海漩涡弹（0 head, 0 gem）
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().scale(b.r * 1.05, b.r * 1.65, b.r * 0.95);
    r.draw('sphere', '#56b4ff', { roughness: 0.12, emissive: 0.90, rim: 0.85, rimColor: '#ffffff' });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * b.r * 0.85, -b.r * 1.2, 0).rotateZ(wSide * -0.38).scale(wSide * 3.4, 1.8, 1.0);
      r.draw('wing', '#1e4294', { roughness: 0.18, emissive: 0.78 });
      s.pop();
    }
    s.push().translate(0, b.r * 0.5, 0.8).rotateY(animT * 8).scale(b.r * 0.95);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
    s.pop();
    s.pop();
  } else if (cid === 'linxue') {
    // 灵鹿姬·凛雪：霜林极光冰晶箭（0 head, 0 gem）
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle - HALF_PI);
    s.push().translate(0, 3.8, 0).scale(b.r * 0.68, 15.2, b.r * 0.56);
    r.draw('crystalSpire', '#64f0c8', { roughness: 0.08, emissive: 0.96 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * b.r * 0.95, -2.2, 0).rotateZ(wSide * -0.30).scale(wSide * 3.6, 1.8, 1.0);
      r.draw('wing', '#e8fff8', { alpha: 0.90, emissive: 0.92 });
      s.pop();
    }
    s.push().translate(0, -4.5, 0).scale(b.r * 0.85);
    r.draw('star3d', '#ffd27d', { emissive: 0.98 });
    s.pop();
    s.pop();
  } else if (cid === 'miaoxing') {
    // 灵猫娘·喵星：九喵虹彩四芒星梭（0 head, 0 gem）
    s.push().translate(b.x, -b.y, 18);
    s.push().rotateX(HALF_PI).rotateY(animT * 10).scale(b.r * 1.55);
    r.draw('star3d', '#ff8598', { emissive: 0.96, roughness: 0.10 });
    s.pop();
    s.push().rotateZ(animT * 6).rotateX(HALF_PI).scale(b.r * 1.35, 1.2, b.r * 1.35);
    r.draw('thinTorus', '#76e8ff', { emissive: 0.95 });
    s.pop();
    s.push().scale(b.r * 0.72);
    r.draw('star3d', '#ffe268', { emissive: 0.99 });
    s.pop();
    s.pop();
  } else if (cid === 'yaohua') {
    // 金葵姬·曜华：金葵炽阳盛放日轮（0 head, 0 gem）
    s.push().translate(b.x, -b.y, 18);
    s.push().rotateZ(animT * 9).scale(b.r * 1.48, b.r * 1.48, 1.1);
    r.draw('gear3d', '#ff9f1c', { roughness: 0.14, emissive: 0.94 });
    s.pop();
    s.push().rotateX(HALF_PI).rotateY(-animT * 7).scale(b.r * 1.45);
    r.draw('star3d', '#ffd166', { emissive: 0.98 });
    s.pop();
    s.push().scale(b.r * 0.65);
    r.draw('sphere', '#e63946', { emissive: 0.92 });
    s.pop();
    s.pop();
  } else {
    const bCol = b.crit ? '#ffe066' : '#fff8eb';
    const bMat = { emissive: b.crit ? 0.88 : 0.52, roughness: 0.22 };
    s.push().translate(b.x, -b.y, 18).rotateZ(-b.angle + animT * 12);
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#ffe484', { alpha: 0.01, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(0.05, 0.05, 0.05);
    r.draw('thinTorus', '#ffe898', { alpha: 0.01, emissive: 0.90, depthWrite: false });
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
    s.push().translate(b.x, -b.y, 18).scale(0.05, 0.05, 0.05);
    r.draw('ringedDisc', '#ffe68a', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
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
    if (!reducedMotion) {
      s.push().translate(b.x - (b.vx || 0) * 0.016, -(b.y - (b.vy || 0) * 0.016), 18).rotateZ(-b.angle - HALF_PI).scale(2.8, 12, 2.8);
      r.draw('twistedRibbon', '#ffe880', { alpha: 0.68, emissive: 0.95, doubleSided: true, depthWrite: false });
      s.pop();
    }
  } else if (!reducedMotion && (cid === 'witch' || cid === 'rogue')) {
    s.push().translate(b.x - (b.vx || 0) * 0.014, -(b.y - (b.vy || 0) * 0.014), 18).rotateZ(-b.angle - HALF_PI).scale(1.8, 8.6, 1.8);
    r.draw('twistedRibbon', cid === 'witch' ? '#8ef8e4' : '#9ef2ff', { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
  }
}

/** 绘制英雄主动觉醒大招的 3D 立体阵图与环身武器幻象（严格 0 gem, 0 head）。 */
export function draw3DSkillBurst(r, burst, animT = 0, reduced = false) {
  const s = r.stack;
  const prog = clamp(finite(burst.age, 0) / Math.max(0.1, finite(burst.duration, 0.95)), 0, 1);
  const alpha = (1 - prog) * 0.86;
  if (alpha <= 0.02) return;
  const rad = 28 + prog * 145;
  const col = burst.color || '#ffd878';
  const kind = burst.kind || 'bone';
  s.push().translate(burst.x, -burst.y, 2.5);
  s.push().rotateZ(prog * 3.2).rotateX(HALF_PI).scale(rad, 1.4, rad);
  r.draw('ringedDisc', col, { alpha: alpha * 0.45, emissive: 0.95, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 12 + prog * 14).rotateX(HALF_PI).scale(rad * 0.88, 1.8, rad * 0.88);
  r.draw('thinTorus', col, { alpha, emissive: 0.96, depthWrite: false });
  s.pop();
  const count = kind === 'seraph' || kind === 'sovereign' ? 8 : 6;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + (reduced ? 0 : animT * 3.8);
    s.push().translate(Math.cos(a) * rad * 0.86, Math.sin(a) * rad * 0.86, 14 + prog * 18).rotateZ(a + HALF_PI);
    if (kind === 'witch') {
      s.push().rotateX(HALF_PI).scale(3.6, 12.5, 3.6);
      r.draw('crystalSpire', '#9ef8ee', { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (kind === 'rogue') {
      s.push().scale(7.5, 7.5, 1.6);
      r.draw('crescent3d', '#9ef6ff', { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (kind === 'seraph' || kind === 'sovereign') {
      s.push().rotateX(HALF_PI).scale(3.4, 14.5, 3.4);
      r.draw('crystalSpire', '#fff4b8', { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
      s.push().translate(0, 0, 2.0).scale(6.8, 3.2, 1.4);
      r.draw('wing', '#fff8ee', { alpha, emissive: 0.94, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateX(HALF_PI).scale(4.2);
      r.draw('star3d', col, { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  if (burst.awakened) {
    const outerR = rad * 1.18;
    const revSpin = reduced ? 0 : -animT * 4.4;
    s.push().translate(0, 0, 18 + prog * 18).rotateZ(revSpin).rotateX(HALF_PI).scale(outerR, 1.9, outerR);
    r.draw('thinTorus', '#ffe888', { alpha: alpha * 0.92, emissive: 0.98, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, 22 + prog * 16).rotateZ(-revSpin * 0.8).rotateX(HALF_PI + 0.38).scale(outerR * 0.94, 2.2, outerR * 0.94);
    r.draw('arch', col, { alpha: alpha * 0.82, emissive: 0.96, depthWrite: false });
    s.pop();
    for (let k = 0; k < 8; k++) {
      const ka = (k / 8) * TAU + revSpin;
      s.push().translate(Math.cos(ka) * outerR, Math.sin(ka) * outerR, 20 + prog * 18).rotateZ(ka + HALF_PI).scale(6.8, 6.8, 1.8);
      r.draw('crescent3d', '#fff4b8', { alpha: alpha * 0.94, emissive: 0.98, depthWrite: false });
      s.pop();
    }
  }
  s.pop();
}

/** 绘制命中、暴击与敌人消灭的 3D 碎星冲击反馈，使用短促的环、碎片和收束光带增强打击感。 */
export function draw3DImpactBurst(r, burst, animT = 0, reduced = false) {
  if (!burst) return;
  const s = r.stack;
  const duration = Math.max(0.08, finite(burst.duration, 0.2));
  const progress = clamp(finite(burst.age, 0) / duration, 0, 1);
  const fade = 1 - progress;
  if (fade <= 0.02) return;
  const base = Math.max(8, finite(burst.r, 12));
  const defeat = Boolean(burst.defeat);
  const radius = base * (defeat ? 0.9 + progress * 3.4 : 0.55 + progress * 1.65);
  const color = burst.color || '#ff9c73';
  const accent = burst.accent || '#fff0c2';
  const spin = reduced ? 0.18 : animT * (defeat ? 4.8 : 8.6) + progress * 2.4;
  s.push().translate(finite(burst.x), -finite(burst.y), 17);
  s.push().rotateX(HALF_PI).rotateZ(spin).scale(radius, 1.15, radius);
  r.draw('ringedDisc', color, { alpha: fade * (defeat ? 0.34 : 0.22), emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateX(HALF_PI).rotateZ(-spin * 0.7).scale(radius * 0.9, 1.5, radius * 0.9);
  r.draw('thinTorus', accent, { alpha: fade * (defeat ? 0.92 : 0.78), emissive: 0.98, depthWrite: false });
  s.pop();
  const count = defeat ? 10 : (burst.crit ? 7 : 5);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + spin * 0.18;
    const spread = radius * (0.72 + ((i * 17) % 5) * 0.06);
    const lift = 4 + (i % 3) * 2 + progress * (defeat ? 22 : 10);
    s.push().translate(Math.cos(angle) * spread, Math.sin(angle) * spread, lift).rotateZ(angle + HALF_PI).rotateY(spin * (i % 2 ? 0.3 : -0.22));
    if (defeat) {
      s.push().rotateX(HALF_PI).scale(2.4 + (i % 3) * .6, 6.8 + progress * 7, 2.4 + (i % 2) * .5);
      r.draw('crystalSpire', i % 2 ? color : accent, { alpha: fade * .82, emissive: 0.96, depthWrite: false });
      s.pop();
    } else {
      s.scale(2.1 + (i % 2) * .8);
      r.draw('star3d', i % 2 ? accent : color, { alpha: fade * .9, emissive: 0.98, depthWrite: false });
    }
    s.pop();
  }
  if (defeat) {
    s.push().rotateX(HALF_PI).rotateZ(-spin).scale(radius * .62, 1.1, radius * .62);
    r.draw('ringedDisc', accent, { alpha: fade * .22, emissive: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 绘制六大跨系元素交响复合反应引爆时的 3D 双轨冲击波与环旋元素晶簇（严格 0 gem, 0 head）。 */
export function draw3DElementalReactionBurst(r, rb, animT = 0, reduced = false) {
  if (!rb) return;
  const prog = clamp(finite(rb.age, 0) / Math.max(0.1, finite(rb.duration, 0.62)), 0, 1);
  const alpha = (1 - prog) * 0.9;
  if (alpha <= 0.02) return;
  const s = r.stack;
  const maxR = Math.max(54, finite(rb.r, 125));
  const rad = 16 + prog * maxR * 0.78;
  const col = rb.color || '#67e8f9';
  const acc = rb.accent || '#fde047';
  const spin = reduced ? 0.2 : animT * 4.6 + prog * 3.4;

  s.push().translate(rb.x, -rb.y, 4.0);
  s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad, 1.5, rad);
  r.draw('thinTorus', col, { alpha, emissive: 0.96, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 8 + prog * 14).rotateZ(-spin * 0.85).rotateX(HALF_PI + 0.32).scale(rad * 0.72, 1.3, rad * 0.72);
  r.draw('thinTorus', acc, { alpha: alpha * 0.85, emissive: 0.96, depthWrite: false });
  s.pop();

  const shardCount = 6;
  for (let i = 0; i < shardCount; i++) {
    const a = (i / shardCount) * TAU + spin;
    const dist = rad * 0.82;
    s.push().translate(Math.cos(a) * dist, Math.sin(a) * dist, 10 + prog * 16).rotateZ(a + HALF_PI);
    if (rb.id === 'shatter_prism' || rb.id === 'electro_surge') {
      s.push().rotateX(HALF_PI).scale(2.8, 9.6, 2.8);
      r.draw('crystalSpire', i % 2 === 0 ? col : acc, { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
    } else if (rb.id === 'firestorm_cyclone' || rb.id === 'astral_collapse') {
      s.push().scale(6.2, 6.2, 1.6);
      r.draw('crescent3d', i % 2 === 0 ? col : acc, { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateX(HALF_PI).scale(3.6);
      r.draw('star3d', i % 2 === 0 ? col : acc, { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 绘制 [F] 英雄战技触发的四大本命星灵合击奥义 3D 阵图与立体环旋图腾（严格 0 gem, 0 head）。 */
export function draw3DFamiliarUnisonBurst(r, ub, animT = 0, reduced = false) {
  if (!ub) return;
  const prog = clamp(finite(ub.age, 0) / Math.max(0.1, finite(ub.duration, 0.88)), 0, 1);
  const alpha = (1 - prog) * 0.92;
  if (alpha <= 0.02) return;
  const s = r.stack;
  const maxR = Math.max(90, finite(ub.r, 235));
  const rad = 28 + prog * maxR * 0.82;
  const col = ub.color || '#67e8f9';
  const acc = ub.accent || '#fde047';
  const spin = reduced ? 0.3 : animT * 3.8 + prog * 3.2;
  const count = ub.ascended ? 8 : 6;

  s.push().translate(ub.x, -ub.y, 4.5);
  s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad, 1.8, rad);
  r.draw('thinTorus', col, { alpha, emissive: 0.97, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 10 + prog * 16).rotateZ(-spin * 1.1).rotateX(HALF_PI + 0.28).scale(rad * 0.76, 1.5, rad * 0.76);
  r.draw('thinTorus', acc, { alpha: alpha * 0.88, emissive: 0.98, depthWrite: false });
  s.pop();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + spin;
    const dist = rad * 0.84;
    s.push().translate(Math.cos(a) * dist, Math.sin(a) * dist, 12 + prog * 18).rotateZ(a + HALF_PI);
    if (ub.motif === 'whale') {
      s.push().scale(6.8, 6.8, 1.8);
      r.draw('crescent3d', i % 2 === 0 ? col : acc, { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (ub.motif === 'antler') {
      s.push().rotateX(HALF_PI).scale(3.0, 11.2, 3.0);
      r.draw('crystalSpire', i % 2 === 0 ? col : acc, { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
    } else if (ub.motif === 'starcat') {
      s.push().rotateX(HALF_PI).scale(4.4);
      r.draw('star3d', i % 2 === 0 ? col : acc, { alpha, emissive: 0.99, depthWrite: false });
      s.pop();
    } else {
      s.push().scale(5.4, 3.4, 1.6);
      r.draw('wing', i % 2 === 0 ? col : acc, { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 绘制第 3+ 星章四象元素冠冕精英的 3D 旋转棱镜护幕与悬浮帝星冠冕（严格 0 gem, 0 head）。 */
export function draw3DElementalChampionCrown(r, ent, animT = 0, reduced = false) {
  if (!ent || !ent.champion) return;
  const s = r.stack;
  const col = ent.championColor || '#38bdf8';
  const acc = ent.championAccent || '#fde047';
  const rad = Math.max(16, finite(ent.r, 20)) * 1.38;
  const spin = reduced ? 0.25 : animT * 2.8;
  const bob = reduced ? 0 : Math.sin(animT * 4.2 + finite(ent.id, 0)) * 2.2;
  const wardOn = (ent.championWardHp || 0) > 0;

  s.push().translate(ent.x, -ent.y, 2.2);
  s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad, 1.3, rad);
  r.draw('thinTorus', col, { alpha: wardOn ? 0.86 : 0.42, emissive: 0.96, depthWrite: false });
  s.pop();
  if (wardOn) {
    for (let i = 0; i < 4; i++) {
      const a = -spin * 1.15 + (i / 4) * TAU;
      s.push().translate(Math.cos(a) * rad, Math.sin(a) * rad, 13 + bob).rotateZ(a + HALF_PI).rotateX(HALF_PI).scale(2.1, 7.6, 2.1);
      r.draw('crystalSpire', i % 2 === 0 ? col : acc, { alpha: 0.90, emissive: 0.98, depthWrite: false });
      s.pop();
    }
  }
  s.push().translate(0, 0, Math.max(28, finite(ent.r, 20) * 1.95) + bob).rotateZ(spin * 1.4).rotateX(HALF_PI).scale(3.6);
  r.draw('star3d', acc, { alpha: 0.95, emissive: 0.99, depthWrite: false });
  s.pop();
  s.pop();
}

/** 绘制 [SPACE] 九系元素冲刺留下的 3D 踏星轨迹星痕（三节点流光踏环与元素晶簇，严格 0 gem, 0 head）。 */
export function draw3DDashWake(r, dw, animT = 0, reduced = false) {
  if (!dw || dw.life <= 0) return;
  const maxLife = Math.max(0.2, finite(dw.maxLife, 2.2));
  const alpha = clamp(finite(dw.life, 0) / maxLife, 0, 1) * 0.86;
  if (alpha <= 0.03) return;
  const s = r.stack;
  const col = dw.color || '#38bdf8';
  const acc = dw.accent || '#fde047';
  const spin = reduced ? 0.3 : animT * 3.4;
  const ang = Math.atan2(finite(dw.y1, 0) - finite(dw.y0, 0), finite(dw.x1, 0) - finite(dw.x0, 0));

  for (let i = 0; i < 3; i++) {
    const t = i / 2;
    const nx = finite(dw.x0, 0) + (finite(dw.x1, 0) - finite(dw.x0, 0)) * t;
    const ny = finite(dw.y0, 0) + (finite(dw.y1, 0) - finite(dw.y0, 0)) * t;
    const rad = 16 + i * 3.2;
    s.push().translate(nx, -ny, 2.2 + i * 0.6);
    s.push().rotateZ(spin + i * 0.6).rotateX(HALF_PI).scale(rad, 1.2, rad);
    r.draw('thinTorus', i % 2 === 0 ? col : acc, { alpha, emissive: 0.96, depthWrite: false });
    s.pop();
    if (!reduced && i === 1) {
      s.push().translate(0, 0, 5.5).rotateZ(-ang - HALF_PI).scale(3.4, 22, 2.2);
      r.draw('twistedRibbon', col, { alpha: alpha * 0.76, emissive: 0.95, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 0, 8.5).rotateZ(spin * 1.25);
    if (dw.motif === 'spire') {
      s.push().rotateX(HALF_PI).scale(2.2, 8.4, 2.2);
      r.draw('crystalSpire', i === 1 ? acc : col, { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
    } else if (dw.motif === 'wave') {
      s.push().scale(5.2, 5.2, 1.4);
      r.draw('crescent3d', i === 1 ? acc : col, { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (dw.motif === 'wing') {
      s.push().scale(4.8, 2.8, 1.4);
      r.draw('wing', i === 1 ? acc : col, { alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateX(HALF_PI).scale(3.4);
      r.draw('star3d', i === 1 ? acc : col, { alpha, emissive: 0.98, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制万象三律交响劫觉醒/重奏时的 3D 棱镜星环超新星爆发（严格 0 gem, 0 head）。 */
export function draw3DGrandConvergenceBurst(r, cb, animT = 0, reduced = false) {
  if (!cb) return;
  const prog = clamp(finite(cb.age, 0) / Math.max(0.1, finite(cb.duration, 0.96)), 0, 1);
  const alpha = (1 - prog) * 0.92;
  if (alpha <= 0.02) return;
  const s = r.stack;
  const maxR = Math.max(120, finite(cb.r, 280));
  const rad = 32 + prog * maxR * 0.86;
  const col = cb.color || '#7ef9ff';
  const acc = cb.accent || '#ffe278';
  const spin = reduced ? 0.35 : animT * 4.2 + prog * 3.8;

  s.push().translate(cb.x, -cb.y, 4.8);
  s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad, 1.9, rad);
  r.draw('thinTorus', col, { alpha, emissive: 0.98, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 12 + prog * 18).rotateZ(-spin * 1.15).rotateX(HALF_PI + 0.34).scale(rad * 0.74, 1.6, rad * 0.74);
  r.draw('thinTorus', acc, { alpha: alpha * 0.9, emissive: 0.98, depthWrite: false });
  s.pop();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + spin;
    const dist = rad * 0.85;
    s.push().translate(Math.cos(a) * dist, Math.sin(a) * dist, 14 + prog * 20).rotateZ(a + HALF_PI);
    if (i % 2 === 0) {
      s.push().rotateX(HALF_PI).scale(3.0, 11.4, 3.0);
      r.draw('crystalSpire', col, { alpha, emissive: 0.99, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateX(HALF_PI).scale(4.5);
      r.draw('star3d', acc, { alpha, emissive: 0.99, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 绘制占领符文方尖碑后觉醒的八大星域 3D 守护星灵哨塔（基座双星环 + 棱柱塔身 + 追踪炮冠，严格 0 gem, 0 head）。 */
export function draw3DGuardianTurret(r, tr, animT = 0, reduced = false) {
  if (!tr || tr.expired || tr.life <= 0) return;
  const s = r.stack;
  const col = tr.color || '#fde047';
  const acc = tr.accent || '#7ee8ff';
  const spin = reduced ? 0.3 : animT * 2.5;
  const bob = reduced ? 0 : Math.sin(animT * 3.8 + finite(tr.id, 0)) * 2.2;
  const aim = finite(tr.aimAngle, 0);

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(tr.x, -tr.y, 0.85, 22, 22, col, 0.28);
  }
  s.push().translate(tr.x, -tr.y, 1.5);
  s.push().rotateZ(spin * 0.7).rotateX(HALF_PI).scale(22, 1.4, 22);
  r.draw('ringedDisc', col, { alpha: 0.46, emissive: 0.95, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 5).rotateZ(-spin).rotateX(HALF_PI).scale(16, 1.4, 16);
  r.draw('thinTorus', acc, { alpha: 0.88, emissive: 0.97, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 12).rotateX(HALF_PI).scale(4.6, 18, 4.6);
  r.draw('cylinder', '#1e293b', { roughness: 0.32, emissive: 0.24, rim: 0.65, rimColor: col });
  s.pop();
  s.push().translate(0, 0, 26 + bob).rotateZ(-aim);
  s.push().rotateX(HALF_PI).scale(4.2, 12.5, 4.2);
  r.draw('crystalSpire', col, { alpha: 0.95, emissive: 0.97 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(0, side * 6.8, -1.5).rotateZ(side * 0.28).scale(4.8, 2.5, 1.3);
    r.draw('wing', acc, { alpha: 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 0, 7.2).rotateZ(spin * 1.5).rotateX(HALF_PI).scale(4.0);
  r.draw('star3d', acc, { emissive: 0.99, roughness: 0.12 });
  s.pop();
  s.pop();
  s.pop();
}

/** 绘制战场四象元素共鸣星阵（双层逆旋星盘 + 4 座悬浮元素晶塔，严格 0 gem, 0 head）。 */
export function draw3DElementalNexus(r, nx, animT = 0, reduced = false) {
  if (!nx || nx.used) return;
  const s = r.stack;
  const col = nx.color || '#38bdf8';
  const acc = nx.accent || '#bae6fd';
  const rad = Math.max(24, finite(nx.r, 26)) * 1.25;
  const spin = reduced ? 0.3 : animT * 2.2;
  const bob = reduced ? 0 : Math.sin(animT * 3.4 + finite(nx.id, 0)) * 2.6;
  if (typeof r.drawHalo === 'function') {
    r.drawHalo(nx.x, -nx.y, 0.9, rad * 0.75, rad * 0.75, col, 0.22);
  }
  s.push().translate(nx.x, -nx.y, 1.6);
  s.push().rotateZ(spin * 0.75).rotateX(HALF_PI).scale(rad, 1.4, rad);
  r.draw('ringedDisc', col, { alpha: 0.42, emissive: 0.95, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 4 + bob * 0.4).rotateZ(-spin).rotateX(HALF_PI).scale(rad * 0.84, 1.6, rad * 0.84);
  r.draw('thinTorus', acc, { alpha: 0.86, emissive: 0.97, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 14 + bob).rotateZ(spin * 1.4).rotateX(HALF_PI).scale(4.6);
  r.draw('star3d', col, { alpha: 0.95, emissive: 0.99, depthWrite: false });
  s.pop();
  for (let i = 0; i < 4; i++) {
    const a = spin + (i / 4) * TAU;
    s.push().translate(Math.cos(a) * rad * 0.82, Math.sin(a) * rad * 0.82, 10 + bob).rotateZ(a + HALF_PI).rotateX(HALF_PI).scale(2.5, 9.5, 2.5);
    r.draw('crystalSpire', i % 2 === 0 ? col : acc, { alpha: 0.9, emissive: 0.98, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 绘制角色在 15/35/65/100 连斩阶下的 3D 星律逆旋速度环与节拍星刃（严格 0 gem, 0 head）。 */
export function draw3DComboTempoHalo(r, px, py, comboTier, animT = 0, reduced = false) {
  if (!comboTier || comboTier.tier < 1) return;
  const s = r.stack;
  const col = comboTier.color || '#7ee8ff';
  const acc = comboTier.accent || '#ffe278';
  const tier = comboTier.tier;
  const rad = 24 + tier * 3.2;
  const spin = reduced ? 0.35 : animT * (2.6 + tier * 0.75);

  s.push().translate(px, -py, 2.8);
  s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad, 1.3, rad);
  r.draw('thinTorus', col, { alpha: 0.72, emissive: 0.97, depthWrite: false });
  s.pop();
  if (tier >= 2) {
    s.push().translate(0, 0, 3.6).rotateZ(-spin * 1.15).rotateX(HALF_PI + 0.18).scale(rad * 0.84, 1.2, rad * 0.84);
    r.draw('thinTorus', acc, { alpha: 0.68, emissive: 0.97, depthWrite: false });
    s.pop();
  }
  const blades = 2 + tier;
  for (let i = 0; i < blades; i++) {
    const a = spin + (i / blades) * TAU;
    s.push().translate(Math.cos(a) * rad, Math.sin(a) * rad, 5.2).rotateZ(a + HALF_PI);
    if (tier >= 3 && i % 2 === 0) {
      s.push().rotateX(HALF_PI).scale(2.8);
      r.draw('star3d', acc, { alpha: 0.92, emissive: 0.99, depthWrite: false });
      s.pop();
    } else {
      s.push().scale(4.6, 4.6, 1.2);
      r.draw('crescent3d', col, { alpha: 0.88, emissive: 0.96, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 绘制流星礼匣开启后环身巡航的 3D 双元素浮游翼炮（陀螺星环 + 太阳能双翼 + 棱晶炮芯，严格 0 gem, 0 head）。 */
export function draw3DPodWingmanDrone(r, dr, animT = 0, reduced = false) {
  if (!dr || dr.life <= 0) return;
  const s = r.stack;
  const col = dr.color || '#7ef9ff';
  const acc = dr.accent || '#ffe278';
  const spin = reduced ? 0.3 : animT * 3.8;
  const bob = reduced ? 0 : Math.sin(animT * 5.2 + finite(dr.id, 0)) * 2.0;

  s.push().translate(dr.x, -dr.y, 24 + bob);
  s.push().scale(3.6, 3.6, 3.6);
  r.draw('sphere', '#f8fafc', { roughness: 0.22, emissive: 0.38, rim: 0.80, rimColor: col });
  s.pop();
  s.push().rotateZ(spin).rotateX(HALF_PI + 0.35).scale(7.2, 1.1, 7.2);
  r.draw('thinTorus', col, { alpha: 0.86, emissive: 0.97, depthWrite: false });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 5.4, 0, 0).rotateZ(side * -0.22).scale(side * 3.8, 2.0, 1.1);
    r.draw('wing', acc, { alpha: 0.92, emissive: 0.90 });
    s.pop();
  }
  s.push().translate(0, 0, 4.6).rotateX(HALF_PI).scale(1.8, 6.2, 1.8);
  r.draw('crystalSpire', col, { alpha: 0.95, emissive: 0.98 });
  s.pop();
  s.pop();
}

/** 绘制英雄已烙印的三星圣坛圣印与曜星三圣冕 3D 环轨棱晶卫星（严格 0 gem, 0 head）。 */
export function draw3DShrineTrinityCrown(r, px, py, visitedShrineKinds, trinityAwakened = false, animT = 0, reduced = false) {
  const kinds = visitedShrineKinds instanceof Set
    ? [...visitedShrineKinds]
    : (Array.isArray(visitedShrineKinds) ? visitedShrineKinds : []);
  if (!kinds.length && !trinityAwakened) return;
  const activeKinds = trinityAwakened ? ['frenzy', 'radiance', 'wealth'] : kinds;
  const palette = {
    frenzy: { col: '#ffb84d', acc: '#fde047' },
    radiance: { col: '#6ef2c5', acc: '#bae6fd' },
    wealth: { col: '#7ad8ff', acc: '#ffe278' },
  };
  const s = r.stack;
  const spin = reduced ? 0.35 : animT * 2.0;
  const bob = reduced ? 0 : Math.sin(animT * 3.4) * 1.6;

  s.push().translate(px, -py, 36 + bob);
  if (trinityAwakened) {
    s.push().rotateZ(-spin * 0.65).rotateX(HALF_PI).scale(36, 1.2, 36);
    r.draw('thinTorus', '#ffe278', { alpha: 0.68, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().translate(0, 0, 14).rotateZ(spin * 1.4).scale(3.6);
    r.draw('star3d', '#fff4b8', { alpha: 0.94, emissive: 0.99, depthWrite: false });
    s.pop();
  }
  for (let i = 0; i < activeKinds.length; i++) {
    const k = activeKinds[i];
    const pal = palette[k] || palette.frenzy;
    const ang = spin + (i / activeKinds.length) * TAU;
    const rad = trinityAwakened ? 36 : 32;
    s.push().translate(Math.cos(ang) * rad, Math.sin(ang) * rad, 0).rotateZ(ang + HALF_PI);
    s.push().rotateX(HALF_PI).scale(2.1, 7.4, 2.1);
    r.draw('crystalSpire', pal.col, { alpha: 0.94, emissive: 0.96 });
    s.pop();
    s.push().rotateX(HALF_PI + 0.42).scale(6.0, 1.0, 6.0);
    r.draw('thinTorus', pal.acc, { alpha: 0.84, emissive: 0.95, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.2, 0, 0).rotateZ(side * -0.24).scale(side * 3.1, 1.6, 1.0);
      r.draw('wing', pal.acc, { alpha: 0.88, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 绘制讨伐元素冠冕统领后环绕英雄上空的 3D 四象战利魂印与四象冠冕统御星仪（严格 0 gem, 0 head）。 */
export function draw3DChampionTrophySigils(r, px, py, championSigils, regaliaAwakened = false, animT = 0, reduced = false) {
  const list = championSigils instanceof Set
    ? [...championSigils]
    : (Array.isArray(championSigils) ? championSigils : []);
  if (!list.length && !regaliaAwakened) return;
  const sigilIds = regaliaAwakened ? ['tidal_sovereign', 'glacial_sovereign', 'thunder_sovereign', 'solar_sovereign'] : list;
  const s = r.stack;
  const spin = reduced ? -0.4 : -animT * 1.75;
  const bob = reduced ? 0 : Math.cos(animT * 3.1) * 1.5;

  s.push().translate(px, -py, 44 + bob);
  if (regaliaAwakened) {
    s.push().rotateZ(spin * 0.8).rotateX(HALF_PI + 0.26).scale(30, 1.15, 30);
    r.draw('thinTorus', '#fde047', { alpha: 0.72, emissive: 0.97, depthWrite: false });
    s.pop();
  }
  for (let i = 0; i < sigilIds.length; i++) {
    const spec = CHAMPION_TROPHY_SIGILS.find((x) => x.id === sigilIds[i]) || CHAMPION_TROPHY_SIGILS[0];
    const ang = spin + (i / sigilIds.length) * TAU;
    s.push().translate(Math.cos(ang) * 29, Math.sin(ang) * 29, 0).rotateZ(ang + HALF_PI);
    s.push().rotateX(HALF_PI).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', spec.color, { alpha: 0.92, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 0, 3.6).rotateX(HALF_PI).scale(1.55, 5.4, 1.55);
    r.draw('crystalSpire', spec.accent, { alpha: 0.95, emissive: 0.96 });
    s.pop();
    s.push().translate(0, 0, 6.6).rotateX(HALF_PI).scale(2.1);
    r.draw('star3d', spec.color, { alpha: 0.96, emissive: 0.99, depthWrite: false });
    s.pop();
    s.pop();
  }
  s.pop();
}

/** 绘制十二英雄绑定的四大 3D 本命星灵（沧澜小雪鲸 / 霜角冰灵鹿 / 异瞳九喵灵 / 曜金日冕灵，严格 0 gem, 0 head）。 */
export function draw3DFamiliarSpirit(r, { motif = 'whale', color = '#67e8f9', accent = '#fde047', ascended = false, time = 0, reducedMotion = false } = {}) {
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const bob = reducedMotion ? 0 : Math.sin(t * 4.8) * 2.5;
  const bank = reducedMotion ? 0 : Math.sin(t * 3.1) * 0.12;
  const spin = reducedMotion ? 0.35 : t * 2.6;

  s.push().translate(0, bob, 0).rotateZ(bank);
  if (ascended) {
    s.push().rotateX(HALF_PI * 0.5).rotateZ(spin).scale(11.4, 1.15, 11.4);
    r.draw('thinTorus', accent, { alpha: 0.82, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().rotateX(-HALF_PI * 0.45).rotateZ(-spin * 1.15).scale(9.6, 1.05, 9.6);
    r.draw('thinTorus', color, { alpha: 0.72, emissive: 0.94, depthWrite: false });
    s.pop();
    s.push().translate(0, 9.8, 0).rotateY(spin * 1.4).scale(2.15);
    r.draw('star3d', accent, { emissive: 0.98, roughness: 0.14 });
    s.pop();
  }

  if (motif === 'whale') {
    s.push().scale(6.8, 5.4, 8.2);
    r.draw('sphere', color, { roughness: 0.24, subsurface: 0.58, emissive: 0.36, rim: 0.76, rimColor: '#e0faff' });
    s.pop();
    s.push().translate(0, -1.6, 1.2).scale(5.4, 3.6, 6.4);
    r.draw('sphere', '#f4fcff', { roughness: 0.32, emissive: 0.26 });
    s.pop();
    for (const side of [-1, 1]) {
      const flap = reducedMotion ? 0 : Math.sin(t * 6.4 + side * 0.5) * 0.26;
      s.push().translate(side * 6.2, -0.8, 0.6).rotateZ(side * (-0.35 + flap)).scale(side * 4.2, 1.9, 2.2);
      r.draw('wing', color, { alpha: 0.94, emissive: 0.55 });
      s.pop();
      s.push().translate(side * 2.5, 0.9, 6.8).scale(0.95);
      r.draw('lowSphere', '#0f172a', { roughness: 0.18 });
      s.pop();
    }
    s.push().translate(0, 0.8, -7.8).rotateX(HALF_PI).scale(4.6, 4.6, 1.35);
    r.draw('crescent3d', accent, { alpha: 0.94, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 6.6, 1.8).rotateY(spin).scale(1.65);
    r.draw('star3d', accent, { emissive: 0.96 });
    s.pop();
  } else if (motif === 'antler') {
    s.push().scale(6.0, 6.0, 6.4);
    r.draw('sphere', '#ecfeff', { roughness: 0.24, subsurface: 0.60, emissive: 0.34, rim: 0.78, rimColor: color });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.4, 6.8, 0.4).rotateZ(side * -0.34).scale(1.6, 5.2, 1.6);
      r.draw('crystalSpire', color, { alpha: 0.94, emissive: 0.92 });
      s.pop();
      s.push().translate(side * 5.2, 5.0, -0.4).rotateZ(side * -0.62).scale(1.6, 3.0, 1.3);
      r.draw('cone', '#f0fdff', { roughness: 0.30, emissive: 0.32 });
      s.pop();
      s.push().translate(side * 2.3, 1.0, 5.7).scale(0.92);
      r.draw('lowSphere', '#164e63', { roughness: 0.16, emissive: 0.35 });
      s.pop();
    }
    s.push().translate(0, -1.6, 5.8).scale(1.55);
    r.draw('star3d', accent, { emissive: 0.96 });
    s.pop();
  } else if (motif === 'starcat') {
    s.push().scale(6.4, 6.0, 6.2);
    r.draw('sphere', '#fff3f8', { roughness: 0.26, subsurface: 0.56, emissive: 0.32, rim: 0.75, rimColor: color });
    s.pop();
    for (const side of [-1, 1]) {
      const twitch = reducedMotion ? 0 : Math.sin(t * 5.8 + side * 1.4) * 0.09;
      s.push().translate(side * 4.1, 5.6, 0.5).rotateZ(side * (-0.30 + twitch)).scale(2.1, 3.8, 1.8);
      r.draw('cone', color, { roughness: 0.30, emissive: 0.42 });
      s.pop();
      s.push().translate(side * 2.3, 0.8, 5.6).scale(1.02);
      r.draw('lowSphere', side < 0 ? '#fbbf24' : accent, { emissive: 0.92, roughness: 0.14 });
      s.pop();
    }
    const wag = reducedMotion ? 0.2 : Math.sin(t * 6.8) * 0.38;
    s.push().translate(0, -1.2, -6.4).rotateZ(wag).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', accent, { alpha: 0.92, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(5.6, 5.6, 5.6);
    r.draw('sphere', '#fff7d6', { roughness: 0.22, subsurface: 0.55, emissive: 0.48, rim: 0.82, rimColor: color });
    s.pop();
    for (let i = 0; i < 6; i++) {
      const a = spin * 0.75 + (i / 6) * TAU;
      s.push().rotateZ(a).translate(0, 6.8, -0.4).scale(2.8, 3.6, 1.1);
      r.draw('wing', i % 2 === 0 ? color : '#ff9f1c', { alpha: 0.94, emissive: 0.78 });
      s.pop();
    }
    for (let i = 0; i < 3; i++) {
      const a = -spin + (i / 3) * TAU;
      s.push().translate(Math.cos(a) * 8.6, Math.sin(a) * 8.6, 0.6).rotateZ(a + HALF_PI).scale(1.25, 4.0, 1.25);
      r.draw('crystalSpire', accent, { alpha: 0.90, emissive: 0.95, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 0, 5.6).rotateZ(spin).scale(2.1);
    r.draw('star3d', color, { emissive: 0.98 });
    s.pop();
  }
  s.pop();
}

/** 绘制四大双超武合璧、四曜神王冕与星阵双元素附魔的 3D 环身星冕（严格 0 gem, 0 head）。 */
export function draw3DHyperWeaponDuets(r, px, py, hyperDuets, animT = 0, reduced = false, apotheosis = false, infusion = null) {
  const has = (k) => Boolean(hyperDuets && (typeof hyperDuets.has === 'function' ? hyperDuets.has(k) : hyperDuets[k]));
  const anyDuet = has('tempest_judgment') || has('frostfire_eclipse') || has('celestial_bastion') || has('abyssal_maelstrom');
  if (!anyDuet && !apotheosis && !infusion) return;
  const s = r.stack;
  const spin = reduced ? 0.4 : animT * 2.4;
  s.push().translate(px, -py, 5.2);
  if (has('tempest_judgment')) {
    s.push().rotateZ(spin * 0.9).rotateX(HALF_PI + 0.22).scale(42, 1.2, 42);
    r.draw('thinTorus', '#ffe066', { alpha: 0.62, emissive: 0.96, depthWrite: false });
    s.pop();
    for (let i = 0; i < 4; i++) {
      const a = spin * 1.3 + (i / 4) * TAU;
      s.push().translate(Math.cos(a) * 42, Math.sin(a) * 42, 16).rotateZ(a + HALF_PI).rotateX(HALF_PI).scale(2.4, 9.2, 2.4);
      r.draw('crystalSpire', i % 2 === 0 ? '#ffe066' : '#7ee8ff', { alpha: 0.88, emissive: 0.98, depthWrite: false });
      s.pop();
    }
  }
  if (has('frostfire_eclipse')) {
    for (let i = 0; i < 4; i++) {
      const a = -spin * 1.15 + (i / 4) * TAU;
      s.push().translate(Math.cos(a) * 36, Math.sin(a) * 36, 10 + Math.sin(spin + i) * 2).rotateZ(a).rotateX(0.4).scale(6.4, 3.2, 1.4);
      r.draw('wing', i % 2 === 0 ? '#ff7aa2' : '#8ef8ff', { alpha: 0.86, emissive: 0.94, depthWrite: false });
      s.pop();
    }
  }
  if (has('celestial_bastion')) {
    s.push().rotateZ(-spin * 0.7).rotateX(HALF_PI).scale(50, 1.3, 50);
    r.draw('thinTorus', '#64f0c8', { alpha: 0.56, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  if (has('abyssal_maelstrom')) {
    for (let i = 0; i < 4; i++) {
      const a = spin * 1.5 + (i / 4) * TAU;
      s.push().translate(Math.cos(a) * 46, Math.sin(a) * 46, 8).rotateZ(a + HALF_PI).scale(5.8, 5.8, 1.5);
      r.draw('crescent3d', i % 2 === 0 ? '#c084fc' : '#ffd452', { alpha: 0.88, emissive: 0.96, depthWrite: false });
      s.pop();
    }
  }
  if (apotheosis) {
    s.push().translate(0, 0, 22).rotateZ(-spin * 0.8).rotateX(HALF_PI + 0.18).scale(56, 1.4, 56);
    r.draw('thinTorus', '#ffe278', { alpha: 0.76, emissive: 0.98, depthWrite: false });
    s.pop();
    for (let i = 0; i < 6; i++) {
      const a = -spin * 1.1 + (i / 6) * TAU;
      s.push().translate(Math.cos(a) * 56, Math.sin(a) * 56, 22).rotateZ(a + HALF_PI).rotateX(HALF_PI).scale(3.4);
      r.draw('star3d', i % 2 === 0 ? '#ffe278' : '#9ef6ff', { alpha: 0.94, emissive: 0.99, depthWrite: false });
      s.pop();
    }
  }
  if (infusion && infusion.remaining > 0.05) {
    const infCol = infusion.color || '#38bdf8';
    s.push().translate(0, 0, 2).rotateZ(spin * 1.6).rotateX(HALF_PI).scale(31, 1.1, 31);
    r.draw('thinTorus', infCol, { alpha: 0.74, emissive: 0.96, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 绘制无限星章突破与破晓里程碑达成时的 3D 双螺旋极光跃迁星门过场动画（严格 0 gem, 0 head）。 */
export function draw3DStageBreakthroughWarp(r, px, py, warpTimer = 0, dawnCleared = false, animT = 0, reduced = false) {
  const wt = clamp(finite(warpTimer, 0) / 3.6, 0, 1);
  if (wt <= 0.02) return;
  const s = r.stack;
  const mainCol = dawnCleared ? '#ffd86b' : '#7ee8ff';
  const subCol = dawnCleared ? '#ff94c8' : '#64f0c8';
  const rad = 52 + (1 - wt) * 165;
  const alpha = Math.min(0.84, wt * 1.1);
  s.push().translate(px, -py, 2.0);
  s.push().rotateZ(reduced ? 0.2 : animT * 2.1).rotateX(HALF_PI).scale(rad, 1.5, rad);
  r.draw('ringedDisc', mainCol, { alpha: alpha * 0.36, emissive: 0.95, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 8 + (1 - wt) * 28).rotateX(HALF_PI).scale(rad * 0.92, 2.2, rad * 0.92);
  r.draw('thinTorus', mainCol, { alpha, emissive: 0.96, depthWrite: false });
  s.pop();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + (reduced ? 0 : animT * 1.8);
    const bx = Math.cos(a) * rad * 0.92, by = Math.sin(a) * rad * 0.92;
    s.push().translate(bx, by, 10 + (1 - wt) * 22).rotateX(HALF_PI);
    s.push().scale(2.8, 10.5, 2.8);
    r.draw('crystalSpire', i % 2 === 0 ? mainCol : subCol, { alpha, emissive: 0.95, depthWrite: false });
    s.pop();
    if (!reduced) {
      s.push().translate(0, 12, 0).rotateY(animT * 3.6 + i).scale(2.4, 16.5, 2.4);
      r.draw('twistedRibbon', subCol, { alpha: alpha * 0.68, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.pop();
}

/** 绘制八大星域非遮挡悬浮 3D 场景奇观地标（创世浑天星锚、银心折光星晷等；严格 0 gem, 0 head）。 */
export function draw3DBiomeScenicWonder(r, wonder, animT = 0, reduced = false) {
  if (!wonder) return;
  const s = r.stack;
  const spin = reduced ? 0.25 : animT * 0.85;
  const bob = reduced ? 0 : Math.sin(animT * 1.8 + (wonder.x || 0) * 0.01) * 3.0;
  const col = wonder.color || '#7ad4ff';
  const acc = wonder.accent || '#ffe694';
  const motif = wonder.motif || 'anchor';

  s.push().translate(wonder.x, -wonder.y, -4);
  s.push().rotateZ(spin * 0.45).rotateX(HALF_PI).scale(42, 1.2, 42);
  r.draw('ringedDisc', col, { alpha: 0.22, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 1.0).rotateX(HALF_PI).scale(38, 1.4, 38);
  r.draw('thinTorus', acc, { alpha: 0.46, emissive: 0.86, depthWrite: false });
  s.pop();

  s.push().translate(0, 0, 16 + bob).rotateX(HALF_PI).rotateY(spin * 0.7);
  if (motif === 'sundial') {
    // 银心折光星晷：哥特三拱星门配发条折光罗盘
    for (let i = 0; i < 3; i++) {
      s.push().rotateY((i / 3) * TAU).translate(0, 0, 11).scale(8.5, 13.5, 2.2);
      r.draw('gothicArch', col, { alpha: 0.78, roughness: 0.18, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(0, 6, 0).rotateX(HALF_PI + 0.65).scale(9.5, 9.5, 1.8);
    r.draw('gear3d', acc, { alpha: 0.86, emissive: 0.88 });
    s.pop();
  } else if (motif === 'clocktower') {
    // 玫瑰发条天钟：双层反转黄金齿轮天钟与新月钟摆
    s.push().rotateX(HALF_PI).scale(12.5, 12.5, 2.0);
    r.draw('gear3d', col, { alpha: 0.86, emissive: 0.86 });
    s.pop();
    s.push().scale(9.8, 9.8, 1.8);
    r.draw('gear3d', acc, { alpha: 0.84, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 10.5, 0).rotateZ(HALF_PI).scale(6.8, 6.8, 1.6);
    r.draw('crescent3d', '#fff4d8', { alpha: 0.9, emissive: 0.92 });
    s.pop();
  } else if (motif === 'lighthouse') {
    // 礁湖脉冲灯塔：凹槽星柱托举双翼引航星灯
    s.push().translate(0, -4, 0).scale(5.8, 14.5, 5.8);
    r.draw('flutedPillar', '#1c4d7a', { alpha: 0.84, roughness: 0.24, emissive: 0.42 });
    s.pop();
    s.push().translate(0, 6.5, 0).scale(6.6, 5.2, 6.6);
    r.draw('bellDome', acc, { alpha: 0.88, emissive: 0.88 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 8.5, 7.5, 0).rotateZ(wSide * -0.25).scale(wSide * 8.4, 4.2, 1.6);
      r.draw('wing', col, { alpha: 0.86, emissive: 0.90 });
      s.pop();
    }
  } else if (motif === 'lifetree') {
    // 极光生命圣树：双螺旋极光枝干与四向翠玉羽冠
    if (!reduced) {
      s.push().scale(3.6, 18.5, 3.6);
      r.draw('twistedRibbon', col, { alpha: 0.72, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
    }
    for (let wi = 0; wi < 4; wi++) {
      s.push().rotateY((wi / 4) * TAU).translate(7.5, 6.5, 0).rotateZ(-0.32).scale(8.8, 4.4, 1.8);
      r.draw('wing', wi % 2 === 0 ? col : acc, { alpha: 0.86, emissive: 0.88 });
      s.pop();
    }
  } else if (motif === 'icecrown') {
    // 昴宿七曜冰冠：七枚环绕冰晶尖塔拱卫新月霜冠
    for (let ci = 0; ci < 7; ci++) {
      const ca = (ci / 7) * TAU;
      s.push().translate(Math.cos(ca) * 12.5, 2.5, Math.sin(ca) * 12.5).scale(2.4, 10.8, 2.4);
      r.draw('crystalSpire', col, { alpha: 0.86, roughness: 0.08, emissive: 0.90 });
      s.pop();
    }
    s.push().translate(0, 9.5, 0).rotateZ(HALF_PI).scale(7.2, 7.2, 1.8);
    r.draw('crescent3d', acc, { alpha: 0.9, emissive: 0.94 });
    s.pop();
  } else if (motif === 'starforge') {
    // 超新星锻铁星炉：赤金熔炉钟罩配旋转锻星双翼
    s.push().translate(0, -2, 0).rotateX(Math.PI).scale(10.5, 8.2, 10.5);
    r.draw('bellDome', '#6e2820', { alpha: 0.88, roughness: 0.22, emissive: 0.56, doubleSided: true });
    s.pop();
    s.push().translate(0, 3.5, 0).scale(5.6, 5.6, 5.6);
    r.draw('sphere', col, { alpha: 0.92, emissive: 0.95 });
    s.pop();
    s.push().translate(0, 3.5, 0).rotateX(0.6).scale(13.5, 1.6, 13.5);
    r.draw('thinTorus', acc, { alpha: 0.88, emissive: 0.92 });
    s.pop();
  } else if (motif === 'throne') {
    // 永夜双月王座：哥特暗紫拱门与交叠双月紫晶
    s.push().scale(11.5, 16.5, 3.2);
    r.draw('gothicArch', '#4a2478', { alpha: 0.86, roughness: 0.20, emissive: 0.62 });
    s.pop();
    for (const mSide of [-1, 1]) {
      s.push().translate(mSide * 4.5, 6.5, 0).rotateZ(mSide * 0.45).scale(6.8, 6.8, 1.6);
      r.draw('crescent3d', mSide > 0 ? col : acc, { alpha: 0.9, emissive: 0.92 });
      s.pop();
    }
  } else {
    // 创世浑天星锚：原点双翼日冕钟罩与浑天罗盘环
    s.push().scale(13.5, 1.5, 13.5);
    r.draw('thinTorus', col, { alpha: 0.88, emissive: 0.90 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 9.2, 2.5, 0).rotateZ(wSide * -0.24).scale(wSide * 8.6, 4.4, 1.6);
      r.draw('wing', '#fff4d2', { alpha: 0.88, emissive: 0.88 });
      s.pop();
    }
  }
  s.push().translate(0, 14.5, 0).scale(4.6);
  r.draw('star3d', acc, { alpha: 0.95, emissive: 0.99 });
  s.pop();
  s.pop();
  s.pop();
}

/** 绘制四大无限星章 3D 动态天象动画与天降金焰流星实体（严格 0 gem, 0 head）。 */
export function draw3DCelestialPhenomenon(r, game, viewCam, animT = 0, reduced = false) {
  if (!game || !game.player) return;
  const s = r.stack;
  const p = game.player;
  const spin = reduced ? 0.3 : animT * 1.8;
  const ev = game.celestialEvent && (game.celestialTimer || 0) > 0 ? game.celestialEvent : null;

  if (ev) {
    s.push().translate(p.x, -p.y, 2.2);
    if (ev.id === 'aurora_tide') {
      s.push().rotateZ(spin * 0.6).rotateX(HALF_PI).scale(78, 1.2, 78);
      r.draw('ringedDisc', '#64f0c8', { alpha: 0.16, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      if (!reduced) {
        for (let ai = 0; ai < 3; ai++) {
          const aa = spin + (ai / 3) * TAU;
          s.push().translate(Math.cos(aa) * 56, Math.sin(aa) * 56, 18).rotateX(HALF_PI).rotateY(aa).scale(2.8, 22, 2.8);
          r.draw('twistedRibbon', ai % 2 === 0 ? '#64f0c8' : '#9ef6ff', { alpha: 0.48, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
    } else if (ev.id === 'chrono_eclipse') {
      s.push().rotateZ(-spin * 0.8).rotateX(HALF_PI).scale(84, 1.4, 84);
      r.draw('thinTorus', '#7ee8ff', { alpha: 0.34, emissive: 0.94, depthWrite: false });
      s.pop();
      for (const mSide of [-1, 1]) {
        const ma = spin * 1.1 + (mSide > 0 ? Math.PI : 0);
        s.push().translate(Math.cos(ma) * 68, Math.sin(ma) * 68, 26).rotateZ(ma + HALF_PI).scale(8.5, 8.5, 1.6);
        r.draw('crescent3d', mSide > 0 ? '#7ee8ff' : '#d896ff', { alpha: 0.76, emissive: 0.95, depthWrite: false });
        s.pop();
      }
    } else if (ev.id === 'supernova_crest') {
      s.push().rotateZ(spin * 1.1).rotateX(HALF_PI).scale(74, 1.2, 74);
      r.draw('ringedDisc', '#ff86c8', { alpha: 0.18, emissive: 0.94, doubleSided: true, depthWrite: false });
      s.pop();
      for (let si = 0; si < 6; si++) {
        const sa = -spin * 0.9 + (si / 6) * TAU;
        s.push().translate(Math.cos(sa) * 64, Math.sin(sa) * 64, 16).rotateZ(sa + HALF_PI).scale(2.2, 8.8, 2.2);
        r.draw('crystalSpire', si % 2 === 0 ? '#ffe694' : '#ff86c8', { alpha: 0.78, emissive: 0.96, depthWrite: false });
        s.pop();
      }
    } else {
      s.push().rotateZ(spin * 0.9).rotateX(HALF_PI).scale(80, 1.2, 80);
      r.draw('thinTorus', '#ffd468', { alpha: 0.30, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  // 3D 天降金焰流星实体渲染
  for (const m of (game.meteors || [])) {
    const prog = clamp(m.progress || 0, 0, 1);
    const rad = m.r || 88;
    s.push().translate(m.x, -m.y, 1.8);
    s.push().rotateX(HALF_PI).scale(rad * (0.35 + prog * 0.65), 1.2, rad * (0.35 + prog * 0.65));
    r.draw('ringedDisc', '#ffd468', { alpha: 0.28 + prog * 0.28, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI).scale(rad, 1.4, rad);
    r.draw('thinTorus', '#ff9f43', { alpha: 0.54, emissive: 0.92, depthWrite: false });
    s.pop();
    const altitude = (1 - prog) * 148 + 8;
    const driftX = (1 - prog) * 46;
    s.push().translate(driftX, -driftX * 0.4, altitude);
    s.push().scale(7.6, 7.6, 7.6);
    r.draw('sphere', '#ffd468', { roughness: 0.12, emissive: 0.96 });
    s.pop();
    s.push().scale(5.2);
    r.draw('star3d', '#ffffff', { emissive: 0.99 });
    s.pop();
    if (!reduced) {
      s.push().translate(12, -5, 22).rotateZ(-0.34).rotateX(HALF_PI).scale(4.2, 32, 4.2);
      r.draw('twistedRibbon', '#ff8c42', { alpha: 0.78, emissive: 0.96, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制超武「星河引力涡」的 3D 黑洞吸积盘与螺旋引力臂（严格 0 gem, 0 head）。 */
export function draw3DGravityWell(r, gw, animT = 0, reduced = false) {
  if (!gw) return;
  const s = r.stack;
  const spin = reduced ? 0.35 : animT * 3.4;
  const rad = gw.r || 145;
  s.push().translate(gw.x, -gw.y, 2.4);
  s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad * 0.68, 1.2, rad * 0.68);
  r.draw('ringedDisc', '#b892ff', { alpha: 0.36, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateZ(-spin * 0.8).rotateX(HALF_PI).scale(rad * 0.82, 1.4, rad * 0.82);
  r.draw('thinTorus', '#d896ff', { alpha: 0.62, emissive: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 0, 8.5).scale(11.5, 11.5, 11.5);
  r.draw('sphere', '#180c36', { roughness: 0.16, emissive: 0.32, rim: 0.92, rimColor: '#d896ff' });
  s.pop();
  for (let ai = 0; ai < 3; ai++) {
    const aa = spin * 1.2 + (ai / 3) * TAU;
    s.push().translate(Math.cos(aa) * (rad * 0.42), Math.sin(aa) * (rad * 0.42), 6.0).rotateZ(aa + HALF_PI).scale(8.2, 8.2, 1.6);
    r.draw('crescent3d', ai % 2 === 0 ? '#b892ff' : '#7ee8ff', { alpha: 0.86, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 0, 15.5).rotateZ(-spin).scale(4.6);
  r.draw('star3d', '#fff6e8', { emissive: 0.99 });
  s.pop();
  s.pop();
}

/** 绘制高阶星章首领专属 3D 战场领域绝技（煌龙裂界火柱 / 十字裁决星芒阵 / 蚀月折跃裂隙；严格 0 gem, 0 head）。 */
export function draw3DBossHazard(r, hz, animT = 0, reduced = false) {
  if (!hz) return;
  const s = r.stack;
  const warming = (hz.warmup || 0) > 0;
  const spin = reduced ? 0.3 : animT * 3.6;

  if (hz.kind === 'dragon_pillar') {
    const rad = hz.r || 50;
    s.push().translate(hz.x, -hz.y, 1.8);
    s.push().rotateZ(spin).rotateX(HALF_PI).scale(rad, 1.2, rad);
    r.draw('ringedDisc', '#ff9f43', { alpha: warming ? 0.28 : 0.56, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(HALF_PI).scale(rad, 1.5, rad);
    r.draw('thinTorus', warming ? '#ffd468' : '#ff5238', { alpha: 0.78, emissive: 0.94, depthWrite: false });
    s.pop();
    if (!warming) {
      s.push().translate(0, 0, 28).rotateX(HALF_PI).scale(16.5, 56, 16.5);
      r.draw('taperCyl', '#ff7b38', { alpha: 0.84, roughness: 0.16, emissive: 0.95 });
      s.pop();
      if (!reduced) {
        s.push().translate(0, 0, 32).rotateX(HALF_PI).rotateY(spin * 1.4).scale(6.8, 62, 6.8);
        r.draw('twistedRibbon', '#ffd468', { alpha: 0.82, emissive: 0.96, doubleSided: true, depthWrite: false });
        s.pop();
      }
      s.push().translate(0, 0, 58).scale(5.4);
      r.draw('star3d', '#fff8e0', { emissive: 0.99 });
      s.pop();
    }
    s.pop();
    return;
  }

  if (hz.kind === 'arbiter_cross') {
    const len = hz.length || 340;
    s.push().translate(hz.x, -hz.y, 12.5);
    s.push().rotateZ(spin).scale(22, 22, 1.8);
    r.draw('gear3d', '#52b8ff', { alpha: 0.86, emissive: 0.94 });
    s.pop();
    const beamLen = Math.max(1, len - 22);
    for (let bi = 0; bi < 2; bi++) {
      const ba = -(hz.angle || 0) + (bi / 4) * TAU;
      s.push().rotateZ(ba - HALF_PI).translate(0, 22 + beamLen * 0.5, 0);
      s.push().scale(warming ? 1.6 : 5.4, beamLen * 0.5, warming ? 1.6 : 5.4);
      r.draw('cylinder', warming ? '#9eefff' : '#52b8ff', { alpha: warming ? 0.42 : 0.84, emissive: 0.96, depthWrite: false });
      s.pop();
      if (!warming) {
        s.push().translate(0, 22 + beamLen * 0.94, 0).scale(3.4, 10.5, 3.4);
        r.draw('crystalSpire', '#ffffff', { alpha: 0.92, emissive: 0.99, depthWrite: false });
        s.pop();
      }
      s.pop();
    }
    s.pop();
    return;
  }

  // void_rift: 蚀月折跃裂隙
  const rad = hz.r || 135;
  s.push().translate(hz.x, -hz.y, 2.0);
  s.push().rotateZ(-spin * 1.1).rotateX(HALF_PI).scale(rad * 0.72, 1.2, rad * 0.72);
  r.draw('ringedDisc', '#e854b8', { alpha: warming ? 0.24 : 0.46, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateX(HALF_PI).scale(rad * 0.85, 1.4, rad * 0.85);
  r.draw('thinTorus', '#d896ff', { alpha: 0.68, emissive: 0.94, depthWrite: false });
  s.pop();
  if (!warming) {
    s.push().translate(0, 0, 14).rotateX(HALF_PI).rotateY(spin * 0.7).scale(14, 20, 3.2);
    r.draw('gothicArch', '#8c2878', { alpha: 0.86, emissive: 0.88 });
    s.pop();
    for (const vSide of [-1, 1]) {
      s.push().translate(vSide * 18, 0, 12).rotateZ(spin + vSide).scale(8.4, 8.4, 1.6);
      r.draw('crescent3d', '#ff96e8', { alpha: 0.88, emissive: 0.95, depthWrite: false });
      s.pop();
    }
  }
  s.pop();
}

/** 绘制英雄觉醒「炽阳圣盾域」与「涅槃红莲域」时的 3D 环身领域圣阵（严格 0 gem, 0 head）。 */
export function draw3DSuperweaponAuras(r, px, py, evolutions, animT = 0, reduced = false) {
  if (!evolutions || typeof evolutions.has !== 'function') return;
  const s = r.stack;
  const spin = reduced ? 0.25 : animT * 2.2;
  if (evolutions.has('aegis')) {
    s.push().translate(px, -py, 3.2);
    s.push().rotateZ(spin * 0.7).rotateX(HALF_PI).scale(42, 1.3, 42);
    r.draw('thinTorus', '#64f0c8', { alpha: 0.56, emissive: 0.92, depthWrite: false });
    s.pop();
    for (let si = 0; si < 4; si++) {
      const sa = spin + (si / 4) * TAU;
      s.push().translate(Math.cos(sa) * 42, Math.sin(sa) * 42, 10.5).rotateZ(sa + HALF_PI);
      s.push().scale(5.4, 2.0, 6.8);
      r.draw('softBox', '#64f0c8', { alpha: 0.86, roughness: 0.16, emissive: 0.84 });
      s.pop();
      s.push().translate(0, 1.6, 2.2).rotateX(HALF_PI).scale(2.2);
      r.draw('star3d', '#ffe898', { alpha: 0.94, emissive: 0.98 });
      s.pop();
      s.pop();
    }
    s.pop();
  }
  if (evolutions.has('crimson')) {
    s.push().translate(px, -py, 2.0);
    s.push().rotateZ(-spin * 0.6).rotateX(HALF_PI).scale(32, 1.1, 32);
    r.draw('ringedDisc', '#ff6b9d', { alpha: 0.26, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    for (let li = 0; li < 6; li++) {
      const la = -spin * 0.85 + (li / 6) * TAU;
      s.push().translate(Math.cos(la) * 26, Math.sin(la) * 26, 3.4).rotateZ(la).rotateX(0.38).scale(7.6, 3.8, 1.4);
      r.draw('wing', li % 2 === 0 ? '#ff6b9d' : '#ffd878', { alpha: 0.86, roughness: 0.18, emissive: 0.88, depthWrite: false });
      s.pop();
    }
    for (let hi = 0; hi < 3; hi++) {
      const ha = spin * 1.3 + (hi / 3) * TAU;
      s.push().translate(Math.cos(ha) * 34, Math.sin(ha) * 34, 14).rotateX(HALF_PI).rotateY(spin).scale(3.6, 3.6, 2.8);
      r.draw('heart3d', '#ff6b9d', { alpha: 0.9, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
}

/** 绘制高阶星章星神遗物共鸣树点亮后的 3D 三脉圣徽与诸天万神终极星冕（严格 0 gem, 0 head）。 */
export function draw3DRelicResonanceCrown(r, px, py, resonance, animT = 0, reduced = false) {
  if (!resonance || !(resonance.totalTier > 0)) return;
  const s = r.stack;
  const br = resonance.branches || {};
  const spin = reduced ? 0.3 : animT * 2.1;

  s.push().translate(px, -py, 3.6);

  if (br.imperial_armory >= 1) {
    const count = br.imperial_armory >= 2 ? 4 : 2;
    s.push().rotateZ(spin * 0.65).rotateX(HALF_PI).scale(46, 1.3, 46);
    r.draw('thinTorus', '#ffd468', { alpha: 0.54, emissive: 0.94, depthWrite: false });
    s.pop();
    for (let i = 0; i < count; i++) {
      const a = spin * 1.15 + (i / count) * TAU;
      s.push().translate(Math.cos(a) * 46, Math.sin(a) * 46, 14).rotateZ(a + HALF_PI);
      s.push().rotateX(HALF_PI).scale(2.2, 8.8, 2.2);
      r.draw('crystalSpire', '#ffd468', { alpha: 0.92, emissive: 0.96, depthWrite: false });
      s.pop();
      s.push().translate(0, -1.8, 0.8).scale(4.4, 4.4, 1.3);
      r.draw('crescent3d', '#ff9f43', { alpha: 0.9, emissive: 0.95, depthWrite: false });
      s.pop();
      s.pop();
    }
  }

  if (br.chrono_tempest >= 1) {
    const chimes = br.chrono_tempest >= 2 ? 4 : 2;
    s.push().translate(0, 0, 16).rotateZ(-spin * 0.9).rotateX(HALF_PI + 0.36).scale(40, 1.6, 40);
    r.draw('arch', '#7ee8ff', { alpha: 0.68, emissive: 0.94, depthWrite: false });
    s.pop();
    for (let i = 0; i < chimes; i++) {
      const ca = -spin * 1.25 + (i / chimes) * TAU;
      s.push().translate(Math.cos(ca) * 40, Math.sin(ca) * 40, 18).rotateX(HALF_PI);
      s.push().scale(2.8, 3.8, 2.8);
      r.draw('cylinder', '#b892ff', { alpha: 0.88, emissive: 0.92, depthWrite: false });
      s.pop();
      s.push().translate(0, 3.6, 0).scale(2.3);
      r.draw('star3d', '#e4fbff', { alpha: 0.96, emissive: 0.98, depthWrite: false });
      s.pop();
      s.pop();
    }
  }

  if (br.aurora_sanctuary >= 1) {
    const plumes = br.aurora_sanctuary >= 2 ? 4 : 2;
    s.push().rotateZ(-spin * 0.5).rotateX(HALF_PI).scale(37, 1.1, 37);
    r.draw('ringedDisc', '#64f0c8', { alpha: 0.24, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    for (let i = 0; i < plumes; i++) {
      const pa = spin * 0.95 + (i / plumes) * TAU;
      s.push().translate(Math.cos(pa) * 37, Math.sin(pa) * 37, 9).rotateZ(pa).rotateX(0.34).scale(7.2, 3.5, 1.4);
      r.draw('wing', i % 2 === 0 ? '#64f0c8' : '#ff86c8', { alpha: 0.88, emissive: 0.93, depthWrite: false });
      s.pop();
    }
  }

  if (resonance.pantheon) {
    s.push().translate(0, 0, 52);
    s.push().rotateZ(spin * 1.4).rotateX(HALF_PI).scale(16, 1.5, 16);
    r.draw('thinTorus', '#ffe278', { alpha: 0.9, emissive: 0.98, depthWrite: false });
    s.pop();
    s.push().rotateZ(-spin * 1.1).rotateX(HALF_PI + 0.42).scale(14, 1.8, 14);
    r.draw('arch', '#9ef6ff', { alpha: 0.86, emissive: 0.96, depthWrite: false });
    s.pop();
    for (let pi = 0; pi < 6; pi++) {
      const ka = spin * 1.6 + (pi / 6) * TAU;
      s.push().translate(Math.cos(ka) * 16, Math.sin(ka) * 16, 2.2).scale(2.5);
      r.draw('star3d', pi % 2 === 0 ? '#ffe278' : '#ffffff', { alpha: 0.98, emissive: 0.99, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  s.pop();
}

/** 绘制第 4+ 高阶星章深空奇遇星门契约 3D 双柱哥特星拱门（严格 0 gem, 0 head）。 */
export function draw3DAstralCovenantGate(r, gate, animT = 0, reduced = false) {
  if (!gate || gate.used) return;
  const s = r.stack;
  const col = gate.color || '#ff5e78';
  const acc = gate.accent || '#ffd468';
  const spin = reduced ? 0.25 : animT * 2.3;
  const bob = reduced ? 0 : Math.sin(animT * 3.1 + (gate.id || 0)) * 2.4;
  r.drawHalo?.(gate.x, -gate.y, 1.5, 34, 34, col, 0.34);

  s.push().translate(gate.x, -gate.y, 0);
  s.push().translate(0, 0, 1.4).rotateX(HALF_PI).scale(24, 1.8, 16);
  r.draw('cylinder', '#101838', { roughness: 0.45, emissive: 0.12 });
  s.pop();
  s.push().translate(0, 0, 2.6).rotateZ(spin * 0.6).rotateX(HALF_PI).scale(26, 1.3, 26);
  r.draw('ringedDisc', col, { alpha: 0.42, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();

  s.push().translate(0, 0, 16).rotateX(HALF_PI);
  for (const side of [-1, 1]) {
    s.push().translate(side * 13.5, -2, 0).scale(3.6, 14.5, 3.6);
    r.draw('flutedPillar', '#22326b', { roughness: 0.26, emissive: 0.36 });
    s.pop();
    s.push().translate(side * 13.5, 11.5, 0).scale(4.2, 1.8, 4.2);
    r.draw('bellDome', acc, { roughness: 0.16, emissive: 0.86 });
    s.pop();
  }
  s.push().translate(0, 5.5, 0).scale(14.8, 17.5, 3.2);
  r.draw('gothicArch', col, { alpha: 0.88, roughness: 0.18, emissive: 0.88 });
  s.pop();
  s.push().translate(0, 4.2, 0).rotateZ(-spin * 1.3).rotateX(HALF_PI).scale(10.5, 1.2, 13.5);
  r.draw('ringedDisc', acc, { alpha: 0.56, emissive: 0.96, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 21 + bob, 0).rotateY(spin * 1.6).scale(4.0);
  r.draw('star3d', acc, { emissive: 0.99 });
  s.pop();
  s.pop();

  s.pop();
}

/**
 * Draw Serene, High-Contrast 3D Deep-Space Cosmos (v125.0.0 Anti-Clutter Redesign):
 * - Vast dark-velvet negative space so heroes, enemies, red danger rings & golden XP stars stay crystal-clear
 * - Calm distant Spiral Sanctuary far beneath (0, 0) (Z = -235)
 * - Ultra-sparse 1850px sector spacing (~50% empty void; at most 0-1 distant astronomical landmark per screen)
 * - Zero toy ornaments in background (0 star3d, 0 wing, 0 crescent3d, 0 twistedRibbon, 0 box/softBox/gem/head, 0 shadows)
 */
/** 绘制深空星云宇宙中的稀疏非周期远景星点与离子彗尾微光（零行星环、零圆盘、零网格点阵）。 */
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

  // 1. 远景深场疏散星协微星团（仅保留针尖级微星点，零同心圆盘或行星环）
  if (Math.hypot(cam.x - 160, cam.y + 110) < Math.max(hw, hh) + 640) {
    const galSpin = isReduced ? 0.25 : t * 0.018;
    s.push().translate(540, 320, -305);
    s.push().scale(1.15, 1.15, 1.15);
    r.draw('sphere', '#fff6df', { alpha: 0.56, emissive: 0.90, roughness: 0.18, depthWrite: false });
    s.pop();
    for (let i = 1; i <= 5; i++) {
      const u = i / 5;
      const rad = 28 + u * 96;
      const ang = galSpin + i * 2.399963;
      s.push().orbitXY(rad, ang, 0).scale(0.95 - u * 0.28);
      r.draw('lowSphere', i <= 2 ? '#cbe8ff' : '#9ecbff', { alpha: 0.34 - u * 0.12, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  // 2. 极稀疏无理数偏移深空星象微点与远景离子彗星尾迹（零行星圆盘、零可见圆环，全部冷光谱 B >= R 突出暖色角色）
  const sector = 1520;
  const sLeft = Math.floor((cam.x - hw - 340) / sector);
  const sRight = Math.ceil((cam.x + hw + 340) / sector);
  const sTop = Math.floor((cam.y - hh - 340) / sector);
  const sBot = Math.ceil((cam.y + hh + 340) / sector);

  for (let sx = sLeft; sx <= sRight; sx++) {
    for (let sy = sTop; sy <= sBot; sy++) {
      const h = ((Math.imul(sx, 2654435761) ^ Math.imul(sy, 2246822519) ^ 0x9e3779b9) >>> 0);
      if ((h % 11) < 4) continue;
      const wx = sx * sector + 280 + (h % 960);
      const wy = sy * sector + 280 + ((h >>> 9) % 960);
      if (Math.hypot(wx, wy) < 620) continue;

      const kind = (h >>> 4) % 5;
      if (kind === 0) {
        const pz = -298 - (h % 45);
        s.push().translate(wx, -wy, pz).scale(1.05, 1.05, 1.05);
        r.draw('sphere', ((h >>> 7) & 1) === 1 ? '#397fd4' : '#468ce0', { alpha: 0.54, emissive: 0.88, roughness: 0.3, depthWrite: false });
        s.pop();
      } else if (kind === 1) {
        const gz = -302 - (h % 45);
        s.push().translate(wx, -wy, gz);
        s.push().scale(1.0, 1.0, 1.0);
        r.draw('sphere', '#e4f4ff', { alpha: 0.62, emissive: 0.90, depthWrite: false });
        s.pop();
        s.push().scale(0.05, 0.05, 0.05);
        r.draw('ringedDisc', '#9ecbff', { alpha: 0.01, emissive: 0.76, doubleSided: true, depthWrite: false });
        s.pop();
        for (let k = 1; k <= 3; k++) {
          const ang = (h % 17) + k * 2.399963;
          s.push().orbitXY(14 + k * 11, ang, 0).scale(0.82 - k * 0.14);
          r.draw('lowSphere', '#b8dcff', { alpha: 0.32 - k * 0.06, emissive: 0.84, depthWrite: false });
          s.pop();
        }
        s.pop();
      } else if (kind === 2) {
        const nz = -292 - (h % 45);
        s.push().translate(wx, -wy, nz);
        s.push().scale(1.0);
        r.draw('sphere', '#effaff', { alpha: 0.68, emissive: 0.92, depthWrite: false });
        s.pop();
        s.push().rotateX(HALF_PI).scale(1.8, 1.2, 1.8);
        r.draw('bellDome', '#72e6ff', { alpha: 0.12, emissive: 0.74, doubleSided: true, depthWrite: false });
        s.pop();
        s.pop();
      } else if (kind === 3) {
        const cz = -278 - (h % 45);
        const cAng = ((h % 19) / 19) * TAU;
        s.push().translate(wx, -wy, cz).rotateZ(cAng);
        s.push().scale(1.1);
        r.draw('sphere', '#e8fbff', { alpha: 0.68, emissive: 0.92, depthWrite: false });
        s.pop();
        s.push().translate(0, -12, 0).scale(1.1, 19, 1.1);
        r.draw('taperCyl', '#6ce0ff', { alpha: 0.18, emissive: 0.82, depthWrite: false });
        s.pop();
        s.pop();
      } else {
        const bz = -296 - (h % 45);
        s.push().translate(wx, -wy, bz).rotateZ(((h % 8) - 4) * 0.28);
        s.push().scale(0.95);
        r.draw('lowSphere', '#cbe8ff', { alpha: 0.62, emissive: 0.90, depthWrite: false });
        s.pop();
        for (const pole of [-1, 1]) {
          s.push().translate(0, pole * 5.2, 0).rotateZ(pole > 0 ? 0 : Math.PI).scale(0.85, 7.5, 0.85);
          r.draw('cone', '#88e8ff', { alpha: 0.16, emissive: 0.84, depthWrite: false });
          s.pop();
        }
        s.pop();
      }
    }
  }

  // 3. 无理数角度旋转随机剔除的三维立体视差星尘（彻底消除矩形网格感）
  const starSpan = 640;
  const cr = 0.7425, sr = 0.6698;
  const rcx = cam.x * cr - cam.y * sr;
  const rcy = cam.x * sr + cam.y * cr;
  const bound = Math.hypot(hw, hh) + 240;
  const gLeft = Math.floor((rcx - bound) / starSpan);
  const gRight = Math.ceil((rcx + bound) / starSpan);
  const gTop = Math.floor((rcy - bound) / starSpan);
  const gBot = Math.ceil((rcy + bound) / starSpan);
  const starPalette = ['#dcebff', '#e8f4ff', '#bdd8ff', '#cce8ff'];

  for (let gx = gLeft; gx <= gRight; gx++) {
    for (let gy = gTop; gy <= gBot; gy++) {
      const hash = ((Math.imul(gx, 374761393) ^ Math.imul(gy, 668265263)) >>> 0);
      if ((hash % 5) < 2) continue;
      const u = gx * starSpan + 58 + (hash % (starSpan - 116));
      const v = gy * starSpan + 58 + ((hash >>> 8) % (starSpan - 116));
      const tx = u * cr + v * sr;
      const ty = -u * sr + v * cr;
      if (Math.abs(tx - cam.x) > hw + 180 || Math.abs(ty - cam.y) > hh + 180) continue;
      const starZ = -315 + ((hash >>> 16) % 145);
      s.push().translate(tx, -ty, starZ).scale(0.62 + (hash % 3) * 0.22);
      r.draw('lowSphere', starPalette[hash & 3], { alpha: 0.38, emissive: 0.90, depthWrite: false });
      s.pop();
    }
  }
}

let sharedUniverseBackdropGL = null;
let sharedUniverseBackdropFailed = false;

/** 编译单个 WebGL 深空宇宙着色器并在编译失败时释放句柄返回空值。 */
function compileUniverseShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** 初始化或复用全屏离屏 WebGL 深空星云暗尘宇宙天幕渲染上下文（连续无界 Simplex 域扭曲 FBM + 四层视差黑体星场，零重复、零网格、零色阶同心圆）。 */
function getUniverseBackdropGL() {
  if (sharedUniverseBackdropFailed) return null;
  if (sharedUniverseBackdropGL && !sharedUniverseBackdropGL.gl.isContextLost()) {
    return sharedUniverseBackdropGL;
  }
  const doc = globalThis.document;
  if (!doc || typeof doc.createElement !== 'function') return null;
  try {
    const canvas = doc.createElement('canvas');
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      sharedUniverseBackdropFailed = true;
      return null;
    }
    const highp = gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const prec = (!highp || highp.precision > 0) ? 'highp' : 'mediump';
    const vsSrc = `
      attribute vec2 aPos;
      void main() {
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision ${prec} float;
      uniform vec2 uRes;
      uniform vec2 uCam;
      uniform float uSpan;
      uniform float uYaw;
      uniform float uPitch;
      uniform float uTime;
      uniform float uBoss;
      uniform vec3 uBiomeTint;

      // 多项式非周期哈希（消除 sin 周期条纹与笛卡尔轴向伪影）
      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      vec2 hash22(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }

      // 二维三角形晶格 Simplex 连续噪声（彻底消除矩形方格网格轴向伪影）
      float snoise(vec2 p) {
        const float K1 = 0.366025404;
        const float K2 = 0.211324865;
        vec2 i = floor(p + (p.x + p.y) * K1);
        vec2 a = p - i + (i.x + i.y) * K2;
        float m = step(a.y, a.x);
        vec2 o = vec2(m, 1.0 - m);
        vec2 b = a - o + K2;
        vec2 c = a - 1.0 + 2.0 * K2;
        vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
        vec2 g0 = hash22(i) * 2.0 - 1.0;
        vec2 g1 = hash22(i + o) * 2.0 - 1.0;
        vec2 g2 = hash22(i + 1.0) * 2.0 - 1.0;
        vec3 n = h * h * h * h * vec3(dot(a, g0), dot(b, g1), dot(c, g2));
        return dot(n, vec3(70.0));
      }

      // 无理数角度旋转多倍频分形湍流（7 阶高频星际气体细节，彻底消除油画水纹漩涡感，还原真实天文星云丝缕颗粒）
      float fbm4(vec2 p) {
        const mat2 R = mat2(0.80, -0.60, 0.60, 0.80);
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * snoise(p);
          p = R * p * 2.073 + vec2(13.71, -7.93);
          a *= 0.50;
        }
        return v;
      }

      float fbm7(vec2 p) {
        const mat2 R = mat2(0.80, -0.60, 0.60, 0.80);
        float v = 0.0;
        float a = 0.50;
        for (int i = 0; i < 7; i++) {
          v += a * snoise(p);
          p = R * p * 2.091 + vec2(-9.17, 17.43);
          a *= 0.51;
        }
        return v;
      }

      vec2 rot2(vec2 p, float a) {
        float c = cos(a), s = sin(a);
        return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
      }

      // 普朗克黑体恒星色温映射（O/B 蓝白星 -> A/F 钻石白 -> G 香槟暖黄 -> K/M 琥珀橙红）
      vec3 starBlackbody(float t) {
        vec3 cBlue = vec3(0.64, 0.82, 1.00);
        vec3 cWhite = vec3(0.97, 0.98, 1.00);
        vec3 cGold = vec3(1.00, 0.88, 0.70);
        vec3 cCoral = vec3(1.00, 0.64, 0.44);
        if (t < 0.40) return mix(cBlue, cWhite, t / 0.40);
        if (t < 0.76) return mix(cWhite, cGold, (t - 0.40) / 0.36);
        return mix(cGold, cCoral, (t - 0.76) / 0.24);
      }

      // 屏幕像素级锐利亚像素针尖恒星场（按实际像素半径计算艾里斑，彻底消除糊白圆点，还原真实深空摄影密集星砂与稀有星芒）
      vec3 starFieldLayer(vec2 wp, float wpPerPx, float scale, float rotAng, float seed, float densityLimit, float glintAllow, float timeSec) {
        vec2 uv = rot2(wp, rotAng) * scale;
        vec2 cell = floor(uv);
        vec2 f = fract(uv) - 0.5;
        vec2 h = hash22(cell + vec2(seed, seed * 1.37));
        if (h.x > densityLimit) return vec3(0.0);
        vec2 jitter = (hash22(cell + vec2(seed * 2.13 + 19.7, 41.3 - seed)) - 0.5) * 0.76;
        // 换算至真实屏幕像素距离，保证每颗恒星均为 0.8~1.6px 锐利星点而非圆斑
        float cellPx = max(1.0 / max(wpPerPx * scale, 1e-5), 4.0);
        vec2 dPx = (f - jitter) * cellPx;
        float r2Px = dot(dPx, dPx);
        float mag = pow(1.0 - h.x / max(densityLimit, 0.001), 4.2);
        float twinkle = 0.88 + 0.12 * sin(timeSec * (1.1 + h.y * 2.2) + h.x * 53.0);
        float coreR = mix(1.25, 0.52, mag);
        float core = exp(-r2Px * coreR) * (0.30 + 1.55 * mag) * twinkle;
        float halo = exp(-r2Px * 0.09) * mag * 0.22 * twinkle;
        vec3 sCol = starBlackbody(fract(h.y * 1.73 + h.x * 0.31));
        vec3 col = sCol * (core + halo);
        if (glintAllow > 0.5 && mag > 0.82) {
          vec2 gd = rot2(dPx, 0.24);
          float spike = (exp(-abs(gd.x) * 1.45) * exp(-abs(gd.y) * 0.13) + exp(-abs(gd.y) * 1.45) * exp(-abs(gd.x) * 0.13));
          col += sCol * spike * (mag - 0.82) * 2.2 * twinkle;
        }
        return col;
      }

      // 极稀疏遥远深场侧倾旋涡星系（如仙女座 M31 远景侧倾星系盘，椭率 0.20..0.35，严禁正圆）
      vec3 distantGalaxies(vec2 wp) {
        vec2 uv = rot2(wp, 1.137) * 0.52;
        vec2 cell = floor(uv);
        vec2 f = fract(uv) - 0.5;
        vec2 h = hash22(cell + vec2(73.1, 29.7));
        if (h.x > 0.075) return vec3(0.0);
        vec2 jitter = (hash22(cell + vec2(11.4, 88.2)) - 0.5) * 0.44;
        vec2 p = rot2(f - jitter, h.y * 6.2831853);
        float tilt = 0.19 + fract(h.x * 19.3) * 0.16;
        vec2 ep = vec2(p.x, p.y / tilt);
        float r = length(ep);
        float bulge = exp(-r * r * 180.0) * 0.42;
        float disk = exp(-r * 15.0) * 0.16;
        float spiral = 0.72 + 0.28 * cos(atan(ep.y, ep.x) * 2.0 - r * 28.0);
        vec3 gCol = mix(vec3(0.58, 0.76, 1.0), vec3(1.0, 0.89, 0.74), 1.0 - smoothstep(0.0, 0.16, r));
        return gCol * (bulge + disk * spiral);
      }

      void main() {
        vec2 suv = (gl_FragCoord.xy - 0.5 * uRes) / max(uRes.y, 1.0);
        vec2 camRay = rot2(suv, -uYaw);
        float pitchCompress = mix(1.0, 0.70, clamp((uPitch - 0.25) / 1.15, 0.0, 1.0));
        camRay.y = camRay.y / pitchCompress + (uPitch - 0.78) * 0.30;

        float basePx = uSpan / max(uRes.y, 1.0);
        // 四个连续无界空间视差层（无任何 mod 取模循环）
        vec2 wpDeep = uCam * 0.36 + camRay * (uSpan * 0.82);
        vec2 wpNeb  = uCam * 0.64 + camRay * (uSpan * 0.96);
        vec2 wpMid  = uCam * 0.86 + camRay * (uSpan * 1.08);
        vec2 wpNear = uCam * 1.08 + camRay * (uSpan * 1.20);

        // 1. 真实深邃宇宙虚空底色（60%+ 区域保持纯净深空黑丝绒虚空，衬托星海与银河主带）
        vec2 macroWarp = vec2(fbm4(wpDeep * 0.34 + vec2(2.4, -4.1)), fbm4(wpDeep * 0.34 + vec2(9.3, 5.7)));
        float galacticSpine = smoothstep(-0.08, 0.56, fbm4(wpDeep * 0.38 + macroWarp * 0.48));
        vec3 col = mix(vec3(0.027, 0.046, 0.092), vec3(0.058, 0.079, 0.152), galacticSpine);

        // 2. 哈勃/韦伯级高频星际气体云团（克制流体扭曲 0.58 + 7 阶精细絮状湍流，彻底告别水波纹/大理石纹）
        float drift = uTime * 0.0018;
        vec2 p = wpNeb * 0.82;
        vec2 q = vec2(fbm4(p * 0.75 + drift), fbm4(p * 0.75 + vec2(5.21, 1.37) - drift * 0.6));
        float cloudDetail = fbm7(p * 1.35 + q * 0.58);
        float cloudEnv = smoothstep(-0.36, 0.44, fbm4(p * 0.44 + q * 0.38));
        float nebDensity = smoothstep(-0.14, 0.58, cloudDetail) * cloudEnv;

        // 精细丝缕状电离锋面（仅在星云高密边缘浮现纤细激波亮丝，不形成粗环）
        float wispNoise = fbm7(wpMid * 1.95 + q * 0.65 + vec2(3.7, -8.2));
        float wisps = pow(clamp(nebDensity * (0.55 + 0.85 * wispNoise), 0.0, 1.0), 2.4) * cloudEnv;

        // 3. 随地图漫游显著变化的真实天文多光谱星域（航行 700~1400 像素即自然穿越猎户绯红氢云、船底青碧氧云、玫瑰琥珀硫云、昴宿深蓝反射云与马头幽紫分子云）
        float regionA = smoothstep(-0.32, 0.34, snoise(wpNeb * 0.42 + macroWarp * 0.28 + vec2(3.1, -6.4)));
        float regionB = smoothstep(-0.32, 0.34, snoise(wpNeb * 0.33 - macroWarp * 0.25 + vec2(-8.7, 4.2)));
        float regionC = smoothstep(-0.28, 0.38, snoise(wpNeb * 0.51 + vec2(12.4, 7.1)));

        // 星云外缘 H-alpha 绯红玫瑰/琥珀硫金，星云内核 O-III 电离青蓝/翡翠极光，形成真实多层次天文照片色彩
        vec3 outerHa = mix(vec3(0.44, 0.10, 0.24), vec3(0.48, 0.23, 0.11), regionB);
        vec3 outerViolet = mix(vec3(0.22, 0.10, 0.44), vec3(0.10, 0.24, 0.56), regionC);
        vec3 outerGas = mix(outerViolet, outerHa, regionA);

        vec3 innerO3 = mix(vec3(0.06, 0.38, 0.58), vec3(0.07, 0.46, 0.44), regionC);
        vec3 innerGold = mix(vec3(0.54, 0.34, 0.16), vec3(0.24, 0.54, 0.76), 1.0 - regionB * 0.65);
        vec3 coreGas = mix(innerO3, innerGold, regionA * regionB);

        vec3 nebColor = mix(outerGas, coreGas, smoothstep(0.18, 0.76, nebDensity));
        col += nebColor * (nebDensity * 0.46 + wisps * 0.32);

        // 两道弯曲的电离锋面随世界坐标移过画面。暗色尘带留出负空间，避免与近处弹道争亮度。
        vec2 axis = rot2(wpNeb, -0.48);
        float arc = axis.y + 0.17 * sin(2.3 * axis.x + q.y) + 0.11 * q.x;
        float folded = arc + 0.070 * cloudDetail + 0.024 * wispNoise;
        float north = abs(folded - 0.34);
        float south = abs(folded + 0.38);
        float depth = clamp(0.65 + cloudDetail * 0.78 + 0.38 * wispNoise, 0.12, 1.13);
        vec3 blue = mix(vec3(0.020,0.185,0.31), innerO3 * 0.63, regionC);
        vec3 mauve = mix(vec3(0.19,0.066,0.285), vec3(0.27,0.078,0.154), regionA);
        col += depth * (blue * exp(-north * 7.5) + mauve * exp(-south * 7.8));
        col += depth * depth * (vec3(0.052,0.120,0.14) * exp(-north * 51.0)
            + vec3(0.16,0.082,0.098) * exp(-south * 46.0));

        // 银河银心弥散未分辨微弱星云柔光带
        float mwGlow = pow(galacticSpine, 2.1) * (0.55 + 0.45 * smoothstep(-0.2, 0.5, fbm7(wpDeep * 2.4 + q * 0.3)));
        col += mix(vec3(0.10, 0.16, 0.30), vec3(0.22, 0.17, 0.26), regionA * 0.6) * mwGlow * 0.24;

        // 4. 银河暗分子尘埃裂谷与博克球状体消光遮蔽（自然撕裂感尘埃云切割明亮星云）
        float dustField = fbm7(wpMid * 1.15 + q * 0.52 + vec2(-6.3, 4.9));
        float darkDust = smoothstep(0.08, 0.52, dustField) * smoothstep(-0.05, 0.48, fbm4(wpNeb * 0.52 - vec2(4.1, 2.7)));
        float dustRim = smoothstep(0.14, 0.34, darkDust) * (1.0 - smoothstep(0.38, 0.68, darkDust)) * nebDensity;
        col *= mix(1.0, 0.48, darkDust);
        col += mix(vec3(0.30, 0.15, 0.11), vec3(0.12, 0.28, 0.40), 1.0 - regionA) * dustRim * 0.26;

        // 5. 极远景侧倾旋涡星系
        col += distantGalaxies(wpDeep) * (1.0 - 0.85 * darkDust);

        // 6. 五层亚像素锐利黑体恒星与银河微星砂（零圆斑、零网格点阵，随银河带自然聚散）
        // 在长窄视口按实际投影尺寸稀释星砂，避免星点连成发光的噪声面。
        float spacing = clamp(0.0011 / max(basePx, 0.00001), 0.32, 1.0);
        float starMaskGal = (0.055 + 0.23 * galacticSpine) * (1.0 - 0.82 * darkDust) * spacing;
        float starMaskMid = (0.12 + 0.16 * galacticSpine) * (1.0 - 0.56 * darkDust) * spacing;
        vec3 stars = starFieldLayer(wpDeep, basePx * 0.82, 68.0, 0.319, 5.7, starMaskGal, 0.0, uTime) * 0.13;
        stars += starFieldLayer(wpDeep, basePx * 0.82, 39.0, 0.817, 14.3, starMaskGal, 0.0, uTime) * 0.22;
        stars += starFieldLayer(wpNeb, basePx * 0.96, 22.5, 1.492, 29.9, starMaskMid, 0.0, uTime) * 0.30;
        stars += starFieldLayer(wpMid, basePx * 1.08, 14.4, 2.483, 53.7, 0.23 * spacing, 1.0, uTime) * 0.43;
        stars += starFieldLayer(wpNear, basePx * 1.20, 7.5, 3.671, 89.1, 0.18 * spacing, 1.0, uTime) * 0.62;
        float clearZone = smoothstep(0.05, 0.42, length(suv));
        col = col * (0.77 + 0.23 * clearZone) + stars * (0.49 + 0.51 * clearZone);

        // 八荒星域实时大气光谱平滑浸染（过境时星云丝缕与边缘天际随星域色温自然流转）
        col = mix(col, col * (0.76 + uBiomeTint * 0.54) + uBiomeTint * 0.026, 0.30);
        if (uBoss > 0.5) {
          float edge = smoothstep(0.18, 0.96, length(suv));
          col += vec3(0.14, 0.02, 0.045) * edge;
        }

        // ACES 色调映射 + 随机亚像素抖动消除 8-bit 渐变色阶环
        col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
        float dither = (hash12(gl_FragCoord.xy + fract(uTime) * 97.0) - 0.5) / 255.0;
        gl_FragColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
      }
    `;
    const vs = compileUniverseShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileUniverseShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      sharedUniverseBackdropFailed = true;
      return null;
    }
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      sharedUniverseBackdropFailed = true;
      return null;
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    sharedUniverseBackdropGL = {
      canvas,
      gl,
      program,
      buf,
      aPos: gl.getAttribLocation(program, 'aPos'),
      uRes: gl.getUniformLocation(program, 'uRes'),
      uCam: gl.getUniformLocation(program, 'uCam'),
      uSpan: gl.getUniformLocation(program, 'uSpan'),
      uYaw: gl.getUniformLocation(program, 'uYaw'),
      uPitch: gl.getUniformLocation(program, 'uPitch'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uBoss: gl.getUniformLocation(program, 'uBoss'),
      uBiomeTint: gl.getUniformLocation(program, 'uBiomeTint'),
    };
    return sharedUniverseBackdropGL;
  } catch {
    sharedUniverseBackdropFailed = true;
    return null;
  }
}

/** 使用离屏 WebGL 着色器实时渲染连续无界深空宇宙天幕并拷贝至目标 2D 画布，成功时返回 true。 */
function renderWebGLUniverseBackdrop(c, w, h, { viewCam, dpr = 1, zoom = 1, orbitYaw = 0, orbitPitch = 0.78, activeBoss = null, time = 0, reducedMotion = false, biomeRgb = null }) {
  if (!c || typeof c.drawImage !== 'function') return false;
  const ctx = getUniverseBackdropGL();
  if (!ctx) return false;
  const { canvas, gl, program, buf, aPos, uRes, uCam, uSpan, uYaw, uPitch, uTime, uBoss, uBiomeTint } = ctx;
  // 星云只占背景层，约束片元预算，避免高分屏随 DPR 成倍重复计算噪声。
  const renderScale = Math.min(clamp(finite(dpr, 1), 1, 1.25), Math.sqrt(1100000 / Math.max(1, w * h)));
  const pw = Math.max(64, Math.round(w * renderScale));
  const ph = Math.max(64, Math.round(h * renderScale));
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const camX = finite(viewCam?.x, 0);
  const camY = finite(viewCam?.y, 0);
  const viewH = h / Math.max(0.25, finite(zoom, 1));
  const bRgb = biomeRgb || parseHexColor(getWorldBiome(camX, camY).color || '#63b8ff');

  gl.viewport(0, 0, pw, ph);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(uRes, pw, ph);
  gl.uniform2f(uCam, camX * 0.00115, -camY * 0.00115);
  gl.uniform1f(uSpan, viewH * 0.00115);
  gl.uniform1f(uYaw, finite(orbitYaw, 0));
  gl.uniform1f(uPitch, finite(orbitPitch, 0.78));
  gl.uniform1f(uTime, reducedMotion ? 0 : finite(time, 0));
  gl.uniform1f(uBoss, activeBoss ? 1 : 0);
  if (uBiomeTint) gl.uniform3f(uBiomeTint, bRgb[0], bRgb[1], bRgb[2]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  c.drawImage(canvas, 0, 0, w, h);
  return true;
}

/**
 * 绘制随世界坐标连续演化的真实无界深空宇宙天幕（优先启用 WebGL 非周期发射星云+暗分子尘埃带+四层黑体恒星着色器；无 WebGL 测试环境优雅回退零网格星野）。
 * @param {CanvasRenderingContext2D} c 2D 画布上下文
 * @param {number} w 视口逻辑宽度
 * @param {number} h 视口逻辑高度
 * @param {object} state 当前相机偏航/俯仰角、世界相机位置、缩放与首领状态
 */
export function drawArenaCelestialSkyDome(c, w, h, { viewCam, dpr = 1, zoom = 1, orbitYaw = 0, orbitPitch = 0.78, wave = 1, activeBoss = null, time = 0, reducedMotion = false, biomeRgb = null }) {
  if (renderWebGLUniverseBackdrop(c, w, h, { viewCam, dpr, zoom, orbitYaw, orbitPitch, wave, activeBoss, time, reducedMotion, biomeRgb })) {
    return;
  }
  const camX = finite(viewCam?.x, 0);
  const camY = finite(viewCam?.y, 0);
  const biome = getWorldBiome(camX, camY);
  const bg = c.createRadialGradient(w * 0.5, h * 0.34, 24, w * 0.5, h * 0.54, Math.max(w, h) * 0.98);
  bg.addColorStop(0, biome.zenith || '#0d1f48');
  bg.addColorStop(0.52, biome.mid || '#07112b');
  bg.addColorStop(1, biome.abyss || '#020510');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  // 无 WebGL 环境回退：黄金角非周期恒星点阵（零 lineTo 网格线、零 stroke 行星环、零周期取模重复）
  if (typeof c.arc === 'function') {
    const starCols = ['#dceeff', '#fff6e8', '#9ec8ff', '#ffdcb8'];
    for (let si = 0; si < 18; si++) {
      const depth = 0.12 + (si % 4) * 0.08;
      const sx = w * (0.5 + 0.46 * Math.sin(si * 2.399963 + 0.7 - camX * 0.00042 * depth + orbitYaw * 0.35));
      const sy = h * (0.5 + 0.44 * Math.cos(si * 1.754877 + 1.3 - camY * 0.00042 * depth + (orbitPitch - 0.78) * 0.35));
      const sr = 0.75 + (si % 3) * 0.32;
      const tw = reducedMotion ? 0.72 : (0.52 + Math.sin(time * 1.9 + si * 2.1) * 0.28);
      c.save();
      c.globalAlpha = tw;
      c.fillStyle = starCols[si & 3];
      c.beginPath();
      c.arc(sx, sy, sr, 0, TAU);
      c.fill();
      c.restore();
    }
  }
}

/**
 * 绘制无界深空中的极稀疏非周期天然小行星陨石碎块（严格 0 方格 box/softBox、0 平面同心圆 thinTorus/ringedDisc、0 草丛 crystalSpire、0 gem/head）。
 * @param {object} r WebGL 立体渲染器
 * @param {{x:number,y:number}} viewCam 当前世界相机坐标
 * @param {number} halfW 半视口裁剪宽
 * @param {number} halfH 半视口裁剪高
 * @param {number} animT 动画秒数
 * @param {boolean} reduced 是否开启减少动态效果
 */
export function draw3DAstralSanctuaryFloor(r, viewCam, halfW, halfH, animT, reduced, surfaceHex = null) {
  const s = r.stack;
  const camX = finite(viewCam?.x, 0);
  const camY = finite(viewCam?.y, 0);
  const radiusX = Math.max(320, finite(halfW, 640));
  const radiusY = Math.max(320, finite(halfH, 360));
  // 矿床纹理固定在世界坐标。薄雾向远处渐隐，平台边缘不会被误读成碰撞边界。
  const biome = getWorldBiome(camX, camY);
  drawArenaPart(r, 'arenaSurface', surfaceHex || biome.color, { alpha: 0.74, depthWrite: false },
    camX, -camY, -2.0, radiusX * 1.18, radiusY * 1.18, 1);

  // 深度较远的零散矿体提供环绕时的相对运动参照。
  const span = 1180;
  const cr = 0.819152, sr = 0.573576;
  const rcx = camX * cr - camY * sr;
  const rcy = camX * sr + camY * cr;
  const rad = Math.hypot(radiusX, radiusY) + 180;
  const i0 = Math.floor((rcx - rad) / span);
  const i1 = Math.ceil((rcx + rad) / span);
  const j0 = Math.floor((rcy - rad) / span);
  const j1 = Math.ceil((rcy + rad) / span);
  const rockTints = ['#2a3754', '#38334c', '#293e4e', '#3f3546'];

  for (let ix = i0; ix <= i1; ix++) {
    for (let jy = j0; jy <= j1; jy++) {
      const h = ((Math.imul(ix, 2654435761) ^ Math.imul(jy, 2246822519) ^ 0x85ebca6b) >>> 0);
      if ((h % 7) < 4) continue;
      const u = ix * span + 180 + (h % (span - 360));
      const v = jy * span + 180 + ((h >>> 9) % (span - 360));
      const wx = u * cr + v * sr;
      const wy = -u * sr + v * cr;
      if (Math.abs(wx - camX) > radiusX + 180 || Math.abs(wy - camY) > radiusY + 180) continue;
      const zBase = -38 - ((h >>> 17) % 34);
      const tumble = reduced ? (h % 9) * 0.4 : animT * (0.14 + (h % 5) * 0.04) + (h % 13);
      const col = rockTints[h & 3];

      s.push().translate(wx, -wy, zBase).rotateZ((h % 29) * 0.21).rotateX(tumble * 0.6).rotateY(tumble);
      s.push().scale(4.2 + (h % 4) * 1.1, 2.7 + ((h >>> 4) % 3) * 0.7, 2.2 + ((h >>> 7) % 3) * 0.6);
      r.draw('lowSphere', col, { alpha: 0.62, roughness: 0.78, emissive: 0.08, rim: 0.28, rimColor: '#6c8ab8' });
      s.pop();
      if ((h & 2) === 0) {
        s.push().translate(9.5 + (h % 7), -6.2, -3.5).rotateZ(1.1).scale(2.1, 1.5, 1.3);
        r.draw('lowSphere', col, { alpha: 0.52, roughness: 0.82, emissive: 0.06 });
        s.pop();
      }
      s.pop();
    }
  }
}

const BIOME_ATMOS_MOTES = Object.freeze({
  sanctuary: { mesh: 'star3d', col: '#9ee8ff', scale: 1.55, zLo: 14, zHi: 42 },
  frost: { mesh: 'star3d', col: '#b8f8ff', scale: 1.65, zLo: 12, zHi: 46 },
  forge: { mesh: 'cone', col: '#ff8a3d', scale: 1.50, zLo: 8, zHi: 52 },
  emerald: { mesh: 'wing', col: '#6ef2b8', scale: 2.15, zLo: 14, zHi: 44 },
  harbor: { mesh: 'lowSphere', col: '#58ccff', scale: 1.35, zLo: 10, zHi: 40 },
  observatory: { mesh: 'crescent3d', col: '#ffe07d', scale: 1.85, zLo: 18, zHi: 48 },
  necropolis: { mesh: 'bellDome', col: '#c59bff', scale: 1.45, zLo: 10, zHi: 38 },
  market: { mesh: 'crescent3d', col: '#ffd166', scale: 1.80, zLo: 16, zHi: 46 },
});

/** 绘制八大星域特征性的稀疏 3D 悬浮环境微尘生态（冰晶星屑、熔炉火星、森灵飞叶、海港水珠、观星月弧等，严格 0 gem, 0 head, 0 box）。 */
export function draw3DBiomeAtmosphereMotes(r, viewCam, halfW, halfH, biomeId = 'sanctuary', animT = 0, reduced = false) {
  if (reduced) return;
  const s = r.stack;
  const spec = BIOME_ATMOS_MOTES[biomeId] || BIOME_ATMOS_MOTES.sanctuary;
  const camX = finite(viewCam?.x, 0);
  const camY = finite(viewCam?.y, 0);
  const span = 340;
  const gx0 = Math.floor((camX - Math.min(540, halfW)) / span);
  const gx1 = Math.ceil((camX + Math.min(540, halfW)) / span);
  const gy0 = Math.floor((camY - Math.min(460, halfH)) / span);
  const gy1 = Math.ceil((camY + Math.min(460, halfH)) / span);

  for (let ix = gx0; ix <= gx1; ix++) {
    for (let iy = gy0; iy <= gy1; iy++) {
      const h = ((Math.imul(ix, 2246822519) ^ Math.imul(iy, 3266489917) ^ 0x9e3779b9) >>> 0);
      if ((h % 5) < 3) continue;
      const phase = ((h % 97) / 97) * TAU;
      const driftX = Math.sin(animT * 0.55 + phase) * 26;
      const driftY = Math.cos(animT * 0.48 + phase * 1.3) * 24;
      const wx = ix * span + (h % span) + driftX;
      const wy = iy * span + ((h >>> 8) % span) + driftY;
      if (Math.abs(wx - camX) > halfW || Math.abs(wy - camY) > halfH) continue;
      const verticalProgress = biomeId === 'forge'
        ? ((animT * 0.28 + (h % 61) / 61) % 1)
        : (0.5 + 0.5 * Math.sin(animT * 0.72 + phase));
      const wz = spec.zLo + verticalProgress * (spec.zHi - spec.zLo);
      const pulse = 0.24 + 0.22 * Math.sin(animT * 1.9 + phase);
      s.push().translate(wx, -wy, wz).rotateZ(animT * 0.9 + phase).rotateX(HALF_PI * 0.65).scale(spec.scale);
      r.draw(spec.mesh, spec.col, { alpha: pulse, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  }
}

/**
 * 绘制 3D 符文方尖碑占领目标与边界符文石柱阵列（驻足充能 0% -> 100%，严格 0 gem 与 0 head）。
 */
export function draw3DRunicObelisk(r, ob, animT = 0, reduced = false) {
  const s = r.stack;
  const col = ob.color || '#7ee8ff';
  const pct = clamp(finite(ob.progress, 0), 0, 1);
  const bob = reduced ? 0 : Math.sin(animT * 3.2 + (ob.id || 0)) * 2.2;

  s.push().translate(ob.x, -ob.y, 0);
  r.drawHalo?.(ob.x, -ob.y, 0.8, 36 + pct * 22, 36 + pct * 22, col, 0.26 + pct * 0.28);

  // 8 Perimeter Runic Boundary Pylons marking the capture zone (lit sequentially by charge progress!)
  const pylonCount = 8;
  for (let i = 0; i < pylonCount; i++) {
    const a = (i / pylonCount) * TAU + (ob.active && !reduced ? animT * 0.45 : 0);
    const lit = pct >= (i + 0.5) / pylonCount;
    const px = Math.cos(a) * ob.r;
    const py = Math.sin(a) * ob.r;
    s.push().translate(px, py, 1.2).rotateX(HALF_PI);
    s.push().scale(2.2, lit ? 7.2 : 4.8, 2.2);
    r.draw('crystalSpire', lit ? col : '#385488', { alpha: lit ? 0.95 : 0.62, roughness: 0.12, emissive: lit ? 0.94 : 0.30 });
    s.pop();
    if (lit) {
      s.push().translate(0, 5.8, 0).scale(1.65);
      r.draw('star3d', '#fff8dc', { emissive: 0.98 });
      s.pop();
    }
    s.pop();
  }

  // Central Stepped Stone Pedestal + Sculpted Runic Obelisk Spire
  s.push().translate(0, 0, 1.4).scale(13.5, 13.5, 2.6);
  r.draw('softBox', '#1d3266', { roughness: 0.42, emissive: 0.24, rim: 0.52, rimColor: col });
  s.pop();
  s.push().translate(0, 0, 3.6).rotateX(HALF_PI);
  s.push().translate(0, 11.5, 0).scale(4.6, 22.0, 4.6);
  r.draw('taperCyl', '#2d4c8e', { roughness: 0.26, emissive: 0.34 + pct * 0.42, rim: 0.68, rimColor: col });
  s.pop();
  s.push().translate(0, 24.5 + bob, 0).rotateY(animT * (2.2 + pct * 5)).scale(3.6 + pct * 1.2, 9.6 + pct * 2.4, 3.6 + pct * 1.2);
  r.draw('crystalSpire', col, { roughness: 0.08, emissive: 0.92, aniso: 1.0 });
  s.pop();
  s.push().translate(0, 16.0 + pct * 8, 0).rotateY(-animT * 3.2).scale(6.6 + pct * 2.5, 6.6 + pct * 2.5, 1.1);
  r.draw('gear3d', '#ffd86b', { alpha: 0.86, emissive: 0.90 });
  s.pop();
  s.push().translate(0, 31.5 + bob, 0).rotateY(animT * 4.2).scale(3.2 + pct * 1.4);
  r.draw('star3d', '#fff8dc', { emissive: 0.99 });
  s.pop();
  s.pop();
  s.pop();
}

export const CAMERA_VIEW_PRESETS = Object.freeze([
  { id: 'standard', label: '标准 45°', azimuth: 0, tumble: 0 },
  { id: 'horizon', label: '星海平视', azimuth: 0.26, tumble: 0.62 },
  { id: 'tactical', label: '战术俯视', azimuth: 0, tumble: -0.66 },
  { id: 'orbit', label: '侧翼环绕', azimuth: -0.62, tumble: 0.18 },
]);

/**
 * Attach real-time 3D Cosmic Starlight Space & Cute-Danger Arena rendering, 360° forward-facing heroes & hazards,
 * wheel vertical 3D tumbling & mouse/touch-drag horizontal 3D rotation to a live ArenaGame instance.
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
  let heroTurnBank = 0;
  let heroMoveBlend = 0;
  let heroGaitPhase = 0;
  let heroSwingSign = 1;
  let heroSkillBurst = 0;
  let prevSkillCooldown = finite(game.skillCooldown, 0);
  let prevPlayerX = finite(game.player?.x, 0);
  let prevPlayerY = finite(game.player?.y, 0);
  const enemyMotionCache = new Map();
  let compassHudTimer = 0;
  let presetIndex = 0;
  let attackPulse = 0;
  let levelCelebrateTimer = 0;
  let prevFireCount = finite(game.fireCount, 0);
  let prevLevel = finite(game.level, 1);
  let rawInputX = finite(game.input?.x, 0);
  let rawInputY = finite(game.input?.y, 0);
  let hasRawInput = false;
  let renderCamX = finite(game.camera?.x, 0);
  let renderCamY = finite(game.camera?.y, 0);
  let lastEngineCamX = renderCamX;
  let lastEngineCamY = renderCamY;
  let smoothBiomeRgb = null;
  const autoLowPowerDevice = Boolean(globalThis.matchMedia?.('(pointer: coarse)')?.matches || (Number(globalThis.navigator?.deviceMemory) > 0 && Number(globalThis.navigator.deviceMemory) <= 4));
  const lowPowerDevice = () => game.renderQuality === 'balanced' || (game.renderQuality !== 'high' && autoLowPowerDevice);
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
  const endDrag = event => {
    if (!dragState.active || (event && event.pointerId !== dragState.pointerId)) return;
    const pid = dragState.pointerId;
    dragState.active = false;
    dragState.moved = false;
    dragState.pointerId = null;
    if (pid !== null && game.canvas?.hasPointerCapture?.(pid)) game.canvas.releasePointerCapture(pid);
    if (game.canvas?.style) game.canvas.style.cursor = '';
  };

  const onPointerDown = event => {
    if (event?.defaultPrevented || !canInteractCamera()) return;
    if (dragState.active) return;
    if (event.pointerType !== 'touch' && event.button !== undefined && event.button !== 0) return;
    const startX = finite(event.clientX, 0);
    if (event.pointerType === 'touch') {
      const rect = game.canvas.getBoundingClientRect?.();
      const viewW = rect?.width || game.canvas.clientWidth || globalThis.innerWidth || 800;
      // 触屏左半区（56%）专供动态移动摇杆，仅右半区空白画布触发 3D 镜头环绕旋转
      if (startX - (rect?.left ?? 0) <= viewW * 0.56) return;
    }
    dragState.active = true;
    dragState.moved = false;
    dragState.pointerId = event.pointerId ?? null;
    dragState.startX = startX;
    dragState.lastX = startX;
    // 从按下即捕获归属指针，指针尚未越过 6px 阈值时离开画布也能结束手势。
    if (dragState.pointerId !== null) {
      try { game.canvas.setPointerCapture?.(dragState.pointerId); } catch { /* 合成事件没有可捕获的原生指针。 */ }
    }
  };

  const onPointerMove = event => {
    if (!dragState.active) return;
    if (dragState.pointerId !== null && event.pointerId !== undefined && event.pointerId !== dragState.pointerId) return;
    if (!canInteractCamera()) { endDrag(); return; }
    const curX = finite(event.clientX, dragState.lastX);
    if (!dragState.moved) {
      if (Math.abs(curX - dragState.startX) < 6) return;
      dragState.moved = true;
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
    presetIndex = 0;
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
    globalThis.window?.addEventListener?.('pointerup', endDrag);
    globalThis.window?.addEventListener?.('pointercancel', endDrag);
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
      const beforeLevel = prevLevel;
      baseUpdate(dt);
      if (this.destroyed) return;
      if (finite(this.level, 1) > beforeLevel) {
        levelCelebrateTimer = 1.15;
      } else if (finite(this.level, 1) < beforeLevel) {
        levelCelebrateTimer = 0;
        attackPulse = 0;
        heroSkillBurst = 0;
        heroMoveBlend = 0;
        enemyMotionCache.clear();
      }
      prevLevel = finite(this.level, 1);
      if (this.player && this.camera) {
        const px = finite(this.player.x, 0), py = finite(this.player.y, 0);
        if (this.state !== 'playing' || finite(this.time, 0) < 0.04 || Math.hypot(px - renderCamX, py - renderCamY) > 620) {
          renderCamX = finite(this.camera.x, px);
          renderCamY = finite(this.camera.y, py);
          prevPlayerX = px;
          prevPlayerY = py;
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
      const curFireCount = finite(this.fireCount, 0);
      // 发射计数来自战斗引擎，飞弹在同一帧命中消失也会产生后坐动画。
      if (curFireCount > prevFireCount) {
        attackPulse = 1.0;
        heroSwingSign = -heroSwingSign;
      } else if (attackPulse > 0) {
        attackPulse = Math.max(0, attackPulse - stepDt * 4.2);
      }
      const curSkillCd = finite(this.skillCooldown, 0);
      if (curSkillCd > prevSkillCooldown + 0.4) {
        heroSkillBurst = 1.0;
      } else if (heroSkillBurst > 0) {
        heroSkillBurst = Math.max(0, heroSkillBurst - stepDt * 2.2);
      }
      prevSkillCooldown = curSkillCd;
      prevFireCount = curFireCount;
      if (levelCelebrateTimer > 0) levelCelebrateTimer = Math.max(0, levelCelebrateTimer - stepDt);

      // 连续位移积分驱动英雄真实步频与过渡权重（脚步与地面位移严格同步，启停平滑无滑步）
      const pxNow = finite(this.player?.x, prevPlayerX);
      const pyNow = finite(this.player?.y, prevPlayerY);
      const moveX = pxNow - prevPlayerX, moveY = pyNow - prevPlayerY;
      const disp = Math.hypot(moveX, moveY);
      prevPlayerX = pxNow;
      prevPlayerY = pyNow;
      const ix = finite(this.input?.x, 0);
      const iy = finite(this.input?.y, 0);
      const inputMag = Math.hypot(ix, iy);
      const targetMove = (inputMag > 0.06 || disp > 0.35) ? clamp(Math.max(inputMag, disp / Math.max(0.01, stepDt * 125)), 0, 1) : 0;
      if (this.player?.dashTime > 0) {
        targetHeroHeading = Math.atan2(finite(this.player.dashX), finite(this.player.dashY));
      } else if (disp > 0.35) {
        targetHeroHeading = Math.atan2(moveX, moveY);
      } else if (inputMag > 0.08) {
        targetHeroHeading = Math.atan2(ix, iy);
      }
      if (this.reducedMotion) {
        heroMoveBlend = 0;
        heroHeadingYaw = targetHeroHeading;
        heroTurnBank = 0;
      } else {
        heroMoveBlend += (targetMove - heroMoveBlend) * Math.min(1, stepDt * 11.5);
        heroGaitPhase += disp > 0.08 ? clamp(disp * 0.145, 0, 1.2) : (heroMoveBlend > 0.05 ? stepDt * 8.5 * heroMoveBlend : 0);
        const yawDelta = shortestAngleDelta(heroHeadingYaw, targetHeroHeading);
        heroHeadingYaw += yawDelta * Math.min(1, stepDt * 16);
        const targetBank = inputMag > 0.08 ? clamp(yawDelta * 0.42, -0.26, 0.26) : 0;
        heroTurnBank += (targetBank - heroTurnBank) * Math.min(1, stepDt * 12);
      }

      // 同步维护所有在场怪物的平滑转向与位移步态相位缓存（自动清理已阵亡怪物，零内存泄漏）
      if (Array.isArray(this.enemies)) {
        const aliveIds = new Set();
        for (const en of this.enemies) {
          if (!en || en.dead) continue;
          const key = en.id ?? en;
          aliveIds.add(key);
          const ex = finite(en.x, 0), ey = finite(en.y, 0);
          let st = enemyMotionCache.get(key);
          const toPx = pxNow - ex, toPy = pyNow - ey;
          const desiredYaw = Math.hypot(toPx, toPy) > 2 ? Math.atan2(toPx, toPy) : 0;
          if (!st) {
            st = { prevX: ex, prevY: ey, heading: desiredYaw, gaitPhase: (finite(en.age, 0) * 6.5), moveBlend: 0.7 };
            enemyMotionCache.set(key, st);
          } else {
            const edisp = Math.hypot(ex - st.prevX, ey - st.prevY);
            const targetHeading = edisp > 0.35 ? Math.atan2(ex - st.prevX, ey - st.prevY) : desiredYaw;
            const dYaw = shortestAngleDelta(st.heading, targetHeading);
            st.heading = this.reducedMotion ? targetHeading : (st.heading + dYaw * Math.min(1, stepDt * 11));
            const tMove = clamp(edisp / Math.max(0.01, stepDt * 85), 0, 1);
            st.moveBlend = this.reducedMotion ? 0 : (st.moveBlend + (tMove - st.moveBlend) * Math.min(1, stepDt * 9));
            if (!this.reducedMotion) {
              st.gaitPhase += edisp > 0.05 ? clamp(edisp * 0.16, 0, 1.1) : stepDt * 4.2;
            }
            st.prevX = ex;
            st.prevY = ey;
          }
        }
        if (enemyMotionCache.size > aliveIds.size + 16) {
          for (const k of enemyMotionCache.keys()) {
            if (!aliveIds.has(k)) enemyMotionCache.delete(k);
          }
        }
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
        globalThis.window?.removeEventListener?.('pointerup', endDrag);
        globalThis.window?.removeEventListener?.('pointercancel', endDrag);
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
    const kick = this.reducedMotion ? 0 : clamp(finite(this.shake), 0, 2.8);
    const shakeX = Math.sin(this.time * 42) * kick;
    const shakeY = Math.cos(this.time * 46) * kick;

    // True 3D Spherical Orbit Angles around World +Z (standing normal of the XY cosmic plane)
    const orbitYaw = smoothAzimuth * 1.42; // -179° .. +179° full 360° turntable orbit
    const orbitPitch = clamp(0.78 + smoothTumble * 0.62, 0.16, 1.42); // 9° overhead .. 45° default .. 81° horizon
    const tiltBlend = clamp((Math.abs(smoothAzimuth) + Math.abs(smoothTumble)) * 2.5, 0, 1);
    const activeBoss = this.enemies.find(e => e.boss && !e.dead);
    const animT = this.reducedMotion ? 0 : finite(this.time, 0);

    // 1. 连续无界深空星云与银河暗尘天幕
    const liveBiome = getWorldBiome(viewCam.x, viewCam.y);
    const targetBiomeRgb = parseHexColor(liveBiome.color || '#63b8ff');
    smoothBiomeRgb = (!smoothBiomeRgb || this.reducedMotion) ? targetBiomeRgb : mixRgb(smoothBiomeRgb, targetBiomeRgb, 0.075);
    const smoothBiomeHex = rgbToHex(smoothBiomeRgb);

    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    drawArenaCelestialSkyDome(c, w, h, {
      viewCam,
      dpr: finite(this.dpr, 1),
      zoom: finite(this.zoom, 1),
      orbitYaw,
      orbitPitch,
      wave: finite(this.wave, 1),
      activeBoss,
      time: finite(this.time, 0),
      reducedMotion: Boolean(this.reducedMotion),
      biomeRgb: smoothBiomeRgb,
    });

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
    r.addPointLight(this.player.x, -this.player.y, 14, 240, this.frenzyTimer > 0 ? '#ffd269' : '#ffe8b0', this.frenzyTimer > 0 ? 0.56 : 0.32);
    for (const sh of (this.shrines || [])) {
      r.addPointLight(sh.x, -sh.y, 38, 220, sh.kind === 'radiance' ? '#7ef2c8' : sh.kind === 'wealth' ? '#7ee4ff' : '#ffb347', 0.68);
    }
    for (const pod of (this.pods || [])) {
      if (!pod.opened) r.addPointLight(pod.x, -pod.y, 34, 185, '#ff94c8', 0.64);
    }
    for (const ob of (this.obelisks || [])) {
      if (!ob.done) r.addPointLight(ob.x, -ob.y, 42, 225, ob.color || '#7ee8ff', 0.68);
    }
    if (activeBoss) {
      r.addPointLight(activeBoss.x, -activeBoss.y, 52, 320, '#ff5263', 0.88);
    }
    if (this.arcs.length > 0) {
      const arc0 = this.arcs[0];
      r.addPointLight(arc0.bx, -arc0.by, 44, 230, '#8ad8ff', 0.78);
    }

    // 贴合八荒星域色温平滑流转的 +Z 顶向三点立体光照（主星光斜射 + 星域环境反射补光 + 明锐边缘星辉轮廓）
    const keySin = Math.sin(orbitYaw - 0.48), keyCos = Math.cos(orbitYaw - 0.48);
    const biomeSkyAmb = mixRgb([0.34, 0.44, 0.68], [smoothBiomeRgb[0] * 0.62, smoothBiomeRgb[1] * 0.62, smoothBiomeRgb[2] * 0.72], 0.22);
    const biomeGroundAmb = mixRgb([0.09, 0.13, 0.25], [smoothBiomeRgb[0] * 0.24, smoothBiomeRgb[1] * 0.24, smoothBiomeRgb[2] * 0.30], 0.26);
    if (r.beginFrame({
      upDir: [0, 0, 1],
      keyDir: [-keySin * 0.56, -keyCos * 0.56, 0.80],
      keyColor: [1.08, 1.00, 0.92],
      skyAmb: biomeSkyAmb,
      groundAmb: biomeGroundAmb,
      rimColor: mixRgb([0.86, 0.94, 1.00], smoothBiomeRgb, 0.16),
      fogColor: [0.016, 0.028, 0.068],
      fogStart: -120,
      fogSpan: 620,
      fogMax: 0.36,
    })) {
      const s = r.stack;
      const cullSpan = Math.max(viewW, viewH) * (0.68 + Math.sin(orbitPitch) * 0.52) + 220;
      const halfW = cullSpan, halfH = cullSpan;

      // 1. 3D Deep-Space Interstellar Cosmos, Smoothly Tinted Biome Sanctuary Floor & Ambient Motes
      draw3DCosmicSpaceProps(r, viewCam, halfW, halfH, tiltBlend, animT, this.reducedMotion);
      draw3DAstralSanctuaryFloor(r, viewCam, halfW, halfH, animT, this.reducedMotion, smoothBiomeHex);
      if (this.mode !== 'daily' && (!lowPowerDevice() || Math.floor(animT * 30) % 2 === 0)) {
        draw3DBiomeAtmosphereMotes(r, viewCam, halfW, halfH, liveBiome.id, animT, this.reducedMotion);
      }

      if (activeBoss && Math.abs(activeBoss.x - viewCam.x) < halfW + 120 && Math.abs(activeBoss.y - viewCam.y) < halfH + 120) {
        s.push().translate(activeBoss.x, -activeBoss.y, -1.5);
        for (let bi = 0; bi < 6; bi++) {
          const ba = (bi / 6) * TAU + animT * 0.28;
          const bx = Math.cos(ba) * 86;
          const by = Math.sin(ba) * 86;
          s.push().translate(bx, by, 3.2).rotateX(HALF_PI).scale(2.2, 6.8, 2.2);
          r.draw('crystalSpire', bi % 2 === 0 ? '#ffd86b' : '#ff5c77', { alpha: 0.86, roughness: 0.14, emissive: 0.86 });
          s.pop();
        }
        s.pop();
      }

      // 1.35. 八大星域悬浮 3D 场景奇观地标与无限星章动态天象动画
      if (this.mode !== 'daily') {
        for (const wonder of Object.values(BIOME_SCENIC_WONDERS)) {
          if (Math.abs(wonder.x - viewCam.x) > halfW + 140 || Math.abs(wonder.y - viewCam.y) > halfH + 140) continue;
          draw3DBiomeScenicWonder(r, wonder, animT, this.reducedMotion);
        }
        if ((this.celestialEvent && (this.celestialTimer || 0) > 0) || (this.meteors && this.meteors.length > 0)) {
          draw3DCelestialPhenomenon(r, this, viewCam, animT, this.reducedMotion);
        }
      }

      // 1.4. 无限星章跃迁门、八曜超武黑洞引力涡、首领专属绝技领域与六大战场星界圣物
      if ((this.stageWarpTimer || 0) > 0.02) {
        draw3DStageBreakthroughWarp(r, this.player.x, this.player.y, this.stageWarpTimer, Boolean(this.dawnCleared), animT, this.reducedMotion);
      }
      for (const gw of (this.gravityWells || [])) {
        if (Math.abs(gw.x - viewCam.x) > halfW + 180 || Math.abs(gw.y - viewCam.y) > halfH + 180) continue;
        draw3DGravityWell(r, gw, animT, this.reducedMotion);
      }
      for (const hz of (this.bossHazards || [])) {
        if (Math.abs(hz.x - viewCam.x) > halfW + 380 || Math.abs(hz.y - viewCam.y) > halfH + 380) continue;
        draw3DBossHazard(r, hz, animT, this.reducedMotion);
      }
      for (const rel of (this.relics || [])) {
        if (rel.collected || Math.abs(rel.x - viewCam.x) > halfW + 60 || Math.abs(rel.y - viewCam.y) > halfH + 60) continue;
        draw3DAstralRelic(r, rel, animT, this.reducedMotion);
      }
      for (const cg of (this.covenantGates || [])) {
        if (cg.used || Math.abs(cg.x - viewCam.x) > halfW + 80 || Math.abs(cg.y - viewCam.y) > halfH + 80) continue;
        draw3DAstralCovenantGate(r, cg, animT, this.reducedMotion);
      }
      for (const sb of (this.skillBursts || [])) {
        if (Math.abs(sb.x - viewCam.x) > halfW + 160 || Math.abs(sb.y - viewCam.y) > halfH + 160) continue;
        draw3DSkillBurst(r, sb, animT, this.reducedMotion);
      }
      for (const ib of (this.impactBursts || [])) {
        if (Math.abs(ib.x - viewCam.x) > halfW + 180 || Math.abs(ib.y - viewCam.y) > halfH + 180) continue;
        draw3DImpactBurst(r, ib, animT, this.reducedMotion);
      }
      for (const ub of (this.unisonBursts || [])) {
        if (Math.abs(ub.x - viewCam.x) > halfW + 220 || Math.abs(ub.y - viewCam.y) > halfH + 220) continue;
        draw3DFamiliarUnisonBurst(r, ub, animT, this.reducedMotion);
      }
      for (const dw of (this.dashWakes || [])) {
        if (dw.life <= 0 || Math.abs(dw.x1 - viewCam.x) > halfW + 140 || Math.abs(dw.y1 - viewCam.y) > halfH + 140) continue;
        draw3DDashWake(r, dw, animT, this.reducedMotion);
      }
      for (const cb of (this.convergenceBursts || [])) {
        if (Math.abs(cb.x - viewCam.x) > halfW + 260 || Math.abs(cb.y - viewCam.y) > halfH + 260) continue;
        draw3DGrandConvergenceBurst(r, cb, animT, this.reducedMotion);
      }
      for (const rb of (this.reactionBursts || [])) {
        if (Math.abs(rb.x - viewCam.x) > halfW + 160 || Math.abs(rb.y - viewCam.y) > halfH + 160) continue;
        draw3DElementalReactionBurst(r, rb, animT, this.reducedMotion);
      }

      // 1.5. +Z-Upright 3D Interactive Astral Shrines, Guardian Turrets, Elemental Resonance Nexuses & Ribboned Meteor Gift Pods
      for (const tr of (this.turrets || [])) {
        if (tr.expired || tr.life <= 0 || Math.abs(tr.x - viewCam.x) > halfW + 80 || Math.abs(tr.y - viewCam.y) > halfH + 80) continue;
        draw3DGuardianTurret(r, tr, animT, this.reducedMotion);
      }
      for (const nx of (this.nexuses || [])) {
        if (nx.used || Math.abs(nx.x - viewCam.x) > halfW + 70 || Math.abs(nx.y - viewCam.y) > halfH + 70) continue;
        draw3DElementalNexus(r, nx, animT, this.reducedMotion);
      }
      for (const sh of (this.shrines || [])) {
        if (Math.abs(sh.x - viewCam.x) > halfW + 60 || Math.abs(sh.y - viewCam.y) > halfH + 60) continue;
        draw3DAstralShrine(r, sh, animT, this.reducedMotion);
      }
      for (const pod of (this.pods || [])) {
        if (pod.opened || Math.abs(pod.x - viewCam.x) > halfW + 60 || Math.abs(pod.y - viewCam.y) > halfH + 60) continue;
        draw3DMeteorPod(r, pod, animT, this.reducedMotion);
      }

      // 2. +Z-Upright Pickups: Sunny 3D Golden Stars (with Magnetic Pull Spin/Scale-Pop) & Cherub-Winged Strawberry Hearts
      for (const g of this.gems) {
        if (Math.abs(g.x - viewCam.x) > halfW || Math.abs(g.y - viewCam.y) > halfH) continue;
        const gdx = this.player.x - g.x, gdy = this.player.y - g.y;
        const gDist = Math.hypot(gdx, gdy);
        const pickupR = (this.stats?.pickup || 105) * 1.12;
        const pullT = (!this.reducedMotion && gDist > 10 && gDist < pickupR) ? clamp(1 - gDist / pickupR, 0, 1) : 0;
        const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.8 + g.x) * 2.4;
        const rad = ((g.rare ? 9.6 : 7.0) / Math.min(1, this.zoom)) * (1 + pullT * 0.18);
        const starSpin = animT * (2.8 + pullT * 6.5) + g.x;
        r.drawHalo?.(g.x, -g.y, 0.5, rad * 1.4, rad * 1.4, g.rare ? '#ffae42' : '#ffe04d', 0.26 + pullT * 0.14);
        s.push().translate(g.x, -g.y, 12 + bob + pullT * 3.2).rotateX(HALF_PI).rotateY(starSpin).scale(rad, rad, rad);
        r.draw('star3d', g.rare ? '#ff9c3d' : '#ffe04d', { emissive: 0.94, roughness: 0.12, rim: 0.5 });
        s.pop();
        if (g.rare) {
          s.push().translate(g.x, -g.y, 12 + bob).scale(0.05, 0.05, 0.05);
          r.draw('thinTorus', '#ffe484', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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
          s.push().translate(g.x, -g.y, 12 + bob).scale(0.05, 0.05, 0.05);
          r.draw('cylinder', '#050818', { alpha: 0.01, roughness: 0.92, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 12 + bob).scale(0.05, 0.05, 0.05);
          r.draw('gear3d', '#ffd86b', { alpha: 0.01, emissive: 0.90, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 12 + bob).scale(0.05, 0.05, 0.05);
          r.draw('ringedDisc', '#ffe694', { alpha: 0.01, emissive: 0.92, depthWrite: false });
          s.pop();
        } else {
          s.push().translate(g.x, -g.y, 12 + bob).scale(0.05, 0.05, 0.05);
          r.draw('thinTorus', '#ffe898', { alpha: 0.01, emissive: 0.88, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 11.4 + bob).rotateX(HALF_PI).scale(rad * 0.34, rad * 0.28, rad * 0.34);
          r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: 0.90, depthWrite: false });
          s.pop();
          s.push().translate(g.x, -g.y, 9.2 + bob).rotateX(HALF_PI).rotateZ(HALF_PI).scale(rad * 0.42, rad * 0.42, 0.9);
          r.draw('crescent3d', '#ffe898', { alpha: 0.84, emissive: 0.90, depthWrite: false });
          s.pop();
        }
        if (pullT > 0.02) {
          const pullAng = Math.atan2(gdy, gdx);
          s.push().translate(g.x - Math.cos(pullAng) * 6, -(g.y - Math.sin(pullAng) * 6), 11.5 + bob).rotateZ(-pullAng - HALF_PI).scale(1.8 + pullT * 0.8, 8.5 + pullT * 6.5, 1.8);
          r.draw('twistedRibbon', g.rare ? '#ffc46b' : '#ffe88a', { alpha: 0.58 + pullT * 0.26, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
      for (const heart of this.hearts) {
        if (Math.abs(heart.x - viewCam.x) > halfW || Math.abs(heart.y - viewCam.y) > halfH) continue;
        const hBob = this.reducedMotion ? 0 : Math.sin(this.time * 4.0 + heart.x) * 2.5;
        const hFlap = this.reducedMotion ? 0.25 : Math.sin(this.time * 10 + heart.x) * 0.28;
        r.drawHalo?.(heart.x, -heart.y, 0.6, 14, 14, '#ff7aa2', 0.20);
        s.push().translate(heart.x, -heart.y, 12).scale(0.05, 0.05, 0.05);
        r.draw('ringedDisc', '#ffb8d2', { alpha: 0.01, emissive: 0.82, depthWrite: false });
        s.pop();
        s.push().translate(heart.x, -heart.y, 12).scale(0.05, 0.05, 0.05);
        r.draw('thinTorus', '#ff9ec4', { alpha: 0.01, emissive: 0.90, depthWrite: false });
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
      for (const ob of (this.obelisks || [])) {
        if (ob.done) continue;
        if (Math.abs(ob.x - viewCam.x) > halfW + 110 || Math.abs(ob.y - viewCam.y) > halfH + 110) continue;
        draw3DRunicObelisk(r, ob, animT, this.reducedMotion);
      }

      // 3. Strictly Perpendicular (+Z-Standing) Chibi Mascot Hero + Skull/Bomb Enemies & 3-Stage Bosses!
      const p = this.player;
      const fwdX = Math.sin(orbitYaw), fwdY = Math.cos(orbitYaw);
      const entities = [...this.enemies.filter(e => !e.dead && Math.abs(e.x - viewCam.x) < halfW && Math.abs(e.y - viewCam.y) < halfH), { ...p, isHero: true }]
        .sort((a, b) => (b.x * fwdX - b.y * fwdY) - (a.x * fwdX - a.y * fwdY));
      for (const ent of entities) {
        if (ent.isHero) {
          const walking = Math.hypot(this.input.x, this.input.y) > 0.1 && this.state === 'playing';
          const heroElemProf = getHeroElementProfile(this.characterId);
          const heroHurt = (p.invincible > 0 && p.dashTime <= 0) ? clamp(p.invincible / 0.8, 0, 1) : 0;
          const heroCelebrate = levelCelebrateTimer > 0 ? clamp(levelCelebrateTimer / 1.15, 0, 1) : 0;
          // 让英雄在同一相机与判定坐标下拥有更稳定的视觉主次，避免被深空负空间吞掉。
          const heroScale = 1.30 + clamp((0.90 - this.zoom) * 0.66, 0, 0.22);
          // 脚边的友方弧线保持稳定。受击只改变颜色，角色始终可见。
          const heroLiftNorm = this.reducedMotion ? 0 : Math.abs(Math.sin(heroGaitPhase)) * heroMoveBlend;
          const shadowScale = 1 - heroLiftNorm * 0.18 - (p.dashTime > 0 ? 0.14 : 0);
          drawArenaContactShadow(r, p.x, p.y, 26 * shadowScale, 22 * shadowScale, 0.66 * shadowScale);
          // 深色接触垫把英雄从星云地面中托起，再以冷色外环保留边缘层次，避免继续叠加高亮光晕。
          drawArenaPart(r, 'lowSphere', '#07142b', { alpha: 0.54, roughness: 0.92, emissive: 0.02, depthWrite: false },
            p.x, -p.y, 0.42, 29 * heroScale * shadowScale, 23 * heroScale * shadowScale, 0.34);
          drawArenaPart(r, 'thinTorus', '#31597b', { alpha: 0.48, roughness: 0.64, emissive: 0.16, depthWrite: false },
            p.x, -p.y, 0.70, 24.8 * heroScale, 0.82, 24.8 * heroScale, 0, HALF_PI);
          const footingColor = heroHurt > 0 ? '#ffd9d0' : '#a5f5e9';
          const footing = { alpha: heroHurt > 0 ? 0.85 : 0.72, emissive: 0.85, depthWrite: false };
          r.drawHalo?.(p.x, -p.y, 0.45, 25, 25, heroElemProf?.color || '#ffe88e', 0.16);
          drawArenaPart(r, 'thinTorus', footingColor, footing,
            p.x, -p.y, 0.95, 20 * heroScale, 1.5, 20 * heroScale, 0, HALF_PI);
          const headingX = Math.sin(heroHeadingYaw), headingY = Math.cos(heroHeadingYaw);
          drawArenaPart(r, 'crystalSpire', footingColor, footing,
            p.x + headingX * 22 * heroScale, -(p.y + headingY * 22 * heroScale), 1.4, 4.1, 7.7, 1.3, heroHeadingYaw + Math.PI);
          if (walking && !this.reducedMotion) {
            for (const side of [-1, 1]) {
              const phase = ((heroGaitPhase / Math.PI + (side < 0 ? 0 : 0.5)) % 1 + 1) % 1;
              const trail = 11 + phase * 20;
              drawArenaPart(r, 'lowSphere', '#b5d5da', { alpha: (1 - phase) * 0.44, emissive: 0.48, depthWrite: false },
                p.x - headingX * trail + headingY * side * 5, -(p.y - headingY * trail - headingX * side * 5),
                1.4 + phase * 1.8, 2 + phase * 1.5, 2 + phase * 1.5, 0.6);
            }
          }

          if (p.dashTime > 0 && !this.reducedMotion) {
            const dirX = finite(p.dashX, headingX);
            const dirY = finite(p.dashY, headingY);
            for (const [, dist, tintCol, ghostAlpha] of [[0, 13, '#cbb8f5', 0.42], [1, 26, '#9ee8ff', 0.24]]) {
              s.push().translate(p.x - dirX * dist, -(p.y - dirY * dist), 0).rotateX(HALF_PI).scale(heroScale);
              draw3DSurvivorHero(r, {
                variant: this.characterId,
                boneColor: tintCol,
                time: animT,
                walking: true,
                facing: p.facing,
                dashing: true,
                opacity: ghostAlpha,
                headingYaw: heroHeadingYaw,
                turnBank: heroTurnBank,
                moveBlend: 1,
                gaitPhase: heroGaitPhase - dist * 0.08,
                swingSign: heroSwingSign,
                reducedMotion: this.reducedMotion,
              });
              s.pop();
            }
            const dashAng = Math.atan2(-dirY, dirX);
            s.push().translate(p.x - dirX * 8, -(p.y - dirY * 8), 18).rotateZ(dashAng - HALF_PI).scale(10.6, 1.4, 10.6);
            r.draw('thinTorus', '#9ef0ff', { alpha: 0.56, emissive: 0.90, depthWrite: false });
            s.pop();
            s.push().translate(p.x - dirX * 12, -(p.y - dirY * 12), 18).rotateZ(dashAng - HALF_PI).scale(9.4, 0.8, 9.4);
            r.draw('ringedDisc', '#7ee8ff', { alpha: 0.30, emissive: 0.88, depthWrite: false });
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

          s.push().translate(p.x, -p.y, 0).rotateX(HALF_PI).scale(heroScale);
          draw3DSurvivorHero(r, {
            variant: this.characterId,
            boneColor: '#fff7eb',
            time: animT,
            walking,
            facing: p.facing,
            dashing: p.dashTime > 0,
            headingYaw: heroHeadingYaw,
            gazeLift: clamp((HALF_PI - orbitPitch) * .29, 0, .25),
            turnBank: heroTurnBank,
            attackPulse,
            hurtPulse: heroHurt,
            celebrate: heroCelebrate,
            heroLevel: this.level || 1,
            moveBlend: heroMoveBlend,
            gaitPhase: heroGaitPhase,
            swingSign: heroSwingSign,
            skillBurst: heroSkillBurst,
            shocked: (p.shockTimer || 0) > 0,
            drenched: (p.drenchedTimer || 0) > 0,
            chilled: (p.chillTimer || 0) > 0,
            burning: (p.burnTimer || 0) > 0,
            reducedMotion: this.reducedMotion,
          });
          s.pop();

          if ((this.relicBladeTimer || 0) > 0) {
            s.push().translate(p.x, -p.y, 20);
            for (let bi = 0; bi < 4; bi++) {
              const ba = animT * 3.4 + (bi / 4) * TAU;
              s.push().translate(Math.cos(ba) * 34, Math.sin(ba) * 34, Math.sin(animT * 5 + bi) * 2.5).rotateZ(ba + HALF_PI).scale(2.2, 10.5, 2.2);
              r.draw('crystalSpire', '#ffd468', { alpha: 0.9, emissive: 0.96, depthWrite: false });
              s.pop();
            }
            s.pop();
          }
          if ((this.relicPlumeTimer || 0) > 0) {
            s.push().translate(p.x, -p.y, 22);
            for (const pSide of [-1, 1]) {
              s.push().translate(pSide * 22, 0, 0).rotateX(HALF_PI).rotateZ(pSide * -0.26).scale(pSide * 8.4, 4.2, 1.6);
              r.draw('wing', '#64f0c8', { alpha: 0.86, emissive: 0.94, depthWrite: false });
              s.pop();
            }
            s.pop();
          }
          if ((this.relicDrumTimer || 0) > 0) {
            s.push().translate(p.x, -p.y, 21);
            for (let di = 0; di < 4; di++) {
              const da = -animT * 2.6 + (di / 4) * TAU;
              s.push().translate(Math.cos(da) * 38, Math.sin(da) * 38, Math.sin(animT * 4 + di) * 2).rotateX(HALF_PI);
              s.push().scale(4.2, 2.8, 4.2);
              r.draw('cylinder', '#7c4dff', { alpha: 0.9, emissive: 0.86 });
              s.pop();
              s.push().translate(0, 2.2, 0).scale(2.4);
              r.draw('star3d', '#ffe898', { alpha: 0.95, emissive: 0.98 });
              s.pop();
              s.pop();
            }
            s.pop();
          }
          if ((this.relicDragonTimer || 0) > 0) {
            s.push().translate(p.x, -p.y, 24);
            for (let gi = 0; gi < 2; gi++) {
              const ga = animT * 3.1 + gi * Math.PI;
              s.push().translate(Math.cos(ga) * 40, Math.sin(ga) * 40, Math.sin(animT * 5 + gi) * 3).rotateZ(ga + HALF_PI);
              s.push().scale(6.2, 6.2, 1.6);
              r.draw('crescent3d', '#ffd452', { alpha: 0.92, emissive: 0.94, depthWrite: false });
              s.pop();
              s.push().translate(0, 2.6, 1.2).rotateX(HALF_PI).scale(5.4, 2.8, 1.4);
              r.draw('wing', '#9ef6ff', { alpha: 0.9, emissive: 0.94, depthWrite: false });
              s.pop();
              s.pop();
            }
            s.pop();
          }
          if (this.evolutions && (this.evolutions.has('aegis') || this.evolutions.has('crimson'))) {
            draw3DSuperweaponAuras(r, p.x, p.y, this.evolutions, animT, this.reducedMotion);
          }
          if ((this.hyperDuets && this.hyperDuets.size > 0) || this.apotheosisActive || (this.nexusInfusion && this.nexusInfusion.remaining > 0.05)) {
            draw3DHyperWeaponDuets(r, p.x, p.y, this.hyperDuets, animT, this.reducedMotion, Boolean(this.apotheosisActive), this.nexusInfusion);
          }
          if (this.mode !== 'daily' && this.relicResonance?.totalTier > 0) {
            draw3DRelicResonanceCrown(r, p.x, p.y, this.relicResonance, animT, this.reducedMotion);
          }

          if (heroHurt > 0.02) {
            // Invulnerability Sanctuary Ward (strictly 0 `gem` and 0 extra `head`)
            s.push().translate(p.x, -p.y, 18);
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#9ef6ff', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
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
            s.push().translate(p.x, -p.y, 24).scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffe478', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().translate(p.x, -p.y, 34 + riseZ * 0.8).scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#9ef6ff', { alpha: 0.01, emissive: 0.96, depthWrite: false });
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
            s.push().translate(p.x, -p.y, 26).scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#ffae42', { alpha: 0.01, emissive: 0.96, depthWrite: false });
            s.pop();
            for (let fi = 0; fi < 3; fi++) {
              const fa = animT * 3.6 + (fi / 3) * TAU;
              s.push().translate(p.x + Math.cos(fa) * 24, -(p.y + Math.sin(fa) * 24), 26.5).rotateZ(fa).scale(2.15);
              r.draw('star3d', '#ffe066', { alpha: 0.92, emissive: 0.98, depthWrite: false });
              s.pop();
            }
          }
          if (this.xpBoostTimer > 0 && !this.reducedMotion) {
            s.push().translate(p.x, -p.y, 12).scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#7ee4ff', { alpha: 0.01, emissive: 0.94, depthWrite: false });
            s.pop();
          }

          if (this.upgrades.shield && this.shieldCooldown <= 0) {
            s.push().translate(p.x, -p.y, 18);
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#8ce8ff', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#8ce8ff', { alpha: 0.01, emissive: 0.90, depthWrite: false });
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

          if (this.aegisCharges > 0) {
            const count = Math.min(4, this.aegisCharges | 0);
            s.push().translate(p.x, -p.y, 18);
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('bellDome', '#7ef2c8', { alpha: 0.01, emissive: 0.88, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#6ce8b8', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#7ef2c8', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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
            s.push().translate(0, 0, 26.5).scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#9ef6df', { alpha: 0.01, emissive: 0.92, depthWrite: false });
            s.pop();
            s.push().translate(0, 0, 26.5).rotateZ(animT * 2.8).scale(3.4);
            r.draw('star3d', '#b8ffdf', { alpha: 0.92, emissive: 0.96, depthWrite: false });
            s.pop();
            s.pop();
          }

          if (this.xpBoostTimer > 0) {
            const boostAlpha = clamp(this.xpBoostTimer / 1.5, 0.25, 0.88);
            s.push().translate(p.x, -p.y, 4);
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#7ee4ff', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffe694', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#7ee4ff', { alpha: 0.01, emissive: 0.92, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#ffe278', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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

          if (this.hasReviveAnkh && this.mode !== 'daily') {
            s.push().translate(p.x, -p.y, 54 + (this.reducedMotion ? 0 : Math.sin(animT * 2.8) * 1.8));
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffe484', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#ffd86b', { alpha: 0.01, emissive: 0.90, depthWrite: false });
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

          if (this.frenzyTimer > 0 || (this.combo || 0) >= 10) {
            const isFrenzy = this.frenzyTimer > 0;
            const auraAlpha = isFrenzy ? clamp(this.frenzyTimer / 1.2, 0.35, 0.92) : 0.72;
            if (isFrenzy) {
              s.push().translate(p.x, -p.y, 18).scale(0.05, 0.05, 0.05);
              r.draw('ringedDisc', '#ffbe58', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
              s.pop();
              if (!this.reducedMotion) {
                for (const fSide of [-1, 1]) {
                  s.push().translate(p.x + fSide * 22, -p.y, 18).rotateX(HALF_PI).rotateY(animT * 5.2 * fSide).scale(3.4, 22, 3.4);
                  r.draw('twistedRibbon', fSide > 0 ? '#ffe478' : '#ff944d', { alpha: auraAlpha * 0.68, emissive: 0.96, doubleSided: true, depthWrite: false });
                  s.pop();
                }
              }
            }
            const crownZ = 50 + (this.reducedMotion ? 0 : Math.sin(animT * 4.4) * 1.8);
            s.push().translate(p.x, -p.y, crownZ);
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffe278', { alpha: 0.01, emissive: 0.96, doubleSided: true, depthWrite: false });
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
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', isFrenzy ? '#ffb347' : '#ffe066', { alpha: 0.01, emissive: 0.95, depthWrite: false });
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
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffe388', { alpha: 0.01, emissive: 0.88, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#ffe388', { alpha: 0.01, emissive: 0.88, depthWrite: false });
            s.pop();
            for (let bi = 0; bi < 6; bi++) {
              const ba = (bi / 6) * TAU;
              s.push().orbitXY(50, ba, 2);
              s.push().scale(0.05, 0.05, 0.05);
              r.draw('ringedDisc', '#ffe898', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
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
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffd878', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#9ef6ff', { alpha: 0.01, emissive: 0.94, depthWrite: false });
            s.pop();
            for (let oi = 0; oi < 4; oi++) {
              const oa = (oi / 4) * TAU;
              s.push().orbitXY(56, oa, 2);
              s.push().scale(0.05, 0.05, 0.05);
              r.draw('ringedDisc', '#9ef6ff', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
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
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#7ee4ff', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#7ee4ff', { alpha: 0.01, emissive: 0.94, depthWrite: false });
            s.pop();
            for (let fi = 0; fi < 6; fi++) {
              const fa = (fi / 6) * TAU;
              s.push().orbitXY(46, fa, 2);
              s.push().scale(0.05, 0.05, 0.05);
              r.draw('ringedDisc', '#bff8ff', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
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
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', '#ffe880', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().scale(0.05, 0.05, 0.05);
            r.draw('thinTorus', '#9eeeff', { alpha: 0.01, emissive: 0.96, depthWrite: false });
            s.pop();
            for (let li = 0; li < 4; li++) {
              const la = (li / 4) * TAU;
              s.push().orbitXY(40, la, 3);
              s.push().scale(0.05, 0.05, 0.05);
              r.draw('ringedDisc', '#9ef6ff', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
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
            if (this.familiarActive) {
              const famSpec = this.familiarSpec || getHeroFamiliarSpirit(this.characterId);
              const famOrbit = -animT * 1.65;
              const famX = p.x + Math.sin(heroHeadingYaw) * 27 + Math.cos(famOrbit) * 4.5;
              const famY = p.y + Math.cos(heroHeadingYaw) * 20 + Math.sin(famOrbit) * 4.5;
              r.drawHalo?.(famX, -famY, 0.65, 15, 15, famSpec.color || '#67e8f9', 0.40);
              s.push().translate(famX, -famY, 28).rotateX(HALF_PI).rotateY(heroHeadingYaw);
              draw3DFamiliarSpirit(r, {
                motif: famSpec.motif,
                color: famSpec.color,
                accent: famSpec.accent,
                ascended: Boolean(this.familiarAscended),
                time: animT,
                reducedMotion: this.reducedMotion,
              });
              s.pop();
            }
            const activeComboTier = evaluateComboTempoTier(this.combo || 0);
            if (activeComboTier) {
              draw3DComboTempoHalo(r, p.x, p.y, activeComboTier, animT, this.reducedMotion);
            }
            for (const dr of (this.podDrones || [])) {
              if (dr.life > 0) draw3DPodWingmanDrone(r, dr, animT, this.reducedMotion);
            }
            if (this.mode !== 'daily' && ((this.visitedShrineKinds && this.visitedShrineKinds.size > 0) || this.shrineTrinityAwakened)) {
              draw3DShrineTrinityCrown(r, p.x, p.y, this.visitedShrineKinds, Boolean(this.shrineTrinityAwakened), animT, this.reducedMotion);
            }
            if (this.mode !== 'daily' && ((this.championSigils && this.championSigils.size > 0) || this.championRegaliaAwakened)) {
              draw3DChampionTrophySigils(r, p.x, p.y, this.championSigils, Boolean(this.championRegaliaAwakened), animT, this.reducedMotion);
            }
          }
        } else {
          if (ent.goblin) r.drawHalo?.(ent.x, -ent.y, 0.4, ent.r * 1.25, ent.r * 1.25, '#ffd452', 0.36);
          if (ent.boss) {
            s.push().translate(ent.x, -ent.y, 1.4).rotateZ(-animT * 1.6);
            s.push().rotateX(HALF_PI).scale(ent.r * 1.35, 0.8, ent.r * 1.35);
            r.draw('ringedDisc', '#ff4757', { alpha: 0.32, emissive: 0.86, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(ent.r * 1.42, 1.1, ent.r * 1.42);
            r.draw('thinTorus', '#ffd468', { alpha: 0.68, emissive: 0.87, depthWrite: false });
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
            const pulseR = ent.r + 8;
            s.push().translate(ent.x, -ent.y, 1.8);
            s.push().rotateX(HALF_PI).scale(pulseR, 0.8, pulseR);
            r.draw('ringedDisc', '#ff3d54', { alpha: 0.26, emissive: 0.86, doubleSided: true, depthWrite: false });
            s.pop();
            s.push().rotateX(HALF_PI).scale(pulseR * 1.1, 1.1, pulseR * 1.1);
            r.draw('thinTorus', '#ff243b', { alpha: 0.88, emissive: 0.90, depthWrite: false });
            s.pop();
            if (Number.isFinite(ent.aimX) && Number.isFinite(ent.aimY) && Math.hypot(ent.aimX, ent.aimY) > 0.5) {
              const aim = Math.atan2(-ent.aimY, ent.aimX);
              drawArenaPart(r, 'crystalSpire', '#ffe1b9', { emissive: 0.88, depthWrite: false },
                ent.aimX * (pulseR + 12), -ent.aimY * (pulseR + 12), 0.8, 5.0, 13.0, 1.8, aim - HALF_PI);
            }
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
          const motion = enemyMotionCache.get(ent.id ?? ent);
          const enemyHeading = motion ? motion.heading : (Math.hypot(edx, edy) > 2 ? Math.atan2(edx, edy) : 0);
          const eHopNorm = this.reducedMotion ? 0 : Math.abs(Math.sin((motion?.gaitPhase ?? (ent.age || 0) * 6.5) * 0.5)) * (motion?.moveBlend ?? 0.6);
          const eShadowScale = 1 - eHopNorm * 0.16;
          drawArenaContactShadow(r, ent.x, ent.y, ent.r * 1.18 * eShadowScale, ent.r * 1.10 * eShadowScale, 0.46 * eShadowScale);
          if (ent.champion) {
            draw3DElementalChampionCrown(r, ent, animT, this.reducedMotion);
          }
          // 全 36 怪物与 6 阶首领原生 +Z 立体关节动画模型渲染（1.16x 立体轮廓比例）
          s.push().translate(ent.x, -ent.y, 0).rotateX(HALF_PI).scale(1.16, 1.16, 1.16);
          draw3DArenaEnemy(r, ent, animT, this.reducedMotion, enemyHeading, motion);
          s.pop();
        }
      }

      // 八大英雄专属精雕 3D 主武器飞弹渲染（Z = 18）
      const relicBladeOn = (this.relicBladeTimer || 0) > 0;
      for (const b of this.shots) {
        if (Math.abs(b.x - viewCam.x) > halfW || Math.abs(b.y - viewCam.y) > halfH) continue;
        draw3DHeroWeaponShot(r, b, this.characterId, animT, this.reducedMotion, relicBladeOn);
      }
      for (const ps of (this.petShots || [])) {
        if (Math.abs(ps.x - viewCam.x) > halfW || Math.abs(ps.y - viewCam.y) > halfH) continue;
        const pAng = Math.atan2(ps.vy || 0, ps.vx || 1);
        const isFam = Boolean(ps.familiar);
        const mainCol = isFam ? (ps.color || '#67e8f9') : '#ffe268';
        const accCol = isFam ? (ps.accent || '#fde047') : '#aef6ff';
        if (!this.reducedMotion) {
          s.push().translate(ps.x - Math.cos(pAng) * 8.5, -(ps.y - Math.sin(pAng) * 8.5), 21.6).rotateZ(-pAng - HALF_PI).scale(1.6, 9.2, 1.6);
          r.draw('twistedRibbon', isFam ? mainCol : '#ffe888', { alpha: 0.68, emissive: 0.94, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(ps.x, -ps.y, 21.8).scale(0.05, 0.05, 0.05);
        r.draw('ringedDisc', isFam ? accCol : '#9ef6ff', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(ps.x, -ps.y, 22.0).scale(0.05, 0.05, 0.05);
        r.draw('thinTorus', isFam ? mainCol : '#ffd86b', { alpha: 0.01, emissive: 0.94, depthWrite: false });
        s.pop();
        for (const beanAng of [-0.65, 0, 0.65]) {
          const ba = pAng + beanAng;
          s.push().translate(ps.x + Math.cos(ba) * 5.4, -(ps.y + Math.sin(ba) * 5.4), 22.6).scale(1.35);
          r.draw('lowSphere', isFam ? accCol : '#ffb8d2', { alpha: 0.90, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        s.push().translate(ps.x, -ps.y, 22.4).rotateZ(-pAng).scale(4.2, 4.2, 1.1);
        r.draw('crescent3d', accCol, { alpha: 0.88, emissive: 0.94, depthWrite: false });
        s.pop();
        s.push().translate(ps.x, -ps.y, 22.8).rotateX(HALF_PI).scale(2.2, 1.8, 2.2);
        r.draw('bellDome', isFam ? mainCol : '#ffd974', { alpha: 0.92, emissive: 0.86, depthWrite: false });
        s.pop();
        s.push().translate(ps.x, -ps.y, 22).rotateX(HALF_PI).rotateY(animT * 9).scale(7.2);
        r.draw('star3d', mainCol, { emissive: 0.98, roughness: 0.12 });
        s.pop();
        for (const pSide of [-1, 1]) {
          s.push().translate(ps.x, -ps.y, 22.2).rotateZ(-pAng - HALF_PI).translate(pSide * 5.2, -1.2, 0).rotateZ(pSide * -0.30).scale(pSide * 3.6, 1.85, 1.0);
          r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.92, depthWrite: false });
          s.pop();
        }
        if (!this.reducedMotion) {
          s.push().translate(ps.x - (ps.vx || 0) * 0.022, -(ps.y - (ps.vy || 0) * 0.022), 21.5).rotateZ(-pAng - HALF_PI).scale(2.2, 9.5, 2.2);
          r.draw('twistedRibbon', isFam ? accCol : '#96ecff', { alpha: 0.64, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(ps.x - ps.vx * 0.018, -(ps.y - ps.vy * 0.018), 21).scale(3.4);
        r.draw('lowSphere', isFam ? mainCol : '#fff4b8', { alpha: 0.78, emissive: 0.92, depthWrite: false });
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
          s.push().translate(p.x, -p.y, 18).scale(0.05, 0.05, 0.05);
          r.draw('ringedDisc', '#ffe688', { alpha: 0.01, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(p.x, -p.y, 18.8).scale(0.05, 0.05, 0.05);
          r.draw('thinTorus', '#9ee8ff', { alpha: 0.01, emissive: 0.94, depthWrite: false });
          s.pop();
        }
        const orbit = getPlayerOrbitState(this.time, this.upgrades.orbit, evolved, this.hyperDuets?.has('celestial_bastion'));
        for (let n = 0; n < orbit.count; n++) {
          const a = orbit.angle + (n / orbit.count) * TAU;
          const rad = orbit.radius;
          const ox = p.x + Math.cos(a) * rad, oy = p.y + Math.sin(a) * rad;
          const gFlap = this.reducedMotion ? 0.24 : Math.sin(animT * 12 + n) * 0.32;
          s.push().translate(ox, -oy, 20).rotateX(HALF_PI).rotateY(-a);
          s.push().scale(0.05, 0.05, 0.05);
          r.draw('thinTorus', evolved ? '#ffe898' : '#9ef6ff', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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
          s.push().scale(0.05, 0.05, 0.05);
          r.draw('ringedDisc', evolved ? '#ffe688' : '#8cecff', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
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
            s.push().translate(nx, -ny, 20).scale(0.05, 0.05, 0.05);
            r.draw('ringedDisc', thunderEvolved ? '#ffe888' : '#8cecff', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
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
        s.push().translate(a.bx, -a.by, 18).scale(0.05, 0.05, 0.05);
        r.draw('ringedDisc', thunderEvolved ? '#ffe888' : '#8cecff', { alpha: 0.01, emissive: 0.94, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(a.bx, -a.by, 18).scale(0.05, 0.05, 0.05);
        r.draw('thinTorus', thunderEvolved ? '#ffe278' : '#7ee8ff', { alpha: 0.01, emissive: 0.96, depthWrite: false });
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
        s.push().translate(a.bx, -a.by, 18).scale(0.05, 0.05, 0.05);
        r.draw('ringedDisc', '#fff2b2', { alpha: 0.01, emissive: 0.96, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(a.bx, -a.by, 16).rotateX(HALF_PI).rotateY(animT * 6).scale(thunderEvolved ? 10.5 : 7.5);
        r.draw('star3d', '#ffe869', { alpha: la, emissive: 0.98, depthWrite: false });
        s.pop();
      }

      // 立体星芒扩散粒子波（彻底移除地面扁平同心圆盘）
      for (const ring of this.rings) {
        const ra = clamp(ring.life * 1.4, 0, 0.76);
        s.push().translate(ring.x, -ring.y, 6);
        s.push().scale(0.05, 0.05, 0.05);
        r.draw('thinTorus', ring.color, { alpha: 0.01, emissive: 0.88, depthWrite: false });
        s.pop();
        if (ring.r > 24) {
          s.push().scale(0.05, 0.05, 0.05);
          r.draw('ringedDisc', ring.color || '#ffe680', { alpha: 0.01, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          if (!this.reducedMotion) {
            for (const vSide of [-1, 1]) {
              const va = animT * 3.2 + (vSide > 0 ? Math.PI : 0);
              s.push().translate(Math.cos(va) * ring.r * 0.72, Math.sin(va) * ring.r * 0.72, 9).rotateX(HALF_PI).rotateY(animT * 4 * vSide).scale(1.8, 9.5, 1.8);
              r.draw('twistedRibbon', ring.color || '#ffe680', { alpha: ra * 0.54, emissive: 0.92, doubleSided: true, depthWrite: false });
              s.pop();
            }
          }
          s.push().scale(0.05, 0.05, 0.05);
          r.draw('ringedDisc', '#fff4c8', { alpha: 0.01, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
          s.push().translate(0, 0, 5.5).rotateZ(animT * 3.6).scale(Math.min(4.8, ring.r * 0.08));
          r.draw('star3d', '#fff6d8', { alpha: ra * 0.92, emissive: 0.98, depthWrite: false });
          s.pop();
          s.push().scale(0.05, 0.05, 0.05);
          r.draw('thinTorus', '#fff2c2', { alpha: 0.01, emissive: 0.92, depthWrite: false });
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

      r.endFrame?.({ bloom: !this.reducedMotion, bloomStrength: 0.11 });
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
        const hx = hpPt[0], hy = hpPt[1] + 11 * this.zoom;
        const bw = 30 * this.zoom, bh = 3.4 * this.zoom;
        const fillW = Math.max(0.5, bw * clamp(this.player.hp / Math.max(1, this.stats.maxHp), 0, 1));
        c.fillStyle = '#0b1230d6';
        c.beginPath(); c.roundRect(hx - bw * 0.5 - 1, hy - 1, bw + 2, bh + 2, 2.5); c.fill();
        c.fillStyle = this.player.hp / this.stats.maxHp < 0.3 ? '#ff5978' : '#6ce8b8';
        c.beginPath(); c.roundRect(hx - bw * 0.5, hy, fillW, bh, 2); c.fill();
        for (let sp = 0; sp < Math.min(5, shieldPips); sp++) {
          c.fillStyle = '#8ef5dc';
          c.beginPath(); c.arc(hx - bw * 0.5 + 3 + sp * 6 * this.zoom, hy - 3.2 * this.zoom, 1.8 * this.zoom, 0, TAU); c.fill();
        }
      }
    }
    for (const e of this.enemies) {
      if (!e.dead && !e.boss && e.hp < e.maxHp) {
        // Project 3D point directly above the upright enemy's skull along +Z!
        const ep = proj(e.x, e.y, e.r * 1.65 + 16);
        if (!ep) continue;
        const bw = (e.elite ? 34 : 28) * this.zoom, bh = 3.6 * this.zoom;
        c.fillStyle = '#121530d9';
        c.beginPath(); c.roundRect(ep[0] - bw * 0.5, ep[1], bw, bh, 2); c.fill();
        c.fillStyle = e.elite ? '#ffd452' : '#ff596e';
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
      const rise = this.reducedMotion ? 0 : (0.65 - clamp(q.life, 0, 0.65)) * 34;
      const lp = proj(q.x, q.y, 34 + rise);
      if (!lp) continue;
      const labelY = lp[1] - (q.row || 0) * 27;
      c.globalAlpha = Math.min(1, q.life * 4);
      c.font = `${q.big ? '800 19px' : '700 12px'} system-ui,sans-serif`;
      c.textAlign = 'center';
      if (q.big && typeof c.roundRect === 'function') {
        const lw = (c.measureText?.(q.text)?.width || 64) + 18;
        c.fillStyle = '#14193cd9';
        c.beginPath(); c.roundRect(lp[0] - lw * 0.5, labelY - 17, lw, 23, 11); c.fill();
        c.strokeStyle = '#ffe27a88'; c.lineWidth = 1.1; c.stroke();
      }
      c.fillStyle = q.color;
      c.strokeStyle = '#0c122e';
      c.lineWidth = 3.2;
      c.strokeText(q.text, lp[0], labelY);
      c.fillText(q.text, lp[0], labelY);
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
    const wayfinders = [];
    const pushWayfinder = (wx, wy, wz, color, glyph, priority) => {
      const pt = proj(wx, wy, wz);
      const sx = pt ? pt[0] : ((wx - viewCam.x) * this.zoom + w / 2);
      const sy = pt ? pt[1] : ((wy - viewCam.y) * this.zoom + h / 2);
      if (sx >= 34 && sx <= w - 34 && sy >= 34 && sy <= h - 34) return;
      wayfinders.push({ sx, sy, color, glyph, priority });
    };
    if (activeBoss) pushWayfinder(activeBoss.x, activeBoss.y, 22, '#ff475e', '♛', 100);
    const activeGoblin = this.enemies.find(e => e.goblin && !e.dead);
    if (activeGoblin) pushWayfinder(activeGoblin.x, activeGoblin.y, 18, '#ffd452', '◈', 95);
    const activeChampion = this.enemies.find(e => e.champion && !e.dead);
    if (activeChampion) pushWayfinder(activeChampion.x, activeChampion.y, 20, activeChampion.championColor || '#fb923c', activeChampion.championGlyph || '♛', 90);
    for (const rel of (this.relics || [])) {
      if (!rel.collected) pushWayfinder(rel.x, rel.y, 18, rel.color || '#ffd468', '✦', 85);
    }
    for (const cg of (this.covenantGates || [])) {
      if (!cg.used) pushWayfinder(cg.x, cg.y, 18, cg.color || '#c084fc', '❖', 80);
    }
    for (const nx of (this.nexuses || [])) {
      if (!nx.used) pushWayfinder(nx.x, nx.y, 18, nx.color || '#38bdf8', nx.glyph || '◈', 76);
    }
    for (const sh of (this.shrines || [])) {
      if (!sh.used) pushWayfinder(sh.x, sh.y, 16, sh.kind === 'radiance' ? '#7ef2c8' : sh.kind === 'wealth' ? '#7ee4ff' : '#ffb347', '✧', 72);
    }
    for (const ob of (this.obelisks || [])) {
      if (!ob.done) pushWayfinder(ob.x, ob.y, 18, ob.color || '#7ee8ff', '▲', 66);
    }
    for (const pod of (this.pods || [])) {
      if (!pod.opened) pushWayfinder(pod.x, pod.y, 16, '#ff94c8', '◉', 60);
    }
    wayfinders.sort((a, b) => b.priority - a.priority);
    const shownBeacons = wayfinders.slice(0, 6);
    for (const wf of shownBeacons) {
      const ix = clamp(wf.sx, 36, Math.max(36, w - 36));
      const iy = clamp(wf.sy, 54, Math.max(54, h - 62));
      const ia = Math.atan2(wf.sy - h / 2, wf.sx - w / 2);
      c.save();
      c.translate(ix, iy);
      c.save();
      c.rotate(ia);
      c.fillStyle = wf.color;
      c.beginPath();
      c.moveTo(16, 0);
      c.lineTo(7, -5.5);
      c.lineTo(9.2, 0);
      c.lineTo(7, 5.5);
      c.closePath();
      c.fill();
      c.restore();
      if (typeof c.arc === 'function') {
        c.fillStyle = 'rgba(7, 14, 38, 0.84)';
        c.beginPath();
        c.arc(0, 0, 10, 0, TAU);
        c.fill();
        c.strokeStyle = wf.color;
        c.lineWidth = 1.6;
        c.stroke();
      }
      if (typeof c.fillText === 'function') {
        c.fillStyle = wf.color;
        c.font = '600 10px system-ui, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(wf.glyph, 0, 0.5);
      }
      c.restore();
    }

    // Bottom-Left 3D Spherical Orbit Gimbal HUD pill (never blocks top or center sightline!)
    if (compassHudTimer > 0.02) {
      const alpha = clamp(compassHudTimer / 0.55, 0, 1) * 0.95;
      const yawDeg = Math.round((orbitYaw * 180) / Math.PI);
      const elevDeg = Math.round(90 - (orbitPitch * 180) / Math.PI);
      const yawLabel = Math.abs(yawDeg) <= 1 ? '0°' : (yawDeg < 0 ? `左 ${Math.abs(yawDeg)}°` : `右 +${yawDeg}°`);
      const pitchLabel = `仰 ${elevDeg}°`;
      const text = `视角 ${yawLabel} · ${pitchLabel}`;
      c.save();
      c.globalAlpha = alpha * 0.86;
      c.font = '10.5px system-ui,-apple-system,sans-serif';
      const tw = c.measureText(text).width;
      const pw = Math.min(w - 28, Math.max(154, tw + 40));
      const ph = 24;
      let px = w <= 640 ? 10 : 14;
      let py = Math.max(14, h - (w <= 640 ? 248 : 148));
      const hudEl = globalThis.document?.getElementById?.('hud-corner-left');
      const canvasRect = typeof this.canvas?.getBoundingClientRect === 'function' ? this.canvas.getBoundingClientRect() : null;
      const hudRect = typeof hudEl?.getBoundingClientRect === 'function' ? hudEl.getBoundingClientRect() : null;
      if (canvasRect && hudRect && hudRect.height > 0) {
        const relLeft = hudRect.left - canvasRect.left;
        const relRight = hudRect.right - canvasRect.left;
        px = relLeft > w * 0.35
          ? Math.max(10, Math.min(w - pw - 10, relRight - pw))
          : Math.max(10, relLeft);
        const relTop = hudRect.top - canvasRect.top;
        py = relTop < 72
          ? Math.min(h - ph - 10, hudRect.bottom - canvasRect.top + 6)
          : Math.max(12, relTop - ph - 6);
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
    /** 返回当前 3D 舞台渲染是否处于启用状态。 */
    isEnabled: () => enabled,
    /** 动态开启或关闭 3D 舞台渲染并立即触发重绘。 */
    setEnabled(value) {
      enabled = Boolean(value);
      if (!enabled) endDrag();
      if (!game.destroyed) game.render();
      return enabled;
    },
    /** 读取当前平滑插值与目标相机的方位角和俯仰角快照。 */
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
    /** 直接设置相机水平环绕角与垂直俯仰角并钳制在安全范围内。 */
    setAzimuth(azimuth = 0, tumble = targetTumble) {
      targetAzimuth = clamp(finite(azimuth, 0), -2.2, 2.2);
      targetTumble = clamp(finite(tumble, 0), -1, 1);
      smoothAzimuth = targetAzimuth;
      smoothTumble = targetTumble;
      if (!game.destroyed && game.state === 'playing') game.render();
      return this.getViewAngles();
    },
    /** 单独更新相机垂直俯仰翻滚角。 */
    setTumble(tumble = 0) {
      return this.setAzimuth(targetAzimuth, tumble);
    },
    /** 重置相机至默认标准 45° 机位。 */
    resetView() {
      presetIndex = 0;
      return this.setAzimuth(0, 0);
    },
    /** 循环切换预设的 3D 观赏与战术视角，并在非减动模式下平滑过渡。 */
    cyclePresetView() {
      presetIndex = (presetIndex + 1) % CAMERA_VIEW_PRESETS.length;
      const preset = CAMERA_VIEW_PRESETS[presetIndex];
      targetAzimuth = preset.azimuth;
      targetTumble = preset.tumble;
      compassHudTimer = 2.4;
      if (game.reducedMotion) {
        smoothAzimuth = targetAzimuth;
        smoothTumble = targetTumble;
      }
      if (hasRawInput) applyCameraAlignedInput(rawInputX, rawInputY);
      if (!game.destroyed && game.state !== 'playing') game.render();
      return { ...this.getViewAngles(), id: preset.id, presetId: preset.id, label: preset.label, isDefault: presetIndex === 0 };
    },
    /** 读取当前视角状态标签以及是否偏离默认机位。 */
    getPresetState() {
      const moved = Math.abs(targetAzimuth) > 0.03 || Math.abs(targetTumble) > 0.03;
      const matched = CAMERA_VIEW_PRESETS.find(
        p => Math.abs(p.azimuth - targetAzimuth) < 0.04 && Math.abs(p.tumble - targetTumble) < 0.04
      );
      return {
        id: matched ? matched.id : 'free',
        isDefault: !moved,
        moved,
        label: matched ? matched.label : '自由环绕',
      };
    },
  };
  game.stage3D = controller;
  return controller;
}

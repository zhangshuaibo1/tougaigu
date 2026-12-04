// 3D Stereoscopic Diorama Stage Compositor for 《掀起你的头盖骨》 (DreamGame).
// Composites real-time WebGL 3D multi-plane chapter architecture, forward-facing 3D characters
// with micro-expressions, 3D platforms, 3D festival props/NPCs, 3D spirit tether,
// wheel vertical 3D tumbling & mouse-drag horizontal 3D scene rotation into #dream-canvas.

import { createDioramaRenderer, buildWorldAlignedViewProj, projectWorldToViewport, parseHexColor, mixRgb, drawParticleBatch } from './webgl-3d-core.js';
import { draw3DAshi, draw3DShiguang, draw3DCompanionCat, draw3DStoryNPC, draw3DFestivalNPC } from './dream-3d-characters.js';
import { draw3DChapterArchitecture } from './dream-3d-architecture.js';
import { getTravelerMotion } from './dream-traveler-art.js';
import { getTravelerFaceView, hasSoulJoy } from './dream-traveler-face.js';
import { isCompanionScene, getCompanionView } from './dream-companion-art.js';
import { getGroundShadowView } from './dream-ground-shadow.js';
import { getOutfitPalette } from './dream-festival-art.js';
import { DREAM_PHYSICS } from './dream-engine-base.js';

const TAU = Math.PI * 2;
const FONT = '"PingFang SC","Microsoft YaHei",sans-serif';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);

let sharedRenderer = null;
export function getSharedDream3DRenderer() {
  if (sharedRenderer && !sharedRenderer.isLost()) return sharedRenderer;
  sharedRenderer = createDioramaRenderer();
  return sharedRenderer;
}

const CHAPTER_LIGHTING = [
  { keyDir: [-0.34, 0.72, 0.60], keyColor: [1.06, 0.95, 0.84], skyAmb: [0.52, 0.62, 0.70], groundAmb: [0.30, 0.34, 0.32] },
  { keyDir: [-0.28, 0.76, 0.58], keyColor: [0.98, 1.02, 0.86], skyAmb: [0.42, 0.58, 0.50], groundAmb: [0.24, 0.32, 0.28] },
  { keyDir: [0.30, 0.70, 0.65], keyColor: [1.02, 0.90, 0.98], skyAmb: [0.44, 0.40, 0.58], groundAmb: [0.30, 0.24, 0.34] },
  { keyDir: [-0.32, 0.68, 0.65], keyColor: [0.94, 0.99, 1.02], skyAmb: [0.36, 0.52, 0.62], groundAmb: [0.22, 0.30, 0.36] },
  { keyDir: [-0.42, 0.64, 0.64], keyColor: [1.02, 0.95, 0.88], skyAmb: [0.44, 0.54, 0.64], groundAmb: [0.26, 0.31, 0.36] },
  { keyDir: [0.44, 0.62, 0.65], keyColor: [1.08, 0.92, 0.80], skyAmb: [0.54, 0.50, 0.62], groundAmb: [0.34, 0.28, 0.34] },
];

export function draw3DPlatform(r, p, game, time) {
  const camLeft = finite(game?.camera, 0) - 180;
  const camRight = finite(game?.camera, 0) + finite(game?.viewWidth, 960) + 180;
  if (p.x + p.w < camLeft || p.x > camRight) return;

  const s = r.stack;
  const theme = game.level?.theme || {};
  const reduced = Boolean(game.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const cx = p.x + p.w * 0.5;
  const cy = -(p.y + p.h * 0.5);

  if (p.kind === 'gift') {
    const depth = 48;
    s.push().translate(cx, -p.y - (p.h + 8) * 0.5, 0);
    s.push().scale(p.w, Math.max(16, p.h + 8), depth);
    r.draw('softBox', '#b8768f', { roughness: 0.42, rim: 0.42 });
    s.pop();
    s.push().translate(0, (p.h + 8) * 0.5 - 2.5, 0).scale(p.w + 6, 7.5, depth + 5);
    r.draw('softBox', '#ecc5bd', { roughness: 0.38 });
    s.pop();
    for (const rx of [-p.w * 0.24, p.w * 0.24]) {
      s.push().translate(rx, 0, 0).scale(6.5, p.h + 10, depth + 2);
      r.draw('box', '#f7e4be', { roughness: 0.28, emissive: 0.16 });
      s.pop();
    }
    s.push().translate(0, (p.h + 8) * 0.5 + 5.2, depth * 0.36).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, (p.h + 8) * 0.5 + 0.8, depth * 0.38).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    for (const gSide of [-1, 1]) {
      s.push().translate(gSide * 5.8, (p.h + 8) * 0.5 + 3.6, depth * 0.36).rotateZ(gSide * -0.26).scale(gSide * 3.4, 1.65, 0.95);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.62 });
      s.pop();
    }
    s.push().translate(0, (p.h + 8) * 0.5 + 3.2, depth * 0.36).scale(4.2);
    r.draw('heart3d', '#ffd98c', { roughness: 0.22, emissive: 0.42 });
    s.pop();
    s.pop();
    return;
  }

  if (p.kind === 'starbridge') {
    const depth = 46;
    s.push().translate(cx, -p.y - 6, 0);
    s.push().translate(0, 3.5, 0).scale(p.w + 2, 7.5, depth);
    r.draw('softBox', '#e0e7f2', { roughness: 0.34, rim: 0.50 });
    s.pop();
    for (let i = 0; i < 5; i++) {
      const bx = -p.w * 0.4 + (i / 4) * p.w * 0.8;
      s.push().translate(bx, -5.5, 0).scale(p.w * 0.17, 12, depth * 0.48);
      r.draw('sphere', '#c4d2ea', { roughness: 0.46, subsurface: 0.42 });
      s.pop();
    }
    s.push().translate(0, -11.5, 4).rotateZ(Math.PI * 0.5).rotateY(reduced ? 0.3 : t * 1.1).scale(3.2, p.w * 0.76, 2.2);
    r.draw('twistedRibbon', theme.spirit || '#a8eeff', { alpha: 0.56, emissive: 0.85, aniso: 0.95, depthWrite: false });
    s.pop();
    s.push().translate(0, -10, 0).rotateZ(Math.PI * 0.5).scale(3.2, p.w * 0.82, 2.0);
    r.draw('twistedRibbon', '#a8e8ff', { alpha: 0.58, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, -13.5, depth * 0.44).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
    r.draw('crescent3d', '#ffe8a8', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(0, -16.2, depth * 0.44).scale(2.2, 1.75, 2.2);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const qSide of [-1, 1]) {
      s.push().translate(qSide * 7.2, -13.2, depth * 0.44).rotateZ(qSide * -0.26).scale(qSide * 4.2, 2.1, 1.0);
      r.draw('wing', '#fff6e2', { roughness: 0.20, emissive: 0.74 });
      s.pop();
    }
    for (let i = 0; i < 4; i++) {
      const sx = -p.w * 0.34 + (i / 3) * p.w * 0.68;
      const sy = -15 + (reduced ? 0 : Math.sin(t * 2 + i) * 2);
      s.push().translate(sx, sy, depth * 0.42).scale(3.9);
      r.draw('star3d', theme.light || '#ffe4a8', { emissive: 0.86 });
      s.pop();
    }
    s.pop();
    return;
  }

  if (p.kind === 'dragonboat') {
    const depth = 48;
    s.push().translate(cx, -p.y - 12, 0);
    s.push().scale(p.w * 0.54, 28, depth * 0.56);
    r.draw('boatHull', '#95b478', { roughness: 0.44, rim: 0.44 });
    s.pop();
    s.push().translate(0, 9.5, 0).scale(p.w, 6.8, depth * 0.88);
    r.draw('softBox', '#dfd09a', { roughness: 0.40 });
    s.pop();
    for (let i = 0; i < 4; i++) {
      const ox = -p.w * 0.34 + (i / 3) * p.w * 0.68;
      s.push().translate(ox, -6, depth * 0.46).rotateZ(0.38).scale(2.2, 28, 2.2);
      r.draw('cylinder', '#dec08e', { roughness: 0.42 });
      s.pop();
    }
    s.push().translate(p.w * 0.5 + 8, 16, 0);
    s.push().scale(12.5, 12.5, 10.5);
    r.draw('sphere', '#9ec08c', { roughness: 0.40 });
    s.pop();
    s.push().translate(0, 13.8, 0).rotateY(reduced ? 0.2 : t * 2.2).scale(3.4);
    r.draw('star3d', '#ffe89c', { emissive: 0.88 });
    s.pop();
    for (const hSide of [-1, 1]) {
      s.push().translate(-3.5, 9.5, hSide * 5.2).rotateZ(0.45).scale(4.6, 4.6, 1.5);
      r.draw('crescent3d', '#f4d488', { roughness: 0.22, emissive: 0.34 });
      s.pop();
      s.push().translate(-6.5, 4.2, hSide * 8.8).rotateY(hSide * 0.35).scale(4.8, 2.2, 1.4);
      r.draw('wing', '#9ef0c8', { roughness: 0.32, emissive: 0.45 });
      s.pop();
    }
    s.push().translate(9, 2, 0).scale(9, 6, 7);
    r.draw('softBox', '#c5d4a4', { roughness: 0.40 });
    s.pop();
    s.push().translate(13.5, -5.5, 0).scale(3.4, 3.8, 3.4);
    r.draw('bellDome', '#ffd984', { roughness: 0.20, emissive: 0.65 });
    s.pop();
    s.pop();
    s.pop();
    return;
  }

  if (p.kind === 'lantern' || p.kind === 'festival-stage') {
    const depth = 50;
    s.push().translate(cx, -p.y - 9, 0);
    s.push().translate(0, 6, 0).scale(p.w + 6, 6.5, depth + 4);
    r.draw('softBox', '#e4c2a0', { roughness: 0.40, rim: 0.38 });
    s.pop();
    s.push().translate(0, -2.5, 0).scale(p.w, Math.max(14, p.h + 4), depth);
    r.draw('softBox', p.kind === 'lantern' ? '#a4829b' : '#ad687a', { roughness: 0.50 });
    s.pop();
    for (const side of [-1, 1]) {
      const sway = reduced ? 0 : Math.sin(t * 1.6 + side) * 1.5;
      s.push().translate(side * (p.w * 0.5 - 18) + sway, -24, depth * 0.35);
      s.push().translate(0, 11.2, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
      r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const lSide of [-1, 1]) {
        s.push().translate(lSide * 6.8, 9.4, 0).rotateZ(lSide * -0.26).scale(lSide * 3.8, 1.85, 1.0);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.64 });
        s.pop();
      }
      s.push().translate(0, 8.8, 0).scale(6.2, 3.0, 6.2);
      r.draw('bellDome', '#f2cf88', { roughness: 0.22, emissive: 0.34 });
      s.pop();
      s.push().scale(7.8, 10.8, 7.8);
      r.draw('sphere', p.kind === 'lantern' ? '#f0b2b8' : '#e27680', { emissive: 0.72, roughness: 0.26 });
      s.pop();
      s.push().translate(0, -13.2, 0).scale(1.8, 7.2, 1.4);
      r.draw('twistedRibbon', '#e86f7c', { roughness: 0.32, emissive: 0.38 });
      s.pop();
      s.pop();
    }
    s.pop();
    return;
  }

  if (p.kind === 'book') {
    const tilt = reduced ? 0 : Math.sin(t * 0.8 + p.x) * 0.014;
    const depth = 46;
    s.push().translate(cx, -p.y - 7, 0).rotateZ(-tilt);
    s.push().translate(0, 5.2, 0).scale(p.w + 2, 4.2, depth);
    r.draw('softBox', game.chapterIndex === 5 ? '#8c6076' : '#7b648d', { roughness: 0.46, rim: 0.40 });
    s.pop();
    s.push().translate(0, -5.8, 0).scale(p.w + 2, 4.0, depth);
    r.draw('softBox', '#624f72', { roughness: 0.52 });
    s.pop();
    s.push().translate(0, -0.3, -1).scale(Math.max(8, p.w - 10), 8.2, depth - 5);
    r.draw('box', '#f5ead4', { roughness: 0.60, subsurface: 0.25 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * (p.w * 0.5 - 3), 5.6, depth * 0.5 - 3).scale(7, 4.8, 7);
      r.draw('softBox', '#edd092', { roughness: 0.20, rim: 0.52 });
      s.pop();
    }
    // Gilded book spine bands & trailing crimson silk ribbon bookmark
    for (const bx of [-p.w * 0.22, 0, p.w * 0.22]) {
      s.push().translate(bx, 0, depth * 0.5 - 1).scale(3.2, 11.5, 2.2);
      r.draw('box', '#edd092', { roughness: 0.22 });
      s.pop();
    }
    s.push().translate(p.w * 0.12, -9.5, depth * 0.45).rotateZ(0.22).scale(4.2, 11.5, 1.2);
    r.draw('box', '#d85f6e', { roughness: 0.38 });
    s.pop();
    s.push().translate(p.w * 0.12 + 1.2, -15.4, depth * 0.46).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(p.w * 0.12 + 1.2, -17.2, depth * 0.46).scale(1.35);
    r.draw('star3d', '#ffe8a2', { roughness: 0.16, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 0.2, depth * 0.5 + 0.6).scale(4.2, 4.2, 0.85);
    r.draw('thinTorus', '#ffe8a8', { roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 0.2, depth * 0.5 + 0.8).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    for (const wSide of [-1, 1]) {
      const flap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.2 + p.x * 0.02) * 0.14;
      s.push().translate(wSide * (p.w * 0.5 + 3.2), 2.4, 0).rotateZ(wSide * -flap).scale(wSide * 5.2, 2.6, 1.4);
      r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.58 });
      s.pop();
      s.push().translate(wSide * (p.w * 0.5 - 3), -7.6, depth * 0.46).scale(1.45, 1.15, 1.45);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.68 });
      s.pop();
    }
    if (p.w >= 84) {
      const bFloat = reduced ? 0 : Math.sin(t * 2.2) * 1.4;
      s.push().translate(0, 8.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : t * 0.65).scale(16.5, 16.5, 1.2);
      r.draw('ringedDisc', '#ffe6a6', { alpha: 0.36, emissive: 0.86, aniso: 0.95, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 9.8 + bFloat, 0).scale(1.85, 1.45, 1.85);
      r.draw('bellDome', '#f6d588', { alpha: 0.88, emissive: 0.74, depthWrite: false });
      s.pop();
      s.push().translate(0, 10.8 + bFloat, 0).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.8);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.88, emissive: 0.82, depthWrite: false });
      s.pop();
      s.push().translate(0, 12.6 + bFloat, 0).rotateY(reduced ? 0.3 : t * 2.0).scale(2.1);
      r.draw('star3d', '#fff4cc', { alpha: 0.88, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
    return;
  }

  if (p.kind === 'stage') {
    const depth = 54;
    for (const rx of [p.x + 26, p.x + p.w - 26]) {
      s.push().translate(rx, -(330 + p.y) * 0.5, -8).scale(1.6, Math.max(4, p.y - 330), 1.6);
      r.draw('cylinder', '#d2b68c', { roughness: 0.3 });
      s.pop();
      s.push().translate(rx, -p.y + 3, -8).rotateX(Math.PI / 2).scale(4.5, 3, 4.5);
      r.draw('cylinder', '#ebd09a', { roughness: 0.24 });
      s.pop();
      s.push().translate(rx, -p.y + 6.2, -8).scale(3.2, 2.8, 3.2);
      r.draw('bellDome', '#f4d288', { roughness: 0.18, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(cx, -p.y - 9, 0);
    s.push().translate(0, -10.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.65).scale(p.w * 0.42, 16.5, 1.2);
    r.draw('ringedDisc', '#ffe8a8', { alpha: 0.36, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * (p.w * 0.5 - 6), -11.5, depth * 0.46).scale(1.85, 1.45, 1.85);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.push().translate(cSide * (p.w * 0.5 - 6), -13.6, depth * 0.46).scale(1.45);
      r.draw('star3d', '#fff4be', { emissive: 0.88 });
      s.pop();
    }
    s.push().translate(0, 6.2, 0).scale(p.w + 6, 5.8, depth + 4);
    r.draw('softBox', '#d5ad7e', { roughness: 0.42, rim: 0.36 });
    s.pop();
    s.push().translate(0, -2.5, 0).scale(p.w, 14, depth);
    r.draw('softBox', '#6c4b5e', { roughness: 0.56 });
    s.pop();
    s.push().translate(0, -5.2, depth * 0.5 + 1.2).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#ffe49c', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(sSide * 8.4, -4.6, depth * 0.5 + 1.1).rotateZ(sSide * -0.26).scale(sSide * 4.8, 2.4, 1.1);
      r.draw('wing', '#ffe8b0', { roughness: 0.22, emissive: 0.56 });
      s.pop();
    }
    // Draped velvet stage valance swags along the front apron
    for (const vx of [-p.w * 0.24, p.w * 0.24]) {
      s.push().translate(vx, -9.5, depth * 0.5 - 1).rotateZ(Math.PI).scale(p.w * 0.23, 6.8, 3.2);
      r.draw('arch', '#8e4662', { roughness: 0.42, rim: 0.4 });
      s.pop();
    }
    const studs = Math.min(7, Math.max(2, Math.floor(p.w / 36)));
    for (let i = 0; i < studs; i++) {
      const sx = -p.w * 0.38 + (studs > 1 ? (i / (studs - 1)) * p.w * 0.76 : 0);
      s.push().translate(sx, 1.8, depth * 0.5 + 0.2).scale(4.4, 2.8, 2.6);
      r.draw('bellDome', '#edd092', { roughness: 0.22, emissive: 0.18, doubleSided: true });
      s.pop();
      s.push().translate(sx, 0, depth * 0.5 + 0.5).scale(3.5, 2.4, 1.8);
      r.draw('lowSphere', '#fae0a2', { roughness: 0.18, emissive: 0.44 });
      s.pop();
    }
    s.pop();
    return;
  }

  if (p.kind === 'ground') {
    const depth = 76;
    const groundCol = parseHexColor(theme.ground, [0.25, 0.34, 0.36]);
    const edgeCol = parseHexColor(theme.edge, [0.50, 0.68, 0.56]);
    const flowerPalette = ['#ffb8c9', '#ffe394', '#c5e8ff', '#ffd0a8'];
    const visLeft = Math.max(p.x, camLeft - 40);
    const visRight = Math.min(p.x + p.w, camRight + 40);
    const visW = Math.max(12, visRight - visLeft);
    const visCx = (visLeft + visRight) * 0.5;

    s.push().translate(visCx, cy - 3, -4).scale(visW, p.h, depth);
    r.draw('box', groundCol, { roughness: 0.72, rim: 0.24 });
    s.pop();
    s.push().translate(visCx, -p.y - 5.5, 0).scale(visW + 2, 11.5, depth + 6);
    r.draw('softBox', edgeCol, { roughness: 0.54, subsurface: 0.30, rim: 0.38 });
    s.pop();
    const startBlock = Math.max(p.x + 28, Math.floor(visLeft / 84) * 84);
    for (let bx = startBlock; bx < visRight - 28; bx += 84) {
      s.push().translate(bx, -p.y - 24, depth * 0.5 - 2).scale(64, 20, 5.5);
      r.draw('softBox', mixRgb(groundCol, edgeCol, 0.30), { roughness: 0.66 });
      s.pop();
      // Cute 3D Storybook Clover Tuft & Pastel Wildflower along the lawn edge!
      const idx = Math.abs(Math.round(bx / 84));
      if (idx % 2 === 0) {
        const fx = bx + ((idx % 3) - 1) * 14;
        const fz = (idx % 4 === 0) ? 24 : -22;
        const sway = reduced ? 0 : Math.sin(t * 2.0 + bx * 0.03) * 0.8;
        s.push().translate(fx + sway, -p.y + 2.2, fz).scale(4.6, 2.6, 4.6);
        r.draw('lowSphere', '#7ec996', { roughness: 0.52, subsurface: 0.4 });
        s.pop();
        for (const lSide of [-1, 1]) {
          s.push().translate(fx + sway + lSide * 3.1, -p.y + 3.6, fz).rotateZ(lSide * -0.45).scale(lSide * 2.6, 1.15, 1.6);
          r.draw('wing', '#88d8a2', { roughness: 0.44, subsurface: 0.42 });
          s.pop();
        }
        s.push().translate(fx + sway * 1.3, -p.y + 5.8, fz).scale(2.9, 2.2, 2.9);
        r.draw('sphere', flowerPalette[idx % flowerPalette.length], { roughness: 0.32, emissive: 0.24 });
        s.pop();
        s.push().translate(fx + sway * 1.3, -p.y + 7.4, fz).scale(1.45, 1.15, 1.45);
        r.draw('bellDome', '#f6d588', { roughness: 0.20, emissive: 0.54 });
        s.pop();
        s.push().translate(fx + sway * 1.3, -p.y + 8.5, fz).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
        r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.62 });
        s.pop();
      }
    }
    return;
  }

  const depth = 50;
  const isRoot = p.kind === 'root';
  const topCol = isRoot ? '#86b08a' : '#cbb280';
  const bodyCol = isRoot ? '#55725c' : '#7e6c54';
  s.push().translate(cx, -p.y - p.h * 0.5, 0);
  s.push().scale(p.w, Math.max(12, p.h), depth);
  r.draw('softBox', bodyCol, { roughness: 0.58, rim: 0.32 });
  s.pop();
  s.push().translate(0, p.h * 0.5 - 3, 0).scale(p.w + 4, 7.0, depth + 4);
  r.draw('softBox', topCol, { roughness: 0.44, rim: 0.38 });
  s.pop();
  if (isRoot && p.w >= 64) {
    s.push().translate(p.w * 0.26, p.h * 0.5 + 2.5, 14).scale(3.1, 2.2, 3.1);
    r.draw('sphere', '#ffc2d1', { roughness: 0.34, emissive: 0.22 });
    s.pop();
    // Miniature glowing forest-spirit baby mushroom + fairy-spore bell, wings & lunar halo sprouting on mossy root bark
    s.push().translate(-p.w * 0.28, p.h * 0.5 + 3.8, 15);
    s.push().translate(0, -1.8, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.4).scale(7.2, 7.2, 1.1);
    r.draw('ringedDisc', '#aef6dc', { alpha: 0.44, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(2.0, 5.2, 2.0);
    r.draw('cylinder', '#f4ebd6', { roughness: 0.48 });
    s.pop();
    s.push().translate(0, 3.6, 0).scale(5.4, 3.8, 5.4);
    r.draw('mushroom', '#92ecc4', { emissive: 0.56, roughness: 0.30 });
    s.pop();
    s.push().translate(0, 5.8, 0).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    s.push().translate(0, 6.6, 0).rotateZ(Math.PI * 0.5).scale(1.55, 1.55, 0.65);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.74 });
    s.pop();
    for (const rSide of [-1, 1]) {
      s.push().translate(rSide * 3.8, 4.8, 0).rotateZ(rSide * -0.26).scale(rSide * 2.4, 1.2, 0.8);
      r.draw('wing', '#dffef2', { roughness: 0.22, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(0, 8.2, 0).rotateY(reduced ? 0.3 : t * 2.2).scale(1.45);
    r.draw('star3d', '#fff6d2', { alpha: 0.88, emissive: 0.92, depthWrite: false });
    s.pop();
    s.pop();
  } else if (!isRoot && p.w >= 70) {
    for (const side of [-1, 1]) {
      const bx = side * (p.w * 0.5 - 18);
      s.push().translate(bx, -p.h * 0.5 - 6, 0).rotateZ(side * 0.45).scale(5, 16, 12);
      r.draw('softBox', '#4c6362', { roughness: 0.52 });
      s.pop();
      s.push().translate(bx, -p.h * 0.5 - 12.2, 8).scale(1.8, 1.45, 1.8);
      r.draw('bellDome', '#f4cf7e', { roughness: 0.20, emissive: 0.56 });
      s.pop();
      s.push().translate(bx, -p.h * 0.5 - 3.6, depth * 0.5 + 0.6).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.8);
      r.draw('crescent3d', '#ffe6a2', { roughness: 0.18, emissive: 0.64 });
      s.pop();
      s.push().translate(side * (p.w * 0.5 + 2.4), p.h * 0.5 - 2.2, 8).rotateZ(side * -0.26).scale(side * 3.6, 1.8, 1.0);
      r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
  }
  s.pop();
}

export function draw3DMushroom(r, pad, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const squash = pad.boing > 0 ? Math.sin(pad.boing * 14) * 0.18 : (reduced ? 0 : Math.sin(t * 1.3) * 0.024);
  const mx = pad.x + pad.w * 0.5;
  const s = r.stack;
  r.drawShadow?.(mx, -pad.y + 0.6, 0, pad.w * 0.54, 22, 0.36);

  s.push().translate(mx, -pad.y, 0).scale(1 + squash, 1 - squash, 1 + squash);
  // Mossy grass base ring + fairy-ring disc + plump cream stem with smiling face + pleated gill collar & breeze winglets
  s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.8).scale(22.5, 22.5, 1.2);
  r.draw('ringedDisc', '#ffd2e4', { alpha: 0.36, emissive: 0.84, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.5, 0).rotateX(Math.PI * 0.5).scale(24.2, 24.2, 1.0);
  r.draw('thinTorus', '#b8fae6', { alpha: 0.58, emissive: 0.86, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.4, 0).scale(18.5, 2.6, 18.5);
  r.draw('torus', '#74b888', { roughness: 0.52, subsurface: 0.38 });
  s.pop();
  s.push().translate(0, 21, 0).scale(14.8, 42, 14.8);
  r.draw('taperCyl', '#f5ead2', { roughness: 0.50, subsurface: 0.46 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 4.4, 24, 13.6).scale(1.8, 2.3, 1.0);
    r.draw('lowSphere', '#3d2c35', { roughness: 0.2 });
    s.pop();
    s.push().translate(side * 7.2, 21.5, 12.8).scale(2.4, 1.4, 0.9);
    r.draw('lowSphere', '#f79aa8', { alpha: 0.62, depthWrite: false });
    s.pop();
    s.push().translate(side * (pad.w * 0.38), 39.2, 4).rotateZ(side * -0.26).scale(side * 3.8, 1.85, 1.1);
    r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.58 });
    s.pop();
    s.push().translate(side * (pad.w * 0.46), 37.2, 5.5).scale(1.45, 1.15, 1.45);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.68 });
    s.pop();
  }
  s.push().translate(0, 19.8, 13.9).rotateZ(Math.PI).scale(2.3, 1.1, 0.9);
  r.draw('arch', '#5c3c48', { roughness: 0.35 });
  s.pop();
  s.push().translate(0, 38.5, 0).scale(pad.w * 0.44, 4.2, pad.w * 0.40);
  r.draw('cylinder', '#fbf1dc', { roughness: 0.44 });
  s.pop();
  // Strawberry-pink polka-dot fairy-tale cap + floating bioluminescent spores
  s.push().translate(0, 44, 0).scale(pad.w * 0.56, 44, pad.w * 0.52);
  r.draw('mushroom', game?.chapterIndex === 1 ? '#ea859e' : '#e688a2', {
    roughness: 0.38,
    subsurface: 0.52,
    rim: 0.48,
    rimColor: '#fff0dc',
  });
  s.pop();
  for (const [sx, sy, sz, sr] of [[-18, 50, 15, 6.4], [3, 60, 11, 5.8], [19, 49, 13, 6.6], [-8, 57, -12, 5.4], [14, 53, -11, 5.6]]) {
    s.push().translate(sx, sy, sz).scale(sr, sr * 0.66, sr);
    r.draw('lowSphere', '#fff5e2', { roughness: 0.34, emissive: 0.18 });
    s.pop();
  }
  s.push().translate(0, 62.6, 0).rotateZ(reduced ? 0 : Math.sin(t * 2.8 + pad.x * 0.01) * 0.14);
  s.push().scale(2.8, 2.2, 2.8);
  r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
  s.pop();
  s.push().translate(0, 2.8, 0).rotateZ(Math.PI * 0.5).scale(2.2, 2.2, 0.85);
  r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.72 });
  s.pop();
  s.pop();
  if (pad.boing > 0) {
    const boingU = clamp(pad.boing, 0, 1);
    s.push().translate(0, 44, 0).rotateX(Math.PI * 0.5).scale(pad.w * (0.72 - boingU * 0.16), pad.w * (0.72 - boingU * 0.16), 1.8);
    r.draw('ringedDisc', '#ffb8d2', { alpha: boingU * 0.58, emissive: 0.90, aniso: 0.96, depthWrite: false });
    s.pop();
    s.push().translate(0, 68 + (1 - boingU) * 14, 2).rotateZ(Math.PI * 0.5).scale(3.6 * boingU + 1.6, 3.6 * boingU + 1.6, 1.1);
    r.draw('crescent3d', '#ffe8a2', { alpha: boingU * 0.88, emissive: 0.94, depthWrite: false });
    s.pop();
    if (!reduced) {
      for (const side of [-1, 1]) {
        s.push().translate(side * (pad.w * 0.44), 48 + (1 - boingU) * 14, 4).rotateZ(side * (-0.32 * boingU)).scale(side * (5.2 * boingU + 2.0), 2.4 * boingU + 1.0, 1.6);
        r.draw('wing', '#ffe8f2', { alpha: boingU * 0.84, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().translate(side * (pad.w * 0.32), 54 + (1 - boingU) * 18, 6).rotateY(t * 3.4 * side).scale(2.1, 13.5 * boingU + 4, 2.1);
        r.draw('twistedRibbon', side < 0 ? '#ffd6e6' : '#b8fae2', { alpha: boingU * 0.66, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
      }
      for (let sk = 0; sk < 4; sk++) {
        const sa = (sk / 4) * TAU + t * 2.8;
        const sr = pad.w * (0.42 + (1 - boingU) * 0.28);
        s.push().translate(Math.cos(sa) * sr, 50 + (1 - boingU) * 22, Math.sin(sa) * 14).rotateY(sa).scale(2.2 * boingU + 0.7);
        r.draw('star3d', '#fff2b8', { alpha: boingU * 0.88, emissive: 0.96, depthWrite: false });
        s.pop();
      }
    }
  }
  for (const spSide of [-1, 1]) {
    const spRise = reduced ? 6 : (((t * 7 + (spSide > 0 ? 5 : 0)) % 14));
    s.push().translate(spSide * (pad.w * 0.36), 46 + spRise, 10).scale(1.65);
    r.draw('lowSphere', '#ffe8a8', { alpha: 0.78, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.pop();
}

export function draw3DPlateAndSemaphore(r, plate, game) {
  const pressed = Boolean(game?.plateState?.get?.(plate.id));
  const latched = Boolean(game?.lanterns?.[0]?.lit);
  const active = pressed || latched;
  const s = r.stack;
  const cx = plate.x + plate.w * 0.5;
  const sink = pressed ? 3.2 : 0;
  const glowCol = latched ? '#f5d48c' : pressed ? '#9ef0d6' : '#c7ab7c';

  s.push().translate(cx, -plate.y + 3, 0);
  s.push().scale(plate.w + 8, 6, 36);
  r.draw('softBox', '#2b4550', { roughness: 0.52 });
  s.pop();
  s.push().translate(0, 5.5 - sink, 0).scale(plate.w, 7, 30);
  r.draw('softBox', active ? '#9ee3c1' : '#d6b27e', { roughness: 0.28, rim: 0.45 });
  s.pop();
  for (const rx of [-plate.w * 0.42, plate.w * 0.42]) {
    for (const rz of [-11, 11]) {
      s.push().translate(rx, 9.0 - sink, rz).scale(1.6, 1.1, 1.6);
      r.draw('lowSphere', '#f4d99b', { roughness: 0.20 });
      s.pop();
      s.push().translate(rx, 9.4 - sink, rz).rotateX(Math.PI * 0.5).scale(2.1, 2.1, 0.65);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: active ? 0.68 : 0.26 });
      s.pop();
    }
  }
  if (active) {
    s.push().translate(0, 9.4 - sink, 0).rotateX(Math.PI * 0.5).scale(plate.w * 0.42, 12.5, 1.3);
    r.draw('ringedDisc', glowCol, { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 9.6 - sink, 0).rotateX(Math.PI * 0.5).scale(plate.w * 0.38, 11, 1.4);
    r.draw('thinTorus', glowCol, { alpha: 0.82, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 12.8 - sink, 0).scale(2.6, 2.0, 2.6);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 15.2 - sink, 0).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.9);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * plate.w * 0.36, 12.2 - sink, 0).rotateZ(pSide * -0.26).scale(pSide * 3.4, 1.65, 1.0);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.78 });
      s.pop();
    }
    if (!game?.options?.reducedMotion) {
      for (const side of [-1, 1]) {
        s.push().translate(side * plate.w * 0.32, 14.5 - sink, 0).scale(1.65, 8.8, 1.65);
        r.draw('twistedRibbon', glowCol, { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
  }
  s.push().translate(0, 9.2 - sink, 0).scale(18, 2.4, 10);
  r.draw('sphere', glowCol, { emissive: active ? 0.84 : 0.24, roughness: 0.2 });
  s.pop();
  s.pop();

  if (game?.mode === 'story' && game?.chapterIndex === 0) {
    const gate = game.level?.barriers?.find(g => g.plateId === plate.id);
    if (gate) {
      const amount = finite(game.stationSignal?.amount, active ? 1 : 0);
      const sx = gate.x + 11, sy = -(plate.y - 52);
      s.push().translate(sx, -(plate.y - 27), -8).scale(3.5, 54, 3.5);
      r.draw('cylinder', '#39575f', { roughness: 0.45 });
      s.pop();
      s.push().translate(sx - 5.2, sy - 9, -6).scale(3.4, 4.2, 3.4);
      r.draw('bellDome', '#f6d588', { roughness: 0.20, emissive: active ? 0.56 : 0.14 });
      s.pop();
      s.push().translate(sx, sy + 9, -8).scale(4.6, 7.5, 4.6);
      r.draw('cone', '#d9ba80', { roughness: 0.24 });
      s.pop();
      for (const mSide of [-1, 1]) {
        s.push().translate(sx + mSide * 5.6, sy + 8.5, -7.5).rotateZ(mSide * -0.26).scale(mSide * 3.4, 1.65, 0.95);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: active ? 0.76 : 0.28 });
        s.pop();
      }
      s.push().translate(sx, sy + 14.2, -7.5).scale(2.1);
      r.draw('star3d', '#ffe8a2', { emissive: active ? 0.92 : 0.38 });
      s.pop();
      s.push().translate(sx, sy, -5);
      s.push().rotateX(Math.PI / 2).scale(11, 5, 11);
      r.draw('cylinder', '#8f9b80', { roughness: 0.32 });
      s.pop();
      s.push().translate(0, 0, 3.4).scale(4.2, 4.2, 2.0);
      r.draw('sphere', active ? '#8cf2c8' : '#f08b6c', { emissive: 0.90, roughness: 0.14 });
      s.pop();
      s.push().rotateZ(amount * Math.PI * 0.5).translate(13, 0, 2);
      s.push().scale(28, 7.5, 3.2);
      r.draw('softBox', glowCol, { roughness: 0.28, emissive: active ? 0.58 : 0.08 });
      s.pop();
      if (active) {
        s.push().translate(15.5, 0, 1.2).scale(5.2, 5.2, 1.1);
        r.draw('ringedDisc', '#9ef6dc', { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(15.5, 2.8, 1.8).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
        r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.84 });
        s.pop();
        s.push().translate(15.5, -2.4, 1.8).scale(1.85, 1.45, 1.85);
        r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.78 });
        s.pop();
        for (const sSide of [-1, 1]) {
          s.push().translate(15.5 + sSide * 3.4, 1.2, 2.0).rotateZ(sSide * -0.26).scale(sSide * 2.8, 1.4, 0.85);
          r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.84 });
          s.pop();
        }
        s.push().translate(15.5, 0, 2.2).scale(2.4);
        r.draw('star3d', '#fff4c4', { emissive: 0.96 });
        s.pop();
      }
      s.pop();
      s.pop();
    }
  }
}

export function draw3DCheckpoint(r, cp, game, time = 0) {
  const active = cp.x === game?.checkpoint?.x;
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const lightHex = game?.level?.theme?.light || '#f2cf8d';
  const s = r.stack;
  if (active && typeof r.drawHalo === 'function') {
    r.drawHalo(cp.x, -(cp.y - 48), -12, 56, 56, lightHex, 0.40);
  }
  // Cozy Storybook Birdhouse Lantern Waystone with Perch Peg & Orbiting Firefly!
  s.push().translate(cp.x, -cp.y, -10);
  s.push().translate(0, 3.5, 0).scale(12.5, 7, 12.5);
  r.draw('cylinder', '#5b6868', { roughness: 0.58 });
  s.pop();
  s.push().translate(0, 22, 0).scale(4.6, 38, 4.6);
  r.draw('cylinder', '#73655b', { roughness: 0.52 });
  s.pop();
  s.push().translate(0, 46, 0).scale(15.5, 22.5, 15.5);
  r.draw('softBox', active ? lightHex : '#697b7b', { alpha: active ? 0.96 : 0.74, emissive: active ? 0.80 : 0.10, roughness: 0.28 });
  s.pop();
  s.push().translate(0, 47.5, 8.2).scale(3.8, 4.4, 1.2);
  r.draw('sphere', active ? '#fff8da' : '#3a484a', { emissive: active ? 0.95 : 0.05 });
  s.pop();
  s.push().translate(0, 41.2, 10.2).rotateX(Math.PI / 2).scale(1.2, 5.2, 1.2);
  r.draw('cylinder', '#c29c72', { roughness: 0.42 });
  s.pop();
  s.push().translate(0, 39.8, 12.8).scale(1.15, 0.95, 1.15);
  r.draw('bellDome', active ? '#f6d588' : '#a8b4b0', { roughness: 0.20, emissive: active ? 0.68 : 0.14 });
  s.pop();
  s.push().translate(0, 41.9, 13.0).scale(0.92);
  r.draw('star3d', active ? '#fff4be' : '#bfd0cc', { emissive: active ? 0.88 : 0.16 });
  s.pop();
  s.push().translate(0, 62, 0).scale(21.5, 13.5, 21.5);
  r.draw('gableRoof', active ? '#d9828c' : '#7d9086', { roughness: 0.42, rim: 0.4 });
  s.pop();
  s.push().translate(0, 72.5, 0).scale(active ? 4.6 : 3.2);
  r.draw('star3d', active ? '#fff2b8' : '#a8b8b4', { emissive: active ? 0.92 : 0.16 });
  s.pop();
  if (!active) {
    s.push().translate(0, 69.8, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.9);
    r.draw('crescent3d', '#cfdcd8', { roughness: 0.28, emissive: 0.18 });
    s.pop();
    s.push().translate(10.2, 55.0, 4.2).scale(2.6, 3.2, 2.6);
    r.draw('bellDome', '#c9b68a', { roughness: 0.28, emissive: 0.16 });
    s.pop();
  }
  if (active) {
    s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.3 : t * 0.9).scale(22, 22, 1.6);
    r.draw('ringedDisc', lightHex, { alpha: 0.42, emissive: 0.86, aniso: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.6, 0).rotateX(Math.PI * 0.5).scale(24.5, 24.5, 1.2);
    r.draw('thinTorus', '#b8fae6', { alpha: 0.64, emissive: 0.88, depthWrite: false });
    s.pop();
    const roofWingFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.6) * 0.14;
    for (const gSide of [-1, 1]) {
      s.push().translate(gSide * 13.8, 63.5, 2.0).rotateZ(gSide * -roofWingFlap).scale(gSide * 5.2, 2.6, 1.2);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.74 });
      s.pop();
    }
    if (!reduced) {
      for (const side of [-1, 1]) {
        s.push().translate(side * 15.5, 32 + Math.sin(t * 2.6 + side) * 3, -2).rotateY(t * 2.1 * side).scale(1.9, 11.5, 1.9);
        r.draw('twistedRibbon', side < 0 ? '#ffe8a4' : '#a8f0d8', { alpha: 0.52, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(-5.2, 74.5, 0).rotateY(reduced ? 0.2 : t * 0.85).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#ffe394', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(10.8, 55.2, 4.5).rotateZ(reduced ? 0 : Math.sin(t * 2.8) * 0.12).scale(3.4, 4.2, 3.4);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.52, aniso: 0.72 });
    s.pop();
    const birdFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 5.4) * 0.22;
    s.push().translate(0, 43.2, 11.4);
    s.push().scale(1.8, 1.6, 2.2);
    r.draw('lowSphere', '#fff4d2', { roughness: 0.28, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 1.9, 0.4).scale(0.95, 0.9, 0.95);
    r.draw('bellDome', '#f5d282', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(0, 0.5, -2.2).rotateZ(Math.PI * 0.5).scale(1.5, 1.5, 0.6);
    r.draw('crescent3d', '#ffe89e', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 1.6, 0.4, -0.2).rotateZ(bSide * birdFlap).scale(bSide * 2.6, 0.95, 1.35);
      r.draw('wing', '#ffeab8', { roughness: 0.22, emissive: 0.72 });
      s.pop();
    }
    s.pop();
    for (let fk = 0; fk < 2; fk++) {
      const fa = (reduced ? 0.6 : t * 2.2) + fk * Math.PI;
      const fx = Math.cos(fa) * 16.5, fy = 52 + Math.sin(fa * 2) * 4, fz = Math.sin(fa) * 12;
      s.push().translate(fx, fy, fz);
      s.push().scale(2.1);
      r.draw('star3d', fk === 0 ? '#b8fae2' : '#ffe8a2', { alpha: 0.88, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().translate(0, -2.1, 0).scale(1.15, 0.95, 1.15);
      r.draw('bellDome', '#dffef2', { alpha: 0.84, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.6, 0).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.82, emissive: 0.90, depthWrite: false });
      s.pop();
      s.pop();
    }
  }
  s.pop();
}

export function draw3DLantern(r, lamp, index, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const y = lamp.y + (reduced ? 0 : Math.sin(t * 1.2 + index) * 4);
  const sway = reduced ? 0 : Math.sin(t * 0.9 + index) * 0.05;
  const lit = Boolean(lamp.lit);
  const lightHex = game?.level?.theme?.light || '#f7d794';
  const spiritHex = game?.level?.theme?.spirit || '#a2ead9';
  const glassCol = lit ? '#ffe6a8' : '#3a6870';
  const s = r.stack;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(lamp.x, -y, -4, lit ? 96 : 54, lit ? 96 : 54, lit ? lightHex : spiritHex, lit ? 0.50 : 0.22);
  }

  // Brass suspension ring & chain
  s.push().translate(lamp.x, -(y - 36), 0).scale(3.8, 3.8, 1.8);
  r.draw('thinTorus', '#e4ca90', { roughness: 0.20 });
  s.pop();
  s.push().translate(lamp.x, -(y - 66), 0).scale(1.4, 56, 1.4);
  r.draw('cylinder', '#8c9e95', { roughness: 0.35 });
  s.pop();

  // Ornate 6-Ribbed Filigree Brass & Crystal Poem-Lantern
  s.push().translate(lamp.x, -y, 0).rotateZ(-sway).rotateY(t * 0.25 + index);
  s.push().translate(0, 24.5, 0).scale(19.5, 5.2, 19.5);
  r.draw('cylinder', '#dfc58c', { roughness: 0.20, rim: 0.52 });
  s.pop();
  s.push().translate(0, 22.0, 0).scale(20.6, 1.6, 20.6);
  r.draw('torus', '#f0d79e', { roughness: 0.18, emissive: lit ? 0.22 : 0.05 });
  s.pop();
  s.push().translate(0, 22.4, 0).rotateX(Math.PI * 0.5).scale(22.4, 22.4, 1.1);
  r.draw('thinTorus', lit ? '#ffe8a4' : '#8cd8cc', { alpha: 0.68, emissive: lit ? 0.88 : 0.42, depthWrite: false });
  s.pop();
  for (const lSide of [-1, 1]) {
    s.push().translate(lSide * 19.6, 18.8, 0).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', lit ? '#ffd86b' : '#7b9896', { roughness: 0.18, emissive: lit ? 0.76 : 0.22 });
    s.pop();
  }
  s.push().translate(0, 30.6, 0).scale(15.2, 8.6, 15.2);
  r.draw('bellDome', '#cfa96e', { roughness: 0.18, rim: 0.55, aniso: 0.72 });
  s.pop();
  s.push().translate(0, 36.2, 0).scale(5.2, 6.4, 5.2);
  r.draw('crystalSpire', '#f5dca0', { roughness: 0.16, emissive: lit ? 0.38 : 0.08 });
  s.pop();
  s.push().translate(0, 41.2, 0).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.4);
  r.draw('crescent3d', '#fff2be', { roughness: 0.16, emissive: lit ? 0.76 : 0.22 });
  s.pop();
  s.push().translate(0, -24.0, 0).scale(18.2, 5.2, 18.2);
  r.draw('cylinder', '#cbb27e', { roughness: 0.24 });
  s.pop();
  s.push().translate(0, -21.6, 0).scale(19.2, 1.5, 19.2);
  r.draw('torus', '#ecd298', { roughness: 0.20 });
  s.pop();
  s.push().translate(0, -34.2, 0).scale(4.4, 6.4, 4.4);
  r.draw('gem', lit ? lightHex : spiritHex, { emissive: lit ? 0.90 : 0.45, roughness: 0.16 });
  s.pop();
  // Swaying Crimson-Gold Silk Tassel + Helical Silk Ribbon, Guard Wings & Star-Drop beneath the crystal pendant
  s.push().translate(0, -45.2, 0).rotateZ(sway * 1.6);
  s.push().translate(0, 6.2, 0).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
  r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: lit ? 0.68 : 0.22 });
  s.pop();
  s.push().translate(0, 4.6, 0).scale(2.4, 2.0, 2.4);
  r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: lit ? 0.56 : 0.18 });
  s.pop();
  for (const tSide of [-1, 1]) {
    s.push().translate(tSide * 3.8, 5.2, 0).rotateZ(tSide * -0.26).scale(tSide * 2.8, 1.4, 0.85);
    r.draw('wing', lit ? '#fff6de' : '#bfd8d4', { roughness: 0.20, emissive: lit ? 0.72 : 0.20 });
    s.pop();
  }
  s.push().scale(2.5, 9.6, 2.5);
  r.draw('taperCyl', '#ce5b68', { roughness: 0.44, rim: 0.35 });
  s.pop();
  s.push().translate(0, -2.5, 0).scale(2.2, 8.4, 1.8);
  r.draw('twistedRibbon', '#f07884', { roughness: 0.36, emissive: lit ? 0.28 : 0.08 });
  s.pop();
  s.push().translate(0, -8.2, 0).rotateY(reduced ? 0.2 : t * 2.1 + index).scale(1.85);
  r.draw('star3d', lit ? '#ffe898' : '#9ed4cc', { emissive: lit ? 0.90 : 0.28 });
  s.pop();
  s.pop();

  // Inner Flickering Crystal-Flame & Lit Spirit-Rune Ring
  const flicker = reduced ? 1 : (0.94 + Math.sin(t * 7.2 + index) * 0.06);
  s.push().translate(0, 2.8, 0).scale(6.8 * flicker, 15.2 * flicker, 6.8 * flicker);
  r.draw('crystalSpire', lit ? '#fff9de' : spiritHex, { emissive: lit ? 0.98 : 0.60, roughness: 0.08, aniso: 0.92 });
  s.pop();
  s.push().translate(0, -2.4, 0).scale(8.8 * flicker, 11.6 * flicker, 8.8 * flicker);
  r.draw('sphere', lit ? '#ffe6a2' : spiritHex, { emissive: lit ? 0.94 : 0.48, roughness: 0.12 });
  s.pop();
  if (lit) {
    const lampWingFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.6 + index) * 0.14;
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 6.4, 40.2, 0).rotateZ(lSide * -lampWingFlap).scale(lSide * 4.8, 2.4, 1.2);
      r.draw('wing', '#ffeab4', { alpha: 0.90, emissive: 0.84, roughness: 0.18 });
      s.pop();
    }
    s.push().translate(0, 28.5, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : t * 1.35).scale(17.2, 17.2, 1.2);
    r.draw('ringedDisc', '#b8fae6', { alpha: 0.38, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, -26.5, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.2 : -t * 1.1).scale(19.5, 19.5, 1.4);
    r.draw('ringedDisc', '#ffe6a8', { alpha: 0.42, emissive: 0.88, aniso: 1.0, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.38).rotateZ(reduced ? 0.3 : t * 1.4).scale(14.6, 14.6, 2.0);
    r.draw('thinTorus', spiritHex, { alpha: 0.78, emissive: 0.88, depthWrite: false });
    s.pop();
    for (let pk = 0; pk < 3; pk++) {
      const pa = (pk / 3) * TAU + (reduced ? 0.4 : t * 1.9 + index);
      s.push().translate(Math.cos(pa) * 26.5, Math.sin(pa * 1.5) * 9.5, Math.sin(pa) * 22.5).rotateY(pa);
      s.push().translate(0, -1.5, 0).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.84, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().translate(1.8, 0.3, 0).rotateZ(-0.26).scale(1.9, 0.95, 0.6);
      r.draw('wing', '#fff6de', { alpha: 0.84, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().scale(2.15);
      r.draw('star3d', pk === 0 ? '#fff4c4' : spiritHex, { alpha: 0.86, emissive: 0.96, depthWrite: false });
      s.pop();
      s.pop();
    }
  }

  s.push().scale(20.5, 24.5, 20.5);
  r.draw('sphere', glassCol, { alpha: lit ? 0.56 : 0.46, emissive: lit ? 0.48 : 0.14, roughness: 0.10, rim: 0.68, depthWrite: false });
  s.pop();

  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    s.push().rotateY(a).translate(20.2, 0, 0).scale(1.22, 44, 1.22);
    r.draw('cylinder', '#dec58e', { roughness: 0.22 });
    s.pop();
  }
  s.pop();
}

export function draw3DFestivalGift(r, m, index, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const id = game?.festivalId || 'christmas';
  const th = game?.level?.theme || {};
  const bob = reduced ? 0 : Math.sin(t * 2.0 + m.x) * 4.8;
  const spin = reduced ? 0.28 : t * 0.85 + index;
  const s = r.stack;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(m.x, -(m.y + bob), 2, 42, 42, th.accent || '#f0b8c8', 0.36);
  }

  s.push().translate(m.x, -(m.y + bob) - 13.5, 10).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : -t * 1.2).scale(16.5, 16.5, 1.2);
  r.draw('ringedDisc', '#ffe8a6', { alpha: 0.38, emissive: 0.86, aniso: 0.96, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob) + 16.5, 10).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.2 : t * 1.5).scale(11.8, 11.8, 0.95);
  r.draw('thinTorus', '#ffd0e4', { alpha: 0.66, emissive: 0.88, depthWrite: false });
  s.pop();
  for (const gSide of [-1, 1]) {
    s.push().translate(m.x + gSide * 13.8, -(m.y + bob) + 9.5, 10).scale(1.45, 1.15, 1.45);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
    s.pop();
  }
  s.push().translate(m.x, -(m.y + bob), 10).rotateY(spin).rotateZ(reduced ? 0.08 : Math.sin(t + index) * 0.08);
  if (id === 'halloween') {
    for (let k = 0; k < 3; k++) {
      s.push().rotateY((k * Math.PI) / 3).scale(11.6, 9.2, 8.8);
      r.draw('sphere', '#f09e54', { roughness: 0.38, emissive: 0.24 });
      s.pop();
    }
    s.push().translate(0, 7.2, 0).scale(8.8, 7.5, 2.0);
    r.draw('arch', '#6d5088', { roughness: 0.40 });
    s.pop();
    s.push().translate(0, 10.8, 0.8).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f5d282', { roughness: 0.18, emissive: 0.56 });
    s.pop();
    s.push().translate(0, 12.6, 1.0).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.6, 1.5, 8.8).scale(1.8, 2.2, 1.0);
      r.draw('cone', '#ffeaa4', { emissive: 0.94 });
      s.pop();
      s.push().translate(side * 13.5, 0, 0).rotateZ(side * -0.35).scale(7.2, 9.2, 3.2);
      r.draw('wing', '#c6a2da', { roughness: 0.4 });
      s.pop();
    }
  } else if (id === 'thanksgiving') {
    s.push().scale(11.2, 13.8, 11.2);
    r.draw('taperCyl', '#a67b5e', { roughness: 0.45 });
    s.pop();
    s.push().translate(0, 6.4, 0).scale(11.8, 2.0, 11.8);
    r.draw('torus', '#cfa274', { roughness: 0.38 });
    s.pop();
    s.push().translate(0, 11.2, 0).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f4d080', { roughness: 0.18, emissive: 0.52 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.6, 8.2, 0).rotateZ(side * -0.28).scale(side * 5.6, 2.8, 1.8);
      r.draw('wing', '#f0c286', { emissive: 0.42, roughness: 0.24 });
      s.pop();
    }
    s.push().translate(3.8, 8.8, 1.5).scale(3.6);
    r.draw('sphere', '#d95d5a', { roughness: 0.28 });
    s.pop();
  } else if (id === 'newyear') {
    s.push().rotateX(Math.PI / 2).scale(15.5, 5.2, 15.5);
    r.draw('cylinder', '#e5cb94', { roughness: 0.2, rim: 0.55 });
    s.pop();
    s.push().scale(16.8, 16.8, 2.2);
    r.draw('thinTorus', '#fff0be', { roughness: 0.18, emissive: 0.45 });
    s.pop();
    s.push().translate(0, 11.4, 0.8).scale(2.8, 2.5, 2.8);
    r.draw('bellDome', '#f6d486', { roughness: 0.18, emissive: 0.56 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.6, 4.2, 0.8).rotateZ(side * -0.28).scale(side * 5.2, 2.6, 1.2);
      r.draw('wing', '#ffe8a8', { roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(0, 14, 0).scale(4.4);
    r.draw('star3d', '#fff0be', { emissive: 0.88 });
    s.pop();
  } else if (id === 'spring') {
    s.push().scale(20, 26, 4.2);
    r.draw('softBox', '#c84858', { roughness: 0.38, rim: 0.48 });
    s.pop();
    s.push().translate(0, 5.5, 2.25).scale(16.5, 2.0, 0.8);
    r.draw('box', '#f5d488', { roughness: 0.22, emissive: 0.32 });
    s.pop();
    s.push().translate(0, 9.6, 2.5).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.56 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 11.6, 4.5, 1.2).rotateZ(side * -0.28).scale(side * 5.0, 2.5, 1.2);
      r.draw('wing', '#ffe8a6', { roughness: 0.22, emissive: 0.56 });
      s.pop();
    }
    s.push().translate(0, 0, 2.55).scale(6.5);
    r.draw('star3d', '#f9de96', { emissive: 0.72 });
    s.pop();
    s.push().translate(0, -16.8, 0).scale(2.2, 7.2, 2.2);
    r.draw('taperCyl', '#f2cf7e', { roughness: 0.32 });
    s.pop();
  } else if (id === 'lantern') {
    s.push().scale(13.5, 17.5, 13.5);
    r.draw('sphere', '#ea9ea8', { emissive: 0.68, roughness: 0.26 });
    s.pop();
    for (const yy of [-9.5, 9.5]) {
      s.push().translate(0, yy, 0).scale(8.5, 2.8, 8.5);
      r.draw('cylinder', '#e5c484', { roughness: 0.24 });
      s.pop();
    }
    s.push().translate(0, 12.2, 0).scale(3.2, 2.6, 3.2);
    r.draw('bellDome', '#f4d284', { roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 11.2, 2.2, 0.8).rotateZ(side * -0.28).scale(side * 4.8, 2.4, 1.2);
      r.draw('wing', '#ffeab4', { roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(0, -15.2, 0).scale(2.0, 6.8, 2.0);
    r.draw('taperCyl', '#df6472', { roughness: 0.4 });
    s.pop();
  } else if (id === 'valentine') {
    s.push().scale(24, 17, 3.2);
    r.draw('softBox', '#f5dfe5', { roughness: 0.36 });
    s.pop();
    s.push().translate(0, 6.4, 2.2).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.0);
    r.draw('crescent3d', '#ffe69e', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 0, 2.2).scale(5.8);
    r.draw('heart3d', '#df6c92', { emissive: 0.48, roughness: 0.24 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 13.8, 2.5, 0.5).rotateZ(side * -0.25).scale(side * 6.8, 3.8, 1.8);
      r.draw('wing', '#fff8fb', { emissive: 0.35, roughness: 0.3 });
      s.pop();
    }
  } else if (id === 'dragonboat') {
    s.push().scale(15, 22, 15);
    r.draw('cone', '#86bf98', { roughness: 0.42, subsurface: 0.34 });
    s.pop();
    s.push().translate(0, -2, 0).scale(12.6, 2.6, 12.6);
    r.draw('torus', '#f2dda8', { roughness: 0.32 });
    s.pop();
    s.push().translate(0, -5.2, 6.8).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f5d282', { roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 7.8, 4.2, 0.6).rotateZ(side * -0.30).scale(side * 5.0, 2.6, 1.4);
      r.draw('wing', '#a2e4b4', { emissive: 0.42, roughness: 0.24 });
      s.pop();
    }
  } else if (id === 'qixi') {
    for (let k = 0; k < 3; k++) {
      s.push().translate(0, -5 + k * 4.5, 0).scale(12.5 - k * 1.2, 3.2, 12.5 - k * 1.2);
      r.draw('torus', k % 2 ? '#ebd8b8' : '#cbb8e8', { roughness: 0.32 });
      s.pop();
    }
    s.push().translate(0, 7.2, 1.2).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.1);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 9.2, 4.6, 0.8).rotateZ(side * -0.28).scale(side * 4.8, 2.4, 1.2);
      r.draw('wing', '#eef2ff', { roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(0, 9.5, 0).scale(5.4);
    r.draw('star3d', '#ffe4a2', { emissive: 0.88 });
    s.pop();
  } else if (id === 'midautumn') {
    s.push().scale(18, 9.5, 18);
    r.draw('cylinder', '#d9a264', { roughness: 0.38, rim: 0.48 });
    s.pop();
    s.push().scale(18.6, 2.4, 18.6);
    r.draw('torus', '#e8b97c', { roughness: 0.34 });
    s.pop();
    s.push().translate(0, 5.2, 0).rotateX(Math.PI * 0.5).scale(4.6, 4.6, 1.2);
    r.draw('crescent3d', '#fff2be', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const mSide of [-1, 1]) {
      s.push().translate(mSide * 5.6, 5.6, 0).rotateZ(mSide * -0.28).scale(mSide * 3.4, 1.6, 1.1);
      r.draw('wing', '#ffe8a8', { roughness: 0.22, emissive: 0.64 });
      s.pop();
    }
    s.push().translate(0, 5.8, 0).scale(6.0);
    r.draw('star3d', '#fcebba', { emissive: 0.62 });
    s.pop();
  } else {
    s.push().scale(19.5, 17.5, 19.5);
    r.draw('softBox', '#c45e78', { roughness: 0.38, rim: 0.48 });
    s.pop();
    s.push().scale(20.4, 18.0, 4.0);
    r.draw('box', '#fff0cf', { roughness: 0.26, emissive: 0.22 });
    s.pop();
    s.push().scale(4.0, 18.0, 20.4);
    r.draw('box', '#fff0cf', { roughness: 0.26, emissive: 0.22 });
    s.pop();
    s.push().translate(0, 11.4, 0).scale(3.6, 3.2, 3.6);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.52, doubleSided: true });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.2, 10.6, 0).rotateZ(side * 0.45).scale(4.8, 2.4, 3.6);
      r.draw('torus', '#ffd98e', { roughness: 0.22, emissive: 0.34 });
      s.pop();
      s.push().translate(side * 6.4, 11.2, 0).rotateZ(side * -0.28).scale(side * 3.8, 1.85, 1.1);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.66 });
      s.pop();
    }
  }
  for (let k = 0; k < 2; k++) {
    const oa = (reduced ? 0.4 : t * 2.3) + k * Math.PI + index;
    s.push().translate(Math.cos(oa) * 18.5, Math.sin(oa * 1.5) * 6.0, Math.sin(oa) * 14.5);
    s.push().translate(0, -2.2, 0).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#f6d588', { alpha: 0.86, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.8, 0).rotateZ(Math.PI * 0.5).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffe8a4', { alpha: 0.84, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().scale(2.4);
    r.draw('star3d', k === 0 ? '#fff0be' : (th.spirit || '#a2ead9'), { alpha: 0.86, emissive: 0.94, depthWrite: false });
    s.pop();
    s.pop();
  }
  s.pop();
}

export function draw3DMemory(r, m, index, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const s = r.stack;
  const isTicket = Boolean(game?.isFirstTicket?.(index));
  const isSeed = Boolean(game?.isGreenhouseSeed?.(index));
  const bob = isSeed ? 0 : (reduced ? 0 : Math.sin(t * 2.1 + m.x * 0.05) * 4.8);
  const spin = isSeed
    ? (reduced ? -0.18 : -0.18 + Math.sin(t * 0.9) * 0.08)
    : (reduced ? 0.25 : Math.sin(t * 1.4 + index) * 0.42);

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(m.x, -(m.y + bob), 2, isSeed ? 44 : 38, isSeed ? 44 : 38, isSeed ? '#a8ebb8' : (game?.level?.theme?.accent || '#e8b8c8'), 0.32);
  }

  if (isSeed) {
    // Chapter 2 Signature Story Prop: 3D Weathered Traveler's Leather Boot cradling the Glowing Golden Seed & Sprout!
    r.drawShadow?.(m.x, -m.y + 1, 2, 18, 9, 0.30);
    s.push().translate(m.x, -m.y + 7.5, 8).rotateY(spin);
    s.push().translate(2.4, -5.8, 0).scale(22.5, 2.8, 10.6);
    r.draw('box', '#382924', { roughness: 0.72 });
    s.pop();
    s.push().translate(2.4, -4.1, 0).scale(21.6, 1.1, 10.0);
    r.draw('box', '#b88b5e', { roughness: 0.44 });
    s.pop();
    s.push().translate(3.2, -0.8, 0).scale(20.4, 7.6, 9.6);
    r.draw('softBox', '#6e4e3e', { roughness: 0.54, rim: 0.36 });
    s.pop();
    s.push().translate(10.4, -1.2, 0).scale(5.8, 4.2, 4.8);
    r.draw('sphere', '#593e31', { roughness: 0.50 });
    s.pop();
    s.push().translate(-4.2, 6.8, 0).rotateZ(0.12).scale(6.8, 13.5, 6.2);
    r.draw('taperCyl', '#7d5946', { roughness: 0.52, rim: 0.38 });
    s.pop();
    for (const ey of [2.4, 6.2]) {
      s.push().translate(1.8, ey, 5.1).scale(0.95);
      r.draw('lowSphere', '#eccb88', { roughness: 0.20, emissive: 0.25 });
      s.pop();
    }
    s.push().translate(-4.8, 12.8, 0).scale(5.8, 2.6, 5.4);
    r.draw('sphere', '#4f694e', { roughness: 0.78 });
    s.pop();
    const seedPulse = reduced ? 1 : (1 + Math.sin(t * 3.0) * 0.06);
    s.push().translate(-4.6, 16.6, 0.4).scale(4.8 * seedPulse, 6.4 * seedPulse, 4.8 * seedPulse);
    r.draw('sphere', '#f0cf7e', { roughness: 0.24, emissive: 0.62, rim: 0.6 });
    s.pop();
    s.push().translate(2.4, -6.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.25).scale(16.5, 11.5, 1.2);
    r.draw('ringedDisc', '#a8f4c8', { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-4.2, 21.8, 0.4).rotateZ(-0.18).scale(1.1, 5.8, 1.1);
    r.draw('cylinder', '#82de9e', { emissive: 0.48, roughness: 0.34 });
    s.pop();
    s.push().translate(-4.2, 25.4, 0.5).scale(1.45, 1.15, 1.45);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(-4.2, 26.6, 0.5).rotateZ(Math.PI * 0.5).scale(1.75, 1.75, 0.65);
    r.draw('crescent3d', '#dffef2', { roughness: 0.16, emissive: 0.82 });
    s.pop();
    s.push().translate(1.2, 10.6, 5.4).scale(1.9, 1.8, 1.9);
    r.draw('bellDome', '#f4cf7e', { roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(-4.4, 14.2, 4.6).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
    r.draw('crescent3d', '#ffe89c', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(-4.2 + lSide * 3.4, 24.4, 0.5).rotateZ(lSide * -0.58).scale(lSide * 4.4, 1.9, 2.6);
      r.draw('wing', '#9cf2b6', { emissive: 0.58, roughness: 0.30, subsurface: 0.45 });
      s.pop();
    }
    for (let k = 0; k < 2; k++) {
      const oa = (reduced ? 0.5 : t * 2.2) + k * Math.PI;
      s.push().translate(-4.2 + Math.cos(oa) * 14.5, 19.5 + Math.sin(oa * 1.6) * 4.5, Math.sin(oa) * 10.5).scale(2.1);
      r.draw('star3d', k === 0 ? '#fff0b8' : '#9cf5d6', { alpha: 0.86, emissive: 0.94, depthWrite: false });
      s.pop();
    }
    s.pop();
    return;
  }

  s.push().translate(m.x, -(m.y + bob) - 12.5, 8).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : -t * 1.15).scale(15.2, 15.2, 1.2);
  r.draw('ringedDisc', isTicket ? '#ffe8a4' : '#a8f0d8', { alpha: 0.36, emissive: 0.85, aniso: 0.95, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob), 8).rotateY(spin).rotateZ(reduced ? -0.08 : Math.sin(t + index) * 0.08);
  if (isTicket) {
    // Chapter 1 Signature Story Prop: Perforated Cream-Gold Railway Ticket with Emerald Locomotive Relief & Star-Punch!
    s.push().scale(25.5, 15.2, 2.6);
    r.draw('softBox', '#fae0a2', { roughness: 0.28, emissive: 0.36, rim: 0.52 });
    s.pop();
    s.push().translate(-2.4, 0, 1.45).scale(16.2, 10.0, 0.65);
    r.draw('box', '#35635c', { roughness: 0.36 });
    s.pop();
    s.push().translate(-4.2, -0.6, 1.85).rotateZ(Math.PI / 2).scale(1.8, 6.8, 1.8);
    r.draw('cylinder', '#f4d28c', { roughness: 0.24, emissive: 0.28 });
    s.pop();
    s.push().translate(0.8, 0.4, 1.85).scale(4.2, 4.8, 0.8);
    r.draw('box', '#f4d28c', { roughness: 0.24, emissive: 0.28 });
    s.pop();
    s.push().translate(6.8, 0, 1.5).scale(0.95, 13.4, 0.75);
    r.draw('box', '#c8924e', { roughness: 0.28 });
    s.pop();
    s.push().translate(9.6, 0.3, 1.75).scale(2.45);
    r.draw('star3d', '#fff7cf', { emissive: 0.92 });
    s.pop();
    s.push().translate(9.6, 3.2, 1.7).scale(1.8, 1.6, 1.8);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.56 });
    s.pop();
    for (const tSide of [-1, 1]) {
      const tFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.6 + index) * 0.12;
      s.push().translate(tSide * 14.2, 2.2, 0.8).rotateZ(tSide * -tFlap).scale(tSide * 4.2, 2.1, 1.0);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(9.6, -2.4, 1.65).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.65);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.78 });
    s.pop();
  } else {
    // Standard Story Memory: 3D Folded Cream-Parchment Envelope with Crossed Silk Twine & Winged Crimson-Rose Wax Seal!
    s.push().scale(26.5, 18.8, 2.8);
    r.draw('softBox', '#f7e7d4', { roughness: 0.38, emissive: 0.20, rim: 0.44 });
    s.pop();
    s.push().translate(0, 4.2, 1.55).rotateZ(Math.PI).scale(12.4, 8.2, 0.85);
    r.draw('cone', '#ead1b6', { roughness: 0.40 });
    s.pop();
    s.push().scale(27.0, 1.6, 3.05);
    r.draw('box', '#dfb97c', { roughness: 0.28 });
    s.pop();
    s.push().scale(1.6, 19.2, 3.05);
    r.draw('box', '#dfb97c', { roughness: 0.28 });
    s.pop();
    s.push().translate(0, -1.0, 1.65).rotateZ(reduced ? 0.2 : t * 1.8).scale(6.8, 6.8, 0.85);
    r.draw('ringedDisc', '#ffe8a8', { alpha: 0.46, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    for (const cx of [-11.2, 11.2]) {
      for (const cy of [-7.4, 7.4]) {
        s.push().translate(cx, cy, 1.65).scale(1.05);
        r.draw('star3d', '#fff4be', { emissive: 0.84 });
        s.pop();
      }
    }
    s.push().translate(0, -1.0, 1.85).rotateX(Math.PI / 2).scale(4.2, 1.2, 4.2);
    r.draw('cylinder', '#c85268', { roughness: 0.24, emissive: 0.30 });
    s.pop();
    s.push().translate(0, 1.8, 2.35).rotateZ(Math.PI * 0.5).scale(2.2, 2.2, 0.85);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.push().translate(0, -4.2, 2.25).rotateZ(reduced ? 0 : Math.sin(t * 4.2 + index) * 0.18).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const mSide of [-1, 1]) {
      const mFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.8 + index) * 0.12;
      s.push().translate(mSide * 4.8, -0.8, 2.15).rotateZ(mSide * -mFlap).scale(mSide * 3.4, 1.65, 0.85);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(0, -1.0, 2.55).scale(2.05);
    r.draw('star3d', '#ffe79e', { emissive: 0.86 });
    s.pop();
  }
  for (let k = 0; k < 2; k++) {
    const oa = (reduced ? 0.5 : t * 2.2) + k * Math.PI + index;
    s.push().translate(Math.cos(oa) * 17.5, Math.sin(oa * 1.6) * 5.5, Math.sin(oa) * 12.5);
    s.push().translate(0, -1.8, 0).rotateZ(Math.PI * 0.5).scale(1.45, 1.45, 0.65);
    r.draw('crescent3d', '#ffe8a2', { alpha: 0.82, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, -2.95, 0).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#f6d588', { alpha: 0.86, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().scale(2.2);
    r.draw('star3d', k === 0 ? (game?.level?.theme?.light || '#ffe6a8') : (game?.level?.theme?.spirit || '#a2ead9'), { alpha: 0.84, emissive: 0.92, depthWrite: false });
    s.pop();
    s.pop();
  }
  s.pop();
}

export function draw3DHazard(r, h, time, reduced) {
  const s = r.stack;
  const frozen = h.frozen > 0;
  const t = reduced ? 0 : finite(time);
  const accent = frozen ? '#9cebf0' : '#ff5964';

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(h.px, -h.py, -2, h.r * 2.5, h.r * 2.5, accent, frozen ? 0.32 : 0.36);
  }

  if (h.kind === 'pendulum') {
    // Anchor Pivot + Brass Escapement Warning Ring, Chime Bell, Lunar Yoke & Warning Wings + Crimson Star
    s.push().translate(h.x, -h.y, -4).rotateX(Math.PI / 2).scale(11, 8, 11);
    r.draw('cylinder', '#7d8c88', { roughness: 0.35 });
    s.pop();
    s.push().translate(h.x, -h.y, -1).rotateZ(reduced ? 0.3 : t * 2.2).scale(14.5, 14.5, 1.4);
    r.draw('ringedDisc', accent, { alpha: 0.62, emissive: 0.74, depthWrite: false });
    s.pop();
    s.push().translate(h.x, -h.y + 4.8, 1.6).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', frozen ? '#dffcff' : '#ffe6a2', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(h.x, -h.y - 4.2, 1.6).scale(2.8, 2.2, 2.8);
    r.draw('bellDome', frozen ? '#bff8ff' : '#f4cf7e', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(h.x + pSide * 9.6, -h.y + 1.2, 1.2).rotateZ(pSide * -0.28).scale(pSide * 4.2, 2.1, 1.0);
      r.draw('wing', frozen ? '#dffcff' : '#ffd4dc', { roughness: 0.20, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(h.x, -h.y, 2).scale(4.6);
    r.draw('star3d', accent, { emissive: 0.76, roughness: 0.2 });
    s.pop();

    const dx = h.px - h.x, dy = -(h.py - h.y);
    s.push().translate(h.x, -h.y, -2);
    const len = s.aimDownTo(dx, dy, 0);
    s.scale(2.6, len, 2.6);
    r.draw('limb', '#9eb0ac', { roughness: 0.30 });
    s.pop();

    // 3D Spiked Cartoon Skull-Mace Pendulum (☠ 危险骷髅锤)
    s.push().translate(h.px, -h.py, 0).rotateZ(h.angle || 0);
    for (const mSide of [-1, 1]) {
      const ma = (reduced || frozen ? 0.4 : t * 3.2) + (mSide > 0 ? Math.PI : 0);
      const mx = Math.cos(ma) * (h.r + 7.5), my = Math.sin(ma) * (h.r + 7.5);
      s.push().translate(mx, my, 4.2);
      s.push().scale(1.85, 1.45, 1.85);
      r.draw('bellDome', frozen ? '#bff8ff' : '#ffd86b', { roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(0, 2.2, 0).rotateY(ma).scale(1.95);
      r.draw('star3d', frozen ? '#e6fcff' : '#ffe898', { emissive: 0.92 });
      s.pop();
      s.pop();
    }
    s.push().rotateX(Math.PI / 2).scale(h.r * 0.94, 13, h.r * 0.94);
    r.draw('cylinder', frozen ? '#558496' : '#352a3d', { roughness: 0.28, rim: 0.52, rimColor: accent });
    s.pop();
    s.push().rotateX(Math.PI / 2).scale(h.r * 0.98, 14, h.r * 0.98);
    r.draw('thinTorus', accent, { roughness: 0.18, emissive: frozen ? 0.75 : 0.80 });
    s.pop();

    for (let k = 0; k < 8; k++) {
      const sa = (k / 8) * TAU;
      s.push().rotateZ(sa).translate(0, h.r + 3.4, 0).scale(3.3, 8.0, 3.3);
      r.draw('cone', frozen ? '#b8f4fa' : (k % 2 === 0 ? '#ff5964' : '#ffd278'), {
        roughness: 0.24,
        emissive: frozen ? 0.55 : 0.38,
      });
      s.pop();
    }

    for (const zSide of [-1, 1]) {
      s.push().translate(0, 1.0, zSide * 6.8).rotateY(zSide > 0 ? 0 : Math.PI);
      s.push().scale(h.r * 0.52, h.r * 0.50, 4.2);
      r.draw('head', frozen ? '#e6fcff' : '#fff4de', { roughness: 0.32, emissive: 0.18 });
      s.pop();
      for (const ex of [-1, 1]) {
        s.push().translate(ex * h.r * 0.19, 1.2, 3.6).scale(h.r * 0.13, h.r * 0.15, 1.6);
        r.draw('lowSphere', frozen ? '#6be6f4' : '#ff3d52', { emissive: 0.96 });
        s.pop();
      }
      s.push().translate(0, -h.r * 0.14, 3.7).scale(h.r * 0.08, h.r * 0.10, 1.2);
      r.draw('cone', '#2a1d2e', { roughness: 0.5 });
      s.pop();
      for (const tx of [-1, 0, 1]) {
        s.push().translate(tx * h.r * 0.13, -h.r * 0.32, 3.3).scale(h.r * 0.085, h.r * 0.12, 1.3);
        r.draw('softBox', '#fff8eb', { roughness: 0.28 });
        s.pop();
      }
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * (h.r * 1.18), 2.4, 0).rotateZ(side * -0.32).scale(side * 4.8, 2.6, 1.4);
      r.draw('wing', frozen ? '#9cebf0' : '#ff8a96', { roughness: 0.26, emissive: 0.56 });
      s.pop();
      s.push().translate(side * (h.r * 1.05), -2.2, 2.0).rotateZ(side * 0.45).scale(3.4, 3.4, 1.2);
      r.draw('crescent3d', frozen ? '#bff8ff' : '#ffd278', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    s.pop();
  } else {
    // 3D Winged Cartoon Fuse-Bomb with Skull & Crossbones Badge (💣 嘀嗒炸弹)
    const pulse = reduced || frozen ? 1 : (1 + Math.sin(t * 7.5) * 0.06);
    const flap = reduced || frozen ? 0.2 : Math.sin(t * 11) * 0.42;

    s.push().translate(h.px, -h.py, 4).rotateY(Math.sin(t * 2.1) * 0.28).rotateZ(Math.sin(t * 3.4) * 0.08);
    s.push().rotateX(Math.PI * 0.42).scale(h.r * 1.28, h.r * 1.28, h.r * 1.28);
    r.draw('thinTorus', accent, { alpha: 0.62, emissive: 0.84, depthWrite: false });
    s.pop();

    s.push().scale(h.r * 1.02 * pulse, h.r * 1.02 * pulse, h.r * 1.02 * pulse);
    r.draw('sphere', frozen ? '#6ba7ba' : '#2d2538', {
      roughness: 0.24,
      emissive: frozen ? 0.32 : 0.08,
      rim: 0.62,
      rimColor: accent,
    });
    s.pop();
    // Crisp crimson/frost equator band around the winged cartoon bomb
    s.push().rotateX(Math.PI * 0.5).scale(h.r * 1.05 * pulse, h.r * 1.05 * pulse, 2.2);
    r.draw('thinTorus', accent, { roughness: 0.20, emissive: 0.78 });
    s.pop();

    for (const side of [-1, 1]) {
      s.push().translate(side * (h.r * 0.92), 3.5, -2).rotateZ(side * (0.25 + flap)).scale(side * (h.r * 0.58), h.r * 0.38, 4.5);
      r.draw('wing', frozen ? '#9cebf0' : '#ff6b7a', { roughness: 0.36, emissive: 0.28 });
      s.pop();
    }

    s.push().translate(0, h.r * 0.96, 0).scale(h.r * 0.36, 4.5, h.r * 0.36);
    r.draw('cylinder', '#e5bd73', { roughness: 0.22, rim: 0.5 });
    s.pop();
    s.push().translate(0, h.r * 1.06, 0).scale(h.r * 0.34, 3.2, h.r * 0.34);
    r.draw('bellDome', '#f4cf7c', { roughness: 0.18, emissive: 0.34, rim: 0.55 });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * (h.r * 0.44), h.r * 1.10, 0).rotateZ(fSide * -0.28).scale(fSide * 3.2, 1.6, 0.95);
      r.draw('wing', frozen ? '#dffcff' : '#ffd478', { roughness: 0.20, emissive: 0.68 });
      s.pop();
    }
    s.push().translate(0, h.r * 1.14, h.r * 0.28).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ffe28a', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(2.5, h.r * 1.24, 0).rotateZ(-0.42).scale(1.8, 8.5, 1.8);
    r.draw('cylinder', '#d9c39b', { roughness: 0.52 });
    s.pop();

    if (!frozen) {
      const spScale = reduced ? 5.4 : (5.0 + Math.sin(t * 18) * 1.6);
      s.push().translate(5.8, h.r * 1.50, 0).rotateZ(t * 4.5).scale(spScale * 0.95, spScale * 0.95, 0.85);
      r.draw('ringedDisc', '#ffe878', { alpha: 0.52, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(4.2, h.r * 1.38, 1.4).scale(1.55, 1.25, 1.55);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
      s.pop();
      s.push().translate(5.8, h.r * 1.62, 0).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
      r.draw('crescent3d', '#ffe878', { roughness: 0.16, emissive: 0.88 });
      s.pop();
      s.push().translate(5.8, h.r * 1.50, 0).rotateZ(t * 6).scale(spScale);
      r.draw('star3d', '#ffe869', { emissive: 0.98, roughness: 0.08 });
      s.pop();
      s.push().translate(5.8, h.r * 1.50, 0).rotateY(1.1).rotateZ(-t * 5).scale(spScale * 0.68);
      r.draw('star3d', '#ff5247', { emissive: 0.96, roughness: 0.1 });
      s.pop();
    }

    for (const zSide of [-1, 1]) {
      s.push().translate(0, 0.5, zSide * (h.r * 0.92)).rotateY(zSide > 0 ? 0 : Math.PI);
      for (const cr of [-0.68, 0.68]) {
        s.push().translate(0, -1.5, 0.2).rotateZ(cr).scale(1.3, h.r * 0.90, 1.1);
        r.draw('cylinder', '#fff3dc', { roughness: 0.32, emissive: 0.28 });
        s.pop();
      }
      s.push().translate(0, 1.2, 1.0).scale(h.r * 0.38, h.r * 0.36, 2.6);
      r.draw('head', '#fff6e5', { roughness: 0.28, emissive: 0.32 });
      s.pop();
      for (const ex of [-1, 1]) {
        s.push().translate(ex * h.r * 0.14, 1.4, 3.2).scale(h.r * 0.09, h.r * 0.11, 1.0);
        r.draw('lowSphere', frozen ? '#5adcf0' : '#ff3d52', { emissive: 0.95 });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  }

  if (frozen) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + t * 0.6;
      const fx = h.px + Math.cos(a) * (h.r + 12);
      const fy = -(h.py + Math.sin(a) * (h.r + 12));
      s.push().translate(fx, fy, 8).scale(3.4, 4.6, 3.4);
      r.draw('gem', '#bff8f8', { emissive: 0.9, roughness: 0.1 });
      s.pop();
      s.push().translate(fx, fy + 3.8, 8.8).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#bff8ff', { alpha: 0.92, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().translate(fx, fy + 5.6, 9.2).rotateZ(-t * 2.4).scale(1.45);
      r.draw('star3d', '#e6fcff', { alpha: 0.94, emissive: 0.96, depthWrite: false });
      s.pop();
      s.push().translate(fx, fy, 8.6).rotateZ(a + Math.PI * 0.5).scale(3.6, 1.9, 1.1);
      r.draw('wing', '#dffcff', { alpha: 0.86, emissive: 0.88, depthWrite: false });
      s.pop();
    }
  }
}

/** Place cute 3D Skull Danger Signposts at bottomless abyss pit edges so pits are unmistakable. */
export function draw3DPitWarnings(r, game, time, reduced) {
  const grounds = (game?.level?.platforms || [])
    .filter(p => p.kind === 'ground')
    .slice()
    .sort((a, b) => a.x - b.x);
  if (grounds.length < 2) return;
  const camLeft = finite(game.camera, 0) - 140;
  const camRight = finite(game.camera, 0) + finite(game.viewWidth, 960) + 140;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);

  const drawSign = (wx, wy, dir) => {
    if (wx < camLeft || wx > camRight) return;
    const bob = reduced ? 0 : Math.sin(t * 2.6 + wx * 0.02) * 0.04;
    s.push().translate(wx, -wy, 18).rotateZ(bob * dir);
    s.push().translate(0, 1.2, 0).rotateX(Math.PI / 2).scale(11.5, 11.5, 1.2);
    r.draw('ringedDisc', '#ff6b7a', { alpha: 0.58, emissive: 0.72, depthWrite: false });
    s.pop();
    s.push().translate(0, 14, 0).scale(2.4, 28, 2.4);
    r.draw('cylinder', '#6b5349', { roughness: 0.56 });
    s.pop();
    s.push().translate(0, 29, 0).scale(18, 14, 4.2);
    r.draw('softBox', '#ff5e6c', { roughness: 0.34, emissive: 0.28, rim: 0.45 });
    s.pop();
    s.push().translate(0, 38.2, 0).scale(21.2, 5.2, 6.2);
    r.draw('gableRoof', '#8c4a58', { roughness: 0.42, rim: 0.38 });
    s.pop();
    s.push().translate(0, 42.4, 1.2).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.2);
    r.draw('crescent3d', '#ffe498', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 44.2, 1.6).rotateZ(reduced ? 0.2 : t * 2.2).scale(2.1);
    r.draw('star3d', '#fff4c2', { roughness: 0.14, emissive: 0.94 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.2, 42.6, 1.4).rotateZ(side * -0.24).scale(side * 3.2, 1.6, 0.9);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.68 });
      s.pop();
      s.push().translate(side * 9.8, 36.2, 1.6).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#f6d588', { roughness: 0.20, emissive: 0.58 });
      s.pop();
      s.push().translate(side * 11.4, 29.5, 1.2).rotateZ(side * -0.28).scale(side * 4.4, 2.4, 1.2);
      r.draw('wing', '#ffb8c2', { roughness: 0.26, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(dir * 8.6, 35.2, 1.8).scale(2.8, 2.6, 2.8);
    r.draw('bellDome', '#f4cf7e', { roughness: 0.24, emissive: 0.48 });
    s.pop();
    s.push().translate(dir * 8.6, 33.4, 1.8).scale(1.9);
    r.draw('lowSphere', '#ffe898', { emissive: 0.92, roughness: 0.12 });
    s.pop();
    s.push().translate(0, 29, 2.4).scale(5.2, 5.0, 2.5);
    r.draw('head', '#fff6e6', { roughness: 0.30, emissive: 0.25 });
    s.pop();
    for (const ex of [-1.8, 1.8]) {
      s.push().translate(ex, 29.4, 4.6).scale(1.1, 1.2, 0.8);
      r.draw('lowSphere', '#2e1d2f', { roughness: 0.2 });
      s.pop();
    }
    s.pop();
  };

  for (let i = 0; i < grounds.length - 1; i++) {
    const leftEdge = grounds[i].x + grounds[i].w;
    const rightEdge = grounds[i + 1].x;
    if (rightEdge - leftEdge > 48) {
      drawSign(leftEdge - 14, grounds[i].y, 1);
      drawSign(rightEdge + 14, grounds[i + 1].y, -1);
    }
  }
}

/** Crisp 2D fallback hazard renderer (Spiked Skull-Mace & Lit Fuse-Bomb) when 3D stage is toggled off. */
export function drawCute2DHazard(c, h, time = 0, reduced = false) {
  if (!c || !h) return;
  const frozen = h.frozen > 0;
  const t = reduced ? 0 : finite(time);
  c.save();
  if (h.kind === 'pendulum') {
    c.strokeStyle = '#9db0ac';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(h.x, h.y);
    c.lineTo(h.px, h.py);
    c.stroke();

    c.translate(h.px, h.py);
    c.rotate(h.angle || 0);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      c.save();
      c.rotate(a);
      c.fillStyle = frozen ? '#b8f4fa' : (k % 2 === 0 ? '#ff5964' : '#ffd278');
      c.beginPath();
      c.moveTo(-3.5, -h.r + 1);
      c.lineTo(0, -h.r - 7.5);
      c.lineTo(3.5, -h.r + 1);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.fillStyle = frozen ? '#558496' : '#352a3d';
    c.strokeStyle = frozen ? '#9cebf0' : '#ff5964';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(0, 0, h.r, 0, TAU);
    c.fill();
    c.stroke();

    c.fillStyle = '#fff4de';
    c.beginPath();
    c.arc(0, -1.5, h.r * 0.46, 0, TAU);
    c.fill();
    c.fillRect(-h.r * 0.24, 1.5, h.r * 0.48, h.r * 0.28);
    c.fillStyle = frozen ? '#5adcf0' : '#ff3d52';
    c.beginPath();
    c.arc(-h.r * 0.17, -1.5, 2.5, 0, TAU);
    c.arc(h.r * 0.17, -1.5, 2.5, 0, TAU);
    c.fill();
  } else {
    c.translate(h.px, h.py);
    c.strokeStyle = frozen ? '#9cebf0aa' : '#ff5964aa';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, h.r + 4, 0, TAU);
    c.stroke();

    c.fillStyle = frozen ? '#6ba7ba' : '#2d2538';
    c.beginPath();
    c.arc(0, 0, h.r, 0, TAU);
    c.fill();
    c.fillStyle = '#e5bd73';
    c.fillRect(-5, -h.r - 4, 10, 5);
    c.strokeStyle = '#d9c39b';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(0, -h.r - 4);
    c.quadraticCurveTo(5, -h.r - 11, 9, -h.r - 9);
    c.stroke();
    if (!frozen) {
      const sp = 4.2 + Math.sin(t * 16) * 1.4;
      c.fillStyle = '#ffe869';
      c.beginPath();
      c.arc(9, -h.r - 9, sp, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#fff6e5';
    c.beginPath();
    c.arc(0, -1, h.r * 0.38, 0, TAU);
    c.fill();
    c.fillStyle = '#ff3d52';
    c.beginPath();
    c.arc(-3, -1, 1.8, 0, TAU);
    c.arc(3, -1, 1.8, 0, TAU);
    c.fill();
  }
  c.restore();
}

export function draw3DExitPortal(r, game, time) {
  const exit = game?.level?.exit;
  if (!exit) return;
  const open = Boolean(game?.exitReady?.());
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const lightHex = game?.level?.theme?.light || '#f5d491';
  const spiritHex = game?.level?.theme?.spirit || '#a2ead9';
  const s = r.stack;

  if (open && typeof r.drawHalo === 'function') {
    r.drawHalo(exit.x, -(exit.y - 84), -18, 144, 144, lightHex, 0.48);
  }

  // Grand Sculpted Storybook Sanctuary Gate with Fluted Pilasters, Brass Lantern Sconces & Swinging Doors!
  s.push().translate(exit.x, -exit.y, -14);
  s.push().translate(0, 6, 4).scale(124, 13, 40);
  r.draw('softBox', '#68797e', { roughness: 0.56 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 46, 62, 0).scale(8.8, 120, 12.5);
    r.draw('flutedPillar', open ? '#e4d3ae' : '#657c80', { roughness: 0.40, rim: 0.42 });
    s.pop();
    s.push().translate(side * 46, 128, 0).scale(4.2, 11.5, 4.2);
    r.draw('crystalSpire', open ? '#fff2be' : '#89a0a4', { roughness: 0.16, emissive: open ? 0.68 : 0.12 });
    s.pop();
    s.push().translate(side * 46, 123.5, 2.4).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', open ? '#ffe8a2' : '#8aa0a4', { roughness: 0.18, emissive: open ? 0.72 : 0.12 });
    s.pop();
    s.push().translate(side * 52.5, 125.5, 1.2).rotateZ(side * -0.26).scale(side * 4.8, 2.4, 1.2);
    r.draw('wing', open ? '#fff6de' : '#96acb0', { roughness: 0.20, emissive: open ? 0.72 : 0.12 });
    s.pop();
    // Warm Brass Pillar Lantern Sconce
    s.push().translate(side * 50, 92, 13);
    s.push().scale(4.6, 6.2, 4.6);
    r.draw('sphere', open ? '#fff0b8' : '#7b9296', { emissive: open ? 0.90 : 0.14, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 4.8, 0).scale(5.6, 3.5, 5.6);
    r.draw('cone', '#cfa96e', { roughness: 0.24 });
    s.pop();
    s.push().translate(0, 7.6, 0.4).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.9);
    r.draw('crescent3d', open ? '#ffe69c' : '#8aa0a4', { roughness: 0.18, emissive: open ? 0.72 : 0.14 });
    s.pop();
    s.push().translate(0, -6.8, 0.2).scale(2.1, 1.7, 2.1);
    r.draw('bellDome', open ? '#f6d588' : '#7b9096', { roughness: 0.18, emissive: open ? 0.68 : 0.12 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(sSide * 5.2, 2.4, 0.4).rotateZ(sSide * -0.26).scale(sSide * 3.4, 1.7, 0.95);
      r.draw('wing', open ? '#fff4dc' : '#96acb0', { roughness: 0.22, emissive: open ? 0.64 : 0.12 });
      s.pop();
    }
    s.pop();
    s.push().translate(side * 34, 132, 11).scale(4.6);
    r.draw('star3d', open ? '#ffe6a3' : '#8ea4a8', { emissive: open ? 0.85 : 0.16 });
    s.pop();
    s.push().translate(side * 24, 134, 8).rotateZ(reduced ? 0 : Math.sin(t * 2.4 + side) * 0.12).scale(3.6, 4.4, 3.6);
    r.draw('bellDome', open ? '#f5d58c' : '#7b9096', { roughness: 0.18, emissive: open ? 0.56 : 0.10, doubleSided: true });
    s.pop();
    // Twin Gilded Sanctuary Doors + Lunar Bell Door-Knockers
    const doorAngle = open ? side * -0.64 : 0;
    s.push().translate(side * 38, 64, 3).rotateY(doorAngle).translate(side * -18, 0, 0);
    s.push().scale(35, 108, 4.5);
    r.draw('softBox', open ? '#c89b6e' : '#4f6268', { roughness: 0.44, rim: 0.38 });
    s.pop();
    s.push().translate(side * -8.5, 2.0, 2.8).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 0.9);
    r.draw('crescent3d', open ? '#ffe498' : '#8da2a6', { roughness: 0.18, emissive: open ? 0.68 : 0.14 });
    s.pop();
    s.push().translate(side * -8.5, -1.2, 3.0).scale(2.0, 1.8, 2.0);
    r.draw('bellDome', open ? '#f4cf7e' : '#7d9296', { roughness: 0.18, emissive: open ? 0.54 : 0.12 });
    s.pop();
    s.pop();
  }
  s.push().translate(0, 122, 0).scale(52, 52, 22);
  r.draw('arch', open ? '#ecdcb8' : '#6b8589', { roughness: 0.42 });
  s.pop();
  s.push().translate(0, 169, 5.5).rotateZ(Math.PI * 0.5 + (reduced ? 0 : Math.sin(t * 1.1) * 0.14)).scale(10.8, 10.8, 2.2);
  r.draw('crescent3d', open ? '#ffe49e' : '#7b9096', { roughness: 0.18, emissive: open ? 0.76 : 0.12 });
  s.pop();
  s.push().translate(0, 170, 7).rotateY(reduced ? 0 : Math.sin(t * 1.5) * 0.25).scale(7.2);
  r.draw(game?.mode === 'festival' ? 'star3d' : 'heart3d', open ? '#ff9db6' : '#7b9096', {
    emissive: open ? 0.88 : 0.14,
    roughness: 0.22,
  });
  s.pop();

  if (open) {
    s.push().translate(0, 179.5, 6.8).scale(3.4, 2.8, 3.4);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    const gateWingBeat = reduced ? 0.26 : 0.26 + Math.sin(t * 3.2) * 0.16;
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 14.5, 170.5, 6.4).rotateZ(wSide * -gateWingBeat).scale(wSide * 9.6, 4.8, 2.2);
      r.draw('wing', '#fff6de', { alpha: 0.92, emissive: 0.84, roughness: 0.20 });
      s.pop();
    }
    s.push().translate(0, 7.2, 18).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : -t * 0.75).scale(34, 16, 1.4);
    r.draw('ringedDisc', '#ffe8a6', { alpha: 0.46, emissive: 0.88, aniso: 1.0, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 7.6, 18).rotateX(Math.PI * 0.5).scale(37, 18, 1.2);
    r.draw('thinTorus', '#b8fae6', { alpha: 0.64, emissive: 0.90, depthWrite: false });
    s.pop();
    for (const tSide of [-1, 1]) {
      s.push().translate(tSide * 31, 9.8, 18).scale(2.2, 1.75, 2.2);
      r.draw('bellDome', '#ffd86b', { alpha: 0.90, emissive: 0.84, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 74, -2).scale(78, 136, 4);
    r.draw('softBox', lightHex, { alpha: 0.38, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, 76, 3).rotateZ(reduced ? 0.3 : t * 0.9).scale(36, 50, 2.4);
    r.draw('ringedDisc', spiritHex, { alpha: 0.68, emissive: 0.92, aniso: 1.05, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 28, 92, 7).rotateZ(side * -0.22).rotateY(reduced ? 0 : t * 1.4 * side).scale(4.2, 34, 3.2);
      r.draw('twistedRibbon', side < 0 ? '#ffeaa8' : spiritHex, { alpha: 0.78, emissive: 0.90, aniso: 0.95, depthWrite: false });
      s.pop();
    }
    // Welcoming Dawn Wayfinder Pearl Carpet illuminating the threshold into the open Sanctuary Gate
    for (let wp = -2; wp <= 2; wp++) {
      const pulse = reduced ? 0.85 : (0.68 + 0.32 * Math.sin(t * 3.2 + wp * 0.9));
      s.push().translate(wp * 16, 8.2, 16 + Math.abs(wp) * 3.5).scale(2.6 * pulse, 1.4 * pulse, 2.6 * pulse);
      r.draw('lowSphere', wp % 2 === 0 ? lightHex : spiritHex, { alpha: 0.84 * pulse, emissive: 0.95, depthWrite: false });
      s.pop();
    }
    for (let i = 0; i < 5; i++) {
      const rise = reduced ? i * 22 : ((i * 26 + t * 24) % 115);
      const sx = Math.sin(i * 2.1 + t * 0.8) * 24;
      s.push().translate(sx, 20 + rise, 6).rotateY(t * 1.6 + i).scale(3.8);
      r.draw(i % 2 === 0 ? 'star3d' : 'heart3d', i % 2 === 0 ? '#fff0be' : '#ffb8cc', {
        alpha: 0.92,
        emissive: 0.94,
        depthWrite: false,
      });
      s.pop();
    }
  }
  s.pop();
}

export function draw3DWindCurrents(r, game, time, reduced) {
  const winds = game?.level?.winds;
  if (!Array.isArray(winds) || winds.length === 0) return;
  const camLeft = finite(game.camera, 0) - 180;
  const camRight = finite(game.camera, 0) + finite(game.viewWidth, 960) + 180;
  const spiritHex = game?.level?.theme?.spirit || '#a2ead9';
  const lightHex = game?.level?.theme?.light || '#ffe5a2';
  const t = reduced ? 0 : finite(time);
  const s = r.stack;

  for (let wi = 0; wi < winds.length; wi++) {
    const w = winds[wi];
    if (!w || w.x + w.w < camLeft || w.x > camRight) continue;
    const cx = w.x + w.w * 0.5;
    const baseY = -(w.y + w.h);
    // Gale-Source Vortex Seal at base + Gale-Spirit Lunar Crest + Visible 3D Helical Wind Stream Ribbon + Updraft Vortex Rings
    s.push().translate(cx, baseY + 6, 2).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : t * 1.5 + wi).scale(Math.min(36, w.w * 0.22), 14, 1.3);
    r.draw('ringedDisc', spiritHex, { alpha: 0.34, emissive: 0.86, aniso: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(cx, baseY + 9.5, 4).scale(3.6, 2.4, 3.6);
    r.draw('bellDome', '#e8f8ee', { alpha: 0.62, emissive: 0.84, doubleSided: true, depthWrite: false });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(cx + wSide * 8.4, baseY + 11.2, 4).rotateZ(wSide * -0.28).scale(wSide * 4.4, 2.1, 1.1);
      r.draw('wing', '#dffef2', { alpha: 0.68, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.push().translate(cx, baseY + 12, 4).rotateY(reduced ? 0.35 : t * 2.1 + wi).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#dffef2', { alpha: 0.72, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(cx, baseY + w.h * 0.5, 2).rotateY(reduced ? 0.3 : t * 1.6 + wi).scale(Math.min(22, w.w * 0.14), w.h * 0.72, 8);
    r.draw('twistedRibbon', spiritHex, { alpha: 0.36, emissive: 0.86, aniso: 1.0, depthWrite: false });
    s.pop();
    for (let k = 0; k < 2; k++) {
      const u = reduced ? (0.28 + k * 0.42) : (((t * 0.36 + k * 0.5 + wi * 0.2) % 1));
      const ry = baseY + u * w.h;
      const rx = cx + (w.dx || 0) * (u - 0.5) * 0.35;
      const rad = Math.min(46, w.w * 0.24) * (0.85 + Math.sin(u * Math.PI) * 0.25);
      const uAlpha = Math.sin(u * Math.PI);
      s.push().translate(rx, ry, 4).rotateX(Math.PI * 0.46).rotateZ(t * 1.4 + k).scale(rad, 14, 1.6);
      r.draw('thinTorus', spiritHex, { alpha: uAlpha * 0.58, emissive: 0.86, depthWrite: false });
      s.pop();
      s.push().translate(rx, ry + 3.5, 5).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
      r.draw('crescent3d', '#e6fff6', { alpha: uAlpha * 0.76, emissive: 0.90, depthWrite: false });
      s.pop();
      for (const zSide of [-1, 1]) {
        const za = (reduced ? 0.5 : t * 2.4 + k) + (zSide > 0 ? Math.PI : 0);
        const bx = rx + Math.cos(za) * rad * 0.72;
        s.push().translate(bx, ry + 1.8, 5.5).scale(1.55, 1.25, 1.55);
        r.draw('bellDome', '#dffef2', { alpha: uAlpha * 0.78, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().translate(bx, ry - 1.8, 5.5).rotateY(za * 1.5).scale(1.45);
        r.draw('star3d', '#fff6d8', { alpha: uAlpha * 0.84, emissive: 0.92, depthWrite: false });
        s.pop();
      }
    }
    for (let m = 0; m < 5; m++) {
      const mu = reduced ? ((m + 0.5) / 5) : (((t * 0.44 + m * 0.2 + wi * 0.13) % 1));
      const lane = ((m % 3) - 1) * Math.min(68, w.w * 0.28);
      const swirl = Math.sin(mu * TAU + m + t * 1.8) * 14;
      const mx = cx + lane + swirl + (w.dx || 0) * (mu - 0.5) * 0.4;
      const my = baseY + mu * w.h;
      const alpha = Math.sin(mu * Math.PI) * 0.86;
      s.push().translate(mx, my, (m % 2 === 0 ? 8 : -6)).rotateY(t * 2.2 + m).rotateZ(mu * 2.4);
      if (m % 2 === 0) {
        s.scale(4.6, 2.2, 2.8);
        r.draw('wing', '#8ee6b4', { alpha, emissive: 0.58, depthWrite: false });
      } else {
        s.scale(2.3);
        r.draw('star3d', lightHex, { alpha, emissive: 0.92, depthWrite: false });
      }
      s.pop();
    }
  }
}

export function draw3DStoryTableauxAccents(r, game, time, reduced) {
  const s = r.stack;
  const t = reduced ? 0 : finite(time);

  // 1. Chapter 2 3D Greenhouse Potting Stand & 4-Stage Blooming Dawn Flower (`game.greenhousePlant`)
  const ghPlant = game?.greenhousePlant;
  if (ghPlant && typeof ghPlant === 'object') {
    const px = 232, py = -560;
    const stage = clamp(Math.round(finite(ghPlant.stage, 0)), 0, 3);
    const isTicketPot = ghPlant.pot === 'ticket';
    const potCol = isTicketPot ? '#e4c284' : '#c7886a';
    const rimCol = isTicketPot ? '#f6dfa8' : '#dfac8c';
    r.drawShadow?.(px, py + 0.6, -6, 17, 10, 0.28);
    if (stage >= 2 && typeof r.drawHalo === 'function') {
      r.drawHalo(px, py + 32, -8, 42 + stage * 8, 42 + stage * 8, game?.level?.theme?.light || '#ffe5a8', 0.18 + stage * 0.06);
    }
    s.push().translate(px, py, -6);
    s.push().translate(0, 4.5, 0).scale(22, 9, 17);
    r.draw('softBox', '#6b554b', { roughness: 0.56 });
    s.pop();
    s.push().translate(0, 15.8, 0).scale(10.2, 13.6, 10.2);
    r.draw('taperCyl', potCol, { roughness: 0.44, rim: 0.4 });
    s.pop();
    if (isTicketPot) {
      s.push().translate(0, 16.5, 0).scale(10.8, 1.4, 10.8);
      r.draw('torus', '#fff0be', { roughness: 0.22, emissive: 0.28 });
      s.pop();
    }
    s.push().translate(0, 22.8, 0).scale(11.6, 3.0, 11.6);
    r.draw('cylinder', rimCol, { roughness: 0.38 });
    s.pop();
    s.push().translate(0, 18.2, 10.6).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.75);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * 11.8, 21.4, 0).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
      s.pop();
    }
    s.push().translate(0, 23.8, 0).scale(9.6, 2.2, 9.6);
    r.draw('sphere', '#524038', { roughness: 0.82 });
    s.pop();
    if (stage === 0 && ghPlant.phase === 'planted') {
      s.push().translate(0, 25.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.4).scale(6.8, 6.8, 0.9);
      r.draw('ringedDisc', '#ffe8a2', { alpha: 0.48, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 25.8, 0).scale(2.8, 3.4, 2.8);
      r.draw('sphere', '#efd082', { emissive: 0.48, roughness: 0.28 });
      s.pop();
    } else if (stage >= 1) {
      const sway = reduced ? 0 : Math.sin(t * 1.8) * 0.06;
      const stemH = 9.5 + stage * 6.5;
      s.push().translate(0, 24.5, 0).rotateZ(sway);
      s.push().translate(0, stemH * 0.5, 0).scale(1.5, stemH, 1.5);
      r.draw('cylinder', '#76ca94', { roughness: 0.38, emissive: 0.18 });
      s.pop();
      s.push().translate(4.2, stemH * 0.48, 0).rotateZ(-0.62).scale(4.8, 2.0, 3.0);
      r.draw('wing', '#8ce0a8', { roughness: 0.38, subsurface: 0.45 });
      s.pop();
      if (stage >= 2) {
        s.push().translate(-4.4, stemH * 0.62, 0).rotateZ(0.62).scale(-5.2, 2.1, 3.2);
        r.draw('wing', '#8ce0a8', { roughness: 0.38, subsurface: 0.45 });
        s.pop();
      }
      if (stage === 2) {
        s.push().translate(0, stemH + 2.4, 0).scale(3.6, 4.8, 3.6);
        r.draw('sphere', '#f7c8b8', { emissive: 0.36, roughness: 0.30 });
        s.pop();
      } else if (stage >= 3) {
        s.push().translate(0, stemH + 2.8, 0);
        for (const cSide of [-1, 1]) {
          const cFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 2.6) * 0.10;
          s.push().translate(cSide * 6.2, -0.6, 0).rotateZ(cSide * -cFlap).scale(cSide * 4.4, 2.1, 1.6);
          r.draw('wing', '#c8f7dc', { roughness: 0.28, emissive: 0.56 });
          s.pop();
        }
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * TAU + (reduced ? 0 : t * 0.25);
          s.push().translate(Math.cos(pa) * 4.8, 0.8, Math.sin(pa) * 4.8).scale(3.6, 1.9, 3.6);
          r.draw('sphere', p % 2 === 0 ? '#f9c5b6' : '#fde5bf', { emissive: 0.38, roughness: 0.30 });
          s.pop();
        }
        s.push().translate(0, 1.6, 0).scale(3.1, 2.4, 3.1);
        r.draw('sphere', '#ffe38c', { emissive: 0.78, roughness: 0.18 });
        s.pop();
        s.push().translate(0, 3.8, 0).scale(2.1, 1.65, 2.1);
        r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.74 });
        s.pop();
        s.push().translate(0, 5.4, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
        r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.82 });
        s.pop();
        s.push().translate(0, 7.6, 0).rotateY(reduced ? 0.3 : t * 2.4).scale(2.2);
        r.draw('star3d', '#fff4be', { emissive: 0.92 });
        s.pop();
        s.pop();
        s.push().translate(0, 2.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.1).scale(14.5, 14.5, 1.2);
        r.draw('ringedDisc', '#b8fae0', { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        if (!reduced) {
          for (const side of [-1, 1]) {
            s.push().translate(side * 9.5, stemH * 0.72, 0).rotateY(t * 2.2 * side).scale(1.45, 8.8, 1.45);
            r.draw('twistedRibbon', side < 0 ? '#ffe8a6' : '#a8f5d8', { alpha: 0.56, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
          }
        }
        const dewRise = reduced ? 6 : ((t * 5.2) % 14);
        s.push().translate(3.2, stemH + 4.4 + dewRise, 2).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
        r.draw('crescent3d', '#dffef2', { alpha: 0.82, emissive: 0.90, depthWrite: false });
        s.pop();
        s.push().translate(3.2, stemH + 6 + dewRise, 2).scale(1.45);
        r.draw('star3d', '#b8fae0', { alpha: 0.85, emissive: 0.92, depthWrite: false });
        s.pop();
      }
      s.pop();
    }
    s.pop();
  }

  // 2. Cap-Activity Dual Astrolabe Rune-Rings & Crowned Brass Chime-Bells
  const actView = game?.capActivity?.getView?.();
  if (actView && actView.anchor && Number.isFinite(actView.anchor.x)) {
    const ax = actView.anchor.x, ay = -actView.anchor.y;
    const rad = clamp(finite(actView.anchor.r, 24), 18, 40);
    const active = actView.phase === 'active' || actView.active;
    const showStage = active || Boolean(actView.completed);
    s.push().translate(ax, ay + 1.5, -2).scale(rad, 3.5, 14);
    r.draw('torus', active || actView.anchor.inRange ? '#f6dfb2' : '#c9aa78', {
      alpha: 0.85,
      emissive: active ? 0.55 : 0.2,
      roughness: 0.25,
    });
    s.pop();
    s.push().translate(ax, ay + 2.2, -2).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.8).scale(rad * 0.76, 10.5, 1.6);
    r.draw('thinTorus', active ? '#a4f0dc' : '#e6ca92', { alpha: 0.74, emissive: active ? 0.75 : 0.32, depthWrite: false });
    s.pop();
    s.push().translate(ax, ay + 1.8, -2).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.2 : -t * 0.9).scale(rad * 0.94, 12.8, 1.2);
    r.draw('ringedDisc', active ? '#b8fae6' : '#f0d8a8', { alpha: active ? 0.44 : 0.26, emissive: active ? 0.86 : 0.42, doubleSided: true, depthWrite: false });
    s.pop();
    for (let bi = 0; bi < 4; bi++) {
      const ba = (bi / 4) * TAU + (reduced ? 0.3 : t * 0.6);
      s.push().translate(ax + Math.cos(ba) * (rad * 0.92), ay + 3.6, -2 + Math.sin(ba) * 11.5).scale(1.55, 1.25, 1.55);
      r.draw('bellDome', active ? '#f6d588' : '#bfa882', { roughness: 0.18, emissive: active ? 0.74 : 0.28 });
      s.pop();
    }
    if (showStage) {
      // 3D Luminous Pearl Route Tracks (`actView.routes`)
      for (const rt of actView.routes || []) {
        if ((!rt.selected && !rt.active) || !Array.isArray(rt.points) || rt.points.length < 2) continue;
        const p0 = rt.points[0], pN = rt.points[rt.points.length - 1];
        const pMid = rt.points[Math.floor(rt.points.length * 0.5)];
        for (const u of [0.25, 0.5, 0.75]) {
          const inv = 1 - u;
          const rx = inv * inv * p0.x + 2 * inv * u * pMid.x + u * u * pN.x;
          const ry = -(inv * inv * p0.y + 2 * inv * u * pMid.y + u * u * pN.y);
          s.push().translate(rx, ry, -7).scale(rt.active ? 2.1 : 1.45);
          r.draw('lowSphere', rt.active ? '#ffe79e' : '#a8ecd8', { alpha: rt.active ? 0.86 : 0.48, emissive: 0.90, depthWrite: false });
          s.pop();
        }
      }
      // 3D Miniature Stage Goal Pedestals (`actView.destinations`)
      for (const dest of actView.destinations || []) {
        if (!Number.isFinite(dest.x) || !Number.isFinite(dest.y)) continue;
        const isTarget = active && dest.index === actView.targetIndex;
        s.push().translate(dest.x, -dest.y, -6);
        s.push().scale(9.2, 2.8, 9.2);
        r.draw('cylinder', dest.complete ? '#edd092' : '#7b8e92', { roughness: 0.28, emissive: dest.complete ? 0.34 : 0.08 });
        s.pop();
        if (dest.complete || isTarget) {
          const dBob = reduced ? 0 : Math.sin(t * 2.6 + (dest.index || 0)) * 1.4;
          s.push().translate(0, 3.8 + dBob * 0.6, 0).scale(2.1, 1.65, 2.1);
          r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.74 });
          s.pop();
          for (const dSide of [-1, 1]) {
            s.push().translate(dSide * 5.4, 4.8 + dBob * 0.6, 0).rotateZ(dSide * -0.26).scale(dSide * 3.2, 1.6, 0.9);
            r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.76 });
            s.pop();
          }
          s.push().translate(0, 6.2 + dBob, 0).rotateY(t * 1.8).scale(dest.complete ? 3.8 : 2.8);
          r.draw('star3d', dest.complete ? '#ffe89c' : '#a8f5e0', { alpha: dest.complete ? 0.96 : 0.72, emissive: 0.94, depthWrite: false });
          s.pop();
        }
        s.pop();
      }
    }
    if (active) {
      for (const sw of actView.switches || []) {
        if (!Number.isFinite(sw.x) || !Number.isFinite(sw.y)) continue;
        s.push().translate(sw.x, -sw.y + 3, -6);
        s.push().translate(0, 8.8, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.0);
        r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: sw.nearby ? 0.84 : 0.48 });
        s.pop();
        for (const sSide of [-1, 1]) {
          s.push().translate(sSide * 6.8, 3.6, 0).rotateZ(sSide * -0.25).scale(sSide * 3.4, 1.7, 1.0);
          r.draw('wing', sw.nearby ? '#fff6de' : '#f5dca2', { roughness: 0.22, emissive: sw.nearby ? 0.76 : 0.36 });
          s.pop();
        }
        s.push().translate(0, 6.2, 0).scale(2.8, 2.8, 1.4);
        r.draw('thinTorus', '#f5dca2', { roughness: 0.18 });
        s.pop();
        s.push().scale(8.0, 10.2, 8.0);
        r.draw('bellDome', sw.nearby ? '#fff0c4' : '#e8c588', { roughness: 0.18, emissive: sw.nearby ? 0.62 : 0.26, aniso: 0.75 });
        s.pop();
        s.push().translate(0, -4.8, 0).scale(2.1);
        r.draw('lowSphere', sw.nearby ? '#a8f7e2' : '#ffe59e', { emissive: 0.85 });
        s.pop();
        s.pop();
      }
      // 3D Miniature Brain-Hole Traveler Actor gliding along the borrowed-scene track!
      const tr = actView.traveler;
      if (tr && tr.visible && Number.isFinite(tr.x) && Number.isFinite(tr.y)) {
        const trAng = -finite(tr.angle, 0);
        s.push().translate(tr.x, -tr.y, -3).rotateZ(trAng);
        s.push().translate(0, -3.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 2.4).scale(9.8, 9.8, 1.1);
        r.draw('ringedDisc', '#ffe8a6', { alpha: 0.52, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, -3.5, 0).rotateX(Math.PI * 0.5).scale(11.2, 11.2, 0.95);
        r.draw('thinTorus', '#b8fae6', { alpha: 0.68, emissive: 0.90, depthWrite: false });
        s.pop();
        for (const bSide of [-1, 1]) {
          s.push().translate(4.2, -1.6, bSide * 3.8).scale(1.25, 1.0, 1.25);
          r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
          s.pop();
        }
        s.push().scale(8.2, 5.2, 5.6);
        r.draw('softBox', actView.accent || '#f7dca0', { roughness: 0.28, emissive: 0.55, rim: 0.5 });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(-0.5, 2.6, wSide * 4.2).rotateX(wSide * 0.45).scale(4.2, 1.5, 2.4);
          r.draw('wing', '#fff6e2', { alpha: 0.88, emissive: 0.68 });
          s.pop();
        }
        if (!reduced) {
          s.push().translate(-8.2, 0.5, 0).rotateZ(Math.PI * 0.5).rotateY(t * 3.5).scale(1.6, 8.5, 1.6);
          r.draw('twistedRibbon', '#aef6e4', { alpha: 0.62, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
          for (const mSide of [-1, 1]) {
            s.push().translate(-10.5, mSide * 1.8, 0.6).rotateY(t * 4.2).scale(1.35);
            r.draw('star3d', '#b8fae6', { alpha: 0.86, emissive: 0.94, depthWrite: false });
            s.pop();
          }
        }
        s.push().translate(-1.5, 4.2, 0).scale(4.6, 3.8, 4.6);
        r.draw('cylinder', actView.color || '#9ee8d6', { roughness: 0.30, emissive: 0.42 });
        s.pop();
        s.push().translate(-1.5, 6.8, 0).scale(3.4, 2.2, 3.4);
        r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
        s.pop();
        s.push().translate(5.8, 1.8, 0).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.9);
        r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.84 });
        s.pop();
        s.push().translate(5.2, 0.8, 0).scale(2.2);
        r.draw('star3d', '#fff6d6', { emissive: 0.96 });
        s.pop();
        s.pop();
      }
    }
  }

  // 3. Brass-Bound Velvet-Lined Lost-and-Found Relic Chest (`lostCase`)
  const lostView = game?.lostCase?.getView?.();
  if (lostView && lostView.visible !== false && lostView.available !== false && lostView.phase !== 'locked' && lostView.box) {
    const bx = lostView.box.x, by = -lostView.box.y;
    const open = Boolean(lostView.opened);
    const solved = (lostView.solvedVariants || []).length;
    r.drawShadow?.(bx, by + 0.6, -4, 24, 14, 0.34);
    s.push().translate(bx, by + 13, -6);
    s.push().scale(42, 24, 24);
    r.draw('softBox', '#6e5770', { roughness: 0.48, rim: 0.36 });
    s.pop();
    // Brass perimeter band + 4 gilded corner brackets
    s.push().translate(0, 8.2, 0).scale(43.2, 2.4, 25.0);
    r.draw('box', '#deb982', { roughness: 0.24 });
    s.pop();
    for (const cx of [-19.5, 19.5]) {
      for (const cz of [-10.8, 10.8]) {
        s.push().translate(cx, -9.5, cz).scale(4.2, 5.2, 3.6);
        r.draw('box', '#deb982', { roughness: 0.24 });
        s.pop();
      }
    }
    if (open) {
      // Plush cream-rose velvet interior cushion + 2 floating glowing clue-cards + Brass Magnifier Aura!
      s.push().translate(0, 9.6, 0).scale(37.5, 3.4, 19.5);
      r.draw('softBox', '#f2dfd0', { roughness: 0.56, emissive: 0.16 });
      s.pop();
      s.push().translate(0, 29.5 + (reduced ? 0 : Math.sin(t * 1.9) * 1.6), 4.8).rotateZ(reduced ? 0.2 : t * 0.75);
      s.push().scale(9.2, 9.2, 1.2);
      r.draw('ringedDisc', '#ffe59e', { alpha: 0.56, emissive: 0.88, aniso: 1.02, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().scale(9.8, 9.8, 1.4);
      r.draw('thinTorus', '#f0cf88', { alpha: 0.82, roughness: 0.18, emissive: 0.55 });
      s.pop();
      s.push().translate(0, 10.6, 0.4).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
      r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(0, -10.8, 0.4).scale(2.1, 1.65, 2.1);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.74 });
      s.pop();
      s.push().scale(2.6);
      r.draw('star3d', '#fff6d2', { emissive: 0.94 });
      s.pop();
      s.pop();
      for (const side of [-1, 1]) {
        const cardBob = reduced ? 0 : Math.sin(t * 2.4 + side) * 2.2;
        s.push().translate(side * 8.5, 22.5 + cardBob, 3.5).rotateZ(side * -0.18);
        s.push().scale(9.6, 12.8, 1.2);
        r.draw('softBox', '#fff2d8', { emissive: 0.52, roughness: 0.30 });
        s.pop();
        s.push().translate(0, 0.8, 0.8).rotateZ(Math.PI * 0.5).scale(1.65, 1.65, 0.6);
        r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.72 });
        s.pop();
        s.push().translate(0, -6.8, 0.8).scale(1.25, 1.0, 1.25);
        r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.72 });
        s.pop();
        s.push().translate(side * 3.6, 5.2, 0.85).scale(1.35);
        r.draw('star3d', '#ffe898', { emissive: 0.92 });
        s.pop();
        s.push().translate(side * 5.8, 3.2, 0.6).rotateZ(side * 0.24).scale(side * 3.4, 1.75, 0.95);
        r.draw('wing', '#fff8e8', { roughness: 0.22, emissive: 0.68 });
        s.pop();
        s.pop();
      }
    }
    s.push().translate(0, 12.5, open ? -6 : 0).rotateX(open ? -0.68 : 0).scale(44, 7.5, 25);
    r.draw('softBox', '#96788e', { roughness: 0.42 });
    s.pop();
    s.push().translate(0, 10.2, 13.0).rotateZ(-Math.PI * 0.5).scale(3.4, 3.4, 1.2);
    r.draw('crescent3d', '#ffe296', { roughness: 0.16, emissive: open ? 0.68 : 0.24 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 6.8, 6.2, 13.1).rotateZ(lSide * -0.24).scale(lSide * 3.4, 1.7, 0.9);
      r.draw('wing', '#f5dca2', { roughness: 0.20, emissive: open ? 0.64 : 0.22 });
      s.pop();
    }
    s.push().translate(0, 5.5, 12.4).scale(8.8, 8.8, 2.2);
    r.draw('softBox', '#e4c188', { roughness: 0.20, emissive: 0.24 });
    s.pop();
    s.push().translate(0, 0.6, 13.4).scale(1.85, 1.45, 1.85);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: open ? 0.72 : 0.24 });
    s.pop();
    s.push().translate(0, 5.5, 13.7).scale(2.1);
    r.draw('star3d', open ? '#aef5dc' : '#56425c', { emissive: open ? 0.85 : 0.08 });
    s.pop();
    for (let i = 0; i < 2; i++) {
      s.push().translate(-11 + i * 22, -4.5, 12.4).scale(2.8);
      r.draw('sphere', solved > i ? '#b2f0d4' : '#57465e', { emissive: solved > i ? 0.78 : 0.05 });
      s.pop();
    }
    s.pop();
  }

  // 4. Chapter 3 Borrowed-Moon Brass Floor Stand, Degree-Indexed Mirror & 3D Moonbeam Pearl Ray (`moonPlay`)
  const moonView = game?.moonPlay?.getView?.();
  if (moonView && moonView.mirror && Number.isFinite(moonView.mirror.x)) {
    const mx = moonView.mirror.x, my = -moonView.mirror.y;
    const ay = Number.isFinite(moonView.anchor?.y) ? -moonView.anchor.y : (my - 180);
    const live = Boolean(moonView.illuminated ?? moonView.active);
    if (live && typeof r.drawHalo === 'function') {
      r.drawHalo(mx, my, -6, 54, 54, '#dcd0f8', 0.38);
    }
    // Ornate Brass Pedestal & Crescent-Harp Yoke Cradle
    const standH = Math.max(36, my - ay - 22);
    s.push().translate(mx, ay + 4, -5).scale(22, 6.5, 22);
    r.draw('cylinder', '#c7a46d', { roughness: 0.26, rim: 0.48 });
    s.pop();
    s.push().translate(mx, ay + 7.6, -5).rotateX(Math.PI * 0.5).scale(24, 24, 1.3);
    r.draw('thinTorus', live ? '#dcd0f8' : '#a89878', { alpha: 0.72, emissive: live ? 0.86 : 0.22, depthWrite: false });
    s.pop();
    s.push().translate(mx, ay + 6 + standH * 0.5, -5).scale(3.2, standH, 3.2);
    r.draw('cylinder', '#b89560', { roughness: 0.28 });
    s.pop();
    s.push().translate(mx, my - 4, -5).rotateZ(Math.PI * 0.5).scale(29, 25, 4.6);
    r.draw('crescent3d', '#e8ca8e', { roughness: 0.18, rim: 0.58, aniso: 0.75 });
    s.pop();
    for (const ySide of [-1, 1]) {
      s.push().translate(mx + ySide * 26.5, my - 7.5, -4.2).scale(2.1, 1.7, 2.1);
      r.draw('bellDome', live ? '#f6d588' : '#9aa4ae', { roughness: 0.18, emissive: live ? 0.74 : 0.16 });
      s.pop();
    }
    if (live) {
      s.push().translate(mx, my, -6.5).rotateZ(reduced ? 0.3 : t * 0.65).scale(31, 31, 1.4);
      r.draw('ringedDisc', '#dcd0f8', { alpha: 0.38, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
    }
    // Rotating Beveled Brass Mirror + 3 Degree-Index Star Studs
    s.push().translate(mx, my, -4).rotateZ(-finite(moonView.mirror.angle, Math.PI / 4));
    s.push().rotateX(Math.PI / 2).scale(26.5, 4.6, 26.5);
    r.draw('torus', '#e2c288', { roughness: 0.18, rim: 0.58 });
    s.pop();
    for (const ia of [-0.75, 0, 0.75]) {
      s.push().translate(Math.cos(ia) * 26.5, Math.sin(ia) * 26.5, 2.2).scale(1.9);
      r.draw('star3d', live ? '#fff3be' : '#b89e74', { emissive: live ? 0.85 : 0.15 });
      s.pop();
    }
    s.push().scale(22.5, 6.0, 3.4);
    r.draw('sphere', live ? '#e2f4ff' : '#788996', { emissive: live ? 0.68 : 0.12, roughness: 0.08, rim: 0.65 });
    s.pop();
    if (live) {
      const wingPulse = reduced ? 0 : Math.sin(t * 2.8) * 0.12;
      for (const mSide of [-1, 1]) {
        s.push().translate(mSide * 29.5, 2.5, 1.8).rotateZ(mSide * (0.24 + wingPulse)).scale(mSide * 6.4, 3.4, 1.4);
        r.draw('wing', '#fff6de', { alpha: 0.92, roughness: 0.18, emissive: 0.88, doubleSided: true });
        s.pop();
      }
    }
    s.pop();
    // 3D Shimmering Moonbeam Pearl Ray & Illuminated Stage Target Halos
    if (live && Array.isArray(moonView.beam) && moonView.beam.length >= 3) {
      for (let seg = 0; seg < 2; seg++) {
        const pA = moonView.beam[seg], pB = moonView.beam[seg + 1];
        if (!pA || !pB) continue;
        if (!reduced) {
          const midX = (pA.x + pB.x) * 0.5;
          const midY = -((pA.y + pB.y) * 0.5);
          const segAng = Math.atan2(-(pB.y - pA.y), pB.x - pA.x);
          const segLen = Math.min(42, Math.hypot(pB.x - pA.x, pB.y - pA.y) * 0.34);
          s.push().translate(midX, midY, 1.5).rotateZ(segAng - Math.PI * 0.5).rotateY(t * 2.6).scale(1.85, segLen, 1.85);
          r.draw('twistedRibbon', seg === 1 ? '#fff4c8' : '#d8f2ff', { alpha: 0.48, emissive: 0.92, doubleSided: true, depthWrite: false });
          s.pop();
        }
        const count = seg === 0 ? 5 : 8;
        for (let k = 1; k < count; k++) {
          const u = reduced ? (k / count) : (((k / count) + t * 0.45) % 1);
          const bx = pA.x + (pB.x - pA.x) * u;
          const by = -(pA.y + (pB.y - pA.y) * u);
          s.push().translate(bx, by, 2).scale(seg === 1 ? 2.15 : 1.65);
          r.draw('lowSphere', seg === 1 ? '#fff4c8' : '#d8f2ff', { alpha: 0.72, emissive: 0.94, depthWrite: false });
          s.pop();
        }
      }
    }
    for (const tgt of moonView.targets || []) {
      if (!Number.isFinite(tgt.x) || !Number.isFinite(tgt.y)) continue;
      if (tgt.lit || (tgt.charge || 0) > 0.05) {
        const glowScale = tgt.lit ? 15.5 : (9.5 + tgt.charge * 6);
        s.push().translate(tgt.x, -tgt.y, -2).scale(glowScale, glowScale, 2.2);
        r.draw('thinTorus', tgt.lit ? '#ffe8a6' : '#c8e8ff', { alpha: 0.78, emissive: 0.90, depthWrite: false });
        s.pop();
        if (tgt.lit) {
          s.push().translate(tgt.x, -tgt.y + 4.8, 0.8).scale(2.2, 1.75, 2.2);
          r.draw('bellDome', '#f6d588', { alpha: 0.90, emissive: 0.84, depthWrite: false });
          s.pop();
          s.push().translate(tgt.x, -tgt.y + 6.8, 1.0).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
          r.draw('crescent3d', '#ffe8a6', { alpha: 0.90, emissive: 0.90, depthWrite: false });
          s.pop();
          for (const tSide of [-1, 1]) {
            s.push().translate(tgt.x + tSide * 6.2, -tgt.y + 3.6, 0.6).rotateZ(tSide * -0.26).scale(tSide * 3.4, 1.7, 0.9);
            r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.86, depthWrite: false });
            s.pop();
          }
        }
      }
    }
  }

  // 5. 12 Bespoke 3D Story Awakening Diorama Vignettes (`getStoryAwakeningViews`)
  for (const aw of game?.getStoryAwakeningViews?.() || []) {
    if (!aw.anchor) continue;
    const p = clamp(finite(aw.progress, 0), 0, 1);
    if (p <= 0.02) continue;
    const awCol = aw.accent || game?.level?.theme?.light || '#ffe4a6';
    const kind = String(aw.kind || '');
    const bob = reduced ? 0 : Math.sin(t * 1.9 + aw.anchor.x * 0.02) * 2.6;
    if (typeof r.drawHalo === 'function') {
      r.drawHalo(aw.anchor.x, -aw.anchor.y + 24, -10, 64 * p, 64 * p, awCol, 0.30 * p);
    }
    s.push().translate(aw.anchor.x, -aw.anchor.y, -8).scale(p, p, p);
    s.push().translate(0, 2.2, 0).rotateX(Math.PI * 0.48).rotateZ(reduced ? 0.2 : -t * 0.65).scale(24, 13, 1.4);
    r.draw('ringedDisc', awCol, { alpha: 0.44 * p, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 3, 0).rotateX(Math.PI * 0.48).rotateZ(t * 0.8).scale(22, 12, 1.6);
    r.draw('thinTorus', awCol, { alpha: 0.72 * p, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, 7.2, 2.2).scale(2.2, 1.75, 2.2);
    r.draw('bellDome', '#f6d588', { alpha: 0.88 * p, emissive: 0.82, depthWrite: false });
    s.pop();
    s.push().translate(0, 9.5, 2.2).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.1);
    r.draw('crescent3d', '#ffe8a2', { alpha: 0.88 * p, emissive: 0.86, depthWrite: false });
    s.pop();
    for (const aSide of [-1, 1]) {
      const aFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 2.8) * 0.12;
      s.push().translate(aSide * 18.5, 8.2, 1.2).rotateZ(aSide * -aFlap).scale(aSide * 5.2, 2.6, 1.3);
      r.draw('wing', '#fff6de', { alpha: 0.86 * p, emissive: 0.84, depthWrite: false });
      s.pop();
    }
    if (!reduced) {
      for (const rSide of [-1, 1]) {
        s.push().translate(rSide * 15.5, 19 + Math.sin(t * 2.4 + rSide) * 2.5, 0).rotateY(t * 2.0 * rSide).scale(1.8, 11.2, 1.8);
        r.draw('twistedRibbon', rSide < 0 ? '#fff2c6' : '#aef6e2', { alpha: 0.52 * p, emissive: 0.90, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(0, 34 + bob, 2).rotateY(reduced ? 0.25 : Math.sin(t * 0.9) * 0.32);
    if (kind.includes('envelope') || kind.includes('windows')) {
      s.push().scale(15, 10.5, 2.0);
      r.draw('softBox', '#fff2d8', { alpha: 0.92 * p, emissive: 0.45 });
      s.pop();
      s.push().translate(0, 0, 1.3).scale(2.4);
      r.draw('heart3d', '#df6c82', { alpha: 0.92 * p, emissive: 0.55 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 9.5, 2, 0).rotateZ(side * -0.28).scale(side * 5.2, 2.6, 1.4);
        r.draw('wing', '#fffaf0', { alpha: 0.88 * p, emissive: 0.50 });
        s.pop();
      }
    } else if (kind.includes('crossing') || kind.includes('tide')) {
      s.push().scale(15.5, 6.2, 8.5);
      r.draw('boatHull', '#86bdb8', { alpha: 0.92 * p, roughness: 0.40 });
      s.pop();
      s.push().translate(5.5, 7.2, 0).scale(1.6, 1.3, 1.6);
      r.draw('bellDome', '#f5d284', { alpha: 0.92 * p, emissive: 0.78 });
      s.pop();
      for (const bSide of [-1, 1]) {
        s.push().translate(0, 2.2, bSide * 5.2).rotateX(bSide * 0.36).scale(4.2, 1.5, 2.1);
        r.draw('wing', '#dffef2', { alpha: 0.88 * p, emissive: 0.76 });
        s.pop();
      }
      s.push().translate(5.5, 5.2, 0).scale(2.8);
      r.draw('sphere', '#ffeaa6', { alpha: 0.95 * p, emissive: 0.92 });
      s.pop();
    } else if (kind.includes('willow') || kind.includes('sesame')) {
      s.push().scale(1.4, 18, 1.4);
      r.draw('cylinder', '#7cd49c', { alpha: 0.92 * p, emissive: 0.35 });
      s.pop();
      for (const [ly, side] of [[-3, -1], [3, 1], [8, -1]]) {
        s.push().translate(side * 4.2, ly, 0).rotateZ(side * -0.52).scale(side * 4.8, 2.0, 2.4);
        r.draw('wing', '#9ef0ba', { alpha: 0.90 * p, emissive: 0.48 });
        s.pop();
      }
      s.push().translate(0, 10.5, 0).scale(3.6);
      r.draw('sphere', awCol, { alpha: 0.94 * p, emissive: 0.72 });
      s.pop();
    } else if (kind.includes('moon') || kind.includes('homeward')) {
      s.push().translate(0, -4.5, -1.2).scale(13.5, 11.5, 2.2);
      r.draw('arch', '#c89cd8', { alpha: 0.78 * p, emissive: 0.42 });
      s.pop();
      s.push().rotateZ(0.35).scale(11.2, 11.2, 3.4);
      r.draw('crescent3d', '#ffe8a8', { alpha: 0.94 * p, emissive: 0.86, aniso: 0.78 });
      s.pop();
      s.push().translate(-3.5, 2.5, 1.2).scale(2.8);
      r.draw('star3d', '#fff6d6', { alpha: 0.95 * p, emissive: 0.94 });
      s.pop();
    } else if (kind.includes('library')) {
      for (const side of [-1, 1]) {
        s.push().translate(side * 5.8, 0, 0).rotateZ(side * -0.24).scale(10.5, 1.6, 8.2);
        r.draw('softBox', '#faf0da', { alpha: 0.92 * p, emissive: 0.38 });
        s.pop();
      }
      s.push().translate(0, 3.6, 0).rotateZ(Math.PI * 0.5).scale(2.2, 2.2, 0.8);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.90 * p, emissive: 0.82 });
      s.pop();
      s.push().translate(1.5, -5.5, 3.5).rotateZ(0.2).scale(2.2, 7.5, 0.8);
      r.draw('box', '#d85f70', { alpha: 0.92 * p });
      s.pop();
      s.push().translate(2.1, -9.4, 3.6).scale(1.4, 1.15, 1.4);
      r.draw('bellDome', '#f5d284', { alpha: 0.92 * p, emissive: 0.74 });
      s.pop();
    } else {
      s.push().scale(9.2, 9.2, 2.2);
      r.draw('thinTorus', '#f6d892', { alpha: 0.90 * p, emissive: 0.78 });
      s.pop();
      s.push().rotateY(t * 1.5).scale(4.2);
      r.draw('star3d', awCol, { alpha: 0.95 * p, emissive: 0.94, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

export function draw3DSpiritTether(r, character, soul, spiritHex, time, reduced) {
  if (!soul || soul.alpha < 0.06 || !character?.rig?.openingWorld) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const p0 = [character.rig.openingWorld.x, -character.rig.openingWorld.y + 4, 2];
  const p2 = [soul.x, -soul.y, soul.layer === 'inside' ? 3 : 14];
  const endFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 4.6) * 0.14;
  s.push().translate(p0[0], p0[1], p0[2]).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.2).scale(11.5, 11.5, 1.2);
  r.draw('ringedDisc', '#ffeaa8', { alpha: 0.38 * soul.alpha, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  for (const [ep, eCol] of [[p0, '#ffe8a4'], [p2, spiritHex]]) {
    s.push().translate(ep[0], ep[1] + 2.4, ep[2] + 1.2);
    s.push().scale(1.35, 1.15, 1.35);
    r.draw('bellDome', '#f6d588', { alpha: 0.84 * soul.alpha, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.4, 0).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.7);
    r.draw('crescent3d', eCol, { alpha: 0.84 * soul.alpha, emissive: 0.90, depthWrite: false });
    s.pop();
    for (const eSide of [-1, 1]) {
      s.push().translate(eSide * 3.8, -0.4, 0).rotateZ(eSide * -endFlap).scale(eSide * 2.4, 1.2, 0.8);
      r.draw('wing', '#dffef2', { alpha: 0.82 * soul.alpha, emissive: 0.88, depthWrite: false });
      s.pop();
    }
    s.pop();
  }
  s.push().translate(p2[0], p2[1], p2[2]).rotateX(Math.PI * 0.45).rotateZ(reduced ? 0.25 : t * 1.1).scale(12.5, 12.5, 1.1);
  r.draw('ringedDisc', spiritHex, { alpha: 0.32 * soul.alpha, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(p2[0], p2[1], p2[2]).rotateX(Math.PI * 0.45).rotateZ(reduced ? -0.2 : -t * 1.4).scale(13.5, 13.5, 1.3);
  r.draw('thinTorus', spiritHex, { alpha: 0.42 * soul.alpha, emissive: 0.92, depthWrite: false });
  s.pop();
  const p1 = [
    (p0[0] + p2[0]) * 0.5,
    Math.max(p0[1], p2[1]) + 42,
    (p0[2] + p2[2]) * 0.5 + 8,
  ];
  const midX = 0.25 * p0[0] + 0.5 * p1[0] + 0.25 * p2[0];
  const midY = 0.25 * p0[1] + 0.5 * p1[1] + 0.25 * p2[1];
  const midZ = 0.25 * p0[2] + 0.5 * p1[2] + 0.25 * p2[2];
  const anchorFlap = reduced ? 0.25 : 0.25 + Math.sin(t * 4.2) * 0.16;
  s.push().translate(midX, midY, midZ);
  s.push().rotateY(reduced ? 0.2 : t * 1.8).scale(2.6, 2.6, 1.8);
  r.draw('heart3d', '#ffb8cc', { alpha: 0.88 * soul.alpha, emissive: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, -2.2, 0.2).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
  r.draw('crescent3d', '#ffe8a4', { alpha: 0.88 * soul.alpha, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().rotateZ(reduced ? -0.25 : -t * 1.9).scale(4.6, 4.6, 0.85);
  r.draw('thinTorus', '#ffd0e2', { alpha: 0.72 * soul.alpha, emissive: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.4, 0.2).scale(1.45, 1.35, 1.45);
  r.draw('bellDome', '#f6d588', { alpha: 0.88 * soul.alpha, emissive: 0.84, depthWrite: false });
  s.pop();
  s.push().translate(0, 4.1, 0.3).rotateY(reduced ? 0.2 : t * 2.4).scale(1.25);
  r.draw('star3d', '#fff6dc', { alpha: 0.94 * soul.alpha, emissive: 0.96, depthWrite: false });
  s.pop();
  for (const tSide of [-1, 1]) {
    s.push().translate(tSide * 3.4, 0.4, 0).rotateZ(tSide * -anchorFlap).scale(tSide * 2.8, 1.45, 0.9);
    r.draw('wing', '#fff6e2', { alpha: 0.84 * soul.alpha, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  s.pop();
  const pearls = 10;
  for (let i = 1; i < pearls; i++) {
    const baseU = i / pearls;
    const u = reduced ? baseU : ((baseU + t * 0.18) % 1);
    const inv = 1 - u;
    const x = inv * inv * p0[0] + 2 * inv * u * p1[0] + u * u * p2[0];
    const y = inv * inv * p0[1] + 2 * inv * u * p1[1] + u * u * p2[1];
    const z = inv * inv * p0[2] + 2 * inv * u * p1[2] + u * u * p2[2];
    if (!reduced && (i === 3 || i === 7)) {
      const tx = 2 * inv * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]);
      const ty = 2 * inv * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]);
      const tang = Math.atan2(ty, tx);
      s.push().translate(x, y, z).rotateZ(tang - Math.PI * 0.5).rotateY(t * 2.4 + i).scale(1.65, 8.2, 1.65);
      r.draw('twistedRibbon', '#aef6e4', { alpha: 0.52 * soul.alpha, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
    }
    const isStarKnot = (i % 3) === 0;
    const size = (isStarKnot ? 1.85 : 1.35) + Math.sin(u * Math.PI) * 1.45;
    s.push().translate(x, y, z);
    if (isStarKnot) {
      s.push().translate(0, -2.1, 0).scale(1.15, 0.95, 1.15);
      r.draw('bellDome', '#dffef2', { alpha: 0.82 * soul.alpha, emissive: 0.88, depthWrite: false });
      s.pop();
      for (const kSide of [-1, 1]) {
        s.push().translate(kSide * 2.2, 0.5, 0).rotateZ(kSide * -0.28).scale(kSide * 1.75, 0.88, 0.55);
        r.draw('wing', '#fff6de', { alpha: 0.80 * soul.alpha, emissive: 0.88, depthWrite: false });
        s.pop();
      }
      s.rotateY(t * 2.8 + i);
    }
    s.scale(size);
    r.draw(isStarKnot ? 'star3d' : 'lowSphere', isStarKnot ? '#ffeaa8' : spiritHex, {
      alpha: (isStarKnot ? 0.78 : 0.64) * soul.alpha,
      emissive: 0.92,
      depthWrite: false,
    });
    s.pop();
  }
}

export function draw3DTrailSignposts(r, game, time, reduced) {
  const signs = game?.level?.signs;
  if (!Array.isArray(signs) || signs.length === 0) return;
  const grounds = (game?.level?.platforms || []).filter(p => p.kind === 'ground');
  const camLeft = finite(game.camera, 0) - 140;
  const camRight = finite(game.camera, 0) + finite(game.viewWidth, 960) + 140;
  const bodyX = finite(game?.body?.x, -9999);
  const lightHex = game?.level?.theme?.light || '#ffe49e';
  const t = reduced ? 0 : finite(time);
  const s = r.stack;

  for (let i = 0; i < signs.length; i++) {
    const sign = signs[i];
    if (!sign || !Number.isFinite(sign.x) || sign.x < camLeft || sign.x > camRight) continue;
    const ground = grounds.find(g => sign.x >= g.x + 16 && sign.x <= g.x + g.w - 16);
    const gy = ground ? ground.y : 560;
    const near = Math.abs(bodyX - sign.x) <= 220;
    const lanternSway = reduced ? 0 : Math.sin(t * 2.0 + i) * 0.08;

    r.drawShadow?.(sign.x, -gy + 0.6, -14, 14, 8, 0.26);
    s.push().translate(sign.x, -gy, -14);
    // Mossy stone base + carved wooden post + parchment signboard + shingle rooflet + swaying brass lantern
    s.push().translate(0, 2.2, 0).scale(8.8, 3.2, 8.2);
    r.draw('lowSphere', '#6d947c', { roughness: 0.58 });
    s.pop();
    s.push().translate(0, 21, 0).scale(2.6, 42, 2.6);
    r.draw('cylinder', '#6e5244', { roughness: 0.56 });
    s.pop();
    s.push().translate(2.5, 33.5, 2.2).rotateY(0.12);
    s.push().scale(24, 12.5, 3.2);
    r.draw('softBox', '#a87d56', { roughness: 0.48, rim: 0.35 });
    s.pop();
    s.push().translate(0, 0, 1.75).scale(20.5, 9.2, 0.8);
    r.draw('softBox', '#f7ebd2', { roughness: 0.40, emissive: near ? 0.34 : 0.10 });
    s.pop();
    s.pop();
    s.push().translate(1.5, 42.2, 1.5).scale(28, 7.5, 10.5);
    r.draw('gableRoof', '#8c5d58', { roughness: 0.46 });
    s.pop();
    if (near) {
      s.push().translate(0, 1.5, 0).rotateX(Math.PI * 0.5).scale(12.5, 12.5, 0.95);
      r.draw('thinTorus', '#b8fae6', { alpha: 0.62, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.push().translate(1.5, 47.2, 1.5).rotateZ(Math.PI * 0.5).scale(3.1, 3.1, 1.1);
    r.draw('crescent3d', '#f4d48e', { roughness: 0.18, emissive: near ? 0.68 : 0.24 });
    s.pop();
    s.push().translate(1.5, 49.4, 1.5).rotateY(reduced ? 0.2 : t * 2.1).scale(1.45);
    r.draw('star3d', '#fff6dc', { emissive: near ? 0.92 : 0.36 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(1.5 + sSide * 5.4, 46.2, 1.6).rotateZ(sSide * -0.26).scale(sSide * 3.2, 1.6, 0.95);
      r.draw('wing', near ? '#fff6de' : '#e6cfa2', { roughness: 0.22, emissive: near ? 0.72 : 0.28 });
      s.pop();
      s.push().translate(1.5 + sSide * 13.4, 38.8, 1.8).rotateZ(lanternSway * sSide).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: near ? 0.68 : 0.24 });
      s.pop();
    }
    s.push().translate(-10.5, 36.5, 2.0).rotateZ(lanternSway);
    s.push().translate(0, 0.8, 0).rotateZ(Math.PI * 0.5).scale(1.9, 1.9, 0.75);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: near ? 0.72 : 0.28 });
    s.pop();
    s.push().translate(0, -1.2, 0).scale(3.6, 2.1, 3.6);
    r.draw('bellDome', '#e5c27e', { roughness: 0.20, emissive: near ? 0.35 : 0.12 });
    s.pop();
    s.push().translate(0, -3.8, 0).scale(2.8, 3.8, 2.8);
    r.draw('sphere', near ? lightHex : '#c9b896', { emissive: near ? 0.92 : 0.32, roughness: 0.18 });
    s.pop();
    s.push().translate(0, -7.2, 0).rotateY(reduced ? 0.2 : t * 2.2).scale(1.35);
    r.draw('star3d', '#fff4c4', { emissive: near ? 0.92 : 0.36 });
    s.pop();
    s.pop();
    if (near) {
      s.push().translate(0, 1.2, 2).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.9).scale(16.5, 11.5, 1.2);
      r.draw('ringedDisc', lightHex, { alpha: 0.36, emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 6.4, 3.5).scale(2.1, 1.65, 2.1);
      r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.74 });
      s.pop();
      s.push().translate(0, 14.5, 3.2).rotateY(reduced ? 0.3 : t * 2.1).scale(1.6, 9.2, 1.6);
      r.draw('twistedRibbon', lightHex, { alpha: 0.68, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(6.5, 5.2, 4.5).rotateY(reduced ? 0.3 : t * 1.8).scale(2.2);
      r.draw('star3d', lightHex, { emissive: 0.88 });
      s.pop();
    }
    s.pop();
  }
}

export function draw3DVeil(r, g, game, time, reduced) {
  const open = Boolean(game?.barrierOpen?.(g));
  const accent = game?.level?.theme?.accent || '#c490b8';
  const lightHex = game?.level?.theme?.light || '#f6dfb0';
  const s = r.stack;
  const cx = g.x + g.w * 0.5;
  const cy = -(g.y + g.h * 0.5);
  const topY = -(Math.max(54, g.y + 18));
  const alpha = open ? 0.14 : 0.44;
  const t = reduced ? 0 : finite(time);

  // Ornate Gilded Overhead Curtain Rod, Lunar-Star Theatre Crest & Valance Bells
  s.push().translate(cx, topY, 0).rotateX(Math.PI * 0.5).scale(2.4, 42, 2.4);
  r.draw('cylinder', '#e4c486', { roughness: 0.20, rim: 0.55 });
  s.pop();
  s.push().translate(cx, topY + 4.5, 0).rotateZ(Math.PI * 0.5).scale(4.6, 4.6, 1.3);
  r.draw('crescent3d', '#ffe6a2', { roughness: 0.16, emissive: open ? 0.82 : 0.36 });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(cx, topY + 3.8, wSide * 8.4).rotateX(wSide * 0.28).scale(2.8, 1.5, 3.8);
    r.draw('wing', open ? '#fff8e8' : '#e8cfa2', { roughness: 0.20, emissive: open ? 0.78 : 0.32 });
    s.pop();
  }
  s.push().translate(cx, topY + 6.8, 0).rotateY(reduced ? 0.2 : t * 1.6).scale(2.4);
  r.draw('star3d', lightHex, { emissive: open ? 0.92 : 0.48, roughness: 0.16 });
  s.pop();
  for (const zSide of [-1, 1]) {
    s.push().translate(cx, topY, zSide * 21.5).scale(3.6);
    r.draw('star3d', lightHex, { emissive: open ? 0.85 : 0.45, roughness: 0.18 });
    s.pop();
    s.push().translate(cx, topY - 3.2, zSide * 18.5).rotateZ(reduced ? 0 : Math.sin(t * 2.4 + zSide) * 0.12).scale(2.5, 3.1, 2.5);
    r.draw('bellDome', '#f2cf88', { roughness: 0.20, emissive: open ? 0.54 : 0.18, doubleSided: true });
    s.pop();
    // Draped Velvet Side Wings (parted wide with gold tiebacks when open!)
    const zPos = zSide * (open ? 16.5 : 10.5);
    s.push().translate(cx, cy, zPos).scale(g.w * 0.48 + 4, g.h * 0.94, open ? 5.5 : 8.5);
    r.draw('coat', '#6d4c74', { alpha: open ? 0.58 : 0.86, roughness: 0.44, rim: 0.48, rimColor: accent });
    s.pop();
    if (open) {
      s.push().translate(cx, cy - 12, zPos).scale(5.2, 2.0, 6.2);
      r.draw('torus', '#f0cf8e', { roughness: 0.20, emissive: 0.35 });
      s.pop();
      s.push().translate(cx, cy - 14.8, zPos).scale(2.2, 1.75, 2.2);
      r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.74 });
      s.pop();
      s.push().translate(cx, cy - 9.2, zPos).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.0);
      r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.78 });
      s.pop();
      s.push().translate(cx, cy - 8.4, zPos + zSide * 4.2).rotateX(zSide * 0.26).scale(2.8, 1.5, 3.4);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.76 });
      s.pop();
      s.push().translate(cx, cy + 6, zSide * 19.5).rotateY(reduced ? 0.3 : t * 1.4 * zSide).scale(3.4, g.h * 0.42, 3.4);
      r.draw('twistedRibbon', zSide > 0 ? lightHex : accent, { alpha: 0.48, emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
    }
  }
  if (open) {
    s.push().translate(cx, -(g.y + g.h - 2.2), 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.85).scale(Math.max(18, g.w * 0.65), 18, 1.5);
    r.draw('ringedDisc', lightHex, { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    for (let vi = 0; vi < 2; vi++) {
      const rise = reduced ? 16 + vi * 24 : (((t * 18 + vi * 36) % Math.max(36, g.h * 0.7)));
      const vy = -(g.y + g.h - 8) + rise;
      const vz = vi === 0 ? -6 : 6;
      s.push().translate(cx, vy + 2.2, vz).rotateZ(Math.PI * 0.5).scale(1.55, 1.55, 0.6);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.86, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().translate(cx, vy - 2.1, vz).scale(1.45, 1.15, 1.45);
      r.draw('bellDome', '#f6d588', { alpha: 0.88, emissive: 0.86, depthWrite: false });
      s.pop();
      s.push().translate(cx, vy, vz).rotateY(reduced ? 0.2 : t * 2.2 + vi).scale(2.15);
      r.draw('star3d', '#fff4c4', { alpha: 0.86, emissive: 0.94, depthWrite: false });
      s.pop();
    }
  }

  s.push().translate(cx, cy, 0).scale(g.w + 8, g.h, 26);
  r.draw('softBox', accent, { alpha, emissive: open ? 0.25 : 0.62, roughness: 0.22, depthWrite: false });
  s.pop();
  if (!open) {
    s.push().translate(cx, -(g.y + g.h - 9), 0).scale(g.w + 22, 16, 36);
    r.draw('softBox', '#57445f', { roughness: 0.52, rim: 0.4 });
    s.pop();
    s.push().translate(cx, -(g.y + g.h - 17), 0).scale(g.w + 24, 2.4, 37);
    r.draw('box', '#dfb97c', { roughness: 0.24 });
    s.pop();
    for (let y = Math.max(65, g.y + 20); y < g.y + g.h - 20; y += 72) {
      const sway = reduced ? 0 : Math.sin(t * 1.6 + y * 0.05) * 4;
      s.push().translate(cx + sway, -y + 2.6, 12.2).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.7);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.86, emissive: 0.84, depthWrite: false });
      s.pop();
      s.push().translate(cx + sway, -y - 2.8, 12.2).scale(1.45, 1.15, 1.45);
      r.draw('bellDome', '#f5d284', { alpha: 0.88, emissive: 0.78, depthWrite: false });
      s.pop();
      s.push().translate(cx + sway, -y, 12).rotateY(t * 1.5).scale(3.4);
      r.draw('star3d', accent, { alpha: 0.85, emissive: 0.85, depthWrite: false });
      s.pop();
    }
  }
}

function drawStorybookPill(c, x, y, text, fg, bg = '#182230dc', border = '#ebd8b252', font = `11px ${FONT}`) {
  c.font = font;
  const tw = c.measureText?.(text)?.width || (text.length * 11);
  const pw = Math.max(44, tw + 16);
  const ph = 18;
  if (typeof c.roundRect === 'function' && typeof c.beginPath === 'function') {
    c.beginPath();
    c.roundRect(x - pw * 0.5, y - 12.5, pw, ph, 9);
    c.fillStyle = bg;
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 0.9;
      c.stroke();
    }
  }
  c.fillStyle = fg;
  c.fillText(text, x, y);
}

function drawWorldTextOverlays(c, game, t, vp, canvasTop, canvasHeight) {
  const th = game.level?.theme || {};
  const viewW = game.viewWidth;
  const proj = (wx, wy, wz = 0) => projectWorldToViewport(vp, wx, wy, wz, viewW, canvasHeight, 0, canvasTop);

  c.save();
  c.textAlign = 'center';

  for (const p of game.level?.plates || []) {
    const pt = proj(p.x + p.w * 0.5, p.y + 31, 0);
    if (!pt) continue;
    const on = Boolean(game.plateState?.get(p.id));
    const latched = game.mode === 'story' && game.chapterIndex === 0 && Boolean(game.lanterns?.[0]?.lit);
    const fg = latched ? '#f6d894' : on ? (th.spirit || '#a4ead3') : (th.light || '#ecd598');
    drawStorybookPill(c, pt[0], pt[1], latched ? '诗灯已留住门' : on ? '身体留住了门' : '身体踏板', fg, '#172330d9', latched || on ? '#a4ead366' : '#ebd8b240');
  }

  for (let i = 0; i < (game.memories?.length || 0); i++) {
    const m = game.memories[i];
    if (m.collected) continue;
    const bob = game.options?.reducedMotion ? 0 : Math.sin(t * 2.0 + m.x * (game.mode === 'festival' ? 1 : 0.05)) * 4.8;
    if (game.mode === 'festival') {
      const actor = game.form === 'soul' ? game.soul : { x: game.body.x, y: game.body.y - 35 };
      if (game.compassTime > 0 || Math.hypot(actor.x - m.x, actor.y - m.y) < 125) {
        const pt = proj(m.x, m.y + bob + 39, 10);
        if (pt) drawStorybookPill(c, pt[0], pt[1], m.name || '节日礼物', th.light || '#ffe0a2', '#261d34de', '#f4cf9259');
      }
    } else if (game.isFirstTicket?.(i)) {
      const pt = proj(m.x, m.y + bob + 34, 8);
      if (pt) drawStorybookPill(c, pt[0], pt[1], '✦ 去程票', '#fae3b4', '#1d2b30e0', '#f5da9b66');
    } else if (game.isGreenhouseSeed?.(i)) {
      const pt = proj(m.x, m.y + 34, 8);
      if (pt) drawStorybookPill(c, pt[0], pt[1], '🌱 最后一粒种子', '#e8f5c8', '#1c2d28e0', '#9ef0b866');
    }
  }

  for (let i = 0; i < (game.lanterns?.length || 0); i++) {
    const l = game.lanterns[i];
    const y = l.y + (game.options?.reducedMotion ? 0 : Math.sin(t * 1.2 + i) * 4);
    const pt = proj(l.x, y + 69, 0);
    if (pt) {
      drawStorybookPill(c, pt[0], pt[1], l.lit ? '✦ 已点亮' : `诗灯 · ${i + 1}`, l.lit ? (th.light || '#f6d692') : (th.spirit || '#a2ead9'), '#16212fd4', l.lit ? '#f6d69259' : '#a2ead945', `10px ${FONT}`);
    }
    if (!l.lit && game.form === 'soul' && Math.hypot(l.x - game.soul.x, l.y - game.soul.y) <= DREAM_PHYSICS.pulseRadius) {
      const hintPt = proj(l.x, y - 92, 0);
      if (hintPt) {
        drawStorybookPill(c, hintPt[0], hintPt[1], '空格 / Q 共鸣', th.light || '#ffe4a6', '#1f2d38eb', '#ffe4a673');
      }
    }
  }

  const dangerActor = game.form === 'soul' ? game.soul : { x: game.body.x, y: game.body.y - 34 };
  for (const h of game.hazards || []) {
    if (h.frozen > 0) {
      const pt = proj(h.px, h.py + h.r + 24, 4);
      if (pt) {
        drawStorybookPill(c, pt[0], pt[1], `❄ 静止 ${h.frozen.toFixed(1)}s`, '#bff8ff', '#162c3ae6', '#8ceeff73', `bold 11px ${FONT}`);
      }
    } else if (dangerActor && Math.hypot(h.px - dangerActor.x, h.py - dangerActor.y) < 300) {
      const pt = proj(h.px, h.py - h.r - 18, 6);
      if (pt) {
        const label = h.kind === 'pendulum' ? '☠ 危险骷髅锤' : '💣 小心炸弹';
        const w = h.kind === 'pendulum' ? 78 : 72;
        c.beginPath();
        c.roundRect(pt[0] - w * 0.5, pt[1] - 11, w, 17, 8);
        c.fillStyle = '#2b1624de';
        c.fill();
        c.strokeStyle = '#ff6b78aa';
        c.lineWidth = 1;
        c.stroke();
        c.font = `bold 10px ${FONT}`;
        c.fillStyle = '#ffd6da';
        c.fillText(label, pt[0], pt[1] + 1);
      }
    }
  }

  if (game.level?.exit) {
    const pt = proj(game.level.exit.x, game.level.exit.y - 196, -14);
    if (pt) {
      const open = game.exitReady();
      const exitText = open ? (game.mode === 'festival' ? '✦ 寄出节日包裹' : '✦ 把信带向下一站') : (game.mode === 'festival' ? '两盏谜灯 · 三份礼物' : '等待两盏诗灯');
      drawStorybookPill(c, pt[0], pt[1], exitText, open ? (th.light || '#f6d692') : (th.mist || '#b9cecc'), '#182332e6', open ? '#f6d69273' : '#9eb4b840', `bold 12px ${FONT}`);
    }
  }

  if (game.mode === 'story') {
    for (const npc of game.level?.npcs || []) {
      const view = game.getStoryNPCView?.(npc);
      const name = typeof view?.name === 'string' ? view.name.slice(0, 12) : '';
      if (!name) continue;
      const pt = proj(view.x, view.y - 105, -8);
      if (!pt) continue;
      const talkable = view.near && view.form === 'body';
      c.font = `${talkable ? '10' : '9'}px ${FONT}`;
      if (talkable) {
        const text = view.talking ? `${name} · …` : `交谈 · ${name}`;
        const width = Math.min(86, Math.max(50, (c.measureText?.(text)?.width || 56) + 14));
        c.beginPath();
        c.roundRect(pt[0] - width * 0.5, pt[1] - 13, width, 18, 8);
        c.fillStyle = '#192332eb';
        c.fill();
        c.strokeStyle = '#dec99d66';
        c.lineWidth = 0.85;
        c.stroke();
        c.fillStyle = '#f2e4c8';
        c.fillText(text, pt[0], pt[1]);
      } else {
        c.fillStyle = '#dce0d2';
        c.fillText(name, pt[0], pt[1]);
      }
    }
  } else if (game.mode === 'festival') {
    for (const npc of game.level?.npcs || []) {
      const name = game.festival?.npc?.name || '节日朋友';
      const near = game.form === 'body' && Math.abs(game.body.x - npc.x) < 98 && Math.abs(game.body.y - npc.y) < 90;
      const namePt = proj(npc.x, npc.y - 118, -8);
      if (namePt) {
        c.font = `bold 12px ${FONT}`;
        c.fillStyle = th.light || '#ffe0a2';
        c.fillText(name, namePt[0], namePt[1]);
      }
      if (near) {
        const nearPt = proj(npc.x, npc.y - 137, -8);
        if (nearPt) {
          c.beginPath();
          c.roundRect(nearPt[0] - 38, nearPt[1] - 11, 76, 22, 10);
          c.fillStyle = '#19232be6';
          c.fill();
          c.strokeStyle = (th.light || '#ffe0a2') + '66';
          c.lineWidth = 1;
          c.stroke();
          c.fillStyle = '#f4e5c8';
          c.font = `11px ${FONT}`;
          c.fillText('Q · 聊一聊', nearPt[0], nearPt[1] + 4);
        }
      }
    }
  }

  const charPose = game.getCharacterPresentation?.(t);
  const shown = game.getSoulPresentation?.(charPose);
  if (shown && shown.layer === 'world' && shown.pose !== 'return' && finite(game.energy, 100) < 25) {
    const soulPt = proj(shown.x, shown.y, 14);
    if (soulPt) {
      const ratio = clamp(finite(game.energy, 0) / Math.max(1, finite(game.maxEnergy, 100)), 0, 1);
      c.strokeStyle = '#f2be9f99';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(soulPt[0], soulPt[1], 31 * (shown.scale ?? 1), -Math.PI / 2, -Math.PI / 2 + TAU * ratio);
      c.stroke();
    }
  }
  c.restore();
}

/** Crisp non-intrusive 3D Dual-Axis Gimbal HUD pill shown during wheel tumble or mouse-drag rotation. */
function draw3DGimbalOverlay(c, game, azimuth, tumble, timer) {
  if (!(timer > 0.02)) return;
  const alpha = clamp(timer / 0.55, 0, 1) * 0.94;
  const yawDeg = Math.round(azimuth * 36);
  const tumbleDeg = Math.round(tumble * 36);
  const yawLabel = Math.abs(yawDeg) <= 1 ? '水平 0°' : (yawDeg < 0 ? `左转 ${Math.abs(yawDeg)}°` : `右转 +${yawDeg}°`);
  const tumbleLabel = Math.abs(tumbleDeg) <= 1 ? '翻滚 0°' : (tumbleDeg > 0 ? `俯翻 +${tumbleDeg}°` : `仰翻 ${tumbleDeg}°`);
  const text = `3D 立体视角 · ${yawLabel} · ${tumbleLabel}  (左右拖动旋转 · 滚轮上下翻滚 · 双击归中)`;

  c.save();
  c.globalAlpha = alpha;
  c.font = `11px ${FONT}`;
  const textW = c.measureText?.(text)?.width || 300;
  const pillW = Math.min(game.viewWidth - 36, Math.max(250, textW + 50));
  const pillH = 28;
  const px = (game.viewWidth - pillW) * 0.5;
  const py = Math.max(88, -game.viewportOffsetY / game.scale + 92);

  c.beginPath();
  c.roundRect(px, py, pillW, pillH, 14);
  c.fillStyle = '#141d28e3';
  c.fill();
  c.strokeStyle = '#e8cf9b66';
  c.lineWidth = 1;
  c.stroke();

  const cx = px + 18, cy = py + pillH * 0.5;
  c.strokeStyle = '#f5dfa855';
  c.lineWidth = 1;
  c.beginPath(); c.arc(cx, cy, 9.2, 0, TAU); c.stroke();
  c.strokeStyle = '#a2ead9cc';
  c.lineWidth = 1.25;
  c.beginPath();
  c.ellipse(cx, cy, 7.6, Math.max(1.8, Math.abs(Math.cos(tumble * 1.15)) * 7.6), 0, 0, TAU);
  c.stroke();
  c.strokeStyle = '#ffd98ecc';
  c.beginPath();
  c.ellipse(cx, cy, Math.max(1.8, Math.abs(Math.sin(azimuth * 1.15)) * 7.6), 7.6, 0, 0, TAU);
  c.stroke();
  c.fillStyle = '#fff6d8';
  c.beginPath(); c.arc(cx, cy, 1.8, 0, TAU); c.fill();

  c.fillStyle = '#f5e8ce';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(text, px + 32, cy + 0.5);
  c.restore();
}

/**
 * Attach real-time 3D stereoscopic diorama rendering, forward-facing 3D character poses,
 * wheel vertical 3D tumbling & mouse-drag horizontal 3D rotation to a DreamGame instance.
 */
export function attachDream3DStage(game, options = {}) {
  if (!game || !game.canvas) return null;
  const r = options.renderer || getSharedDream3DRenderer();
  if (!r) return null;

  let enabled = options.enabled !== false;
  const initialFace = game.body?.face === -1 ? -1 : 1;
  let smoothYaw = initialFace * 1.36;
  let lastSoulFace = initialFace;
  let smoothSoulYaw = initialFace * 1.34;
  let smoothSoulPitch = 0.04;
  let targetAzimuth = clamp(finite(options.azimuth, 0), -1, 1);
  let smoothAzimuth = targetAzimuth;
  let targetTumble = clamp(finite(options.tumble ?? options.elevation, 0), -1, 1);
  let smoothTumble = targetTumble;
  let compassHudTimer = 0;
  const dragState = { active: false, pointerId: null, lastX: 0 };

  const baseUpdate = game.update.bind(game);
  const baseDestroy = game.destroy.bind(game);
  const baseDrawArchitecture = game.drawArchitecture.bind(game);
  const baseDrawVeil = game.drawVeil.bind(game);
  const baseDrawPlatform = game.drawPlatform.bind(game);
  const baseDrawMushroom = game.drawMushroom.bind(game);
  const baseDrawPlate = game.drawPlate.bind(game);
  const baseDrawCheckpoint = game.drawCheckpoint.bind(game);
  const baseDrawExit = game.drawExit.bind(game);
  const baseDrawMemory = game.drawMemory.bind(game);
  const baseDrawLantern = game.drawLantern.bind(game);
  const baseDrawHazard = game.drawHazard.bind(game);
  const baseDrawCompanion = game.drawCompanion.bind(game);
  const baseDrawCharacter = game.drawCharacter.bind(game);
  const baseDrawSoul = game.drawSoul.bind(game);
  const baseDrawForeground = game.drawForeground.bind(game);

  const isActive = () => enabled && !game.destroyed && !r.isLost();
  const canInteractCamera = () => isActive() && game.state === 'playing' && !globalThis.document?.querySelector?.('dialog[open]');

  // Mouse wheel UP/DOWN -> 3D Vertical Tumble / Roll-Over of characters & scene
  const onWheel = event => {
    if (!canInteractCamera()) return;
    const dy = finite(event.deltaY, 0);
    if (Math.abs(dy) < 0.2) return;
    event.preventDefault?.();
    const step = clamp(dy / 240, -0.26, 0.26);
    const prev = targetTumble;
    const next = clamp(prev + step, -1.0, 1.0);
    targetTumble = (prev * next < 0 && Math.abs(prev) > 0.025) ? 0 : next;
    compassHudTimer = 2.6;
    if (game.options?.reducedMotion) smoothTumble = targetTumble;
  };

  // Mouse LEFT/RIGHT Drag -> 3D Horizontal Scene & Character Rotation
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
    const next = clamp(prev + dx / 260, -1.0, 1.0);
    targetAzimuth = (prev * next < 0 && Math.abs(prev) > 0.02 && Math.abs(dx) < 6) ? 0 : next;
    compassHudTimer = 2.6;
    if (game.options?.reducedMotion) smoothAzimuth = targetAzimuth;
  };

  const resetCameraView = event => {
    if (!canInteractCamera()) return;
    if (event?.type === 'auxclick' && event.button !== 1) return;
    event?.preventDefault?.();
    targetAzimuth = 0;
    targetTumble = 0;
    compassHudTimer = 2.0;
    if (game.options?.reducedMotion) {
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

  game.update = function updateWith3DYaw(dt) {
    baseUpdate(dt);
    if (this.destroyed || this.state !== 'playing' || !this.body) return;
    const stepDt = Math.max(0, Number(dt) || 0);
    const faceSign = this.body.face === -1 ? -1 : 1;
    const moving = Math.abs(finite(this.body.vx, 0)) > 8 || !this.body.grounded;
    const targetYaw = faceSign * (moving ? 1.48 : 1.36);

    const svx = finite(this.soul?.vx, 0);
    const svy = finite(this.soul?.vy, 0);
    if (this.form === 'soul') {
      if (Math.abs(svx) > 6) lastSoulFace = svx > 0 ? 1 : -1;
    } else if (this.capOpen < 0.05) {
      lastSoulFace = faceSign;
    }
    const targetSoulYaw = lastSoulFace * (Math.abs(svx) > 10 ? 1.48 : 1.34);
    const targetSoulPitch = clamp(svy / 300, -1, 1) * 0.34 + clamp(Math.hypot(svx, svy) / 340, 0, 1) * 0.14 + 0.04;

    if (this.options?.reducedMotion) {
      smoothYaw = targetYaw;
      smoothSoulYaw = targetSoulYaw;
      smoothSoulPitch = targetSoulPitch;
      smoothAzimuth = targetAzimuth;
      smoothTumble = targetTumble;
    } else {
      const yawLerp = Math.min(1, stepDt * 15);
      const soulLerp = Math.min(1, stepDt * 13);
      const camLerp = Math.min(1, stepDt * 11);
      smoothYaw += (targetYaw - smoothYaw) * yawLerp;
      smoothSoulYaw += (targetSoulYaw - smoothSoulYaw) * soulLerp;
      smoothSoulPitch += (targetSoulPitch - smoothSoulPitch) * soulLerp;
      smoothAzimuth += (targetAzimuth - smoothAzimuth) * camLerp;
      smoothTumble += (targetTumble - smoothTumble) * camLerp;
    }
    if (compassHudTimer > 0) compassHudTimer = Math.max(0, compassHudTimer - stepDt);
  };

  game.drawArchitecture = function (c, t) {
    if (isActive() && (Math.abs(smoothAzimuth) > 0.02 || Math.abs(smoothTumble) > 0.02)) return;
    return baseDrawArchitecture(c, t);
  };
  game.drawVeil = function (c, g, t) { if (!isActive()) return baseDrawVeil(c, g, t); };
  game.drawPlatform = function (c, p, t) { if (!isActive()) return baseDrawPlatform(c, p, t); };
  game.drawMushroom = function (c, p, t) { if (!isActive()) return baseDrawMushroom(c, p, t); };
  game.drawPlate = function (c, p, t) { if (!isActive()) return baseDrawPlate(c, p, t); };
  game.drawCheckpoint = function (c, p, t) { if (!isActive()) return baseDrawCheckpoint(c, p, t); };
  game.drawExit = function (c, t) { if (!isActive()) return baseDrawExit(c, t); };
  game.drawMemory = function (c, m, t) { if (!isActive()) return baseDrawMemory(c, m, t); };
  game.drawLantern = function (c, l, index, t) { if (!isActive()) return baseDrawLantern(c, l, index, t); };
  game.drawHazard = function (c, h, t) {
    if (!isActive()) return drawCute2DHazard(c, h, t, Boolean(this.options?.reducedMotion));
  };
  game.drawCompanion = function (c, x, y, t) { if (!isActive()) return baseDrawCompanion(c, x, y, t); };
  game.drawCharacter = function (c, b, t, shown, character) {
    if (!isActive()) return baseDrawCharacter(c, b, t, shown, character);
  };
  game.drawSoul = function (c, s, t) { if (!isActive()) return baseDrawSoul(c, s, t); };

  game.drawForeground = function draw3DAndForeground(c, w, h, t) {
    if (isActive() && this.level && this.body) {
      try {
        const curYaw = this.options?.reducedMotion
          ? ((this.body.face === -1 ? -1 : 1) * (Math.abs(finite(this.body.vx, 0)) > 8 ? 1.48 : 1.36))
          : smoothYaw;
        renderDream3DPass(this, r, c, t, {
          yaw: curYaw,
          soulYaw: smoothSoulYaw,
          soulPitch: smoothSoulPitch,
          azimuth: smoothAzimuth,
          tumble: smoothTumble,
          compassTimer: compassHudTimer,
        });
      } catch {
        // Resilient fallback if WebGL encounters any unexpected driver state
      }
    }
    return baseDrawForeground(c, w, h, t);
  };

  game.destroy = function destroyWith3D() {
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

  const controller = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = Boolean(value);
      if (game.body) smoothYaw = (game.body.face === -1 ? -1 : 1) * 1.36;
      if (!game.destroyed) game.render();
      return enabled;
    },
    toggle() {
      return this.setEnabled(!enabled);
    },
    getViewAngles: () => ({
      azimuth: smoothAzimuth,
      tumble: smoothTumble,
      elevation: smoothTumble,
      targetAzimuth,
      targetTumble,
      targetElevation: targetTumble,
    }),
    setAzimuth(azimuth = 0, tumble = targetTumble) {
      targetAzimuth = clamp(finite(azimuth, 0), -1, 1);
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

function renderDream3DPass(game, r, c2d, t, {
  yaw = 1.36,
  soulYaw = null,
  soulPitch = null,
  azimuth = 0,
  tumble = 0,
  compassTimer = 0,
} = {}) {
  const pixelW = game.canvas.width;
  const pixelH = game.canvas.height;
  if (!(pixelW > 0 && pixelH > 0)) return;
  r.resize(pixelW, pixelH);

  const reduced = Boolean(game.options?.reducedMotion);
  const shake = reduced ? 0 : game.shake * Math.sin(t * 65) * 3;
  const canvasTop = -game.viewportOffsetY / game.scale;
  const canvasHeight = game.cssHeight / game.scale;
  const camDist = 760;
  const sceneYaw = azimuth * 0.62;
  const scenePitch = tumble * 0.62;
  const yawBias = -azimuth * 165;
  const pitchBias = 24 - tumble * 115 + Math.abs(azimuth) * 14;
  const camLeft = game.camera - shake;

  buildWorldAlignedViewProj(r.viewProj, r.eyePos, {
    left: camLeft,
    top: canvasTop,
    width: game.viewWidth,
    height: canvasHeight,
    camDist,
    yawBias,
    pitchBias,
    sceneYaw,
    scenePitch,
  });

  const preset = CHAPTER_LIGHTING[clamp(game.chapterIndex | 0, 0, 5)] || CHAPTER_LIGHTING[0];
  const theme = game.level?.theme || {};
  const rimColor = mixRgb(parseHexColor(theme.spirit, [0.65, 0.92, 0.85]), parseHexColor(theme.light, [0.96, 0.84, 0.60]), 0.35);
  const fogColor = mixRgb(parseHexColor(theme.sky?.[1] || '#243d43'), parseHexColor(theme.mist, [0.52, 0.66, 0.64]), 0.36);

  const character = game.getCharacterPresentation(t);
  const presentedSoul = game.getSoulPresentation(character);

  r.clearLights();
  if (presentedSoul && presentedSoul.alpha > 0.08) {
    r.addPointLight(
      presentedSoul.x,
      -presentedSoul.y,
      26,
      210,
      theme.spirit || '#a2ead9',
      0.88 * clamp(presentedSoul.alpha, 0, 1)
    );
  }
  if (game.capOpen > 0.05) {
    r.addPointLight(game.body.x, -(game.body.y - 62), 24, 165, theme.light || '#ffe09e', 0.78 * game.capOpen);
  }
  const viewCenter = game.camera + game.viewWidth * 0.5;
  const sortedLamps = [...(game.lanterns || [])].sort((a, b) => Math.abs(a.x - viewCenter) - Math.abs(b.x - viewCenter));
  for (const lamp of sortedLamps) {
    if (Math.abs(lamp.x - viewCenter) > game.viewWidth * 0.85) continue;
    r.addPointLight(
      lamp.x,
      -lamp.y,
      28,
      lamp.lit ? 275 : 150,
      lamp.lit ? (theme.light || '#ffdc96') : (theme.spirit || '#a2ead9'),
      lamp.lit ? 1.08 : 0.44
    );
  }
  if (game.checkpoint) {
    r.addPointLight(game.checkpoint.x, -(game.checkpoint.y - 46), 18, 135, theme.light || '#f5d293', 0.45);
  }

  if (!r.beginFrame({
    ...preset,
    rimColor,
    fogColor,
    fogStart: -52,
    fogSpan: 410,
    fogMax: 0.68,
  })) return;

  // 0. 3D Per-Chapter Far / Mid / Near Architectural Parallax World
  draw3DChapterArchitecture(r, game, t, {
    left: camLeft,
    width: game.viewWidth,
    camDist,
    yawBias,
    pitchBias,
  });

  // 1. 3D Platforms
  for (const p of game.level.platforms) draw3DPlatform(r, p, game, t);
  for (const p of game.movers) draw3DPlatform(r, p, game, t);

  // 2. 3D Interactive World Props & Story Tableaux Pedestals
  for (const pad of game.pads) draw3DMushroom(r, pad, game, t);
  for (const plate of game.level.plates) draw3DPlateAndSemaphore(r, plate, game);
  for (const cp of game.level.checkpoints) draw3DCheckpoint(r, cp, game, t);
  draw3DTrailSignposts(r, game, t, reduced);
  draw3DStoryTableauxAccents(r, game, t, reduced);
  draw3DExitPortal(r, game, t);
  draw3DWindCurrents(r, game, t, reduced);

  for (let i = 0; i < game.memories.length; i++) {
    if (game.memories[i].collected) continue;
    if (game.mode === 'festival') draw3DFestivalGift(r, game.memories[i], i, game, t);
    else draw3DMemory(r, game.memories[i], i, game, t);
  }
  for (let i = 0; i < game.lanterns.length; i++) draw3DLantern(r, game.lanterns[i], i, game, t);
  draw3DPitWarnings(r, game, t, reduced);
  for (const hazard of game.hazards) draw3DHazard(r, hazard, t, reduced);

  // 3. 3D Story Friends & All 10 3D Festival Host Friends (facing along stage toward Ashi)
  let nearAnyFriend = false;
  if (game.mode === 'story') {
    for (const npc of game.level.npcs || []) {
      const npcView = game.getStoryNPCView(npc);
      if (npcView) {
        if (npcView.near) nearAnyFriend = true;
        r.drawShadow(npcView.x, -npcView.y + 0.6, -6, npcView.motif === 'whale' ? 32 : 24, 16, 0.34);
        draw3DStoryNPC(r, npcView, t, reduced, 0);
      }
    }
  } else if (game.mode === 'festival') {
    const festId = game.festivalId || 'halloween';
    const festDress = getOutfitPalette(festId);
    for (const npc of game.level.npcs || []) {
      const near = game.form === 'body' && Math.abs(game.body.x - npc.x) < 98 && Math.abs(game.body.y - npc.y) < 90;
      if (near) nearAnyFriend = true;
      r.drawShadow(npc.x, -npc.y + 0.6, -6, 26, 16, 0.36);
      draw3DFestivalNPC(r, {
        festivalId: festId,
        x: npc.x,
        y: npc.y,
        lookX: (game.body.x - npc.x) / 160,
        near,
        dress: festDress,
        theme,
        time: t,
        reducedMotion: reduced,
        yawOffset: 0,
      });
    }
  }

  // 4. 3D Moss Cat Companion (aligned with Ashi's forward direction)
  if (game.companion) {
    const soulCloseToCat = Boolean(presentedSoul && presentedSoul.layer === 'world' && Math.hypot(presentedSoul.x - game.companion.x, presentedSoul.y - game.companion.y) < 95);
    const compView = isCompanionScene(game)
      ? getCompanionView(game, game.companion.x, game.companion.y, t, presentedSoul)
      : {
          x: game.companion.x,
          y: game.companion.y,
          time: reduced ? 0 : t,
          lookX: clamp(((game.form === 'soul' ? game.soul.x : game.body.x) - game.companion.x) / 160, -1.2, 1.2),
          lookY: 0,
          attention: soulCloseToCat ? 0.8 : 0,
          earLift: soulCloseToCat ? 1 : 0,
          headTilt: 0,
          blink: !reduced && Math.sin(t * 1.6 + 0.8) > 0.985 ? 0.18 : game.emoteTime > 0 ? 0.6 : 1,
          bob: reduced ? 0 : Math.sin(t * (game.emoteTime > 0 ? 5 : 2)) * (game.emoteTime > 0 ? 4 : 2),
          tailBend: reduced ? 0 : Math.sin(t * 2.5) * 4,
          happy: game.emoteTime > 0,
          pawWave: soulCloseToCat,
          light: theme.light || '#edcf99',
        };
    if (compView) {
      r.drawShadow(compView.x, -compView.y + 0.6, -6, 17, 12, 0.34);
      draw3DCompanionCat(r, soulCloseToCat ? { ...compView, pawWave: true } : compView, game.body.face, 0);
    }
  }

  // 5. 3D Spirit Pearl Tether
  if (game.form === 'soul') {
    draw3DSpiritTether(r, character, presentedSoul, theme.spirit || '#a2ead9', t, reduced);
  }

  // 6. 3D Ashi Ground Shadow + Forward-Facing 3D Stereoscopic Ashi
  const shadowView = getGroundShadowView({
    body: game.body,
    level: game.level,
    movers: game.movers,
    closedBarriers: game.level.barriers.filter(b => !game.barrierOpen(b)),
  });
  if (shadowView) {
    r.drawShadow(shadowView.x, -shadowView.surfaceY + 0.7, 0, shadowView.rx * 1.08, 15, shadowView.alpha * 1.15);
  } else if (game.body.grounded) {
    r.drawShadow(game.body.x, -game.body.y + 0.7, 0, 22, 15, 0.38);
  }

  if (game.capOpen > 0.05 && typeof r.drawHalo === 'function') {
    r.drawHalo(game.body.x, -(game.body.y - 68), 2, 46 * game.capOpen, 34 * game.capOpen, theme.light || '#ffe0a2', 0.32 * game.capOpen);
  }

  const outfit = game.getOutfitId();
  const dress = getOutfitPalette(outfit);
  const motion = getTravelerMotion(game.body, {
    time: t,
    hop: character.hop,
    reducedMotion: reduced,
    performance: character.performance,
  });
  const faceView = getTravelerFaceView(game, game.body, t, presentedSoul) || {
    kind: game.energy < 20 ? 'tired' : game.emoteTime > 0 ? 'joy' : 'neutral',
    blink: !reduced && Math.sin(t * 1.27 + 0.4) > 0.985 ? 0.12 : 1,
    lookX: 0.35,
    lookY: -0.7,
    light: theme.light || '#efd198',
  };
  faceView.light = theme.light || '#efd198';
  const opacity = game.body.invulnerable > 0 && !reduced && Math.floor(t * 13) % 2 === 0 ? 0.52 : 1;

  const nearMystery = (game.memories || []).some(m => !m.collected && Math.hypot(m.x - game.body.x, m.y - (game.body.y - 36)) < 135)
    || (game.lanterns || []).some(l => !l.lit && Math.hypot(l.x - game.body.x, l.y - (game.body.y - 40)) < 150)
    || Boolean(game.capActivity?.getView?.()?.anchor?.inRange);

  draw3DAshi(r, {
    body: game.body,
    presentation: character,
    motion,
    faceView,
    dress,
    outfit,
    capScene: game.capScene,
    capOpen: game.capOpen,
    time: t,
    reducedMotion: reduced,
    yaw,
    featherCharges: game.featherCharges || 0,
    opacity,
    interaction: {
      nearFriend: nearAnyFriend,
      nearMystery,
      soulBond: game.form === 'soul' || game.cap?.phase === 'returning',
      cameraGlance: -azimuth * 0.45,
    },
  });

  // 7. Forward-Facing 3D Stereoscopic Shiguang
  if (presentedSoul && presentedSoul.alpha > 0.01) {
    draw3DShiguang(r, {
      soul: presentedSoul,
      game,
      time: t,
      reducedMotion: reduced,
      joyful: hasSoulJoy(game, presentedSoul),
      yaw: soulYaw,
      flightPitch: soulPitch,
      yawOffset: 0,
    });
  }

  // 7.5. 3D Star-Compass Wayfinder Ring & Directional Star-Needle (`compassTime > 0`)
  if (finite(game.compassTime, 0) > 0) {
    const actor = (game.form === 'soul' && presentedSoul && presentedSoul.layer === 'world')
      ? { x: presentedSoul.x, y: presentedSoul.y, z: 16 }
      : { x: game.body.x, y: game.body.y - 36, z: 10 };
    const candidates = [
      ...(game.memories || []).filter(m => !m.collected).map(m => ({ x: m.x, y: m.y, col: '#ffe48a' })),
      ...(game.lanterns || []).filter(l => !l.lit).map(l => ({ x: l.x, y: l.y, col: theme.spirit || '#a2ead9' })),
    ];
    if (candidates.length === 0 && game.level?.exit) {
      candidates.push({ x: game.level.exit.x, y: game.level.exit.y - 72, col: theme.light || '#ffe49e' });
    }
    let nearest = null;
    let bestD = Infinity;
    for (const c of candidates) {
      const d = Math.hypot(c.x - actor.x, c.y - actor.y);
      if (d < bestD) { bestD = d; nearest = c; }
    }
    const cs = r.stack;
    const cAlpha = clamp(game.compassTime / 1.2, 0.35, 0.92);
    cs.push().translate(actor.x, -actor.y, actor.z);
    cs.push().rotateX(0.32).rotateZ(reduced ? -0.25 : -t * 0.85).scale(36, 36, 1.8);
    r.draw('ringedDisc', '#ffe8a2', { alpha: cAlpha * 0.36, emissive: 0.86, aniso: 1.0, doubleSided: true, depthWrite: false });
    cs.pop();
    cs.push().rotateX(0.32).rotateZ(reduced ? 0.2 : t * 1.1).scale(34, 34, 2.8);
    r.draw('thinTorus', '#f6d588', { alpha: cAlpha * 0.78, emissive: 0.88, depthWrite: false });
    cs.pop();
    for (let cp = 0; cp < 4; cp++) {
      const ca = (cp / 4) * TAU + (reduced ? 0.3 : -t * 0.9);
      cs.push().rotateX(0.32).translate(Math.cos(ca) * 34, Math.sin(ca) * 34, 0.8).scale(1.85);
      r.draw('star3d', '#fff4cc', { alpha: cAlpha * 0.88, emissive: 0.94, depthWrite: false });
      cs.pop();
    }
    if (nearest && bestD > 8) {
      const ang = Math.atan2(-(nearest.y - actor.y), nearest.x - actor.x);
      const pulseR = 39 + (reduced ? 0 : Math.sin(t * 5.2) * 3.2);
      cs.push().rotateZ(ang).translate(pulseR, 0, 4);
      cs.push().rotateZ(-Math.PI * 0.5).scale(4.2, 9.5, 4.2);
      r.draw('cone', nearest.col, { alpha: cAlpha, emissive: 0.94, depthWrite: false });
      cs.pop();
      for (const wSide of [-1, 1]) {
        cs.push().translate(-2.5, wSide * 4.2, 0.4).rotateZ(wSide * -0.35).scale(3.4, wSide * 1.8, 1.1);
        r.draw('wing', '#fff6dc', { alpha: cAlpha * 0.86, emissive: 0.88, depthWrite: false });
        cs.pop();
      }
      if (!reduced) {
        cs.push().translate(-7.5, 0, -0.5).rotateZ(Math.PI * 0.5).rotateY(t * 3.2).scale(2.1, 8.8, 2.1);
        r.draw('twistedRibbon', '#aef6e4', { alpha: cAlpha * 0.62, emissive: 0.90, doubleSided: true, depthWrite: false });
        cs.pop();
      }
      cs.push().translate(6.5, 0, 0).rotateY(reduced ? 0.3 : t * 3.6).scale(3.6);
      r.draw('star3d', '#fff4c8', { alpha: cAlpha, emissive: 0.98, depthWrite: false });
      cs.pop();
      cs.pop();
    }
    cs.pop();
  }

  // 7.6. 3D Star-Chime Joy Resonance Ring & Floating Hearts/Stars (`emoteTime > 0`)
  if (finite(game.emoteTime, 0) > 0) {
    const eAlpha = clamp(game.emoteTime / 1.4, 0.25, 0.92);
    const es = r.stack;
    const bx = game.body.x, by = -(game.body.y - 34);
    es.push().translate(bx, by, 8);
    es.push().translate(0, -28, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : -t * 1.4).scale(35, 35, 1.5);
    r.draw('ringedDisc', '#ffe6a2', { alpha: eAlpha * 0.38, emissive: 0.88, aniso: 1.0, doubleSided: true, depthWrite: false });
    es.pop();
    es.push().rotateX(Math.PI * 0.44).rotateZ(reduced ? 0 : t * 1.8).scale(32, 32, 3.2);
    r.draw('thinTorus', theme.light || '#ffe49e', { alpha: eAlpha * 0.76, emissive: 0.92, depthWrite: false });
    es.pop();
    if (!reduced) {
      for (const side of [-1, 1]) {
        es.push().translate(side * 22, 6 + Math.sin(t * 3.4 + side) * 4, 4).rotateY(t * 2.8 * side).scale(2.2, 13.5, 2.2);
        r.draw('twistedRibbon', side < 0 ? '#ffe8a4' : (theme.spirit || '#a2ead9'), { alpha: eAlpha * 0.56, emissive: 0.90, doubleSided: true, depthWrite: false });
        es.pop();
      }
    }
    for (let k = 0; k < 4; k++) {
      const ka = (k / 4) * TAU + (reduced ? 0.3 : t * 2.4);
      const lift = reduced ? 18 : 14 + ((t * 18 + k * 7) % 24);
      es.push().translate(Math.cos(ka) * 26, lift, Math.sin(ka) * 14 + 6).rotateY(reduced ? 0 : t * 3 + k).scale(3.6);
      r.draw(k % 2 === 0 ? 'star3d' : 'heart3d', k % 2 === 0 ? '#fff0b8' : '#ffa8c5', {
        alpha: eAlpha,
        emissive: 0.95,
        depthWrite: false,
      });
      es.pop();
    }
    es.pop();
    if (game.companion && Number.isFinite(game.companion.x)) {
      es.push().translate(game.companion.x, -(game.companion.y - 2), 6).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.8).scale(18, 18, 1.2);
      r.draw('ringedDisc', '#ffb8d2', { alpha: eAlpha * 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
      es.pop();
      es.push().translate(game.companion.x, -(game.companion.y - 26), 8).rotateY(reduced ? 0 : t * 2.6);
      es.push().scale(3.4);
      r.draw('heart3d', '#ffb3cb', { alpha: eAlpha * 0.9, emissive: 0.92, depthWrite: false });
      es.pop();
      for (const wSide of [-1, 1]) {
        es.push().translate(wSide * 4.2, 0.8, 0).rotateZ(wSide * -0.28).scale(wSide * 2.8, 1.5, 0.9);
        r.draw('wing', '#fff6fc', { alpha: eAlpha * 0.86, emissive: 0.82, depthWrite: false });
        es.pop();
      }
      es.pop();
    }
  }

  // 8. 3D Spirit Barriers / Veils, Ambient Chapter Fireflies, Thought Flights & Resonance Pulse Rings
  for (const barrier of game.level.barriers || []) {
    draw3DVeil(r, barrier, game, t, reduced);
  }

  const s = r.stack;
  // Gentle 3D Chapter Firefly & Stardust Motes across the visible stage span
  const ffCell = 230;
  const ffStart = Math.floor((camLeft - 60) / ffCell);
  const ffEnd = Math.ceil((camLeft + game.viewWidth + 60) / ffCell);
  const ffLight = theme.light || '#ffe4a2';
  const ffSpirit = theme.spirit || '#a2ead9';
  for (let gx = ffStart; gx <= ffEnd; gx++) {
    const h1 = (Math.imul(gx + 31, 2654435761) ^ Math.imul((game.chapterIndex | 0) + 7, 2246822519)) >>> 0;
    const wx = gx * ffCell + 36 + (h1 % 158) + (reduced ? 0 : Math.sin(t * 0.75 + (h1 & 15)) * 12);
    const wy = 165 + ((h1 >>> 8) % 235) + (reduced ? 0 : Math.cos(t * 1.05 + (h1 % 11)) * 9);
    const wz = ((h1 >>> 16) % 44) - 18;
    const pulse = reduced ? 0.78 : (0.45 + 0.45 * Math.sin(t * 2.1 + (h1 % 17)));
    if (pulse > 0.18) {
      s.push().translate(wx, -wy, wz).scale(1.6 + (h1 % 3) * 0.45);
      r.draw((h1 & 3) === 0 ? 'star3d' : 'lowSphere', (h1 & 1) === 0 ? ffLight : ffSpirit, {
        alpha: pulse * 0.72,
        emissive: 0.92,
        depthWrite: false,
      });
      s.pop();
    }
  }

  for (const flight of game.thoughtFlights || []) {
    const p = clamp(flight.age / Math.max(0.01, flight.duration), 0, 1);
    const to = character.rig.openingWorld;
    const fCol = flight.color || theme.light || '#ffe4a2';
    if (p < 0.68) {
      const chimeU = p / 0.68;
      const ringR = 10 + chimeU * 34;
      s.push().translate(flight.x, -(flight.y - chimeU * 26), 8).rotateX(Math.PI * 0.44).scale(ringR, ringR, 2.8);
      r.draw('thinTorus', fCol, { alpha: (1 - chimeU) * 0.76, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().translate(flight.x, -(flight.y - chimeU * 12), 7.2).rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.25 : t * 2.4).scale(ringR * 0.78, ringR * 0.78, 1.4);
      r.draw('ringedDisc', fCol, { alpha: (1 - chimeU) * 0.48, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
    }
    const fx = flight.x + (to.x - flight.x) * p;
    const fy = flight.y + (to.y - flight.y) * p - Math.sin(p * Math.PI) * 52;
    const wingBeat = reduced ? 0.22 : 0.22 + Math.sin(t * 9.5 + p * 8) * 0.18;
    for (const wSide of [-1, 1]) {
      s.push().translate(fx + wSide * 4.4 * (1 - p * 0.3), -fy + 0.8, 9.8).rotateZ(wSide * -wingBeat).scale(wSide * 3.8 * (1 - p * 0.3), 1.9 * (1 - p * 0.3), 1.2);
      r.draw('wing', '#fff8e6', { alpha: 0.86 * (1 - p * 0.25), emissive: 0.88, depthWrite: false });
      s.pop();
    }
    s.push().translate(fx, -fy, 10).rotateY(t * 3).scale(4.5 * (1 - p * 0.35));
    r.draw('star3d', fCol, { alpha: 0.94, emissive: 0.96, depthWrite: false });
    s.pop();
    if (!reduced && p > 0.05) {
      const prevP = Math.max(0, p - 0.06);
      const px0 = flight.x + (to.x - flight.x) * prevP;
      const py0 = flight.y + (to.y - flight.y) * prevP - Math.sin(prevP * Math.PI) * 52;
      const fAng = Math.atan2(-(fy - py0), fx - px0);
      s.push().translate(px0, -py0, 9.5).rotateZ(fAng - Math.PI * 0.5).scale(2.1 * (1 - p * 0.3), 10.5, 2.1 * (1 - p * 0.3));
      r.draw('twistedRibbon', fCol, { alpha: 0.58 * (1 - p * 0.35), emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
    }
    for (let ti = 1; ti <= 2; ti++) {
      const tp = Math.max(0, p - ti * 0.085);
      if (tp <= 0) continue;
      const tx = flight.x + (to.x - flight.x) * tp;
      const ty = flight.y + (to.y - flight.y) * tp - Math.sin(tp * Math.PI) * 52;
      s.push().translate(tx, -ty, 9).scale((2.6 - ti * 0.6) * (1 - p * 0.3));
      r.draw('lowSphere', ffSpirit, { alpha: (0.68 - ti * 0.2) * (1 - p * 0.4), emissive: 0.90, depthWrite: false });
      s.pop();
    }
  }
  if ((game.particles || []).length > 0) {
    const dreamParticles = [];
    for (const p of game.particles) {
      const a = clamp((p.life / Math.max(0.01, p.maxLife)) * 0.86, 0, 1);
      if (a <= 0.02) continue;
      dreamParticles.push({ x: p.x, y: -p.y, z: 10, scale: p.size * 1.05, color: p.color || theme.spirit || '#a2ead9', alpha: a });
    }
    drawParticleBatch(r, 'lowSphere', dreamParticles, { emissive: 0.80, depthWrite: false });
  }
  // 3D Blooming Starlight Lotus Resonance Wave (`game.pulses`)
  for (const pulse of game.pulses || []) {
    const a = clamp((1 - pulse.age / 0.8) * 0.68, 0, 1);
    if (a <= 0.02 || pulse.r <= 1) continue;
    s.push().translate(pulse.x, -pulse.y, 12);
    s.push().rotateX(Math.PI * 0.45).scale(pulse.r * 1.04, pulse.r * 1.04, pulse.r * 0.22);
    r.draw('ringedDisc', theme.spirit || '#a2ead9', { alpha: a * 0.64, emissive: 0.94, aniso: 1.05, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.45).scale(pulse.r, pulse.r, pulse.r * 0.36);
    r.draw('thinTorus', theme.spirit || '#a2ead9', { alpha: a, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.45).scale(pulse.r * 0.66, pulse.r * 0.66, pulse.r * 0.24);
    r.draw('thinTorus', theme.light || '#ffe4a2', { alpha: a * 0.78, emissive: 0.92, depthWrite: false });
    s.pop();
    for (let pk = 0; pk < 6; pk++) {
      const pa = (pk / 6) * TAU + (reduced ? 0 : t * 2.2);
      s.push().translate(Math.cos(pa) * pulse.r * 0.94, Math.sin(pa) * pulse.r * 0.42, Math.sin(pa) * 10).rotateY(t * 3).scale(2.8 * a + 0.8);
      r.draw('star3d', pk % 2 === 0 ? (theme.light || '#fff0be') : (theme.spirit || '#aef5e2'), { alpha: a * 0.92, emissive: 0.96, depthWrite: false });
      s.pop();
      if (!reduced && pk % 2 === 0) {
        s.push().translate(Math.cos(pa) * pulse.r * 0.72, Math.sin(pa) * pulse.r * 0.32, 4).rotateZ(pa).scale(1.6 * a + 0.5, 6.8 * a + 2.0, 1.4);
        r.draw('twistedRibbon', theme.light || '#ffe4a2', { alpha: a * 0.58, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.pop();
  }

  r.endFrame?.({ bloom: !reduced, bloomStrength: 0.18 });
  c2d.save();
  c2d.setTransform(1, 0, 0, 1, 0, 0);
  c2d.drawImage(r.canvas, 0, 0);
  c2d.restore();

  drawWorldTextOverlays(c2d, game, t, r.viewProj, canvasTop, canvasHeight);

  if (compassTimer > 0.02) {
    draw3DGimbalOverlay(c2d, game, azimuth, tumble, compassTimer);
  }
}

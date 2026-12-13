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
import { getTheatreEncoreView } from './dream-theatre-encore.js';

const TAU = Math.PI * 2;
const FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans SC", "Source Han Sans SC", sans-serif';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);

let sharedRenderer = null;
/** getSharedDream3DRenderer：根据查询条件与状态安全解析并返回目标数据。 */
export function getSharedDream3DRenderer() {
  if (sharedRenderer && !sharedRenderer.isLost()) return sharedRenderer;
  sharedRenderer = createDioramaRenderer();
  return sharedRenderer;
}

const CHAPTER_LIGHTING = [
  { keyDir: [-0.34, 0.72, 0.60], keyColor: [1.12, 0.99, 0.88], skyAmb: [0.54, 0.60, 0.80], groundAmb: [0.36, 0.38, 0.52] },
  { keyDir: [-0.28, 0.76, 0.58], keyColor: [1.12, 0.98, 0.90], skyAmb: [0.56, 0.60, 0.82], groundAmb: [0.38, 0.38, 0.54] },
  { keyDir: [0.30, 0.70, 0.65], keyColor: [1.12, 0.96, 0.92], skyAmb: [0.58, 0.56, 0.78], groundAmb: [0.40, 0.38, 0.52] },
  { keyDir: [-0.32, 0.68, 0.65], keyColor: [1.10, 0.99, 0.92], skyAmb: [0.52, 0.62, 0.84], groundAmb: [0.36, 0.40, 0.56] },
  { keyDir: [-0.42, 0.64, 0.64], keyColor: [1.10, 0.98, 0.90], skyAmb: [0.54, 0.60, 0.80], groundAmb: [0.38, 0.39, 0.52] },
  { keyDir: [0.44, 0.62, 0.65], keyColor: [1.14, 0.97, 0.86], skyAmb: [0.58, 0.58, 0.78], groundAmb: [0.42, 0.40, 0.50] },
];

/** draw3DPlatform：执行当前视图或图元节点的纯表现层绘制渲染。 */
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
    r.draw('softBox', '#e0244c', { roughness: 0.32, emissive: 0.36, rim: 0.78, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, (p.h + 8) * 0.5 - 2.5, 0).scale(p.w + 6, 7.5, depth + 5);
    r.draw('softBox', '#fffbf2', { roughness: 0.28, emissive: 0.40, rim: 0.85, rimColor: '#ffffff' });
    s.pop();
    for (const rx of [-p.w * 0.24, p.w * 0.24]) {
      s.push().translate(rx, 0, 0).scale(6.5, p.h + 10, depth + 2);
      r.draw('box', '#ffd86b', { roughness: 0.20, emissive: 0.52 });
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
    r.draw('boatHull', '#d89458', { roughness: 0.44, rim: 0.44 });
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
    r.draw('sphere', '#ffaa68', { roughness: 0.40 });
    s.pop();
    s.push().translate(0, 13.8, 0).rotateY(reduced ? 0.2 : t * 2.2).scale(3.4);
    r.draw('star3d', '#ffe89c', { emissive: 0.88 });
    s.pop();
    for (const hSide of [-1, 1]) {
      s.push().translate(-3.5, 9.5, hSide * 5.2).rotateZ(0.45).scale(4.6, 4.6, 1.5);
      r.draw('crescent3d', '#f4d488', { roughness: 0.22, emissive: 0.34 });
      s.pop();
      s.push().translate(-6.5, 4.2, hSide * 8.8).rotateY(hSide * 0.35).scale(4.8, 2.2, 1.4);
      r.draw('wing', '#a4d4ff', { roughness: 0.32, emissive: 0.45 });
      s.pop();
    }
    s.push().translate(9, 2, 0).scale(9, 6, 7);
    r.draw('softBox', '#f4d69e', { roughness: 0.40 });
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
    r.draw('softBox', '#fffaf0', { roughness: 0.30, emissive: 0.38, rim: 0.80, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, -2.5, 0).scale(p.w, Math.max(14, p.h + 4), depth);
    r.draw('softBox', p.kind === 'lantern' ? '#1e367a' : '#283e88', { roughness: 0.44, rim: 0.48, rimColor: '#a8dcff' });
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
    r.draw('softBox', '#6ec4ff', { roughness: 0.36, rim: 0.52 });
    s.pop();
    s.push().translate(0, -5.8, 0).scale(p.w + 2, 4.0, depth);
    r.draw('softBox', '#1d326e', { roughness: 0.50 });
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
    r.draw('softBox', '#7cc8ff', { roughness: 0.36, rim: 0.52 });
    s.pop();
    s.push().translate(0, -2.5, 0).scale(p.w, 14, depth);
    r.draw('softBox', '#1b2f6a', { roughness: 0.54 });
    s.pop();
    s.push().translate(0, -5.2, depth * 0.5 + 1.2).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#ffe49c', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(sSide * 8.4, -4.6, depth * 0.5 + 1.1).rotateZ(sSide * -0.26).scale(sSide * 4.8, 2.4, 1.1);
      r.draw('wing', '#ffe8b0', { roughness: 0.22, emissive: 0.56 });
      s.pop();
    }
    // Draped sapphire-velvet stage valance swags along the front apron
    for (const vx of [-p.w * 0.24, p.w * 0.24]) {
      s.push().translate(vx, -9.5, depth * 0.5 - 1).rotateZ(Math.PI).scale(p.w * 0.23, 6.8, 3.2);
      r.draw('arch', '#294894', { roughness: 0.42, rim: 0.4 });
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
    const groundCol = parseHexColor(theme.ground, [0.09, 0.13, 0.28]);
    const edgeCol = parseHexColor(theme.edge, [0.46, 0.62, 0.92]);
    const flowerPalette = ['#ffb8c9', '#ffe394', '#b8dcff', '#ffd0a8'];
    const visLeft = Math.max(p.x, camLeft - 40);
    const visRight = Math.min(p.x + p.w, camRight + 40);
    const visW = Math.max(12, visRight - visLeft);
    const visCx = (visLeft + visRight) * 0.5;

    s.push().translate(visCx, cy - 3, -4).scale(visW, p.h, depth);
    r.draw('box', groundCol, { roughness: 0.72, rim: 0.24 });
    s.pop();
    s.push().translate(visCx, -p.y - 5.5, 0).scale(visW + 2, 11.5, depth + 6);
    r.draw('softBox', edgeCol, { roughness: 0.48, subsurface: 0.24, rim: 0.44 });
    s.pop();
    // v190.0.0: 有机黄金角错落地面花境与微缩路灯（彻底取代 168px 等距重复积木砖墙）
    const stride = 256;
    const firstSlot = Math.floor(visLeft / stride);
    const lastSlot = Math.ceil(visRight / stride);
    for (let slot = firstSlot; slot <= lastSlot; slot++) {
      const jitter = Math.sin(slot * 2.39996 + 0.7) * 62;
      const bx = slot * stride + jitter;
      if (bx < p.x + 42 || bx > p.x + p.w - 42 || bx < visLeft - 24 || bx > visRight + 24) continue;
      const motifKind = ((slot % 4) + 4) % 4;
      if (motifKind === 3) continue; // 留白呼吸段，避免视觉拥挤重复
      const sway = reduced ? 0 : Math.sin(t * 1.7 + slot * 1.3) * 0.65;
      const fz = (slot % 2 === 0) ? 23 : -21;
      if (motifKind === 0) {
        s.push().translate(bx, -p.y - 16, depth * 0.5 - 1.6).scale(46, 10, 4.2);
        r.draw('softBox', mixRgb(groundCol, edgeCol, 0.42), { roughness: 0.54 });
        s.pop();
        s.push().translate(bx + 14, -p.y + 5.2, fz).scale(1.4, 8.8, 1.4);
        r.draw('cylinder', '#24489e', { roughness: 0.38 });
        s.pop();
        s.push().translate(bx + 14, -p.y + 10.4, fz).scale(2.6);
        r.draw('lowSphere', '#ffd86b', { emissive: 0.88, roughness: 0.16 });
        s.pop();
      } else if (motifKind === 1) {
        for (const [dx, sc] of [[-7, 1.0], [6, 0.76]]) {
          s.push().translate(bx + dx + sway, -p.y + 4.8 * sc, fz).scale(2.8 * sc, 2.2 * sc, 2.8 * sc);
          r.draw('sphere', flowerPalette[Math.abs(slot + (dx > 0 ? 1 : 0)) % flowerPalette.length], { roughness: 0.28, emissive: 0.44 });
          s.pop();
        }
      } else {
        s.push().translate(bx, -p.y - 22, depth * 0.5 - 1.8).scale(32, 12, 3.8);
        r.draw('arch', mixRgb(groundCol, edgeCol, 0.38), { roughness: 0.52 });
        s.pop();
        s.push().translate(bx - 10 + sway * 0.6, -p.y + 5.4, -fz).scale(2.1, 5.2, 2.1);
        r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: 0.78 });
        s.pop();
      }
    }
    return;
  }

  const depth = 50;
  const isRoot = p.kind === 'root';
  const topCol = isRoot ? '#8ad2ff' : '#6ec4ff';
  const bodyCol = isRoot ? '#182858' : '#13204a';
  s.push().translate(cx, -p.y - p.h * 0.5, 0);
  s.push().scale(p.w, Math.max(12, p.h), depth);
  r.draw('softBox', bodyCol, { roughness: 0.56, rim: 0.34 });
  s.pop();
  s.push().translate(0, p.h * 0.5 - 3, 0).scale(p.w + 4, 7.2, depth + 4);
  r.draw('softBox', topCol, { roughness: 0.38, rim: 0.48 });
  s.pop();
  if (isRoot && p.w >= 80) {
    s.push().translate(-p.w * 0.28, p.h * 0.5 + 3.6, 15);
    s.push().scale(1.9, 4.8, 1.9);
    r.draw('cylinder', '#fff4e2', { roughness: 0.44 });
    s.pop();
    s.push().translate(0, 3.4, 0).scale(5.2, 3.6, 5.2);
    r.draw('mushroom', '#ff889e', { emissive: 0.46, roughness: 0.30 });
    s.pop();
    s.pop();
  } else if (!isRoot && p.w >= 70) {
    for (const side of [-1, 1]) {
      const bx = side * (p.w * 0.5 - 18);
      s.push().translate(bx, -p.h * 0.5 - 6, 0).rotateZ(side * 0.45).scale(5, 16, 12);
      r.draw('softBox', '#3c4e80', { roughness: 0.48 });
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
      s.push().translate(side * (p.w * 0.5 - 6.5), p.h * 0.5 + 1.8, depth * 0.5 - 2.2);
      draw3DPlatformBridgeNewelFinial(r, p, game, side, t, reduced);
      s.pop();
    }
    draw3DPlatformChapterMedallion(r, p, game, depth, t, reduced);
    s.push().translate(0, -p.h * 0.5 - 3.6, depth * 0.5 - 2.4);
    draw3DPlatformUnderdeckKeystoneLantern(r, p, game, depth, t, reduced);
    s.pop();
    draw3DPlatformUnderdeckTriquetrumPylons(r, p, game, depth, t, reduced);
    draw3DPlatformDeckEdgeTorquetumPylons(r, p, game, depth, t, reduced);
    draw3DPlatformRearBalustradeCollimatorPylons(r, p, game, depth, t, reduced);
    draw3DPlatformMidFlankScintillometerPylons(r, p, game, depth, t, reduced);
  }
  if (Number.isFinite(p.ax) || Number.isFinite(p.ay) || (Array.isArray(game?.movers) && game.movers.includes(p))) {
    for (const side of [-1, 1]) {
      s.push().translate(side * (p.w * 0.5 + 4.8), 1.2, 0);
      draw3DMoverPlatformProwFigurehead(r, p, game, side, t, reduced);
      s.pop();
    }
  }
  s.pop();
}

/** draw3DMushroom：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DMushroom(r, pad, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const squash = pad.boing > 0 ? Math.sin(pad.boing * 14) * 0.18 : (reduced ? 0 : Math.sin(t * 1.3) * 0.024);
  const mx = pad.x + pad.w * 0.5;
  const s = r.stack;
  r.drawShadow?.(mx, -pad.y + 0.6, 0, pad.w * 0.54, 22, 0.36);

  s.push().translate(mx, -pad.y, 0).scale(1 + squash, 1 - squash, 1 + squash);
  // v129.0.0: Dark-Velvet Contrast Moat + Bounce-Spore Golden Burst Ring + Fairy-Ring Disc
  s.push().translate(0, 0.5, 0).scale(25.0, 0.55, 25.0);
  r.draw('cylinder', '#090e1c', { alpha: 0.52, roughness: 0.92, depthWrite: false });
  s.pop();
  if (pad.boing > 0 && !reduced) {
    const sporeR = 24 + (1 - clamp(pad.boing, 0, 1)) * 14;
    s.push().translate(0, 12 + (1 - clamp(pad.boing, 0, 1)) * 18, 0).rotateX(Math.PI * 0.5).scale(sporeR, sporeR, 1.3);
    r.draw('thinTorus', '#ffe688', { alpha: clamp(pad.boing, 0, 1) * 0.82, emissive: 0.96, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.8).scale(22.8, 22.8, 1.2);
  r.draw('ringedDisc', '#ffd2e4', { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.5, 0).rotateX(Math.PI * 0.5).scale(24.2, 24.2, 1.0);
  r.draw('thinTorus', '#9ecfff', { alpha: 0.56, emissive: 0.84, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.4, 0).scale(18.5, 2.6, 18.5);
  r.draw('torus', '#e8a45c', { roughness: 0.44, subsurface: 0.36 });
  s.pop();
  s.push().translate(0, 21, 0).scale(14.8, 42, 14.8);
  r.draw('taperCyl', '#fff4e4', { roughness: 0.46, subsurface: 0.46 });
  s.pop();
  s.push().translate(0, 4.2, 15.2);
  draw3DMushroomBaseRootCollar(r, game, pad.boing, t, reduced);
  s.pop();
  draw3DMushroomBaseFlankSextantPylons(r, pad, game, t, reduced);
  for (const side of [-1, 1]) {
    s.push().translate(side * 4.4, 24, 13.6).scale(1.8, 2.3, 1.0);
    r.draw('lowSphere', '#1c2d64', { roughness: 0.2 });
    s.pop();
    s.push().translate(side * 7.2, 21.5, 12.8).scale(2.4, 1.4, 0.9);
    r.draw('lowSphere', '#ff94a8', { alpha: 0.65, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 19.8, 13.9).rotateZ(Math.PI).scale(2.3, 1.1, 0.9);
  r.draw('arch', '#a83852', { roughness: 0.35 });
  s.pop();
  s.push().translate(0, 13.8, 13.8);
  draw3DMushroomStemBowtie(r, game, pad.boing, t, reduced);
  s.pop();
  draw3DMushroomStemFlankSporeSpurs(r, pad, game, t, reduced);
  s.push().translate(0, 38.5, 0).scale(pad.w * 0.44, 4.2, pad.w * 0.40);
  r.draw('cylinder', '#fff6e8', { roughness: 0.42 });
  s.pop();
  draw3DMushroomCapRimEclipticPylons(r, pad, game, t, reduced);
  draw3DMushroomCollarRimDioptraPylons(r, pad, game, t, reduced);
  // Sunset-coral polka-dot bounce cap with crisp golden-cream rim
  s.push().translate(0, 44, 0).scale(pad.w * 0.56, 44, pad.w * 0.52);
  r.draw('mushroom', game?.chapterIndex === 1 ? '#ff7894' : '#ff8668', {
    roughness: 0.34,
    subsurface: 0.50,
    rim: 0.54,
    rimColor: '#fff4e2',
  });
  s.pop();
  for (const [sx, sy, sz, sr] of [[-18, 50, 15, 6.4], [3, 60, 11, 5.8], [19, 49, 13, 6.6], [-8, 57, -12, 5.4], [14, 53, -11, 5.6]]) {
    s.push().translate(sx, sy, sz).scale(sr, sr * 0.66, sr);
    r.draw('lowSphere', '#fff7ea', { roughness: 0.30, emissive: 0.24 });
    s.pop();
  }
  draw3DMushroomChapterCrown(r, pad, game, t, reduced);
  draw3DMushroomCapCrestFlankSpectrophotometerPylons(r, pad, game, t, reduced);
  draw3DMushroomCapRimFlankDiaphanometerPylons(r, pad, game, t, reduced);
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
        r.draw('twistedRibbon', side < 0 ? '#ffd6e6' : '#a8d6ff', { alpha: boingU * 0.66, emissive: 0.92, doubleSided: true, depthWrite: false });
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
  draw3DMushroomCapBrimChimeDrops(r, pad, game, t, reduced);
  s.push().translate(0, 34.2, 0);
  draw3DMushroomStemNeckGirdleCharm(r, pad, game, t, reduced);
  s.pop();
  draw3DMushroomBaseFlankParallacticonPylons(r, pad, game, t, reduced);
  draw3DMushroomStemMidriffHelioscopePylons(r, pad, game, t, reduced);
  s.pop();
}

/** draw3DPlateAndSemaphore：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DPlateAndSemaphore(r, plate, game) {
  const pressed = Boolean(game?.plateState?.get?.(plate.id));
  const latched = Boolean(game?.lanterns?.[0]?.lit);
  const active = pressed || latched;
  const s = r.stack;
  const cx = plate.x + plate.w * 0.5;
  const sink = pressed ? 3.2 : 0;
  const glowCol = latched ? '#f5d48c' : pressed ? '#9ed0ff' : '#c7ab7c';

  s.push().translate(cx, -plate.y + 3, 0);
  // v130.0.0: Dark-Velvet Contrast Cushion + Warm Brass Rim under Puzzle Pressure Plate
  s.push().translate(0, -2.4, 0).scale((plate.w + 18) * 0.5, 0.5, 22);
  r.draw('cylinder', '#090e1c', { alpha: 0.54, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, -2.0, 0).rotateX(Math.PI * 0.5).scale((plate.w + 14) * 0.5, 20, 1.1);
  r.draw('thinTorus', active ? '#ffe89c' : '#f2cf88', { alpha: active ? 0.84 : 0.54, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().scale(plate.w + 8, 6, 36);
  r.draw('softBox', '#182c68', { roughness: 0.46, rim: 0.44 });
  s.pop();
  s.push().translate(0, 5.5 - sink, 0).scale(plate.w, 7, 30);
  r.draw('softBox', active ? '#96ccff' : '#d6b27e', { roughness: 0.28, rim: 0.45 });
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
  draw3DPlateChapterBeacon(r, plate, game, active, sink);
  draw3DPlateFlankAzimuthPylons(r, plate, game, active, sink);
  const plateT = game?.options?.reducedMotion ? 0 : finite(game?.time, 0);
  const plateRed = Boolean(game?.options?.reducedMotion);
  s.push().translate(0, 0.8, 18.4);
  draw3DPlateFrontPlinthRelief(r, game, active, plateT, plateRed);
  s.pop();
  draw3DPlateThresholdFlankChimePosts(r, plate, game, active, plateT, plateRed);
  draw3DPlateRearCornerPendulumStanchions(r, plate, game, active, plateT, plateRed);
  draw3DPlateFrontCornerPolarimeterPylons(r, plate, game, active, plateT, plateRed);
  draw3DPlateFrontStepCosmolabePylons(r, plate, game, active, plateT, plateRed);
  draw3DPlateRearStepPhotoheliographPylons(r, plate, game, active, plateT, plateRed);
  draw3DPlateSideRimGoniometerPylons(r, plate, game, active, plateT, plateRed);
  draw3DPlateMidStepFlankDrosometerPylons(r, plate, game, active, plateT, plateRed);
  s.pop();

  if (game?.mode === 'story' && game?.chapterIndex === 0) {
    const gate = game.level?.barriers?.find(g => g.plateId === plate.id);
    if (gate) {
      const amount = finite(game.stationSignal?.amount, active ? 1 : 0);
      const sx = gate.x + 11, sy = -(plate.y - 52);
      s.push().translate(sx, -(plate.y - 27), -8).scale(3.5, 54, 3.5);
      r.draw('cylinder', '#243e88', { roughness: 0.38, rim: 0.46 });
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
      r.draw('cylinder', '#6476a8', { roughness: 0.32 });
      s.pop();
      s.push().translate(0, 0, 3.4).scale(4.2, 4.2, 2.0);
      r.draw('sphere', active ? '#96d0ff' : '#f08b6c', { emissive: 0.90, roughness: 0.14 });
      s.pop();
      s.push().rotateZ(amount * Math.PI * 0.5).translate(13, 0, 2);
      s.push().scale(28, 7.5, 3.2);
      r.draw('softBox', glowCol, { roughness: 0.28, emissive: active ? 0.58 : 0.08 });
      s.pop();
      if (active) {
        s.push().translate(15.5, 0, 1.2).scale(5.2, 5.2, 1.1);
        r.draw('ringedDisc', '#a4d8ff', { alpha: 0.52, emissive: 0.90, doubleSided: true, depthWrite: false });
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

/** draw3DCheckpoint：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DCheckpoint(r, cp, game, time = 0) {
  const active = cp.x === game?.checkpoint?.x;
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const lightHex = game?.level?.theme?.light || '#f2cf8d';
  const s = r.stack;
  if (active && typeof r.drawHalo === 'function') {
    r.drawHalo(cp.x, -(cp.y - 48), -12, 56, 56, lightHex, 0.40);
  }
  // Cozy Storybook Birdhouse Lantern Waystone with Dark-Velvet Contrast Moat & Golden Waystone Rim!
  s.push().translate(cp.x, -cp.y, -10);
  s.push().translate(0, 0.5, 0).scale(21.5, 0.55, 21.5);
  r.draw('cylinder', '#090e1c', { alpha: 0.52, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.0, 0).rotateX(Math.PI * 0.5).scale(19.5, 19.5, 1.2);
  r.draw('thinTorus', active ? '#fff0a8' : '#ffd878', { alpha: active ? 0.84 : 0.52, emissive: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.5, 0).scale(12.5, 7, 12.5);
  r.draw('cylinder', '#cce4ff', { roughness: 0.36, emissive: 0.24 });
  s.pop();
  s.push().translate(0, 22, 0).scale(4.6, 38, 4.6);
  r.draw('cylinder', '#fffbf2', { roughness: 0.32, emissive: 0.40, rim: 0.85, rimColor: '#ffffff' });
  s.pop();
  s.push().translate(0, 24.5, 4.9);
  draw3DCheckpointWaystonePlaque(r, game, active, t, reduced);
  s.pop();
  s.push().translate(0, 14.5, 0);
  draw3DCheckpointPillarCompassGirdle(r, game, active, t, reduced);
  s.pop();
  s.push().translate(0, 3.8, 0);
  draw3DCheckpointBaseSundialCompass(r, game, active, t, reduced);
  s.pop();
  draw3DCheckpointPlinthFlankChronographPillars(r, game, active, t, reduced);
  s.push().translate(0, 46, 0).scale(15.5, 22.5, 15.5);
  r.draw('softBox', active ? '#fffaf0' : '#fff4e0', { alpha: 0.98, emissive: active ? 0.84 : 0.44, roughness: 0.26, rim: 0.90, rimColor: '#ffffff' });
  s.pop();
  s.push().translate(0, 47.5, 8.2).scale(3.8, 4.4, 1.2);
  r.draw('sphere', active ? '#fff8da' : '#ffe8b8', { emissive: active ? 0.95 : 0.36 });
  s.pop();
  s.push().translate(0, 41.2, 10.2).rotateX(Math.PI / 2).scale(1.2, 5.2, 1.2);
  r.draw('cylinder', '#c29c72', { roughness: 0.42 });
  s.pop();
  s.push().translate(0, 39.8, 12.8).scale(1.15, 0.95, 1.15);
  r.draw('bellDome', active ? '#f6d588' : '#9ab4e0', { roughness: 0.20, emissive: active ? 0.68 : 0.14 });
  s.pop();
  s.push().translate(0, 41.9, 13.0).scale(0.92);
  r.draw('star3d', active ? '#fff4be' : '#bad2f8', { emissive: active ? 0.88 : 0.16 });
  s.pop();
  s.push().translate(0, 62, 0).scale(21.5, 13.5, 21.5);
  r.draw('gableRoof', active ? '#ff2e55' : '#ff6b88', { roughness: 0.30, emissive: active ? 0.52 : 0.32, rim: 0.86, rimColor: '#ffffff' });
  s.pop();
  s.push().translate(0, 72.5, 0).scale(active ? 4.6 : 3.2);
  r.draw('star3d', active ? '#fff2b8' : '#9eb8e4', { emissive: active ? 0.92 : 0.16 });
  s.pop();
  draw3DCheckpointChapterFinial(r, game, active, t, reduced);
  for (const eSide of [-1, 1]) {
    s.push().translate(eSide * 10.6, 53.6, 4.6);
    draw3DCheckpointEavesBellCharm(r, game, active, eSide, t, reduced);
    s.pop();
  }
  draw3DCheckpointCabinFlankHarpBrackets(r, game, active, t, reduced);
  draw3DCheckpointRoofOctantPylons(r, game, active, t, reduced);
  draw3DCheckpointCabinSillEquatoriumPylons(r, game, active, t, reduced);
  draw3DCheckpointRidgeFlankBlinkComparatorPylons(r, game, active, t, reduced);
  draw3DCheckpointEaveCornerHeliomicrometerPylons(r, game, active, t, reduced);
  if (!active) {
    s.push().translate(0, 69.8, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.9);
    r.draw('crescent3d', '#c8dcfa', { roughness: 0.28, emissive: 0.18 });
    s.pop();
    s.push().translate(10.2, 55.0, 4.2).scale(2.6, 3.2, 2.6);
    r.draw('bellDome', '#c9b68a', { roughness: 0.28, emissive: 0.16 });
    s.pop();
    const bodyDist = game?.body ? Math.hypot(finite(cp.x) - finite(game.body.x, -9999), finite(cp.y) - finite(game.body.y, -9999)) : Infinity;
    if (bodyDist < 165) {
      const prox = clamp(1 - bodyDist / 165, 0.18, 1);
      const pulse = reduced ? 1 : 0.92 + Math.sin(t * 4.2) * 0.10;
      s.push().translate(0, 1.4, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 0.75).scale(19.5 * pulse, 19.5 * pulse, 1.3);
      r.draw('ringedDisc', '#ffd86b', { alpha: 0.22 + prox * 0.28, emissive: 0.86, aniso: 0.90, depthWrite: false });
      s.pop();
      for (const side of [-1, 1]) {
        const lift = reduced ? 0.45 : ((t * 0.7 + (side > 0 ? 0.5 : 0)) % 1);
        s.push().translate(side * 12.6, 18 + lift * 36, 6.4).scale((1.35 - lift * 0.45) * (0.75 + prox * 0.35));
        r.draw('star3d', side > 0 ? '#fffaf0' : '#ff5c82', { alpha: (1 - lift * 0.65) * (0.45 + prox * 0.45), emissive: 0.92, depthWrite: false });
        s.pop();
      }
    }
  }
  if (active) {
    s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.3 : t * 0.9).scale(22, 22, 1.6);
    r.draw('ringedDisc', lightHex, { alpha: 0.42, emissive: 0.86, aniso: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.6, 0).rotateX(Math.PI * 0.5).scale(24.5, 24.5, 1.2);
    r.draw('thinTorus', '#b2dcff', { alpha: 0.64, emissive: 0.88, depthWrite: false });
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
        r.draw('twistedRibbon', side < 0 ? '#ffe8a4' : '#a2d4ff', { alpha: 0.52, emissive: 0.88, doubleSided: true, depthWrite: false });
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
      r.draw('star3d', fk === 0 ? '#a8d6ff' : '#ffe8a2', { alpha: 0.88, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().translate(0, -2.1, 0).scale(1.15, 0.95, 1.15);
      r.draw('bellDome', '#e6f2ff', { alpha: 0.84, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.6, 0).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.82, emissive: 0.90, depthWrite: false });
      s.pop();
      s.pop();
    }
  }
  s.push().translate(0, 28.5, 4.2);
  draw3DCheckpointPostMidriffSignboard(r, game, active, t, reduced);
  s.pop();
  draw3DCheckpointPlinthFlankScaphePylons(r, game, active, t, reduced);
  draw3DCheckpointMidriffFlankPyrheliometerPylons(r, game, active, t, reduced);
  s.pop();
}

/** draw3DLantern：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DLantern(r, lamp, index, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const y = lamp.y + (reduced ? 0 : Math.sin(t * 1.2 + index) * 4);
  const sway = reduced ? 0 : Math.sin(t * 0.9 + index) * 0.05;
  const lit = Boolean(lamp.lit);
  const nearSoul = !lit && game?.form === 'soul' && Boolean(game?.soul) && Math.hypot(lamp.x - game.soul.x, lamp.y - game.soul.y) <= DREAM_PHYSICS.pulseRadius;
  const lightHex = game?.level?.theme?.light || '#f7d794';
  const spiritHex = game?.level?.theme?.spirit || '#98ceff';
  const glassCol = lit ? '#ffe6a8' : nearSoul ? '#fff0ba' : '#88c4ff';
  const s = r.stack;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(lamp.x, -y, -4, lit ? 96 : nearSoul ? 84 : 64, lit ? 96 : nearSoul ? 84 : 64, lit || nearSoul ? lightHex : '#ffe8a8', lit ? 0.52 : nearSoul ? 0.46 : 0.32);
  }

  // v139.0.0: Soul-Lantern Proximity Resonance Halo when Shiguang enters pulse range
  if (nearSoul) {
    s.push().translate(lamp.x, -y, 0).rotateX(Math.PI * 0.42).rotateZ(reduced ? 0.25 : t * 1.6).scale(29.5, 29.5, 1.6);
    r.draw('ringedDisc', '#ffd86b', { alpha: 0.52, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(lamp.x, -y, 0).rotateX(Math.PI * 0.42).rotateZ(reduced ? -0.25 : -t * 1.9).scale(32.0, 32.0, 1.4);
    r.draw('thinTorus', '#fff6d8', { alpha: 0.78, emissive: 0.96, depthWrite: false });
    s.pop();
    for (let rk = 0; rk < 2; rk++) {
      const ra = (reduced ? 0.4 : t * 2.6) + rk * Math.PI;
      s.push().translate(lamp.x + Math.cos(ra) * 28, -y + Math.sin(ra * 2) * 5, Math.sin(ra) * 18).rotateY(ra).scale(2.25);
      r.draw('star3d', '#ffe89c', { alpha: 0.92, emissive: 0.98, depthWrite: false });
      s.pop();
    }
  }

  // v148.0.0: Illuminated Golden Starlight Benediction Crown synced with chapter lamp amounts
  const chLightAmt = [game?.theatreLight, game?.libraryLight, game?.coastLight, game?.postLight]
    .map(group => group?.amounts?.[index])
    .find(val => Number.isFinite(val));
  const litAmt = clamp(Number.isFinite(chLightAmt) ? Math.max(lit ? 1 : 0, chLightAmt) : (lit ? 1 : 0), 0, 1);
  if (litAmt > 0.05) {
    s.push().translate(lamp.x, -(y - 46), 0).scale(litAmt, litAmt, litAmt);
    s.push().rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.2 : t * 1.15).scale(21.5, 21.5, 1.2);
    r.draw('ringedDisc', '#ffd86b', { alpha: 0.46 * litAmt, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    for (const cSide of [-1, 1]) {
      const cFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 2.8 + index) * 0.10;
      s.push().translate(cSide * 12.2, 2.2, 0.8).rotateZ(cSide * -cFlap).scale(cSide * 5.4, 2.6, 1.1);
      r.draw('wing', '#fffaf0', { alpha: 0.90 * litAmt, emissive: 0.88, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 6.4, 1.2).rotateZ(reduced ? 0.2 : t * 2.2).scale(2.5);
    r.draw('star3d', '#fffaf0', { alpha: 0.96 * litAmt, emissive: 0.98, depthWrite: false });
    s.pop();
    s.pop();
  }

  // Brass suspension ring & chain
  s.push().translate(lamp.x, -(y - 36), 0).scale(3.8, 3.8, 1.8);
  r.draw('thinTorus', '#e4ca90', { roughness: 0.20 });
  s.pop();
  s.push().translate(lamp.x, -(y - 66), 0).scale(1.4, 56, 1.4);
  r.draw('cylinder', '#687aa8', { roughness: 0.35 });
  s.pop();
  s.push().translate(lamp.x, -(y - 50), 1.6);
  draw3DLanternChainSuspensionSwivel(r, index, game, lit, nearSoul, t, reduced);
  s.pop();
  s.push().translate(lamp.x, -(y - 34), 2.0);
  draw3DLanternCupolaArmillaryPylons(r, game, lit, nearSoul, t, reduced);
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
  r.draw('thinTorus', lit || nearSoul ? '#ffe8a4' : '#8ec6f8', { alpha: 0.68, emissive: lit || nearSoul ? 0.88 : 0.42, depthWrite: false });
  s.pop();
  for (const lSide of [-1, 1]) {
    s.push().translate(lSide * 19.6, 18.8, 0).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', lit || nearSoul ? '#ffd86b' : '#88b2ec', { roughness: 0.18, emissive: lit || nearSoul ? 0.76 : 0.22 });
    s.pop();
    s.push().translate(lSide * 19.6, 16.4, 0);
    draw3DLanternEaveCornerBell(r, game, lit, nearSoul, lSide, t, reduced);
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
  draw3DLanternChapterFinial(r, index, game, lit, nearSoul, t, reduced);
  draw3DLanternCupolaShoulderShells(r, game, lit, nearSoul, t, reduced);
  draw3DLanternUpperEaveSpectroheliographPylons(r, game, lit, nearSoul, t, reduced);
  draw3DLanternLowerEavePyrgeometerPylons(r, game, lit, nearSoul, t, reduced);
  s.push().translate(0, -24.0, 0).scale(18.2, 5.2, 18.2);
  r.draw('cylinder', '#cbb27e', { roughness: 0.24 });
  s.pop();
  s.push().translate(0, -21.6, 0).scale(19.2, 1.5, 19.2);
  r.draw('torus', '#ecd298', { roughness: 0.20 });
  s.pop();
  draw3DLanternLowerRimWingedDrops(r, game, lit, nearSoul, t, reduced);
  draw3DLanternLowerRimCompassDrops(r, game, lit, nearSoul, t, reduced);
  draw3DLanternLowerGalleryTellurionPylons(r, game, lit, nearSoul, t, reduced);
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
    r.draw('wing', lit || nearSoul ? '#fff6de' : '#cfe4ff', { roughness: 0.20, emissive: lit || nearSoul ? 0.72 : 0.20 });
    s.pop();
  }
  s.push().scale(2.5, 9.6, 2.5);
  r.draw('taperCyl', '#ce5b68', { roughness: 0.44, rim: 0.35 });
  s.pop();
  s.push().translate(0, -2.5, 0).scale(2.2, 8.4, 1.8);
  r.draw('twistedRibbon', '#f07884', { roughness: 0.36, emissive: lit ? 0.28 : 0.08 });
  s.pop();
  s.push().translate(0, -8.2, 0).rotateY(reduced ? 0.2 : t * 2.1 + index).scale(1.85);
  r.draw('star3d', lit ? '#ffe898' : '#96caf8', { emissive: lit ? 0.90 : 0.28 });
  s.pop();
  s.pop();

  // Inner Flickering Crystal-Flame, Lit Poem-Verse Rising Sparks & Spirit-Rune Ring
  if (lit && !reduced) {
    for (let sp = 0; sp < 2; sp++) {
      const pu = (t * 0.65 + sp * 0.5 + index * 0.2) % 1;
      const pa = t * 2.4 + sp * Math.PI;
      s.push().translate(Math.cos(pa) * (8 + pu * 6), 28 + pu * 24, Math.sin(pa) * (8 + pu * 6)).rotateZ(pa).scale((1 - pu * 0.45) * 2.05);
      r.draw('star3d', '#fff4be', { alpha: (1 - pu) * 0.90, emissive: 0.96, depthWrite: false });
      s.pop();
    }
  }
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
    r.draw('ringedDisc', '#b2dcff', { alpha: 0.38, emissive: 0.90, doubleSided: true, depthWrite: false });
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
  draw3DLanternCageMidriffAstrolabeGirdle(r, index, game, lit, nearSoul, t, reduced);
  draw3DLanternMidriffFlankActinometerPylons(r, index, game, lit, nearSoul, t, reduced);
  s.push().translate(0, -24.6, 0);
  draw3DLanternBaseAstrolabeCradle(r, index, game, lit, nearSoul, t, reduced);
  s.pop();
  draw3DLanternBaseFlankHorologiumPylons(r, index, game, lit, nearSoul, t, reduced);
  s.push().translate(0, -28.5, 0);
  draw3DLanternSealIndexPendant(r, index, lit, nearSoul, t, reduced);
  s.pop();
  s.pop();
}

/** draw3DFestivalGift：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DFestivalGift(r, m, index, game, time) {
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const id = game?.festivalId || 'christmas';
  const th = game?.level?.theme || {};
  const bob = reduced ? 0 : Math.sin(t * 2.0 + m.x) * 4.8;
  const spin = reduced ? 0.28 : t * 0.85 + index;
  const s = r.stack;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(m.x, -(m.y + bob), 2, 46, 46, '#ffe89c', 0.44);
  }
  // v130.0.0: Dark-Velvet Contrast Cushion + Radiant Golden Ribbon Ring under every 3D Festival Gift
  s.push().translate(m.x, -(m.y + bob) - 14.2, 10).scale(18.2, 0.55, 18.2);
  r.draw('cylinder', '#090e1c', { alpha: 0.52, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob) - 13.5, 10).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : -t * 1.2).scale(17.2, 17.2, 1.2);
  r.draw('ringedDisc', '#ffe8a6', { alpha: 0.46, emissive: 0.92, aniso: 0.96, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob) + 16.5, 10).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.2 : t * 1.5).scale(11.8, 11.8, 0.95);
  r.draw('thinTorus', '#ffd0e4', { alpha: 0.66, emissive: 0.88, depthWrite: false });
  s.pop();
  for (const gSide of [-1, 1]) {
    s.push().translate(m.x + gSide * 13.8, -(m.y + bob) + 9.5, 10).scale(1.45, 1.15, 1.45);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
    s.pop();
  }
  s.push().translate(m.x, -(m.y + bob) - 13.2, 10);
  draw3DCollectibleHaloFlankEars(r, game, t, reduced);
  s.pop();
  s.push().translate(m.x, -(m.y + bob) - 13.2, 10);
  draw3DFestivalGiftBasePlanispherePylons(r, game, t, reduced);
  s.pop();
  s.push().translate(m.x, -(m.y + bob), 10).rotateY(spin).rotateZ(reduced ? 0.08 : Math.sin(t + index) * 0.08);
  if (id === 'halloween') {
    for (let k = 0; k < 3; k++) {
      s.push().rotateY((k * Math.PI) / 3).scale(11.6, 9.2, 8.8);
      r.draw('sphere', '#f09e54', { roughness: 0.38, emissive: 0.24 });
      s.pop();
    }
    s.push().translate(0, 7.2, 0).scale(8.8, 7.5, 2.0);
    r.draw('arch', '#224298', { roughness: 0.36, emissive: 0.24, rim: 0.64, rimColor: '#9ecfff' });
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
      r.draw('wing', '#9ecfff', { roughness: 0.28, emissive: 0.44 });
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
    r.draw('cone', '#e8a45c', { roughness: 0.42, subsurface: 0.34 });
    s.pop();
    s.push().translate(0, -2, 0).scale(12.6, 2.6, 12.6);
    r.draw('torus', '#f2dda8', { roughness: 0.32 });
    s.pop();
    s.push().translate(0, -5.2, 6.8).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f5d282', { roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 7.8, 4.2, 0.6).rotateZ(side * -0.30).scale(side * 5.0, 2.6, 1.4);
      r.draw('wing', '#ffd694', { emissive: 0.42, roughness: 0.24 });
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
  draw3DFestivalGiftSlotFinial(r, id, index, t, reduced);
  s.push().translate(0, -9.6, 0);
  draw3DFestivalGiftBaseDoilyPlinth(r, id, index, t, reduced);
  s.pop();
  s.push().translate(9.2, -5.8, 10.6);
  draw3DFestivalGiftLuggageTag(r, id, index, t, reduced);
  s.pop();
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
    r.draw('star3d', k === 0 ? '#fff0be' : (th.spirit || '#98ceff'), { alpha: 0.86, emissive: 0.94, depthWrite: false });
    s.pop();
    s.pop();
  }
  s.pop();
}

/** draw3DMemory：执行当前视图或图元节点的纯表现层绘制渲染。 */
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
    r.drawHalo(m.x, -(m.y + bob), 2, isSeed ? 48 : 42, isSeed ? 48 : 42, isSeed ? '#ffd898' : '#ffe89c', 0.42);
  }
  s.push().translate(m.x, -(m.y + bob), 0.9).scale(isSeed ? 16.5 : 14.5, isSeed ? 16.5 : 14.5, 0.5);
  r.draw('cylinder', '#090e1c', { alpha: 0.50, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob), 1.5).scale(isSeed ? 15.5 : 13.5, isSeed ? 15.5 : 13.5, 1.1);
  r.draw('thinTorus', '#fff2b8', { alpha: 0.74, emissive: 0.94, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob) - 11.8, 4.0);
  draw3DCollectibleHaloFlankEars(r, game, t, reduced);
  s.pop();
  s.push().translate(m.x, -(m.y + bob) + 12.2, 3.6);
  draw3DMemoryBaseMeridianPylons(r, game, t, reduced);
  s.pop();
  s.push().translate(m.x, -(m.y + bob), 3.4);
  draw3DMemoryFlankAnalemmaPylons(r, game, t, reduced);
  s.pop();
  s.push().translate(m.x, -(m.y + bob) + 14.6, 3.8);
  draw3DMemoryCrownFlankMicrodensitometerPylons(r, game, t, reduced);
  s.pop();
  s.push().translate(m.x, -(m.y + bob) - 13.8, 3.6);
  draw3DMemoryBaseFlankCyanometerPylons(r, game, t, reduced);
  s.pop();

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
    r.draw('sphere', '#3c4c78', { roughness: 0.78 });
    s.pop();
    const seedPulse = reduced ? 1 : (1 + Math.sin(t * 3.0) * 0.06);
    s.push().translate(-4.6, 16.6, 0.4).scale(4.8 * seedPulse, 6.4 * seedPulse, 4.8 * seedPulse);
    r.draw('sphere', '#f0cf7e', { roughness: 0.24, emissive: 0.62, rim: 0.6 });
    s.pop();
    s.push().translate(2.4, -6.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.25).scale(16.5, 11.5, 1.2);
    r.draw('ringedDisc', '#ffdca0', { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-4.2, 21.8, 0.4).rotateZ(-0.18).scale(1.1, 5.8, 1.1);
    r.draw('cylinder', '#f6ba6c', { emissive: 0.48, roughness: 0.34 });
    s.pop();
    s.push().translate(-4.2, 25.4, 0.5).scale(1.45, 1.15, 1.45);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(-4.2, 26.6, 0.5).rotateZ(Math.PI * 0.5).scale(1.75, 1.75, 0.65);
    r.draw('crescent3d', '#e6f2ff', { roughness: 0.16, emissive: 0.82 });
    s.pop();
    s.push().translate(1.2, 10.6, 5.4).scale(1.9, 1.8, 1.9);
    r.draw('bellDome', '#f4cf7e', { roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(-4.4, 14.2, 4.6).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
    r.draw('crescent3d', '#ffe89c', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(-4.2 + lSide * 3.4, 24.4, 0.5).rotateZ(lSide * -0.58).scale(lSide * 4.4, 1.9, 2.6);
      r.draw('wing', '#ffd48c', { emissive: 0.58, roughness: 0.30, subsurface: 0.45 });
      s.pop();
    }
    for (let k = 0; k < 2; k++) {
      const oa = (reduced ? 0.5 : t * 2.2) + k * Math.PI;
      s.push().translate(-4.2 + Math.cos(oa) * 14.5, 19.5 + Math.sin(oa * 1.6) * 4.5, Math.sin(oa) * 10.5).scale(2.1);
      r.draw('star3d', k === 0 ? '#fff0b8' : '#a4d6ff', { alpha: 0.86, emissive: 0.94, depthWrite: false });
      s.pop();
    }
    s.push().translate(10.8, 3.2, 5.6);
    draw3DStoryMemoryBookmarkTag(r, game?.chapterIndex ?? 0, index, t, reduced);
    s.pop();
    s.pop();
    return;
  }

  s.push().translate(m.x, -(m.y + bob) - 12.5, 8).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : -t * 1.15).scale(15.2, 15.2, 1.2);
  r.draw('ringedDisc', isTicket ? '#ffe8a4' : '#a2d4ff', { alpha: 0.36, emissive: 0.85, aniso: 0.95, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + 12), 4).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.2 : -t * 1.1).scale(16.2, 16.2, 1.4);
  r.draw('thinTorus', '#ffe69c', { alpha: 0.58, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(m.x, -(m.y + bob), 8).rotateY(spin).rotateZ(reduced ? -0.08 : Math.sin(t + index) * 0.08);
  if (isTicket) {
    // Chapter 1 Signature Story Prop: Perforated Cream-Gold Railway Ticket with Emerald Locomotive Relief & Star-Punch!
    s.push().scale(25.5, 15.2, 2.6);
    r.draw('softBox', '#fae0a2', { roughness: 0.28, emissive: 0.36, rim: 0.52 });
    s.pop();
    s.push().translate(-2.4, 0, 1.45).scale(16.2, 10.0, 0.65);
    r.draw('box', '#2e467c', { roughness: 0.36 });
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
        s.push().translate(cx, cy, 1.52).scale(0.95, 0.78, 0.95);
        r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.62 });
        s.pop();
        s.push().translate(cx, cy, 1.72).scale(1.05);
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
    draw3DStoryMemoryCrest(r, game?.chapterIndex ?? 0, index, t, reduced);
  }
  s.push().translate(0, 8.8, 1.6);
  draw3DMemoryTopSuspensionClasp(r, game?.chapterIndex ?? 0, index, t, reduced);
  s.pop();
  s.push().translate(12.2, -6.8, 2.2);
  draw3DStoryMemoryBookmarkTag(r, game?.chapterIndex ?? 0, index, t, reduced);
  s.pop();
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
    r.draw('star3d', k === 0 ? (game?.level?.theme?.light || '#ffe6a8') : (game?.level?.theme?.spirit || '#98ceff'), { alpha: 0.84, emissive: 0.92, depthWrite: false });
    s.pop();
    s.pop();
  }
  s.pop();
}

/** draw3DHazard：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DHazard(r, h, time, reduced, game = null) {
  const s = r.stack;
  const frozen = h.frozen > 0;
  const t = reduced ? 0 : finite(time);
  const accent = frozen ? '#9cebf0' : '#ff5964';

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(h.px, -h.py, -2, h.r * 2.6, h.r * 2.6, accent, frozen ? 0.36 : 0.42);
  }
  // v131.0.0: High-Contrast Hazard Warning Rim so moving hazards never blend into dark backgrounds
  s.push().translate(h.px, -h.py, -1.5).rotateZ(t * 1.8).scale(h.r + 4.5, h.r + 4.5, 1.2);
  r.draw('thinTorus', frozen ? '#9ef8ff' : '#ff4d62', { alpha: 0.76, emissive: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(h.px, -h.py + h.r + 7.2, 2.0);
  draw3DHazardFrostSanctuaryHaloCrown(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py, 1.8);
  draw3DHazardHaloFlankNocturnalPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py - ((Number(h?.r) || 14) + 5.8), 2.2);
  draw3DHazardLowerRimSiderostatPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 5.8), 2.2);
  draw3DHazardUpperCrownNephoscopePylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 7.4), 2.4);
  draw3DHazardUpperRimSelenographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 9.0), 2.6);
  draw3DHazardHaloCrestAstromicrometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 10.6), 2.8);
  draw3DHazardZenithApexBarographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 12.2), 3.0);
  draw3DHazardSpireCrestAnemographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 13.8), 3.2);
  draw3DHazardCrownPeakHygrographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 15.4), 3.4);
  draw3DHazardHaloSummitThermographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 17.0), 3.6);
  draw3DHazardSpirePeakPluviographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 18.6), 3.8);
  draw3DHazardHaloCrestActinographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 20.2), 4.0);
  draw3DHazardSpireSummitSolarigraphPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 21.8), 4.2);
  draw3DHazardHaloCrestAlbedometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 23.4), 4.4);
  draw3DHazardSpirePeakPyranometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 25.0), 4.6);
  draw3DHazardSpireSummitCeilometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 26.6), 4.8);
  draw3DHazardSpirePeakTransmissometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 28.2), 5.0);
  draw3DHazardHaloCrestLuxmeterPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 29.8), 5.2);
  draw3DHazardSpirePeakOzonographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 31.4), 5.4);
  draw3DHazardSpireSummitAerosolmeterPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 33.0), 5.6);
  draw3DHazardSpirePeakPsychrometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 34.6), 5.8);
  draw3DHazardHaloCrestEvaporimeterPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 36.2), 6.0);
  draw3DHazardSpirePeakBarocyclonometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 37.8), 6.2);
  draw3DHazardSpireSummitElectrometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 39.4), 6.4);
  draw3DHazardSpirePeakKeraunographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 41.0), 6.6);
  draw3DHazardHaloCrestMeteorospectrographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 42.6), 6.8);
  draw3DHazardSpirePeakAuroragraphPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 44.2), 7.0);
  draw3DHazardSpireSummitMagnetometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 45.8), 7.2);
  draw3DHazardSpirePeakIonographPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 47.4), 7.4);
  draw3DHazardHaloCrestCoronameterPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 49.0), 7.6);
  draw3DHazardSpirePeakSpectropolarimeterPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 50.6), 7.8);
  draw3DHazardSpireSummitRefractometerPylons(r, h, game, frozen, t, reduced);
  s.pop();
  s.push().translate(h.px, -h.py + ((Number(h?.r) || 14) + 52.2), 8.0);
  draw3DHazardSpirePeakPyrheliographPylons(r, h, game, frozen, t, reduced);
  s.pop();

  if (h.kind === 'pendulum') {
    // Anchor Pivot + Brass Escapement Warning Ring, Chime Bell, Lunar Yoke & Warning Wings + Crimson Star
    s.push().translate(h.x, -h.y, -4).rotateX(Math.PI / 2).scale(11, 8, 11);
    r.draw('cylinder', '#7c94c4', { roughness: 0.35 });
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
    draw3DHazardChapterEscutcheon(r, h, game, frozen, t, reduced, true);

    const dx = h.px - h.x, dy = -(h.py - h.y);
    s.push().translate(h.x, -h.y, -2);
    const len = s.aimDownTo(dx, dy, 0);
    s.scale(2.6, len, 2.6);
    r.draw('limb', '#9cb4e0', { roughness: 0.30 });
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
    r.draw('cylinder', frozen ? '#74dcff' : '#e01e48', { roughness: 0.22, emissive: frozen ? 0.54 : 0.44, rim: 0.90, rimColor: '#ffffff' });
    s.pop();
    s.push().rotateX(Math.PI / 2).scale(h.r * 0.98, 14, h.r * 0.98);
    r.draw('thinTorus', frozen ? '#ffffff' : '#ffd84d', { roughness: 0.16, emissive: 0.86 });
    s.pop();

    for (let k = 0; k < 8; k++) {
      const sa = (k / 8) * TAU;
      s.push().rotateZ(sa).translate(0, h.r + 3.4, 0).scale(3.3, 8.0, 3.3);
      r.draw('cone', frozen ? '#e0f8ff' : (k % 2 === 0 ? '#ff2e55' : '#ffd84d'), {
        roughness: 0.20,
        emissive: frozen ? 0.68 : 0.62,
        rim: 0.84,
        rimColor: '#ffffff',
      });
      s.pop();
    }

    for (const zSide of [-1, 1]) {
      s.push().translate(0, 1.0, zSide * 6.8).rotateY(zSide > 0 ? 0 : Math.PI);
      s.push().scale(h.r * 0.52, h.r * 0.50, 4.2);
      r.draw('head', frozen ? '#f0fcff' : '#fffcf5', { roughness: 0.26, emissive: 0.48, rim: 0.88, rimColor: '#ffffff' });
      s.pop();
      for (const ex of [-1, 1]) {
        s.push().translate(ex * h.r * 0.19, 1.2, 3.6).scale(h.r * 0.13, h.r * 0.15, 1.6);
        r.draw('lowSphere', frozen ? '#38b8ff' : '#ff1e42', { emissive: 0.98 });
        s.pop();
      }
      s.push().translate(0, -h.r * 0.14, 3.7).scale(h.r * 0.08, h.r * 0.10, 1.2);
      r.draw('cone', '#18295c', { roughness: 0.5 });
      s.pop();
      for (const tx of [-1, 0, 1]) {
        s.push().translate(tx * h.r * 0.13, -h.r * 0.32, 3.3).scale(h.r * 0.085, h.r * 0.12, 1.3);
        r.draw('softBox', '#ffffff', { roughness: 0.22, emissive: 0.46 });
        s.pop();
      }
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * (h.r * 1.18), 2.4, 0).rotateZ(side * -0.32).scale(side * 4.8, 2.6, 1.4);
      r.draw('wing', frozen ? '#9cebf0' : '#ff8a96', { roughness: 0.22, emissive: 0.72 });
      s.pop();
      s.push().translate(side * (h.r * 1.05), -2.2, 2.0).rotateZ(side * 0.45).scale(3.4, 3.4, 1.2);
      r.draw('crescent3d', frozen ? '#bff8ff' : '#ffd278', { roughness: 0.18, emissive: 0.76 });
      s.pop();
    }
    s.pop();
  } else {
    // 3D Winged Cartoon Fuse-Bomb with High-Contrast Crimson-Berry Lacquer & Snow-Skull Badge
    const pulse = reduced || frozen ? 1 : (1 + Math.sin(t * 7.5) * 0.06);
    const flap = reduced || frozen ? 0.2 : Math.sin(t * 11) * 0.42;

    s.push().translate(h.px, -h.py, 4).rotateY(Math.sin(t * 2.1) * 0.28).rotateZ(Math.sin(t * 3.4) * 0.08);
    s.push().rotateX(Math.PI * 0.42).scale(h.r * 1.28, h.r * 1.28, h.r * 1.28);
    r.draw('thinTorus', accent, { alpha: 0.72, emissive: 0.90, depthWrite: false });
    s.pop();

    s.push().scale(h.r * 1.02 * pulse, h.r * 1.02 * pulse, h.r * 1.02 * pulse);
    r.draw('sphere', frozen ? '#74dcff' : '#d91e44', {
      roughness: 0.22,
      emissive: frozen ? 0.54 : 0.42,
      rim: 0.90,
      rimColor: '#ffffff',
    });
    s.pop();
    // Crisp gold/frost equator band around the winged cartoon bomb
    s.push().rotateX(Math.PI * 0.5).scale(h.r * 1.05 * pulse, h.r * 1.05 * pulse, 2.2);
    r.draw('thinTorus', frozen ? '#ffffff' : '#ffd84d', { roughness: 0.18, emissive: 0.86 });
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
    draw3DHazardChapterEscutcheon(r, h, game, frozen, t, reduced, false);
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
/** 在深渊断崖边缘绘制醒目的 3D 骷髅警示立牌，防止地形落差误判。 */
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
    // v131.0.0: Dark-Velvet Contrast Cushion under Abyss Pit-Warning Signpost
    s.push().translate(0, 0.5, 0).scale(13.2, 0.5, 13.2);
    r.draw('cylinder', '#090e1c', { alpha: 0.56, roughness: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.2, 0).rotateX(Math.PI / 2).scale(12.0, 12.0, 1.2);
    r.draw('ringedDisc', '#ff6b7a', { alpha: 0.66, emissive: 0.82, depthWrite: false });
    s.pop();
    s.push().translate(0, 14, 0).scale(2.4, 28, 2.4);
    r.draw('cylinder', '#fffbf2', { roughness: 0.32, emissive: 0.38, rim: 0.80, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, 2.2, 0);
    draw3DPitWarningPostPlinth(r, game, dir, t, reduced);
    s.pop();
    s.push().translate(0, 14.2, 2.55);
    draw3DPitWarningPostMidriffArrowSignet(r, game, dir, t, reduced);
    s.pop();
    s.push().translate(0, 29, 0).scale(18, 14, 4.2);
    r.draw('softBox', '#ff2e55', { roughness: 0.28, emissive: 0.44, rim: 0.85, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, 38.2, 0).scale(21.2, 5.2, 6.2);
    r.draw('gableRoof', '#c91c42', { roughness: 0.32, emissive: 0.32, rim: 0.72, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(0, 42.4, 1.2).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.2);
    r.draw('crescent3d', '#ffe498', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 44.2, 1.6).rotateZ(reduced ? 0.2 : t * 2.2).scale(2.1);
    r.draw('star3d', '#fff4c2', { roughness: 0.14, emissive: 0.94 });
    s.pop();
    draw3DPitWarningChapterBadge(r, game, dir, t, reduced);
    draw3DPitWarningSignboardLowerHourglassDrops(r, game, dir, t, reduced);
    draw3DPitWarningRoofEquinoxPylons(r, game, dir, t, reduced);
    draw3DPitWarningPlinthFlankHeliostatPylons(r, game, dir, t, reduced);
    draw3DPitWarningRidgeFlankRadiometerPylons(r, game, dir, t, reduced);
    draw3DPitWarningLowerEaveKoniscopePylons(r, game, dir, t, reduced);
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
      r.draw('lowSphere', '#18295c', { roughness: 0.2 });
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
/** 当 3D 舞台关闭时回退绘制高对比度 2D 尖刺流星锤与引信炸弹机关。 */
export function drawCute2DHazard(c, h, time = 0, reduced = false) {
  if (!c || !h) return;
  const frozen = h.frozen > 0;
  const t = reduced ? 0 : finite(time);
  c.save();
  if (h.kind === 'pendulum') {
    c.strokeStyle = '#9cb4e0';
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
      c.fillStyle = frozen ? '#e0f8ff' : (k % 2 === 0 ? '#ff2e55' : '#ffd84d');
      c.beginPath();
      c.moveTo(-3.5, -h.r + 1);
      c.lineTo(0, -h.r - 7.5);
      c.lineTo(3.5, -h.r + 1);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.fillStyle = frozen ? '#74dcff' : '#e01e48';
    c.strokeStyle = frozen ? '#ffffff' : '#ffd84d';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(0, 0, h.r, 0, TAU);
    c.fill();
    c.stroke();

    c.fillStyle = '#fffcf5';
    c.beginPath();
    c.arc(0, -1.5, h.r * 0.46, 0, TAU);
    c.fill();
    c.fillRect(-h.r * 0.24, 1.5, h.r * 0.48, h.r * 0.28);
    c.fillStyle = frozen ? '#38b8ff' : '#ff1e42';
    c.beginPath();
    c.arc(-h.r * 0.17, -1.5, 2.5, 0, TAU);
    c.arc(h.r * 0.17, -1.5, 2.5, 0, TAU);
    c.fill();
  } else {
    c.translate(h.px, h.py);
    c.strokeStyle = frozen ? '#9ef8ffcc' : '#ffd84dcc';
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(0, 0, h.r + 4, 0, TAU);
    c.stroke();

    c.fillStyle = frozen ? '#74dcff' : '#d91e44';
    c.beginPath();
    c.arc(0, 0, h.r, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd84d';
    c.fillRect(-5, -h.r - 4, 10, 5);
    c.strokeStyle = '#fff4d2';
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
    c.fillStyle = '#fffcf5';
    c.beginPath();
    c.arc(0, -1, h.r * 0.38, 0, TAU);
    c.fill();
    c.fillStyle = frozen ? '#38b8ff' : '#ff1e42';
    c.beginPath();
    c.arc(-3, -1, 1.8, 0, TAU);
    c.arc(3, -1, 1.8, 0, TAU);
    c.fill();
  }
  c.restore();
}

/** draw3DExitPortal：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DExitPortal(r, game, time) {
  const exit = game?.level?.exit;
  if (!exit) return;
  const open = Boolean(game?.exitReady?.());
  const reduced = Boolean(game?.options?.reducedMotion);
  const t = reduced ? 0 : finite(time);
  const lightHex = game?.level?.theme?.light || '#f5d491';
  const spiritHex = game?.level?.theme?.spirit || '#98ceff';
  const s = r.stack;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(exit.x, -(exit.y - 84), -18, open ? 156 : 108, open ? 156 : 108, open ? '#ffe89c' : lightHex, open ? 0.56 : 0.30);
  }

  // Radiant Snow-Ivory & Vivid Crimson Dawn-Post Sanctuary Gate
  s.push().translate(exit.x, -exit.y, -14);
  s.push().translate(0, 6, 4).scale(124, 13, 40);
  r.draw('softBox', open ? '#fffbf2' : '#7cb6f4', { roughness: 0.34, emissive: open ? 0.42 : 0.22, rim: 0.80, rimColor: '#ffffff' });
  s.pop();
  s.push().translate(0, 13.2, 18.0);
  draw3DExitPortalPlinthEquatorialPylons(r, game, open, t, reduced);
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 46, 62, 0).scale(8.8, 120, 12.5);
    r.draw('flutedPillar', open ? '#fffbf2' : '#9ec8f8', { roughness: 0.30, emissive: open ? 0.48 : 0.26, rim: 0.90, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(side * 46, 128, 0).scale(4.2, 11.5, 4.2);
    r.draw('crystalSpire', open ? '#fff4be' : '#a8dcff', { roughness: 0.16, emissive: open ? 0.80 : 0.36 });
    s.pop();
    s.push().translate(side * 46, 123.5, 2.4).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', open ? '#ffe8a2' : '#a8dcff', { roughness: 0.18, emissive: open ? 0.78 : 0.32 });
    s.pop();
    s.push().translate(side * 52.5, 125.5, 1.2).rotateZ(side * -0.26).scale(side * 4.8, 2.4, 1.2);
    r.draw('wing', open ? '#fff6de' : '#cfe8ff', { roughness: 0.20, emissive: open ? 0.78 : 0.32 });
    s.pop();
    // Warm Pillar Lantern Sconce
    s.push().translate(side * 50, 92, 13);
    s.push().scale(4.6, 6.2, 4.6);
    r.draw('sphere', open ? '#fff4be' : '#9ed4ff', { emissive: open ? 0.94 : 0.46, roughness: 0.16 });
    s.pop();
    s.push().translate(0, 4.8, 0).scale(5.6, 3.5, 5.6);
    r.draw('cone', open ? '#ff2e55' : '#4a80d4', { roughness: 0.24, emissive: 0.34 });
    s.pop();
    s.push().translate(0, 7.6, 0.4).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.9);
    r.draw('crescent3d', open ? '#ffe69c' : '#a8dcff', { roughness: 0.18, emissive: open ? 0.78 : 0.30 });
    s.pop();
    s.push().translate(0, -6.8, 0.2).scale(2.1, 1.7, 2.1);
    r.draw('bellDome', open ? '#f6d588' : '#8ec6f8', { roughness: 0.18, emissive: open ? 0.72 : 0.28 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(sSide * 5.2, 2.4, 0.4).rotateZ(sSide * -0.26).scale(sSide * 3.4, 1.7, 0.95);
      r.draw('wing', open ? '#fff4dc' : '#d6ecff', { roughness: 0.22, emissive: open ? 0.72 : 0.30 });
      s.pop();
    }
    s.push().translate(0, -9.2, 0.2);
    draw3DExitSconceLanternPendant(r, game, open, side, t, reduced);
    s.pop();
    s.pop();
    s.push().translate(side * 34, 132, 11).scale(4.6);
    r.draw('star3d', open ? '#ffd84d' : '#9ed4ff', { emissive: open ? 0.90 : 0.38 });
    s.pop();
    s.push().translate(side * 24, 134, 8).rotateZ(reduced ? 0 : Math.sin(t * 2.4 + side) * 0.12).scale(3.6, 4.4, 3.6);
    r.draw('bellDome', open ? '#ffd86b' : '#8ec6f8', { roughness: 0.18, emissive: open ? 0.68 : 0.28, doubleSided: true });
    s.pop();
    // Twin Vivid Crimson / Cobalt Dawn-Post Doors + Lunar Bell Door-Knockers
    const doorAngle = open ? side * -0.68 : 0;
    s.push().translate(side * 38, 64, 3).rotateY(doorAngle).translate(side * -18, 0, 0);
    s.push().scale(35, 108, 4.5);
    r.draw('softBox', open ? '#ff2e55' : '#264894', { roughness: 0.32, emissive: open ? 0.44 : 0.24, rim: 0.86, rimColor: open ? '#ffd84d' : '#a8dcff' });
    s.pop();
    s.push().translate(side * -8.5, 2.0, 2.8).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 0.9);
    r.draw('crescent3d', open ? '#ffe498' : '#a8dcff', { roughness: 0.18, emissive: open ? 0.76 : 0.32 });
    s.pop();
    s.push().translate(side * -8.5, -1.2, 3.0).scale(2.0, 1.8, 2.0);
    r.draw('bellDome', open ? '#f4cf7e' : '#8ec6f8', { roughness: 0.18, emissive: open ? 0.68 : 0.28 });
    s.pop();
    s.push().translate(side * -1.2, 18.5, 2.75);
    draw3DExitPortalDoorPanelMedallion(r, game, side, open, t, reduced);
    s.pop();
    s.pop();
    s.push().translate(side * 52, 22, 10);
    draw3DExitPortalPillarBasePlanetariumGlobes(r, game, side, open, t, reduced);
    s.pop();
  }
  draw3DExitPortalPillarWaistGarlands(r, game, open, t, reduced);
  draw3DExitPortalArchShoulderVolvellePylons(r, game, open, t, reduced);
  s.push().translate(0, 122, 0).scale(52, 52, 22);
  r.draw('arch', open ? '#fffaf0' : '#88c2f8', { roughness: 0.30, emissive: open ? 0.46 : 0.24, rim: 0.88, rimColor: '#ffffff' });
  s.pop();
  // v126: Sanctuary Keystone Rose-Window Astrolabe Dial
  s.push().translate(0, 152, 6.2).rotateZ(reduced ? 0.2 : t * 0.85).scale(9.4, 9.4, 1.1);
  r.draw('ringedDisc', open ? '#ffe8a8' : '#7c96c8', { alpha: open ? 0.62 : 0.24, emissive: open ? 0.90 : 0.16, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 152, 6.4).rotateZ(reduced ? -0.2 : -t * 1.15).scale(10.2, 10.2, 1.3);
  r.draw('thinTorus', open ? '#f6d588' : '#6e88ba', { roughness: 0.18, emissive: open ? 0.74 : 0.14 });
  s.pop();
  s.push().translate(0, 169, 5.5).rotateZ(Math.PI * 0.5 + (reduced ? 0 : Math.sin(t * 1.1) * 0.14)).scale(10.8, 10.8, 2.2);
  r.draw('crescent3d', open ? '#ffe49e' : '#7c96c8', { roughness: 0.18, emissive: open ? 0.76 : 0.12 });
  s.pop();
  s.push().translate(0, 170, 7).rotateY(reduced ? 0 : Math.sin(t * 1.5) * 0.25).scale(5.4);
  r.draw(game?.mode === 'festival' ? 'star3d' : 'heart3d', open ? '#ff9db6' : '#7c96c8', {
    emissive: open ? 0.88 : 0.14,
    roughness: 0.22,
  });
  s.pop();
  draw3DExitPortalKeystone(r, game, open, t, reduced);
  s.push().translate(0, 1.4, 24);
  draw3DExitPortalThresholdMosaic(r, game, open, t, reduced);
  s.pop();
  draw3DExitPortalStepNewelPosts(r, game, open, t, reduced);
  draw3DExitPortalBicentennialTriumphColumns(r, game, open, t, reduced);
  draw3DExitPortalArchCrownNephelometerPylons(r, game, open, t, reduced);
  draw3DExitPortalSidePlinthAethrioscopePylons(r, game, open, t, reduced);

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
    r.draw('thinTorus', '#b2dcff', { alpha: 0.64, emissive: 0.90, depthWrite: false });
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
  draw3DExitPortalPillarCapitalCorbels(r, game, open, t, reduced);
  draw3DExitPortalArchHaunchCarillons(r, game, open, t, reduced);
  draw3DExitPortalThresholdClinometerPylons(r, game, open, t, reduced);
  draw3DExitPortalJambBaseBolometerPylons(r, game, open, t, reduced);
  s.pop();
}

/** draw3DWindCurrents：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DWindCurrents(r, game, time, reduced) {
  const winds = game?.level?.winds;
  if (!Array.isArray(winds) || winds.length === 0) return;
  const camLeft = finite(game.camera, 0) - 180;
  const camRight = finite(game.camera, 0) + finite(game.viewWidth, 960) + 180;
  const spiritHex = game?.level?.theme?.spirit || '#98ceff';
  const lightHex = game?.level?.theme?.light || '#ffe5a2';
  const t = reduced ? 0 : finite(time);
  const s = r.stack;

  for (let wi = 0; wi < winds.length; wi++) {
    const w = winds[wi];
    if (!w || w.x + w.w < camLeft || w.x > camRight) continue;
    const cx = w.x + w.w * 0.5;
    const baseY = -(w.y + w.h);
    // v130.0.0: Dark-Velvet Vortex Base Cushion + Golden Breeze Rim + Helical Wind Stream
    s.push().translate(cx, baseY + 4.8, 2).scale(Math.min(38, w.w * 0.24), 0.55, 15.5);
    r.draw('cylinder', '#090e1c', { alpha: 0.48, roughness: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(cx, baseY + 5.4, 2).rotateX(Math.PI * 0.5).scale(Math.min(37, w.w * 0.23), 14.8, 1.2);
    r.draw('thinTorus', '#ffe8a2', { alpha: 0.64, emissive: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(cx, baseY + 6, 2).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : t * 1.5 + wi).scale(Math.min(36, w.w * 0.22), 14, 1.3);
    r.draw('ringedDisc', spiritHex, { alpha: 0.40, emissive: 0.88, aniso: 0.96, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(cx, baseY + 9.5, 4).scale(3.6, 2.4, 3.6);
    r.draw('bellDome', '#eaf2ff', { alpha: 0.62, emissive: 0.84, doubleSided: true, depthWrite: false });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(cx + wSide * 8.4, baseY + 11.2, 4).rotateZ(wSide * -0.28).scale(wSide * 4.4, 2.1, 1.1);
      r.draw('wing', '#e6f2ff', { alpha: 0.68, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.push().translate(cx, baseY + 12, 4).rotateY(reduced ? 0.35 : t * 2.1 + wi).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
    r.draw('crescent3d', '#e6f2ff', { alpha: 0.72, emissive: 0.88, depthWrite: false });
    s.pop();
    draw3DWindChapterAnchor(r, cx, baseY, game, wi, t, reduced);
    draw3DWindBaseCompassDial(r, cx, baseY + 6.4, game, wi, t, reduced);
    draw3DWindRimFlankSelenometerPylons(r, cx, baseY + 6.2, w.w, game, wi, t, reduced);
    draw3DWindVortexFlankSundialPylons(r, cx, baseY, w.w, game, wi, t, reduced);
    draw3DWindMidstreamAnemometerRing(r, cx, baseY + w.h * 0.5, w.w, game, wi, t, reduced);
    draw3DWindZenithWeathervaneCrown(r, cx, baseY + w.h - 8, game, wi, t, reduced);
    draw3DWindVortexHeliometerPylons(r, cx, baseY, w.w, game, wi, t, reduced);
    draw3DWindUpperRimCoronagraphPylons(r, cx, baseY + w.h - 6.5, w.w, game, wi, t, reduced);
    draw3DWindMidstreamFlankMagnetographPylons(r, cx, baseY + w.h * 0.5, w.w, game, wi, t, reduced);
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
      r.draw('crescent3d', '#edf4ff', { alpha: uAlpha * 0.76, emissive: 0.90, depthWrite: false });
      s.pop();
      for (const zSide of [-1, 1]) {
        const za = (reduced ? 0.5 : t * 2.4 + k) + (zSide > 0 ? Math.PI : 0);
        const bx = rx + Math.cos(za) * rad * 0.72;
        s.push().translate(bx, ry + 1.8, 5.5).scale(1.55, 1.25, 1.55);
        r.draw('bellDome', '#e6f2ff', { alpha: uAlpha * 0.78, emissive: 0.88, depthWrite: false });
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
        r.draw('wing', '#9ed2ff', { alpha, emissive: 0.58, depthWrite: false });
      } else {
        s.scale(2.3);
        r.draw('star3d', lightHex, { alpha, emissive: 0.92, depthWrite: false });
      }
      s.pop();
    }
  }
}

/** draw3DStoryTableauxAccents：执行当前视图或图元节点的纯表现层绘制渲染。 */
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
    // v132.0.0: Dark-Velvet Contrast Cushion + Warm Golden Rim under Greenhouse Potting Stand
    s.push().translate(0, 0.5, 0).scale(16.5, 0.5, 13.5);
    r.draw('cylinder', '#090e1c', { alpha: 0.52, roughness: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.9, 0).rotateX(Math.PI * 0.5).scale(15.2, 12.4, 1.1);
    r.draw('thinTorus', '#ffe8a2', { alpha: 0.66, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, 4.5, 0).scale(22, 9, 17);
    r.draw('softBox', '#1d3372', { roughness: 0.46, rim: 0.45 });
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
      r.draw('cylinder', '#f0a85c', { roughness: 0.38, emissive: 0.18 });
      s.pop();
      s.push().translate(4.2, stemH * 0.48, 0).rotateZ(-0.62).scale(4.8, 2.0, 3.0);
      r.draw('wing', '#ffc87c', { roughness: 0.38, subsurface: 0.45 });
      s.pop();
      if (stage >= 2) {
        s.push().translate(-4.4, stemH * 0.62, 0).rotateZ(0.62).scale(-5.2, 2.1, 3.2);
        r.draw('wing', '#ffc87c', { roughness: 0.38, subsurface: 0.45 });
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
          r.draw('wing', '#ffe6b8', { roughness: 0.28, emissive: 0.56 });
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
        r.draw('ringedDisc', '#b0dcff', { alpha: 0.42, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        if (!reduced) {
          for (const side of [-1, 1]) {
            s.push().translate(side * 9.5, stemH * 0.72, 0).rotateY(t * 2.2 * side).scale(1.45, 8.8, 1.45);
            r.draw('twistedRibbon', side < 0 ? '#ffe8a6' : '#a4d4ff', { alpha: 0.56, emissive: 0.90, doubleSided: true, depthWrite: false });
            s.pop();
          }
        }
        const dewRise = reduced ? 6 : ((t * 5.2) % 14);
        s.push().translate(3.2, stemH + 4.4 + dewRise, 2).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
        r.draw('crescent3d', '#e6f2ff', { alpha: 0.82, emissive: 0.90, depthWrite: false });
        s.pop();
        s.push().translate(3.2, stemH + 6 + dewRise, 2).scale(1.45);
        r.draw('star3d', '#b0dcff', { alpha: 0.85, emissive: 0.92, depthWrite: false });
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
    r.draw('thinTorus', active ? '#9ed2ff' : '#e6ca92', { alpha: 0.74, emissive: active ? 0.75 : 0.32, depthWrite: false });
    s.pop();
    s.push().translate(ax, ay + 1.8, -2).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.2 : -t * 0.9).scale(rad * 0.94, 12.8, 1.2);
    r.draw('ringedDisc', active ? '#b2dcff' : '#f0d8a8', { alpha: active ? 0.44 : 0.26, emissive: active ? 0.86 : 0.42, doubleSided: true, depthWrite: false });
    s.pop();
    for (let bi = 0; bi < 4; bi++) {
      const ba = (bi / 4) * TAU + (reduced ? 0.3 : t * 0.6);
      s.push().translate(ax + Math.cos(ba) * (rad * 0.92), ay + 3.6, -2 + Math.sin(ba) * 11.5).scale(1.55, 1.25, 1.55);
      r.draw('bellDome', active ? '#f6d588' : '#bfa882', { roughness: 0.18, emissive: active ? 0.74 : 0.28 });
      s.pop();
    }
    s.push().translate(ax, ay + 6.5, -13.5);
    draw3DCapAnchorStageSignet(r, actView, Boolean(active || actView.completed), t, reduced);
    s.pop();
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
          r.draw('lowSphere', rt.active ? '#ffe79e' : '#a0d0ff', { alpha: rt.active ? 0.86 : 0.48, emissive: 0.90, depthWrite: false });
          s.pop();
        }
      }
      // 3D Miniature Stage Goal Pedestals & Unfurling Landmarks (`actView.destinations`)
      for (const dest of actView.destinations || []) {
        if (!Number.isFinite(dest.x) || !Number.isFinite(dest.y)) continue;
        draw3DCapActivityDestination(r, dest, actView, t, reduced);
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
        r.draw('lowSphere', sw.nearby ? '#a8d8ff' : '#ffe59e', { emissive: 0.85 });
        s.pop();
        s.push().translate(0, 11.4, 0);
        draw3DCapSwitchJunctionFinial(r, actView, Boolean(sw.nearby), t, reduced);
        s.pop();
        s.push().translate(0, -6.2, 0);
        draw3DCapSwitchPedestalPlinth(r, actView, Boolean(sw.nearby), t, reduced);
        s.pop();
        s.pop();
      }
      // 3D Miniature Brain-Hole Traveler Actor gliding along the borrowed-scene track!
      if (actView.traveler && actView.traveler.visible && Number.isFinite(actView.traveler.x) && Number.isFinite(actView.traveler.y)) {
        draw3DCapActivityTraveler(r, actView, t, reduced);
      }
    }
  }

  // 3. Brass-Bound Velvet-Lined Lost-and-Found Relic Chest (`lostCase`)
  const lostView = game?.lostCase?.getView?.();
  if (lostView && lostView.visible !== false && lostView.available !== false && lostView.phase !== 'locked' && lostView.box) {
    const bx = lostView.box.x, by = -lostView.box.y;
    const open = Boolean(lostView.opened);
    const nearChest = Boolean(lostView.box.nearby || lostView.nearBox);
    const solved = (lostView.solvedVariants || []).length;
    r.drawShadow?.(bx, by + 0.6, -4, 24, 14, 0.34);
    if (open || nearChest) {
      s.push().translate(bx, by + 1.2, -6).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : -t * 0.65).scale(open ? 26 : 22, open ? 26 : 22, 1.2);
      r.draw('ringedDisc', open ? '#ffe8a4' : '#ffd86b', { alpha: open ? 0.38 : 0.32, emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(bx, by + 13, -6);
    s.push().scale(42, 24, 24);
    r.draw('softBox', '#d9224b', { roughness: 0.32, emissive: 0.36, rim: 0.82, rimColor: '#fff6e0' });
    s.pop();
    // Brass perimeter band + 4 gilded corner brackets & sanctuary corner bells
    s.push().translate(0, 8.2, 0).scale(43.2, 2.4, 25.0);
    r.draw('box', '#ffd86b', { roughness: 0.18, emissive: 0.48 });
    s.pop();
    for (const cx of [-19.5, 19.5]) {
      for (const cz of [-10.8, 10.8]) {
        s.push().translate(cx, -9.5, cz).scale(4.2, 5.2, 3.6);
        r.draw('box', '#deb982', { roughness: 0.24 });
        s.pop();
        s.push().translate(cx, 10.4, cz).scale(1.35, 1.05, 1.35);
        r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: open ? 0.64 : 0.28 });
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
    r.draw('softBox', '#ff3860', { roughness: 0.30, emissive: 0.40, rim: 0.85, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, 12.5, open ? -6 : 0).rotateX(open ? -0.68 : 0).translate(0, 4.4, 0);
    draw3DLostChestLidCrownHandle(r, lostView.caseId || '', open, solved, t, reduced);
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
    r.draw('star3d', open ? '#aad6ff' : '#284494', { emissive: open ? 0.85 : 0.18 });
    s.pop();
    s.push().translate(0, 5.5, 14.3);
    draw3DLostChestCaseEscutcheon(r, lostView.caseId || '', open, solved, t, reduced);
    s.pop();
    for (let i = 0; i < 2; i++) {
      s.push().translate(-11 + i * 22, -4.5, 12.4).scale(2.8);
      r.draw('sphere', solved > i ? '#ffd86b' : '#183078', { emissive: solved > i ? 0.88 : 0.14 });
      s.pop();
    }
    s.pop();
    if (lostView.expanded) {
      for (const [cIdx, person] of (lostView.claimants || []).entries()) {
        if (!person || !Number.isFinite(person.x) || !Number.isFinite(person.y)) continue;
        const px = person.x, py = -person.y;
        const sel = Boolean(person.selected);
        const seen = Boolean(person.seen);
        s.push().translate(px, py, -10);
        s.push().scale(sel ? 41 : 38.5, sel ? 41 : 38.5, 1.8);
        r.draw('thinTorus', sel ? '#fffaf0' : '#ffd86b', { alpha: sel ? 0.92 : 0.72, emissive: sel ? 0.92 : 0.64, depthWrite: false });
        s.pop();
        s.push().rotateZ(reduced ? 0.2 : t * 0.55).scale(34, 34, 1.2);
        r.draw('ringedDisc', sel ? '#ffe69c' : '#8ec8ff', { alpha: sel ? 0.34 : 0.22, emissive: 0.84, doubleSided: true, depthWrite: false });
        s.pop();
        s.push().translate(0, 38.5 + (reduced ? 0 : Math.sin(t * 2.1 + px * 0.01) * 1.2), 1.2).scale(sel ? 3.2 : 2.5, sel ? 2.6 : 2.0, sel ? 3.2 : 2.5);
        r.draw('bellDome', sel ? '#ffd86b' : seen ? '#9ecfff' : '#ffaa5c', { roughness: 0.20, emissive: sel ? 0.88 : 0.56 });
        s.pop();
        if (sel || seen) {
          s.push().translate(0, 44.5, 1.6).rotateZ(reduced ? 0.2 : t * 1.8).scale(sel ? 3.4 : 2.2);
          r.draw('star3d', sel ? '#ffd86b' : '#9ecfff', { emissive: 0.96 });
          s.pop();
        }
        s.push().translate(0, -36.5, 1.4);
        draw3DLostClaimantPortraitCrest(r, lostView.caseId || '', cIdx, sel, seen, t, reduced);
        s.pop();
        s.pop();
      }
      if (lostView.object && Number.isFinite(lostView.object.x) && Number.isFinite(lostView.object.y)) {
        const ox = lostView.object.x, oy = -lostView.object.y;
        const objSel = Boolean(lostView.object.selected);
        s.push().translate(ox, oy - 30, -9).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.3 : -t * 0.8).scale(objSel ? 34 : 30, objSel ? 34 : 30, 1.3);
        r.draw('ringedDisc', '#ffd86b', { alpha: objSel ? 0.42 : 0.28, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
        if (!lostView.object.delivered && !lostView.handoff) {
          draw3DLostMysteryObject(r, lostView.object, t, reduced);
        }
      }
      if (lostView.handoff && Number.isFinite(lostView.handoff.x) && Number.isFinite(lostView.handoff.y)) {
        const hx = lostView.handoff.x, hy = -lostView.handoff.y;
        const ok = lostView.handoff.matched !== false;
        const flap = reduced ? 0.26 : 0.26 + Math.sin(t * 8.5) * 0.20;
        if (typeof r.drawHalo === 'function') {
          r.drawHalo(hx, hy, -2, 42, 34, ok ? '#ffd86b' : '#ffaa5c', 0.42);
        }
        s.push().translate(hx, hy, -2).rotateZ(reduced ? 0.08 : Math.sin(t * 4.2) * 0.12);
        s.push().scale(16.5, 11.4, 2.6);
        r.draw('softBox', '#fffaf0', { roughness: 0.24, emissive: 0.68, rim: 0.86, rimColor: '#ffd86b' });
        s.pop();
        s.push().translate(0, -0.4, 1.6).rotateX(Math.PI * 0.5).scale(3.4, 1.2, 3.4);
        r.draw('cylinder', ok ? '#ff3860' : '#ffaa5c', { roughness: 0.20, emissive: 0.72 });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 10.6, 2.2, 0.4).rotateZ(wSide * -flap).scale(wSide * 6.2, 3.1, 1.3);
          r.draw('wing', '#fff6de', { alpha: 0.92, roughness: 0.20, emissive: 0.82 });
          s.pop();
        }
        if (!reduced) {
          s.push().translate(0, -10.5, -0.4).rotateY(t * 3.2).scale(2.0, 11.5, 2.0);
          r.draw('twistedRibbon', ok ? '#ffd86b' : '#9ecfff', { alpha: 0.64, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
        s.push().translate(0, -0.4, 2.35);
        draw3DLostHandoffEnvelopeCrest(r, lostView.caseId || '', ok, t, reduced);
        s.pop();
        s.push().translate(0, 8.8, 1.4).rotateZ(reduced ? 0.25 : t * 3.0).scale(2.5);
        r.draw('star3d', '#ffd86b', { emissive: 0.96 });
        s.pop();
        s.pop();
      }
      if (lostView.encore && lostView.encore.recipient && Number.isFinite(lostView.encore.recipient.x) && Number.isFinite(lostView.encore.recipient.y)) {
        draw3DLostEncoreSculpture(r, lostView.encore, t, reduced);
      }
    }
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
    s.push().translate(mx, ay + 5.2, 6.6);
    draw3DMoonMirrorPedestalEscutcheon(r, moonView.actIndex ?? moonView.act ?? 0, live, t, reduced);
    s.pop();
    s.push().translate(mx, ay + 6 + standH * 0.5, -5).scale(3.2, standH, 3.2);
    r.draw('cylinder', '#b89560', { roughness: 0.28 });
    s.pop();
    s.push().translate(mx, my - 4, -5).rotateZ(Math.PI * 0.5).scale(29, 25, 4.6);
    r.draw('crescent3d', '#e8ca8e', { roughness: 0.18, rim: 0.58, aniso: 0.75 });
    s.pop();
    for (const ySide of [-1, 1]) {
      s.push().translate(mx + ySide * 26.5, my - 7.5, -4.2).scale(2.1, 1.7, 2.1);
      r.draw('bellDome', live ? '#f6d588' : '#98b0dc', { roughness: 0.18, emissive: live ? 0.74 : 0.16 });
      s.pop();
    }
    if (live) {
      s.push().translate(mx, my, -6.5).rotateZ(reduced ? 0.3 : t * 0.65).scale(31, 31, 1.4);
      r.draw('ringedDisc', '#dcd0f8', { alpha: 0.38, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().translate(mx, my + 24.5, -4.5);
    draw3DMoonMirrorActFinial(r, moonView.actIndex ?? moonView.act ?? 0, live, t, reduced);
    s.pop();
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
    r.draw('sphere', live ? '#e2f4ff' : '#7c96c8', { emissive: live ? 0.68 : 0.12, roughness: 0.08, rim: 0.65 });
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
      draw3DMoonPlayTarget(r, tgt, live, t, reduced);
    }
  }

  // 5. 12 Bespoke 3D Story Awakening Diorama Vignettes (`getStoryAwakeningViews`)
  for (const aw of game?.getStoryAwakeningViews?.() || []) {
    draw3DStoryAwakening(r, aw, t, reduced, game?.level?.theme?.light);
  }

  // 6. Chapter 3 Earned Right-Bank Curtain-Call 3D Velvet-Ribbon & Lunar Medallion (`game.theatreEncore`)
  const encoreView = getTheatreEncoreView(game?.theatreEncore);
  if (encoreView && encoreView.phase === 'active') {
    const appear = reduced ? 1 : Math.min(1, encoreView.age / 0.42);
    const fade = reduced ? 1 : Math.min(1, (encoreView.duration - encoreView.age) / 0.45);
    const vis = clamp(appear * fade, 0, 1);
    if (vis > 0.02) {
      const lift = reduced ? 0 : 14 * (1 - appear);
      if (typeof r.drawHalo === 'function') {
        r.drawHalo(1240, -(377 + lift), -4, 58, 42, '#ffd86b', 0.40 * vis);
      }
      s.push().translate(1240, -(377 + lift), -4);
      s.push().rotateZ(reduced ? 0.2 : t * 0.9).scale(22, 22, 1.3);
      r.draw('ringedDisc', '#ffd86b', { alpha: 0.48 * vis, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      for (const eSide of [-1, 1]) {
        s.push().translate(eSide * 26, 2, -0.5).rotateZ(eSide * -0.22).scale(eSide * 16.5, 6.2, 2.2);
        r.draw('wing', eSide < 0 ? '#c8244c' : '#e0325c', { alpha: 0.92 * vis, roughness: 0.28, emissive: 0.44, rim: 0.78, rimColor: '#ffd86b' });
        s.pop();
      }
      s.push().scale(12.2, 12.2, 2.4);
      r.draw('thinTorus', '#ffd86b', { alpha: 0.94 * vis, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(0, 2, 1.2).rotateZ(0.45).scale(7.6, 7.6, 1.8);
      r.draw('crescent3d', '#fff6d6', { alpha: 0.96 * vis, emissive: 0.94, depthWrite: false });
      s.pop();
      s.push().translate(0, -11.5, 1.0).scale(2.8, 2.2, 2.8);
      r.draw('bellDome', '#ffd86b', { alpha: 0.92 * vis, emissive: 0.84, depthWrite: false });
      s.pop();
      for (let i = 0; i < 7; i++) {
        const sx = (i - 3) * 18;
        const sy = 30 + Math.abs(i - 3) * 2 + (reduced ? 0 : Math.sin(encoreView.age * 6 + i) * 4);
        s.push().translate(sx, sy, 1.5).rotateZ(i * 0.31 + (reduced ? 0 : t * 1.4)).scale(2.6);
        r.draw('star3d', i % 2 ? '#ffd86b' : '#fffaf0', { alpha: 0.94 * vis, emissive: 0.96, depthWrite: false });
        s.pop();
      }
      s.pop();
    }
  }

  // 7. Chapter 1 Earned First-Ticket Boarding Chime & Golden Ticket-Punch Ribbon (`game.firstTicket`)
  const ft = game?.firstTicket;
  if (
    game?.mode === 'story' &&
    game?.chapterIndex === 0 &&
    ft &&
    ft.newlyCollected === true &&
    ft.phase === 'stowed' &&
    finite(ft.settledAge, 99) < 3.6 &&
    game?.body &&
    Number.isFinite(game.body.x) &&
    Number.isFinite(game.body.y)
  ) {
    const age = Math.max(0, finite(ft.settledAge, 0));
    const appear = reduced ? 1 : Math.min(1, age / 0.32);
    const fade = reduced ? 1 : Math.min(1, (3.6 - age) / 0.65);
    const vis = clamp(appear * fade, 0, 1);
    if (vis > 0.02) {
      const bx = game.body.x;
      const by = -(game.body.y - 68) + (reduced ? 0 : (1 - appear) * -8);
      if (typeof r.drawHalo === 'function') {
        r.drawHalo(bx, by, 4, 46, 36, '#ffd86b', 0.38 * vis);
      }
      s.push().translate(bx, by, 4);
      s.push().rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.25 : t * 1.25).scale(22, 22, 1.3);
      r.draw('ringedDisc', '#ffd86b', { alpha: 0.48 * vis, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().rotateX(Math.PI * 0.46).scale(24, 24, 1.6);
      r.draw('thinTorus', '#ff3860', { alpha: 0.88 * vis, emissive: 0.84, depthWrite: false });
      s.pop();
      for (const tSide of [-1, 1]) {
        s.push().translate(tSide * 18.5, 3.2, 1.2).rotateZ(tSide * -0.24).scale(tSide * 9.5, 4.2, 1.6);
        r.draw('wing', '#fffaf0', { alpha: 0.92 * vis, roughness: 0.22, emissive: 0.78, rim: 0.80, rimColor: '#ffd86b' });
        s.pop();
      }
      s.push().translate(0, 7.5, 2.0).rotateZ(Math.PI * 0.5).scale(5.4, 5.4, 1.5);
      r.draw('crescent3d', '#fff6d6', { alpha: 0.95 * vis, emissive: 0.94, depthWrite: false });
      s.pop();
      for (let i = 0; i < 5; i++) {
        const sx = (i - 2) * 11;
        const sy = 14 + Math.abs(i - 2) * 2.5 + (reduced ? 0 : Math.sin(age * 5.5 + i) * 3);
        s.push().translate(sx, sy, 2.2).rotateZ(i * 0.35 + (reduced ? 0 : t * 1.6)).scale(2.2);
        r.draw('star3d', i % 2 === 0 ? '#ffd86b' : '#fffaf0', { alpha: 0.94 * vis, emissive: 0.96, depthWrite: false });
        s.pop();
      }
      s.pop();
    }
  }

  // 8. Chapter 6 Dawn Post-Office Final Dispatch Crown & Homeward Dawn-Letter Halo (`postDelivery`)
  const postView = game?.getPostDeliveryView?.() || game?.postDelivery;
  if (
    game?.mode === 'story' &&
    game?.chapterIndex === 5 &&
    postView &&
    (postView.phase === 'ready' || postView.phase === 'returning' || postView.phase === 'settled')
  ) {
    if (game.level?.exit && Number.isFinite(game.level.exit.x) && Number.isFinite(game.level.exit.y)) {
      const ex = game.level.exit.x;
      const ey = -(game.level.exit.y - 196) + (reduced ? 0 : Math.sin(t * 1.9) * 3.2);
      if (typeof r.drawHalo === 'function') {
        r.drawHalo(ex, ey, -10, 64, 48, '#ffd86b', 0.44);
      }
      s.push().translate(ex, ey, -10);
      s.push().rotateZ(reduced ? 0.2 : t * 0.85).scale(24, 24, 1.4);
      r.draw('ringedDisc', '#ffd86b', { alpha: 0.50, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().scale(25.8, 25.8, 1.6);
      r.draw('thinTorus', '#ff2e55', { alpha: 0.88, emissive: 0.86, depthWrite: false });
      s.pop();
      s.push().scale(19, 13.2, 2.8);
      r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.66, rim: 0.86, rimColor: '#ffd86b' });
      s.pop();
      s.push().translate(0, -0.6, 1.8).rotateX(Math.PI * 0.5).scale(3.8, 1.2, 3.8);
      r.draw('cylinder', '#ff2e55', { roughness: 0.20, emissive: 0.72 });
      s.pop();
      const dFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.4) * 0.14;
      for (const dSide of [-1, 1]) {
        s.push().translate(dSide * 13.5, 2.6, 0.8).rotateZ(dSide * -dFlap).scale(dSide * 7.6, 3.8, 1.4);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.82 });
        s.pop();
      }
      s.push().translate(0, 10.6, 1.4).rotateZ(Math.PI * 0.5).scale(4.6, 4.6, 1.3);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
      s.pop();
      s.push().translate(0, 14.2, 1.6).rotateZ(reduced ? 0.2 : t * 2.2).scale(2.8);
      r.draw('star3d', '#fffaf0', { emissive: 0.96 });
      s.pop();
      s.pop();
    }
    if ((postView.phase === 'returning' || postView.phase === 'settled') && game.body && Number.isFinite(game.body.x) && Number.isFinite(game.body.y)) {
      const hx = game.body.x;
      const hy = -(game.body.y - 72) + (reduced ? 0 : Math.sin(t * 2.4) * 2.2);
      s.push().translate(hx, hy, 5);
      s.push().rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.25 : -t * 1.2).scale(22, 22, 1.3);
      r.draw('ringedDisc', '#9ecfff', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().rotateX(Math.PI * 0.46).scale(23.6, 23.6, 1.5);
      r.draw('thinTorus', '#ffd86b', { alpha: 0.86, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(0, 5.2, 1.8).scale(2.6, 2.1, 2.6);
      r.draw('bellDome', '#ffd86b', { alpha: 0.92, emissive: 0.84, depthWrite: false });
      s.pop();
      s.push().translate(0, 8.6, 2.0).rotateZ(reduced ? 0.2 : t * 2.4).scale(2.4);
      r.draw('star3d', '#fffaf0', { alpha: 0.94, emissive: 0.96, depthWrite: false });
      s.pop();
      s.pop();
    }
  }

  // 9. 3D Saved Letter-Choice & Clock-Choice Portal Echoes (`game.letterEcho` & `game.clockEcho`)
  if (game?.body && Number.isFinite(game.body.x) && Number.isFinite(game.body.y)) {
    const face = game.body.face === -1 ? -1 : 1;
    const lEcho = game.letterEcho;
    if (lEcho && lEcho.phase === 'playing' && (lEcho.choice === 'send' || lEcho.choice === 'keep')) {
      const age = Math.max(0, finite(lEcho.age, 0));
      const dur = Math.max(0.6, finite(lEcho.duration, 2.8));
      const vis = reduced ? 1 : clamp(Math.min(age / 0.32, (dur - age) / 0.45), 0, 1);
      if (vis > 0.02) {
        const lx = game.body.x + face * 26;
        const ly = -(game.body.y - 76) + (reduced ? 0 : Math.sin(t * 2.4) * 2.0);
        const isSend = lEcho.choice === 'send';
        s.push().translate(lx, ly, 5);
        s.push().scale(20, 24, 2.2);
        r.draw('softBox', '#142a68', { alpha: 0.90 * vis, roughness: 0.34, emissive: 0.36, rim: 0.72, rimColor: '#9ecfff' });
        s.pop();
        s.push().scale(13.5, 13.5, 1.5);
        r.draw('thinTorus', '#ffd86b', { alpha: 0.92 * vis, emissive: 0.88, depthWrite: false });
        s.pop();
        s.push().translate(isSend ? face * 5.2 : 0, isSend ? 4.2 : -1.5, 2.0).rotateZ(isSend ? face * -0.18 : 0);
        s.push().scale(13.8, 9.6, 2.0);
        r.draw('softBox', '#fffaf0', { alpha: 0.96 * vis, roughness: 0.24, emissive: 0.68 });
        s.pop();
        s.push().translate(0, -0.4, 1.3).rotateX(Math.PI * 0.5).scale(2.8, 1.0, 2.8);
        r.draw('cylinder', '#ff3860', { alpha: 0.96 * vis, roughness: 0.20, emissive: 0.72 });
        s.pop();
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 8.6, 1.6, 0.4).rotateZ(wSide * -0.26).scale(wSide * 4.8, 2.4, 1.1);
          r.draw('wing', '#fff6de', { alpha: 0.92 * vis, emissive: 0.82 });
          s.pop();
        }
        s.pop();
        s.pop();
      }
    }
    const cEcho = game.clockEcho;
    if (cEcho && cEcho.phase === 'playing' && (cEcho.choice === 'release' || cEcho.choice === 'hold')) {
      const age = Math.max(0, finite(cEcho.age, 0));
      const dur = Math.max(0.6, finite(cEcho.duration, 2.8));
      const vis = reduced ? 1 : clamp(Math.min(age / 0.32, (dur - age) / 0.45), 0, 1);
      if (vis > 0.02) {
        const cx = game.body.x + face * 26;
        const cy = -(game.body.y - 76) + (reduced ? 0 : Math.sin(t * 2.2) * 2.0);
        const isRelease = cEcho.choice === 'release';
        s.push().translate(cx, cy, 5);
        s.push().rotateX(Math.PI * 0.5).scale(11.8, 2.4, 11.8);
        r.draw('cylinder', '#ffd86b', { alpha: 0.94 * vis, roughness: 0.20, emissive: 0.64 });
        s.pop();
        s.push().translate(0, 0, 1.3).rotateX(Math.PI * 0.5).scale(9.6, 0.8, 9.6);
        r.draw('cylinder', '#162c6e', { alpha: 0.94 * vis, roughness: 0.32, emissive: 0.34 });
        s.pop();
        if (isRelease) {
          s.push().translate(face * 7.5, 11.5, 1.8).rotateZ(face * 0.16);
          s.push().scale(12.5, 5.2, 6.8);
          r.draw('boatHull', '#9ed0ff', { alpha: 0.94 * vis, roughness: 0.28, emissive: 0.72 });
          s.pop();
          for (const bSide of [-1, 1]) {
            s.push().translate(0, 1.8, bSide * 4.4).rotateX(bSide * 0.36).scale(4.2, 1.6, 2.2);
            r.draw('wing', '#e6f2ff', { alpha: 0.90 * vis, emissive: 0.84 });
            s.pop();
          }
          s.pop();
        } else {
          s.push().translate(0, 11.2, 1.6);
          s.push().scale(12.6, 9.8, 2.0);
          r.draw('softBox', '#fffaf0', { alpha: 0.94 * vis, roughness: 0.26, emissive: 0.66 });
          s.pop();
          s.push().translate(0, 6.4, 0.4).scale(2.4, 1.9, 2.4);
          r.draw('bellDome', '#ffd86b', { alpha: 0.94 * vis, emissive: 0.84 });
          s.pop();
          s.push().translate(0, 9.4, 0.6).rotateZ(reduced ? 0.2 : t * 2.2).scale(2.2);
          r.draw('star3d', '#fff6d6', { alpha: 0.95 * vis, emissive: 0.96 });
          s.pop();
          s.pop();
        }
        s.pop();
      }
    }
  }

  // 10. Chapter 1 3D Station Departure Clearance Beacon & Starlight Guide-Rail (`game.stationSignal?.amount`)
  const sigAmt = game?.mode === 'story' && game?.chapterIndex === 0 ? clamp(finite(game?.stationSignal?.amount, 0), 0, 1) : 0;
  if (sigAmt > 0.05) {
    const plate = game?.level?.plates?.[0];
    const barrier = game?.level?.barriers?.[0];
    const sx = Number.isFinite(barrier?.x) ? barrier.x : (Number.isFinite(plate?.x) ? plate.x + 80 : 620);
    const sy = -(Number.isFinite(barrier?.y) ? barrier.y - 18 : (Number.isFinite(plate?.y) ? plate.y - 44 : 500));
    if (typeof r.drawHalo === 'function') {
      r.drawHalo(sx, sy, -4, 48 * sigAmt, 38 * sigAmt, '#ffd86b', 0.36 * sigAmt);
    }
    s.push().translate(sx, sy + (reduced ? 0 : Math.sin(t * 2.2) * 1.8), -4).scale(sigAmt, sigAmt, sigAmt);
    s.push().rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.2 : t * 1.1).scale(20, 20, 1.2);
    r.draw('ringedDisc', '#9ecfff', { alpha: 0.42 * sigAmt, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.46).scale(21.6, 21.6, 1.4);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.88 * sigAmt, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 6.2, 1.4).scale(2.5, 2.0, 2.5);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92 * sigAmt, emissive: 0.84 });
    s.pop();
    for (const wSide of [-1, 1]) {
      const flap = reduced ? 0.24 : 0.24 + Math.sin(t * 3.4) * 0.12;
      s.push().translate(wSide * 11.4, 5.4, 1.2).rotateZ(wSide * -flap).scale(wSide * 5.2, 2.5, 1.1);
      r.draw('wing', '#fffaf0', { alpha: 0.90 * sigAmt, emissive: 0.86 });
      s.pop();
    }
    s.push().translate(0, 10.2, 1.6).rotateZ(reduced ? 0.2 : t * 2.4).scale(2.4);
    r.draw('star3d', '#ffd86b', { alpha: 0.95 * sigAmt, emissive: 0.96 });
    s.pop();
    s.pop();
  }

  // 11. 3D Awakened Exit Wayfinder Star-Path when all chapter seals are lit (`game.exitReady() === true`)
  const exitDoor = game?.level?.exit;
  if (typeof game?.exitReady === 'function' && game.exitReady() && exitDoor && Number.isFinite(exitDoor.x) && Number.isFinite(exitDoor.y)) {
    const exY = -(exitDoor.y + (Number.isFinite(exitDoor.h) ? exitDoor.h : 0));
    for (let stepIdx = 0; stepIdx < 3; stepIdx++) {
      const stepX = exitDoor.x - 102 + stepIdx * 34;
      const pulse = reduced ? 1 : (0.92 + Math.sin(t * 2.6 - stepIdx * 0.7) * 0.08);
      s.push().translate(stepX, exY + 1.6, 2);
      s.push().rotateX(Math.PI * 0.5).scale(9.6 * pulse, 6.2 * pulse, 1.0);
      r.draw('thinTorus', '#ffd86b', { alpha: 0.80, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.1 + stepIdx).scale(7.8 * pulse, 5.0 * pulse, 0.9);
      r.draw('ringedDisc', '#9ecfff', { alpha: 0.36, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.45, 0);
      draw3DExitWayfinderChapterSignet(r, game, stepIdx, t, reduced);
      s.pop();
      s.push().translate(0, 4.1 + (reduced ? 0 : Math.sin(t * 3.0 - stepIdx * 0.6) * 0.9), 0).scale(1.45);
      r.draw('star3d', '#fffaf0', { alpha: 0.92, emissive: 0.96, depthWrite: false });
      s.pop();
      s.pop();
    }
  }
}

/** draw3DSpiritTether：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DSpiritTether(r, character, soul, spiritHex, time, reduced, game = null) {
  if (!soul || soul.alpha < 0.06 || !character?.rig?.openingWorld) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const p0 = [character.rig.openingWorld.x, -character.rig.openingWorld.y + 4, 2];
  const p2 = [soul.x, -soul.y, soul.layer === 'inside' ? 3 : 14];
  const endFlap = reduced ? 0.24 : 0.24 + Math.sin(t * 4.6) * 0.14;
  s.push().translate(p0[0], p0[1], p0[2]).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 1.2).scale(11.5, 11.5, 1.2);
  r.draw('ringedDisc', '#ffeaa8', { alpha: 0.38 * soul.alpha, emissive: 0.90, doubleSided: true, depthWrite: false });
  s.pop();
  for (const [epIdx, [ep, eCol]] of [[p0, '#ffe8a4'], [p2, spiritHex]].entries()) {
    s.push().translate(ep[0], ep[1] + 2.4, ep[2] + 1.2);
    s.push().scale(1.35, 1.15, 1.35);
    r.draw('bellDome', '#f6d588', { alpha: 0.84 * soul.alpha, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.4, 0).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.7);
    r.draw('crescent3d', eCol, { alpha: 0.84 * soul.alpha, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, 3.2, 0);
    draw3DSpiritTetherEndpointSignet(r, game, epIdx === 1, soul.alpha, t, reduced);
    s.pop();
    for (const eSide of [-1, 1]) {
      s.push().translate(eSide * 3.8, -0.4, 0).rotateZ(eSide * -endFlap).scale(eSide * 2.4, 1.2, 0.8);
      r.draw('wing', '#e6f2ff', { alpha: 0.82 * soul.alpha, emissive: 0.88, depthWrite: false });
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
  if (!reduced) {
    // v130.0.0: Traveling Golden Harmonic Star-Beads gliding along the Bezier Spirit Tether!
    for (let bi = 0; bi < 2; bi++) {
      const u = (t * 0.55 + bi * 0.5) % 1;
      const iu = 1 - u;
      const bx = iu * iu * p0[0] + 2 * iu * u * p1[0] + u * u * p2[0];
      const by = iu * iu * p0[1] + 2 * iu * u * p1[1] + u * u * p2[1];
      const bz = iu * iu * p0[2] + 2 * iu * u * p1[2] + u * u * p2[2];
      s.push().translate(bx, by, bz).rotateZ(t * 3.4 + bi).scale(1.85);
      r.draw('star3d', '#ffe888', { alpha: 0.92 * soul.alpha, emissive: 0.96, depthWrite: false });
      s.pop();
    }
  }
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
  draw3DSpiritTetherChapterLocket(r, game, soul.alpha, t, reduced);
  draw3DSpiritTetherMidpointHarborBuoys(r, game, soul.alpha, t, reduced);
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
      r.draw('twistedRibbon', '#acd8ff', { alpha: 0.52 * soul.alpha, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
    }
    const isStarKnot = (i % 3) === 0;
    const size = (isStarKnot ? 1.85 : 1.35) + Math.sin(u * Math.PI) * 1.45;
    s.push().translate(x, y, z);
    if (isStarKnot) {
      s.push().translate(0, -2.1, 0).scale(1.15, 0.95, 1.15);
      r.draw('bellDome', '#e6f2ff', { alpha: 0.82 * soul.alpha, emissive: 0.88, depthWrite: false });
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
  draw3DSpiritTetherTwinHarmonyKnots(r, p0, p1, p2, game, soul.alpha, t, reduced);
  draw3DSpiritTetherRelayLanternDrops(r, p0, p1, p2, game, soul.alpha, t, reduced);
  draw3DSpiritTetherMidpointAlidadePylons(r, p0, p1, p2, game, soul.alpha, t, reduced);
  draw3DSpiritTetherAnchorFlankCoelostatPylons(r, p0, p2, game, soul.alpha, t, reduced);
  draw3DSpiritTetherQuarterRelayPhotochronographPylons(r, p0, p1, p2, game, soul.alpha, t, reduced);
}

/** draw3DTrailSignposts：执行当前视图或图元节点的纯表现层绘制渲染。 */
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
    // v129.0.0: Dark-Velvet Contrast Base Moat + Warm Brass Beacon Ring under every Trail Signpost
    s.push().translate(0, 0.5, 0).scale(15.2, 0.5, 15.2);
    r.draw('cylinder', '#090e1c', { alpha: 0.50, roughness: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.9, 0).rotateX(Math.PI * 0.5).scale(13.8, 13.8, 1.1);
    r.draw('ringedDisc', '#ffe8a2', { alpha: near ? 0.48 : 0.34, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    // Mossy stone base + carved wooden post + parchment signboard + shingle rooflet + swaying brass lantern
    s.push().translate(0, 2.2, 0).scale(8.8, 3.2, 8.2);
    r.draw('lowSphere', '#566ba0', { roughness: 0.58 });
    s.pop();
    draw3DTrailSignpostBaseOrreryPylons(r, game, near, i, t, reduced);
    s.push().translate(0, 21, 0).scale(2.6, 42, 2.6);
    r.draw('cylinder', '#6e5244', { roughness: 0.56 });
    s.pop();
    s.push().translate(0, 16.5, 0);
    draw3DTrailSignpostShaftMilepostCollar(r, game, near, i, t, reduced);
    s.pop();
    s.push().translate(2.5, 33.5, 2.2).rotateY(0.12);
    s.push().scale(24, 12.5, 3.2);
    r.draw('softBox', '#a87d56', { roughness: 0.48, rim: 0.35 });
    s.pop();
    s.push().translate(0, 0, 1.75).scale(20.5, 9.2, 0.8);
    r.draw('softBox', '#f7ebd2', { roughness: 0.40, emissive: near ? 0.34 : 0.10 });
    s.pop();
    draw3DTrailSignpostEmblem(r, game, near, i, t, reduced);
    s.pop();
    s.push().translate(1.5, 42.2, 1.5).scale(28, 7.5, 10.5);
    r.draw('gableRoof', '#8c5d58', { roughness: 0.46 });
    s.pop();
    draw3DTrailSignpostRoofQuadrantPylons(r, game, near, i, t, reduced);
    if (near) {
      s.push().translate(0, 1.5, 0).rotateX(Math.PI * 0.5).scale(12.5, 12.5, 0.95);
      r.draw('thinTorus', '#b2dcff', { alpha: 0.62, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.push().translate(1.5, 47.2, 1.5).rotateZ(Math.PI * 0.5).scale(3.1, 3.1, 1.1);
    r.draw('crescent3d', '#f4d48e', { roughness: 0.18, emissive: near ? 0.68 : 0.24 });
    s.pop();
    s.push().translate(1.5, 49.4, 1.5).rotateY(reduced ? 0.2 : t * 2.1).scale(1.45);
    r.draw('star3d', '#fff6dc', { emissive: near ? 0.92 : 0.36 });
    s.pop();
    s.push().translate(10.8, 45.6, 1.6);
    draw3DTrailSignpostRoofWeathervane(r, game, near, i, t, reduced);
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(1.5 + sSide * 5.4, 46.2, 1.6).rotateZ(sSide * -0.26).scale(sSide * 3.2, 1.6, 0.95);
      r.draw('wing', near ? '#fff6de' : '#e6cfa2', { roughness: 0.22, emissive: near ? 0.72 : 0.28 });
      s.pop();
      s.push().translate(1.5 + sSide * 13.4, 38.8, 1.8).rotateZ(lanternSway * sSide).scale(1.65, 1.35, 1.65);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: near ? 0.68 : 0.24 });
      s.pop();
    }
    draw3DTrailSignpostEaveWindchimeDrops(r, game, near, i, t, reduced);
    draw3DTrailSignpostCrossarmZenithSectorPylons(r, game, near, i, t, reduced);
    draw3DTrailSignpostRidgeFlankAstrographPylons(r, game, near, i, t, reduced);
    draw3DTrailSignpostLowerEaveAtmometerPylons(r, game, near, i, t, reduced);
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
    s.push().translate(0, -9.6, 0);
    draw3DTrailSignpostLanternCharm(r, game, near, i, t, reduced);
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
    s.push().translate(0, 2.6, 8.6);
    draw3DTrailSignpostBaseMilestonePlinth(r, game, near, i, t, reduced);
    s.pop();
    draw3DTrailSignpostFlankUranometerPylons(r, game, near, i, t, reduced);
    s.pop();
  }
}

/** draw3DVeil：执行当前视图或图元节点的纯表现层绘制渲染。 */
export function draw3DVeil(r, g, game, time, reduced) {
  const open = Boolean(game?.barrierOpen?.(g));
  const accent = game?.level?.theme?.accent || '#78aff2';
  const lightHex = game?.level?.theme?.light || '#f6dfb0';
  const s = r.stack;
  const cx = g.x + g.w * 0.5;
  const cy = -(g.y + g.h * 0.5);
  const topY = -(Math.max(54, g.y + 18));
  const alpha = open ? 0.14 : 0.44;
  const t = reduced ? 0 : finite(time);

  // v131.0.0: Dark-Velvet Threshold Cushion + Golden Proscenium Floor Rim & Rising Sparks at Spirit Veil Gate
  const baseY = -(g.y + g.h);
  s.push().translate(cx, baseY + 0.6, 0).scale(Math.max(16, g.w * 0.62), 0.55, 22);
  r.draw('cylinder', '#090e1c', { alpha: 0.52, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(cx, baseY + 1.1, 0).rotateX(Math.PI * 0.5).scale(Math.max(15, g.w * 0.58), 20.5, 1.2);
  r.draw('thinTorus', open ? '#ffe89c' : '#e8cfa2', { alpha: open ? 0.84 : 0.54, emissive: 0.90, depthWrite: false });
  s.pop();
  draw3DVeilPillarBasePlinthSignets(r, cx, baseY, game, open, t, reduced);
  draw3DVeilThresholdFlankAstrometerPylons(r, cx, baseY, g.w, game, open, t, reduced);
  if (open && !reduced) {
    for (const vSide of [-1, 1]) {
      const sparkY = baseY + 14 + ((t * 26 + (vSide > 0 ? 18 : 0)) % Math.max(36, g.h * 0.7));
      s.push().translate(cx + vSide * 8, sparkY, 6).rotateZ(t * 2.6 * vSide).scale(1.75);
      r.draw('star3d', '#fff4be', { alpha: 0.88, emissive: 0.96, depthWrite: false });
      s.pop();
    }
  }
  // Ornate Gilded Overhead Curtain Rod, Lunar-Star Theatre Crest & Valance Bells
  s.push().translate(cx, topY, 0).rotateX(Math.PI * 0.5).scale(2.4, 42, 2.4);
  r.draw('cylinder', '#e4c486', { roughness: 0.20, rim: 0.55 });
  s.pop();
  s.push().translate(cx, topY + 0.4, 21.6);
  draw3DVeilRodFinialTiebacks(r, game, open, t, reduced);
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
  draw3DVeilChapterCrest(r, cx, topY, game, open, t, reduced);
  draw3DVeilValanceFlankAirshipPendants(r, cx, topY, game, open, t, reduced);
  draw3DVeilRodSolsticePylons(r, cx, topY, game, open, t, reduced);
  draw3DVeilLintelFlankInterferometerPylons(r, cx, topY, game, open, t, reduced);
  draw3DVeilPillarFlankEriometerPylons(r, cx, topY, game, open, t, reduced);
  for (const zSide of [-1, 1]) {
    s.push().translate(cx, topY, zSide * 21.5).scale(3.6);
    r.draw('star3d', lightHex, { emissive: open ? 0.85 : 0.45, roughness: 0.18 });
    s.pop();
    s.push().translate(cx, topY, zSide * 23.6);
    draw3DVeilCurtainRodFinial(r, game, open, zSide, t, reduced);
    s.pop();
    s.push().translate(cx, topY - 3.2, zSide * 18.5).rotateZ(reduced ? 0 : Math.sin(t * 2.4 + zSide) * 0.12).scale(2.5, 3.1, 2.5);
    r.draw('bellDome', '#f2cf88', { roughness: 0.20, emissive: open ? 0.54 : 0.18, doubleSided: true });
    s.pop();
    // Draped Velvet Side Wings (parted wide with gold tiebacks when open!)
    const zPos = zSide * (open ? 16.5 : 10.5);
    s.push().translate(cx, cy, zPos).scale(g.w * 0.48 + 4, g.h * 0.94, open ? 5.5 : 8.5);
    r.draw('coat', open ? '#24469c' : '#c8244c', { alpha: open ? 0.62 : 0.88, roughness: 0.36, emissive: open ? 0.24 : 0.34, rim: 0.64, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(cx + 4.8, cy - 12, zPos);
    draw3DVeilTiebackChapterBrooch(r, game, zSide, open, t, reduced);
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
    r.draw('softBox', '#182e72', { roughness: 0.42, rim: 0.52, rimColor: '#9ec8ff' });
    s.pop();
    s.push().translate(cx, -(g.y + g.h - 17), 0).scale(g.w + 24, 2.4, 37);
    r.draw('box', '#ffd86b', { roughness: 0.20, emissive: 0.36 });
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

/** drawStorybookPill：执行当前视图或图元节点的纯表现层绘制渲染。 */
function drawStorybookPill(c, x, y, text, fg, bg = '#0c1840eb', border = '#ffd86b78', font = `11px ${FONT}`) {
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

/** drawWorldTextOverlays：执行当前视图或图元节点的纯表现层绘制渲染。 */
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
    const fg = latched ? '#f6d894' : on ? (th.spirit || '#9eceff') : (th.light || '#ecd598');
    drawStorybookPill(c, pt[0], pt[1], latched ? '诗灯已留住门' : on ? '身体留住了门' : '身体踏板', fg, '#0c1840eb', latched || on ? '#9eceff88' : '#ffd86b66');
  }

  for (let i = 0; i < (game.memories?.length || 0); i++) {
    const m = game.memories[i];
    if (m.collected) continue;
    const bob = game.options?.reducedMotion ? 0 : Math.sin(t * 2.0 + m.x * (game.mode === 'festival' ? 1 : 0.05)) * 4.8;
    if (game.mode === 'festival') {
      const actor = game.form === 'soul' ? game.soul : { x: game.body.x, y: game.body.y - 35 };
      if (game.compassTime > 0 || Math.hypot(actor.x - m.x, actor.y - m.y) < 125) {
        const pt = proj(m.x, m.y + bob + 39, 10);
        if (pt) drawStorybookPill(c, pt[0], pt[1], m.name || '节日礼物', th.light || '#ffe294', '#0c1840eb', '#ffd86b80');
      }
    } else if (game.isFirstTicket?.(i)) {
      const pt = proj(m.x, m.y + bob + 34, 8);
      if (pt) drawStorybookPill(c, pt[0], pt[1], '✦ 去程票', '#fae3b4', '#0c1840eb', '#ffd86b80');
    } else if (game.isGreenhouseSeed?.(i)) {
      const pt = proj(m.x, m.y + 34, 8);
      if (pt) drawStorybookPill(c, pt[0], pt[1], '🌱 最后一粒种子', '#fff0c8', '#0c1840eb', '#ffd86b80');
    }
  }

  for (let i = 0; i < (game.lanterns?.length || 0); i++) {
    const l = game.lanterns[i];
    const y = l.y + (game.options?.reducedMotion ? 0 : Math.sin(t * 1.2 + i) * 4);
    const pt = proj(l.x, y + 69, 0);
    if (pt) {
      drawStorybookPill(c, pt[0], pt[1], l.lit ? '✦ 已点亮' : `诗灯 · ${i + 1}`, l.lit ? (th.light || '#f6d692') : (th.spirit || '#98ceff'), '#0b163ce8', l.lit ? '#ffd86b73' : '#98ceff59', `10px ${FONT}`);
    }
    if (!l.lit && game.form === 'soul' && Math.hypot(l.x - game.soul.x, l.y - game.soul.y) <= DREAM_PHYSICS.pulseRadius) {
      const hintPt = proj(l.x, y - 92, 0);
      if (hintPt) {
        drawStorybookPill(c, hintPt[0], hintPt[1], '空格 / Q 共鸣', th.light || '#ffe4a6', '#12245ef0', '#ffd86b99');
      }
    }
  }

  const dangerActor = game.form === 'soul' ? game.soul : { x: game.body.x, y: game.body.y - 34 };
  for (const h of game.hazards || []) {
    if (h.frozen > 0) {
      const pt = proj(h.px, h.py + h.r + 24, 4);
      if (pt) {
        drawStorybookPill(c, pt[0], pt[1], `❄ 静止 ${h.frozen.toFixed(1)}s`, '#bff8ff', '#0e2054eb', '#8ceeff88', `bold 11px ${FONT}`);
      }
    } else if (dangerActor && Math.hypot(h.px - dangerActor.x, h.py - dangerActor.y) < 300) {
      const pt = proj(h.px, h.py - h.r - 18, 6);
      if (pt) {
        const label = h.kind === 'pendulum' ? '☠ 危险骷髅锤' : '💣 小心炸弹';
        const w = h.kind === 'pendulum' ? 78 : 72;
        c.beginPath();
        c.roundRect(pt[0] - w * 0.5, pt[1] - 11, w, 17, 8);
        c.fillStyle = '#141a48eb';
        c.fill();
        c.strokeStyle = '#ff4d6dc4';
        c.lineWidth = 1;
        c.stroke();
        c.font = `bold 10px ${FONT}`;
        c.fillStyle = '#fff0f4';
        c.fillText(label, pt[0], pt[1] + 1);
      }
    }
  }

  if (game.level?.exit) {
    const pt = proj(game.level.exit.x, game.level.exit.y - 196, -14);
    if (pt) {
      const open = game.exitReady();
      const exitText = open ? (game.mode === 'festival' ? '✦ 寄出节日包裹' : '✦ 把信带向下一站') : (game.mode === 'festival' ? '两盏谜灯 · 三份礼物' : '等待两盏诗灯');
      drawStorybookPill(c, pt[0], pt[1], exitText, open ? (th.light || '#ffe28a') : (th.mist || '#cfe2ff'), '#0c1840eb', open ? '#ffd86b99' : '#8cb8ff66', `bold 12px ${FONT}`);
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
        c.fillStyle = '#0c1840eb';
        c.fill();
        c.strokeStyle = '#ffd86b88';
        c.lineWidth = 0.95;
        c.stroke();
        c.fillStyle = '#fff7e2';
        c.fillText(text, pt[0], pt[1]);
      } else {
        c.fillStyle = '#fff6e0';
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
          c.fillStyle = '#0c1840eb';
          c.fill();
          c.strokeStyle = '#ffd86b99';
          c.lineWidth = 1;
          c.stroke();
          c.fillStyle = '#fff7e2';
          c.font = `11px ${FONT}`;
          c.fillText('Q · 聊一聊', nearPt[0], nearPt[1] + 4);
        }
      }
    }
  }

  for (const aw of game.getStoryAwakeningViews?.() || []) {
    const p = clamp(finite(aw?.progress, 0), 0, 1);
    if (!aw?.anchor || p <= 0.25 || typeof aw.title !== 'string' || !aw.title) continue;
    const awPt = proj(aw.anchor.x, aw.anchor.y + 18, -8);
    if (awPt) {
      drawStorybookPill(c, awPt[0], awPt[1], `✦ ${aw.title}`, aw.accent || th.light || '#ffe8a4', '#0c1840e8', '#ffd86b80', `10px ${FONT}`);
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
/** 在滚轮俯仰或鼠标拖拽环绕视角期间绘制轻量级双轴云台 HUD 指示胶囊。 */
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
  c.fillStyle = '#0b163ce8';
  c.fill();
  c.strokeStyle = '#ffd86b80';
  c.lineWidth = 1;
  c.stroke();

  const cx = px + 18, cy = py + pillH * 0.5;
  c.strokeStyle = '#f5dfa855';
  c.lineWidth = 1;
  c.beginPath(); c.arc(cx, cy, 9.2, 0, TAU); c.stroke();
  c.strokeStyle = '#98ceffcc';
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
 * 为 DreamGame 实例挂载实时 WebGL 3D 微缩景观渲染管线、正面立体角色姿态以及滚轮俯仰/拖拽环绕视角控制。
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
  const baseDrawBackground = typeof game.drawBackground === 'function' ? game.drawBackground.bind(game) : null;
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

  if (baseDrawBackground) {
    game.drawBackground = function (c, w, h, t) {
      if (isActive()) return;
      return baseDrawBackground(c, w, h, t);
    };
  }
  game.drawArchitecture = function (c, t) {
    if (isActive()) return;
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

/** renderDream3DPass：执行当前视图或图元节点的纯表现层绘制渲染。 */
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
  const rimColor = mixRgb([1.0, 0.95, 0.80], parseHexColor(theme.light, [1.0, 0.88, 0.64]), 0.35);
  const fogColor = parseHexColor(theme.sky?.[0] || '#09112b', [0.04, 0.07, 0.17]);

  const character = game.getCharacterPresentation(t);
  const presentedSoul = game.getSoulPresentation(character);

  r.clearLights();
  if (presentedSoul && presentedSoul.alpha > 0.08) {
    r.addPointLight(
      presentedSoul.x,
      -presentedSoul.y,
      26,
      210,
      theme.spirit || '#98ceff',
      0.88 * clamp(presentedSoul.alpha, 0, 1)
    );
  }
  // v127.0.0: Permanent Warm Traveler Key-Spotlight so Ashi & Companion Cat stand out crisply against every night chapter sky!
  r.addPointLight(game.body.x, -(game.body.y - 38), 46, 260, '#fffaf0', 1.05);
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
      lamp.lit ? (theme.light || '#ffdc96') : (theme.spirit || '#98ceff'),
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
    fogStart: -72,
    fogSpan: 310,
    fogMax: 0.78,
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
  for (const hazard of game.hazards) draw3DHazard(r, hazard, t, reduced, game);

  // 3. 3D Story Friends & All 10 3D Festival Host Friends (facing along stage toward Ashi)
  let nearAnyFriend = false;
  if (game.mode === 'story') {
    for (const npc of game.level.npcs || []) {
      const npcView = game.getStoryNPCView(npc);
      if (npcView) {
        if (npcView.near) {
          nearAnyFriend = true;
          if (game.form === 'body') draw3DNpcGreetingHalo(r, npcView.x, npcView.y, t, reduced, npcView.motif || '');
        }
        r.drawShadow(npcView.x, -npcView.y + 0.6, -6, npcView.motif === 'whale' ? 32 : 24, 16, 0.34);
        draw3DStoryNPC(r, npcView, t, reduced, 0);
      }
    }
  } else if (game.mode === 'festival') {
    const festId = game.festivalId || 'halloween';
    const festDress = getOutfitPalette(festId);
    for (const npc of game.level.npcs || []) {
      const near = game.form === 'body' && Math.abs(game.body.x - npc.x) < 98 && Math.abs(game.body.y - npc.y) < 90;
      if (near) {
        nearAnyFriend = true;
        draw3DNpcGreetingHalo(r, npc.x, npc.y, t, reduced, festId);
      }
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
      r.drawHalo?.(compView.x, -(compView.y - 18), -8, 26, 26, '#ffe69c', 0.26);
      r.drawShadow(compView.x, -compView.y + 0.6, -6, 17, 12, 0.34);
      const catStageKey = game.level?.festivalId || ('story-' + (Number.isInteger(game.chapterIndex) ? game.chapterIndex : 0));
      draw3DCompanionCat(r, { ...compView, pawWave: Boolean(compView.pawWave || soulCloseToCat), stageKey: catStageKey }, game.body.face, 0);
    }
  }

  // 5. 3D Spirit Pearl Tether
  if (game.form === 'soul') {
    draw3DSpiritTether(r, character, presentedSoul, theme.spirit || '#98ceff', t, reduced, game);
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

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(game.body.x, -(game.body.y - 32), -3, 38, 46, '#ffe69c', 0.28);
    if (game.capOpen > 0.05) {
      r.drawHalo(game.body.x, -(game.body.y - 68), 2, 46 * game.capOpen, 34 * game.capOpen, theme.light || '#ffe0a2', 0.32 * game.capOpen);
    }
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

  const lostStageView = game.lostCase?.getView?.();
  const nearMystery = (game.memories || []).some(m => !m.collected && Math.hypot(m.x - game.body.x, m.y - (game.body.y - 36)) < 135)
    || (game.lanterns || []).some(l => !l.lit && Math.hypot(l.x - game.body.x, l.y - (game.body.y - 40)) < 150)
    || Boolean(game.capActivity?.getView?.()?.anchor?.inRange)
    || Boolean(lostStageView?.box?.nearby || lostStageView?.nearBox);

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
    stageKey: game.level?.festivalId || ('story-' + (Number.isInteger(game.chapterIndex) ? game.chapterIndex : 0)),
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
      ...(game.lanterns || []).filter(l => !l.lit).map(l => ({ x: l.x, y: l.y, col: theme.spirit || '#98ceff' })),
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
    cs.push().rotateX(0.32).rotateZ(reduced ? 0.45 : t * 1.35).scale(24.5, 24.5, 1.3);
    r.draw('ringedDisc', '#a8d8ff', { alpha: cAlpha * 0.30, emissive: 0.90, doubleSided: true, depthWrite: false });
    cs.pop();
    cs.push().rotateX(0.32).rotateZ(reduced ? 0.2 : t * 1.1).scale(34, 34, 2.8);
    r.draw('thinTorus', '#f6d588', { alpha: cAlpha * 0.78, emissive: 0.88, depthWrite: false });
    cs.pop();
    for (let cp = 0; cp < 4; cp++) {
      const ca = (cp / 4) * TAU + (reduced ? 0.3 : -t * 0.9);
      cs.push().rotateX(0.32).translate(Math.cos(ca) * 34, Math.sin(ca) * 34, 0.2).scale(1.35, 1.05, 1.35);
      r.draw('bellDome', '#f6d588', { alpha: cAlpha * 0.82, emissive: 0.84, depthWrite: false });
      cs.pop();
      cs.push().rotateX(0.32).translate(Math.cos(ca) * 34, Math.sin(ca) * 34, 1.2).scale(1.85);
      r.draw('star3d', '#fff4cc', { alpha: cAlpha * 0.88, emissive: 0.94, depthWrite: false });
      cs.pop();
    }
    draw3DStarCompassChapterDial(r, game, cAlpha, t, reduced);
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
        r.draw('twistedRibbon', '#acd8ff', { alpha: cAlpha * 0.62, emissive: 0.90, doubleSided: true, depthWrite: false });
        cs.pop();
        for (const wk of [-4.8, -9.2]) {
          cs.push().translate(wk, 0, 0.2).scale(1.15);
          r.draw('lowSphere', '#fff4cc', { alpha: cAlpha * 0.78, emissive: 0.92, depthWrite: false });
          cs.pop();
        }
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
        r.draw('twistedRibbon', side < 0 ? '#ffe8a4' : (theme.spirit || '#98ceff'), { alpha: eAlpha * 0.56, emissive: 0.90, doubleSided: true, depthWrite: false });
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
  const ffSpirit = theme.spirit || '#98ceff';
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
    s.push().translate(fx, -fy - 3.6 * (1 - p * 0.25), 9.6);
    draw3DThoughtFlightStageEmblem(r, game, p, t, reduced);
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
      dreamParticles.push({ x: p.x, y: -p.y, z: 10, scale: p.size * 1.05, color: p.color || theme.spirit || '#98ceff', alpha: a });
    }
    drawParticleBatch(r, 'lowSphere', dreamParticles, { emissive: 0.80, depthWrite: false });
  }
  // 3D Blooming Starlight Lotus Resonance Wave (`game.pulses`)
  for (const pulse of game.pulses || []) {
    const a = clamp((1 - pulse.age / 0.8) * 0.68, 0, 1);
    if (a <= 0.02 || pulse.r <= 1) continue;
    s.push().translate(pulse.x, -pulse.y, 12);
    s.push().rotateX(Math.PI * 0.45).scale(pulse.r * 1.04, pulse.r * 1.04, pulse.r * 0.22);
    r.draw('ringedDisc', theme.spirit || '#98ceff', { alpha: a * 0.64, emissive: 0.94, aniso: 1.05, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.45).scale(pulse.r, pulse.r, pulse.r * 0.36);
    r.draw('thinTorus', theme.spirit || '#98ceff', { alpha: a, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.45).scale(pulse.r * 0.66, pulse.r * 0.66, pulse.r * 0.24);
    r.draw('thinTorus', theme.light || '#ffe4a2', { alpha: a * 0.78, emissive: 0.92, depthWrite: false });
    s.pop();
    draw3DSoulPulseChapterLotusCrest(r, game, a, pulse.r, t, reduced);
    for (let pk = 0; pk < 6; pk++) {
      const pa = (pk / 6) * TAU + (reduced ? 0 : t * 2.2);
      s.push().translate(Math.cos(pa) * pulse.r * 0.94, Math.sin(pa) * pulse.r * 0.42, Math.sin(pa) * 10).rotateY(t * 3).scale(2.8 * a + 0.8);
      r.draw('star3d', pk % 2 === 0 ? (theme.light || '#fff0be') : (theme.spirit || '#acd8ff'), { alpha: a * 0.92, emissive: 0.96, depthWrite: false });
      s.pop();
      if (pk % 2 === 1) {
        s.push().translate(Math.cos(pa) * pulse.r * 0.82, Math.sin(pa) * pulse.r * 0.36, 3).rotateZ(pa + Math.PI * 0.5).scale(2.4 * a + 0.7, 2.4 * a + 0.7, 0.9);
        r.draw('crescent3d', '#ffe8a4', { alpha: a * 0.82, emissive: 0.94, depthWrite: false });
        s.pop();
      } else {
        s.push().translate(Math.cos(pa) * pulse.r * 0.86, Math.sin(pa) * pulse.r * 0.38, 2).scale(1.35 * a + 0.45, 1.05 * a + 0.35, 1.35 * a + 0.45);
        r.draw('bellDome', '#f6d588', { alpha: a * 0.80, emissive: 0.88, depthWrite: false });
        s.pop();
      }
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
  if (typeof c2d.fillRect === 'function') {
    const skyTop = theme.sky?.[0] || '#0b1128';
    const skyMid = theme.sky?.[1] || '#172552';
    const skyHorizon = theme.horizon || '#354d8c';
    if (typeof c2d.createLinearGradient === 'function') {
      const grad = c2d.createLinearGradient(0, 0, 0, pixelH);
      grad.addColorStop(0, skyTop);
      grad.addColorStop(0.56, skyMid);
      grad.addColorStop(0.86, skyHorizon);
      grad.addColorStop(1, theme.ground || '#121b38');
      c2d.fillStyle = grad;
    } else {
      c2d.fillStyle = skyMid;
    }
    c2d.fillRect(0, 0, pixelW, pixelH);
    if (typeof c2d.createRadialGradient === 'function') {
      const worldW = Math.max(1200, finite(game.level?.width, 2200));
      const progress = clamp(finite(game.camera, 0) / Math.max(1, worldW - finite(game.viewWidth, 960)), 0, 1);
      const litSeals = (game.lanterns || []).filter(l => l?.lit).length;
      const moonX = pixelW * (0.30 - progress * 0.06);
      const moonY = pixelH * 0.22;
      const moonGlow = c2d.createRadialGradient(moonX, moonY, 0, moonX, moonY, pixelW * 0.46);
      moonGlow.addColorStop(0, 'rgba(158, 207, 255, 0.20)');
      moonGlow.addColorStop(0.55, 'rgba(142, 200, 255, 0.07)');
      moonGlow.addColorStop(1, 'rgba(11, 17, 40, 0)');
      c2d.fillStyle = moonGlow;
      c2d.fillRect(0, 0, pixelW, pixelH);
      const dawnX = pixelW * (0.78 + progress * 0.08);
      const dawnY = pixelH * 0.78;
      const dawnAlpha = 0.12 + progress * 0.10 + litSeals * 0.05;
      const dawnGlow = c2d.createRadialGradient(dawnX, dawnY, 0, dawnX, dawnY, pixelW * 0.52);
      dawnGlow.addColorStop(0, `rgba(255, 216, 107, ${dawnAlpha.toFixed(3)})`);
      dawnGlow.addColorStop(0.5, `rgba(255, 170, 92, ${(dawnAlpha * 0.42).toFixed(3)})`);
      dawnGlow.addColorStop(1, 'rgba(11, 17, 40, 0)');
      c2d.fillStyle = dawnGlow;
      c2d.fillRect(0, 0, pixelW, pixelH);
    }
  }
  c2d.drawImage(r.canvas, 0, 0);
  c2d.restore();

  drawWorldTextOverlays(c2d, game, t, r.viewProj, canvasTop, canvasHeight);

  if (compassTimer > 0.02) {
    draw3DGimbalOverlay(c2d, game, azimuth, tumble, compassTimer);
  }
}

/** 在失物物归原主返场阶段，于受赠伙伴头顶渲染 6 类专属 3D 重逢微缩雕塑。 */
export function draw3DLostEncoreSculpture(r, encore, time = 0, reduced = false) {
  if (!r || !encore?.recipient || !Number.isFinite(encore.recipient.x) || !Number.isFinite(encore.recipient.y)) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const rx = encore.recipient.x;
  const ry = -(encore.recipient.y - 48);
  const accent = typeof encore.accent === 'string' && encore.accent ? encore.accent : '#ffd86b';
  const kind = String(encore.kind || '');
  const detail = String(encore.detail || '');
  const bob = reduced ? 0 : Math.sin(t * 2.2) * 1.8;
  const sway = reduced ? 0.16 : Math.sin(t * 1.2) * 0.24;

  if (typeof r.drawHalo === 'function') {
    r.drawHalo(rx, ry, -4, 52, 42, accent, 0.42);
  }
  s.push().translate(rx, ry, -4);
  s.push().rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.2 : t * 1.15).scale(21.5, 21.5, 1.3);
  r.draw('ringedDisc', accent, { alpha: 0.48, emissive: 0.92, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateX(Math.PI * 0.46).scale(23.2, 23.2, 1.5);
  r.draw('thinTorus', '#ff3860', { alpha: 0.86, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, -1.2, 12.8);
  draw3DLostEncoreReceiptPlaque(r, encore, t, reduced);
  s.pop();
  draw3DLostEncoreSideGarlandSwags(r, encore, t, reduced);
  s.push().translate(0, 6.2, 1.6).rotateZ(Math.PI * 0.5).scale(4.6, 4.6, 1.4);
  r.draw('crescent3d', '#fff6d6', { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  for (let k = 0; k < 4; k++) {
    const ka = (k / 4) * TAU + (reduced ? 0.3 : t * 2.0);
    s.push().translate(Math.cos(ka) * 17.2, 3.8 + Math.sin(ka * 2) * 3.2, Math.sin(ka) * 8 + 1.5).rotateZ(ka).scale(2.05);
    r.draw('star3d', k % 2 === 0 ? '#ffd86b' : '#fffaf0', { alpha: 0.92, emissive: 0.96, depthWrite: false });
    s.pop();
  }

  s.push().translate(0, 15.5 + bob, 2.2).rotateY(sway);
  if (kind === 'train') {
    s.push().scale(15.2, 7.6, 7.2);
    r.draw('softBox', '#24489e', { roughness: 0.30, emissive: 0.42, rim: 0.80, rimColor: '#9ecfff' });
    s.pop();
    s.push().translate(-2.4, 5.2, 0).scale(8.8, 3.8, 7.6);
    r.draw('softBox', '#ffd86b', { roughness: 0.22, emissive: 0.68 });
    s.pop();
    s.push().translate(4.8, 5.8, 0).scale(1.8, 5.6, 1.8);
    r.draw('cylinder', '#ffd86b', { roughness: 0.20, emissive: 0.62 });
    s.pop();
    s.push().translate(5.2, 10.4, 0).scale(2.4);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(8.4, 0.8, 0).scale(1.95);
    r.draw('star3d', '#ff2e55', { emissive: 0.95 });
    s.pop();
    if (detail === 'waiting-bench') {
      s.push().translate(-11.4, -3.0, 1.2).scale(6.8, 2.6, 3.6);
      r.draw('softBox', '#8ec8ff', { roughness: 0.26, emissive: 0.66 });
      s.pop();
    }
  } else if (kind === 'candy') {
    s.push().scale(6.8, 9.4, 6.8);
    r.draw('cylinder', '#9ecfff', { alpha: 0.86, roughness: 0.16, emissive: 0.56 });
    s.pop();
    s.push().translate(0, 5.8, 0).scale(5.6, 3.2, 5.6);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 10.6, 1.4).scale(3.4);
    r.draw('sphere', detail === 'postal-sweet' ? '#ff3860' : '#ffaa5c', { roughness: 0.22, emissive: 0.76 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 5.2, 10.6, 1.4).rotateZ(wSide * -0.28).scale(wSide * 3.6, 1.8, 1.0);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.82 });
      s.pop();
    }
  } else if (kind === 'window') {
    s.push().scale(12.6, 13.8, 2.6);
    r.draw('arch', '#fffbf2', { roughness: 0.26, emissive: 0.56 });
    s.pop();
    for (const shSide of [-1, 1]) {
      s.push().translate(shSide * 8.4, -0.6, 0.8).rotateY(shSide * -0.36).scale(4.2, 10.8, 1.2);
      r.draw('softBox', shSide < 0 ? '#ff3860' : '#ffd86b', { roughness: 0.24, emissive: 0.64 });
      s.pop();
    }
    s.push().translate(0, 0.6, 2.2).scale(7.6, 5.4, 1.4);
    r.draw('softBox', '#fffaf0', { roughness: 0.22, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 0.8, 3.2).scale(2.35);
    r.draw('heart3d', '#ff2e55', { emissive: 0.92 });
    s.pop();
  } else if (kind === 'sprout') {
    s.push().translate(0, -3.2, 0).scale(5.8, 7.6, 5.8);
    r.draw('taperCyl', '#ffaa5c', { roughness: 0.34, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.0, 0).scale(6.4, 1.6, 6.4);
    r.draw('torus', '#ffd86b', { roughness: 0.20, emissive: 0.64 });
    s.pop();
    s.push().translate(0, 5.2, 0).scale(1.2, 7.6, 1.2);
    r.draw('cylinder', '#ffd86b', { roughness: 0.24, emissive: 0.68 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 3.8, 5.2, 0).rotateZ(lSide * -0.46).scale(lSide * 3.8, 1.7, 1.6);
      r.draw('wing', '#9ecfff', { roughness: 0.24, emissive: 0.72 });
      s.pop();
    }
    if (detail === 'shade') {
      s.push().translate(0, 10.2, 0).scale(6.4, 4.2, 6.4);
      r.draw('mushroom', '#ff2e55', { roughness: 0.26, emissive: 0.68 });
      s.pop();
    } else {
      s.push().translate(0, 9.8, 0).scale(3.6);
      r.draw('star3d', '#ff3860', { emissive: 0.92 });
      s.pop();
    }
  } else if (kind === 'echo') {
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 5.2, -1.8, 0).rotateZ(bSide * -0.22).scale(9.6, 1.6, 7.4);
      r.draw('softBox', '#fffbf2', { roughness: 0.26, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(0, -2.6, 0).scale(2.2, 1.8, 7.8);
    r.draw('box', '#d9224b', { roughness: 0.28, emissive: 0.52 });
    s.pop();
    for (let n = 0; n < 4; n++) {
      s.push().translate(-6 + n * 4, 4.2 + n * 2.4, n % 2 === 0 ? 1.2 : -0.8).scale(1.75);
      r.draw(detail === 'bubble' ? 'thinTorus' : 'star3d', n % 2 === 0 ? '#ffd86b' : '#8ec8ff', { alpha: 0.94, emissive: 0.94, depthWrite: false });
      s.pop();
    }
  } else {
    s.push().translate(0, -2.0, 0).scale(11.6, 2.2, 8.6);
    r.draw('cylinder', '#fffbf2', { roughness: 0.28, emissive: 0.56 });
    s.pop();
    s.push().translate(0, 1.8, 0).scale(4.8, 3.6, 4.8);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.74 });
    s.pop();
    s.push().translate(0, 7.4, 0).rotateY(reduced ? 0.2 : t * 2.2).scale(1.4, 6.8, 1.4);
    r.draw('twistedRibbon', '#fffaf0', { alpha: 0.78, emissive: 0.92, doubleSided: true, depthWrite: false });
    s.pop();
    if (detail === 'extra-chair') {
      s.push().translate(9.6, 1.4, -1.2).scale(3.8, 7.6, 1.4);
      r.draw('softBox', '#ffaa5c', { roughness: 0.28, emissive: 0.62 });
      s.pop();
    }
  }
  draw3DLostEncoreVariantHalo(r, kind, detail, t, reduced);
  s.pop();
  s.pop();
}

/** 当阿拾走近可交谈的剧情或节庆伙伴时，在伙伴脚下绘制鎏金迎宾星光光环与头顶悬浮交谈信物徽记。 */
export function draw3DNpcGreetingHalo(r, x, y, time = 0, reduced = false, motifOrFestivalId = '') {
  if (!r || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  s.push().translate(x, -y + 1.2, -6);
  s.push().rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.25 : t * 1.05).scale(24.5, 15.5, 1.2);
  r.draw('ringedDisc', '#ffd86b', { alpha: 0.42, emissive: 0.92, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().rotateX(Math.PI * 0.5).scale(26.5, 16.8, 1.3);
  r.draw('thinTorus', '#9ecfff', { alpha: 0.84, emissive: 0.90, depthWrite: false });
  s.pop();
  for (const gSide of [-1, 1]) {
    const ga = (reduced ? 0.4 : t * 1.9) + (gSide > 0 ? Math.PI : 0);
    s.push().translate(Math.cos(ga) * 24, 3.2 + (reduced ? 0 : Math.sin(t * 2.8 + gSide) * 1.4), Math.sin(ga) * 14).rotateZ(ga).scale(1.85);
    r.draw('star3d', gSide > 0 ? '#ffd86b' : '#fffaf0', { alpha: 0.92, emissive: 0.96, depthWrite: false });
    s.pop();
  }
  const tag = String(motifOrFestivalId || '').trim();
  if (tag) {
    const crestY = 74 + (reduced ? 0 : Math.sin(t * 2.4) * 2.2);
    const spin = reduced ? 0.22 : t * 1.35;
    s.push().translate(0, crestY, 4).rotateY(spin);
    s.push().scale(4.6, 4.6, 0.85);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.86, emissive: 0.9, depthWrite: false });
    s.pop();
    draw3DNpcOverheadConversationSignet(r, tag, t, reduced);
    s.pop();
  }
  s.pop();
}

/** 绘制十六幕脑洞借景星轨上滑行的专属 3D 微缩信使雕塑（小火车、嫩芽、纸月、纸鲸、怀表、日出及十佳节主角）。 */
export function draw3DCapActivityTraveler(r, actView, time = 0, reduced = false) {
  const tr = actView?.traveler;
  if (!r || !tr || !Number.isFinite(tr.x) || !Number.isFinite(tr.y)) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const trAng = -finite(tr.angle, 0);
  const motif = String(actView.motif || actView.sceneId || 'station');
  const bob = reduced ? 0 : Math.sin(t * 3.2) * 1.2;

  s.push().translate(tr.x, -tr.y, -3).rotateZ(trAng);
  s.push().translate(0, -3.2, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : t * 2.4).scale(10.2, 10.2, 1.1);
  r.draw('ringedDisc', '#ffe8a6', { alpha: 0.54, emissive: 0.88, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -3.5, 0).rotateX(Math.PI * 0.5).scale(11.6, 11.6, 0.95);
  r.draw('thinTorus', '#b2dcff', { alpha: 0.72, emissive: 0.90, depthWrite: false });
  s.pop();
  s.push().translate(0, -1.8, 0).scale(8.4, 2.2, 5.8);
  r.draw('softBox', actView.accent || '#f7dca0', { roughness: 0.26, emissive: 0.52, rim: 0.52 });
  s.pop();
  if (!reduced) {
    s.push().translate(-8.8, 0.4, 0).rotateZ(Math.PI * 0.5).rotateY(t * 3.5).scale(1.6, 8.8, 1.6);
    r.draw('twistedRibbon', '#8ec8ff', { alpha: 0.64, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
  }

  s.push().translate(0, 1.8 + bob, 0.6);
  if (motif === 'station' || motif === 'story-0') {
    s.push().scale(10.4, 5.6, 5.4);
    r.draw('softBox', '#24489e', { roughness: 0.28, emissive: 0.45, rim: 0.78, rimColor: '#9ecfff' });
    s.pop();
    s.push().translate(-2.2, 3.8, 0).scale(5.8, 3.2, 5.6);
    r.draw('softBox', '#ffd86b', { roughness: 0.20, emissive: 0.68 });
    s.pop();
    s.push().translate(3.4, 4.2, 0).scale(1.5, 4.4, 1.5);
    r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(3.8, 7.6, 0).scale(1.9);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (motif === 'sprout' || motif === 'story-1') {
    s.push().scale(4.6, 5.4, 4.6);
    r.draw('taperCyl', '#ffaa5c', { roughness: 0.34, emissive: 0.42 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(0, 3.6, lSide * 2.8).rotateX(lSide * 0.48).scale(3.6, 1.4, 2.2);
      r.draw('wing', '#ffd86b', { roughness: 0.20, emissive: 0.76 });
      s.pop();
    }
    s.push().translate(0, 5.8, 0).scale(2.4);
    r.draw('heart3d', '#ff2e55', { roughness: 0.22, emissive: 0.78 });
    s.pop();
  } else if (motif === 'moon' || motif === 'story-2') {
    s.push().translate(0, 2.2, 0).rotateZ(Math.PI * 0.18).scale(6.2, 6.2, 1.8);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 1.8, 0).rotateX(0.42).scale(6.8, 6.8, 1.2);
    r.draw('thinTorus', '#ff3860', { roughness: 0.20, emissive: 0.74 });
    s.pop();
  } else if (motif === 'whale' || motif === 'story-3') {
    s.push().scale(7.2, 4.2, 4.6);
    r.draw('lowSphere', '#8ec8ff', { roughness: 0.24, emissive: 0.56, rim: 0.82, rimColor: '#fffbf2' });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(-0.8, 1.8, fSide * 4.2).rotateX(fSide * 0.42).scale(4.2, 1.2, 2.6);
      r.draw('wing', '#fffbf2', { roughness: 0.22, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(-6.4, 1.4, 0).rotateZ(0.42).scale(2.8, 1.6, 2.2);
    r.draw('wing', '#ffd86b', { roughness: 0.20, emissive: 0.76 });
    s.pop();
  } else if (motif === 'clock' || motif === 'story-4') {
    s.push().rotateX(Math.PI * 0.5).scale(5.6, 2.2, 5.6);
    r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(0, 0, 1.3).rotateZ(reduced ? 0.3 : t * 2.2).scale(4.2, 4.2, 1.2);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.20, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 1.4, 1.8).scale(0.9, 3.2, 0.8);
    r.draw('box', '#ff2e55', { roughness: 0.22, emissive: 0.78 });
    s.pop();
  } else if (motif === 'dawn' || motif === 'story-5') {
    s.push().scale(4.6);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.push().rotateZ(reduced ? 0.2 : t * 1.8).scale(6.8, 6.8, 1.4);
    r.draw('star3d', '#ffaa5c', { roughness: 0.18, emissive: 0.86 });
    s.pop();
    s.push().translate(3.2, -1.6, 2.2).scale(5.4, 3.8, 1.4);
    r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.68 });
    s.pop();
  } else if (motif === 'pumpkin' || motif === 'halloween') {
    s.push().scale(5.4, 4.4, 5.4);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.28, emissive: 0.64 });
    s.pop();
    s.push().translate(0, 4.8, 0).rotateZ(-0.14).scale(3.8, 5.2, 3.8);
    r.draw('cone', '#24489e', { roughness: 0.30, emissive: 0.42, rim: 0.75, rimColor: '#ffd86b' });
    s.pop();
  } else if (motif === 'table' || motif === 'thanksgiving') {
    s.push().rotateX(Math.PI).scale(4.8, 3.4, 4.8);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.24, emissive: 0.58 });
    s.pop();
    s.push().translate(-4.6, 2.8, 0).rotateZ(0.86).scale(1.1, 6.8, 1.1);
    r.draw('cylinder', '#ffd86b', { roughness: 0.20, emissive: 0.62 });
    s.pop();
    s.push().translate(0.8, 3.8, 0).scale(1.8);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.90, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (motif === 'bell' || motif === 'christmas') {
    for (const bSide of [-1, 1]) {
      s.push().translate(0, 1.6, bSide * 2.4).rotateX(bSide * 0.22).scale(3.6, 4.4, 3.6);
      r.draw('bellDome', '#ffd86b', { roughness: 0.16, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(0, 4.6, 0).scale(3.8, 1.8, 2.8);
    r.draw('wing', '#ff2e55', { roughness: 0.22, emissive: 0.76 });
    s.pop();
  } else if (motif === 'firework' || motif === 'newyear') {
    s.push().scale(2.4, 6.2, 2.4);
    r.draw('cylinder', '#ff2e55', { roughness: 0.22, emissive: 0.66 });
    s.pop();
    s.push().translate(0, 5.6, 0).scale(2.2, 5.2, 2.2);
    r.draw('crystalSpire', '#fff6d6', { roughness: 0.14, emissive: 0.90 });
    s.pop();
    s.push().translate(0, 6.2, 1.4).rotateZ(reduced ? 0.2 : t * 2.6).scale(4.2);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
  } else if (motif === 'nian' || motif === 'spring') {
    s.push().scale(7.6, 5.2, 5.4);
    r.draw('softBox', '#ff2e55', { roughness: 0.26, emissive: 0.58, rim: 0.76, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(2.4, 4.6, 0).rotateZ(-0.2).scale(1.6, 3.6, 1.6);
    r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(-2.2, 2.8, 0).scale(3.2);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.24, emissive: 0.72 });
    s.pop();
  } else if (motif === 'rabbit' || motif === 'lantern') {
    s.push().scale(5.4, 4.6, 4.8);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.22, emissive: 0.76, rim: 0.75, rimColor: '#ffd86b' });
    s.pop();
    for (const eSide of [-1, 1]) {
      s.push().translate(-0.8, 5.2, eSide * 1.8).rotateZ(-0.18).scale(1.1, 4.2, 1.4);
      r.draw('taperCyl', '#ff5c82', { roughness: 0.24, emissive: 0.68 });
      s.pop();
    }
  } else if (motif === 'heart' || motif === 'valentine') {
    s.push().translate(0, 1.8, 0).scale(4.6, 4.6, 3.2);
    r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.78 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(-0.6, 2.4, wSide * 4.4).rotateX(wSide * 0.45).scale(4.2, 1.6, 2.4);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.78 });
      s.pop();
    }
  } else if (motif === 'boat' || motif === 'dragonboat') {
    s.push().scale(7.8, 4.2, 5.2);
    r.draw('boatHull', '#24489e', { roughness: 0.28, emissive: 0.46, rim: 0.80, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(6.4, 2.6, 0).rotateZ(Math.PI * 0.4).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: 0.82 });
    s.pop();
  } else if (motif === 'bridge' || motif === 'qixi') {
    s.push().scale(6.2, 4.0, 4.2);
    r.draw('lowSphere', '#1c3888', { roughness: 0.26, emissive: 0.48, rim: 0.82, rimColor: '#9ecfff' });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(-0.4, 2.2, wSide * 4.2).rotateX(wSide * 0.48).scale(4.6, 1.5, 2.6);
      r.draw('wing', '#9ecfff', { roughness: 0.18, emissive: 0.82 });
      s.pop();
    }
  } else {
    // 'mooncake' / midautumn & safe default
    s.push().scale(5.8, 3.0, 5.8);
    r.draw('cylinder', '#ffd86b', { roughness: 0.22, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(6.2, 6.2, 1.6);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.24, emissive: 0.58 });
    s.pop();
    s.push().translate(0, 2.2, 0).rotateX(Math.PI * 0.5).scale(3.0, 3.0, 1.0);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.18, emissive: 0.86 });
    s.pop();
  }
  s.push().translate(-4.6, 4.4, 0).scale(2.2, 1.6, 2.2);
  r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.68 });
  s.pop();
  draw3DCapTravelerVariantPennant(r, motif, actView?.variant || 0, t, reduced);
  s.push().translate(6.4, 2.2, 0).rotateZ(Math.PI * 0.5).scale(2.2, 2.2, 0.85);
  r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(-7.2, 2.6, 0);
  draw3DCapTravelerWakeLantern(r, motif, t, reduced);
  s.pop();
  s.push().translate(6.2, 1.0, 0.4).scale(2.1);
  r.draw('star3d', '#fff6d6', { emissive: 0.96 });
  s.pop();
  s.pop();
  s.pop();
}

/** 绘制失物招领探案现场悬浮的 6 款待认领立体物证雕塑（车票、糖罐、感谢信、借光种子袋、回声书签、折立座签）。 */
export function draw3DLostMysteryObject(r, objectView, time = 0, reduced = false) {
  if (!r || !objectView || !Number.isFinite(objectView.x) || !Number.isFinite(objectView.y)) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const ox = objectView.x, oy = -objectView.y;
  const motif = String(objectView.motif || 'letter');
  const kBob = reduced ? 0 : Math.sin(t * 2.4) * 2.4;

  s.push().translate(ox, oy - 12 + kBob, -5).rotateZ(reduced ? -0.06 : Math.sin(t * 1.8) * 0.08);
  // Preserved Snow-Ivory keepsake cushion / envelope base + Vivid-Crimson wax seal
  s.push().scale(15.5, 10.8, 2.4);
  r.draw('softBox', '#fffaf0', { roughness: 0.28, emissive: 0.56, rim: 0.80, rimColor: '#ffd86b' });
  s.pop();
  s.push().translate(0, -0.5, 1.5).rotateX(Math.PI * 0.5).scale(3.2, 1.1, 3.2);
  r.draw('cylinder', '#ff3860', { roughness: 0.22, emissive: 0.62 });
  s.pop();

  // Bespoke 3D motif crest floating directly above the keepsake
  if (motif === 'ticket') {
    s.push().translate(0, 7.8, 1.2).scale(11.6, 5.2, 1.8);
    r.draw('box', '#24489e', { roughness: 0.26, emissive: 0.48, rim: 0.78, rimColor: '#9ecfff' });
    s.pop();
    s.push().translate(4.2, 7.8, 2.2).rotateX(Math.PI * 0.5).scale(2.1, 0.9, 2.1);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.82 });
    s.pop();
  } else if (motif === 'candy-jar') {
    s.push().translate(0, 8.6, 1.4).scale(4.6, 6.2, 4.6);
    r.draw('cylinder', '#9ecfff', { alpha: 0.72, roughness: 0.14, emissive: 0.62, depthWrite: false });
    s.pop();
    s.push().translate(0, 12.6, 1.4).scale(4.8, 2.4, 4.8);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.76 });
    s.pop();
  } else if (motif === 'seed-window-bag') {
    s.push().translate(0, 8.8, 1.4).scale(5.4, 6.6, 3.2);
    r.draw('taperCyl', '#ffaa5c', { roughness: 0.30, emissive: 0.54 });
    s.pop();
    s.push().translate(0, 8.8, 3.0).scale(3.8, 3.8, 0.9);
    r.draw('box', '#8ec8ff', { roughness: 0.16, emissive: 0.82 });
    s.pop();
  } else if (motif === 'echo-bookmark') {
    s.push().translate(0, 9.2, 1.4).scale(3.8, 9.4, 1.4);
    r.draw('box', '#24489e', { roughness: 0.24, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 14.8, 1.6).scale(1.6, 3.2, 1.6);
    r.draw('cone', '#ff2e55', { roughness: 0.20, emissive: 0.76 });
    s.pop();
  } else if (motif === 'folded-seat-card') {
    s.push().translate(0, 8.6, 1.4).scale(8.8, 5.4, 4.6);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.22, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 11.8, 1.8).scale(1.4, 5.2, 1.4);
    r.draw('twistedRibbon', '#ffaa5c', { roughness: 0.22, emissive: 0.76 });
    s.pop();
  } else {
    // 'letter' & heartfelt wax-heart postmark
    s.push().translate(0, 8.4, 1.8).scale(3.4, 3.4, 2.2);
    r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.82 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 5.6, 8.6, 1.6).rotateZ(wSide * -0.24).scale(wSide * 3.6, 1.7, 1.0);
      r.draw('wing', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
      s.pop();
    }
  }
  s.push().translate(0, 15.2, 1.8).rotateZ(reduced ? 0.2 : t * 2.1).scale(2.1);
  r.draw('star3d', '#ffd86b', { emissive: 0.94 });
  s.pop();
  draw3DLostMysteryVariantCrown(r, motif, objectView.variant ?? 0, t, reduced);
  draw3DLostMysteryInspectionHalo(r, objectView, t, reduced);
  s.pop();
}

/** 绘制十六幕借景小戏 48 处终点地标底座与随送达进度弹性生长的 3D 微缩景观（接入 actView.growth）。 */
export function draw3DCapActivityDestination(r, dest, actView = {}, time = 0, reduced = false) {
  if (!r || !dest || !Number.isFinite(dest.x) || !Number.isFinite(dest.y)) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const active = actView.phase === 'active' || Boolean(actView.active);
  const slot = Number.isInteger(dest.index) ? dest.index : 0;
  const isTarget = active && slot === actView.targetIndex;
  const motif = String(actView.motif || actView.sceneId || 'station');
  const isGrowing = !reduced && actView.growth && actView.growth.index === slot && Number.isFinite(actView.growth.progress);
  const rawGrowth = isGrowing ? clamp(actView.growth.progress, 0.08, 1) : 1;
  const bloom = isGrowing ? Math.sin(rawGrowth * Math.PI * 0.5) * (1 + 0.14 * Math.sin(rawGrowth * Math.PI)) : 1;

  s.push().translate(dest.x, -dest.y, -6);
  s.push().scale(9.2, 2.8, 9.2);
  r.draw('cylinder', dest.complete ? '#edd092' : '#7c96c8', { roughness: 0.28, emissive: dest.complete ? 0.34 : 0.08 });
  s.pop();
  s.push().translate(0, 0.2, 9.3);
  draw3DCapDestinationPlinthSignet(r, motif, slot, Boolean(dest.complete), isTarget, t, reduced);
  s.pop();
  draw3DCapDestinationSideBannerPosts(r, motif, slot, Boolean(dest.complete), isTarget, t, reduced);

  if (isTarget && !dest.complete) {
    s.push().translate(0, 0.8, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : -t * 1.4).scale(11.6, 11.6, 1.1);
    r.draw('ringedDisc', '#9ecfff', { alpha: 0.44, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
  }

  if (dest.complete || isTarget) {
    const dBob = reduced ? 0 : Math.sin(t * 2.6 + slot) * 1.4;
    s.push().translate(0, 3.8 + dBob * 0.6, 0).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.74 });
    s.pop();
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 5.4, 4.8 + dBob * 0.6, 0).rotateZ(dSide * -0.26).scale(dSide * 3.2, 1.6, 0.9);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.76 });
      s.pop();
    }
    if (dest.complete) {
      s.push().translate(0, 8.2 + dBob * 0.5, 0.4).scale(bloom, bloom, bloom);
      if (slot === 0) {
        if (['sprout', 'midautumn', 'story-1'].includes(motif)) {
          s.push().scale(3.4, 4.2, 3.4);
          r.draw('taperCyl', '#ffaa5c', { roughness: 0.28, emissive: 0.58 });
          s.pop();
        } else if (['moon', 'pumpkin', 'heart', 'story-2', 'halloween', 'valentine'].includes(motif)) {
          s.push().scale(6.6, 4.4, 3.6);
          r.draw('gableRoof', '#ff2e55', { roughness: 0.24, emissive: 0.64 });
          s.pop();
        } else {
          s.push().scale(5.6, 6.2, 2.4);
          r.draw('gothicArch', '#ffd86b', { roughness: 0.20, emissive: 0.72 });
          s.pop();
        }
      } else if (slot === 1) {
        if (['clock', 'moon', 'firework', 'midautumn', 'story-4', 'newyear'].includes(motif)) {
          s.push().rotateZ(reduced ? 0.2 : t * 1.2).scale(4.2, 4.2, 1.3);
          r.draw('gear3d', '#ffd86b', { roughness: 0.20, emissive: 0.74 });
          s.pop();
        } else if (['whale', 'boat', 'story-3', 'dragonboat'].includes(motif)) {
          s.push().scale(5.8, 3.0, 3.8);
          r.draw('boatHull', '#24489e', { roughness: 0.26, emissive: 0.52, rim: 0.78, rimColor: '#9ecfff' });
          s.pop();
        } else {
          s.push().scale(5.4, 4.6, 2.2);
          r.draw('arch', '#9ecfff', { roughness: 0.20, emissive: 0.76 });
          s.pop();
        }
      } else {
        if (['dawn', 'firework', 'story-5', 'newyear'].includes(motif)) {
          s.push().scale(2.4, 5.8, 2.4);
          r.draw('crystalSpire', '#fff6d6', { roughness: 0.14, emissive: 0.88 });
          s.pop();
        } else if (['heart', 'pumpkin', 'valentine', 'halloween'].includes(motif)) {
          s.push().scale(3.2, 3.2, 2.2);
          r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.80 });
          s.pop();
        } else {
          s.push().rotateZ(Math.PI * 0.35).scale(4.2, 4.2, 1.4);
          r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
          s.pop();
        }
      }
      s.pop();
    }
    s.push().translate(0, (dest.complete ? 13.4 : 6.2) + dBob, 0.8).rotateY(t * 1.8).scale(dest.complete ? 3.8 : 2.8);
    r.draw('star3d', dest.complete ? '#ffe89c' : '#a6d6ff', { alpha: dest.complete ? 0.96 : 0.72, emissive: 0.94, depthWrite: false });
    s.pop();
    draw3DCapDestinationSlotCrown(r, motif, slot, Boolean(dest.complete), dBob, t, reduced);
  }
  s.pop();
}

/** 绘制第三幕借月追光三幕共 9 款专属立体小景（窗、风铃、纸鸟、纸船、风筝、星星、灯笼、屋檐、月鱼）及聚光光环。 */
export function draw3DMoonPlayTarget(r, tgt, live = false, time = 0, reduced = false) {
  if (!r || !tgt || !Number.isFinite(tgt.x) || !Number.isFinite(tgt.y)) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const tx = tgt.x, ty = -tgt.y;
  const kind = String(tgt.kind || 'star');
  const charge = clamp(finite(tgt.charge, 0), 0, 1);
  const lit = Boolean(tgt.lit);
  const unfold = lit ? clamp(finite(tgt.unfoldProgress, 1) || 1, 0.35, 1) : (0.72 + charge * 0.28);
  const warmProp = lit || charge > 0.25;
  const propMain = warmProp ? '#fffbf2' : '#8ec8ff';
  const propAcc = warmProp ? '#ffd86b' : '#24489e';
  const bob = reduced ? 0 : Math.sin(t * 2.2 + tx * 0.02) * (lit ? 1.8 : 0.8);

  // Bespoke 3D Borrowed-Moon Stage Prop Miniature
  s.push().translate(tx, ty + bob, -1.2).scale(unfold, unfold, unfold);
  if (kind === 'window') {
    s.push().scale(7.6, 9.2, 2.2);
    r.draw('gothicArch', propAcc, { roughness: 0.22, emissive: warmProp ? 0.76 : 0.36 });
    s.pop();
    s.push().translate(0, 3.2, -0.4).scale(5.4, 6.2, 1.2);
    r.draw('softBox', propMain, { alpha: warmProp ? 0.92 : 0.56, emissive: warmProp ? 0.86 : 0.42, depthWrite: false });
    s.pop();
  } else if (kind === 'bell') {
    s.push().translate(0, 2.4, 0).scale(4.8, 5.6, 4.8);
    r.draw('bellDome', propAcc, { roughness: 0.18, emissive: warmProp ? 0.80 : 0.38 });
    s.pop();
    s.push().translate(0, -4.8, 0).rotateY(reduced ? 0.2 : t * 2.0).scale(1.3, 6.4, 1.3);
    r.draw('twistedRibbon', propMain, { alpha: 0.88, emissive: 0.84, doubleSided: true, depthWrite: false });
    s.pop();
  } else if (kind === 'bird') {
    const flap = reduced ? 0.28 : 0.28 + Math.sin(t * 4.2) * (lit ? 0.22 : 0.08);
    s.push().scale(3.6, 2.4, 3.2);
    r.draw('gem', propMain, { roughness: 0.22, emissive: warmProp ? 0.82 : 0.44 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 4.4, 1.4, 0).rotateZ(wSide * -flap).scale(wSide * 5.2, 2.0, 1.6);
      r.draw('wing', propAcc, { roughness: 0.20, emissive: warmProp ? 0.82 : 0.44 });
      s.pop();
    }
  } else if (kind === 'boat') {
    s.push().scale(7.8, 3.6, 4.6);
    r.draw('boatHull', propAcc, { roughness: 0.26, emissive: warmProp ? 0.72 : 0.38 });
    s.pop();
    s.push().translate(0, 4.2, 0).scale(3.8, 5.4, 1.4);
    r.draw('cone', propMain, { roughness: 0.22, emissive: warmProp ? 0.84 : 0.46 });
    s.pop();
  } else if (kind === 'kite') {
    s.push().rotateZ(0.18).scale(5.2, 6.4, 1.8);
    r.draw('gem', warmProp ? '#ff5c82' : '#8ec8ff', { roughness: 0.22, emissive: warmProp ? 0.78 : 0.42 });
    s.pop();
    s.push().translate(-1.2, -7.2, 0).rotateZ(0.24).scale(1.4, 7.2, 1.4);
    r.draw('twistedRibbon', propAcc, { alpha: 0.86, emissive: 0.82, doubleSided: true, depthWrite: false });
    s.pop();
  } else if (kind === 'lantern') {
    s.push().scale(4.4, 6.2, 4.4);
    r.draw('cylinder', warmProp ? '#ff2e55' : '#24489e', { roughness: 0.24, emissive: warmProp ? 0.78 : 0.38 });
    s.pop();
    s.push().translate(0, 3.4, 0).scale(4.8, 1.4, 4.8);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.76 });
    s.pop();
  } else if (kind === 'roof') {
    s.push().scale(9.6, 5.2, 5.4);
    r.draw('gableRoof', warmProp ? '#ffaa5c' : '#24489e', { roughness: 0.26, emissive: warmProp ? 0.72 : 0.36 });
    s.pop();
    s.push().translate(0, 4.2, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.0);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
    s.pop();
  } else if (kind === 'moonfish') {
    s.push().scale(6.2, 3.8, 3.6);
    r.draw('lowSphere', warmProp ? '#9ecfff' : '#24489e', { roughness: 0.22, emissive: warmProp ? 0.78 : 0.40 });
    s.pop();
    s.push().translate(-5.8, 0.4, 0).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
    s.pop();
  } else {
    // 'star' & default
    s.push().scale(2.8, 6.4, 2.8);
    r.draw('crystalSpire', '#fff6d6', { roughness: 0.14, emissive: warmProp ? 0.90 : 0.48 });
    s.pop();
  }
  s.pop();

  if (lit || charge > 0.05) {
    const glowScale = lit ? 15.5 : (9.5 + charge * 6);
    s.push().translate(tx, ty, -2).scale(glowScale, glowScale, 2.2);
    r.draw('thinTorus', lit ? '#ffe8a6' : '#c8e8ff', { alpha: 0.78, emissive: 0.90, depthWrite: false });
    s.pop();
    if (lit) {
      s.push().translate(tx, ty + 4.8, 0.8).scale(2.2, 1.75, 2.2);
      r.draw('bellDome', '#f6d588', { alpha: 0.90, emissive: 0.84, depthWrite: false });
      s.pop();
      s.push().translate(tx, ty + 6.8, 1.0).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
      r.draw('crescent3d', '#ffe8a6', { alpha: 0.90, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().translate(tx, ty + 12.2, 1.4).rotateZ(reduced ? 0 : t * 1.15).scale(2.4, 2.4, 1.1);
      r.draw('star3d', '#ffd86b', { alpha: 0.92, emissive: 0.95, depthWrite: false });
      s.pop();
      for (const tSide of [-1, 1]) {
        s.push().translate(tx + tSide * 6.2, ty + 3.6, 0.6).rotateZ(tSide * -0.26).scale(tSide * 3.4, 1.7, 0.9);
        r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.86, depthWrite: false });
        s.pop();
      }
      s.push().translate(tx, ty + 16.4, 1.6);
      draw3DMoonTargetLitCrown(r, kind, t, reduced);
      s.pop();
    }
  } else {
    const pulse = reduced ? 1 : (0.94 + Math.sin(t * 2.1 + tx * 0.02) * 0.06);
    s.push().translate(tx, ty, -2.4).scale(11.4 * pulse, 11.4 * pulse, 1.8);
    r.draw('thinTorus', '#8ec8ff', { alpha: live ? 0.56 : 0.34, emissive: 0.82, depthWrite: false });
    s.pop();
    s.push().translate(tx, ty, -2.8).rotateX(Math.PI * 0.5).scale(9.2, 1.1, 9.2);
    r.draw('ringedDisc', '#ffd86b', { alpha: live ? 0.28 : 0.16, emissive: 0.78, depthWrite: false });
    s.pop();
  }
  s.push().translate(tx, ty - 9.4, -1.6);
  draw3DMoonTargetStagePlinth(r, kind, lit, charge, t, reduced);
  s.pop();
}

/** 为十佳节共 30 份现场礼物按槽位（0/1/2）绘制专属 3D 顶冠微缩徽饰（星晶柱、发条轮、暖心印）。 */
export function draw3DFestivalGiftSlotFinial(r, festivalId = 'christmas', slotIndex = 0, time = 0, reduced = false) {
  if (!r) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const lift = reduced ? 0 : Math.sin(t * 2.6 + slot) * 1.1;

  s.push().translate(0, 15.6 + lift, 0.8);
  if (slot === 0) {
    s.push().rotateY(reduced ? 0.2 : t * 1.6).scale(2.1, 4.8, 2.1);
    r.draw('crystalSpire', festivalId === 'christmas' || festivalId === 'qixi' ? '#9ecfff' : '#fff6d6', { roughness: 0.14, emissive: 0.88 });
    s.pop();
  } else if (slot === 1) {
    s.push().rotateZ(reduced ? 0.3 : t * 1.5).scale(3.6, 3.6, 1.1);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: 0.80 });
    s.pop();
    s.push().scale(1.4);
    r.draw('sphere', '#fffbf2', { emissive: 0.92 });
    s.pop();
  } else {
    s.push().rotateY(reduced ? -0.2 : -t * 1.4).scale(2.8, 2.8, 2.0);
    r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.82 });
    s.pop();
  }
  draw3DFestivalGiftThemeHalo(r, festivalId, t, reduced);
  s.pop();
}

/** 为主线六章 16 枚常规书信残页按（chapterIndex, slotIndex）塑造一一对应的 3D 叙事微缩顶徽。 */
export function draw3DStoryMemoryCrest(r, chapterIndex = 0, slotIndex = 0, time = 0, reduced = false) {
  if (!r) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const ch = Math.max(0, Math.min(5, Number(chapterIndex) | 0));
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const hover = reduced ? 0 : Math.sin(t * 2.4 + ch + slot) * 1.0;

  s.push().translate(0, 11.8 + hover, 1.2);
  if (ch === 0) {
    if (slot === 1) {
      // 回程票背面头顶小窗
      s.push().scale(5.4, 6.2, 1.8);
      r.draw('gothicArch', '#8ec8ff', { roughness: 0.20, emissive: 0.78 });
      s.pop();
    } else {
      // 绒绒拨快一分钟的站钟
      s.push().rotateZ(reduced ? 0.2 : t * 1.4).scale(3.8, 3.8, 1.2);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: 0.80 });
      s.pop();
    }
  } else if (ch === 1) {
    if (slot === 0) {
      // 花盆标签“一起”
      s.push().scale(3.6, 4.2, 3.6);
      r.draw('taperCyl', '#ffaa5c', { roughness: 0.28, emissive: 0.66 });
      s.pop();
    } else {
      // 第一片新叶画笺花苞
      s.push().scale(2.8, 2.8, 2.0);
      r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.80 });
      s.pop();
    }
  } else if (ch === 2) {
    if (slot === 0) {
      // 剧本末页追光
      s.push().rotateZ(Math.PI).scale(3.4, 5.2, 3.4);
      r.draw('cone', '#ffd86b', { alpha: 0.88, emissive: 0.86, depthWrite: false });
      s.pop();
    } else if (slot === 1) {
      // 第一排检票孔票根
      s.push().scale(6.4, 3.6, 1.4);
      r.draw('box', '#24489e', { roughness: 0.24, emissive: 0.56 });
      s.pop();
    } else {
      // 小满绣的歪月亮围巾
      s.push().rotateZ(0.42).scale(3.8, 3.8, 1.2);
      r.draw('crescent3d', '#fff6d6', { roughness: 0.18, emissive: 0.88 });
      s.pop();
    }
  } else if (ch === 3) {
    if (slot === 0) {
      // 旧借阅卡
      s.push().scale(5.8, 4.0, 1.4);
      r.draw('softBox', '#24489e', { roughness: 0.24, emissive: 0.58, rim: 0.80, rimColor: '#9ecfff' });
      s.pop();
    } else if (slot === 1) {
      // 一滴想念化海晶珠
      s.push().scale(2.2, 5.0, 2.2);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: 0.88 });
      s.pop();
    } else {
      // 路上慢读羽毛书签
      s.push().rotateZ(-0.28).scale(4.6, 2.2, 1.4);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.82 });
      s.pop();
    }
  } else if (ch === 4) {
    if (slot === 0) {
      // 小满今日修表员齿轮便条
      s.push().rotateZ(reduced ? 0.3 : -t * 1.5).scale(4.0, 4.0, 1.2);
      r.draw('gear3d', '#ffaa5c', { roughness: 0.20, emissive: 0.78 });
      s.pop();
    } else if (slot === 1) {
      // 刻身高的钟摆锤
      s.push().scale(3.2);
      r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
      s.pop();
    } else {
      // 海岸新脚印归舟
      s.push().scale(5.6, 2.8, 3.6);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.24, emissive: 0.72 });
      s.pop();
    }
  } else {
    if (slot === 0) {
      // 未见过的风景邮亭顶
      s.push().scale(6.2, 4.0, 3.8);
      r.draw('gableRoof', '#ff2e55', { roughness: 0.22, emissive: 0.72 });
      s.pop();
    } else if (slot === 1) {
      // 日出热茶杯
      s.push().scale(3.4, 3.8, 3.4);
      r.draw('taperCyl', '#fffbf2', { roughness: 0.22, emissive: 0.80 });
      s.pop();
    } else {
      // 信尾小太阳留白
      s.push().scale(3.4);
      r.draw('sphere', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    }
  }
  s.pop();
}

/** 为 12 处主线诗灯解谜后的觉醒小景（纸信启程至日月成明）渲染一对一专属 3D 叙事微缩雕塑。 */
export function draw3DStoryAwakening(r, aw, time = 0, reduced = false, fallbackLight = '#ffe4a6') {
  if (!r || !aw?.anchor || !Number.isFinite(aw.anchor.x) || !Number.isFinite(aw.anchor.y)) return;
  const p = clamp(finite(aw.progress, 0), 0, 1);
  if (p <= 0.02) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const awCol = aw.accent || fallbackLight || '#ffe4a6';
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
  s.push().translate(0, 5.2, 13.4);
  draw3DStoryAwakeningPedestalPlaque(r, aw, p, t, reduced);
  s.pop();
  draw3DStoryAwakeningFlankLanternPylons(r, aw, p, t, reduced);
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
      r.draw('twistedRibbon', rSide < 0 ? '#fff2c6' : '#acd8ff', { alpha: 0.52 * p, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
    }
  }
  s.push().translate(0, 34 + bob, 2).rotateY(reduced ? 0.25 : Math.sin(t * 0.9) * 0.32);
  if (kind === 'station-envelope' || kind === 'envelope') {
    // 纸信启程：敞口火漆信封、舒展信笺与起飞羽翼
    s.push().scale(15.2, 10.4, 2.0);
    r.draw('softBox', '#fff2d8', { alpha: 0.94 * p, emissive: 0.45 });
    s.pop();
    s.push().translate(0, 5.2, 0.8).rotateZ(-0.08).scale(11.4, 8.8, 0.9);
    r.draw('box', '#fffaf0', { alpha: 0.94 * p, emissive: 0.56 });
    s.pop();
    s.push().translate(0, -0.4, 1.5).scale(2.5);
    r.draw('heart3d', '#ff3860', { alpha: 0.94 * p, emissive: 0.62 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 9.8, 2.2, 0).rotateZ(side * -0.28).scale(side * 5.4, 2.7, 1.4);
      r.draw('wing', '#fffaf0', { alpha: 0.90 * p, emissive: 0.54 });
      s.pop();
    }
  } else if (kind === 'station-crossing' || kind === 'crossing') {
    // 各渡一程：交错渡海的双舟、冰蓝浪花羽翼与航标暖钟
    s.push().translate(-3.2, -1.6, 2.2).scale(14.5, 5.8, 7.8);
    r.draw('boatHull', '#7aa8e4', { alpha: 0.94 * p, roughness: 0.36 });
    s.pop();
    s.push().translate(5.2, 1.8, -2.4).rotateY(Math.PI).scale(10.8, 4.4, 5.8);
    r.draw('boatHull', '#9ed0ff', { alpha: 0.92 * p, roughness: 0.32 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(0, 2.0, bSide * 5.2).rotateX(bSide * 0.36).scale(4.2, 1.5, 2.1);
      r.draw('wing', '#e6f2ff', { alpha: 0.88 * p, emissive: 0.76 });
      s.pop();
    }
    s.push().translate(0.8, 7.4, 0).scale(1.8, 1.4, 1.8);
    r.draw('bellDome', '#f5d284', { alpha: 0.94 * p, emissive: 0.78 });
    s.pop();
    s.push().translate(0.8, 5.2, 0).scale(2.8);
    r.draw('sphere', '#ffeaa6', { alpha: 0.95 * p, emissive: 0.92 });
    s.pop();
  } else if (kind === 'greenhouse-willow' || kind === 'willow') {
    // 春风裁叶：金柄裁缝剪刀与星蓝暖金柳叶丝绦（零绿色）
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.4, -5.8, 1.4).scale(3.1, 3.1, 1.1);
      r.draw('thinTorus', '#ffd86b', { alpha: 0.94 * p, emissive: 0.76 });
      s.pop();
      s.push().translate(0, 1.6, 1.2).rotateZ(side * 0.32).scale(1.6, 13.4, 0.9);
      r.draw('box', '#fffaf0', { alpha: 0.94 * p, emissive: 0.62 });
      s.pop();
    }
    s.push().translate(0, 0.6, 1.8).scale(1.6);
    r.draw('sphere', '#ffaa5c', { alpha: 0.95 * p, emissive: 0.80 });
    s.pop();
    for (const [lx, ly, col] of [[-7.2, 4.8, '#9ecfff'], [7.4, 6.2, '#ffd28a'], [-5.8, 10.2, '#dbeeff']]) {
      s.push().translate(lx, ly, -0.4).rotateZ(lx < 0 ? 0.42 : -0.42).scale(lx < 0 ? -4.8 : 4.8, 2.0, 1.8);
      r.draw('wing', col, { alpha: 0.90 * p, emissive: 0.64 });
      s.pop();
    }
  } else if (kind === 'greenhouse-sesame' || kind === 'sesame') {
    // 花逐节开：节节攀升的三重暖粉花苞与透光天窗拱
    s.push().translate(0, 0, -1.2).scale(8.8, 10.4, 1.8);
    r.draw('gothicArch', '#8ec8ff', { alpha: 0.78 * p, emissive: 0.56 });
    s.pop();
    s.push().scale(1.45, 19.2, 1.45);
    r.draw('cylinder', '#f2ac62', { alpha: 0.94 * p, emissive: 0.38 });
    s.pop();
    for (const [ly, side, col] of [[-3.8, -1, '#ff8eb8'], [1.8, 1, '#ffb8d2'], [7.2, -1, '#ffd86b']]) {
      s.push().translate(side * 3.8, ly, 0.8).scale(2.1);
      r.draw('heart3d', col, { alpha: 0.94 * p, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(0, 11.4, 0.8).scale(2.6);
    r.draw('star3d', '#fff6d6', { alpha: 0.96 * p, emissive: 0.94 });
    s.pop();
  } else if (kind === 'theatre-homeward' || kind === 'homeward') {
    // 月照故乡：绯红坡顶故乡暖窗与窗畔弯月
    s.push().translate(0, -3.8, -1.2).scale(13.2, 11.2, 2.2);
    r.draw('arch', '#5c8cf2', { alpha: 0.78 * p, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 3.6, 0).scale(14.8, 5.8, 5.4);
    r.draw('gableRoof', '#ff5474', { alpha: 0.94 * p, roughness: 0.28, emissive: 0.48 });
    s.pop();
    s.push().translate(0, -2.2, 0.4).scale(8.4, 7.2, 2.4);
    r.draw('softBox', '#fff4d2', { alpha: 0.95 * p, emissive: 0.84 });
    s.pop();
    s.push().translate(6.4, 8.6, 1.2).rotateZ(0.38).scale(6.8, 6.8, 2.2);
    r.draw('crescent3d', '#ffe8a8', { alpha: 0.95 * p, emissive: 0.88 });
    s.pop();
  } else if (kind === 'theatre-moon' || kind === 'moon') {
    // 借月开场：绯红剧场拱门、追光光锥与升起的借月
    s.push().translate(0, -3.5, -1.4).scale(14.2, 12.0, 2.4);
    r.draw('arch', '#ff3860', { alpha: 0.86 * p, emissive: 0.54 });
    s.pop();
    s.push().translate(0, -2.0, 0).scale(6.8, 13.2, 6.8);
    r.draw('cone', '#ffe89c', { alpha: 0.48 * p, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 2.2, 0.8).rotateZ(0.35).scale(11.2, 11.2, 3.4);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.95 * p, emissive: 0.88, aniso: 0.78 });
    s.pop();
    s.push().translate(-3.5, 4.2, 1.6).scale(2.8);
    r.draw('star3d', '#fff6d6', { alpha: 0.96 * p, emissive: 0.94 });
    s.pop();
  } else if (kind === 'library-horizon' || kind === 'horizon') {
    // 高窗望远：摊开的烫金书页托起高耸哥特天窗与远方星环
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.8, -4.2, 0).rotateZ(side * -0.22).scale(10.4, 1.6, 8.2);
      r.draw('softBox', '#faf0da', { alpha: 0.92 * p, emissive: 0.38 });
      s.pop();
    }
    s.push().translate(0, 3.4, -1.0).scale(10.6, 12.8, 2.2);
    r.draw('gothicArch', '#8ec8ff', { alpha: 0.90 * p, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 4.2, 0.8).rotateX(Math.PI * 0.42).scale(7.6, 7.6, 1.1);
    r.draw('ringedDisc', '#ffd86b', { alpha: 0.72 * p, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 7.4, 1.2).scale(2.8);
    r.draw('star3d', '#fffaf0', { alpha: 0.96 * p, emissive: 0.95 });
    s.pop();
  } else if (kind === 'library-bookmark' || kind === 'bookmark' || kind === 'library') {
    // 书签留页：微启书页间垂落的绯红丝带、晶尖与金铃书签
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.6, -1.2, 0).rotateZ(side * -0.26).scale(10.5, 1.7, 8.4);
      r.draw('softBox', '#faf0da', { alpha: 0.92 * p, emissive: 0.38 });
      s.pop();
    }
    s.push().translate(1.4, 2.2, 2.8).rotateZ(0.18).scale(2.5, 11.2, 0.9);
    r.draw('box', '#ff3860', { alpha: 0.94 * p, emissive: 0.56 });
    s.pop();
    s.push().translate(2.2, 8.4, 2.8).scale(2.3, 6.0, 2.3);
    r.draw('crystalSpire', '#ffd86b', { alpha: 0.94 * p, emissive: 0.84 });
    s.pop();
    s.push().translate(0.6, -4.2, 3.0).scale(1.6, 1.3, 1.6);
    r.draw('bellDome', '#f5d284', { alpha: 0.92 * p, emissive: 0.76 });
    s.pop();
  } else if (kind === 'coast-tide' || kind === 'tide') {
    // 潮水归海：倾倒的金编小篮、归海蓝潮珠与海浪扁舟
    s.push().translate(-3.4, 5.2, 0).rotateZ(-0.68).scale(5.6, 6.6, 5.6);
    r.draw('taperCyl', '#e8b878', { alpha: 0.94 * p, roughness: 0.38 });
    s.pop();
    s.push().translate(-5.6, 7.6, 0).rotateZ(0.85).scale(5.0, 0.9, 5.0);
    r.draw('torus', '#ffd86b', { alpha: 0.92 * p, emissive: 0.62 });
    s.pop();
    for (const [dx, dy, col] of [[1.8, 1.6, '#8ec8ff'], [4.4, -1.8, '#dbeeff']]) {
      s.push().translate(dx, dy, 1.2).scale(2.2);
      r.draw('sphere', col, { alpha: 0.92 * p, emissive: 0.86 });
      s.pop();
    }
    s.push().translate(1.2, -5.4, 0).scale(14.8, 4.8, 7.8);
    r.draw('boatHull', '#5c92f2', { alpha: 0.92 * p, roughness: 0.34 });
    s.pop();
  } else if (kind === 'coast-clock' || kind === 'clock') {
    // 向前一秒：深海蓝金表盘怀表、啮合齿轮与向前一格的指针
    s.push().rotateX(Math.PI * 0.5).scale(9.6, 3.0, 9.6);
    r.draw('cylinder', '#ffd86b', { alpha: 0.94 * p, roughness: 0.22, emissive: 0.58 });
    s.pop();
    s.push().translate(0, 0, 1.2).scale(8.2, 8.2, 1.6);
    r.draw('sphere', '#1b3582', { alpha: 0.96 * p, roughness: 0.30, emissive: 0.35 });
    s.pop();
    s.push().translate(4.2, 4.2, -1.4).rotateZ(reduced ? 0.3 : -t * 1.6).scale(5.2, 5.2, 1.2);
    r.draw('gear3d', '#ffaa5c', { alpha: 0.92 * p, emissive: 0.74 });
    s.pop();
    s.push().translate(0, 11.2, 0).scale(2.6, 0.8, 2.6);
    r.draw('torus', '#ffd86b', { alpha: 0.92 * p, emissive: 0.68 });
    s.pop();
    s.push().translate(1.8, 2.2, 2.2).rotateZ(-0.55).scale(0.95, 6.2, 0.95);
    r.draw('box', '#fffaf0', { alpha: 0.96 * p, emissive: 0.92 });
    s.pop();
  } else if (kind === 'post-windows' || kind === 'windows') {
    // 窗窗有信：三扇并排亮灯的黎明拱窗与窗台白信封
    for (const wx of [-8.4, 0, 8.4]) {
      s.push().translate(wx, 1.2, -0.6).scale(4.4, 8.8, 1.8);
      r.draw('gothicArch', '#ffd86b', { alpha: 0.92 * p, emissive: 0.68 });
      s.pop();
      s.push().translate(wx, 0.6, 0.2).scale(3.4, 5.6, 1.2);
      r.draw('softBox', '#fff4d2', { alpha: 0.94 * p, emissive: 0.84 });
      s.pop();
      s.push().translate(wx, -3.2, 1.4).scale(3.8, 2.6, 0.9);
      r.draw('softBox', '#fffaf0', { alpha: 0.95 * p, emissive: 0.62 });
      s.pop();
      s.push().translate(wx, -3.2, 2.0).scale(0.8);
      r.draw('sphere', '#ff2e55', { alpha: 0.95 * p, emissive: 0.72 });
      s.pop();
    }
  } else {
    // 日月成明：齿孔纪念邮票上相逢的暖金骄阳与星蓝新月
    s.push().scale(13.6, 15.2, 1.8);
    r.draw('softBox', '#fff6e2', { alpha: 0.94 * p, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0, 0.4).scale(10.8, 12.2, 1.8);
    r.draw('box', '#204098', { alpha: 0.94 * p, roughness: 0.32, emissive: 0.34 });
    s.pop();
    s.push().translate(-2.6, 1.8, 1.6).scale(4.1);
    r.draw('sphere', '#ffd86b', { alpha: 0.96 * p, emissive: 0.90 });
    s.pop();
    s.push().translate(3.0, 1.4, 1.8).rotateZ(0.38).scale(5.2, 5.2, 1.8);
    r.draw('crescent3d', '#9ecfff', { alpha: 0.96 * p, emissive: 0.90 });
    s.pop();
    s.push().translate(0, 9.4, 1.6).rotateY(t * 1.5).scale(2.8);
    r.draw('star3d', '#fffaf0', { alpha: 0.96 * p, emissive: 0.96, depthWrite: false });
    s.pop();
  }
  s.pop();
  s.pop();
}

const STAGE_LEVEL_ID_TO_CHAPTER = Object.freeze({
  'moss-station': 0,
  'backflow-greenhouse': 1,
  'borrowed-moon-theatre': 2,
  'whalefall-library': 3,
  'pendulum-shore': 4,
  'dawn-post-office': 5,
});

/** 解析当前关卡所属主线章节序号（兼容 chapterIndex 与 level.id 双路径）。 */
function resolveStageChapterIndex(game) {
  if (Number.isInteger(game?.chapterIndex)) return clamp(game.chapterIndex, 0, 5);
  const lid = game?.level?.id;
  if (lid && Object.prototype.hasOwnProperty.call(STAGE_LEVEL_ID_TO_CHAPTER, lid)) {
    return STAGE_LEVEL_ID_TO_CHAPTER[lid];
  }
  return 0;
}

/** 为驿站鸟屋路标屋脊塑造随主线六章或佳节模式切换的 3D 专属风向冠饰。 */
export function draw3DCheckpointChapterFinial(r, game, active = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const yaw = reducedMotion ? 0.18 : Math.sin(t * 1.6) * 0.35;
  const warmGold = active ? '#ffd86b' : '#9ecfff';
  const ivory = active ? '#fffbf2' : '#cfe6ff';
  const crimson = active ? '#ff2e55' : '#6e9ee8';
  const azure = active ? '#8ec8ff' : '#7ca8e8';
  const em = active ? 0.72 : 0.22;

  s.push().translate(0, 78.2, 0).rotateY(yaw);
  if (game?.mode === 'festival') {
    s.push().scale(2.2, 2.0, 2.2);
    r.draw('bellDome', warmGold, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.6, 0).rotateX(Math.PI * 0.5).scale(2.6, 2.6, 0.8);
    r.draw('thinTorus', crimson, { roughness: 0.22, emissive: em * 0.8 });
    s.pop();
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(2.0, 1.9, 2.0);
      r.draw('bellDome', warmGold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(2.6, 0.4, 0).scale(2.2, 1.1, 0.5);
      r.draw('softBox', crimson, { roughness: 0.24, emissive: em * 0.85 });
      s.pop();
    } else if (ch === 1) {
      s.push().translate(0, 1.2, 0).scale(1.5, 3.0, 1.5);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 1.8, 0.2, 0).rotateZ(side * 0.45).scale(1.6, 1.6, 0.7);
        r.draw('crescent3d', ivory, { roughness: 0.2, emissive: em * 0.8 });
        s.pop();
      }
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(2.4, 2.4, 0.9);
      r.draw('crescent3d', warmGold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(1.8, -0.6, 0.6).rotateZ(-0.4).scale(1.2, 1.8, 1.2);
      r.draw('cone', crimson, { roughness: 0.24, emissive: em * 0.8 });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(2.4, 1.6, 0.7);
      r.draw('softBox', ivory, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
      s.push().translate(0, 1.8, 0).scale(2.2, 2.2, 0.7);
      r.draw('thinTorus', azure, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(2.1, 2.1, 0.8);
      r.draw('gear3d', warmGold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 2.2, 0).scale(1.3, 2.6, 1.3);
      r.draw('crystalSpire', ivory, { roughness: 0.14, emissive: em });
      s.pop();
    } else {
      s.push().scale(2.2, 1.5, 0.8);
      r.draw('softBox', ivory, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 2.4, 0.5, 0).rotateZ(side * 0.3).scale(side * 1.9, 1.2, 0.6);
        r.draw('wing', warmGold, { roughness: 0.2, emissive: em });
        s.pop();
      }
    }
  }
  s.pop();
}

/** 为终点圣殿门楣拱心雕塑 16 款关卡专属 3D 冠顶徽章（6 主线章节 + 10 四季节庆）。 */
export function draw3DExitPortalKeystone(r, game, open = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const bob = reducedMotion ? 0 : Math.sin(t * 2.0) * 0.85;
  const spin = reducedMotion ? 0.16 : Math.sin(t * 1.35) * 0.28;
  const gold = open ? '#ffd86b' : '#7ca8e8';
  const ivory = open ? '#fffbf2' : '#9ecfff';
  const crimson = open ? '#ff2e55' : '#5e86cc';
  const rose = open ? '#ff3860' : '#6e96dc';
  const azure = open ? '#8ec8ff' : '#7ca8e8';
  const amber = open ? '#ffaa5c' : '#84aef0';
  const em = open ? 0.78 : 0.22;

  s.push().translate(0, 170 + bob, 9.2).rotateY(spin);
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().translate(0, -1.0, 0).scale(4.2, 3.4, 3.6);
      r.draw('sphere', open ? '#ff9638' : azure, { roughness: 0.28, emissive: em * 0.8 });
      s.pop();
      s.push().translate(0, 3.4, 0).rotateZ(-0.14).scale(3.0, 3.8, 3.0);
      r.draw('cone', open ? '#18327c' : '#5e86cc', { roughness: 0.26, emissive: em * 0.5 });
      s.pop();
      s.push().translate(2.4, 2.4, 1.8).scale(1.6);
      r.draw('star3d', gold, { emissive: em });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(4.0, 3.2, 3.6);
      r.draw('sphere', open ? '#e08a48' : azure, { roughness: 0.26, emissive: em * 0.75 });
      s.pop();
      s.push().translate(0, 2.8, 0).scale(3.0, 1.9, 3.0);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 5.6, 0).scale(1.4, 2.8, 1.4);
      r.draw('twistedRibbon', ivory, { alpha: 0.88, emissive: em });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().translate(0, -0.8, 0).scale(4.2, 3.4, 4.2);
      r.draw('cone', azure, { roughness: 0.2, emissive: em * 0.85 });
      s.pop();
      s.push().translate(0, 2.4, 0).scale(3.0, 2.8, 3.0);
      r.draw('cone', ivory, { roughness: 0.2, emissive: em * 0.9 });
      s.pop();
      s.push().translate(0, -2.6, 0).rotateX(Math.PI * 0.5).scale(4.2, 4.2, 1.0);
      r.draw('torus', crimson, { roughness: 0.22, emissive: em * 0.8 });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().scale(4.2, 4.2, 1.3);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 4.6, 0.4).scale(2.1);
      r.draw('star3d', ivory, { emissive: em });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(3.9, 3.6, 3.6);
      r.draw('sphere', crimson, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
      s.push().translate(0, 2.6, 0).rotateX(Math.PI * 0.5).scale(3.2, 3.2, 0.9);
      r.draw('torus', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, -4.6, 0).scale(1.3, 2.4, 1.3);
      r.draw('cone', amber, { roughness: 0.24, emissive: em * 0.8 });
      s.pop();
    } else if (fid === 'lantern') {
      s.push().scale(3.8, 3.5, 3.6);
      r.draw('sphere', ivory, { roughness: 0.2, emissive: em * 0.9 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 1.5, 3.6, 0).rotateZ(side * -0.18).scale(1.0, 2.6, 0.8);
        r.draw('sphere', open ? '#ff9eb5' : azure, { roughness: 0.24, emissive: em * 0.7 });
        s.pop();
      }
    } else if (fid === 'valentine') {
      s.push().scale(3.8, 3.8, 2.0);
      r.draw('heart3d', rose, { roughness: 0.2, emissive: em * 0.9 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 4.4, 1.0, 0).rotateZ(side * 0.3).scale(side * 3.0, 2.0, 0.9);
        r.draw('wing', open ? '#ffeaf2' : ivory, { roughness: 0.22, emissive: em * 0.85 });
        s.pop();
      }
    } else if (fid === 'dragonboat') {
      s.push().scale(5.2, 2.1, 2.4);
      r.draw('boatHull', open ? '#e29a52' : azure, { roughness: 0.28, emissive: em * 0.75 });
      s.pop();
      s.push().translate(2.8, 2.4, 0).rotateZ(-0.28).scale(1.5, 2.6, 1.2);
      r.draw('cone', crimson, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().translate(0, -1.0, 0).scale(4.6, 3.2, 1.8);
      r.draw('arch', azure, { roughness: 0.2, emissive: em * 0.85 });
      s.pop();
      s.push().translate(0, 1.8, 0.4).scale(2.6, 3.0, 1.8);
      r.draw('twistedRibbon', ivory, { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(0.28).scale(4.4, 4.4, 1.6);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(1.5, -1.6, 0.9).scale(2.6, 1.3, 2.6);
      r.draw('cylinder', open ? '#f2a855' : azure, { roughness: 0.26, emissive: em * 0.8 });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().translate(0, 0.6, 0).scale(3.4, 3.0, 3.4);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, -2.4, 1.2).scale(4.4, 2.2, 1.0);
      r.draw('softBox', crimson, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 4.4, 0.6, 0).rotateZ(side * 0.26).scale(side * 2.8, 1.8, 0.9);
        r.draw('wing', ivory, { roughness: 0.2, emissive: em * 0.85 });
        s.pop();
      }
    } else if (ch === 1) {
      s.push().translate(0, 1.4, 0).scale(2.4, 4.8, 2.4);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 2.8, -0.4, 0.4).rotateZ(side * 0.48).scale(2.8, 2.8, 1.1);
        r.draw('crescent3d', ivory, { roughness: 0.18, emissive: em * 0.9 });
        s.pop();
      }
      s.push().translate(0, -1.8, 1.4).scale(1.8);
      r.draw('sphere', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(4.6, 4.6, 1.6);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 3.6, -1.8, 0.8).rotateZ(side * -0.42).scale(1.6, 2.8, 1.6);
        r.draw('cone', crimson, { roughness: 0.22, emissive: em * 0.85 });
        s.pop();
      }
      s.push().translate(1.4, 1.8, 1.2).scale(2.0);
      r.draw('star3d', ivory, { emissive: em });
      s.pop();
    } else if (ch === 3) {
      for (const side of [-1, 1]) {
        s.push().translate(side * 2.1, -0.6, 0.4).rotateY(side * -0.28).scale(2.4, 3.4, 0.7);
        r.draw('softBox', ivory, { roughness: 0.2, emissive: em * 0.9 });
        s.pop();
      }
      s.push().translate(0, 1.6, 1.0).scale(4.2, 4.2, 0.9);
      r.draw('ringedDisc', azure, { alpha: 0.88, emissive: em, depthWrite: false });
      s.pop();
      s.push().translate(0, 3.8, 0.6).rotateZ(0.22).scale(2.6, 1.8, 0.9);
      r.draw('wing', gold, { roughness: 0.2, emissive: em });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(4.2, 4.2, 1.2);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 2.4, 0.8).scale(2.0, 4.4, 2.0);
      r.draw('crystalSpire', ivory, { roughness: 0.14, emissive: em });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 3.4, -1.6, 0.6).rotateZ(side * 0.4).scale(2.2, 2.2, 0.9);
        r.draw('crescent3d', azure, { roughness: 0.18, emissive: em * 0.85 });
        s.pop();
      }
    } else {
      s.push().translate(0, -0.6, 0).scale(3.6, 4.0, 2.6);
      r.draw('softBox', crimson, { roughness: 0.22, emissive: em * 0.88 });
      s.pop();
      s.push().translate(0, 2.6, 0).scale(3.8, 2.0, 2.8);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 4.6, 0.8, 0.4).rotateZ(side * 0.3).scale(side * 3.2, 2.1, 0.9);
        r.draw('wing', ivory, { roughness: 0.2, emissive: em * 0.92 });
        s.pop();
      }
    }
  }
  s.pop();
}

/** 为全关卡 32 盏诗灯穹顶塑造随六章双灯槽位或十佳节切换的 3D 冠顶微雕。 */
export function draw3DLanternChapterFinial(r, index = 0, game, lit = false, nearSoul = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const slot = Math.abs(Number(index) | 0) % 2;
  const active = Boolean(lit || nearSoul);
  const gold = active ? '#ffd86b' : '#8ec8ff';
  const ivory = active ? '#fffbf2' : '#cfe8ff';
  const crimson = active ? '#ff2e55' : '#6e96dc';
  const rose = active ? '#ff3860' : '#7ca8e8';
  const azure = active ? '#9ecfff' : '#7ca8e8';
  const em = lit ? 0.82 : nearSoul ? 0.56 : 0.24;
  const spin = reducedMotion ? 0.2 : t * 0.9 + slot * 0.8;

  s.push().translate(0, 46.2, 0).rotateY(spin);
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().scale(2.1, 1.7, 2.1);
      r.draw('sphere', active ? '#ff9638' : azure, { roughness: 0.24, emissive: em * 0.85 });
      s.pop();
      s.push().translate(0, 2.1, 0).scale(1.5, 2.2, 1.5);
      r.draw('cone', slot === 0 ? '#18327c' : gold, { roughness: 0.24, emissive: em * 0.65 });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(2.0, 1.6, 2.0);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 2.2, 0).scale(1.0, 2.0, 1.0);
      r.draw(slot === 0 ? 'twistedRibbon' : 'star3d', ivory, { emissive: em });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().scale(2.1, 2.2, 2.1);
      r.draw('cone', slot === 0 ? azure : ivory, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, -1.2, 0).rotateX(Math.PI * 0.5).scale(2.2, 2.2, 0.7);
      r.draw('torus', crimson, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().scale(2.2, 2.2, 0.8);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 2.3, 0).scale(1.3);
      r.draw('star3d', slot === 0 ? ivory : gold, { emissive: em });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(2.0, 1.9, 2.0);
      r.draw('sphere', crimson, { roughness: 0.22, emissive: em * 0.9 });
      s.pop();
      s.push().translate(0, slot === 0 ? 1.5 : -1.5, 0).rotateX(Math.PI * 0.5).scale(1.9, 1.9, 0.6);
      r.draw('torus', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (fid === 'lantern') {
      s.push().scale(1.9, 1.8, 1.9);
      r.draw('sphere', ivory, { roughness: 0.2, emissive: em });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 0.85, 2.0, 0).scale(0.55, 1.4, 0.5);
        r.draw('sphere', active ? '#ff9eb5' : azure, { roughness: 0.24, emissive: em * 0.8 });
        s.pop();
      }
    } else if (fid === 'valentine') {
      s.push().scale(2.0, 2.0, 1.2);
      r.draw('heart3d', rose, { roughness: 0.2, emissive: em });
      s.pop();
      if (slot === 1) {
        s.push().translate(0, -1.3, 0.5).scale(2.0, 1.2, 0.5);
        r.draw('softBox', ivory, { roughness: 0.2, emissive: em * 0.9 });
        s.pop();
      }
    } else if (fid === 'dragonboat') {
      s.push().scale(2.8, 1.2, 1.4);
      r.draw('boatHull', active ? '#e29a52' : azure, { roughness: 0.26, emissive: em * 0.8 });
      s.pop();
      s.push().translate(1.4, 1.4, 0).scale(0.9, 1.6, 0.8);
      r.draw('cone', slot === 0 ? crimson : gold, { roughness: 0.22, emissive: em });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().scale(2.4, 1.8, 1.0);
      r.draw('arch', azure, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0, 1.6, 0).scale(1.3);
      r.draw('star3d', slot === 0 ? gold : ivory, { emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(0.3).scale(2.3, 2.3, 0.9);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(0.9, -0.8, 0.4).scale(1.3, 0.8, 1.3);
      r.draw('cylinder', slot === 0 ? '#f2a855' : ivory, { roughness: 0.24, emissive: em * 0.85 });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      if (slot === 0) {
        s.push().scale(1.9, 1.7, 1.9);
        r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
        s.pop();
        s.push().translate(2.0, 0.3, 0).scale(1.9, 0.9, 0.5);
        r.draw('softBox', crimson, { roughness: 0.22, emissive: em * 0.85 });
        s.pop();
      } else {
        s.push().scale(2.2, 1.3, 0.6);
        r.draw('softBox', ivory, { roughness: 0.2, emissive: em * 0.9 });
        s.pop();
        for (const side of [-1, 1]) {
          s.push().translate(side * 2.1, 0.4, 0).rotateZ(side * 0.28).scale(side * 1.6, 1.0, 0.5);
          r.draw('wing', gold, { roughness: 0.2, emissive: em });
          s.pop();
        }
      }
    } else if (ch === 1) {
      if (slot === 0) {
        s.push().scale(1.4, 2.8, 1.4);
        r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
        s.pop();
      } else {
        s.push().scale(1.5, 1.5, 1.5);
        r.draw('sphere', gold, { roughness: 0.18, emissive: em });
        s.pop();
        for (const side of [-1, 1]) {
          s.push().translate(side * 1.8, 0.3, 0).rotateZ(side * 0.35).scale(side * 1.6, 1.0, 0.5);
          r.draw('wing', ivory, { roughness: 0.2, emissive: em * 0.9 });
          s.pop();
        }
      }
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(2.2, 2.2, 0.85);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
      s.push().translate(slot === 0 ? -1.4 : 1.2, slot === 0 ? -0.6 : 0.8, 0.4).scale(1.2, 1.6, 1.2);
      r.draw(slot === 0 ? 'cone' : 'star3d', slot === 0 ? crimson : ivory, { roughness: 0.2, emissive: em });
      s.pop();
    } else if (ch === 3) {
      if (slot === 0) {
        s.push().scale(2.2, 2.2, 0.7);
        r.draw('thinTorus', azure, { roughness: 0.18, emissive: em });
        s.pop();
        s.push().scale(1.25);
        r.draw('star3d', gold, { emissive: em });
        s.pop();
      } else {
        s.push().scale(2.2, 1.5, 0.6);
        r.draw('softBox', ivory, { roughness: 0.2, emissive: em * 0.9 });
        s.pop();
        s.push().translate(0, 1.5, 0).rotateZ(0.24).scale(1.8, 1.1, 0.6);
        r.draw('wing', azure, { roughness: 0.2, emissive: em });
        s.pop();
      }
    } else if (ch === 4) {
      if (slot === 0) {
        s.push().rotateZ(0.4).scale(2.1, 2.1, 0.8);
        r.draw('crescent3d', azure, { roughness: 0.18, emissive: em });
        s.pop();
      } else {
        s.push().scale(2.1, 2.1, 0.75);
        r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
        s.pop();
      }
      s.push().translate(0, 1.9, 0).scale(1.0, 2.1, 1.0);
      r.draw('crystalSpire', ivory, { roughness: 0.14, emissive: em });
      s.pop();
    } else {
      if (slot === 0) {
        s.push().scale(2.2, 1.8, 0.9);
        r.draw('arch', ivory, { roughness: 0.2, emissive: em * 0.9 });
        s.pop();
        s.push().translate(0, 1.4, 0).scale(1.25);
        r.draw('star3d', gold, { emissive: em });
        s.pop();
      } else {
        s.push().scale(1.9, 1.9, 1.1);
        r.draw('heart3d', crimson, { roughness: 0.2, emissive: em });
        s.pop();
        for (const side of [-1, 1]) {
          s.push().translate(side * 2.2, 0.4, 0).rotateZ(side * 0.3).scale(side * 1.7, 1.1, 0.5);
          r.draw('wing', ivory, { roughness: 0.2, emissive: em * 0.92 });
          s.pop();
        }
      }
    }
  }
  s.pop();
}

/** 为沿途木牌路标正面雕琢随章节或节庆点亮的 3D 浮雕火漆引路徽章。 */
export function draw3DTrailSignpostEmblem(r, game, near = false, index = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const pulse = near && !reducedMotion ? 1 + Math.sin(t * 3.0 + index) * 0.06 : 1;
  const em = near ? 0.68 : 0.22;
  const gold = near ? '#ffd86b' : '#e6c884';
  const crimson = near ? '#ff2e55' : '#c94a66';
  const azure = near ? '#8ec8ff' : '#6e96dc';
  const sapphire = '#18327c';

  s.push().translate(-5.8, 0.2, 2.35).scale(pulse, pulse, 1);
  s.push().scale(2.5, 2.5, 0.45);
  r.draw('cylinder', crimson, { roughness: 0.26, emissive: em * 0.65 });
  s.pop();
  if (game?.mode === 'festival') {
    s.push().translate(0, 0, 0.45).scale(1.55, 1.55, 0.6);
    r.draw('star3d', gold, { emissive: em });
    s.pop();
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().translate(0, 0.1, 0.45).scale(1.3, 1.2, 0.8);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 1) {
      s.push().translate(0, 0.2, 0.45).scale(1.1, 1.9, 0.8);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
      s.pop();
    } else if (ch === 2) {
      s.push().translate(0, 0, 0.45).rotateZ(0.35).scale(1.6, 1.6, 0.6);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 3) {
      s.push().translate(0, 0, 0.45).scale(1.7, 1.2, 0.5);
      r.draw('softBox', sapphire, { roughness: 0.24, emissive: em * 0.5 });
      s.pop();
    } else if (ch === 4) {
      s.push().translate(0, 0, 0.45).scale(1.6, 1.6, 0.55);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().translate(0, 0, 0.45).scale(1.45, 1.45, 0.65);
      r.draw('heart3d', '#fffbf2', { roughness: 0.2, emissive: em });
      s.pop();
    }
  }
  s.pop();
}

/** 为弹跳花蕈伞盖顶端塑造随六幕主线或十封佳节切换的 3D 弹性冠饰。 */
export function draw3DMushroomChapterCrown(r, pad, game, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const boingLift = pad?.boing > 0 ? clamp(pad.boing, 0, 1) * 4.5 : 0;
  const spin = reducedMotion ? 0.24 : t * 1.15;
  const gold = '#ffd86b';
  const ivory = '#fffbf2';
  const crimson = '#ff2e55';
  const azure = '#8ec8ff';

  s.push().translate(0, 66.8 + boingLift, 0).rotateY(spin);
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().scale(2.3, 2.8, 2.3);
      r.draw('cone', '#18327c', { roughness: 0.24, emissive: 0.24 });
      s.pop();
      s.push().translate(1.4, 1.4, 0.8).scale(1.15);
      r.draw('star3d', gold, { emissive: 0.78 });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(2.2, 1.7, 2.2);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.62 });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().scale(2.2, 2.4, 2.2);
      r.draw('cone', azure, { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.push().translate(0, -1.2, 0).rotateX(Math.PI * 0.5).scale(2.4, 2.4, 0.7);
      r.draw('torus', crimson, { roughness: 0.22, emissive: 0.56 });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().scale(2.3, 2.3, 0.85);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: 0.68 });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(2.1, 1.9, 2.1);
      r.draw('sphere', crimson, { roughness: 0.22, emissive: 0.62 });
      s.pop();
      s.push().translate(0, 1.4, 0).rotateX(Math.PI * 0.5).scale(2.0, 2.0, 0.65);
      r.draw('torus', gold, { roughness: 0.18, emissive: 0.68 });
      s.pop();
    } else if (fid === 'lantern') {
      for (const side of [-1, 1]) {
        s.push().translate(side * 0.9, 1.2, 0).rotateZ(side * -0.16).scale(0.65, 1.9, 0.55);
        r.draw('sphere', ivory, { roughness: 0.2, emissive: 0.68 });
        s.pop();
      }
    } else if (fid === 'valentine') {
      s.push().scale(2.1, 2.1, 1.2);
      r.draw('heart3d', '#ff3860', { roughness: 0.2, emissive: 0.68 });
      s.pop();
    } else if (fid === 'dragonboat') {
      s.push().scale(2.8, 1.2, 1.4);
      r.draw('boatHull', '#e29a52', { roughness: 0.26, emissive: 0.52 });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().scale(2.4, 1.8, 1.0);
      r.draw('arch', azure, { roughness: 0.18, emissive: 0.68 });
      s.pop();
    } else {
      s.push().rotateZ(0.32).scale(2.3, 2.3, 0.9);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: 0.72 });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(2.0, 1.8, 2.0);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.66 });
      s.pop();
      s.push().translate(1.9, 0.3, 0).scale(1.8, 0.9, 0.5);
      r.draw('softBox', crimson, { roughness: 0.22, emissive: 0.58 });
      s.pop();
    } else if (ch === 1) {
      s.push().translate(0, 1.0, 0).scale(1.4, 2.8, 1.4);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: 0.74 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 1.6, 0, 0).rotateZ(side * 0.44).scale(1.5, 1.5, 0.65);
        r.draw('crescent3d', ivory, { roughness: 0.18, emissive: 0.68 });
        s.pop();
      }
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(2.3, 2.3, 0.9);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: 0.72 });
      s.pop();
      s.push().translate(1.0, 1.0, 0.4).scale(1.25);
      r.draw('star3d', ivory, { emissive: 0.8 });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(2.2, 1.5, 0.65);
      r.draw('softBox', ivory, { roughness: 0.2, emissive: 0.68 });
      s.pop();
      s.push().translate(0, 1.4, 0).scale(2.0, 2.0, 0.65);
      r.draw('thinTorus', azure, { roughness: 0.18, emissive: 0.72 });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(2.1, 2.1, 0.75);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: 0.68 });
      s.pop();
      s.push().translate(0, 1.8, 0).scale(1.0, 2.1, 1.0);
      r.draw('crystalSpire', ivory, { roughness: 0.14, emissive: 0.76 });
      s.pop();
    } else {
      s.push().scale(1.9, 1.9, 1.1);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: 0.68 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 2.1, 0.4, 0).rotateZ(side * 0.3).scale(side * 1.6, 1.0, 0.5);
        r.draw('wing', ivory, { roughness: 0.2, emissive: 0.74 });
        s.pop();
      }
    }
  }
  s.pop();
}

/** 为全关卡机关踏板中心嵌装随章节或节庆点亮的 3D 浮雕信标纹章。 */
export function draw3DPlateChapterBeacon(r, plate, game, active = false, sink = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const em = active ? 0.84 : 0.26;
  const gold = active ? '#ffd86b' : '#e6c888';
  const ivory = active ? '#fffbf2' : '#d6e6fc';
  const crimson = active ? '#ff2e55' : '#b8526e';
  const azure = active ? '#8ec8ff' : '#7ca8e8';

  s.push().translate(0, 11.4 - sink, 0);
  if (game?.mode === 'festival') {
    s.push().rotateX(Math.PI * 0.5).scale(2.6, 2.6, 0.7);
    r.draw('star3d', gold, { emissive: em });
    s.pop();
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(2.8, 0.9, 1.6);
      r.draw('softBox', crimson, { roughness: 0.22, emissive: em * 0.85 });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.4, 2.2, 1.4);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateX(Math.PI * 0.5).scale(2.5, 2.5, 0.7);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(2.8, 0.85, 2.0);
      r.draw('softBox', ivory, { roughness: 0.2, emissive: em });
      s.pop();
    } else if (ch === 4) {
      s.push().rotateX(Math.PI * 0.5).scale(2.6, 2.6, 0.75);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateX(Math.PI * 0.5).scale(2.2, 2.2, 0.85);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: em });
      s.pop();
    }
  }
  s.pop();
}

/** 为灵光帷幕门额顶端塑造随六幕主线或十封佳节切换的 3D 舞台额枋冠徽。 */
export function draw3DVeilChapterCrest(r, cx = 0, topY = 0, game, open = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const yaw = reducedMotion ? 0.2 : Math.sin(t * 1.5) * 0.28;
  const em = open ? 0.86 : 0.34;
  const gold = open ? '#ffd86b' : '#9ecfff';
  const ivory = open ? '#fffbf2' : '#cfe8ff';
  const crimson = open ? '#ff2e55' : '#6e96dc';
  const azure = open ? '#8ec8ff' : '#7ca8e8';

  s.push().translate(cx, topY + 11.2, 0).rotateY(yaw);
  if (game?.mode === 'festival') {
    s.push().scale(2.1, 1.8, 2.1);
    r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.2, 0).scale(1.4);
    r.draw('star3d', ivory, { emissive: em });
    s.pop();
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(2.1, 1.8, 2.1);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.5, 3.0, 1.5);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(2.4, 2.4, 0.9);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(2.4, 1.6, 0.7);
      r.draw('softBox', ivory, { roughness: 0.2, emissive: em });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(2.2, 2.2, 0.8);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(2.0, 2.0, 1.1);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: em });
      s.pop();
    }
  }
  s.pop();
}

/** 为深涧边缘护桩屋脊增设随六幕主线或十封佳节切换的 3D 守夜徽标。 */
export function draw3DPitWarningChapterBadge(r, game, dir = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const spin = reducedMotion ? 0.18 * dir : t * 1.4 * dir;
  const gold = '#ffd86b';
  const ivory = '#fffbf2';
  const crimson = '#ff2e55';
  const azure = '#8ec8ff';

  s.push().translate(0, 47.6, 1.6).rotateY(spin);
  if (game?.mode === 'festival') {
    s.push().scale(1.65, 1.45, 1.65);
    r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.76 });
    s.pop();
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(1.65, 1.45, 1.65);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.76 });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.15, 2.2, 1.15);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: 0.82 });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(1.8, 1.8, 0.75);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: 0.8 });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(1.9, 1.3, 0.6);
      r.draw('softBox', ivory, { roughness: 0.2, emissive: 0.78 });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(1.75, 1.75, 0.7);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: 0.78 });
      s.pop();
    } else {
      s.push().scale(1.6, 1.6, 0.9);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: 0.8 });
      s.pop();
    }
  }
  s.pop();
}

/** 为全关卡上升暖风涡流源头塑造 16 款章节与佳节专属 3D 风泉轮微雕。 */
export function draw3DWindChapterAnchor(r, cx = 0, baseY = 0, game, wi = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const spin = reducedMotion ? 0.3 : t * 2.2 + wi * 0.7;
  const gold = '#ffd86b';
  const ivory = '#fffbf2';
  const crimson = '#ff2e55';
  const azure = '#8ec8ff';

  s.push().translate(cx, baseY + 16.4, 4.4).rotateY(spin);
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().scale(2.4, 2.8, 2.4);
      r.draw('cone', '#18327c', { roughness: 0.24, emissive: 0.34, depthWrite: false });
      s.pop();
      s.push().translate(0, 2.2, 0).scale(1.3);
      r.draw('star3d', gold, { alpha: 0.88, emissive: 0.9, depthWrite: false });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(2.4, 1.8, 2.4);
      r.draw('bellDome', gold, { alpha: 0.84, emissive: 0.78, depthWrite: false });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().scale(2.3, 2.5, 2.3);
      r.draw('cone', azure, { alpha: 0.84, emissive: 0.84, depthWrite: false });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().scale(2.5, 2.5, 0.9);
      r.draw('gear3d', gold, { alpha: 0.86, emissive: 0.84, depthWrite: false });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(2.2, 2.0, 2.2);
      r.draw('sphere', crimson, { alpha: 0.82, emissive: 0.76, depthWrite: false });
      s.pop();
    } else if (fid === 'lantern') {
      s.push().scale(2.2, 2.0, 2.2);
      r.draw('sphere', ivory, { alpha: 0.86, emissive: 0.86, depthWrite: false });
      s.pop();
    } else if (fid === 'valentine') {
      s.push().scale(2.3, 2.3, 1.3);
      r.draw('heart3d', '#ff3860', { alpha: 0.84, emissive: 0.82, depthWrite: false });
      s.pop();
    } else if (fid === 'dragonboat') {
      s.push().scale(3.0, 1.3, 1.5);
      r.draw('boatHull', '#e29a52', { alpha: 0.84, emissive: 0.68, depthWrite: false });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().scale(2.5, 1.9, 1.1);
      r.draw('arch', azure, { alpha: 0.84, emissive: 0.84, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateZ(0.32).scale(2.4, 2.4, 0.95);
      r.draw('crescent3d', gold, { alpha: 0.86, emissive: 0.86, depthWrite: false });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(2.2, 1.9, 2.2);
      r.draw('bellDome', gold, { alpha: 0.84, emissive: 0.82, depthWrite: false });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.6, 3.2, 1.6);
      r.draw('crystalSpire', azure, { alpha: 0.86, emissive: 0.88, depthWrite: false });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(2.5, 2.5, 1.0);
      r.draw('crescent3d', gold, { alpha: 0.86, emissive: 0.86, depthWrite: false });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(2.5, 1.7, 0.75);
      r.draw('softBox', ivory, { alpha: 0.86, emissive: 0.84, depthWrite: false });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(2.4, 2.4, 0.85);
      r.draw('gear3d', gold, { alpha: 0.86, emissive: 0.84, depthWrite: false });
      s.pop();
    } else {
      for (const side of [-1, 1]) {
        s.push().translate(side * 2.2, 0.3, 0).rotateZ(side * 0.3).scale(side * 2.0, 1.2, 0.7);
        r.draw('wing', ivory, { alpha: 0.88, emissive: 0.88, depthWrite: false });
        s.pop();
      }
      s.push().scale(1.8, 1.8, 1.0);
      r.draw('heart3d', crimson, { alpha: 0.86, emissive: 0.82, depthWrite: false });
      s.pop();
    }
  }
  s.pop();
}

/** 为浮空踏阶前檐正中嵌装随六幕主线或十封佳节切换的 3D 建筑浮雕徽章。 */
export function draw3DPlatformChapterMedallion(r, p, game, depth = 50, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const pulse = reducedMotion ? 1 : 0.96 + Math.sin(t * 2.2 + (p?.x || 0) * 0.01) * 0.04;
  const gold = '#ffd86b';
  const ivory = '#fffbf2';
  const crimson = '#ff2e55';
  const azure = '#8ec8ff';

  s.push().translate(0, 0, depth * 0.5 + 1.1).scale(pulse, pulse, 1);
  s.push().scale(3.6, 3.6, 0.75);
  r.draw('thinTorus', gold, { roughness: 0.18, emissive: 0.56 });
  s.pop();
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().scale(2.1, 1.8, 0.9);
      r.draw('sphere', '#ff9638', { roughness: 0.24, emissive: 0.52 });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(2.0, 1.6, 1.2);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.62 });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().scale(2.1);
      r.draw('star3d', azure, { emissive: 0.78 });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().scale(2.3, 2.3, 0.75);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: 0.68 });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(2.1, 2.1, 0.9);
      r.draw('sphere', crimson, { roughness: 0.22, emissive: 0.62 });
      s.pop();
    } else if (fid === 'lantern') {
      s.push().scale(2.0, 2.0, 0.9);
      r.draw('sphere', ivory, { roughness: 0.2, emissive: 0.72 });
      s.pop();
    } else if (fid === 'valentine') {
      s.push().scale(2.1, 2.1, 0.95);
      r.draw('heart3d', '#ff3860', { roughness: 0.2, emissive: 0.68 });
      s.pop();
    } else if (fid === 'dragonboat') {
      s.push().scale(2.6, 1.1, 1.1);
      r.draw('boatHull', '#e29a52', { roughness: 0.26, emissive: 0.52 });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().scale(2.3, 1.7, 0.85);
      r.draw('arch', azure, { roughness: 0.18, emissive: 0.68 });
      s.pop();
    } else {
      s.push().rotateZ(0.32).scale(2.2, 2.2, 0.8);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: 0.72 });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(2.0, 1.6, 1.1);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: 0.64 });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.4, 2.6, 1.0);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: 0.74 });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(2.3, 2.3, 0.85);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: 0.72 });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(2.4, 1.6, 0.7);
      r.draw('softBox', ivory, { roughness: 0.2, emissive: 0.68 });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(2.3, 2.3, 0.75);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: 0.68 });
      s.pop();
    } else {
      s.push().scale(2.0, 2.0, 0.95);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: 0.68 });
      s.pop();
    }
  }
  s.pop();
}

/** 为阿拾与拾光之间的心魂丝线中点塑造随六幕主线或十封佳节切换的 3D 同心纪念坠。 */
export function draw3DSpiritTetherChapterLocket(r, game, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack || !game) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const a = clamp(finite(alpha, 1), 0, 1);
  const spin = reducedMotion ? 0.24 : t * 2.0;
  const gold = '#ffd86b';
  const ivory = '#fffbf2';
  const crimson = '#ff2e55';
  const azure = '#8ec8ff';

  s.push().translate(0, 6.2, 0.4).rotateY(spin);
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'halloween') {
      s.push().scale(1.6, 1.4, 1.6);
      r.draw('sphere', '#ff9638', { alpha: 0.9 * a, emissive: 0.84, depthWrite: false });
      s.pop();
    } else if (fid === 'thanksgiving') {
      s.push().scale(1.6, 1.3, 1.6);
      r.draw('bellDome', gold, { alpha: 0.9 * a, emissive: 0.88, depthWrite: false });
      s.pop();
    } else if (fid === 'christmas') {
      s.push().scale(1.6, 1.8, 1.6);
      r.draw('cone', azure, { alpha: 0.9 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    } else if (fid === 'newyear') {
      s.push().scale(1.8, 1.8, 0.7);
      r.draw('gear3d', gold, { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    } else if (fid === 'spring') {
      s.push().scale(1.6, 1.5, 1.6);
      r.draw('sphere', crimson, { alpha: 0.9 * a, emissive: 0.86, depthWrite: false });
      s.pop();
    } else if (fid === 'lantern') {
      s.push().scale(1.6, 1.5, 1.6);
      r.draw('sphere', ivory, { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (fid === 'valentine') {
      s.push().scale(1.7, 1.7, 1.0);
      r.draw('heart3d', '#ff3860', { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    } else if (fid === 'dragonboat') {
      s.push().scale(2.1, 0.95, 1.1);
      r.draw('boatHull', '#e29a52', { alpha: 0.9 * a, emissive: 0.78, depthWrite: false });
      s.pop();
    } else if (fid === 'qixi') {
      s.push().scale(1.9, 1.4, 0.8);
      r.draw('arch', azure, { alpha: 0.9 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateZ(0.32).scale(1.8, 1.8, 0.7);
      r.draw('crescent3d', gold, { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(1.55, 1.35, 1.55);
      r.draw('bellDome', gold, { alpha: 0.9 * a, emissive: 0.88, depthWrite: false });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.15, 2.2, 1.15);
      r.draw('crystalSpire', azure, { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(1.8, 1.8, 0.7);
      r.draw('crescent3d', gold, { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(1.85, 1.25, 0.6);
      r.draw('softBox', ivory, { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(1.75, 1.75, 0.65);
      r.draw('gear3d', gold, { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    } else {
      s.push().scale(1.6, 1.6, 0.9);
      r.draw('heart3d', crimson, { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
      s.pop();
    }
  }
  s.pop();
}

/** 为十六幕借景小戏 48 处终点星标增设按（motif, slot）区分的 3D 冠顶光环微雕。 */
export function draw3DCapDestinationSlotCrown(r, motif = 'station', slot = 0, complete = false, bob = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const idx = Math.abs(Number(slot) | 0) % 3;
  const yPos = (complete ? 17.6 : 9.8) + bob;
  const col = complete ? '#ffd86b' : '#9ecfff';
  const accent = complete ? '#fffbf2' : '#cfe8ff';

  s.push().translate(0, yPos, 0.8).rotateZ(reducedMotion ? 0.2 : t * 1.5 + idx);
  if (idx === 0) {
    s.push().scale(2.2, 2.2, 0.6);
    r.draw('thinTorus', col, { alpha: complete ? 0.9 : 0.68, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (idx === 1) {
    s.push().rotateZ(0.35).scale(1.7, 1.7, 0.65);
    r.draw('crescent3d', accent, { alpha: complete ? 0.92 : 0.72, emissive: 0.92, depthWrite: false });
    s.pop();
  } else {
    const isHeart = ['heart', 'valentine', 'dawn', 'story-5'].includes(String(motif));
    s.push().scale(1.45, 1.45, 0.8);
    r.draw(isHeart ? 'heart3d' : 'bellDome', isHeart && complete ? '#ff3860' : col, { alpha: complete ? 0.92 : 0.72, emissive: 0.9, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为摆锤枢轴与巡游星雷嵌装随六幕主线或十封佳节切换的 3D 机械盾章（冰封态化为星冰辉光）。 */
export function draw3DHazardChapterEscutcheon(r, h, game, frozen = false, time = 0, reducedMotion = false, isPendulumPivot = true) {
  if (!r?.stack || !game) return;
  const s = r.stack;
  const t = reducedMotion || frozen ? 0 : finite(time);
  const gold = frozen ? '#dff8ff' : '#ffd86b';
  const ivory = frozen ? '#f0fcff' : '#fffbf2';
  const crimson = frozen ? '#9cebf0' : '#ff2e55';
  const azure = frozen ? '#bff8ff' : '#8ec8ff';
  const em = frozen ? 0.9 : 0.74;
  const px = isPendulumPivot ? h.x : 0;
  const py = isPendulumPivot ? (-h.y + 8.8) : (h.r * 1.24);
  const pz = isPendulumPivot ? 2.4 : (h.r * 0.36);

  s.push().translate(px, py, pz).rotateY(t * 1.6);
  if (game?.mode === 'festival') {
    const fid = String(game?.festivalId || 'christmas');
    if (fid === 'newyear') {
      s.push().scale(1.9, 1.9, 0.65);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (fid === 'valentine') {
      s.push().scale(1.7, 1.7, 0.9);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: em });
      s.pop();
    } else if (fid === 'midautumn' || fid === 'qixi') {
      s.push().rotateZ(0.32).scale(1.85, 1.85, 0.7);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(1.75, 1.45, 1.75);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
    }
  } else {
    const ch = resolveStageChapterIndex(game);
    if (ch === 0) {
      s.push().scale(1.75, 1.45, 1.75);
      r.draw('bellDome', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 1) {
      s.push().scale(1.2, 2.2, 1.2);
      r.draw('crystalSpire', azure, { roughness: 0.14, emissive: em });
      s.pop();
    } else if (ch === 2) {
      s.push().rotateZ(0.32).scale(1.85, 1.85, 0.7);
      r.draw('crescent3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else if (ch === 3) {
      s.push().scale(1.9, 1.3, 0.65);
      r.draw('softBox', ivory, { roughness: 0.2, emissive: em });
      s.pop();
    } else if (ch === 4) {
      s.push().scale(1.85, 1.85, 0.65);
      r.draw('gear3d', gold, { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(1.65, 1.65, 0.9);
      r.draw('heart3d', crimson, { roughness: 0.2, emissive: em });
      s.pop();
    }
  }
  s.pop();
}

/** 为失物招领 6 大案件共 12 组变体物证增设双变体探案放大镜与火漆星环冠饰。 */
export function draw3DLostMysteryVariantCrown(r, motif = 'letter', variant = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const vIdx = Math.abs(Number(variant) | 0) % 2;
  const ringCol = vIdx === 0 ? '#ffd86b' : '#9ecfff';
  const gemCol = vIdx === 0 ? '#fffbf2' : '#ff3860';

  s.push().translate(0, 18.2, 1.8).rotateY(reducedMotion ? 0.2 : t * 1.6 + vIdx);
  s.push().scale(2.4, 2.4, 0.65);
  r.draw('thinTorus', ringCol, { roughness: 0.18, emissive: 0.88 });
  s.pop();
  if (vIdx === 0) {
    s.push().rotateZ(0.32).scale(1.35, 1.35, 0.55);
    r.draw('crescent3d', gemCol, { roughness: 0.18, emissive: 0.9 });
    s.pop();
  } else {
    const useHeart = ['letter', 'candy-jar', 'folded-seat-card'].includes(String(motif));
    s.push().scale(1.25, 1.25, 0.75);
    r.draw(useHeart ? 'heart3d' : 'bellDome', gemCol, { roughness: 0.18, emissive: 0.9 });
    s.pop();
  }
  s.pop();
}

/** 为失物招领物归原主返场雕塑增设区分 12 组细节变体的天顶庆典星环冠徽。 */
export function draw3DLostEncoreVariantHalo(r, kind = '', detail = '', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const isAlt = ['waiting-bench', 'postal-sweet', 'shade', 'bubble', 'extra-chair', 'window-ledge'].includes(String(detail));
  const ringCol = isAlt ? '#9ecfff' : '#ffd86b';
  const crownCol = isAlt ? '#ff3860' : '#fffbf2';

  s.push().translate(0, 13.8, 0).rotateY(reducedMotion ? 0.25 : t * 1.7);
  s.push().rotateX(Math.PI * 0.5).scale(4.6, 4.6, 0.7);
  r.draw('thinTorus', ringCol, { alpha: 0.9, emissive: 0.9, depthWrite: false });
  s.pop();
  s.push().translate(0, 2.2, 0).scale(1.55, 1.55, 0.9);
  r.draw(kind === 'window' || isAlt ? 'heart3d' : 'star3d', crownCol, { alpha: 0.94, emissive: 0.94, depthWrite: false });
  s.pop();
  s.pop();
}

/** 为第三幕借月追光三幕共 9 款点亮小景塑造区分品类（kind）的天顶月华冠冕微雕。 */
export function draw3DMoonTargetLitCrown(r, kind = 'star', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const k = String(kind || 'star');
  const spin = reducedMotion ? 0.24 : t * 1.45;

  s.push().rotateY(spin);
  if (k === 'window') {
    s.push().scale(1.55, 1.55, 0.85);
    r.draw('heart3d', '#ff3860', { alpha: 0.94, emissive: 0.92, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 2.4, -0.2, 0).rotateY(side * 0.35).scale(1.1, 1.8, 0.35);
      r.draw('softBox', '#fffbf2', { alpha: 0.9, emissive: 0.88, depthWrite: false });
      s.pop();
    }
  } else if (k === 'bell') {
    s.push().rotateX(Math.PI * 0.5).scale(3.2, 3.2, 0.65);
    r.draw('thinTorus', '#9ecfff', { alpha: 0.9, emissive: 0.9, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.8, 0).scale(1.35, 1.25, 1.35);
    r.draw('bellDome', '#ffd86b', { alpha: 0.94, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (k === 'bird') {
    s.push().scale(2.8, 1.8, 0.75);
    r.draw('arch', '#8ec8ff', { alpha: 0.92, emissive: 0.9, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.8, 0).scale(1.05, 1.85, 1.05);
    r.draw('crystalSpire', '#fffbf2', { alpha: 0.94, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'boat') {
    s.push().scale(2.4, 1.05, 1.35);
    r.draw('boatHull', '#9ecfff', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.55, 0).scale(1.15);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.95, emissive: 0.95, depthWrite: false });
    s.pop();
  } else if (k === 'kite') {
    s.push().rotateZ(0.28).scale(1.55, 2.05, 0.85);
    r.draw('gem', '#ff5c82', { alpha: 0.94, emissive: 0.9, depthWrite: false });
    s.pop();
    s.push().translate(0, -1.9, 0).scale(0.85, 2.1, 0.85);
    r.draw('twistedRibbon', '#ffd86b', { alpha: 0.9, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(1.45, 1.85, 1.45);
    r.draw('taperCyl', '#ff2e55', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.35, 0).scale(1.65, 0.55, 1.65);
    r.draw('torus', '#ffd86b', { alpha: 0.94, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (k === 'roof') {
    s.push().scale(2.35, 1.35, 1.45);
    r.draw('gableRoof', '#ffaa5c', { alpha: 0.92, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(1.15, 1.45, 0).scale(0.95);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.94, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'moonfish') {
    s.push().rotateZ(0.45).scale(2.15, 2.15, 0.72);
    r.draw('crescent3d', '#9ecfff', { alpha: 0.94, emissive: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(1.35, 1.15, 0).scale(0.85);
    r.draw('sphere', '#fffbf2', { alpha: 0.94, emissive: 0.94, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.15, 2.25, 1.15);
    r.draw('crystalSpire', '#fff6d6', { alpha: 0.95, emissive: 0.95, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(2.9, 2.9, 0.6);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.9, emissive: 0.9, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为十佳节共 30 份现场礼物顶冠增设区分十种节庆主题的环绕星徽光冕。 */
export function draw3DFestivalGiftThemeHalo(r, festivalId = 'christmas', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(festivalId || 'christmas');
  const spin = reducedMotion ? 0.24 : t * 1.55;

  s.push().translate(0, 4.4, 0).rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(1.35, 1.85, 1.35);
    r.draw('cone', '#24489e', { roughness: 0.24, emissive: 0.58, rim: 0.8, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(0, -0.7, 0).rotateX(Math.PI * 0.5).scale(2.4, 2.4, 0.5);
    r.draw('thinTorus', '#ffaa5c', { alpha: 0.88, emissive: 0.86, depthWrite: false });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.45, 1.45, 1.45);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: 0.78 });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().rotateX(Math.PI * 0.5).scale(2.6, 2.6, 0.55);
    r.draw('thinTorus', '#9ecfff', { alpha: 0.9, emissive: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.85, 0).scale(1.35);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.55);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(2.7, 2.7, 0.5);
    r.draw('thinTorus', '#ff2e55', { alpha: 0.88, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'spring') {
    s.push().scale(1.5, 1.2, 1.5);
    r.draw('softBox', '#ff2e55', { roughness: 0.22, emissive: 0.76, rim: 0.78, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(0, 1.25, 0).scale(0.75, 1.25, 0.75);
    r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.42, 1.32, 1.38);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (fid === 'valentine') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.85, 0.2, 0).rotateZ(side * -0.28).scale(side * 1.65, 0.82, 0.65);
      r.draw('wing', '#fffbf2', { alpha: 0.92, emissive: 0.88, depthWrite: false });
      s.pop();
    }
  } else if (fid === 'dragonboat') {
    s.push().scale(2.05, 0.95, 1.2);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.62, rim: 0.82, rimColor: '#ffd86b' });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(2.15, 1.38, 0.72);
    r.draw('arch', '#9ecfff', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().rotateZ(0.35).scale(1.75, 1.75, 0.62);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.94, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为十六幕借景小戏滑行信使车尾塑造区分三套路线变体（初演/返场/压轴）的 48 组专属立体尾旗冠徽。 */
export function draw3DCapTravelerVariantPennant(r, motif = 'station', variant = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const v = ((Number(variant) | 0) % 3 + 3) % 3;
  const m = String(motif || 'station');
  const isCoolMotif = ['whale', 'story-3', 'moon', 'story-2', 'bell', 'christmas', 'bridge', 'qixi', 'boat', 'dragonboat'].includes(m);
  const flutter = reducedMotion ? 0.12 : Math.sin(t * 4.2) * 0.22;

  s.push().translate(-5.8, 6.2, 0);
  s.push().scale(0.45, 2.8, 0.45);
  r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
  s.pop();
  s.push().translate(0, 1.55, 0).rotateY(flutter);
  if (v === 0) {
    s.push().translate(-1.35, 0, 0).scale(-1.95, 1.05, 0.55);
    r.draw('wing', isCoolMotif ? '#9ecfff' : '#fffbf2', { roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (v === 1) {
    s.push().rotateX(Math.PI * 0.5).scale(2.1, 2.1, 0.5);
    r.draw('thinTorus', '#9ecfff', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.4, 0).scale(0.75, 1.55, 0.75);
    r.draw('crystalSpire', '#ffd86b', { roughness: 0.14, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(1.35, 1.35, 0.88);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 1.25, 0).scale(1.15);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为随身星罗盘开启时的 3D 寻路星环中心塑造随 6 主线章节与 10 四季节庆切换的 16 款天顶星晷徽饰。 */
export function draw3DStarCompassChapterDial(r, game, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time);
  const festId = game?.level?.festivalId || game?.festivalId || null;
  const chIdx = Number.isInteger(game?.chapterIndex) ? game.chapterIndex : 0;
  const k = festId || ('story-' + chIdx);
  const spin = reducedMotion ? 0.25 : t * 1.8;

  s.push().translate(0, 22.5, 4.0).rotateY(spin);
  s.push().rotateX(Math.PI * 0.5).scale(5.2, 5.2, 0.65);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.88 * a, emissive: 0.92, depthWrite: false });
  s.pop();
  if (k === 'story-0') {
    s.push().scale(1.45, 1.25, 1.45);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(1.05, 2.25, 1.05);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'story-2' || k === 'midautumn' || k === 'lantern') {
    s.push().rotateZ(0.35).scale(1.85, 1.85, 0.68);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'story-3' || k === 'dragonboat') {
    s.push().scale(2.15, 0.98, 1.2);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (k === 'story-4' || k === 'newyear') {
    s.push().scale(1.85, 1.85, 0.62);
    r.draw('gear3d', '#ffd86b', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (k === 'story-5' || k === 'valentine') {
    s.push().scale(1.55, 1.55, 0.95);
    r.draw('heart3d', '#ff3860', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (k === 'halloween' || k === 'thanksgiving') {
    s.push().scale(1.48, 1.32, 1.48);
    r.draw('lowSphere', '#ffaa5c', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (k === 'christmas' || k === 'spring') {
    s.push().scale(1.65);
    r.draw('star3d', k === 'spring' ? '#ff2e55' : '#9ecfff', { alpha: 0.95 * a, emissive: 0.95, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(2.05, 1.35, 0.72);
    r.draw('arch', '#9ecfff', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为十六幕借景小戏起演圆环后沿塑造随场景主题（motif/sceneId）切换的 16 款剧目立柱门印。 */
export function draw3DCapAnchorStageSignet(r, actView = {}, active = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const m = String(actView?.motif || actView?.sceneId || 'station');
  const em = active ? 0.88 : 0.48;
  const spin = reducedMotion ? 0.2 : t * 1.25;

  s.push();
  s.push().scale(1.15, 5.2, 1.15);
  r.draw('flutedPillar', '#fffbf2', { roughness: 0.28, emissive: 0.42 });
  s.pop();
  s.push().translate(0, 4.2, 0).rotateY(spin);
  if (m === 'station' || m === 'story-0') {
    s.push().scale(1.5, 1.2, 1.5);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'sprout' || m === 'story-1') {
    s.push().scale(0.95, 2.1, 0.95);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: em });
    s.pop();
  } else if (m === 'moon' || m === 'story-2' || m === 'mooncake' || m === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.75, 1.75, 0.62);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (m === 'whale' || m === 'story-3' || m === 'boat' || m === 'dragonboat') {
    s.push().scale(1.95, 0.95, 1.15);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (m === 'clock' || m === 'story-4' || m === 'firework' || m === 'newyear') {
    s.push().scale(1.72, 1.72, 0.58);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'dawn' || m === 'story-5' || m === 'heart' || m === 'valentine') {
    s.push().scale(1.48, 1.48, 0.92);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'pumpkin' || m === 'halloween' || m === 'table' || m === 'thanksgiving' || m === 'rabbit' || m === 'lantern') {
    s.push().scale(1.42, 1.25, 1.42);
    r.draw('lowSphere', m === 'rabbit' || m === 'lantern' ? '#fffbf2' : '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (m === 'bell' || m === 'christmas' || m === 'nian' || m === 'spring') {
    s.push().scale(1.55);
    r.draw('star3d', m === 'nian' || m === 'spring' ? '#ff2e55' : '#ffd86b', { emissive: em });
    s.pop();
  } else {
    s.push().scale(1.85, 1.28, 0.68);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为六大失物招领探案现场的红丝绒木匣正面塑造案卷专属锁扣徽章（双变体结案时点亮流金满贯环）。 */
export function draw3DLostChestCaseEscutcheon(r, caseId = '', open = false, solvedCount = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const cid = String(caseId || '');
  const complete = Number(solvedCount) >= 2;
  const em = complete ? 0.92 : open ? 0.78 : 0.42;

  s.push();
  if (complete) {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.4).scale(5.2, 5.2, 0.55);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.92, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  s.push().translate(0, 3.1, 0);
  if (cid.includes('station')) {
    s.push().scale(1.45, 0.95, 0.65);
    r.draw('softBox', '#fffbf2', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (cid.includes('greenhouse')) {
    s.push().scale(0.85, 1.65, 0.85);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: em });
    s.pop();
  } else if (cid.includes('library')) {
    s.push().scale(1.55, 0.92, 0.95);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (cid.includes('halloween')) {
    s.push().scale(1.22, 1.02, 0.95);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (cid.includes('thanksgiving')) {
    s.push().scale(1.18, 1.22, 1.18);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.25, 1.25, 0.85);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕借景小戏轨道分岔铜铃顶端塑造随场景意象（motif/sceneId）切换的 16 款道岔冠顶微雕。 */
export function draw3DCapSwitchJunctionFinial(r, actView = {}, nearby = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const m = String(actView?.motif || actView?.sceneId || 'station');
  const em = nearby ? 0.94 : 0.64;
  const spin = reducedMotion ? 0.22 : t * 1.65;

  s.push().rotateY(spin);
  if (nearby) {
    s.push().rotateX(Math.PI * 0.5).scale(3.6, 3.6, 0.55);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.9, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  if (m === 'station' || m === 'story-0') {
    s.push().scale(1.25);
    r.draw('star3d', '#ffd86b', { emissive: em });
    s.pop();
  } else if (m === 'sprout' || m === 'story-1') {
    s.push().scale(0.85, 1.85, 0.85);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: em });
    s.pop();
  } else if (m === 'moon' || m === 'story-2' || m === 'mooncake' || m === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.5, 1.5, 0.55);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (m === 'whale' || m === 'story-3' || m === 'boat' || m === 'dragonboat') {
    s.push().scale(1.68, 0.85, 0.98);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (m === 'clock' || m === 'story-4' || m === 'firework' || m === 'newyear') {
    s.push().scale(1.48, 1.48, 0.52);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'dawn' || m === 'story-5' || m === 'heart' || m === 'valentine') {
    s.push().scale(1.32, 1.32, 0.85);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'pumpkin' || m === 'halloween' || m === 'table' || m === 'thanksgiving' || m === 'rabbit' || m === 'lantern') {
    s.push().scale(1.25, 1.12, 1.25);
    r.draw('lowSphere', m === 'rabbit' || m === 'lantern' ? '#fffbf2' : '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'bell' || m === 'christmas' || m === 'nian' || m === 'spring') {
    s.push().scale(1.38);
    r.draw('star3d', m === 'nian' || m === 'spring' ? '#ff2e55' : '#9ecfff', { emissive: em });
    s.pop();
  } else {
    s.push().scale(1.65, 1.15, 0.65);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
}

/** 为第三幕黄铜月光折镜支架天顶塑造区分三幕布景（空窗/晚风/归灯）的 3 款剧幕冠顶微雕。 */
export function draw3DMoonMirrorActFinial(r, actIndex = 0, live = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const act = ((Number(actIndex) | 0) % 3 + 3) % 3;
  const em = live ? 0.92 : 0.48;
  const spin = reducedMotion ? 0.2 : t * 1.35;

  s.push().rotateY(spin);
  if (act === 0) {
    s.push().scale(2.4, 3.0, 0.85);
    r.draw('gothicArch', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, 1.1, 0).scale(1.15);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
  } else if (act === 1) {
    s.push().scale(2.35, 1.05, 1.25);
    r.draw('boatHull', '#9ecfff', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, 1.65, 0).scale(0.95, 1.95, 0.95);
    r.draw('crystalSpire', '#fff6d6', { roughness: 0.14, emissive: 0.94 });
    s.pop();
  } else {
    s.push().scale(1.55, 2.05, 1.55);
    r.draw('cylinder', '#ff2e55', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, 1.85, 0).rotateZ(0.32).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  }
  s.pop();
}

/** 为六大失物招领案共 18 位认领者肖像圆框底部塑造区分案卷与席位（0/1/2）的立牌徽记。 */
export function draw3DLostClaimantPortraitCrest(r, caseId = '', slotIndex = 0, selected = false, seen = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const cid = String(caseId || '');
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const em = selected ? 0.94 : seen ? 0.78 : 0.52;
  const badgeCol = selected ? '#ffd86b' : seen ? '#9ecfff' : '#ffaa5c';

  s.push();
  s.push().scale(8.4, 3.2, 1.25);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.52 });
  s.pop();
  s.push().translate(0, 0, 0.85).rotateY(reducedMotion ? 0.18 : t * 1.35);
  if (cid.includes('station')) {
    s.push().scale(1.45, 1.0, 0.75);
    r.draw('box', '#24489e', { roughness: 0.24, emissive: em });
    s.pop();
  } else if (cid.includes('greenhouse')) {
    s.push().scale(0.85, 1.75, 0.85);
    r.draw('crystalSpire', badgeCol, { roughness: 0.14, emissive: em });
    s.pop();
  } else if (cid.includes('library')) {
    s.push().scale(1.65, 0.92, 0.95);
    r.draw('boatHull', badgeCol, { roughness: 0.22, emissive: em });
    s.pop();
  } else if (cid.includes('halloween')) {
    s.push().scale(1.25, 1.05, 1.05);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (cid.includes('thanksgiving')) {
    s.push().scale(1.22, 1.25, 1.22);
    r.draw('bellDome', badgeCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.28, 1.28, 0.85);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  for (let i = 0; i <= slot; i++) {
    const ox = (i - slot * 0.5) * 2.4;
    s.push().translate(ox, -2.15, 0.75).scale(0.68);
    r.draw('star3d', badgeCol, { emissive: 0.92 });
    s.pop();
  }
  s.pop();
}

/** 为失物招领待检物证周围塑造映照正反双面线索进度（seenClues = 0/1/2）的检视星珠环。 */
export function draw3DLostMysteryInspectionHalo(r, objectView = {}, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const seen = clamp(Number(objectView?.seenClues ?? (Array.isArray(objectView?.clues) ? objectView.clues.filter(Boolean).length : 0)) || 0, 0, 2);

  s.push().translate(0, 4.5, 0.6);
  s.push().rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.1).scale(12.8, 12.8, 0.65);
  r.draw('thinTorus', seen >= 2 ? '#ffd86b' : '#9ecfff', { alpha: 0.82, emissive: 0.88, depthWrite: false });
  s.pop();
  for (let i = 0; i < 2; i++) {
    const lit = i < seen;
    const ang = (reducedMotion ? 0.4 : t * 1.6) + i * Math.PI;
    s.push().translate(Math.cos(ang) * 12.8, Math.sin(ang) * 1.6, Math.sin(ang) * 12.8).scale(lit ? 1.45 : 0.95);
    r.draw(lit ? 'star3d' : 'lowSphere', lit ? '#ffd86b' : '#8ec8ff', { alpha: 0.92, emissive: lit ? 0.96 : 0.72, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为主线六章共 12 处解谜点亮后的叙事觉醒微缩布景前沿塑造区分封缄序号（1/2 星）与 12 款意象的象牙白鎏金铭牌。 */
export function draw3DStoryAwakeningPedestalPlaque(r, aw = {}, progress = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const p = clamp(finite(progress, 1), 0, 1);
  if (p <= 0.02) return;
  const t = reducedMotion ? 0 : finite(time);
  const kind = String(aw?.kind || '');
  const sealCount = Number(aw?.sealIndex) === 1 || /-1$/.test(String(aw?.id || aw?.puzzleId || '')) ? 2 : 1;

  s.push();
  s.push().scale(8.8, 3.6, 1.2);
  r.draw('softBox', '#fffbf2', { alpha: 0.94 * p, roughness: 0.24, emissive: 0.56 });
  s.pop();
  s.push().translate(0, 0, -0.15).scale(9.6, 4.2, 0.95);
  r.draw('softBox', '#24489e', { alpha: 0.92 * p, roughness: 0.30, emissive: 0.42 });
  s.pop();

  s.push().translate(0, 0.45, 0.85).rotateY(reducedMotion ? 0.18 : Math.sin(t * 1.6) * 0.28);
  if (kind.includes('envelope') || kind.includes('windows')) {
    s.push().scale(1.25, 1.25, 0.82);
    r.draw('heart3d', '#ff3860', { alpha: 0.95 * p, emissive: 0.88 });
    s.pop();
  } else if (kind.includes('crossing') || kind.includes('tide')) {
    s.push().scale(1.65, 0.88, 0.95);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.94 * p, emissive: 0.86 });
    s.pop();
  } else if (kind.includes('willow') || kind.includes('sesame')) {
    s.push().scale(0.82, 1.78, 0.82);
    r.draw('crystalSpire', kind.includes('sesame') ? '#ffd86b' : '#9ecfff', { alpha: 0.95 * p, emissive: 0.90 });
    s.pop();
  } else if (kind.includes('homeward') || kind.includes('moon')) {
    s.push().rotateZ(0.34).scale(1.48, 1.48, 0.62);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.95 * p, emissive: 0.92 });
    s.pop();
  } else if (kind.includes('horizon') || kind.includes('bookmark')) {
    s.push().scale(1.32, 1.55, 0.72);
    r.draw('gothicArch', '#9ecfff', { alpha: 0.94 * p, emissive: 0.88 });
    s.pop();
  } else if (kind.includes('clock')) {
    s.push().scale(1.45, 1.45, 0.56);
    r.draw('gear3d', '#ffaa5c', { alpha: 0.95 * p, emissive: 0.90 });
    s.pop();
  } else {
    s.push().scale(1.32, 1.15, 1.32);
    r.draw('bellDome', '#ffd86b', { alpha: 0.95 * p, emissive: 0.90 });
    s.pop();
  }
  s.pop();

  for (let i = 0; i < sealCount; i++) {
    const ox = (i - (sealCount - 1) * 0.5) * 3.2;
    s.push().translate(ox, -2.25, 0.82).scale(0.82);
    r.draw('star3d', '#ffd86b', { alpha: 0.96 * p, emissive: 0.95 });
    s.pop();
  }
  s.pop();
}

/** 为全幕谜灯解开后门前浮现的三级引路星阶塑造 16 幕专属归途引路徽记（随阶次 0/1/2 逐级升华）。 */
export function draw3DExitWayfinderChapterSignet(r, game, stepIdx = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const step = clamp(Number(stepIdx) | 0, 0, 2);
  const fid = String(game?.festival?.id || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const scaleBoost = 1 + step * 0.14;
  const spin = reducedMotion ? 0.22 : (t * 1.8 + step * 0.55);

  s.push().rotateY(spin).scale(scaleBoost);
  if (fid === 'halloween') {
    s.push().scale(1.38, 1.12, 1.38);
    r.draw('lowSphere', '#ffaa5c', { alpha: 0.94, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.35, 1.38, 1.35);
    r.draw('bellDome', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.48);
    r.draw('star3d', '#9ecfff', { alpha: 0.95, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.48, 1.48, 0.55);
    r.draw('gear3d', '#ffd86b', { alpha: 0.94, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'spring') {
    s.push().scale(1.25, 1.25, 0.85);
    r.draw('softBox', '#ff2e55', { alpha: 0.94, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.35, 0).scale(0.88);
    r.draw('star3d', '#ffd86b', { alpha: 0.96, emissive: 0.96, depthWrite: false });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.32, 1.18, 1.32);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.95, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.35, 1.35, 0.88);
    r.draw('heart3d', '#ff3860', { alpha: 0.95, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.68, 0.88, 0.95);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.94, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.52, 1.08, 0.62);
    r.draw('arch', '#9ecfff', { alpha: 0.94, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.34).scale(1.52, 1.52, 0.58);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.95, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.32, 1.18, 1.32);
    r.draw('bellDome', '#ffd86b', { alpha: 0.94, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.88, 1.85, 0.88);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.94, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.52, 1.52, 0.58);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.95, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.68, 0.88, 0.95);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.94, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.48, 1.48, 0.55);
    r.draw('gear3d', '#ffaa5c', { alpha: 0.94, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.35, 1.35, 0.88);
    r.draw('heart3d', '#ff2e55', { alpha: 0.95, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  if (step === 2) {
    s.push().translate(0, 1.85, 0).scale(0.92);
    r.draw('star3d', '#fffbf2', { alpha: 0.96, emissive: 0.98, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为全部 16 位主线伙伴与佳节使者头顶交谈圆环内塑造专属 3D 迎宾话语信物微雕。 */
export function draw3DNpcOverheadConversationSignet(r, motifOrFestivalId = '', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const tag = String(motifOrFestivalId || '').trim();
  const bob = reducedMotion ? 0 : Math.sin(finite(time) * 2.6) * 0.28;

  s.push().translate(0, bob, 0);
  if (tag === 'moth' || tag === 'story-0' || tag === 'station') {
    s.push().scale(2.1, 1.8, 2.1);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'sprout' || tag === 'story-1' || tag === 'greenhouse') {
    s.push().scale(1.35, 2.65, 1.35);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (tag === 'moon' || tag === 'story-2' || tag === 'midautumn') {
    s.push().rotateZ(0.32).scale(2.5, 2.5, 0.9);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (tag === 'whale' || tag === 'story-3') {
    s.push().scale(2.6, 1.8, 0.85);
    r.draw('softBox', '#fffbf2', { alpha: 0.94, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'keeper' || tag === 'story-4' || tag === 'newyear') {
    s.push().scale(2.5, 2.5, 0.85);
    r.draw('gear3d', '#ffd86b', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'dawn' || tag === 'story-5' || tag === 'valentine') {
    s.push().scale(2.3, 2.3, 1.2);
    r.draw('heart3d', '#ff3860', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'halloween') {
    s.push().scale(2.25, 1.85, 2.25);
    r.draw('lowSphere', '#ffaa5c', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'thanksgiving') {
    s.push().scale(2.15, 2.15, 2.15);
    r.draw('bellDome', '#ffaa5c', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'christmas') {
    s.push().scale(2.35);
    r.draw('star3d', '#9ecfff', { alpha: 0.94, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (tag === 'spring') {
    s.push().scale(2.05, 2.05, 1.25);
    r.draw('softBox', '#ff2e55', { alpha: 0.94, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'lantern') {
    s.push().scale(2.2, 1.95, 2.2);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.94, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (tag === 'dragonboat') {
    s.push().scale(2.8, 1.45, 1.65);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (tag === 'qixi') {
    s.push().scale(2.6, 1.85, 0.95);
    r.draw('arch', '#9ecfff', { alpha: 0.92, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(2.2);
    r.draw('star3d', '#fffbf2', { alpha: 0.94, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为收集后振翅飞回阿拾头盖骨脑洞的念头与礼物信使挂载 16 幕专属归巢微雕吊坠。 */
export function draw3DThoughtFlightStageEmblem(r, game, progress = 0.5, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const p = clamp(finite(progress, 0.5), 0, 1);
  const fade = clamp(1 - p * 0.3, 0.35, 1);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const spin = reducedMotion ? 0.2 : finite(time) * 2.6;

  s.push().rotateY(spin).scale(fade * 1.15);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.35, 1.12, 1.35);
    r.draw('lowSphere', fid === 'lantern' ? '#fffbf2' : '#ffaa5c', { alpha: 0.90 * fade, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.32, 1.32, 1.32);
    r.draw('bellDome', '#ffd86b', { alpha: 0.90 * fade, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.42);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : '#9ecfff', { alpha: 0.92 * fade, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.45, 1.45, 0.55);
    r.draw('gear3d', '#ffd86b', { alpha: 0.90 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.32, 1.32, 0.88);
    r.draw('heart3d', '#ff3860', { alpha: 0.92 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.65, 0.88, 0.95);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.90 * fade, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.48, 1.05, 0.62);
    r.draw('arch', '#9ecfff', { alpha: 0.90 * fade, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.48, 1.48, 0.58);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.92 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.28, 1.15, 1.28);
    r.draw('bellDome', '#ffd86b', { alpha: 0.90 * fade, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.85, 1.75, 0.85);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.90 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.45, 1.45, 0.58);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.92 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.62, 0.86, 0.92);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.90 * fade, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.42, 1.42, 0.55);
    r.draw('gear3d', '#ffaa5c', { alpha: 0.90 * fade, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.32, 1.32, 0.88);
    r.draw('heart3d', '#ff2e55', { alpha: 0.92 * fade, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为十六幕存档灯屋立柱正面镶嵌随点亮状态焕发光彩的专属里程碑铭牌。 */
export function draw3DCheckpointWaystonePlaque(r, game, active = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const em = active ? 0.90 : 0.42;
  const crestCol = active ? '#ffd86b' : '#9ecfff';

  s.push();
  s.push().scale(7.2, 9.6, 1.1);
  r.draw('softBox', '#fffbf2', { roughness: 0.26, emissive: active ? 0.56 : 0.30 });
  s.pop();
  s.push().translate(0, 0, -0.15).scale(8.2, 10.6, 0.9);
  r.draw('softBox', active ? '#ffd86b' : '#24489e', { roughness: 0.24, emissive: active ? 0.72 : 0.36 });
  s.pop();

  s.push().translate(0, 0.6, 0.85).rotateY(reducedMotion ? 0.16 : Math.sin(t * 1.6) * 0.24);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.45, 1.2, 1.1);
    r.draw('lowSphere', fid === 'lantern' ? '#ff3860' : '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.42, 1.42, 1.25);
    r.draw('bellDome', crestCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.55);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : crestCol, { emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.58, 1.58, 0.6);
    r.draw('gear3d', crestCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.45, 1.45, 0.95);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.85, 0.95, 1.0);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.65, 1.15, 0.68);
    r.draw('arch', crestCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.62, 1.62, 0.65);
    r.draw('crescent3d', crestCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.42, 1.25, 1.25);
    r.draw('bellDome', crestCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.95, 1.95, 0.95);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.6, 1.6, 0.65);
    r.draw('crescent3d', crestCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.8, 0.95, 1.0);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: em });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.58, 1.58, 0.6);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.45, 1.45, 0.95);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();

  s.push().translate(0, -3.1, 0.8).scale(active ? 1.05 : 0.78);
  r.draw('star3d', active ? '#ffd86b' : '#9ecfff', { emissive: active ? 0.95 : 0.45 });
  s.pop();
  s.pop();
}

/** 为十六幕出口星门左右双扉上镶板塑造随开启状态点亮的对仗主题浮雕圆章。 */
export function draw3DExitPortalDoorPanelMedallion(r, game, side = 1, open = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const dir = side < 0 ? -1 : 1;
  const em = open ? 0.90 : 0.36;
  const rimCol = open ? '#ffd86b' : '#9ecfff';

  s.push();
  s.push().rotateX(Math.PI * 0.5).scale(7.4, 0.9, 7.4);
  r.draw('cylinder', '#fffbf2', { roughness: 0.24, emissive: open ? 0.58 : 0.28 });
  s.pop();
  s.push().scale(8.2, 8.2, 1.1);
  r.draw('thinTorus', rimCol, { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.9).rotateZ(reducedMotion ? 0 : Math.sin(t * 1.5 + dir) * 0.12);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(2.8, 2.3, 1.4);
    r.draw('lowSphere', fid === 'lantern' ? '#ff3860' : '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(2.6, 2.6, 1.8);
    r.draw('bellDome', rimCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(3.0);
    r.draw('star3d', fid === 'spring' ? '#ffd86b' : '#9ecfff', { emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(3.1, 3.1, 0.9);
    r.draw('gear3d', rimCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(2.8, 2.8, 1.4);
    r.draw('heart3d', open ? '#ffd86b' : '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(dir * 3.6, 1.8, 1.6);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(3.4, 2.3, 1.1);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(dir * 0.34).scale(3.1, 3.1, 1.0);
    r.draw('crescent3d', rimCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(2.6, 2.3, 1.8);
    r.draw('bellDome', rimCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(1.8, 3.6, 1.5);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(dir * 0.34).scale(3.1, 3.1, 1.0);
    r.draw('crescent3d', rimCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(dir * 3.6, 1.8, 1.6);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: em });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(3.1, 3.1, 0.9);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(2.8, 2.8, 1.4);
    r.draw('heart3d', open ? '#ffd86b' : '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为全剧 32 盏回声谜灯底托悬挂标识第一盏/第二盏封缄序号（1/2 颗星珠）的象牙白鎏金流苏坠饰。 */
export function draw3DLanternSealIndexPendant(r, index = 0, lit = false, nearSoul = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const sealSlot = ((Number(index) | 0) % 2 + 2) % 2;
  const beadCount = sealSlot + 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.4 + sealSlot) * 0.08;
  const glow = lit || nearSoul;
  const starCol = lit ? '#ffd86b' : nearSoul ? '#fff6d6' : '#9ecfff';

  s.push().rotateZ(sway);
  s.push().scale(2.6, 2.2, 2.6);
  r.draw('bellDome', glow ? '#ffd86b' : '#fffbf2', { roughness: 0.20, emissive: glow ? 0.84 : 0.42 });
  s.pop();
  s.push().translate(0, -3.4, 0).scale(0.65, 5.2, 0.65);
  r.draw('cylinder', '#ffd86b', { roughness: 0.22, emissive: glow ? 0.78 : 0.36 });
  s.pop();
  for (let i = 0; i < beadCount; i++) {
    const ox = (i - (beadCount - 1) * 0.5) * 3.4;
    s.push().translate(ox, -6.6, 0).rotateY(reducedMotion ? 0.2 : t * 1.8 + i).scale(glow ? 1.42 : 1.12);
    r.draw('star3d', starCol, { emissive: glow ? 0.96 : 0.56 });
    s.pop();
  }
  s.pop();
}

/** 为拾光释放的灵光回声脉冲波中心塑造 16 幕专属水晶鎏金莲心共鸣徽章。 */
export function draw3DSoulPulseChapterLotusCrest(r, game, alpha = 1, radius = 24, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.02) return;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const sc = clamp(finite(radius, 24) * 0.085, 1.1, 3.6);

  s.push().translate(0, 0, 2.8).rotateY(reducedMotion ? 0.25 : t * 2.8).scale(sc);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.25, 1.05, 1.25);
    r.draw('lowSphere', fid === 'lantern' ? '#fffbf2' : '#ffaa5c', { alpha: a * 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.22, 1.22, 1.22);
    r.draw('bellDome', '#ffd86b', { alpha: a * 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.38);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : '#9ecfff', { alpha: a * 0.92, emissive: 0.96, depthWrite: false });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.38, 1.38, 0.55);
    r.draw('gear3d', '#ffd86b', { alpha: a * 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.28, 1.28, 0.85);
    r.draw('heart3d', '#ff3860', { alpha: a * 0.92, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.58, 0.85, 0.92);
    r.draw('boatHull', '#8ec8ff', { alpha: a * 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.42, 1.02, 0.6);
    r.draw('arch', '#9ecfff', { alpha: a * 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.42, 1.42, 0.56);
    r.draw('crescent3d', '#ffd86b', { alpha: a * 0.92, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.22, 1.12, 1.22);
    r.draw('bellDome', '#ffd86b', { alpha: a * 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.82, 1.68, 0.82);
    r.draw('crystalSpire', '#9ecfff', { alpha: a * 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.4, 1.4, 0.56);
    r.draw('crescent3d', '#fff6d6', { alpha: a * 0.92, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.55, 0.85, 0.9);
    r.draw('boatHull', '#8ec8ff', { alpha: a * 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.38, 1.38, 0.55);
    r.draw('gear3d', '#ffaa5c', { alpha: a * 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.28, 1.28, 0.85);
    r.draw('heart3d', '#ff2e55', { alpha: a * 0.92, emissive: 0.94, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为十六幕弹跳伞菌笑脸下方塑造随跳跃回弹振翅的专属蝴蝶结与信物领扣。 */
export function draw3DMushroomStemBowtie(r, game, boing = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const b = clamp(finite(boing, 0), 0, 1);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const flap = reducedMotion ? 0.22 : (0.22 + b * 0.28 + Math.sin(t * 2.6) * 0.06);
  const wingCol = b > 0.05 ? '#ffd86b' : '#ff3860';

  s.push();
  for (const side of [-1, 1]) {
    s.push().translate(side * 2.6, 0, 0).rotateZ(side * -flap).scale(side * 2.8, 1.45, 0.85);
    r.draw('wing', wingCol, { roughness: 0.22, emissive: b > 0.05 ? 0.88 : 0.56 });
    s.pop();
  }
  s.push().translate(0, 0, 0.55).rotateY(reducedMotion ? 0.15 : t * 1.6);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.05, 0.9, 1.05);
    r.draw('lowSphere', fid === 'lantern' ? '#fffbf2' : '#ffaa5c', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.05, 1.05, 1.05);
    r.draw('bellDome', '#ffd86b', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.18);
    r.draw('star3d', fid === 'spring' ? '#ffd86b' : '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.2, 1.2, 0.5);
    r.draw('gear3d', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.12, 1.12, 0.8);
    r.draw('heart3d', '#fffbf2', { emissive: 0.92 });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.38, 0.78, 0.85);
    r.draw('boatHull', '#8ec8ff', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.28, 0.92, 0.55);
    r.draw('arch', '#9ecfff', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.25, 1.25, 0.52);
    r.draw('crescent3d', '#ffd86b', { emissive: 0.92 });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.08, 0.98, 1.08);
    r.draw('bellDome', '#ffd86b', { emissive: 0.88 });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.75, 1.48, 0.75);
    r.draw('crystalSpire', '#9ecfff', { emissive: 0.90 });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.22, 1.22, 0.52);
    r.draw('crescent3d', '#fff6d6', { emissive: 0.90 });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.35, 0.78, 0.85);
    r.draw('boatHull', '#8ec8ff', { emissive: 0.88 });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.2, 1.2, 0.5);
    r.draw('gear3d', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else {
    s.push().scale(1.12, 1.12, 0.8);
    r.draw('heart3d', '#ffd86b', { emissive: 0.92 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕灵幕左右双侧丝绒帷幔腰际镶嵌随开启状态焕金的专属束帷胸针。 */
export function draw3DVeilTiebackChapterBrooch(r, game, side = 1, open = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const em = open ? 0.92 : 0.48;
  const col = open ? '#ffd86b' : '#9ecfff';

  s.push().rotateY(Math.PI * 0.5);
  s.push().scale(2.8, 2.8, 0.85);
  r.draw('thinTorus', '#fffbf2', { roughness: 0.20, emissive: open ? 0.78 : 0.42 });
  s.pop();
  s.push().translate(0, 0, 0.55).rotateZ(reducedMotion ? 0 : Math.sin(t * 1.8 + side) * 0.14);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.25, 1.05, 1.05);
    r.draw('lowSphere', fid === 'lantern' ? '#fffbf2' : '#ffaa5c', { emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.22, 1.22, 1.22);
    r.draw('bellDome', col, { emissive: em });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.35);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : col, { emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.38, 1.38, 0.55);
    r.draw('gear3d', col, { emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.28, 1.28, 0.85);
    r.draw('heart3d', '#ff3860', { emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.58, 0.85, 0.92);
    r.draw('boatHull', col, { emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.42, 1.0, 0.6);
    r.draw('arch', col, { emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.4, 1.4, 0.56);
    r.draw('crescent3d', col, { emissive: em });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.22, 1.12, 1.22);
    r.draw('bellDome', col, { emissive: em });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.82, 1.65, 0.82);
    r.draw('crystalSpire', '#9ecfff', { emissive: em });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.38, 1.38, 0.56);
    r.draw('crescent3d', col, { emissive: em });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.55, 0.85, 0.9);
    r.draw('boatHull', col, { emissive: em });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.38, 1.38, 0.55);
    r.draw('gear3d', '#ffaa5c', { emissive: em });
    s.pop();
  } else {
    s.push().scale(1.28, 1.28, 0.85);
    r.draw('heart3d', open ? '#ffd86b' : '#ff3860', { emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十场四季佳节共 30 份舞台礼物角部悬挂标识礼物序号（1/2/3 星）与节庆蜡封的象牙白寄礼吊牌。 */
export function draw3DFestivalGiftLuggageTag(r, festivalId = 'christmas', slotIndex = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(festivalId || 'christmas').trim();
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const stars = slot + 1;
  const sway = reducedMotion ? -0.18 : -0.18 + Math.sin(t * 2.4 + slot) * 0.12;

  s.push().rotateZ(sway);
  s.push().translate(0, 3.2, 0).scale(0.65, 0.65, 0.45);
  r.draw('thinTorus', '#ffd86b', { emissive: 0.86 });
  s.pop();
  s.push().scale(4.6, 6.2, 0.78);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.56 });
  s.pop();

  s.push().translate(0, 0.85, 0.58);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.05, 0.9, 0.75);
    r.draw('lowSphere', fid === 'lantern' ? '#ff3860' : '#ffaa5c', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.02, 1.02, 0.85);
    r.draw('bellDome', '#ffaa5c', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.12);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.15, 1.15, 0.48);
    r.draw('gear3d', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.08, 1.08, 0.72);
    r.draw('heart3d', '#ff3860', { emissive: 0.92 });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.35, 0.72, 0.75);
    r.draw('boatHull', '#24489e', { emissive: 0.72 });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.25, 0.88, 0.52);
    r.draw('arch', '#9ecfff', { emissive: 0.90 });
    s.pop();
  } else {
    s.push().rotateZ(0.32).scale(1.18, 1.18, 0.48);
    r.draw('crescent3d', '#ffd86b', { emissive: 0.92 });
    s.pop();
  }
  s.pop();

  for (let i = 0; i < stars; i++) {
    const ox = (i - (stars - 1) * 0.5) * 1.32;
    s.push().translate(ox, -1.85, 0.55).scale(0.55);
    r.draw('star3d', '#ffd86b', { emissive: 0.95 });
    s.pop();
  }
  s.pop();
}

/** 为十六幕上升暖风流柱顶端塑造随气流轻旋的星盘晴音风标顶冠。 */
export function draw3DWindZenithWeathervaneCrown(r, cx = 0, topY = 0, game, wi = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const spin = reducedMotion ? 0.25 : (t * 1.85 + wi * 0.6);

  s.push().translate(cx, topY, 4);
  s.push().rotateX(Math.PI * 0.48).rotateZ(spin).scale(14.5, 9.5, 0.95);
  r.draw('thinTorus', '#9ecfff', { alpha: 0.74, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(0, 3.2, 0).rotateY(spin);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.55, 1.28, 1.55);
    r.draw('lowSphere', fid === 'lantern' ? '#fffbf2' : '#ffaa5c', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.5, 1.5, 1.5);
    r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.68);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : '#9ecfff', { alpha: 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.68, 1.68, 0.6);
    r.draw('gear3d', '#ffd86b', { alpha: 0.88, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.55, 1.55, 0.95);
    r.draw('heart3d', '#ff3860', { alpha: 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.92, 0.98, 1.05);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.75, 1.2, 0.68);
    r.draw('arch', '#9ecfff', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.72, 1.72, 0.62);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.5, 1.35, 1.5);
    r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.98, 2.05, 0.98);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.88, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.68, 1.68, 0.62);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.88, 0.96, 1.02);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.68, 1.68, 0.6);
    r.draw('gear3d', '#ffaa5c', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.55, 1.55, 0.95);
    r.draw('heart3d', '#ff2e55', { alpha: 0.90, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为主线六章共 18 枚记忆残页与信物悬挂标识页码序号（1/2/3 星）与章节邮印的象牙白书签吊牌。 */
export function draw3DStoryMemoryBookmarkTag(r, chapterIndex = 0, slotIndex = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const ch = clamp(Number(chapterIndex) | 0, 0, 5);
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const stars = slot + 1;
  const sway = reducedMotion ? -0.15 : -0.15 + Math.sin(t * 2.3 + slot) * 0.11;

  s.push().rotateZ(sway);
  s.push().translate(0, 3.1, 0).scale(0.62, 0.62, 0.42);
  r.draw('thinTorus', '#ffd86b', { emissive: 0.88 });
  s.pop();
  s.push().scale(4.4, 6.0, 0.72);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.56 });
  s.pop();
  s.push().translate(0, 0, -0.1).scale(4.9, 6.5, 0.58);
  r.draw('softBox', '#24489e', { roughness: 0.28, emissive: 0.40 });
  s.pop();

  s.push().translate(0, 0.85, 0.55);
  if (ch === 0) {
    s.push().scale(0.98, 0.92, 0.82);
    r.draw('bellDome', '#ffd86b', { emissive: 0.88 });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.68, 1.38, 0.68);
    r.draw('crystalSpire', '#9ecfff', { emissive: 0.92 });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.12, 1.12, 0.48);
    r.draw('crescent3d', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.28, 0.7, 0.72);
    r.draw('boatHull', '#8ec8ff', { emissive: 0.88 });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.12, 1.12, 0.46);
    r.draw('gear3d', '#ffaa5c', { emissive: 0.88 });
    s.pop();
  } else {
    s.push().scale(1.05, 1.05, 0.7);
    r.draw('heart3d', '#ff2e55', { emissive: 0.92 });
    s.pop();
  }
  s.pop();

  for (let i = 0; i < stars; i++) {
    const ox = (i - (stars - 1) * 0.5) * 1.28;
    s.push().translate(ox, -1.8, 0.52).scale(0.52);
    r.draw('star3d', '#ffd86b', { emissive: 0.95 });
    s.pop();
  }
  s.pop();
}

/** 为十六幕借景小戏共 48 座终点圆台正面镶嵌标识驻足次序（1/2/3 星）与主题意象的引路铭牌。 */
export function draw3DCapDestinationPlinthSignet(r, motif = 'station', slotIndex = 0, complete = false, isTarget = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const m = String(motif || 'station').trim();
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const stars = slot + 1;
  const em = complete ? 0.92 : isTarget ? 0.82 : 0.45;
  const crestCol = complete ? '#ffd86b' : isTarget ? '#9ecfff' : '#8ec8ff';

  s.push();
  s.push().scale(5.6, 2.2, 0.85);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: complete || isTarget ? 0.58 : 0.34 });
  s.pop();
  s.push().translate(0, 0.25, 0.55).rotateY(reducedMotion ? 0.14 : Math.sin(t * 1.6 + slot) * 0.22);
  if (m === 'station' || m === 'story-0' || m === 'thanksgiving' || m === 'table') {
    s.push().scale(0.95, 0.88, 0.85);
    r.draw('bellDome', crestCol, { emissive: em });
    s.pop();
  } else if (m === 'sprout' || m === 'story-1') {
    s.push().scale(0.62, 1.28, 0.62);
    r.draw('crystalSpire', '#9ecfff', { emissive: em });
    s.pop();
  } else if (m === 'moon' || m === 'story-2' || m === 'midautumn' || m === 'mooncake') {
    s.push().rotateZ(0.32).scale(1.08, 1.08, 0.45);
    r.draw('crescent3d', crestCol, { emissive: em });
    s.pop();
  } else if (m === 'whale' || m === 'story-3' || m === 'dragonboat' || m === 'boat') {
    s.push().scale(1.25, 0.68, 0.7);
    r.draw('boatHull', '#24489e', { emissive: em });
    s.pop();
  } else if (m === 'clock' || m === 'story-4' || m === 'newyear' || m === 'firework') {
    s.push().scale(1.08, 1.08, 0.45);
    r.draw('gear3d', crestCol, { emissive: em });
    s.pop();
  } else if (m === 'dawn' || m === 'story-5' || m === 'valentine' || m === 'heart') {
    s.push().scale(0.98, 0.98, 0.68);
    r.draw('heart3d', '#ff3860', { emissive: em });
    s.pop();
  } else if (m === 'pumpkin' || m === 'halloween' || m === 'rabbit' || m === 'lantern') {
    s.push().scale(0.98, 0.85, 0.78);
    r.draw('lowSphere', m === 'rabbit' || m === 'lantern' ? '#ff3860' : '#ffaa5c', { emissive: em });
    s.pop();
  } else if (m === 'bell' || m === 'christmas' || m === 'nian' || m === 'spring') {
    s.push().scale(1.08);
    r.draw('star3d', m === 'nian' || m === 'spring' ? '#ff2e55' : crestCol, { emissive: em });
    s.pop();
  } else {
    s.push().scale(1.18, 0.82, 0.48);
    r.draw('arch', crestCol, { emissive: em });
    s.pop();
  }
  s.pop();

  for (let i = 0; i < stars; i++) {
    const ox = (i - (stars - 1) * 0.5) * 1.48;
    s.push().translate(ox, -0.72, 0.52).scale(0.48);
    r.draw('star3d', complete ? '#ffd86b' : '#9ecfff', { emissive: complete ? 0.96 : 0.62 });
    s.pop();
  }
  s.pop();
}

/** 为失物物归原主返场雕塑前沿塑造区分回执组别（1/2 星）与六案意象的火漆回执铭牌。 */
export function draw3DLostEncoreReceiptPlaque(r, encore = {}, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const kind = String(encore?.kind || 'train').trim();
  const stars = Number(encore?.variant) === 1 ? 2 : 1;

  s.push();
  s.push().scale(7.8, 3.4, 1.05);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.58 });
  s.pop();
  s.push().translate(0, 0, -0.15).scale(8.6, 4.0, 0.85);
  r.draw('softBox', '#ff3860', { roughness: 0.24, emissive: 0.62 });
  s.pop();

  s.push().translate(0, 0.45, 0.72).rotateY(reducedMotion ? 0.16 : Math.sin(t * 1.7) * 0.26);
  if (kind === 'train') {
    s.push().scale(1.38, 0.85, 0.72);
    r.draw('softBox', '#24489e', { emissive: 0.78 });
    s.pop();
  } else if (kind === 'candy') {
    s.push().scale(1.18, 0.98, 0.98);
    r.draw('lowSphere', '#ffaa5c', { emissive: 0.88 });
    s.pop();
  } else if (kind === 'window') {
    s.push().scale(1.15, 1.15, 0.8);
    r.draw('heart3d', '#ff2e55', { emissive: 0.92 });
    s.pop();
  } else if (kind === 'sprout') {
    s.push().scale(0.75, 1.55, 0.75);
    r.draw('crystalSpire', '#9ecfff', { emissive: 0.92 });
    s.pop();
  } else if (kind === 'echo') {
    s.push().scale(1.42, 0.82, 0.82);
    r.draw('boatHull', '#8ec8ff', { emissive: 0.88 });
    s.pop();
  } else {
    s.push().scale(1.15, 1.15, 1.05);
    r.draw('bellDome', '#ffd86b', { emissive: 0.90 });
    s.pop();
  }
  s.pop();

  for (let i = 0; i < stars; i++) {
    const ox = (i - (stars - 1) * 0.5) * 2.6;
    s.push().translate(ox, -1.25, 0.7).scale(0.68);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
  }
  s.pop();
}

/** 为十六幕可移动摆渡浮台左右两舷塑造振翅引航的专属摆渡船首微雕。 */
export function draw3DMoverPlatformProwFigurehead(r, p, game, side = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const dir = side < 0 ? -1 : 1;
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const flap = reducedMotion ? 0.24 : 0.24 + Math.sin(t * 2.8 + dir) * 0.12;

  s.push();
  s.push().rotateZ(dir * -flap).scale(dir * 4.2, 2.2, 1.25);
  r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.82 });
  s.pop();
  s.push().translate(dir * 1.4, 2.6, 0).rotateY(reducedMotion ? 0.2 : t * 1.8);
  if (fid === 'halloween' || fid === 'lantern') {
    s.push().scale(1.15, 0.98, 1.15);
    r.draw('lowSphere', fid === 'lantern' ? '#ff3860' : '#ffaa5c', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.12, 1.12, 1.12);
    r.draw('bellDome', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'christmas' || fid === 'spring') {
    s.push().scale(1.25);
    r.draw('star3d', fid === 'spring' ? '#ff2e55' : '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.28, 1.28, 0.52);
    r.draw('gear3d', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.18, 1.18, 0.82);
    r.draw('heart3d', '#ff3860', { emissive: 0.92 });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(dir * 1.48, 0.82, 0.88);
    r.draw('boatHull', '#8ec8ff', { emissive: 0.88 });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.32, 0.95, 0.56);
    r.draw('arch', '#9ecfff', { emissive: 0.90 });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.3, 1.3, 0.52);
    r.draw('crescent3d', '#ffd86b', { emissive: 0.92 });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.15, 1.05, 1.15);
    r.draw('bellDome', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.78, 1.58, 0.78);
    r.draw('crystalSpire', '#9ecfff', { emissive: 0.92 });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.28, 1.28, 0.52);
    r.draw('crescent3d', '#fff6d6', { emissive: 0.92 });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(dir * 1.45, 0.82, 0.88);
    r.draw('boatHull', '#8ec8ff', { emissive: 0.88 });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.28, 1.28, 0.52);
    r.draw('gear3d', '#ffaa5c', { emissive: 0.90 });
    s.pop();
  } else {
    s.push().scale(1.18, 1.18, 0.82);
    r.draw('heart3d', '#ffd86b', { emissive: 0.92 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为心魂灵犀牵引丝线（Spirit Tether）在阿拾帽口起点与拾光心魂终点塑造随 16 幕关卡切换的双端灵犀金印微雕。 */
export function draw3DSpiritTetherEndpointSignet(r, game, isSoulEnd = false, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.02) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const fid = String(game?.festival?.id || game?.festivalId || game?.level?.festivalId || '').trim();
  const ch = resolveStageChapterIndex(game);
  const spin = reducedMotion ? (isSoulEnd ? -0.28 : 0.28) : (isSoulEnd ? -t * 1.9 : t * 1.75);

  s.push();
  s.push().rotateX(Math.PI * 0.5).scale(2.15, 2.15, 0.42);
  r.draw('thinTorus', isSoulEnd ? '#9ecfff' : '#ffd86b', { alpha: 0.88 * a, emissive: 0.92, depthWrite: false });
  s.pop();

  s.push().translate(0, 0.85, 0).rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(1.05, 0.88, 1.05);
    r.draw('lowSphere', '#ffaa5c', { alpha: 0.90 * a, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.92, 0).scale(0.75, 1.05, 0.75);
    r.draw('cone', '#24489e', { alpha: 0.90 * a, emissive: 0.68, depthWrite: false });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.08, 1.12, 1.08);
    r.draw('bellDome', '#ffaa5c', { alpha: 0.90 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.18);
    r.draw('star3d', '#9ecfff', { alpha: 0.94 * a, emissive: 0.95, depthWrite: false });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(0.68, 1.48, 0.68);
    r.draw('crystalSpire', '#ffd86b', { alpha: 0.94 * a, emissive: 0.95, depthWrite: false });
    s.pop();
  } else if (fid === 'spring') {
    s.push().scale(1.08, 0.95, 1.08);
    r.draw('softBox', '#ff2e55', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.06, 0.98, 1.06);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.12, 1.12, 0.80);
    r.draw('heart3d', '#ff3860', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.42, 0.78, 0.88);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.35, 0.96, 0.56);
    r.draw('arch', '#9ecfff', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.12, 0.68, 1.12);
    r.draw('cylinder', '#ffd86b', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.78, 0).rotateZ(0.32).scale(0.98, 0.98, 0.42);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 0) {
    s.push().scale(1.05, 0.92, 1.05);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.95, 0).scale(0.85);
    r.draw('star3d', '#fffbf2', { alpha: 0.95 * a, emissive: 0.96, depthWrite: false });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.72, 1.52, 0.72);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 2) {
    s.push().rotateZ(0.32).scale(1.26, 1.26, 0.50);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.32, 0.84, 0.90);
    r.draw('lowSphere', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(-0.95, 0.32, 0).rotateZ(0.34).scale(0.82, 0.45, 0.58);
    r.draw('wing', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(1.25, 1.25, 0.48);
    r.draw('gear3d', '#ffaa5c', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.18);
    r.draw('star3d', '#ffd86b', { alpha: 0.96 * a, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().translate(0, -0.32, 0.42).scale(0.72);
    r.draw('heart3d', '#ff3860', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕引路木牌左侧悬灯底端绘制无绿高对比 3D 挂坠流苏徽记。 */
export function draw3DTrailSignpostLanternCharm(r, game, near = false, index = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const spin = reduced ? 0.18 : (t * 1.45 + index * 0.65);
  const sway = reduced ? 0 : Math.sin(t * 2.4 + index * 1.1) * 0.12;
  const em = near ? 0.92 : 0.42;

  s.push().rotateZ(sway);
  // 黄铜挂环
  s.push().translate(0, 0.85, 0).scale(0.78, 0.78, 0.42);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em * 0.85 });
  s.pop();

  s.push().rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(1.25, 1.05, 1.25);
    r.draw('sphere', '#ff8f3d', { roughness: 0.24, emissive: em });
    s.pop();
    s.push().translate(0, 1.05, 0).scale(1.35, 0.95, 1.35);
    r.draw('cone', '#182c68', { roughness: 0.32, emissive: em * 0.6 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.18, 1.08, 1.18);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, -1.05, 0).scale(0.82);
    r.draw('heart3d', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.18, 1.25, 1.18);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.0, 0).scale(0.78);
    r.draw('lowSphere', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.22, 1.22, 0.45);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -1.1, 0).scale(0.88);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.35, 1.35, 0.52);
    r.draw('softBox', '#ff2e55', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, -1.35, 0).scale(0.55, 1.45, 0.55);
    r.draw('twistedRibbon', '#ffd86b', { roughness: 0.20, emissive: em, doubleSided: true });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.25, 1.42, 1.25);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().scale(1.42, 0.35, 1.42);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.08);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.05, 0.18, 0).scale(side * 1.05, 0.65, 0.42);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: em });
      s.pop();
    }
  } else if (fid === 'dragonboat') {
    s.push().scale(1.48, 0.68, 0.72);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, 0.55, 0).scale(0.75);
    r.draw('gem', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.22, 1.22, 0.48);
    r.draw('crescent3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.32, 0.12, 0).scale(0.82);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.22);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.02, 0).scale(0.52, 0.95, 0.42);
    r.draw('limb', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.35, 0.92, 0.42);
    r.draw('softBox', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -1.05, 0).scale(0.76);
    r.draw('gem', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.88, 1.55, 0.88);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.72, 0).scale(1.05, 0.72, 1.05);
    r.draw('bellDome', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.28, 1.28, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.28, -0.15, 0).scale(0.78);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.42, 0.68, 0.72);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.95, 0).scale(0.78);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.22, 1.22, 0.46);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.08, 0).scale(0.42, 1.05, 0.42);
    r.draw('taperCyl', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.02);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.02, 0).scale(0.84);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕压力踏板前壁绘制无绿高对比 3D 留门浮雕铭牌。 */
export function draw3DPlateFrontPlinthRelief(r, game, active = false, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const pulse = reduced ? 1 : (0.96 + Math.sin(t * 2.6) * 0.05);
  const em = active ? 0.90 : 0.36;

  s.push();
  // 皇室蓝珐琅底匾与香槟金外框
  s.push().scale(11.6, 3.8, 0.9);
  r.draw('softBox', '#112256', { roughness: 0.32, emissive: active ? 0.38 : 0.16 });
  s.pop();
  s.push().translate(0, 0, 0.32).scale(6.2 * pulse, 2.0 * pulse, 0.48);
  r.draw('thinTorus', active ? '#ffe89c' : '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.58);
  if (fid === 'halloween') {
    s.push().scale(1.45, 1.18, 0.72);
    r.draw('sphere', '#ff8f3d', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, 1.05, 0.12).scale(1.35, 0.92, 0.68);
    r.draw('cone', '#24489e', { roughness: 0.26, emissive: em * 0.75 });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(2.2, 1.15, 0.68);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, -0.35, 0.24).scale(0.88);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.35, 1.32, 0.75);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    for (const bx of [-1.45, 1.45]) {
      s.push().translate(bx, -0.32, 0.18).scale(0.62);
      r.draw('lowSphere', '#ff2e55', { roughness: 0.20, emissive: em });
      s.pop();
    }
  } else if (fid === 'newyear') {
    s.push().scale(1.48, 1.48, 0.52);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0, 0.24).scale(0.92);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.65, 1.65, 0.58);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, 0, 0.28).scale(0.82);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.42, 1.32, 0.72);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, 0, 0.22).scale(1.68, 0.42, 0.52);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.12);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.65, 0.12, 0.08).scale(side * 1.25, 0.72, 0.42);
      r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: em });
      s.pop();
    }
  } else if (fid === 'dragonboat') {
    s.push().scale(2.35, 0.86, 0.72);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, 0.48, 0.22).scale(0.76);
    r.draw('gem', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(2.15, 1.18, 0.56);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.22, 0.24).scale(0.88);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.38, 1.38, 0.68);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(1.25, 0.15, 0.18).scale(0.92, 0.92, 0.46);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(2.15, 1.25, 0.58);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.18, 0.24).scale(1.35, 0.82, 0.42);
    r.draw('box', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(1.48, 1.22, 0.72);
    r.draw('bellDome', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.18, 0.26).scale(0.72, 1.28, 0.58);
    r.draw('crystalSpire', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.38, 1.38, 0.52);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.42, 0.08, 0.24).scale(0.88);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.95, 1.12, 0.52);
    r.draw('softBox', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.22, 0.28).scale(1.65, 0.68, 0.52);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.48, 1.48, 0.52);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0, 0.26).scale(0.68);
    r.draw('lowSphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.06);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.62, 0.12, 0.12).scale(side * 1.22, 0.68, 0.42);
      r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
      s.pop();
    }
  }
  s.pop();
  s.pop();
}

/** 为第三幕借月追光共 9 款舞台靶标绘制专属无绿高对比 3D 戏台云托底座与剧目纹章。 */
export function draw3DMoonTargetStagePlinth(r, kind = 'star', lit = false, charge = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const k = String(kind || 'star');
  const warm = lit || charge > 0.25;
  const em = lit ? 0.90 : (warm ? 0.68 : 0.38);
  const pulse = reduced ? 1 : (0.97 + Math.sin(t * 2.4) * 0.04);

  s.push();
  // 皇家蓝剧场云托圆台与香槟金边箍
  s.push().scale(5.4, 0.95, 3.4);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: warm ? 0.36 : 0.16 });
  s.pop();
  s.push().translate(0, 0.48, 0).rotateX(Math.PI * 0.5).scale(5.6 * pulse, 3.6 * pulse, 0.46);
  r.draw('thinTorus', warm ? '#ffd86b' : '#8ec8ff', { roughness: 0.18, emissive: em });
  s.pop();

  // 前缘 9 款专属剧目纹章
  s.push().translate(0, 0.15, 2.25);
  if (k === 'window') {
    s.push().scale(1.55, 1.35, 0.55);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'bell') {
    s.push().scale(1.18, 1.28, 0.85);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'bird') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.15, 0.12, 0).scale(side * 1.18, 0.72, 0.42);
      r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
      s.pop();
    }
  } else if (k === 'boat') {
    s.push().scale(1.95, 0.78, 0.68);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'kite') {
    s.push().scale(1.05, 1.28, 0.68);
    r.draw('gem', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(1.18, 1.26, 0.88);
    r.draw('sphere', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'roof') {
    s.push().scale(1.95, 1.05, 0.68);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'moonfish') {
    s.push().scale(1.28, 1.28, 0.52);
    r.draw('crescent3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.08);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕存档木屋双侧屋檐绘制无绿高对比 3D 风铃吊坠。 */
export function draw3DCheckpointEavesBellCharm(r, game, active = false, side = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const dir = side < 0 ? -1 : 1;
  const sway = reduced ? 0 : Math.sin(t * 2.5 + dir * 0.8) * 0.14;
  const spin = reduced ? 0.2 : (t * 1.55 + dir * 0.6);
  const em = active ? 0.90 : 0.36;

  s.push().rotateZ(sway);
  // 黄铜屋檐挂环
  s.push().translate(0, 0.72, 0).scale(0.68, 0.68, 0.38);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em * 0.85 });
  s.pop();

  s.push().rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(1.05, 0.92, 1.05);
    r.draw('sphere', '#ff8f3d', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, -0.86, 0).scale(0.72);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.05, 0.98, 1.05);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.88, 0).scale(0.68);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.06, 1.12, 1.06);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.88, 0).scale(0.68);
    r.draw('lowSphere', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.08, 1.08, 0.42);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.92, 0).scale(0.74);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.12, 1.12, 0.46);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -1.08, 0).scale(0.46, 1.15, 0.46);
    r.draw('twistedRibbon', '#ffd86b', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.06, 1.18, 1.06);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().scale(1.22, 0.32, 1.22);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.92);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(dir * 0.85, 0.12, 0).scale(dir * 0.92, 0.56, 0.36);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.26, 0.58, 0.62);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.78, 0).scale(0.66);
    r.draw('gem', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.06, 1.06, 0.42);
    r.draw('crescent3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.24, 0.08, 0).scale(0.72);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.05);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.88, 0).scale(0.72);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.04, 1.08, 1.04);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.90, 0).scale(0.72, 0.48, 0.32);
    r.draw('softBox', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.76, 1.32, 0.76);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.58, 0).scale(0.92, 0.62, 0.92);
    r.draw('bellDome', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.08, 1.08, 0.42);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.88, 0).scale(0.72);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.22, 0.58, 0.62);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.84, 0).scale(0.68);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.06, 1.06, 0.42);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.92, 0).scale(0.36, 0.88, 0.36);
    r.draw('taperCyl', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.88);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.88, 0).scale(0.74);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕借景小戏轨道分岔铜铃底端绘制无绿高对比 3D 道岔圆台基座与剧目铭牌。 */
export function draw3DCapSwitchPedestalPlinth(r, actView = {}, nearby = false, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const m = String(actView?.motif || actView?.sceneId || 'station');
  const em = nearby ? 0.92 : 0.44;
  const pulse = reduced ? 1 : (0.96 + Math.sin(t * 2.6) * 0.05);

  s.push();
  // 皇家蓝道岔转盘基座与香槟金外圈
  s.push().scale(5.2, 1.35, 5.2);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: nearby ? 0.38 : 0.16 });
  s.pop();
  s.push().translate(0, 0.68, 0).rotateX(Math.PI * 0.5).scale(5.5 * pulse, 5.5 * pulse, 0.48);
  r.draw('thinTorus', nearby ? '#ffe89c' : '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  // 前缘 16 款分幕道岔纹章
  s.push().translate(0, 0.18, 4.95);
  if (m === 'station' || m === 'story-0') {
    s.push().scale(1.42, 0.96, 0.48);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'sprout' || m === 'story-1') {
    s.push().scale(0.76, 1.35, 0.56);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'moon' || m === 'story-2') {
    s.push().scale(1.18, 1.18, 0.46);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'whale' || m === 'story-3') {
    s.push().scale(1.62, 0.72, 0.58);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'clock' || m === 'story-4') {
    s.push().scale(1.18, 1.18, 0.46);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'dawn' || m === 'story-5') {
    s.push().scale(0.96);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'pumpkin' || m === 'halloween') {
    s.push().scale(1.12, 0.96, 0.68);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'table' || m === 'thanksgiving') {
    s.push().scale(1.56, 0.92, 0.56);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'bell' || m === 'christmas') {
    s.push().scale(1.06, 1.12, 0.72);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'firework' || m === 'newyear') {
    s.push().scale(1.05);
    r.draw('star3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'nian' || m === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.22, 1.22, 0.48);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'rabbit' || m === 'lantern') {
    s.push().scale(1.08, 1.16, 0.72);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'heart' || m === 'valentine') {
    s.push().scale(0.96);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'boat' || m === 'dragonboat') {
    s.push().scale(1.62, 0.72, 0.58);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'bridge' || m === 'qixi') {
    s.push().scale(1.48, 0.96, 0.48);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.08, 1.08, 0.68);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为第三幕借月剧场黄铜落地折镜基座前壁绘制区分三幕布景的无绿高对比 3D 剧幕盾章。 */
export function draw3DMoonMirrorPedestalEscutcheon(r, actIndex = 0, live = false, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const act = ((Number(actIndex) | 0) % 3 + 3) % 3;
  const em = live ? 0.92 : 0.42;
  const pulse = reduced ? 1 : (0.97 + Math.sin(t * 2.3) * 0.04);

  s.push();
  s.push().scale(8.8, 4.2, 0.95);
  r.draw('softBox', '#112256', { roughness: 0.30, emissive: live ? 0.38 : 0.16 });
  s.pop();
  s.push().translate(0, 0, 0.36).scale(4.6 * pulse, 2.2 * pulse, 0.48);
  r.draw('thinTorus', live ? '#ffe89c' : '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.62);
  if (act === 0) {
    s.push().scale(1.85, 1.45, 0.56);
    r.draw('gothicArch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.65, 0.15, 0.12).scale(side * 1.15, 0.66, 0.40);
      r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
      s.pop();
    }
  } else if (act === 1) {
    s.push().scale(2.15, 0.82, 0.64);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.62, 0.22).scale(0.84, 1.02, 0.56);
    r.draw('gem', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(2.15, 1.08, 0.62);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.18, 0.24).scale(1.06, 1.06, 0.48);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕终点星门双柱壁灯底端绘制无绿高对比 3D 流苏吊坠。 */
export function draw3DExitSconceLanternPendant(r, game, open = false, side = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const dir = side < 0 ? -1 : 1;
  const sway = reduced ? 0 : Math.sin(t * 2.4 + dir * 0.9) * 0.12;
  const spin = reduced ? 0.22 : (t * 1.6 + dir * 0.55);
  const em = open ? 0.92 : 0.40;

  s.push().rotateZ(sway);
  s.push().translate(0, 0.82, 0).scale(0.75, 0.75, 0.40);
  r.draw('thinTorus', open ? '#ffd86b' : '#8ec8ff', { roughness: 0.18, emissive: em * 0.88 });
  s.pop();

  s.push().rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(1.18, 1.02, 1.18);
    r.draw('sphere', '#ff8f3d', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, -0.96, 0).scale(0.78);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.14, 1.06, 1.14);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.95, 0).scale(0.78);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.16, 1.22, 1.16);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.96, 0).scale(0.74);
    r.draw('lowSphere', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.18, 1.18, 0.44);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.0, 0).scale(0.82);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.24, 1.24, 0.48);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -1.2, 0).scale(0.50, 1.25, 0.50);
    r.draw('twistedRibbon', '#ffd86b', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.16, 1.32, 1.16);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().scale(1.32, 0.34, 1.32);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(1.0);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(dir * 0.95, 0.14, 0).scale(dir * 0.98, 0.62, 0.38);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.38, 0.64, 0.68);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.88, 0).scale(0.72);
    r.draw('gem', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.18, 1.18, 0.44);
    r.draw('crescent3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.28, 0.10, 0).scale(0.78);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.16);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.96, 0).scale(0.78);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.24, 0.86, 0.42);
    r.draw('softBox', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.98, 0).scale(0.74);
    r.draw('gem', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.84, 1.48, 0.84);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.66, 0).scale(1.0, 0.68, 1.0);
    r.draw('bellDome', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.18, 1.18, 0.44);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.95, 0).scale(0.78);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.36, 0.64, 0.68);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.92, 0).scale(0.74);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.18, 1.18, 0.44);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.0, 0).scale(0.40, 0.96, 0.40);
    r.draw('taperCyl', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.98);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.96, 0).scale(0.80);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕深渊断崖警示立牌底端绘制无绿高对比 3D 护栏基座与守护纹章。 */
export function draw3DPitWarningPostPlinth(r, game, dir = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const pulse = reduced ? 1 : (0.96 + Math.sin(t * 2.8 + dir) * 0.05);
  const em = 0.72;

  s.push();
  // 皇家蓝阶梯护座与香槟金/朱砂红双环
  s.push().scale(5.8, 2.2, 5.8);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: 0.24 });
  s.pop();
  s.push().translate(0, 1.15, 0).rotateX(Math.PI * 0.5).scale(6.1 * pulse, 6.1 * pulse, 0.52);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0.25, 5.55);
  if (fid === 'halloween') {
    s.push().scale(1.15, 0.98, 0.65);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.55, 0.92, 0.58);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.08, 1.12, 0.72);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.14, 1.14, 0.46);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.22, 1.22, 0.48);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.08, 1.18, 0.72);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.96);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.62, 0.72, 0.58);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.46, 0.96, 0.48);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.12, 1.12, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.42, 0.96, 0.48);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.78, 1.32, 0.56);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.16, 1.16, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.62, 0.72, 0.58);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.18, 1.18, 0.46);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.96);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 宗脑洞失物招领飞信交还信函正面火漆印绘制无绿高对比 3D 专案浮雕徽章。 */
export function draw3DLostHandoffEnvelopeCrest(r, caseId = '', matched = true, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const cid = String(caseId || '');
  const pulse = reduced ? 1 : (0.96 + Math.sin(t * 4.5) * 0.06);
  const em = matched ? 0.94 : 0.62;

  s.push();
  s.push().scale(3.6 * pulse, 3.6 * pulse, 0.42);
  r.draw('thinTorus', matched ? '#ffd86b' : '#ffaa5c', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.28);
  if (cid === 'lost-station-01' || cid === 'story-0') {
    s.push().scale(1.45, 1.05, 0.45);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.1, 0.18).scale(0.76);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (cid === 'lost-greenhouse-01' || cid === 'story-1') {
    s.push().scale(0.76, 1.38, 0.56);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.25, 0.18).scale(0.95, 0.65, 0.52);
    r.draw('bellDome', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (cid === 'lost-library-01' || cid === 'story-3') {
    s.push().scale(1.62, 0.72, 0.52);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.42, 0.18).scale(0.68);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (cid === 'lost-halloween-01' || cid === 'halloween') {
    s.push().scale(1.12, 0.96, 0.62);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, 0.82, 0.12).scale(1.05, 0.78, 0.52);
    r.draw('cone', '#182c68', { roughness: 0.26, emissive: em * 0.7 });
    s.pop();
  } else if (cid === 'lost-thanksgiving-01' || cid === 'thanksgiving') {
    s.push().scale(1.56, 0.92, 0.52);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.22, 0.18).scale(0.72);
    r.draw('heart3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.96);
    r.draw('heart3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.72, 0.16).scale(0.68);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕回声谜灯双侧檐角绘制无绿高对比 3D 诗灯檐铃吊坠。 */
export function draw3DLanternEaveCornerBell(r, game, lit = false, nearSoul = false, side = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const dir = side < 0 ? -1 : 1;
  const warm = Boolean(lit || nearSoul);
  const em = lit ? 0.94 : (nearSoul ? 0.78 : 0.36);
  const sway = reduced ? 0 : Math.sin(t * 2.6 + dir * 0.9) * 0.14;
  const spin = reduced ? 0.2 : (t * 1.7 + dir * 0.5);

  s.push().rotateZ(sway);
  s.push().translate(0, 0.68, 0).scale(0.64, 0.64, 0.36);
  r.draw('thinTorus', warm ? '#ffd86b' : '#8ec8ff', { roughness: 0.18, emissive: em * 0.88 });
  s.pop();

  s.push().rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(0.96, 0.84, 0.96);
    r.draw('sphere', '#ff8f3d', { roughness: 0.22, emissive: em });
    s.pop();
    s.push().translate(0, -0.80, 0).scale(0.68);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(0.95, 0.88, 0.95);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.78, 0).scale(0.64);
    r.draw('gem', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(0.96, 1.02, 0.96);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.78, 0).scale(0.62);
    r.draw('lowSphere', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(0.98, 0.98, 0.38);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.82, 0).scale(0.68);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.02, 1.02, 0.42);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.96, 0).scale(0.42, 1.05, 0.42);
    r.draw('twistedRibbon', '#ffd86b', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(0.96, 1.08, 0.96);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().scale(1.12, 0.28, 1.12);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.86);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(dir * 0.78, 0.12, 0).scale(dir * 0.84, 0.52, 0.34);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.16, 0.54, 0.58);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
    s.push().translate(0, -0.72, 0).scale(0.62);
    r.draw('gem', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(0.98, 0.98, 0.38);
    r.draw('crescent3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.22, 0.08, 0).scale(0.66);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(0.96);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.80, 0).scale(0.66);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.02, 0.72, 0.36);
    r.draw('softBox', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.82, 0).scale(0.64);
    r.draw('gem', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.72, 1.24, 0.72);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0.52, 0).scale(0.86, 0.56, 0.86);
    r.draw('bellDome', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(0.98, 0.98, 0.38);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.80, 0).scale(0.66);
    r.draw('star3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.14, 0.54, 0.58);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.78, 0).scale(0.64);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(0.98, 0.98, 0.38);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.84, 0).scale(0.34, 0.82, 0.34);
    r.draw('taperCyl', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.80, 0).scale(0.68);
    r.draw('star3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕灵魂光幕顶梁横杆前后两端绘制无绿高对比 3D 冠顶堵头。 */
export function draw3DVeilCurtainRodFinial(r, game, open = false, zSide = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const dir = zSide < 0 ? -1 : 1;
  const em = open ? 0.90 : 0.44;
  const spin = reduced ? 0.2 : (t * 1.4 * dir);

  s.push();
  s.push().rotateX(Math.PI * 0.5).scale(2.8, 1.2, 2.8);
  r.draw('cylinder', '#112256', { roughness: 0.28, emissive: open ? 0.36 : 0.16 });
  s.pop();
  s.push().scale(3.0, 3.0, 0.48);
  r.draw('thinTorus', open ? '#ffe89c' : '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, dir * 1.35).rotateZ(spin);
  if (fid === 'halloween') {
    s.push().scale(1.15, 1.0, 1.05);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.45, 0.92, 0.72);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.08, 1.15, 1.08);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.18, 1.18, 0.48);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.22, 1.22, 0.52);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.12, 1.22, 1.12);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.98);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.52, 0.72, 0.68);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.38, 0.95, 0.52);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.14, 1.14, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.38, 0.95, 0.52);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.82, 1.38, 0.82);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.16, 1.16, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.52, 0.72, 0.68);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.18, 1.18, 0.48);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.98);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕弹跳伞菌茎座前麓绘制无绿高对比 3D 仙环护脚铭牌。 */
export function draw3DMushroomBaseRootCollar(r, game, boing = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const active = Number(boing) > 0;
  const em = active ? 0.92 : 0.42;
  const pulse = reduced ? 1 : (0.96 + Math.sin(t * 2.5) * 0.04);

  s.push();
  s.push().scale(6.8, 2.8, 0.85);
  r.draw('softBox', '#112256', { roughness: 0.30, emissive: active ? 0.38 : 0.16 });
  s.pop();
  s.push().translate(0, 0, 0.32).scale(3.6 * pulse, 1.48 * pulse, 0.44);
  r.draw('thinTorus', active ? '#ffe89c' : '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.56);
  if (fid === 'halloween') {
    s.push().scale(0.96, 0.84, 0.58);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.36, 0.82, 0.52);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(0.92, 0.98, 0.62);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(0.98, 0.98, 0.42);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.06, 1.06, 0.44);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(0.96, 1.04, 0.62);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.42, 0.64, 0.52);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.28, 0.86, 0.44);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(0.98, 0.98, 0.44);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.28, 0.86, 0.44);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.68, 1.16, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(0.98, 0.98, 0.44);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.42, 0.64, 0.52);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(0.98, 0.98, 0.42);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕脑洞借景星轨小主角尾部绘制无绿高对比 3D 巡游尾灯挂钩与分幕提灯。 */
export function draw3DCapTravelerWakeLantern(r, motif = 'station', t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const m = String(motif || 'station');
  const sway = reduced ? 0 : Math.sin(t * 3.4) * 0.16;
  const em = 0.88;

  s.push();
  // 黄铜尾灯弯钩
  s.push().translate(0.9, 1.4, 0).scale(1.4, 1.2, 0.45);
  r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
  s.pop();

  s.push().translate(-0.3, 0.2, 0).rotateZ(sway);
  s.push().translate(0, 0.85, 0).scale(0.95, 0.72, 0.95);
  r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  if (m === 'station' || m === 'story-0') {
    s.push().scale(0.96, 0.72, 0.56);
    r.draw('softBox', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.78, 0).scale(0.66);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (m === 'sprout' || m === 'story-1') {
    s.push().scale(0.68, 1.18, 0.68);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'moon' || m === 'story-2') {
    s.push().scale(0.96, 0.96, 0.40);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'whale' || m === 'story-3') {
    s.push().scale(1.18, 0.56, 0.62);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'clock' || m === 'story-4') {
    s.push().scale(0.96, 0.96, 0.40);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'dawn' || m === 'story-5') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'pumpkin' || m === 'halloween') {
    s.push().scale(0.94, 0.82, 0.94);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'table' || m === 'thanksgiving') {
    s.push().scale(1.22, 0.78, 0.72);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'bell' || m === 'christmas') {
    s.push().scale(0.92, 0.98, 0.92);
    r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'firework' || m === 'newyear') {
    s.push().scale(0.92);
    r.draw('star3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'nian' || m === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.98, 0.98, 0.44);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'rabbit' || m === 'lantern') {
    s.push().scale(0.92, 1.04, 0.92);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'heart' || m === 'valentine') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'boat' || m === 'dragonboat') {
    s.push().scale(1.18, 0.56, 0.62);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'bridge' || m === 'qixi') {
    s.push().scale(1.08, 0.74, 0.44);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.92);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕上升风流涡心底座绘制无绿高对比 3D 四方风玫瑰罗盘。 */
export function draw3DWindBaseCompassDial(r, cx = 0, baseY = 0, game, wi = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const spin = reduced ? 0.24 : (t * 1.15 + wi * 0.7);
  const em = 0.84;

  s.push().translate(cx, baseY, 4.2);
  s.push().scale(5.4, 0.75, 5.4);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: 0.24 });
  s.pop();
  s.push().translate(0, 0.42, 0).rotateX(Math.PI * 0.5).scale(5.6, 5.6, 0.45);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0.65, 0).rotateY(spin);
  for (let k = 0; k < 4; k++) {
    const ka = (k / 4) * Math.PI * 2;
    s.push().rotateY(ka).translate(0, 0, 3.6).rotateX(Math.PI * 0.5).scale(0.72, 1.85, 0.52);
    r.draw('cone', k % 2 === 0 ? '#ffd86b' : '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  }
  if (fid === 'halloween') {
    s.push().scale(1.12, 0.96, 1.12);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.38, 0.86, 1.08);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.06, 1.12, 1.06);
    r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.12, 0.48, 1.12);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateY(Math.PI * 0.25).scale(1.18, 0.55, 1.18);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.08, 1.16, 1.08);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.95);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.48, 0.68, 0.72);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.32, 0.88, 0.52);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(1.08);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.32, 0.88, 0.52);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.78, 1.35, 0.78);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(1.08, 1.08, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.48, 0.68, 0.72);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(1.12, 0.48, 1.12);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.95);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 宗脑洞失物招领宝箱顶盖正中绘制无绿高对比 3D 黄铜提手与专案冠徽。 */
export function draw3DLostChestLidCrownHandle(r, caseId = '', open = false, solvedCount = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const cid = String(caseId || '');
  const solved = Math.max(0, Number(solvedCount) || 0);
  const pulse = reduced ? 1 : (0.97 + Math.sin(t * 2.5) * 0.04);
  const em = open || solved > 0 ? 0.90 : 0.46;

  s.push();
  // 皇室蓝顶盖底座垫板与香槟金拱形提手
  s.push().scale(11.5, 1.1, 6.2);
  r.draw('softBox', '#112256', { roughness: 0.30, emissive: open ? 0.36 : 0.18 });
  s.pop();
  s.push().translate(0, 0.62, 0).rotateX(Math.PI * 0.5).scale(5.8 * pulse, 3.2 * pulse, 0.46);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 2.1, 0).scale(4.6, 2.4, 1.1);
  r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  // 6 宗失物专案顶盖冠徽
  s.push().translate(0, 4.2, 0);
  if (cid === 'lost-station-01' || cid === 'story-0') {
    s.push().scale(1.18);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (cid === 'lost-greenhouse-01' || cid === 'story-1') {
    s.push().scale(0.88, 1.56, 0.88);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (cid === 'lost-library-01' || cid === 'story-3') {
    s.push().scale(1.78, 0.78, 0.82);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (cid === 'lost-halloween-01' || cid === 'halloween') {
    s.push().scale(1.22, 1.05, 1.22);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (cid === 'lost-thanksgiving-01' || cid === 'thanksgiving') {
    s.push().scale(1.68, 0.98, 1.12);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.08);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线与 10 场佳节共 16 幕浮空踏台前缘双角绘制无绿高对比 3D 望柱柱头。 */
export function draw3DPlatformBridgeNewelFinial(r, p, game, side = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = game?.festivalId ? String(game.festivalId) : '';
  const rawCh = Number.isFinite(game?.chapterIndex) ? (Math.trunc(game.chapterIndex) % 6 + 6) % 6 : 0;
  const dir = side < 0 ? -1 : 1;
  const spin = reduced ? 0.2 : (t * 1.35 * dir);
  const em = 0.78;

  s.push();
  s.push().scale(2.1, 1.8, 2.1);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: 0.22 });
  s.pop();
  s.push().translate(0, 0.95, 0).rotateX(Math.PI * 0.5).scale(2.3, 2.3, 0.38);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 2.05, 0).rotateY(spin);
  if (fid === 'halloween') {
    s.push().scale(0.92, 0.80, 0.92);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.18, 0.78, 0.95);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(0.88, 0.95, 0.88);
    r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(0.94, 0.94, 0.38);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.96, 0.96, 0.42);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(0.90, 1.0, 0.90);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.82);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.18, 0.56, 0.60);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.06, 0.72, 0.42);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'midautumn') {
    s.push().scale(0.92, 0.92, 0.40);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 0) {
    s.push().scale(1.06, 0.72, 0.42);
    r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 1) {
    s.push().scale(0.68, 1.18, 0.68);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 2) {
    s.push().scale(0.94, 0.94, 0.40);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 3) {
    s.push().scale(1.16, 0.56, 0.60);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (rawCh === 4) {
    s.push().scale(0.94, 0.94, 0.38);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.82);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线共 18 片记忆明信片残页顶框正中绘制无绿高对比 3D 黄铜悬扣冠饰。 */
export function draw3DMemoryTopSuspensionClasp(r, chapterIndex = 0, slotIndex = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const ch = ((Number(chapterIndex) | 0) % 6 + 6) % 6;
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const pulse = reduced ? 1 : (0.96 + Math.sin(t * 2.7 + slot) * 0.05);
  const em = 0.86;

  s.push();
  s.push().scale(4.2, 1.2, 0.72);
  r.draw('softBox', '#112256', { roughness: 0.28, emissive: 0.24 });
  s.pop();
  s.push().translate(0, 1.15, 0).scale(1.65 * pulse, 1.35 * pulse, 0.44);
  r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 2.35, 0).scale(0.76, 0.76, 0.36);
  r.draw('thinTorus', '#fffbf2', { roughness: 0.16, emissive: em });
  s.pop();

  s.push().translate(0, 0.05, 0.48);
  const slotColor = slot === 0 ? '#ffd86b' : (slot === 1 ? '#8ec8ff' : '#ff3860');
  if (ch === 0) {
    s.push().scale(0.84);
    r.draw('star3d', slotColor, { roughness: 0.16, emissive: em });
    s.pop();
  } else if (ch === 1) {
    s.push().scale(0.58, 0.98, 0.58);
    r.draw('crystalSpire', slotColor, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 2) {
    s.push().scale(0.82, 0.82, 0.36);
    r.draw('crescent3d', slotColor, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 3) {
    s.push().scale(1.06, 0.48, 0.46);
    r.draw('boatHull', slotColor, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (ch === 4) {
    s.push().scale(0.82, 0.82, 0.36);
    r.draw('gear3d', slotColor, { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.74);
    r.draw('heart3d', slotColor, { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 10 场佳节共 30 件节日礼盒底部绘制无绿高对比 3D 皇室蓝金边礼盘底座。 */
export function draw3DFestivalGiftBaseDoilyPlinth(r, festivalId = 'christmas', slotIndex = 0, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const fid = String(festivalId || 'christmas');
  const slot = ((Number(slotIndex) | 0) % 3 + 3) % 3;
  const pulse = reduced ? 1 : (0.97 + Math.sin(t * 2.4 + slot) * 0.04);
  const em = 0.84;

  s.push();
  s.push().scale(12.2, 1.35, 12.2);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: 0.24 });
  s.pop();
  s.push().translate(0, 0.68, 0).rotateX(Math.PI * 0.5).scale(12.6 * pulse, 12.6 * pulse, 0.52);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0.18, 12.0);
  if (fid === 'halloween') {
    s.push().scale(1.12, 0.96, 0.68);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'thanksgiving') {
    s.push().scale(1.48, 0.88, 0.56);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'christmas') {
    s.push().scale(1.05, 1.12, 0.72);
    r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'newyear') {
    s.push().scale(1.12, 1.12, 0.44);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.18, 1.18, 0.46);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (fid === 'lantern') {
    s.push().scale(1.06, 1.16, 0.72);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'valentine') {
    s.push().scale(0.95);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'dragonboat') {
    s.push().scale(1.56, 0.70, 0.58);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (fid === 'qixi') {
    s.push().scale(1.42, 0.92, 0.46);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.08, 1.08, 0.46);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕共 48 处脑洞借景终点圆台两侧绘制无绿高对比 3D 台口立幡柱与分幕旌徽。 */
export function draw3DCapDestinationSideBannerPosts(r, motif = 'station', slot = 0, complete = false, isTarget = false, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const m = String(motif || 'station');
  const lit = Boolean(complete || isTarget);
  const em = complete ? 0.90 : (isTarget ? 0.78 : 0.36);
  const sway = reduced ? 0 : Math.sin(t * 2.5 + slot) * 0.10;

  for (const side of [-1, 1]) {
    s.push().translate(side * 9.8, 0, -1.2);
    s.push().scale(1.45, 1.2, 1.45);
    r.draw('cylinder', '#112256', { roughness: 0.30, emissive: lit ? 0.34 : 0.16 });
    s.pop();
    s.push().translate(0, 5.2, 0).scale(0.68, 9.2, 0.68);
    r.draw('flutedPillar', '#fffbf2', { roughness: 0.26, emissive: lit ? 0.46 : 0.22 });
    s.pop();
    s.push().translate(0, 9.8, 0).rotateX(Math.PI * 0.5).scale(1.45, 1.45, 0.35);
    r.draw('thinTorus', lit ? '#ffd86b' : '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();

    s.push().translate(0, 11.0, 0).rotateZ(sway * side);
    if (m === 'station' || m === 'story-0') {
      s.push().scale(0.96, 0.68, 0.38);
      r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'sprout' || m === 'story-1') {
      s.push().scale(0.58, 1.02, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'moon' || m === 'story-2') {
      s.push().scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'whale' || m === 'story-3') {
      s.push().scale(1.08, 0.50, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'clock' || m === 'story-4') {
      s.push().scale(0.86, 0.86, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'dawn' || m === 'story-5') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'pumpkin' || m === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (m === 'table' || m === 'thanksgiving') {
      s.push().scale(1.08, 0.68, 0.76);
      r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (m === 'bell' || m === 'christmas') {
      s.push().scale(0.80, 0.86, 0.80);
      r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'firework' || m === 'newyear') {
      s.push().scale(0.82);
      r.draw('star3d', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'nian' || m === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.88, 0.88, 0.38);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (m === 'rabbit' || m === 'lantern') {
      s.push().scale(0.82, 0.92, 0.82);
      r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'heart' || m === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'boat' || m === 'dragonboat') {
      s.push().scale(1.08, 0.50, 0.52);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (m === 'bridge' || m === 'qixi') {
      s.push().scale(0.98, 0.66, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(0.84);
      r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为 6 幕主线共 12 处谜灯觉醒微缩景观两侧绘制无绿高对比 3D 护灯礼柱与专属顶徽。 */
export function draw3DStoryAwakeningFlankLanternPylons(r, aw = {}, progress = 1, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const p = clamp(Number.isFinite(progress) ? progress : 1, 0, 1);
  if (p <= 0.02) return;
  const s = r.stack;
  const kind = String(aw?.kind || '');
  const em = 0.88;
  const spin = reduced ? 0.2 : t * 1.4;

  for (const side of [-1, 1]) {
    s.push().translate(side * 22.5, 2.4, 2.0);
    s.push().scale(2.2, 1.6, 2.2);
    r.draw('cylinder', '#112256', { alpha: 0.94 * p, roughness: 0.30, emissive: 0.26 });
    s.pop();
    s.push().translate(0, 6.2, 0).scale(0.95, 11.2, 0.95);
    r.draw('taperCyl', '#fffbf2', { alpha: 0.94 * p, roughness: 0.24, emissive: 0.38 });
    s.pop();
    s.push().translate(0, 12.0, 0).rotateX(Math.PI * 0.5).scale(2.1, 2.1, 0.42);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.94 * p, roughness: 0.18, emissive: em });
    s.pop();

    s.push().translate(0, 13.6, 0).rotateY(spin * side);
    if (kind === 'station-envelope' || kind === 'envelope') {
      s.push().scale(1.28, 0.86, 0.42);
      r.draw('softBox', '#fffbf2', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'station-crossing' || kind === 'crossing') {
      s.push().scale(1.24, 0.86, 0.46);
      r.draw('arch', '#ffd86b', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'greenhouse-willow' || kind === 'willow') {
      s.push().scale(0.76, 1.35, 0.76);
      r.draw('crystalSpire', '#8ec8ff', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'greenhouse-sesame' || kind === 'sesame') {
      s.push().scale(1.02, 1.08, 1.02);
      r.draw('bellDome', '#ffaa5c', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'theatre-homeward' || kind === 'homeward') {
      s.push().scale(1.36, 0.84, 0.88);
      r.draw('gableRoof', '#ff3860', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'theatre-moon' || kind === 'moon') {
      s.push().scale(1.06, 1.06, 0.44);
      r.draw('crescent3d', '#ffd86b', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'library-horizon' || kind === 'horizon') {
      s.push().scale(1.38, 0.64, 0.66);
      r.draw('boatHull', '#8ec8ff', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'library-bookmark' || kind === 'bookmark' || kind === 'library') {
      s.push().scale(0.92, 1.18, 0.68);
      r.draw('gem', '#ffd86b', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'coast-tide' || kind === 'tide') {
      s.push().scale(1.06, 1.06, 0.44);
      r.draw('crescent3d', '#8ec8ff', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'coast-clock' || kind === 'clock') {
      s.push().scale(1.08, 1.08, 0.44);
      r.draw('gear3d', '#ffd86b', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'post-windows' || kind === 'windows') {
      s.push().scale(1.22, 1.08, 0.48);
      r.draw('gothicArch', '#ffd86b', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(0.96);
      r.draw('heart3d', '#ff2e55', { alpha: 0.95 * p, roughness: 0.18, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为 6 类失物物归原主返场重逢雕塑左右两侧绘制无绿高对比 3D 庆典花环绶带与专案挂饰。 */
export function draw3DLostEncoreSideGarlandSwags(r, encore = {}, t = 0, reduced = false) {
  if (!r || !r.stack) return;
  const s = r.stack;
  const kind = String(encore?.kind || 'table');
  const sway = reduced ? 0 : Math.sin(t * 2.4) * 0.12;
  const em = 0.88;

  for (const side of [-1, 1]) {
    s.push().translate(side * 19.8, -0.4, 3.2).rotateZ(sway * side);
    s.push().scale(1.65, 1.65, 0.46);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.85, 0).scale(0.62, 1.65, 0.62);
    r.draw('twistedRibbon', '#ff2e55', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();

    s.push().translate(0, 0, 0.28);
    if (kind === 'train') {
      s.push().scale(1.18, 0.82, 0.42);
      r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'candy') {
      s.push().scale(0.96, 0.84, 0.82);
      r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (kind === 'window') {
      s.push().scale(0.86);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'sprout') {
      s.push().scale(0.68, 1.18, 0.68);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (kind === 'echo') {
      s.push().scale(1.26, 0.56, 0.56);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().scale(1.26, 0.78, 0.68);
      r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为十六幕终点星门门槛正前方铺设象牙鎏金罗盘星毯与专属归航浮雕徽章。 */
export function draw3DExitPortalThresholdMosaic(r, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = open ? 0.92 : 0.42;
  const rimCol = open ? '#ffd86b' : '#8ec8ff';

  s.push();
  s.push().scale(26, 1.2, 13);
  r.draw('cylinder', '#142862', { roughness: 0.36, emissive: open ? 0.34 : 0.16, rim: 0.52, rimColor: rimCol });
  s.pop();
  s.push().translate(0, 0.75, 0).rotateX(Math.PI * 0.5).scale(24, 12, 1.1);
  r.draw('thinTorus', rimCol, { roughness: 0.18, emissive: em });
  s.pop();
  for (const [px, pz] of [[-19, 0], [19, 0], [0, -9.5], [0, 9.5]]) {
    s.push().translate(px, 1.2, pz).scale(open ? 1.55 : 1.15);
    r.draw(open ? 'star3d' : 'lowSphere', open ? '#fffbf2' : '#9ecfff', { emissive: em });
    s.pop();
  }

  const pulse = reduced ? 0 : Math.sin(time * 2.1) * 0.35;
  s.push().translate(0, 2.1 + Math.max(0, pulse), 0).rotateY(reduced ? 0.24 : time * 0.9);
  if (stageKey === 'story-0') {
    s.push().scale(3.2, 2.8, 3.2);
    r.draw('bellDome', rimCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(2.1, 4.6, 2.1);
    r.draw('crystalSpire', open ? '#ffd86b' : '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2' || stageKey === 'midautumn') {
    s.push().rotateZ(0.34).scale(3.6, 3.6, 1.2);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3' || stageKey === 'dragonboat') {
    s.push().scale(4.4, 2.0, 2.2);
    r.draw('boatHull', rimCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4' || stageKey === 'newyear') {
    s.push().scale(3.6, 3.6, 1.2);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5' || stageKey === 'valentine') {
    s.push().scale(3.2, 3.2, 1.8);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: open ? 0.94 : 0.56 });
    s.pop();
  } else if (stageKey === 'halloween' || stageKey === 'thanksgiving') {
    s.push().scale(3.2, 2.6, 3.2);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'spring' || stageKey === 'lantern') {
    s.push().scale(3.0, 3.4, 3.0);
    r.draw('sphere', '#ff2e55', { roughness: 0.20, emissive: open ? 0.92 : 0.56 });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(4.2, 2.8, 1.5);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(3.4);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕存档灯亭基座雕琢象牙鎏金日晷方位盘与专属章节节庆引路徽记。 */
export function draw3DCheckpointBaseSundialCompass(r, game, active = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = active ? 0.90 : 0.44;
  const dialCol = active ? '#ffd86b' : '#8ec8ff';

  s.push();
  s.push().rotateX(Math.PI * 0.5).scale(14.2, 14.2, 0.95);
  r.draw('thinTorus', dialCol, { roughness: 0.18, emissive: em });
  s.pop();
  for (let c = 0; c < 4; c++) {
    const ang = c * Math.PI * 0.5;
    s.push().translate(Math.cos(ang) * 14.2, 0.4, Math.sin(ang) * 14.2).scale(active ? 1.25 : 0.95);
    r.draw(active ? 'star3d' : 'lowSphere', active ? '#fffbf2' : '#9ecfff', { emissive: em });
    s.pop();
  }

  s.push().translate(0, 1.3, 13.4).rotateY(reduced ? 0.2 : Math.sin(time * 1.5) * 0.26);
  if (stageKey === 'story-0') {
    s.push().scale(1.6, 1.4, 1.6);
    r.draw('bellDome', dialCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(1.1, 2.4, 1.1);
    r.draw('crystalSpire', active ? '#ffd86b' : '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2' || stageKey === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.8, 1.8, 0.7);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3' || stageKey === 'dragonboat') {
    s.push().scale(2.3, 1.1, 1.2);
    r.draw('boatHull', dialCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4' || stageKey === 'newyear') {
    s.push().rotateZ(reduced ? 0.2 : time * 0.8).scale(1.8, 1.8, 0.7);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5' || stageKey === 'valentine') {
    s.push().scale(1.6, 1.6, 0.95);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: active ? 0.94 : 0.56 });
    s.pop();
  } else if (stageKey === 'halloween' || stageKey === 'thanksgiving') {
    s.push().scale(1.6, 1.35, 1.6);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'spring' || stageKey === 'lantern') {
    s.push().scale(1.5, 1.8, 1.5);
    r.draw('sphere', '#ff2e55', { roughness: 0.20, emissive: active ? 0.92 : 0.56 });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(2.2, 1.5, 0.85);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.7);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕回声诗灯下缘雕琢象牙鎏金星盘底托、双侧轻羽与专属章节节庆诗坠。 */
export function draw3DLanternBaseAstrolabeCradle(r, index = 0, game, lit = false, nearSoul = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const awake = Boolean(lit || nearSoul);
  const em = lit ? 0.92 : nearSoul ? 0.78 : 0.44;
  const rimCol = awake ? '#ffd86b' : '#8ec8ff';

  s.push();
  s.push().rotateX(Math.PI * 0.5).rotateZ(reduced ? 0.2 : time * 0.85 + index).scale(9.4, 9.4, 0.9);
  r.draw('thinTorus', rimCol, { roughness: 0.18, emissive: em });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 10.2, 0.4, 0).rotateZ(wSide * -0.22).scale(wSide * 3.2, 1.35, 0.85);
    r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();
  }

  s.push().translate(0, -1.6, 0).rotateY(reduced ? 0.25 : time * 1.1 + index);
  if (stageKey === 'story-0') {
    s.push().scale(1.8, 1.5, 1.8);
    r.draw('bellDome', rimCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(1.2, 2.6, 1.2);
    r.draw('crystalSpire', awake ? '#ffd86b' : '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2' || stageKey === 'midautumn') {
    s.push().rotateZ(0.32).scale(2.0, 2.0, 0.75);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3' || stageKey === 'dragonboat') {
    s.push().scale(2.5, 1.15, 1.3);
    r.draw('boatHull', rimCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4' || stageKey === 'newyear') {
    s.push().scale(2.0, 2.0, 0.75);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5' || stageKey === 'valentine') {
    s.push().scale(1.8, 1.8, 1.0);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: awake ? 0.94 : 0.56 });
    s.pop();
  } else if (stageKey === 'halloween' || stageKey === 'thanksgiving') {
    s.push().scale(1.8, 1.5, 1.8);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'spring' || stageKey === 'lantern') {
    s.push().scale(1.7, 2.0, 1.7);
    r.draw('sphere', '#ff2e55', { roughness: 0.20, emissive: awake ? 0.92 : 0.56 });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(2.4, 1.6, 0.9);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.9);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕旅途路标木桩石座正面雕琢象牙鎏金里程碑牌、双翼护角与专属章节节庆浮雕徽记。 */
export function draw3DTrailSignpostBaseMilestonePlinth(r, game, near = false, index = 0, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = near ? 0.90 : 0.48;
  const accentCol = near ? '#ffd86b' : '#8ec8ff';
  const pulse = reduced ? 1 : (0.96 + Math.sin(time * 2.2 + index) * 0.05);

  s.push();
  s.push().scale(7.6, 4.4, 2.2);
  r.draw('softBox', '#182c68', { roughness: 0.32, rim: 0.48 });
  s.pop();
  s.push().translate(0, 0.2, 0.9).scale(6.2, 3.4, 0.85);
  r.draw('softBox', '#fffbf2', { roughness: 0.22, emissive: near ? 0.56 : 0.26 });
  s.pop();
  s.push().translate(0, 2.35, 0.95).scale(4.6 * pulse, 1.6, 0.9);
  r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 4.5, 0.6, 1.0).rotateZ(wSide * -0.24).scale(wSide * 2.1, 0.95, 0.65);
    r.draw('wing', accentCol, { roughness: 0.20, emissive: em });
    s.pop();
  }

  s.push().translate(0, 0.25, 1.55);
  if (stageKey === 'story-0') {
    s.push().scale(1.25, 1.05, 1.0);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.85, 1.75, 0.85);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.35, 1.35, 0.55);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.75, 0.85, 0.85);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().rotateZ(reduced ? 0.2 : time * 1.1).scale(1.35, 1.35, 0.55);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(1.25, 1.25, 0.75);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: near ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(1.25, 1.05, 1.0);
    r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.55, 0.95, 0.85);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.35);
    r.draw('star3d', '#ff2e55', { emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().rotateZ(reduced ? 0.15 : time * 1.2).scale(1.35, 1.35, 0.55);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.15, 1.15, 0.65);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: near ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(1.18, 1.38, 1.05);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: near ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(1.22, 1.22, 0.75);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: near ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.75, 0.82, 0.85);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.65, 1.05, 0.65);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.26).scale(1.35, 1.35, 0.55);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕弹簧云蕈伞盖两侧下缘挂载鎏金珠扣与专属章节节庆轻摇风铃坠。 */
export function draw3DMushroomCapBrimChimeDrops(r, pad = { w: 72, boing: 0 }, game, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const boing = clamp(finite(pad?.boing, 0), 0, 1);
  const halfW = Math.max(24, finite(pad?.w, 72)) * 0.48;
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = boing > 0 ? 0.94 : 0.72;

  for (const side of [-1, 1]) {
    const sway = reduced ? 0 : Math.sin(time * (boing > 0 ? 7.5 : 2.3) + side * 1.1) * (0.10 + boing * 0.22);
    s.push().translate(side * halfW, 38.2, 6.4).rotateZ(sway);
    s.push().scale(1.25);
    r.draw('lowSphere', '#ffd86b', { roughness: 0.16, emissive: 0.86 });
    s.pop();
    s.push().translate(0, -1.5, 0).scale(1.85, 0.85, 0.65);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -3.4, 0).rotateY(reduced ? 0.2 : time * 1.4 * side);
    if (stageKey === 'story-0') {
      s.push().scale(1.35, 1.25, 1.35);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.95, 1.95, 0.95);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.3).scale(1.45, 1.45, 0.58);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.85, 0.88, 0.92);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.45, 1.45, 0.55);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.35);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.35, 1.15, 1.35);
      r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.65, 1.05, 0.95);
      r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.45);
      r.draw('star3d', '#fffbf2', { emissive: 0.95 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.42, 1.42, 0.55);
      r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(1.22, 1.22, 0.65);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.25, 1.48, 1.25);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.35);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.85, 0.88, 0.92);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.72, 1.12, 0.68);
      r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.28).scale(1.45, 1.45, 0.58);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为十六幕终点星门踏阶前沿左右两端雕琢雪象牙引航短望柱、鎏金束环与专属章节节庆柱顶灯徽。 */
export function draw3DExitPortalStepNewelPosts(r, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = open ? 0.92 : 0.46;
  const postCol = open ? '#fffbf2' : '#9ecfff';
  const ringCol = open ? '#ffd86b' : '#8ec8ff';

  for (const side of [-1, 1]) {
    s.push().translate(side * 56, 12.5, 20.5);
    s.push().scale(3.4, 15.0, 3.4);
    r.draw('flutedPillar', postCol, { roughness: 0.26, emissive: open ? 0.52 : 0.24 });
    s.pop();
    s.push().translate(0, 7.6, 0).rotateX(Math.PI * 0.5).scale(4.1, 4.1, 0.9);
    r.draw('thinTorus', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 3.8, 7.2, 0.4).rotateZ(side * -0.24).scale(side * 2.4, 1.15, 0.75);
    r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();

    s.push().translate(0, 10.6, 0).rotateY(reduced ? 0.2 : time * 1.15 * side);
    if (stageKey === 'story-0') {
      s.push().scale(1.85, 1.65, 1.85);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(1.25, 2.55, 1.25);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.28).scale(1.95, 1.95, 0.75);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(2.45, 1.12, 1.25);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.95, 1.95, 0.75);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.85);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: open ? 0.95 : 0.58 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.85, 1.55, 1.85);
      r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(2.15, 1.35, 1.25);
      r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.95);
      r.draw('star3d', '#fffbf2', { emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.92, 1.92, 0.75);
      r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(1.65, 1.65, 0.85);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: open ? 0.94 : 0.58 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.65, 1.95, 1.65);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: open ? 0.94 : 0.58 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.82);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: open ? 0.95 : 0.58 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(2.45, 1.12, 1.25);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(2.25, 1.45, 0.88);
      r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.28).scale(1.95, 1.95, 0.75);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 在十六幕阿拾与拾光心魂牵丝四分点两侧对称雕琢双生护翼星环与专属章节节庆同心徽坠。 */
export function draw3DSpiritTetherTwinHarmonyKnots(r, p0 = [0, 0, 0], p1 = [0, 30, 6], p2 = [40, 20, 12], game, alpha = 1, t = 0, reduced = false) {
  if (!r?.stack) return;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.04) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = 0.90;

  for (const [kIdx, u] of [0.28, 0.72].entries()) {
    const inv = 1 - u;
    const kx = inv * inv * p0[0] + 2 * inv * u * p1[0] + u * u * p2[0];
    const ky = inv * inv * p0[1] + 2 * inv * u * p1[1] + u * u * p2[1];
    const kz = inv * inv * p0[2] + 2 * inv * u * p1[2] + u * u * p2[2];
    const flap = reduced ? 0.22 : (0.22 + Math.sin(time * 3.8 + kIdx * 1.4) * 0.14);

    s.push().translate(kx, ky, kz);
    s.push().rotateZ(reduced ? 0.2 : time * 1.6 * (kIdx === 0 ? 1 : -1)).scale(2.8, 2.8, 0.75);
    r.draw('thinTorus', kIdx === 0 ? '#ffd86b' : '#8ec8ff', { alpha: 0.78 * a, emissive: em, depthWrite: false });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 2.5, 0.35, 0).rotateZ(wSide * -flap).scale(wSide * 1.95, 0.92, 0.58);
      r.draw('wing', '#fffbf2', { alpha: 0.84 * a, emissive: em, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, -1.75, 0.15).rotateY(reduced ? 0.2 : time * 1.5 + kIdx);
    if (stageKey === 'story-0') {
      s.push().scale(1.15, 1.0, 1.15);
      r.draw('bellDome', '#ffd86b', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.82, 1.65, 0.82);
      r.draw('crystalSpire', '#8ec8ff', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.28).scale(1.25, 1.25, 0.52);
      r.draw('crescent3d', '#ffd86b', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.55, 0.75, 0.82);
      r.draw('boatHull', '#8ec8ff', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.25, 1.25, 0.52);
      r.draw('gear3d', '#ffd86b', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.15);
      r.draw('heart3d', '#ff3860', { alpha: 0.90 * a, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.15, 0.98, 1.15);
      r.draw('sphere', '#ffaa5c', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.38, 0.88, 0.82);
      r.draw('gableRoof', '#ffaa5c', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.25);
      r.draw('star3d', '#fffbf2', { alpha: 0.92 * a, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.22, 1.22, 0.52);
      r.draw('gear3d', '#8ec8ff', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(1.05, 1.05, 0.56);
      r.draw('softBox', '#ff2e55', { alpha: 0.88 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.05, 1.25, 1.05);
      r.draw('sphere', '#ff3860', { alpha: 0.88 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.15);
      r.draw('heart3d', '#ff2e55', { alpha: 0.90 * a, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.55, 0.75, 0.82);
      r.draw('boatHull', '#ffaa5c', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.45, 0.95, 0.58);
      r.draw('arch', '#9ecfff', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateZ(-0.26).scale(1.25, 1.25, 0.52);
      r.draw('crescent3d', '#fffbf2', { alpha: 0.88 * a, emissive: em, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为十六幕上升风流中腰浮空处雕琢轻旋引风星环、对称风翼叶轮与专属章节节庆风信徽记。 */
export function draw3DWindMidstreamAnemometerRing(r, cx = 0, midY = 0, width = 96, game, wi = 0, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const rad = Math.min(28, Math.max(14, finite(width, 96) * 0.18));
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const spin = reduced ? 0.35 : (time * 1.45 + wi * 0.8);
  const em = 0.88;

  s.push().translate(cx, midY, 5.2);
  s.push().rotateX(Math.PI * 0.46).rotateZ(spin).scale(rad, 10.5, 1.15);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.72, emissive: em, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * (rad + 2.4), 0.6, 0.5).rotateZ(wSide * -0.24).scale(wSide * 2.8, 1.25, 0.8);
    r.draw('wing', '#fffbf2', { alpha: 0.84, emissive: em, depthWrite: false });
    s.pop();
  }

  s.push().translate(0, 2.2, 1.2).rotateY(spin);
  if (stageKey === 'story-0') {
    s.push().scale(1.45, 1.25, 1.45);
    r.draw('bellDome', '#ffd86b', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(1.0, 2.05, 1.0);
    r.draw('crystalSpire', '#8ec8ff', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.55, 1.55, 0.62);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.95, 0.92, 0.98);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.55, 1.55, 0.62);
    r.draw('gear3d', '#ffd86b', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(1.42);
    r.draw('heart3d', '#ff3860', { alpha: 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(1.42, 1.22, 1.42);
    r.draw('sphere', '#ffaa5c', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.72, 1.10, 1.0);
    r.draw('gableRoof', '#ffaa5c', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.55);
    r.draw('star3d', '#fffbf2', { alpha: 0.92, emissive: 0.96, depthWrite: false });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(1.52, 1.52, 0.62);
    r.draw('gear3d', '#8ec8ff', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.32, 1.32, 0.68);
    r.draw('softBox', '#ff2e55', { alpha: 0.88, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(1.32, 1.56, 1.32);
    r.draw('sphere', '#ff3860', { alpha: 0.88, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(1.42);
    r.draw('heart3d', '#ff2e55', { alpha: 0.90, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.95, 0.92, 0.98);
    r.draw('boatHull', '#ffaa5c', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.82, 1.18, 0.72);
    r.draw('arch', '#9ecfff', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  } else {
    s.push().rotateZ(-0.26).scale(1.55, 1.55, 0.62);
    r.draw('crescent3d', '#fffbf2', { alpha: 0.88, emissive: em, depthWrite: false });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕帷幕门廊落地双侧柱脚雕琢皇家蓝踏石台座、雪象牙护翼与专属章节节庆镇幕星徽。 */
export function draw3DVeilPillarBasePlinthSignets(r, cx = 0, baseY = 0, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = open ? 0.92 : 0.54;
  const ringCol = open ? '#ffd86b' : '#8ec8ff';

  for (const zSide of [-1, 1]) {
    const zPos = zSide * (open ? 18.2 : 13.8);
    s.push().translate(cx, baseY + 2.4, zPos);
    s.push().scale(6.2, 3.6, 5.2);
    r.draw('softBox', '#182c68', { roughness: 0.34, rim: 0.48 });
    s.pop();
    s.push().translate(0, 2.0, 0).rotateX(Math.PI * 0.5).scale(3.4, 3.0, 0.85);
    r.draw('thinTorus', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.2, zSide * 2.6).rotateX(zSide * 0.24).scale(2.1, 0.95, 1.85);
    r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();

    s.push().translate(0, 3.8, 0).rotateY(reduced ? 0.2 : time * 1.25 * zSide);
    if (stageKey === 'story-0') {
      s.push().scale(1.35, 1.18, 1.35);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.92, 1.92, 0.92);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.28).scale(1.45, 1.45, 0.56);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.85, 0.86, 0.92);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.45, 1.45, 0.56);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.35);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: open ? 0.94 : 0.62 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.35, 1.15, 1.35);
      r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.62, 1.02, 0.95);
      r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.45);
      r.draw('star3d', '#fffbf2', { emissive: 0.95 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.42, 1.42, 0.56);
      r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(1.22, 1.22, 0.64);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: open ? 0.92 : 0.60 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.22, 1.45, 1.22);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: open ? 0.92 : 0.60 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.35);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: open ? 0.94 : 0.62 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.85, 0.86, 0.92);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.72, 1.10, 0.68);
      r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.26).scale(1.45, 1.45, 0.56);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为十六幕终点星门外翼对称树立 v200.0.0 双百里程碑凯旋云翼华表与专属章节节庆冠顶星标。 */
export function draw3DExitPortalBicentennialTriumphColumns(r, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = open ? 0.94 : 0.48;
  const shaftCol = open ? '#fffbf2' : '#9ecfff';
  const ringCol = open ? '#ffd86b' : '#8ec8ff';

  for (const side of [-1, 1]) {
    s.push().translate(side * 66, 0, 12);
    s.push().translate(0, 4.2, 0).scale(10.8, 8.4, 10.8);
    r.draw('softBox', '#182c68', { roughness: 0.34, rim: 0.50 });
    s.pop();
    s.push().translate(0, 44, 0).scale(4.4, 72, 4.4);
    r.draw('flutedPillar', shaftCol, { roughness: 0.26, emissive: open ? 0.54 : 0.24 });
    s.pop();
    s.push().translate(0, 78, 0).rotateX(Math.PI * 0.5).scale(5.8, 5.8, 1.05);
    r.draw('thinTorus', ringCol, { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(0, 80.2, 0).scale(4.6, 2.8, 4.6);
    r.draw('bellDome', '#ff3860', { roughness: 0.20, emissive: open ? 0.68 : 0.36 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 6.4, 78.8, 0.6).rotateZ(wSide * -0.22).scale(wSide * 3.8, 1.65, 1.0);
      r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
      s.pop();
    }

    s.push().translate(0, 86.2, 0).rotateY(reduced ? 0.2 : time * 1.2 * side);
    if (stageKey === 'story-0') {
      s.push().scale(2.3, 2.0, 2.3);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(1.55, 3.2, 1.55);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.28).scale(2.45, 2.45, 0.88);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(3.0, 1.38, 1.48);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(2.45, 2.45, 0.88);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(2.25);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: open ? 0.96 : 0.60 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(2.25, 1.92, 2.25);
      r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(2.65, 1.65, 1.55);
      r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(2.45);
      r.draw('star3d', '#fffbf2', { emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(2.42, 2.42, 0.88);
      r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(2.05, 2.05, 0.96);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: open ? 0.94 : 0.60 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(2.05, 2.42, 2.05);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: open ? 0.94 : 0.60 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(2.25);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: open ? 0.96 : 0.60 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(3.0, 1.38, 1.48);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(2.75, 1.75, 1.05);
      r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.28).scale(2.45, 2.45, 0.88);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 为十六幕存档路标灯亭柱身中腰挂载象牙鎏金驿站铭牌、双侧飞翼与专属章节节庆站徽。 */
export function draw3DCheckpointPostMidriffSignboard(r, game, active = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const time = reduced ? 0 : finite(t, 0);
  const isFest = game?.mode === 'festival';
  const stageKey = isFest
    ? String(game?.festivalId || game?.festival?.id || game?.season?.id || 'christmas')
    : ('story-' + resolveStageChapterIndex(game));
  const em = active ? 0.92 : 0.48;
  const rimCol = active ? '#ffd86b' : '#8ec8ff';
  const sway = reduced ? 0 : Math.sin(time * 2.1) * 0.05;

  s.push().rotateZ(sway);
  s.push().scale(7.2, 4.2, 1.4);
  r.draw('softBox', '#182c68', { roughness: 0.34, rim: 0.48 });
  s.pop();
  s.push().translate(0, 0, 0.65).scale(5.8, 3.1, 0.55);
  r.draw('softBox', '#fffbf2', { roughness: 0.22, emissive: active ? 0.62 : 0.28 });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 4.2, 0.4, 0.7).rotateZ(wSide * -0.22).scale(wSide * 1.95, 0.88, 0.55);
    r.draw('wing', rimCol, { roughness: 0.18, emissive: em });
    s.pop();
  }

  s.push().translate(0, 0.1, 1.15);
  if (stageKey === 'story-0') {
    s.push().scale(1.15, 0.98, 0.95);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.78, 1.58, 0.78);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.25, 1.25, 0.52);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.58, 0.76, 0.78);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().rotateZ(reduced ? 0.2 : time * 1.1).scale(1.25, 1.25, 0.52);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(1.15, 1.15, 0.72);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: active ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(1.15, 0.98, 0.95);
    r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.42, 0.88, 0.78);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.25);
    r.draw('star3d', '#ff2e55', { emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().rotateZ(reduced ? 0.2 : time * 1.1).scale(1.25, 1.25, 0.52);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.06, 1.06, 0.58);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: active ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(1.06, 1.26, 0.95);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: active ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(1.15, 1.15, 0.72);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: active ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.58, 0.76, 0.78);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.48, 0.96, 0.58);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.26).scale(1.25, 1.25, 0.52);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在十六幕旅途路标屋脊东端绘制随风轻转的星罗风向标与舞台专属立饰（v202.0.0）。 */
export function draw3DTrailSignpostRoofWeathervane(r, game, near = false, index = 0, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.90 : 0.50;
  const vaneYaw = reduced ? 0.28 : Math.sin(t * 1.45 + index * 0.9) * 0.42;

  s.push();
  // 1. 皇家蓝立轴与香槟金十字方位横杆
  s.push().translate(0, 2.2, 0).scale(0.42, 4.6, 0.42);
  r.draw('cylinder', '#183278', { roughness: 0.32, emissive: 0.34, rim: 0.52 });
  s.pop();
  s.push().translate(0, 1.4, 0).rotateZ(Math.PI * 0.5).scale(0.24, 3.6, 0.24);
  r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  // 2. 随风偏航的星邮风标箭杆、雪象牙尾羽与金锥箭头
  s.push().translate(0, 3.4, 0).rotateY(vaneYaw);
  s.push().rotateZ(Math.PI * 0.5).scale(0.26, 5.4, 0.26);
  r.draw('cylinder', '#fffbf2', { roughness: 0.20, emissive: em });
  s.pop();
  s.push().translate(2.8, 0, 0).rotateZ(-Math.PI * 0.5).scale(0.68, 1.35, 0.68);
  r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-2.5, 0.35, 0).rotateZ(0.24).scale(-1.65, 0.88, 0.52);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
  s.pop();

  // 3. 风标顶冠十六幕专属立饰
  s.push().translate(0, 1.55, 0);
  if (stageKey === 'story-0') {
    s.push().scale(0.95, 0.85, 0.95);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.68, 1.45, 0.68);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.12, 1.12, 0.46);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.38, 0.64, 0.72);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.06, 1.06, 0.42);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(1.02);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: near ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.06);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().rotateX(Math.PI * 0.5).scale(1.08, 1.08, 0.38);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.92, 0.92, 0.52);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: near ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.98);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: near ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.90, 1.10, 0.90);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: near ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.98, 0.86, 0.98);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.26, 0.72, 0.86);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.44, 0.68, 0.74);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.28, 0.86, 0.48);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.14, 1.14, 0.48);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
  s.pop();
}

/** 在十六幕回声诗灯灯笼赤道笼腰处绘制紧束六棱灯骨的星环箍与正面舞台灯徽（v203.0.0）。 */
export function draw3DLanternCageMidriffAstrolabeGirdle(r, index = 0, game, lit = false, nearSoul = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const awake = Boolean(lit || nearSoul);
  const em = lit ? 0.94 : nearSoul ? 0.80 : 0.46;
  const pulse = reduced ? 1 : (1 + Math.sin(t * 2.4 + index) * 0.03);

  s.push();
  // 1. 赤道星环腰箍与正面皇家蓝珐琅圆盾、双侧雪象牙护翼
  s.push().rotateX(Math.PI * 0.5).scale(21.1 * pulse, 21.1 * pulse, 1.15);
  r.draw('thinTorus', awake ? '#ffd86b' : '#9ecfff', {
    alpha: awake ? 0.86 : 0.58,
    emissive: em,
    depthWrite: false,
  });
  s.pop();
  s.push().translate(0, 0, 21.2);
  s.push().rotateX(Math.PI * 0.5).scale(2.45, 0.82, 2.45);
  r.draw('cylinder', '#183278', { roughness: 0.30, emissive: 0.36, rim: 0.56 });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 2.85, 0.15, -0.1).rotateZ(wSide * -0.22).scale(wSide * 1.55, 0.78, 0.48);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  }

  // 2. 正面圆盾中央十六幕专属浮雕灯徽
  s.push().translate(0, 0, 0.68);
  if (stageKey === 'story-0') {
    s.push().scale(0.95, 0.86, 0.95);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.66, 1.36, 0.66);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.08, 1.08, 0.44);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.34, 0.62, 0.68);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.04, 1.04, 0.40);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.98);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: awake ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.96, 0.84, 0.96);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.22, 0.68, 0.82);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.04);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(1.02, 1.02, 0.36);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.90, 0.90, 0.50);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: awake ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.88, 1.06, 0.88);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: awake ? 0.92 : 0.58 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.96);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: awake ? 0.94 : 0.60 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.38, 0.66, 0.70);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.24, 0.84, 0.46);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.10, 1.10, 0.46);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
  s.pop();
}

/** 在十六幕弹跳云蕈伞褶下方的茎顶绘制星环颈箍与随弹跳轻颤的舞台侧垂铃徽（v204.0.0）。 */
export function draw3DMushroomStemNeckGirdleCharm(r, pad = { w: 72, boing: 0 }, game, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const boingU = clamp(finite(pad?.boing, 0), 0, 1);
  const em = boingU > 0 ? 0.94 : 0.64;
  const sway = reduced ? 0 : Math.sin(t * (boingU > 0 ? 7.2 : 2.2)) * (boingU > 0 ? 0.24 : 0.09);

  s.push();
  // 1. 伞下茎顶星环颈箍、侧翼皇家蓝扣珠与雪象牙微翼
  s.push().scale(13.4, 1.12, 13.4);
  r.draw('torus', boingU > 0 ? '#ffd86b' : '#9ecfff', { roughness: 0.20, emissive: em });
  s.pop();
  s.push().translate(13.4, -0.2, 3.4);
  s.push().scale(1.05, 1.05, 0.85);
  r.draw('lowSphere', '#183278', { roughness: 0.26, emissive: 0.40 });
  s.pop();
  s.push().translate(1.35, 0.45, 0.15).rotateZ(-0.24 + sway * 0.5).scale(1.45, 0.72, 0.48);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.88 });
  s.pop();

  // 2. 侧扣下方随弹跳摇响的十六幕专属星坠
  s.push().translate(0.45, -1.65, 0.25).rotateZ(sway);
  if (stageKey === 'story-0') {
    s.push().scale(0.88, 0.82, 0.88);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.62, 1.28, 0.62);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.02, 1.02, 0.42);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.26, 0.58, 0.64);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(0.98, 0.98, 0.38);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.94);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.92, 0.80, 0.92);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.16, 0.66, 0.78);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(0.98);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(0.96, 0.96, 0.34);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.84, 0.84, 0.46);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.84, 1.02, 0.84);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.92);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.28, 0.62, 0.66);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.16, 0.78, 0.44);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.04, 1.04, 0.44);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
  s.pop();
}

/** 在十六幕破晓星门左右双柱柱头肩冠处绘制飞翼拱托与舞台门楣星徽（v205.0.0 里程碑版）。 */
export function draw3DExitPortalPillarCapitalCorbels(r, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.94 : 0.52;
  const flap = reduced ? 0 : Math.sin(t * 2.1) * 0.06;

  for (const side of [-1, 1]) {
    s.push().translate(side * 46, 114, 7.4);
    // 1. 皇家蓝柱头拱托座、香槟金/星蓝箍环与雪象牙外展护翼
    s.push().scale(6.8, 4.2, 3.6);
    r.draw('softBox', '#183278', { roughness: 0.30, emissive: 0.38, rim: 0.58 });
    s.pop();
    s.push().translate(0, 2.3, 0.2).rotateX(Math.PI * 0.5).scale(4.4, 2.6, 0.85);
    r.draw('torus', open ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 4.8, 0.8, 0.6).rotateZ(side * (-0.24 + flap)).scale(side * 3.4, 1.65, 0.95);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 拱托正面十六幕专属浮雕星徽
    s.push().translate(0, 0.1, 2.2);
    if (stageKey === 'story-0') {
      s.push().scale(1.45, 1.32, 1.25);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(1.05, 2.15, 1.05);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(side * 0.28).scale(1.68, 1.68, 0.68);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(2.05, 0.96, 1.02);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.62, 1.62, 0.64);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.52);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: open ? 0.96 : 0.62 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.48, 1.28, 1.32);
      r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.88, 1.05, 1.22);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.62, 1.62, 0.56);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(1.42, 1.42, 0.76);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: open ? 0.94 : 0.60 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.38, 1.64, 1.28);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: open ? 0.94 : 0.60 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.52);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: open ? 0.96 : 0.62 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(2.10, 1.02, 1.06);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.92, 1.28, 0.72);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24).scale(1.72, 1.72, 0.68);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 在十六幕云桥踏台底拱拱心处绘制飞翼拱石托架与随微风轻摆的桥底引航悬灯（v206.0.0）。 */
export function draw3DPlatformUnderdeckKeystoneLantern(r, p = { w: 120, h: 16 }, game, depth = 50, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.1 + finite(p?.x, 0) * 0.02) * 0.14;
  const em = 0.86;

  s.push();
  // 1. 皇家蓝桥底拱心石座、双侧雪象牙护翼与香槟金吊环
  s.push().scale(4.2, 2.6, 2.8);
  r.draw('softBox', '#183278', { roughness: 0.30, emissive: 0.36, rim: 0.54 });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 3.4, 0.2, 0.3).rotateZ(wSide * -0.22).scale(wSide * 2.2, 1.05, 0.62);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.84 });
    s.pop();
  }
  s.push().translate(0, -1.75, 0.35).scale(0.92, 0.92, 0.36);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
  s.pop();

  // 2. 吊环下方轻摆的十六幕专属桥底微灯坠
  s.push().translate(0, -3.45, 0.45).rotateZ(sway);
  if (stageKey === 'story-0') {
    s.push().scale(1.15, 1.05, 1.15);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.82, 1.65, 0.82);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.28, 1.28, 0.52);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.58, 0.74, 0.80);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.22, 1.22, 0.48);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(1.18);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(1.14, 0.98, 1.14);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.42, 0.82, 0.96);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.24);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(1.22, 1.22, 0.42);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.06, 1.06, 0.58);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(1.04, 1.26, 1.04);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(1.15);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.62, 0.78, 0.82);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.45, 0.98, 0.56);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.30, 1.30, 0.52);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在十六幕深渊断崖警示牌立柱中腰绘制指向断崖缺口的安全飞翼箭头与舞台徽记（v207.0.0）。 */
export function draw3DPitWarningPostMidriffArrowSignet(r, game, dir = 1, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const d = dir >= 0 ? 1 : -1;
  const pulse = reduced ? 1 : (1 + Math.sin(t * 2.8) * 0.05);
  const em = 0.88;

  s.push();
  // 1. 皇家蓝抱柱护盾、香槟金安全边圈与朝向深渊侧的雪象牙提示飞翼
  s.push().scale(4.6, 3.2, 0.95);
  r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.36).scale(2.25 * pulse, 1.65 * pulse, 0.36);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.82 });
  s.pop();
  s.push().translate(d * 3.4, 0.2, 0.35).rotateZ(d * -0.22).scale(d * 2.4, 1.15, 0.65);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
  s.pop();

  // 2. 护盾中央十六幕专属浮雕安全星徽
  s.push().translate(0, 0, 0.68);
  if (stageKey === 'story-0') {
    s.push().scale(0.96, 0.88, 0.96);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.68, 1.38, 0.68);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.28).scale(1.08, 1.08, 0.44);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.32, 0.62, 0.68);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.04, 1.04, 0.42);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.98);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.95, 0.82, 0.95);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.20, 0.68, 0.82);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.04);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(1.02, 1.02, 0.36);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.90, 0.90, 0.50);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.88, 1.06, 0.88);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.96);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.36, 0.66, 0.70);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.22, 0.82, 0.46);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.10, 1.10, 0.46);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在摆锤与巡逻机关顶端绘制十六幕专属的“机关冻结星冕护环”与双展护航雪翼（v208.0.0，冰封态由暖金切换为澄澈星蓝）。 */
export function draw3DHazardFrostSanctuaryHaloCrown(r, h, game = null, frozen = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const isFrozen = Boolean(frozen || (h && Number(h.frozen) > 0));
  const bob = reduced ? 0 : Math.sin(t * 2.6) * 0.55;
  const ringCol = isFrozen ? '#9ecfff' : '#ffd86b';
  const em = isFrozen ? 0.94 : 0.88;

  s.push().translate(0, bob, 0);
  // 1. 皇家蓝星冕托座、冰蓝/暖金星冕护环与左右双展雪象牙护航小翼
  s.push().scale(4.4, 2.2, 0.9);
  r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0.4, 0.25).scale(2.85, 1.75, 0.36);
  r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 3.8, 0.35, 0.22).rotateZ(wSide * -0.22).scale(wSide * 2.35, 1.12, 0.62);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  }

  // 2. 星冕中央十六幕专属守护徽印
  s.push().translate(0, 0.4, 0.66);
  if (stageKey === 'story-0') {
    s.push().scale(0.94, 0.88, 0.94);
    r.draw('bellDome', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.66, 1.34, 0.66);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.26).scale(1.06, 1.06, 0.44);
    r.draw('crescent3d', ringCol, { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.30, 0.62, 0.66);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.02, 1.02, 0.42);
    r.draw('gear3d', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.96);
    r.draw('heart3d', isFrozen ? '#9ecfff' : '#ff3860', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.94, 0.82, 0.94);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.18, 0.66, 0.80);
    r.draw('gableRoof', ringCol, { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.02);
    r.draw('star3d', ringCol, { roughness: 0.16, emissive: 0.96 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(1.00, 1.00, 0.36);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.88, 0.88, 0.48);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.86, 1.04, 0.86);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.94);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.34, 0.64, 0.68);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.20, 0.80, 0.46);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.08, 1.08, 0.46);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在路站存档碑雪白立柱中腰绘制十六幕专属的“星引罗盘腰箍”与左右指路双翼（v209.0.0，点亮存档碑后罗盘外圈由星蓝点亮为流金）。 */
export function draw3DCheckpointPillarCompassGirdle(r, game = null, active = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const spin = reduced ? 0.22 : (t * (active ? 0.95 : 0.42));
  const rimCol = active ? '#ffd86b' : '#9ecfff';
  const em = active ? 0.94 : 0.76;

  s.push();
  // 1. 皇家蓝抱柱腰箍、旋转星引外罗盘圈与左右双展雪象牙指路小翼
  s.push().rotateX(Math.PI * 0.5).scale(5.35, 5.35, 0.95);
  r.draw('torus', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().rotateX(Math.PI * 0.5).rotateZ(spin).scale(6.8, 6.8, 0.45);
  r.draw('thinTorus', rimCol, { roughness: 0.18, emissive: em, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 6.4, 0.35, 1.2).rotateZ(wSide * -0.22).scale(wSide * 2.25, 1.05, 0.58);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  }

  // 2. 腰箍正前方十六幕专属指路徽记
  s.push().translate(0, 0.15, 5.45);
  if (stageKey === 'story-0') {
    s.push().scale(0.92, 0.86, 0.92);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.64, 1.32, 0.64);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.26).scale(1.04, 1.04, 0.42);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.28, 0.60, 0.64);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(1.00, 1.00, 0.40);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.94);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.92, 0.80, 0.92);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.16, 0.64, 0.78);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(1.00);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(0.98, 0.98, 0.34);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.86, 0.86, 0.46);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.84, 1.02, 0.84);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.92);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.32, 0.62, 0.66);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.18, 0.78, 0.44);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.06, 1.06, 0.44);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在星纱帷幕顶部流金挂帘横杆前端绘制十六幕专属的“顶梁双翼束扣”与剧场开帷徽记（v210.0.0，帷幕开启后金环点亮为暖金光冕）。 */
export function draw3DVeilRodFinialTiebacks(r, game = null, open = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const flutter = reduced ? 0 : Math.sin(t * 2.4) * 0.05;
  const ringCol = open ? '#ffd86b' : '#9ecfff';
  const em = open ? 0.94 : 0.78;

  s.push();
  // 1. 皇家蓝帘杆前端梁扣座、开帷金环与左右双展雪象牙束帷小翼
  s.push().scale(3.6, 3.2, 1.1);
  r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.36).scale(2.15, 2.15, 0.38);
  r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 3.25, 0.25, 0.32).rotateZ(wSide * (-0.22 + flutter)).scale(wSide * 2.15, 1.02, 0.58);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  }

  // 2. 梁扣中央十六幕专属剧场帷幕徽印
  s.push().translate(0, 0, 0.72);
  if (stageKey === 'story-0') {
    s.push().scale(0.90, 0.84, 0.90);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.62, 1.28, 0.62);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.26).scale(1.02, 1.02, 0.42);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.26, 0.58, 0.62);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(0.98, 0.98, 0.40);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.92);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.90, 0.78, 0.90);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.14, 0.62, 0.76);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(0.98);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(0.96, 0.96, 0.34);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.84, 0.84, 0.44);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.82, 1.00, 0.82);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.90);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.30, 0.60, 0.64);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.16, 0.76, 0.42);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.04, 1.04, 0.42);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在心魂牵丝两端首尾中继节点（u = 0.14 与 u = 0.86）绘制十六幕专属的“中继星铃垂坠”与护航小翼（v211.0.0）。 */
export function draw3DSpiritTetherRelayLanternDrops(r, p0 = [0, 0, 0], p1 = [0, 30, 6], p2 = [40, 20, 12], game = null, alpha = 1, time = 0, reduced = false) {
  if (!r?.stack) return;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.04) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.90;

  for (const [rIdx, u] of [0.14, 0.86].entries()) {
    const inv = 1 - u;
    const rx = inv * inv * p0[0] + 2 * inv * u * p1[0] + u * u * p2[0];
    const ry = inv * inv * p0[1] + 2 * inv * u * p1[1] + u * u * p2[1];
    const rz = inv * inv * p0[2] + 2 * inv * u * p1[2] + u * u * p2[2];
    const sway = reduced ? 0 : Math.sin(t * 3.2 + rIdx * 1.7) * 0.12;

    s.push().translate(rx, ry - 2.6, rz + 0.6).rotateZ(sway);
    // 1. 皇家蓝中继灯帽、香槟金挂环与单侧护航雪翼
    s.push().translate(0, 0.85, 0).scale(1.15, 0.92, 1.15);
    r.draw('bellDome', '#183278', { alpha: 0.90 * a, roughness: 0.24, emissive: 0.42, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.55, 0).scale(0.68, 0.68, 0.26);
    r.draw('torus', '#ffd86b', { alpha: 0.92 * a, emissive: 0.86, depthWrite: false });
    s.pop();
    const wDir = rIdx === 0 ? -1 : 1;
    s.push().translate(wDir * 1.45, 0.65, 0).rotateZ(wDir * -0.24).scale(wDir * 1.35, 0.68, 0.44);
    r.draw('wing', '#fffbf2', { alpha: 0.88 * a, emissive: 0.92, depthWrite: false });
    s.pop();

    // 2. 灯帽下方垂挂的十六幕专属星芒坠芯
    s.push().translate(0, -0.35, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.76, 0.72, 0.76);
      r.draw('bellDome', '#ffd86b', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 1.04, 0.52);
      r.draw('crystalSpire', '#9ecfff', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.34);
      r.draw('gear3d', '#ffd86b', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff3860', { alpha: 0.92 * a, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.74, 0.64, 0.74);
      r.draw('lowSphere', '#ffaa5c', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.94, 0.52, 0.64);
      r.draw('gableRoof', '#ffd86b', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { alpha: 0.92 * a, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.80, 0.80, 0.30);
      r.draw('ringedDisc', '#9ecfff', { alpha: 0.92 * a, emissive: em, doubleSided: true, depthWrite: false });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.70, 0.70, 0.38);
      r.draw('softBox', '#ff2e55', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.68, 0.84, 0.68);
      r.draw('sphere', '#ff3860', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.74);
      r.draw('heart3d', '#ff2e55', { alpha: 0.92 * a, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.96, 0.64, 0.36);
      r.draw('arch', '#8ec8ff', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateZ(-0.24).scale(0.86, 0.86, 0.36);
      r.draw('crescent3d', '#fffbf2', { alpha: 0.92 * a, emissive: em, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 在路标立柱中下腰（y = 16.5）绘制十六幕专属的“里程星环柱箍”与双展指路雪翼（v212.0.0，靠近路标时外环由星蓝点亮为流金）。 */
export function draw3DTrailSignpostShaftMilepostCollar(r, game = null, near = false, index = 0, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const pulse = reduced ? 1 : (1 + Math.sin(t * 2.5 + index) * 0.05);
  const ringCol = near ? '#ffd86b' : '#9ecfff';
  const em = near ? 0.94 : 0.78;

  s.push();
  // 1. 皇家蓝抱柱里程环、感应星光外圈与左右指路雪翼
  s.push().rotateX(Math.PI * 0.5).scale(3.35, 3.35, 0.78);
  r.draw('torus', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().rotateX(Math.PI * 0.5).scale(4.35 * pulse, 4.35 * pulse, 0.38);
  r.draw('thinTorus', ringCol, { roughness: 0.18, emissive: em, depthWrite: false });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 4.2, 0.25, 0.85).rotateZ(wSide * -0.22).scale(wSide * 1.95, 0.92, 0.52);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  }

  // 2. 柱箍正前方十六幕专属里程徽印
  s.push().translate(0, 0.10, 3.45);
  if (stageKey === 'story-0') {
    s.push().scale(0.84, 0.78, 0.84);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.58, 1.18, 0.58);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.26).scale(0.94, 0.94, 0.38);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.16, 0.54, 0.58);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(0.90, 0.90, 0.36);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.86);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.84, 0.72, 0.84);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.06, 0.58, 0.70);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(0.92);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(0.88, 0.88, 0.32);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.78, 0.78, 0.42);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.76, 0.92, 0.76);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.20, 0.56, 0.60);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.08, 0.70, 0.40);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(0.96, 0.96, 0.40);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在破晓星门左右双柱中腰（y = 44）绘制十六幕专属的“双柱腰环飞翼潮铃箍”（v213.0.0，星门开启后腰环由星蓝点亮为流金）。 */
export function draw3DExitPortalPillarWaistGarlands(r, game = null, open = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const ringCol = open ? '#ffd86b' : '#9ecfff';
  const em = open ? 0.94 : 0.78;
  const flutter = reduced ? 0 : Math.sin(t * 2.3) * 0.05;

  for (const side of [-1, 1]) {
    s.push().translate(side * 46, 44, 6.6);
    // 1. 皇家蓝抱柱护托、星蓝/流金潮音金环与向外舒展的雪象牙飞翼
    s.push().scale(9.6, 3.6, 1.4);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
    s.pop();
    s.push().translate(0, 0, 0.55).scale(2.85, 2.25, 0.44);
    r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 6.2, 0.35, 0.45).rotateZ(side * (-0.24 + flutter)).scale(side * 3.1, 1.38, 0.72);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
    s.pop();

    // 2. 柱腰正前方十六幕专属迎宾浮雕星徽
    s.push().translate(0, 0, 0.96);
    if (stageKey === 'story-0') {
      s.push().scale(1.08, 1.00, 1.08);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.76, 1.48, 0.76);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26).scale(1.18, 1.18, 0.48);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.42, 0.68, 0.72);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.12, 1.12, 0.44);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.06);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.04, 0.90, 1.04);
      r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.30, 0.72, 0.86);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.14);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.10, 1.10, 0.38);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.96, 0.96, 0.52);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.94, 1.14, 0.94);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.04);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.46, 0.70, 0.74);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.32, 0.88, 0.50);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24).scale(1.20, 1.20, 0.48);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 在诗灯顶部悬链中枢（y - 50）绘制十六幕专属的“飞翼减震转扣”与舞台星徽（v214.0.0，点亮或靠近时金环点亮为暖金光冕）。 */
export function draw3DLanternChainSuspensionSwivel(r, index = 0, game = null, lit = false, nearSoul = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const awake = Boolean(lit || nearSoul);
  const ringCol = awake ? '#ffd86b' : '#9ecfff';
  const em = awake ? 0.94 : 0.78;
  const flutter = reduced ? 0 : Math.sin(t * 2.6 + index) * 0.05;

  s.push();
  // 1. 皇家蓝悬链转扣底盘、星蓝/流金转轴环与左右减震护航雪翼
  s.push().scale(4.2, 3.0, 1.05);
  r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.36).scale(2.1, 2.1, 0.36);
  r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 3.5, 0.2, 0.32).rotateZ(wSide * (-0.22 + flutter)).scale(wSide * 2.15, 1.02, 0.58);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  }

  // 2. 转扣中央十六幕专属悬灯徽记
  s.push().translate(0, 0, 0.70);
  if (stageKey === 'story-0') {
    s.push().scale(0.88, 0.82, 0.88);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-1') {
    s.push().scale(0.60, 1.24, 0.60);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-2') {
    s.push().rotateZ(0.26).scale(1.00, 1.00, 0.40);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (stageKey === 'story-3') {
    s.push().scale(1.22, 0.56, 0.60);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-4') {
    s.push().scale(0.96, 0.96, 0.38);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'story-5') {
    s.push().scale(0.90);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'halloween') {
    s.push().scale(0.88, 0.76, 0.88);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'thanksgiving') {
    s.push().scale(1.12, 0.60, 0.74);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (stageKey === 'christmas') {
    s.push().scale(0.96);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
    s.pop();
  } else if (stageKey === 'newyear') {
    s.push().scale(0.94, 0.94, 0.32);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (stageKey === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.82, 0.82, 0.44);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'lantern') {
    s.push().scale(0.80, 0.98, 0.80);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (stageKey === 'valentine') {
    s.push().scale(0.88);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
    s.pop();
  } else if (stageKey === 'dragonboat') {
    s.push().scale(1.26, 0.58, 0.62);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (stageKey === 'qixi') {
    s.push().scale(1.14, 0.74, 0.42);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().rotateZ(-0.24).scale(1.02, 1.02, 0.42);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制弹跳云蕈茎干左右两胁对称的十六幕专属双翼孢灯距（皇家蓝护座、弹跳变色弹簧金环、外展雪翼与十六幕微雕徽记）。 */
export function draw3DMushroomStemFlankSporeSpurs(r, pad, game, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const bouncing = finite(pad?.boing, 0) > 0.02;
  const ringCol = bouncing ? '#ffd86b' : '#9ecfff';
  const em = bouncing ? 0.96 : 0.78;
  const flutter = reduced ? 0 : Math.sin(t * 3.1) * 0.06;

  for (const side of [-1, 1]) {
    s.push().translate(side * 14.6, 13.5, 2.4).rotateY(side * 0.28);
    s.push().scale(2.4, 2.0, 1.1);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
    s.pop();
    s.push().translate(side * 0.4, 0, 0.42).scale(1.45, 1.45, 0.34);
    r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.5, 0.45, 0.36).rotateZ(side * (-0.24 + flutter)).scale(side * 2.1, 1.02, 0.56);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
    s.pop();

    s.push().translate(side * 0.4, 0, 0.78);
    if (stageKey === 'story-0') {
      s.push().scale(0.76, 0.72, 0.76);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 1.06, 0.52);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(side * 0.26).scale(0.86, 0.86, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.84, 0.84, 0.34);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.76, 0.66, 0.76);
      r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.96, 0.52, 0.64);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.82, 0.82, 0.30);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.72, 0.72, 0.40);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.70, 0.86, 0.70);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.08, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.98, 0.64, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.88, 0.88, 0.38);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制机关踏板基座左右两侧对称的十六幕专属门津鸣铃护柱（皇家蓝短柱、踩踏变色金环、外展雪翼与十六幕微雕徽记）。 */
export function draw3DPlateThresholdFlankChimePosts(r, plate, game, active = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const halfSpan = finite(plate?.w, 64) * 0.5 + 8.6;
  const ringCol = active ? '#ffd86b' : '#9ecfff';
  const em = active ? 0.96 : 0.78;
  const flutter = reduced ? 0 : Math.sin(t * 2.8 + 0.4) * 0.05;

  for (const side of [-1, 1]) {
    s.push().translate(side * halfSpan, 4.6, 8.2).rotateY(side * 0.22);
    s.push().scale(1.65, 3.6, 1.65);
    r.draw('cylinder', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
    s.pop();
    s.push().translate(0, 2.2, 0).rotateX(Math.PI * 0.5).scale(1.85, 1.85, 0.36);
    r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.4, 2.5, 0.3).rotateZ(side * (-0.24 + flutter)).scale(side * 2.05, 0.98, 0.55);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
    s.pop();

    s.push().translate(0, 4.4, 0.35);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.76, 0.80);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.54, 1.12, 0.54);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(side * 0.26).scale(0.90, 0.90, 0.38);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.10, 0.52, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.88, 0.88, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.68, 0.80);
      r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.00, 0.54, 0.66);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.88);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.86, 0.86, 0.30);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.74, 0.74, 0.40);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.72, 0.88, 0.72);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.80);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.12, 0.52, 0.56);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.02, 0.66, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.92, 0.92, 0.38);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制回声诗灯下铜圈左右两侧对称的十六幕专属双翼垂珠坠（皇家蓝垂扣、点亮变色金环、外展雪翼与十六幕微雕徽记）。 */
export function draw3DLanternLowerRimWingedDrops(r, game, lit = false, nearSoul = false, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const awake = Boolean(lit || nearSoul);
  const ringCol = awake ? '#ffd86b' : '#9ecfff';
  const em = awake ? 0.96 : 0.78;
  const sway = reduced ? 0 : Math.sin(t * 2.7 + 0.6) * 0.06;

  for (const side of [-1, 1]) {
    s.push().translate(side * 18.8, -22.4, 0).rotateZ(side * sway);
    s.push().scale(1.95, 1.65, 1.05);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
    s.pop();
    s.push().translate(0, -1.65, 0.28).scale(1.38, 1.38, 0.32);
    r.draw('torus', ringCol, { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.15, -1.35, 0.24).rotateZ(side * -0.24).scale(side * 1.92, 0.92, 0.52);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
    s.pop();

    s.push().translate(0, -1.65, 0.64);
    if (stageKey === 'story-0') {
      s.push().scale(0.72, 0.68, 0.72);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.48, 1.00, 0.48);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(side * 0.26).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.00, 0.46, 0.48);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.32);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.74);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.72, 0.62, 0.72);
      r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.92, 0.50, 0.60);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.80);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.78, 0.78, 0.28);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.68, 0.68, 0.38);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.66, 0.80, 0.66);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.02, 0.48, 0.50);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.60, 0.36);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制记忆残页与节日礼物光冕底座左右两侧对称的十六幕专属双翼托花护耳（皇家蓝托座、流金花环、外展雪翼与十六幕微雕徽记）。 */
export function draw3DCollectibleHaloFlankEars(r, game, time = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time, 0);
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.90;
  const flutter = reduced ? 0 : Math.sin(t * 2.9 + 0.5) * 0.05;

  for (const side of [-1, 1]) {
    s.push().translate(side * 16.4, 0, 1.2).rotateY(side * 0.24);
    s.push().scale(1.85, 1.45, 0.92);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
    s.pop();
    s.push().translate(0, 0, 0.34).scale(1.25, 1.25, 0.30);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.0, 0.32, 0.28).rotateZ(side * (-0.24 + flutter)).scale(side * 1.80, 0.86, 0.48);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
    s.pop();

    s.push().translate(0, 0, 0.62);
    if (stageKey === 'story-0') {
      s.push().scale(0.68, 0.64, 0.68);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.94, 0.46);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(side * 0.26).scale(0.76, 0.76, 0.32);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.94, 0.44, 0.46);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.74, 0.74, 0.30);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.68);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.68, 0.58, 0.68);
      r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.86, 0.46, 0.56);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.74, 0.74, 0.26);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.64, 0.64, 0.36);
      r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.62, 0.76, 0.62);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.68);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.96, 0.44, 0.46);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.56, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.78, 0.78, 0.34);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制出口圣殿拱肩双翼编钟鸣铃座（覆盖主线六章与十佳节共十六幕专属拱肩悬钟徽记）。 */
export function draw3DExitPortalArchHaunchCarillons(r, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.94 : 0.54;
  const swing = reduced ? 0 : Math.sin(t * 2.3) * 0.07;

  for (const side of [-1, 1]) {
    s.push().translate(side * 38.5, 148.5, 7.8);
    // 1. 皇家蓝拱肩挑梁托臂、香槟金/星蓝挂钟环与雪象牙外展共鸣翼
    s.push().scale(4.6, 2.2, 2.8);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40, rim: 0.56 });
    s.pop();
    s.push().translate(0, -1.5, 0.4).scale(2.15, 2.15, 0.65);
    r.draw('torus', open ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 3.4, 0.4, 0.5).rotateZ(side * (-0.24 + swing)).scale(side * 2.8, 1.35, 0.78);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 拱肩下方十六幕专属编钟鸣铃吊坠
    s.push().translate(0, -3.5, 0.6).rotateZ(side * swing);
    if (stageKey === 'story-0') {
      s.push().scale(1.38, 1.48, 1.38);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.98, 2.05, 0.98);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.28 * side).scale(1.42, 1.42, 0.58);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.72, 0.82, 0.88);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.36, 1.36, 0.56);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.28);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.26, 1.08, 1.26);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.52, 0.98, 0.92);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.36);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.42, 1.42, 0.52);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(1.16, 1.16, 0.54);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.20, 1.44, 1.20);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.28);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.76, 0.82, 0.86);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.58, 1.04, 0.62);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(1.44, 1.44, 0.58);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制风流漩涡基座双翼日晷引风桩（覆盖主线六章与十佳节共十六幕专属晷针风标徽记）。 */
export function draw3DWindVortexFlankSundialPylons(r, cx, baseY, width = 120, game, wi = 0, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const span = Math.min(35, Math.max(16, finite(width, 120) * 0.22));
  const flutter = reduced ? 0 : Math.sin(t * 2.4 + wi) * 0.08;
  const em = 0.88;

  for (const side of [-1, 1]) {
    s.push().translate(cx + side * span, baseY + 8.6, 5.2);
    // 1. 皇家蓝日晷引风短柱、香槟金晷度圆环与雪象牙导风翼
    s.push().scale(1.25, 3.8, 1.25);
    r.draw('cylinder', '#183278', { roughness: 0.28, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 2.2, 0).rotateX(Math.PI * 0.5).scale(2.15, 2.15, 0.52);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.35, 2.0, 0.25).rotateZ(side * (-0.24 + flutter)).scale(side * 2.25, 1.08, 0.62);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 桩顶十六幕专属日晷风标星徽
    s.push().translate(0, 4.35, 0.15).rotateY(reduced ? 0 : t * 1.3 * side);
    if (stageKey === 'story-0') {
      s.push().scale(1.12, 1.18, 1.12);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.84, 1.78, 0.84);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(1.18, 1.18, 0.48);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.48, 0.72, 0.76);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(1.14, 1.14, 0.48);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(1.08);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(1.06, 0.92, 1.06);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.28, 0.84, 0.80);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(1.16);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.96 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.20, 1.20, 0.46);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.98, 0.98, 0.46);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(1.02, 1.22, 1.02);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(1.08);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.50, 0.72, 0.76);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.34, 0.90, 0.54);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(1.20, 1.20, 0.48);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制存盘灯屋两侧双翼天琴护耳灯臂（覆盖主线六章与十佳节共十六幕专属琴框星徽）。 */
export function draw3DCheckpointCabinFlankHarpBrackets(r, game, active = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.94 : 0.50;
  const sway = reduced ? 0 : Math.sin(t * 2.2) * 0.06;

  for (const side of [-1, 1]) {
    s.push().translate(side * 9.2, 46.2, 2.4);
    // 1. 皇家蓝灯臂横托、流金/星蓝天琴圆框与雪象牙外展小音翼
    s.push().scale(2.4, 1.15, 1.45);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.40 });
    s.pop();
    s.push().translate(side * 1.4, -0.4, 0.2).scale(1.42, 1.62, 0.46);
    r.draw('torus', active ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.8, 0.45, 0.3).rotateZ(side * (-0.24 + sway)).scale(side * 1.95, 0.96, 0.56);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 天琴圆框中央十六幕专属微雕星徽
    s.push().translate(side * 1.4, -0.4, 0.42).rotateZ(side * sway);
    if (stageKey === 'story-0') {
      s.push().scale(0.86, 0.92, 0.86);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.64, 1.32, 0.64);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(0.90, 0.90, 0.38);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.12, 0.54, 0.58);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.88, 0.88, 0.38);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: active ? 0.96 : 0.72 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.82, 0.72, 0.82);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.98, 0.66, 0.62);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.88);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.92, 0.92, 0.36);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.76, 0.76, 0.36);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.84);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.14, 0.54, 0.58);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.02, 0.68, 0.42);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.92, 0.92, 0.38);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制灵魂牵引弧顶双翼星港引航浮灯（覆盖主线六章与十佳节共十六幕专属浮标星徽）。 */
export function draw3DSpiritTetherMidpointHarborBuoys(r, game, alpha = 1, t = 0, reduced = false) {
  if (!r?.stack) return;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.04) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const bob = reduced ? 0 : Math.sin(t * 2.8) * 0.32;
  const flap = reduced ? 0 : Math.sin(t * 3.4) * 0.08;

  for (const side of [-1, 1]) {
    s.push().translate(side * 5.8, -0.6 + bob * side, 0.35);
    // 1. 皇家蓝浮标塔身、香槟金护航浮圈与雪象牙外展小航翼
    s.push().scale(0.62, 1.38, 0.62);
    r.draw('taperCyl', '#183278', { alpha: 0.90 * a, emissive: 0.48, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(1.12, 1.12, 0.34);
    r.draw('torus', '#ffd86b', { alpha: 0.90 * a, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(side * 1.25, 0.25, 0.12).rotateZ(side * (-0.24 + flap)).scale(side * 1.28, 0.64, 0.38);
    r.draw('wing', '#fffbf2', { alpha: 0.88 * a, emissive: 0.88, depthWrite: false });
    s.pop();

    // 2. 浮灯塔顶十六幕专属星港信标
    s.push().translate(0, 1.42, 0.1).rotateY(reduced ? 0 : t * 1.6 * side);
    if (stageKey === 'story-0') {
      s.push().scale(0.72, 0.78, 0.72);
      r.draw('bellDome', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.54, 1.12, 0.54);
      r.draw('crystalSpire', '#9ecfff', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(0.78, 0.78, 0.34);
      r.draw('crescent3d', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.96, 0.46, 0.48);
      r.draw('boatHull', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.76, 0.76, 0.34);
      r.draw('gear3d', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff3860', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.72, 0.62, 0.72);
      r.draw('sphere', '#ffaa5c', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.84, 0.56, 0.54);
      r.draw('gableRoof', '#ffd86b', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76);
      r.draw('star3d', '#ffd86b', { alpha: 0.94 * a, emissive: 0.96, depthWrite: false });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.80, 0.80, 0.32);
      r.draw('ringedDisc', '#9ecfff', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.66, 0.66, 0.32);
      r.draw('pillowBox', '#ff2e55', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.68, 0.82, 0.68);
      r.draw('sphere', '#ff3860', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#ffaa5c', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.58, 0.36);
      r.draw('arch', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.90, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.80, 0.80, 0.34);
      r.draw('crescent3d', '#fffbf2', { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制机关踏板后隅双翼星摆配重柱（覆盖主线六章与十佳节共十六幕专属摆锤星徽）。 */
export function draw3DPlateRearCornerPendulumStanchions(r, plate, game, active = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const halfW = Math.max(24, finite(plate?.w, 64) * 0.5) + 3.6;
  const em = active ? 0.94 : 0.52;
  const swing = reduced ? 0 : Math.sin(t * 2.4) * 0.08;

  for (const side of [-1, 1]) {
    s.push().translate(side * halfW, 7.6, -14.8);
    // 1. 皇家蓝配重立柱、流金/星蓝摆环与雪象牙外展小翼
    s.push().scale(1.18, 4.4, 1.18);
    r.draw('cylinder', '#183278', { roughness: 0.28, emissive: 0.42 });
    s.pop();
    s.push().translate(0, 2.4, 0.2).scale(1.68, 1.68, 0.48);
    r.draw('torus', active ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 2.1, 2.2, 0.25).rotateZ(side * (-0.24 + swing)).scale(side * 2.0, 0.98, 0.56);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 摆环中央十六幕专属星摆锤芯
    s.push().translate(0, 2.4, 0.42).rotateZ(side * swing);
    if (stageKey === 'story-0') {
      s.push().scale(0.94, 1.02, 0.94);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.70, 1.44, 0.70);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(0.98, 0.98, 0.42);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.22, 0.58, 0.62);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.96, 0.96, 0.42);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.92);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: active ? 0.96 : 0.74 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.90, 0.78, 0.90);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(1.06, 0.72, 0.68);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.96);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(1.00, 1.00, 0.40);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.84, 0.84, 0.40);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.86, 1.04, 0.86);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.92);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.24, 0.58, 0.62);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(1.12, 0.74, 0.46);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(1.00, 1.00, 0.42);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制路标屋檐双翼风铃垂坠（覆盖主线六章与十佳节共十六幕专属檐下风铃徽记）。 */
export function draw3DTrailSignpostEaveWindchimeDrops(r, game, near = false, index = 0, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.94 : 0.52;
  const sway = reduced ? 0 : Math.sin(t * 2.5 + index) * 0.09;

  for (const side of [-1, 1]) {
    s.push().translate(1.5 + side * 13.4, 36.4, 1.8).rotateZ(side * sway);
    // 1. 皇家蓝檐下短坠柱、流金/星蓝风铃圈与雪象牙捕风音羽翼
    s.push().scale(0.54, 1.15, 0.54);
    r.draw('cylinder', '#183278', { roughness: 0.28, emissive: 0.42 });
    s.pop();
    s.push().translate(0, -1.1, 0.1).scale(1.18, 1.18, 0.36);
    r.draw('torus', near ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 1.45, -0.8, 0.16).rotateZ(side * -0.24).scale(side * 1.48, 0.74, 0.42);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 风铃圈下方十六幕专属风铎坠芯
    s.push().translate(0, -2.35, 0.18);
    if (stageKey === 'story-0') {
      s.push().scale(0.84, 0.92, 0.84);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.62, 1.28, 0.62);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(0.88, 0.88, 0.38);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.08, 0.52, 0.56);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.86, 0.86, 0.38);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: near ? 0.96 : 0.74 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.70, 0.80);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.96, 0.64, 0.60);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.90, 0.90, 0.36);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.76, 0.76, 0.36);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.82);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.10, 0.52, 0.56);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.98, 0.66, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.90, 0.90, 0.38);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制薄纱帷幕横杆双翼星盘飞艇帘坠（覆盖主线六章与十佳节共十六幕专属檐幔悬坠徽记）。 */
export function draw3DVeilValanceFlankAirshipPendants(r, cx, topY, game, open = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.94 : 0.54;
  const sway = reduced ? 0 : Math.sin(t * 2.3) * 0.08;

  for (const side of [-1, 1]) {
    s.push().translate(cx, topY - 1.2, side * 14.2).rotateX(side * sway);
    // 1. 皇家蓝帷杆抱箍、流金/星蓝星盘圆框与雪象牙外展小航翼
    s.push().scale(0.84, 0.84, 1.15);
    r.draw('cylinder', '#183278', { roughness: 0.28, emissive: 0.42 });
    s.pop();
    s.push().translate(0, -1.35, 0).rotateY(Math.PI * 0.5).scale(1.24, 1.24, 0.38);
    r.draw('torus', open ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -1.05, side * 1.48).rotateX(side * 0.24).scale(0.56, 0.78, 1.48);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 星盘圆框下方十六幕专属飞艇邮航坠芯
    s.push().translate(0, -2.65, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.86, 0.94, 0.86);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.64, 1.32, 0.64);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateX(0.26 * side).scale(0.42, 0.90, 0.90);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.58, 0.54, 1.12);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().rotateY(Math.PI * 0.5).scale(0.88, 0.88, 0.38);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: open ? 0.96 : 0.74 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.82, 0.72, 0.82);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.64, 0.66, 0.98);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.88);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().rotateY(Math.PI * 0.5).scale(0.92, 0.92, 0.36);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateX(Math.PI * 0.25).scale(0.38, 0.78, 0.78);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.84);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.58, 0.54, 1.14);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().rotateY(Math.PI * 0.5).scale(1.02, 0.68, 0.42);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateX(-0.24 * side).scale(0.42, 0.92, 0.92);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制诗灯上穹肩双翼贝壳共鸣饰（覆盖主线六章与十佳节共十六幕专属穹肩共鸣星徽）。 */
export function draw3DLanternCupolaShoulderShells(r, game, lit = false, nearSoul = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const glow = lit || nearSoul;
  const em = glow ? 0.94 : 0.50;
  const flutter = reduced ? 0 : Math.sin(t * 2.4) * 0.07;

  for (const side of [-1, 1]) {
    s.push().translate(side * 14.8, 30.8, 0).rotateZ(side * -0.18);
    // 1. 皇家蓝穹肩托座、流金/星蓝贝拱肋与雪象牙共鸣音翼
    s.push().scale(1.35, 0.92, 1.15);
    r.draw('softBox', '#183278', { roughness: 0.28, emissive: 0.42 });
    s.pop();
    s.push().translate(0, 0.95, 0.15).scale(1.68, 1.24, 0.48);
    r.draw('arch', glow ? '#ffd86b' : '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 1.95, 0.85, 0.22).rotateZ(side * (-0.24 + flutter)).scale(side * 1.78, 0.88, 0.52);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 贝拱中央十六幕专属乐韵星徽
    s.push().translate(0, 1.15, 0.36).rotateY(reduced ? 0 : t * 1.4 * side);
    if (stageKey === 'story-0') {
      s.push().scale(0.84, 0.90, 0.84);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.62, 1.28, 0.62);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(0.88, 0.88, 0.38);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.08, 0.52, 0.56);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.86, 0.86, 0.38);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: glow ? 0.96 : 0.72 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.70, 0.80);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.96, 0.64, 0.60);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.90, 0.90, 0.36);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.76, 0.76, 0.36);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.82);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.10, 0.52, 0.56);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.98, 0.66, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.90, 0.90, 0.38);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/** 绘制深渊警示牌下沿双翼星砂漏坠（覆盖主线六章与十佳节共十六幕专属牌底漏瓶星徽）。 */
export function draw3DPitWarningSignboardLowerHourglassDrops(r, game, dir = 1, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.6 + dir) * 0.08;

  for (const side of [-1, 1]) {
    s.push().translate(side * 7.4, 21.4, 1.4).rotateZ(side * sway);
    // 1. 皇家蓝牌底挂柱、香槟金束腰砂环与雪象牙外展护翼
    s.push().scale(0.56, 1.12, 0.56);
    r.draw('taperCyl', '#183278', { roughness: 0.28, emissive: 0.44 });
    s.pop();
    s.push().translate(0, -0.95, 0.1).scale(1.08, 1.08, 0.34);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(side * 1.35, -0.72, 0.16).rotateZ(side * -0.24).scale(side * 1.36, 0.68, 0.40);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 砂环下方十六幕专属星砂漏坠徽芯
    s.push().translate(0, -2.05, 0.18);
    if (stageKey === 'story-0') {
      s.push().scale(0.78, 0.86, 0.78);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.20, 0.58);
      r.draw('crystalSpire', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.26 * side).scale(0.82, 0.82, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.02, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.76, 0.66, 0.76);
      r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.90, 0.60, 0.56);
      r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.80);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84, 0.84, 0.34);
      r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().rotateZ(Math.PI * 0.25).scale(0.72, 0.72, 0.34);
      r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.92, 0.62, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * side).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在出口传送门左右门柱基座挂载 16 幕近景专属天象仪微雕仪轨，区分六章剧情与十个节日气氛。
 */
export function draw3DExitPortalPillarBasePlanetariumGlobes(r, game, side = 1, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 1.9 + side * 0.7) * 0.08;
  const em = open ? 0.88 : 0.64;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 3.4, 0, 0).rotateY(sway * flank);
    // 1. 流金浑天底座环、皇家蓝托柱与雪羽耳翼
    s.push().translate(0, -1.6, 0).rotateX(Math.PI * 0.5).scale(1.38, 1.38, 0.36);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, -0.5, 0).scale(0.56, 1.32, 0.56);
    r.draw('cylinder', '#182c68', { roughness: 0.22, emissive: 0.42 });
    s.pop();
    s.push().translate(flank * 1.4, 0.4, 0).rotateZ(flank * -0.22).scale(flank * 1.18, 0.54, 0.32);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 十六幕专属天象仪微雕核心
    s.push().translate(0, 1.2, 0.15);
    if (stageKey === 'story-0') {
      s.push().scale(0.84, 0.84, 0.84);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.62, 1.14, 0.62);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8c38', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在蘑菇弹簧床根座两侧挂载十六幕近景专属六分仪角标柱，区分主线六章与十个节日气氛。
 */
export function draw3DMushroomBaseFlankSextantPylons(r, pad, game, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const boingU = clamp(Number(pad?.boing) || 0, 0, 1);
  const em = boingU > 0.05 ? 0.92 : 0.72;
  const sway = reduced ? 0 : Math.sin(t * 2.2 + boingU * 3.0) * 0.08;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 16.5, 4.8, 4.2).rotateZ(flank * sway);
    // 1. 皇家蓝基柱、流金六分仪半环与雪羽小翼
    s.push().scale(0.62, 1.38, 0.62);
    r.draw('cylinder', '#182c68', { roughness: 0.22, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.25, 0.1).rotateX(Math.PI * 0.5).scale(1.18, 1.18, 0.32);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(flank * 1.25, 1.1, 0.12).rotateZ(flank * -0.22).scale(flank * 1.12, 0.52, 0.30);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 十六幕专属六分仪微雕核心
    s.push().translate(0, 2.2, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.16, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8c38', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在检查点基座两侧挂载十六幕近景专属天时仪角柱，区分主线六章与十个节日气氛。
 */
export function draw3DCheckpointPlinthFlankChronographPillars(r, game, active = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.90 : 0.68;
  const sway = reduced ? 0 : Math.sin(t * 2.1) * 0.07;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 14.2, 4.2, 4.8).rotateZ(flank * sway);
    // 1. 皇家蓝基柱、流金天时仪环与雪羽护翼
    s.push().scale(0.60, 1.36, 0.60);
    r.draw('cylinder', '#182c68', { roughness: 0.22, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.25, 0.1).rotateX(Math.PI * 0.5).scale(1.16, 1.16, 0.32);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(flank * 1.22, 1.05, 0.12).rotateZ(flank * -0.22).scale(flank * 1.10, 0.52, 0.30);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 十六幕专属天时仪微雕核心
    s.push().translate(0, 2.15, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.16, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8c38', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在诗灯下缘两侧挂载十六幕近景专属罗盘垂坠，区分主线六章与十个节日气氛。
 */
export function draw3DLanternLowerRimCompassDrops(r, game, lit = false, nearSoul = false, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = lit || nearSoul ? 0.90 : 0.66;
  const sway = reduced ? 0 : Math.sin(t * 2.4) * 0.08;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 16.4, -24.8, 1.8).rotateZ(flank * sway);
    // 1. 皇家蓝吊柱、流金罗盘圈与雪羽小翼
    s.push().scale(0.56, 1.24, 0.56);
    r.draw('cylinder', '#182c68', { roughness: 0.22, emissive: 0.44 });
    s.pop();
    s.push().translate(0, -1.05, 0.1).rotateX(Math.PI * 0.5).scale(1.14, 1.14, 0.30);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(flank * 1.18, -0.95, 0.12).rotateZ(flank * -0.22).scale(flank * 1.08, 0.50, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 十六幕专属罗盘微雕核心
    s.push().translate(0, -2.05, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.16, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8c38', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在路牌石基座两侧挂载十六幕近景专属浑天仪角柱，区分主线六章与十个节日气氛。
 */
export function draw3DTrailSignpostBaseOrreryPylons(r, game, near = false, index = 0, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.90 : 0.68;
  const sway = reduced ? 0 : Math.sin(t * 2.1 + index) * 0.08;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 10.6, 3.6, 3.2).rotateZ(flank * sway);
    // 1. 皇家蓝基柱、流金浑仪环与雪羽护翼
    s.push().scale(0.56, 1.24, 0.56);
    r.draw('cylinder', '#182c68', { roughness: 0.22, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.15, 0.1).rotateX(Math.PI * 0.5).scale(1.14, 1.14, 0.30);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(flank * 1.18, 0.98, 0.12).rotateZ(flank * -0.22).scale(flank * 1.08, 0.50, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 十六幕专属浑仪微雕核心
    s.push().translate(0, 2.05, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.16, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8c38', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在节日礼盒光环基座两侧挂载十六幕近景专属星座盘角柱，区分主线六章与十个节日气氛。
 */
export function draw3DFestivalGiftBasePlanispherePylons(r, game, t = 0, reduced = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const stageKey = game?.mode === 'festival' || game?.festivalId
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.2) * 0.08;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 16.2, 1.4, 2.2).rotateZ(flank * sway);
    // 1. 皇家蓝基柱、流金星盘圈与雪羽护翼
    s.push().scale(0.56, 1.24, 0.56);
    r.draw('cylinder', '#182c68', { roughness: 0.22, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.15, 0.1).rotateX(Math.PI * 0.5).scale(1.14, 1.14, 0.30);
    r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(flank * 1.18, 0.98, 0.12).rotateZ(flank * -0.22).scale(flank * 1.08, 0.50, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();

    // 2. 十六幕专属星座盘微雕核心
    s.push().translate(0, 2.05, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.16, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.72, 0.84);
      r.draw('sphere', '#ff8c38', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为记忆碎片底座两侧绘制十六型子午星象立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DMemoryBaseMeridianPylons(r, game, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.84;
  const sway = reduced ? 0 : Math.sin(t * 2.3) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 13.8, 0, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.6, 0).scale(1.18, 0.92, 1.18);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.48, 1.48, 0.26);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.15, 0.6, 0).rotateZ(flank * -0.24).scale(flank * 1.04, 0.42, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.9, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.10, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.86, 0.78, 0.86);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为诗灯穹顶两侧绘制十六型浑天星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DLanternCupolaArmillaryPylons(r, game, lit = false, nearSoul = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = lit || nearSoul ? 0.92 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.2) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 12.6, 0, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.16, 0.90, 1.16);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.44, 1.44, 0.25);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.12, 0.58, 0).rotateZ(flank * -0.24).scale(flank * 1.02, 0.42, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.85, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.10, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.86, 0.78, 0.86);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为圣殿出口阶基两侧绘制十六型赤道星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DExitPortalPlinthEquatorialPylons(r, game, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.92 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.15) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 34.0, 0, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.6, 0).scale(1.22, 0.94, 1.22);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.50, 1.50, 0.26);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.18, 0.6, 0).rotateZ(flank * -0.24).scale(flank * 1.06, 0.44, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.92, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.10, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.86, 0.78, 0.86);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为弹跳蘑菇伞檐两侧绘制十六型黄道星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DMushroomCapRimEclipticPylons(r, pad, game, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = (pad?.boing > 0) ? 0.94 : 0.84;
  const sway = reduced ? 0 : Math.sin(t * 2.25) * 0.08;
  const rx = Math.max(16.0, (Number(pad?.w) || 56) * 0.34);
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 39.2, 6.4).rotateZ(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.16, 0.90, 1.16);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.44, 1.44, 0.25);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.12, 0.58, 0).rotateZ(flank * -0.24).scale(flank * 1.02, 0.42, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.86, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.10, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.86, 0.78, 0.86);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为解谜踏板两侧绘制十六型地平经仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DPlateFlankAzimuthPylons(r, plate, game, active = false, sink = 0) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.92 : 0.82;
  const rx = ((Number(plate?.w) || 56) + 12) * 0.5;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 6.2 - (Number(sink) || 0) * 0.35, 13.5);
    s.push().translate(0, -1.5, 0).scale(1.16, 0.90, 1.16);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.44, 1.44, 0.25);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.12, 0.58, 0).rotateZ(flank * -0.24).scale(flank * 1.02, 0.42, 0.28);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.86, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.10, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.36);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.86, 0.78, 0.86);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.80, 0.96, 0.80);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.06, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.38);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.06, 0.50, 0.54);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.64, 0.40);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.36);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为路标屋檐两侧绘制十六型象限星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DTrailSignpostRoofQuadrantPylons(r, game, near = false, index = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.92 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.2 + index) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(1.5 + flank * 13.6, 43.2, 3.8).rotateZ(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.14, 0.88, 1.14);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.40, 1.40, 0.24);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.10, 0.56, 0).rotateZ(flank * -0.24).scale(flank * 1.00, 0.40, 0.26);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.84, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.78, 0.78, 0.78);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.56, 1.08, 0.56);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.34);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.76, 0.84);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.74, 1.04, 0.74);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.82);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.80, 0.80, 0.36);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.92, 0.62, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为灵幕横杆两侧绘制十六型至日星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DVeilRodSolsticePylons(r, cx = 0, topY = 0, game, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.92 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.22) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx, topY + 2.2, flank * 14.2).rotateX(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.14, 0.88, 1.14);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.40, 1.40, 0.24);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(0, 0.56, flank * 1.10).rotateX(flank * -0.24).scale(0.26, 0.40, flank * 1.00);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.84, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.78, 0.78, 0.78);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.56, 1.08, 0.56);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.34);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.76, 0.84);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.74, 1.04, 0.74);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.82);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.80, 0.80, 0.36);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.92, 0.62, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为深渊警示牌屋檐两侧绘制十六型二分星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DPitWarningRoofEquinoxPylons(r, game, dir = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.3 + dir * 0.4) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 10.4, 39.4, 2.2).rotateZ(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.12, 0.86, 1.12);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.38, 1.38, 0.24);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.08, 0.56, 0).rotateZ(flank * -0.24).scale(flank * 0.98, 0.40, 0.26);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.82, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.76, 0.76, 0.76);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.54, 1.06, 0.54);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.80, 0.80, 0.34);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.02, 0.48, 0.50);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.78, 0.78, 0.34);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.80);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.82, 0.74, 0.82);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.76, 0.92, 0.76);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.72, 1.02, 0.72);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.80);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.78, 0.78, 0.36);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.72, 0.86, 0.72);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.74);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.02, 0.48, 0.50);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.90, 0.60, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.80, 0.80, 0.34);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为上升风流涡座两侧绘制十六型量日星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DWindVortexHeliometerPylons(r, cx = 0, baseY = 0, width = 80, game, wi = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.25 + wi) * 0.08;
  const rx = Math.min(34, Math.max(15, (Number(width) || 80) * 0.22));
  for (const flank of [-1, 1]) {
    s.push().translate(cx + flank * rx, baseY + 7.2, 5.2).rotateZ(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.14, 0.88, 1.14);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.40, 1.40, 0.24);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.10, 0.56, 0).rotateZ(flank * -0.24).scale(flank * 1.00, 0.40, 0.26);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.84, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.78, 0.78, 0.78);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.56, 1.08, 0.56);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.34);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.76, 0.84);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.74, 1.04, 0.74);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.82);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.80, 0.80, 0.36);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.92, 0.62, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为存档驿站屋檐两侧绘制十六型八分星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DCheckpointRoofOctantPylons(r, game, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.92 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.24) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 11.4, 62.4, 6.2).rotateZ(flank * sway);
    s.push().translate(0, -1.5, 0).scale(1.14, 0.88, 1.14);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.40, 1.40, 0.24);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.10, 0.56, 0).rotateZ(flank * -0.24).scale(flank * 1.00, 0.40, 0.26);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.84, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.78, 0.78, 0.78);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.56, 1.08, 0.56);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.34);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.76, 0.84);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.74, 1.04, 0.74);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.82);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.80, 0.80, 0.36);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.04, 0.48, 0.52);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.92, 0.62, 0.38);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.34);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为灵线中枢两侧绘制十六型照准星仪浮标立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DSpiritTetherMidpointAlidadePylons(r, p0 = [0, 0, 0], p1 = [0, 0, 0], p2 = [0, 0, 0], game, alpha = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const a = clamp(Number(alpha) || 0, 0, 1) * 0.90;
  const em = 0.88;
  const mx = 0.25 * p0[0] + 0.5 * p1[0] + 0.25 * p2[0];
  const my = 0.25 * p0[1] + 0.5 * p1[1] + 0.25 * p2[1];
  const mz = 0.25 * p0[2] + 0.5 * p1[2] + 0.25 * p2[2];
  const sway = reduced ? 0 : Math.sin(t * 2.28) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(mx + flank * 7.2, my + 2.4, mz + 1.4).rotateZ(flank * sway);
    s.push().translate(0, -1.3, 0).scale(0.98, 0.76, 0.98);
    r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.5).scale(1.22, 1.22, 0.22);
    r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em, depthWrite: false });
    s.pop();
    s.push().translate(flank * 0.96, 0.50, 0).rotateZ(flank * -0.24).scale(flank * 0.88, 0.36, 0.24);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.62, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.68, 0.68, 0.68);
      r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.48, 0.96, 0.48);
      r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.30);
      r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.92, 0.42, 0.46);
      r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.70, 0.70, 0.30);
      r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.72);
      r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.74, 0.68, 0.74);
      r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86, depthWrite: false });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.68, 0.84, 0.68);
      r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.66, 0.92, 0.66);
      r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.72);
      r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.70, 0.70, 0.32);
      r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.66, 0.78, 0.66);
      r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90, depthWrite: false });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.68);
      r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92, depthWrite: false });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.92, 0.42, 0.46);
      r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.82, 0.56, 0.34);
      r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em, depthWrite: false });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.30);
      r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em, depthWrite: false });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为机关外环两侧绘制十六型夜晷星仪护界立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DHazardHaloFlankNocturnalPylons(r, h, game, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = frozen ? 0.94 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.32) * 0.08;
  const rx = (Number(h?.r) || 18) + 6.4;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.8, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.4, 0).scale(1.06, 0.82, 1.06);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.32, 1.32, 0.23);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.04, 0.54, 0).rotateZ(flank * -0.24).scale(flank * 0.96, 0.38, 0.25);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.76, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.74, 0.74, 0.74);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 1.02, 0.52);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.76, 0.76, 0.32);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.78);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.72, 0.80);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.70, 0.98, 0.70);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.78);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.76, 0.76, 0.34);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.70, 0.84, 0.70);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.58, 0.36);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为浮桥平台底拱两侧绘制十六型三尺星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DPlatformUnderdeckTriquetrumPylons(r, p, game, depth = 50, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.22) * 0.08;
  const rx = Math.min(28.0, Math.max(11.0, (Number(p?.w) || 80) * 0.24));
  const py = -((Number(p?.h) || 18) * 0.5) - 2.8;
  const pz = (Number(depth) || 50) * 0.5 - 2.2;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, py, pz).rotateZ(flank * sway);
    s.push().translate(0, -1.4, 0).scale(1.08, 0.84, 1.08);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.2, 0).rotateX(Math.PI * 0.5).scale(1.34, 1.34, 0.23);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.04, 0.54, 0).rotateZ(flank * -0.24).scale(flank * 0.96, 0.38, 0.25);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.78, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.74, 0.74, 0.74);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 1.02, 0.52);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.76, 0.76, 0.32);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.78);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.72, 0.80);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.70, 0.98, 0.70);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.78);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.76, 0.76, 0.34);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.70, 0.84, 0.70);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.58, 0.36);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为浮桥平台甲板前缘两侧绘制十六型星象简仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DPlatformDeckEdgeTorquetumPylons(r, p, game, depth = 50, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.26 + 0.4) * 0.08;
  const rx = Math.min(34.0, Math.max(12.0, (Number(p?.w) || 80) * 0.36));
  const py = ((Number(p?.h) || 18) * 0.5) + 1.8;
  const pz = (Number(depth) || 50) * 0.5 - 2.6;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, py, pz).rotateZ(flank * sway);
    s.push().translate(0, -1.2, 0).scale(1.06, 0.82, 1.06);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.25, 0).rotateX(Math.PI * 0.44).scale(1.32, 1.32, 0.22);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.02, 0.58, 0).rotateZ(flank * -0.24).scale(flank * 0.94, 0.37, 0.24);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.76, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.74, 0.74, 0.74);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 1.02, 0.52);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.76, 0.76, 0.32);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.78);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.72, 0.80);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.70, 0.98, 0.70);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.78);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.76, 0.76, 0.34);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.70, 0.84, 0.70);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.58, 0.36);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为弹跳蘑菇伞领环缘两侧绘制十六型星象窥衡立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DMushroomCollarRimDioptraPylons(r, pad, game, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.24 + 0.5) * 0.08;
  const rx = Math.min(24.0, Math.max(10.0, (Number(pad?.w) || 64) * 0.34));
  const py = 38.8;
  const pz = 11.4;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, py, pz).rotateZ(flank * sway);
    s.push().translate(0, -1.2, 0).scale(1.04, 0.80, 1.04);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(1.30, 1.30, 0.22);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.00, 0.56, 0).rotateZ(flank * -0.24).scale(flank * 0.92, 0.36, 0.24);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.74, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.74, 0.74, 0.74);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 1.02, 0.52);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.76, 0.76, 0.32);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.78);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.72, 0.80);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.74, 0.88, 0.74);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.70, 0.98, 0.70);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.78);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.76, 0.76, 0.34);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.70, 0.84, 0.70);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.98, 0.46, 0.48);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.58, 0.36);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.32);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为圣殿出口双柱拱肩两侧绘制十六型星历璇玑立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DExitPortalArchShoulderVolvellePylons(r, game, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.90 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.28 + 0.6) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 46.0, 118.5, 9.5).rotateZ(flank * sway);
    s.push().translate(0, -1.25, 0).scale(1.12, 0.86, 1.12);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.26, 0).rotateX(Math.PI * 0.46).scale(1.38, 1.38, 0.24);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 1.06, 0.58, 0).rotateZ(flank * -0.24).scale(flank * 0.98, 0.39, 0.25);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.82, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.76, 0.76, 0.76);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.54, 1.04, 0.54);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.80, 0.80, 0.33);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.00, 0.47, 0.49);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.78, 0.78, 0.33);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.80);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.82, 0.74, 0.82);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.76, 0.90, 0.76);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.72, 1.00, 0.72);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.80);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.78, 0.78, 0.35);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.72, 0.86, 0.72);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.74);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.00, 0.47, 0.49);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.90, 0.60, 0.37);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.80, 0.80, 0.33);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为存档驿站灯阁窗台两侧绘制十六型七曜行星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DCheckpointCabinSillEquatoriumPylons(r, game, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.90 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.30 + 0.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 8.2, 36.2, 8.4).rotateZ(flank * sway);
    s.push().translate(0, -1.1, 0).scale(0.98, 0.76, 0.98);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.22, 0).rotateX(Math.PI * 0.45).scale(1.24, 1.24, 0.21);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.94, 0.52, 0).rotateZ(flank * -0.24).scale(flank * 0.88, 0.35, 0.23);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.66, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.70, 0.70, 0.70);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.50, 0.98, 0.50);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.74, 0.74, 0.30);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.94, 0.44, 0.46);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.72, 0.72, 0.30);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.74);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.76, 0.68, 0.76);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.70, 0.84, 0.70);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.68, 0.94, 0.68);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.74);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.72, 0.72, 0.32);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.68, 0.80, 0.68);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.70);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.94, 0.44, 0.46);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.84, 0.56, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.74, 0.74, 0.30);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为诗灯底栏画廊两侧绘制十六型日地月三球仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DLanternLowerGalleryTellurionPylons(r, game, lit = false, nearSoul = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = lit || nearSoul ? 0.92 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.32 + 0.8) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 18.4, -22.2, 2.2).rotateZ(flank * sway);
    s.push().translate(0, -1.08, 0).scale(0.96, 0.74, 0.96);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.22, 0).rotateX(Math.PI * 0.45).scale(1.22, 1.22, 0.21);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.92, 0.50, 0).rotateZ(flank * -0.24).scale(flank * 0.86, 0.34, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.62, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.68, 0.68, 0.68);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.48, 0.96, 0.48);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.29);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.92, 0.43, 0.45);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.70, 0.70, 0.29);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.72);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.74, 0.66, 0.74);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.68, 0.82, 0.68);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.66, 0.92, 0.66);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.72);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.70, 0.70, 0.31);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.66, 0.78, 0.66);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.68);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.92, 0.43, 0.45);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.82, 0.54, 0.33);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.29);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为机关踏板前阶双角绘制十六型万象测星仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DPlateFrontStepCosmolabePylons(r, plate, game, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.90 : 0.82;
  const sway = reduced ? 0 : Math.sin(t * 2.34 + 0.9) * 0.08;
  const rx = Math.min(28.0, Math.max(10.0, (Number(plate?.w) || 48) * 0.44));
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 3.4, 15.6).rotateZ(flank * sway);
    s.push().translate(0, -1.06, 0).scale(0.95, 0.74, 0.95);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.22, 0).rotateX(Math.PI * 0.45).scale(1.20, 1.20, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.90, 0.50, 0).rotateZ(flank * -0.24).scale(flank * 0.85, 0.34, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.60, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.68, 0.68, 0.68);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.48, 0.96, 0.48);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.29);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.92, 0.43, 0.45);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.70, 0.70, 0.29);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.72);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.74, 0.66, 0.74);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.68, 0.82, 0.68);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.66, 0.92, 0.66);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.72);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.70, 0.70, 0.31);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.66, 0.78, 0.66);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.68);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.92, 0.43, 0.45);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.82, 0.54, 0.33);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.29);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 为记忆藏品星环两侧绘制十六型八字日行迹仪立柱，覆映章节与十大节日主题且零用 head/gem 原语。
 */
export function draw3DMemoryFlankAnalemmaPylons(r, game, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.36 + 1.0) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 14.8, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.92, 0.72, 0.92);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.18, 1.18, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.88, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.84, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.56, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.94, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.90, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.68, 0.68, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.70);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.72, 0.64, 0.72);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.66, 0.80, 0.66);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.64, 0.90, 0.64);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.70);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.68, 0.68, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.64, 0.76, 0.64);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.66);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.90, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.80, 0.52, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在灵幕门槛两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比星等测光仪立柱，且零用 head/gem 原语。
 */
export function draw3DVeilThresholdFlankAstrometerPylons(r, cx = 0, baseY = 0, width = 32, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(14.5, (Number(width) || 32) * 0.56);
  const em = open ? 0.92 : 0.84;
  const sway = reduced ? 0 : Math.sin(t * 2.34 + 1.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx + flank * rx, baseY + 2.4, 9.6).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.92, 0.72, 0.92);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.18, 1.18, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.88, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.84, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.56, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.94, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.90, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.68, 0.68, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.70);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.72, 0.64, 0.72);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.66, 0.80, 0.66);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.64, 0.90, 0.64);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.70);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.68, 0.68, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.64, 0.76, 0.64);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.66);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.90, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.80, 0.52, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在旅途路标基座两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比天图测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DTrailSignpostFlankUranometerPylons(r, game = null, near = false, index = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.92 : 0.84;
  const sway = reduced ? 0 : Math.sin(t * 2.32 + (Number(index) || 0) * 0.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 10.6, 2.5, 7.8).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.90, 0.70, 0.90);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.16, 1.16, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.86, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.82, 0.32, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.54, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.65, 0.65, 0.65);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.45, 0.92, 0.45);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.68, 0.68, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.88, 0.41, 0.43);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.66, 0.66, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.68);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.70, 0.62, 0.70);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.64, 0.78, 0.64);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.62, 0.88, 0.62);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.68);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.66, 0.66, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.62, 0.74, 0.62);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.64);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.88, 0.41, 0.43);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.78, 0.50, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.68, 0.68, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在上升风流涡座前缘两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比望月测距星仪立柱，且零用 head/gem 原语。
 */
export function draw3DWindRimFlankSelenometerPylons(r, cx = 0, baseY = 0, width = 80, game = null, index = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.min(34, Math.max(15.5, (Number(width) || 80) * 0.22));
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.35 + (Number(index) || 0) * 0.8) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx + flank * rx, baseY, 8.4).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.91, 0.71, 0.91);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.17, 1.17, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.55, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.93, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.79, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.89, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.51, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在圣殿出口门庭前阶两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比天极倾角测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DExitPortalThresholdClinometerPylons(r, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.94 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.33 + 1.3) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 42, 4.2, 12.6).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.92, 0.72, 0.92);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.18, 1.18, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.88, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.84, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.56, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.94, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.90, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.68, 0.68, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.70);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.72, 0.64, 0.72);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.66, 0.80, 0.66);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.64, 0.90, 0.64);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.70);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.68, 0.68, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.64, 0.76, 0.64);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.66);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.90, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.80, 0.52, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在存档驿站灯柱基座两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比半球碗晷星仪立柱，且零用 head/gem 原语。
 */
export function draw3DCheckpointPlinthFlankScaphePylons(r, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.94 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.34 + 1.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 16.4, 2.4, 8.2).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.91, 0.71, 0.91);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.17, 1.17, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.55, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.93, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.79, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.89, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.51, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在诗灯底托基座两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比星辰时计钟仪立柱，且零用 head/gem 原语。
 */
export function draw3DLanternBaseFlankHorologiumPylons(r, index = 0, game = null, lit = false, nearSoul = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = lit ? 0.94 : (nearSoul ? 0.90 : 0.84);
  const sway = reduced ? 0 : Math.sin(t * 2.36 + (Number(index) || 0) * 0.75) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 21.8, -23.4, 7.6).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.91, 0.71, 0.91);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.17, 1.17, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.55, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.93, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.79, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.89, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.51, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在弹跳蘑菇根座两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比三竿视差测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DMushroomBaseFlankParallacticonPylons(r, pad = null, game = null, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(15.5, (Number(pad?.w) || 56) * 0.48);
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.35 + 1.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 3.2, 8.6).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.91, 0.71, 0.91);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.17, 1.17, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.55, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.93, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.79, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.89, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.51, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在机关踏板侧后缘两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比星象晶棱测角仪立柱，且零用 head/gem 原语。
 */
export function draw3DPlateSideRimGoniometerPylons(r, plate = null, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(18.5, (Number(plate?.w) || 44) * 0.54);
  const em = active ? 0.94 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.34 + 1.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 2.2, -9.2).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.91, 0.71, 0.91);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.17, 1.17, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.55, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.93, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.79, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.89, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.51, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在浮桥平台甲板后栏双角绘制十六式（六章主线与十幕四季佳节）无绿高对比星束准直仪立柱，且零用 head/gem 原语。
 */
export function draw3DPlatformRearBalustradeCollimatorPylons(r, p = null, game = null, depth = 26, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(18, (Number(p?.w) || 80) * 0.5 - 10.5);
  const py = (Number(p?.h) || 18) * 0.5 + 1.6;
  const pz = -((Number(depth) || 26) * 0.5 - 2.4);
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.35 + 2.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, py, pz).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.91, 0.71, 0.91);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.17, 1.17, 0.20);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.33, 0.22);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.55, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.93, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.79, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.89, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.30);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.42, 0.44);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.51, 0.32);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.28);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在灵线首尾双端锚点旁绘制十六式（六章主线与十幕四季佳节）无绿高对比定天追星仪立柱，且零用 head/gem 原语。
 */
export function draw3DSpiritTetherAnchorFlankCoelostatPylons(r, p0 = [0, 0, 0], p2 = [16, 0, 0], game = null, alpha = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const a = clamp(Number(alpha) || 0.9, 0.25, 1) * 0.92;
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.36 + 2.3) * 0.08;
  const anchors = [
    [-1, Number(p0?.[0]) || 0, Number(p0?.[1]) || 0, Number(p0?.[2]) || 0],
    [1, Number(p2?.[0]) || 0, Number(p2?.[1]) || 0, Number(p2?.[2]) || 0],
  ];
  for (const [flank, ax, ay, az] of anchors) {
    s.push().translate(ax + flank * 3.4, ay + 2.2, az + 4.8).rotateZ(flank * sway);
    s.push().translate(0, -1.04, 0).scale(0.86, 0.68, 0.86);
    r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.45).scale(1.12, 1.12, 0.20);
    r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.84, 0.48, 0).rotateZ(flank * -0.24).scale(flank * 0.80, 0.31, 0.21);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.50, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.63, 0.63, 0.63);
      r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.44, 0.90, 0.44);
      r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.66, 0.66, 0.27);
      r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.86, 0.40, 0.42);
      r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.64, 0.64, 0.27);
      r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.68, 0.60, 0.68);
      r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.62, 0.76, 0.62);
      r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.60, 0.86, 0.60);
      r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.66);
      r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.64, 0.64, 0.29);
      r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.60, 0.72, 0.60);
      r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.62);
      r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.86, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.76, 0.49, 0.31);
      r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.66, 0.66, 0.27);
      r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界底弧两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比恒星导向镜仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardLowerRimSiderostatPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.62);
  const em = frozen ? 0.94 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.38 + 2.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在深渊警示牌底座两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比定日导光星仪立柱，且零用 head/gem 原语。
 */
export function draw3DPitWarningPlinthFlankHeliostatPylons(r, game = null, dir = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const facing = dir >= 0 ? 1 : -1;
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.36 + facing * 0.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 10.8, 2.5, 5.4).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在旅途路标牌匾横梁下缘双侧绘制十六式（六章主线与十幕四季佳节）无绿高对比天顶扇形测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DTrailSignpostCrossarmZenithSectorPylons(r, game = null, near = false, index = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.94 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.34 + (Number(index) || 0) * 0.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(2.5 + flank * 11.4, 27.6, 2.8).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在存档驿站中腰铭牌两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比直射测日星仪立柱，且零用 head/gem 原语。
 */
export function draw3DCheckpointMidriffFlankPyrheliometerPylons(r, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.35 + 1.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 8.6, 28.5, 4.4).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在圣殿出口门柱基座外侧绘制十六式（六章主线与十幕四季佳节）无绿高对比微热测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DExitPortalJambBaseBolometerPylons(r, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.33 + 2.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 34.5, 11.4, 15.6).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在诗灯灯笼中腰两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比光化测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DLanternMidriffFlankActinometerPylons(r, index = 0, game = null, lit = false, nearSoul = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = (lit || nearSoul) ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.37 + (Number(index) || 0) * 0.8) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 21.8, 0.4, 3.2).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在上升风流顶冠风圈两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比日冕星仪立柱，且零用 head/gem 原语。
 */
export function draw3DWindUpperRimCoronagraphPylons(r, cx = 0, topY = 0, width = 48, game = null, wi = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(9.5, Math.min(28, (Number(width) || 48) * 0.20));
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.39 + (Number(wi) || 0) * 0.6) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx + flank * rx, topY, 3.6).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在弹跳蘑菇菌柄中腰两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比观日棱镜星仪立柱，且零用 head/gem 原语。
 */
export function draw3DMushroomStemMidriffHelioscopePylons(r, pad = null, game = null, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(7.2, (Number(pad?.w) || 44) * 0.17);
  const em = 0.88;
  const sway = reduced ? 0 : Math.sin(t * 2.38 + 1.4) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 20.4, 3.8).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在机关踏板前缘两角绘制十六式（六章主线与十幕四季佳节）无绿高对比偏振测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DPlateFrontCornerPolarimeterPylons(r, plate = null, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(10.5, (Number(plate?.w) || 44) * 0.42);
  const em = active ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.40 + 1.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 2.4, 17.6).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在灵幕拱楣上缘两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比恒星干涉测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DVeilLintelFlankInterferometerPylons(r, cx = 0, topY = 0, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.41 + 2.3) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx + 3.2, topY + 2.4, flank * 14.8).rotateX(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.45).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在存档驿站屋脊拱顶两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比闪烁比对测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DCheckpointRidgeFlankBlinkComparatorPylons(r, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.95 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.43 + 2.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 8.6, 67.2, 2.4).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在诗灯上檐两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比单色光日像测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DLanternUpperEaveSpectroheliographPylons(r, game = null, lit = false, nearSoul = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = lit || nearSoul ? 0.95 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.45 + 2.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 18.8, 25.4, 2.2).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在圣殿出口拱冠两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比星云散射测光仪立柱，且零用 head/gem 原语。
 */
export function draw3DExitPortalArchCrownNephelometerPylons(r, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.95 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.47 + 2.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 26.4, 166.5, 6.2).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在记忆藏品星环顶冠两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比微密度测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DMemoryCrownFlankMicrodensitometerPylons(r, game = null, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.89;
  const sway = reduced ? 0 : Math.sin(t * 2.49 + 3.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 11.4, 0, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在弹跳蘑菇伞冠顶侧对称绘制十六式（六章主线与十幕四季佳节）无绿高对比分光光度测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DMushroomCapCrestFlankSpectrophotometerPylons(r, pad = { w: 72 }, game = null, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = (pad?.boing || 0) > 0 ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.51 + 3.3) * 0.08;
  const spanX = Math.max(12.5, (Number(pad?.w) || 72) * 0.24);
  for (const flank of [-1, 1]) {
    s.push().translate(flank * spanX, 58.6, 4.2).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在机关踏板后阶两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比太阳照相测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DPlateRearStepPhotoheliographPylons(r, plate = { w: 72 }, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.95 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.53 + 3.5) * 0.08;
  const spanX = Math.max(18.0, (Number(plate?.w) || 72) * 0.44);
  for (const flank of [-1, 1]) {
    s.push().translate(flank * spanX, 3.6, -15.8).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在旅途路标屋脊顶冠两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比天体照相测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DTrailSignpostRidgeFlankAstrographPylons(r, game = null, near = false, index = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.95 : 0.85;
  const sway = reduced ? 0 : Math.sin(t * 2.55 + index * 0.4 + 3.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(1.5 + flank * 8.4, 46.6, 1.6).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在深渊警示牌屋脊顶冠两侧绘制十六式（六章主线与十幕四季佳节）无绿高对比星光辐射测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DPitWarningRidgeFlankRadiometerPylons(r, game = null, dir = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.89;
  const signDir = dir >= 0 ? 1 : -1;
  const sway = reduced ? 0 : Math.sin(t * 2.57 + signDir * 0.5 + 3.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.4, 41.8, 1.5).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.18, 0).rotateX(Math.PI * 0.44).scale(1.06, 1.06, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.78, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.76, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.44, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.26);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.65);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.75, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在上升风流中腰流道两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比恒星磁像测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DWindMidstreamFlankMagnetographPylons(r, cx = 0, midY = 0, width = 48, game = null, wi = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(9.8, Math.min(28.5, (Number(width) || 48) * 0.21));
  const em = 0.89;
  const sway = reduced ? 0 : Math.sin(t * 2.51 + (Number(wi) || 0) * 0.63 + 4.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx + flank * rx, midY, 3.8).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.66, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.20, 0).rotateX(Math.PI * 0.44).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.45, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在存档驿站下檐双角对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比太阳测微星仪立柱，且零用 head/gem 原语。
 */
export function draw3DCheckpointEaveCornerHeliomicrometerPylons(r, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.47 + 4.3) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 11.4, 59.6, 4.2).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在诗灯下檐台沿两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比长波夜空测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DLanternLowerEavePyrgeometerPylons(r, game = null, lit = false, nearSoul = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = lit || nearSoul ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.49 + 4.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 19.4, -19.2, 2.8).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在圣殿出口外侧阶座双翼对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比晴空温差测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DExitPortalSidePlinthAethrioscopePylons(r, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.53 + 4.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 34.2, 22.8, 10.4).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在记忆藏品星环下座两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比天穹蔚蓝度测天仪立柱，且零用 head/gem 原语。
 */
export function draw3DMemoryBaseFlankCyanometerPylons(r, game = null, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.89;
  const sway = reduced ? 0 : Math.sin(t * 2.55 + 4.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 8.4, 0, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在弹跳蘑菇伞缘外侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比大气透光度测天仪立柱，且零用 head/gem 原语。
 */
export function draw3DMushroomCapRimFlankDiaphanometerPylons(r, pad = { w: 72 }, game = null, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = (pad?.boing || 0) > 0 ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.57 + 5.1) * 0.08;
  const spanX = Math.max(16.8, (Number(pad?.w) || 72) * 0.36);
  for (const flank of [-1, 1]) {
    s.push().translate(flank * spanX, 45.4, 4.6).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在机关踏板侧阶中腰对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比夜露凝星仪立柱，且零用 head/gem 原语。
 */
export function draw3DPlateMidStepFlankDrosometerPylons(r, plate = { w: 72 }, game = null, active = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = active ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.59 + 5.3) * 0.08;
  const spanX = Math.max(19.2, (Number(plate?.w) || 72) * 0.46);
  for (const flank of [-1, 1]) {
    s.push().translate(flank * spanX, 3.8, -6.4).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在旅途路标下檐双侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比云雾蒸散测天仪立柱，且零用 head/gem 原语。
 */
export function draw3DTrailSignpostLowerEaveAtmometerPylons(r, game = null, near = false, index = 0, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = near ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.61 + (Number(index) || 0) * 0.43 + 5.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(1.5 + flank * 10.6, 39.8, 2.2).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在灵幕侧柱上段双侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比星冕衍射测微仪立柱，且零用 head/gem 原语。
 */
export function draw3DVeilPillarFlankEriometerPylons(r, cx = 0, topY = 0, game = null, open = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = open ? 0.95 : 0.86;
  const sway = reduced ? 0 : Math.sin(t * 2.63 + 5.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(cx + 3.4, topY - 12.6, flank * 18.8).rotateX(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在深渊警示牌下檐双侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比凝结核霞彩测天仪立柱，且零用 head/gem 原语。
 */
export function draw3DPitWarningLowerEaveKoniscopePylons(r, game = null, dir = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const em = 0.89;
  const signDir = dir >= 0 ? 1 : -1;
  const sway = reduced ? 0 : Math.sin(t * 2.65 + signDir * 0.55 + 5.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * 8.6, 36.2, 1.8).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在浮桥平台甲板中线双侧边缘对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比星光闪烁测天仪立柱，且零用 head/gem 原语。
 */
export function draw3DPlatformMidFlankScintillometerPylons(r, p = null, game = null, depth = 26, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(16, (Number(p?.w) || 80) * 0.5 - 6.8);
  const py = (Number(p?.h) || 18) * 0.5 + 1.6;
  const pz = (Number(depth) || 26) * 0.02;
  const em = 0.89;
  const sway = reduced ? 0 : Math.sin(t * 2.67 + 6.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, py, pz).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在灵线四分之一与四分之三对称中继节点旁绘制十六幕（六章主线与十幕四季佳节）无绿高对比照相计时测星仪立柱，且零用 head/gem 原语。
 */
export function draw3DSpiritTetherQuarterRelayPhotochronographPylons(r, p0 = [0, 0, 0], p1 = [8, 4, 0], p2 = [16, 0, 0], game = null, alpha = 1, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const a = clamp(Number(alpha) || 0.9, 0.25, 1) * 0.92;
  const em = 0.89;
  const sway = reduced ? 0 : Math.sin(t * 2.69 + 6.3) * 0.08;
  const x0 = Number(p0?.[0]) || 0, y0 = Number(p0?.[1]) || 0, z0 = Number(p0?.[2]) || 0;
  const x1 = Number(p1?.[0]) || 0, y1 = Number(p1?.[1]) || 0, z1 = Number(p1?.[2]) || 0;
  const x2 = Number(p2?.[0]) || 0, y2 = Number(p2?.[1]) || 0, z2 = Number(p2?.[2]) || 0;
  for (const [flank, u] of [[-1, 0.25], [1, 0.75]]) {
    const iu = 1 - u;
    const qx = iu * iu * x0 + 2 * iu * u * x1 + u * u * x2;
    const qy = iu * iu * y0 + 2 * iu * u * y1 + u * u * y2;
    const qz = iu * iu * z0 + 2 * iu * u * z1 + u * u * z2;
    s.push().translate(qx, qy + 2.1, qz + 4.4).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界顶冠两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比云镜测速星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardUpperCrownNephoscopePylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.62);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.71 + 6.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.94, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.07, 1.07, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.79, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.77, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.45, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界顶缘两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比月面经纬测绘星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardUpperRimSelenographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.64);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.73 + 6.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.95, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.08, 1.08, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.80, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.78, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.46, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界冕冠两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比星距测微星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardHaloCrestAstromicrometerPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.66);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.75 + 6.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.96, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.09, 1.09, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.81, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.79, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.47, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界天顶尖峰两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比气压自记星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardZenithApexBarographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.68);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.77 + 7.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.97, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.10, 1.10, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.82, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.80, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.48, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界尖峰顶冠两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比风速自记星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardSpireCrestAnemographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.70);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.79 + 7.3) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.98, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.11, 1.11, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.83, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.81, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.49, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界冠峰两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比湿度自记星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardCrownPeakHygrographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.72);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.81 + 7.5) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -0.99, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.12, 1.12, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.84, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.82, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.50, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界绝顶两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比温度自记星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardHaloSummitThermographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.74);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.83 + 7.7) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.00, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.13, 1.13, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.85, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.83, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.51, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界尖峰顶冠两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比雨量自记星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardSpirePeakPluviographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.76);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.85 + 7.9) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.01, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.14, 1.14, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.86, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.84, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.52, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 在移动机关护界冕冠两侧对称绘制十六幕（六章主线与十幕四季佳节）无绿高对比日射自记星仪立柱，且零用 head/gem 原语。
 */
export function draw3DHazardHaloCrestActinographPylons(r, h = null, game = null, frozen = false, t = 0, reduced = false) {
  const s = r.stack;
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const rx = Math.max(8.5, (Number(h?.r) || 14) * 0.78);
  const em = frozen ? 0.94 : 0.87;
  const sway = reduced ? 0 : Math.sin(t * 2.87 + 8.1) * 0.08;
  for (const flank of [-1, 1]) {
    s.push().translate(flank * rx, 0.2, 0).rotateZ(flank * sway);
    s.push().translate(0, -1.02, 0).scale(0.84, 0.65, 0.84);
    r.draw('cylinder', '#182c68', { roughness: 0.20, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 0.19, 0).rotateX(Math.PI * 0.44).scale(1.15, 1.15, 0.19);
    r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(flank * 0.87, 0.44, 0).rotateZ(flank * -0.24).scale(flank * 0.85, 0.30, 0.20);
    r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 1.53, 0);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.43, 0.88, 0.43);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.66);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.64, 0.56, 0.64);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.58, 0.74, 0.58);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.59, 0.84, 0.59);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.65);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.63, 0.63, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.59, 0.71, 0.59);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.61);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.84, 0.39, 0.41);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.75, 0.48, 0.30);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶冠太阳辐射自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpireSummitSolarigraphPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.18 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.86) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 5.6, 0.34, 0.34).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝日曝自记环座与流金自记笔柱
    s.push().rotateX(Math.PI * 0.5).scale(1.16, 1.16, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.46, 0).scale(0.42, 1.88, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.74, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.62, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.62, 0.62, 0.62);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.45, 0.90, 0.45);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.64, 0.64, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.82, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.64, 0.64, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.67);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.65, 0.57, 0.65);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.59, 0.75, 0.59);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.60, 0.85, 0.60);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.66);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.64, 0.64, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.60, 0.72, 0.60);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.62);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.85, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.76, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.66, 0.66, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍晕冠反照率自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardHaloCrestAlbedometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.20 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.88) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 5.7, 0.36, 0.36).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝反照率校准环座与流金漫射测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.18, 1.18, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.48, 0).scale(0.42, 1.90, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.76, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.64, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.63, 0.63, 0.63);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.45, 0.91, 0.45);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.65, 0.65, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.83, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.65, 0.65, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.68);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.66, 0.58, 0.66);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.60, 0.76, 0.60);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.61, 0.86, 0.61);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.67);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.65, 0.65, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.61, 0.73, 0.61);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.63);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.86, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.77, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.67, 0.67, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶总辐射自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakPyranometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.22 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.90) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 5.8, 0.38, 0.38).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝热电堆环座与流金全波段测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.20, 1.20, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.50, 0).scale(0.42, 1.92, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.78, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.66, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.64, 0.64, 0.64);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.46, 0.92, 0.46);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.66, 0.66, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.84, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.66, 0.66, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.69);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.67, 0.59, 0.67);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.61, 0.77, 0.61);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.62, 0.87, 0.62);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.68);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.66, 0.66, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.62, 0.74, 0.62);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.64);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.87, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.78, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.68, 0.68, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶冠云高自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpireSummitCeilometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.24 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.92) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 5.9, 0.40, 0.40).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝测云脉冲环座与流金回波测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.22, 1.22, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.52, 0).scale(0.42, 1.94, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.80, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.68, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.65, 0.65, 0.65);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.47, 0.93, 0.47);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.67, 0.67, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.85, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.70);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.68, 0.60, 0.68);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.62, 0.78, 0.62);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.63, 0.88, 0.63);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.69);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.67, 0.67, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.63, 0.75, 0.63);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.65);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.88, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.79, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.69, 0.69, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶透射率自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakTransmissometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.26 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.94) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.0, 0.42, 0.42).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝透射准直环座与流金消光测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.24, 1.24, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.54, 0).scale(0.42, 1.96, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.82, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.70, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.66, 0.66, 0.66);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.48, 0.94, 0.48);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.68, 0.68, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.86, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.68, 0.68, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.71);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.69, 0.61, 0.69);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.63, 0.79, 0.63);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.64, 0.89, 0.64);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.70);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.68, 0.68, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.64, 0.76, 0.64);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.66);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.89, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.80, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.70, 0.70, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍晕冠照度自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardHaloCrestLuxmeterPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.28 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.96) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.1, 0.44, 0.44).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝余弦校正环座与流金勒克斯测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.26, 1.26, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.56, 0).scale(0.42, 1.98, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.84, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.72, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.67, 0.67, 0.67);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.49, 0.95, 0.49);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.69, 0.69, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.87, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.69, 0.69, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.72);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.70, 0.62, 0.70);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.64, 0.80, 0.64);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.65, 0.90, 0.65);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.71);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.69, 0.69, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.65, 0.77, 0.65);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.67);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.90, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.81, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.71, 0.71, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶臭氧自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakOzonographPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.30 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 2.98) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.2, 0.46, 0.46).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝紫外分光环座与流金多布森测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.28, 1.28, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.58, 0).scale(0.42, 2.00, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.86, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.74, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.68, 0.68, 0.68);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.50, 0.96, 0.50);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.70, 0.70, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.88, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.70, 0.70, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.73);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.71, 0.63, 0.71);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.65, 0.81, 0.65);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.66, 0.91, 0.66);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.72);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.70, 0.70, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.66, 0.78, 0.66);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.68);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.91, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.82, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.72, 0.72, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶冠气溶胶自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpireSummitAerosolmeterPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.32 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.00) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.3, 0.48, 0.48).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝光学散射环座与流金微粒谱测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.30, 1.30, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.60, 0).scale(0.42, 2.02, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.88, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.76, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.69, 0.69, 0.69);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.51, 0.97, 0.51);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.71, 0.71, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.89, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.71, 0.71, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.74);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.72, 0.64, 0.72);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.66, 0.82, 0.66);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.67, 0.92, 0.67);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.73);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.71, 0.71, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.67, 0.79, 0.67);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.69);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.92, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.83, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.73, 0.73, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶干湿球自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakPsychrometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.34 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.02) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.4, 0.50, 0.50).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝干湿双球环座与流金露点测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.32, 1.32, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.62, 0).scale(0.42, 2.04, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.90, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.78, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.70, 0.70, 0.70);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.52, 0.98, 0.52);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.72, 0.72, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.90, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.72, 0.72, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.75);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.73, 0.65, 0.73);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.67, 0.83, 0.67);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.68, 0.93, 0.68);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.74);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.72, 0.72, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.68, 0.80, 0.68);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.70);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.93, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.84, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.74, 0.74, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍晕冠蒸发量自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardHaloCrestEvaporimeterPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.36 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.04) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.5, 0.52, 0.52).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝水汽通量环座与流金浮子测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.34, 1.34, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.64, 0).scale(0.42, 2.06, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.92, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.80, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.71, 0.71, 0.71);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.53, 0.99, 0.53);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.73, 0.73, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.91, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.73, 0.73, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.76);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.74, 0.66, 0.74);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.68, 0.84, 0.68);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.69, 0.94, 0.69);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.75);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.73, 0.73, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.69, 0.81, 0.69);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.71);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.94, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.85, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.75, 0.75, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶气旋气压自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakBarocyclonometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.38 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.06) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.6, 0.54, 0.54).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝等压罗盘环座与流金梯度测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.36, 1.36, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.66, 0).scale(0.42, 2.08, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.94, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.82, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.72, 0.72, 0.72);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.54, 1.00, 0.54);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.74, 0.74, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.92, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.74, 0.74, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.77);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.75, 0.67, 0.75);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.69, 0.85, 0.69);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.70, 0.95, 0.70);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.76);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.74, 0.74, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.70, 0.82, 0.70);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.72);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.95, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.86, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.76, 0.76, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶冠静电电位自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpireSummitElectrometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.40 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.08) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.7, 0.56, 0.56).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝电场屏蔽环座与流金集电测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.38, 1.38, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.68, 0).scale(0.42, 2.10, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.96, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.84, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.73, 0.73, 0.73);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.55, 1.01, 0.55);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.75, 0.75, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.93, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.75, 0.75, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.78);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.76, 0.68, 0.76);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.70, 0.86, 0.70);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.71, 0.96, 0.71);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.77);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.75, 0.75, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.71, 0.83, 0.71);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.73);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.96, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.87, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.77, 0.77, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶雷电远测自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakKeraunographPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.42 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.10) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.8, 0.58, 0.58).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝电磁谐振环座与流金天电测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.40, 1.40, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.70, 0).scale(0.42, 2.12, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 2.98, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.86, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.74, 0.74, 0.74);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.56, 1.02, 0.56);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.76, 0.76, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.94, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.76, 0.76, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.79);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.77, 0.69, 0.77);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.71, 0.87, 0.71);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.72, 0.97, 0.72);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.78);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.76, 0.76, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.72, 0.84, 0.72);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.74);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.97, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.88, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.78, 0.78, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍晕冠流星摄谱自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardHaloCrestMeteorospectrographPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.44 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.12) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 6.9, 0.60, 0.60).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝棱镜色散环座与流金光栅测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.42, 1.42, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.72, 0).scale(0.42, 2.14, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.00, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.88, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.75, 0.75, 0.75);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.57, 1.03, 0.57);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.77, 0.77, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.95, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.77, 0.77, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.80);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.78, 0.70, 0.78);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.72, 0.88, 0.72);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.73, 0.98, 0.73);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.79);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.77, 0.77, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.73, 0.85, 0.73);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.75);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.98, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.89, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.79, 0.79, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶极光全天自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakAuroragraphPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.46 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.14) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.0, 0.62, 0.62).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝极光方位环座与流金磁纬测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.44, 1.44, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.74, 0).scale(0.42, 2.16, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.02, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.90, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.76, 0.76, 0.76);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.58, 1.04, 0.58);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.78, 0.78, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.96, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.78, 0.78, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.81);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.79, 0.71, 0.79);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.73, 0.89, 0.73);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.74, 0.99, 0.74);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.80);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.78, 0.78, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.74, 0.86, 0.74);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.76);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(0.99, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.90, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.80, 0.80, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶冠地磁强度自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpireSummitMagnetometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.48 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.16) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.1, 0.64, 0.64).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝三轴磁通环座与流金磁偏角测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.46, 1.46, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.76, 0).scale(0.42, 2.18, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.04, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.92, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.77, 0.77, 0.77);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.59, 1.05, 0.59);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.79, 0.79, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.97, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.79, 0.79, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.82);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.80, 0.72, 0.80);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.74, 0.90, 0.74);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.75, 1.00, 0.75);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.81);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.79, 0.79, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.75, 0.87, 0.75);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.77);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.00, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.91, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.81, 0.81, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶电离层探空自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakIonographPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.50 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.18) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.2, 0.66, 0.66).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝扫频耦合环座与流金临界频率测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.48, 1.48, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.78, 0).scale(0.42, 2.20, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.06, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.94, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.78, 0.78, 0.78);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.60, 1.06, 0.60);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.80, 0.80, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.98, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.80, 0.80, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.83);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.81, 0.73, 0.81);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.75, 0.91, 0.75);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.76, 1.01, 0.76);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.82);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.80, 0.80, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.76, 0.88, 0.76);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.78);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.01, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.92, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.82, 0.82, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍晕冠日冕光度自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardHaloCrestCoronameterPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.52 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.20) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.3, 0.68, 0.68).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝遮光衍射环座与流金日冕光度测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.50, 1.50, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.80, 0).scale(0.42, 2.22, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.08, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.96, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.79, 0.79, 0.79);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.61, 1.07, 0.61);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.81, 0.81, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(0.99, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.81, 0.81, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.84);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.82, 0.74, 0.82);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.76, 0.92, 0.76);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.77, 1.02, 0.77);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.83);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.81, 0.81, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.77, 0.89, 0.77);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.79);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.02, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.93, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.83, 0.83, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶分光偏振自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakSpectropolarimeterPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.54 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.22) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.4, 0.70, 0.70).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝双折射波片环座与流金斯托克斯测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.52, 1.52, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.82, 0).scale(0.42, 2.24, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.10, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 3.98, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.80, 0.80, 0.80);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.62, 1.08, 0.62);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.82, 0.82, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.00, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.82, 0.82, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.85);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.83, 0.75, 0.83);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.77, 0.93, 0.77);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.78, 1.03, 0.78);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.84);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.82, 0.82, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.78, 0.90, 0.78);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.80);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.03, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.94, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.84, 0.84, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰绝顶大气折光自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpireSummitRefractometerPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.56 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.24) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.5, 0.72, 0.72).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝蒙气差棱镜环座与流金天顶折光测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.54, 1.54, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.84, 0).scale(0.42, 2.26, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.12, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 4.00, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.81, 0.81, 0.81);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.63, 1.09, 0.63);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.83, 0.83, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.01, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.83, 0.83, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.86);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.84, 0.76, 0.84);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.78, 0.94, 0.78);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.79, 1.04, 0.79);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.85);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.83, 0.83, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.79, 0.91, 0.79);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.81);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.04, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.95, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.85, 0.85, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

/**
 * 绘制近景关卡障碍尖峰顶银盘日射自记星仪双柱（16 种主线与节日差异化造型），平衡堆栈且绝不使用 head 或 gem 图元。
 */
export function draw3DHazardSpirePeakPyrheliographPylons(r, h, game, frozen, t, reduced) {
  const stageKey = game?.mode === 'festival'
    ? String(game?.festivalId || 'christmas')
    : ('story-' + clamp(Number(game?.chapterIndex) || 0, 0, 5));
  const sway = reduced ? 0 : Math.sin(t * 2.58 + (h?.px || 0) * 0.04) * 0.08;
  const pulse = reduced ? 0.88 : 0.80 + Math.sin(t * 3.26) * 0.14;
  const em = frozen ? 0.56 : pulse;
  const s = r.stack;

  for (const flank of [-1, 1]) {
    s.push().translate(flank * 7.6, 0.74, 0.74).rotateZ(flank * (0.14 + sway));

    // 1. 皇家蓝银盘准直环座与流金直射辐照测杆
    s.push().rotateX(Math.PI * 0.5).scale(1.56, 1.56, 0.42);
    r.draw('torus', '#182c68', { roughness: 0.18, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 1.86, 0).scale(0.42, 2.28, 0.42);
    r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 3.14, 0.12).scale(0.58);
    r.draw('star3d', frozen ? '#9ecfff' : '#fffbf2', { roughness: 0.16, emissive: 0.90 });
    s.pop();

    // 2. 按主线章节或节日切换顶冠徽记
    s.push().translate(0, 4.02, 0.14);
    if (stageKey === 'story-0') {
      s.push().scale(0.82, 0.82, 0.82);
      r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-1') {
      s.push().scale(0.64, 1.10, 0.64);
      r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-2') {
      s.push().rotateZ(0.24 * flank).scale(0.84, 0.84, 0.26);
      r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
      s.pop();
    } else if (stageKey === 'story-3') {
      s.push().scale(1.02, 0.38, 0.40);
      r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-4') {
      s.push().scale(0.84, 0.84, 0.28);
      r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'story-5') {
      s.push().scale(0.87);
      r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'halloween') {
      s.push().scale(0.85, 0.77, 0.85);
      r.draw('sphere', '#ff9944', { roughness: 0.22, emissive: 0.86 });
      s.pop();
    } else if (stageKey === 'thanksgiving') {
      s.push().scale(0.79, 0.95, 0.79);
      r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
      s.pop();
    } else if (stageKey === 'christmas') {
      s.push().scale(0.80, 1.05, 0.80);
      r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'newyear') {
      s.push().scale(0.86);
      r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'spring') {
      s.push().scale(0.84, 0.84, 0.28);
      r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'lantern') {
      s.push().scale(0.80, 0.92, 0.80);
      r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
      s.pop();
    } else if (stageKey === 'valentine') {
      s.push().scale(0.82);
      r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
      s.pop();
    } else if (stageKey === 'dragonboat') {
      s.push().scale(1.05, 0.40, 0.42);
      r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
      s.pop();
    } else if (stageKey === 'qixi') {
      s.push().scale(0.96, 0.52, 0.34);
      r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
      s.pop();
    } else {
      s.push().rotateZ(-0.24 * flank).scale(0.86, 0.86, 0.26);
      r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
      s.pop();
    }
    s.pop();
    s.pop();
  }
}

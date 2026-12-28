// Sculpted 3D stereoscopic character rigs, 16 cap dioramas & procedural micro-expression animations.
// Strict compliance with CHARACTER-ART-CONSTRAINTS.md:
// - Ashi: chestnut-brown short hair, natural human face, blue jacket, cream undershirt, two-strap travel rucksack.
// - Shiguang: long chestnut hair, red scarf, beige outer coat, complete human girl.
// - Companion: plump moss-green cat watching Shiguang.
// - Friends: Rongrong (moth), Mr. Gui (keeper), Blue-Page (library whale) + 10 Festival Friends.
// Pure presentation: consumes engine snapshots/poses without mutating any game state.

import { parseHexColor, mixRgb } from './webgl-3d-core.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const finite = (v, fb = 0) => (Number.isFinite(v) ? v : fb);

/** draw3DSegment：执行当前视图或图元节点的纯表现层绘制渲染。 */
function draw3DSegment(r, p0, p1, radius, color, mat, mesh = 'limb') {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.05) return;
  const s = r.stack;
  s.push().translate(p0[0], p0[1], p0[2]);
  s.aimDownTo(dx, dy, dz);
  s.scale(radius, len, radius);
  r.draw(mesh, color, mat);
  s.pop();
}

/** draw3DHand：执行当前视图或图元节点的纯表现层绘制渲染。 */
function draw3DHand(r, side, skinMat, grip = 0, splay = 0) {
  const s = r.stack;
  const curl = clamp(grip, 0, 1) * 0.55;
  const spread = clamp(splay, 0, 1) * 0.22;
  // Sculpted palm
  s.push().scale(3.15, 3.25, 2.55);
  r.draw('sphere', '#f4cbb1', skinMat);
  s.pop();
  // Articulated finger group (index + middle + ring curl or fan open during friendly wave)
  for (const [fi, fx] of [-1.2, 0.0, 1.2].entries()) {
    s.push()
      .translate(fx * (1 + spread), -2.5 + curl * 0.8, curl * 1.1)
      .rotateZ((fi - 1) * spread * 0.65)
      .rotateX(0.35 + curl * 0.9 - spread * 0.25)
      .scale(0.88, 1.85 - fi * 0.1, 0.88);
    r.draw('limb', '#eec0a5', skinMat);
    s.pop();
  }
  // Opposable thumb
  s.push().translate(-side * 2.1, -0.2, 1.55).rotateZ(side * (0.45 - curl * 0.3 + spread * 0.35)).scale(1.15, 1.75, 1.15);
  r.draw('lowSphere', '#ebb99e', skinMat);
  s.pop();
}

/**
 * Render all 16 3D Miniature Thought-Dioramas (6 Story Chapters + 10 Festival Specials).
 * Used both above Ashi's head when capOpen > 0 and on the interactive 3D Cap-Book Turntable!
 */
/** 在阿拾掀开的头盖骨帽盒内或独立展台上渲染十六幕 3D 微缩八音盒剧场。 */
export function draw3DCapDiorama(r, scene, openness = 1, time = 0, reduced = false, { standalone = false, spinOffset = 0 } = {}) {
  if (!scene || openness <= 0.03) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const bob = reduced ? 0 : Math.sin(t * 2.2) * (standalone ? 1.1 : 1.6);
  const spin = (reduced ? 0.32 : (standalone ? spinOffset : Math.sin(t * 0.65) * 0.38 + spinOffset));
  const alpha = clamp(openness, 0, 1);
  const primary = parseHexColor(scene.color, [0.66, 0.85, 1.0]);
  const accent = parseHexColor(scene.accent, [0.96, 0.80, 0.50]);
  const motif = scene.motif || 'station';

  s.push();
  if (!standalone) {
    s.translate(0, 25.5 + openness * 11.5 + bob, 2).scale(0.47 * openness + 0.13);
  } else {
    s.translate(0, bob, 0);
  }

  // v130.0.0: Dark-Velvet Proscenium Contrast Cushion + Luminous 3D Orbital Astrolabe Ring & Brass Footlight Stage
  s.push().translate(0, -7.8, 0).scale(22.4, 0.5, 22.4);
  r.draw('cylinder', '#090e1c', { alpha: 0.52 * alpha, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, -6.8, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.3 : -t * 0.36).scale(20.8, 20.8, 1.4);
  r.draw('ringedDisc', accent, { alpha: 0.42 * alpha, emissive: 0.82, aniso: 0.92, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, -7.2, 0).scale(21.2, 1.2, 21.2);
  r.draw('torus', '#ebd094', { alpha: 0.84 * alpha, roughness: 0.22, emissive: 0.32 });
  s.pop();
  for (let fl = 0; fl < 4; fl++) {
    const fa = (fl / 4) * TAU + 0.38;
    s.push().translate(Math.cos(fa) * 21.3, -5.5, Math.sin(fa) * 21.3).rotateY(-fa + Math.PI * 0.5).scale(1.85, 1.35, 1.5);
    r.draw('bellDome', '#f3d592', { alpha: 0.86 * alpha, roughness: 0.22, emissive: 0.24, doubleSided: true });
    s.pop();
    s.push().translate(Math.cos(fa) * 20.8, -6.1, Math.sin(fa) * 20.8).scale(1.25);
    r.draw('lowSphere', '#fff3c4', { alpha: 0.90 * alpha, emissive: 0.94 });
    s.pop();
    const ca = fa + Math.PI * 0.25;
    s.push().translate(Math.cos(ca) * 21.2, -6.2, Math.sin(ca) * 21.2).rotateY(-ca + Math.PI * 0.5);
    draw3DCapDioramaRimCardinalStud(r, motif, fl, alpha, t, reduced);
    s.pop();
  }
  s.push().rotateX(Math.PI * 0.44).rotateZ(reduced ? 0.2 : t * 0.45).scale(24.5, 24.5, 24.5);
  r.draw('thinTorus', primary, { alpha: 0.76 * alpha, emissive: 0.78, roughness: 0.22 });
  s.pop();
  if (openness > 0.35) {
    s.push().translate(0, -7.2, 22.4).rotateZ(reduced ? 0.35 : t * 1.6);
    s.push().rotateX(Math.PI * 0.5).scale(0.85, 2.4, 0.85);
    r.draw('cylinder', '#ebd094', { alpha: 0.90 * alpha, roughness: 0.20, emissive: 0.36 });
    s.pop();
    s.push().translate(0, 0, 1.9).scale(1.25, 1.05, 1.25);
    r.draw('bellDome', '#f6d588', { alpha: 0.90 * alpha, roughness: 0.18, emissive: 0.58 });
    s.pop();
    for (const kSide of [-1, 1]) {
      s.push().translate(kSide * 1.6, 0, 1.4).rotateZ(kSide * -0.24).scale(kSide * 2.1, 1.25, 0.75);
      r.draw('wing', '#ffeab4', { alpha: 0.88 * alpha, roughness: 0.20, emissive: 0.54 });
      s.pop();
    }
    s.push().translate(0, 0, 2.75);
    draw3DCapDioramaWindingKeyBow(r, motif, alpha);
    s.pop();
    s.pop();
    s.push().translate(0, 22.5, 0).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
    r.draw('crescent3d', '#ffe8a2', { alpha: 0.86 * alpha, emissive: 0.84, roughness: 0.16, depthWrite: false });
    s.pop();
    for (const zSide of [-1, 1]) {
      s.push().translate(zSide * 3.6, 22.8, 0).rotateZ(zSide * -0.25).scale(zSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#fff6de', { alpha: 0.88 * alpha, emissive: 0.78, roughness: 0.20, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 24.4, 0).rotateY(reduced ? 0.3 : t * 2.2).scale(1.65);
    r.draw('star3d', '#fff8dc', { alpha: 0.92 * alpha, emissive: 0.95, depthWrite: false });
    s.pop();
    draw3DCapDioramaZenithCrest(r, motif, alpha, t, reduced);
    const tieFlap = reduced ? 0.22 : 0.22 + Math.sin(t * 3.4) * 0.08;
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * 21.6, 5.2, 4.0).rotateZ(pSide * -tieFlap).scale(pSide * 3.4, 1.9, 1.2);
      r.draw('wing', '#ffe8b0', { alpha: 0.84 * alpha, emissive: 0.68, roughness: 0.22 });
      s.pop();
      s.push().translate(pSide * 22.8, 6.2, 4.4).rotateZ(reduced ? 0.2 : t * 2.0 * pSide).scale(1.35);
      r.draw('star3d', '#fff6d8', { alpha: 0.90 * alpha, emissive: 0.92 });
      s.pop();
    }
  }
  if (openness > 0.18) {
    for (let dm = 0; dm < 3; dm++) {
      const da = (dm / 3) * TAU + (reduced ? 0.5 : t * 1.4);
      const dy = -2 + ((reduced ? dm * 6 : (t * 8 + dm * 7)) % 20);
      s.push().translate(Math.cos(da) * 19.5, dy, Math.sin(da) * 19.5).rotateY(da);
      s.push().translate(0, -1.6, 0).scale(0.95, 0.78, 0.95);
      r.draw('bellDome', '#f6d588', { alpha: 0.78 * alpha, emissive: 0.86, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.35, 0).rotateZ(Math.PI * 0.5).scale(1.15, 1.15, 0.45);
      r.draw('crescent3d', '#ffe8a4', { alpha: 0.78 * alpha, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().scale(1.45);
      r.draw(dm === 0 ? 'star3d' : 'lowSphere', dm === 0 ? '#fff4c8' : primary, { alpha: 0.72 * alpha, emissive: 0.92, depthWrite: false });
      s.pop();
      s.pop();
    }
  }

  s.push().rotateY(spin);

  if (motif === 'station') {
    s.push().translate(0, -6.2, 0).scale(30, 1.8, 11.5);
    r.draw('box', '#192e68', { alpha, roughness: 0.48, rim: 0.42 });
    s.pop();
    for (let tx = -12; tx <= 12; tx += 6) {
      s.push().translate(tx, -5.0, 0).scale(2.2, 1.0, 12.8);
      r.draw('box', accent, { alpha, roughness: 0.4 });
      s.pop();
    }
    s.push().translate(-3.5, 1.8, 0).rotateZ(Math.PI / 2).scale(5.2, 15, 5.2);
    r.draw('cylinder', primary, { alpha, roughness: 0.36, rim: 0.5 });
    s.pop();
    s.push().translate(7.5, 4.6, 0).scale(9.2, 13.5, 9.2);
    r.draw('softBox', mixRgb(primary, [1, 0.96, 0.88], 0.22), { alpha, roughness: 0.38 });
    s.pop();
    s.push().translate(7.5, 11.8, 0).scale(10.8, 2.0, 10.6);
    r.draw('softBox', accent, { alpha, roughness: 0.28 });
    s.pop();
    s.push().translate(-8.5, 9.6, 0).scale(2.2, 6.8, 2.2);
    r.draw('taperCyl', accent, { alpha, roughness: 0.26 });
    s.pop();
    s.push().translate(-4.2, 7.6, 0).scale(2.0, 2.2, 2.0);
    r.draw('bellDome', '#f5d282', { alpha, roughness: 0.18, emissive: 0.36 });
    s.pop();
    s.push().translate(-12.2, -0.6, 0).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.4);
    r.draw('crescent3d', '#ffe69e', { alpha, roughness: 0.20, emissive: 0.58 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(-6.5, 2.4, side * 5.2).rotateY(side * 0.32).rotateZ(-0.22).scale(3.8, 1.8, 1.2);
      r.draw('wing', '#ffeab8', { alpha, roughness: 0.22, emissive: 0.44 });
      s.pop();
    }
    s.push().translate(-11.4, 2.2, 0).scale(1.6, 2.6, 2.6);
    r.draw('sphere', '#fff3c4', { alpha, emissive: 0.9 });
    s.pop();
    for (let i = 0; i < 2; i++) {
      const puff = reduced ? i * 4 : ((t * 9 + i * 5) % 10);
      s.push().translate(-8.5 + puff * 0.4, 14.2 + puff * 0.7, 0).scale(2.4 + puff * 0.16);
      r.draw('lowSphere', '#f5f2e8', { alpha: alpha * clamp(1 - puff / 10, 0.15, 0.85), emissive: 0.25, depthWrite: false });
      s.pop();
    }
    for (const wx of [-8.5, -1.0, 7.0]) {
      for (const wz of [-5.0, 5.0]) {
        s.push().translate(wx, -3.2, wz).rotateX(Math.PI / 2).scale(3.1, 1.3, 3.1);
        r.draw('cylinder', '#28448c', { alpha, roughness: 0.28, rim: 0.45 });
        s.pop();
      }
    }
    if (scene.firstTicket) {
      s.push().translate(0, 16.8, 2.5).rotateZ(0.16);
      s.push().scale(12.2, 7.2, 1.5);
      r.draw('softBox', '#f9dfa2', { alpha, emissive: 0.48, roughness: 0.24 });
      s.pop();
      s.push().translate(-1.2, 0, 0.85).scale(7.6, 4.4, 0.5);
      r.draw('box', '#345694', { alpha, roughness: 0.36 });
      s.pop();
      s.push().translate(3.4, 0, 0.88).scale(0.65, 5.8, 0.55);
      r.draw('box', '#c99456', { alpha, roughness: 0.3 });
      s.pop();
      s.push().translate(4.8, 0.2, 1.0).scale(1.65);
      r.draw('star3d', '#fff5c8', { alpha, emissive: 0.92 });
      s.pop();
      s.pop();
    }
  } else if (motif === 'sprout') {
    const gh = scene.greenhouse || {};
    const stage = Number.isInteger(gh.stage) ? clamp(gh.stage, 0, 3) : 2;
    const potCol = gh.pot === 'ticket' ? '#e5c489' : '#c78c6e';
    const rimCol = gh.pot === 'ticket' ? '#f5dca8' : '#dfad8c';
    s.push().translate(0, -3.4, 0).scale(9.8, 11.8, 9.8);
    r.draw('taperCyl', potCol, { alpha, roughness: 0.52 });
    s.pop();
    s.push().translate(0, 0.6, 0).scale(10.4, 1.2, 10.4);
    r.draw('torus', '#f0cf92', { alpha, roughness: 0.26, emissive: gh.pot === 'ticket' ? 0.3 : 0.08 });
    s.pop();
    s.push().translate(0, 2.8, 0).scale(11.2, 2.8, 11.2);
    r.draw('cylinder', rimCol, { alpha, roughness: 0.46 });
    s.pop();
    s.push().translate(0, 3.6, 0).scale(9.2, 2.0, 9.2);
    r.draw('sphere', '#243468', { alpha, roughness: 0.72 });
    s.pop();
    if (stage >= 1) {
      const h = 5.5 + stage * 5.2;
      draw3DSegment(r, [0, 3.5, 0], [1.2, 3.5 + h, 0], 1.65, '#f0a684', { alpha, roughness: 0.38, emissive: 0.22 });
      if (stage >= 2) {
        for (const side of [-1, 1]) {
          s.push().translate(side * 4.8, 9.2, 0).rotateZ(side * -0.68).scale(5.4, 2.2, 3.4);
          r.draw('wing', '#ff9bb8', { alpha, roughness: 0.38, subsurface: 0.48, emissive: 0.22 });
          s.pop();
        }
        const dewY = reduced ? 13.5 : (11.5 + ((t * 3.2) % 6.5));
        s.push().translate(-3.4, dewY, 2.4).scale(1.35);
        r.draw('lowSphere', '#a8dcff', { alpha: alpha * 0.88, emissive: 0.90, depthWrite: false });
        s.pop();
      }
      if (stage >= 3) {
        s.push().translate(1.2, 4.2 + h, 0);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          s.push().translate(Math.cos(a) * 4.4, 1.2, Math.sin(a) * 4.4).scale(3.4, 1.8, 3.4);
          r.draw('sphere', i % 2 ? '#ffa8c4' : '#ffe6b8', { alpha, emissive: 0.32, roughness: 0.34 });
          s.pop();
        }
        s.push().translate(0, 1.9, 0).scale(2.9, 2.3, 2.9);
        r.draw('sphere', accent, { alpha, emissive: 0.68 });
        s.pop();
        s.pop();
      }
    }
    const sproutLetter = scene.letterEcho?.choice;
    if (sproutLetter === 'send' || sproutLetter === 'keep') {
      const isSend = sproutLetter === 'send';
      const lBob = reduced ? 0 : Math.sin(t * 2.4) * 1.1;
      s.push().translate(isSend ? 9.6 : -9.2, (isSend ? 13.8 : 6.4) + lBob, 4.2).rotateZ(isSend ? -0.22 : 0.08);
      s.push().scale(7.6, 9.2, 1.1);
      r.draw('softBox', '#142a68', { alpha, roughness: 0.34, emissive: 0.34 });
      s.pop();
      s.push().scale(5.4, 5.4, 0.9);
      r.draw('thinTorus', '#ffd86b', { alpha, emissive: 0.84 });
      s.pop();
      s.push().translate(isSend ? 1.8 : 0, isSend ? 1.6 : -0.8, 1.0);
      s.push().scale(6.2, 4.4, 1.0);
      r.draw('softBox', '#fffaf0', { alpha, roughness: 0.24, emissive: 0.68 });
      s.pop();
      s.push().translate(0, -0.2, 0.65).rotateX(Math.PI * 0.5).scale(1.35, 0.55, 1.35);
      r.draw('cylinder', '#ff3860', { alpha, roughness: 0.20, emissive: 0.72 });
      s.pop();
      if (isSend) {
        for (const wSide of [-1, 1]) {
          s.push().translate(wSide * 4.2, 0.8, 0.2).rotateZ(wSide * -0.28).scale(wSide * 2.6, 1.3, 0.7);
          r.draw('wing', '#fff6de', { alpha, emissive: 0.84 });
          s.pop();
        }
      }
      s.pop();
      s.pop();
    }
  } else if (motif === 'moon') {
    s.push().translate(0, -6.5, 0).scale(24, 3.2, 14);
    r.draw('softBox', '#1a2d66', { alpha, roughness: 0.46, rim: 0.45 });
    s.pop();
    s.push().translate(0, -6.2, 0).rotateX(Math.PI * 0.5).scale(18, 12, 1.4);
    r.draw('ringedDisc', '#a8d4ff', { alpha: alpha * 0.66, emissive: 0.78, aniso: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, -4.5, 0).rotateX(Math.PI / 2).scale(16, 14, 15);
    r.draw('arch', '#2c4a9e', { alpha, roughness: 0.42, rim: 0.52 });
    s.pop();
    s.push().translate(0, 11.4, 2.2).scale(2.4, 2.4, 2.4);
    r.draw('bellDome', '#f4d084', { alpha, roughness: 0.18, emissive: 0.48 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.8, 10.6, 2.2).rotateZ(side * -0.28).scale(side * 4.4, 2.2, 1.2);
      r.draw('wing', '#fff6e0', { alpha, roughness: 0.24, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(1.5, 5.8, 1.4).rotateZ(0.35).scale(9.6, 9.6, 4.6);
    r.draw('crescent3d', accent, { alpha, emissive: 0.82, roughness: 0.18, aniso: 0.75 });
    s.pop();
    s.push().translate(-5.8, 7.5, 2.2).scale(2.8);
    r.draw('star3d', '#fff0be', { alpha, emissive: 0.85 });
    s.pop();
    // Miniature brass moon-mirror reflecting light on stage apron
    s.push().translate(-7.8, -2.6, 4.6).rotateY(0.38).rotateZ(-0.22);
    s.push().rotateX(Math.PI / 2).scale(3.6, 0.9, 3.6);
    r.draw('torus', '#e2be7e', { alpha, roughness: 0.18 });
    s.pop();
    s.push().scale(2.9, 2.9, 0.7);
    r.draw('sphere', '#dff4ff', { alpha, emissive: 0.68, roughness: 0.1 });
    s.pop();
    s.pop();
    s.push().translate(0, -4.2, 5.8).rotateX(-0.3).scale(7.5, 4.5, 1.0);
    r.draw('softBox', '#f7e4be', { alpha, emissive: 0.25 });
    s.pop();
  } else if (motif === 'whale') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.5, -5.5, 0).rotateZ(side * -0.22).scale(13, 1.6, 10.5);
      r.draw('softBox', '#f4e7ce', { alpha, roughness: 0.48 });
      s.pop();
    }
    draw3DSegment(r, [0, -5.2, 5.0], [2.4, -8.5, 9.2], 0.95, '#d66874', { alpha, roughness: 0.4 }, 'hairLock');
    s.push().translate(0, 4.5, 0).rotateZ(Math.sin(t * 2) * 0.08);
    s.push().scale(13.8, 8.2, 9.2);
    r.draw('sphere', '#7eb4cc', { alpha, roughness: 0.38, subsurface: 0.38, rim: 0.5 });
    s.pop();
    s.push().translate(-4.6, 8.8, 1.8).scale(2.1, 2.1, 2.1);
    r.draw('bellDome', '#d6f8ff', { alpha, roughness: 0.16, emissive: 0.62 });
    s.pop();
    s.push().translate(-4.6, 10.6, 1.8).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ffeab4', { alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const [fx, fy, fz] of [[-4.2, 2.2, 8.6], [1.4, 3.6, 8.2], [5.8, 1.4, 7.2]]) {
      s.push().translate(fx, fy, fz).scale(0.85);
      r.draw('lowSphere', '#d8ecff', { alpha, emissive: 0.88 });
      s.pop();
    }
    s.push().translate(-1.5, -2.4, 1.2).scale(10.5, 5.2, 7.2);
    r.draw('sphere', '#fff6ea', { alpha, roughness: 0.46 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(13.2, 2.6, side * 3.8).rotateY(side * 0.35).rotateZ(0.4).scale(5.2, 1.8, 4.2);
      r.draw('wing', '#9ecfe2', { alpha, roughness: 0.38 });
      s.pop();
    }
    s.pop();
  } else if (motif === 'clock') {
    s.push().translate(0, 13.8, 0).scale(4.2, 4.2, 3.2);
    r.draw('thinTorus', '#edd296', { alpha, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 11.4, 0).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f5d488', { alpha, roughness: 0.16, emissive: 0.42 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.2, 12.2, 0.4).rotateZ(side * -0.26).scale(side * 3.8, 2.0, 1.1);
      r.draw('wing', '#fff0c2', { alpha, roughness: 0.22, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(0, 10.6, 0).scale(1.8, 2.6, 1.8);
    r.draw('cylinder', '#e4c486', { alpha, roughness: 0.2 });
    s.pop();
    s.push().translate(0, 2.2, 0).rotateX(Math.PI / 2).scale(13.2, 4.6, 13.2);
    r.draw('cylinder', '#dfb97a', { alpha, roughness: 0.2, rim: 0.55 });
    s.pop();
    s.push().translate(0, 2.2, 2.4).scale(10.8, 10.8, 1.2);
    r.draw('sphere', '#f9eed6', { alpha, roughness: 0.36 });
    s.pop();
    const ang = reduced ? 0.8 : t * 0.9;
    s.push().translate(-2.8, 0.4, 3.25).rotateZ(-ang * 1.4).scale(3.6, 3.6, 0.8);
    r.draw('gear3d', '#dfb978', { alpha, roughness: 0.2, emissive: 0.28 });
    s.pop();
    for (let hIdx = 0; hIdx < 4; hIdx++) {
      const ha = (hIdx / 4) * TAU;
      s.push().translate(Math.cos(ha) * 8.2, 2.2 + Math.sin(ha) * 8.2, 3.45).scale(0.95);
      r.draw('lowSphere', '#b98b52', { alpha, roughness: 0.28 });
      s.pop();
    }
    draw3DSegment(r, [0, 2.2, 3.4], [Math.sin(ang) * 6.8, 2.2 + Math.cos(ang) * 6.8, 3.5], 0.85, '#1d357a', { alpha, roughness: 0.3 });
    draw3DSegment(r, [0, 2.2, 3.4], [4.4, 0.2, 3.5], 1.05, '#d82e54', { alpha, roughness: 0.3 });
    const clockChoice = scene.clockEcho?.choice;
    if (clockChoice === 'release' || clockChoice === 'hold') {
      const cBob = reduced ? 0 : Math.sin(t * 2.2) * 1.1;
      if (clockChoice === 'release') {
        s.push().translate(10.2, 9.8 + cBob, 4.0).rotateZ(0.18);
        s.push().scale(6.8, 3.0, 4.0);
        r.draw('boatHull', '#9ed0ff', { alpha, roughness: 0.28, emissive: 0.72 });
        s.pop();
        for (const bSide of [-1, 1]) {
          s.push().translate(0, 1.1, bSide * 2.6).rotateX(bSide * 0.34).scale(2.6, 1.0, 1.4);
          r.draw('wing', '#e6f2ff', { alpha, emissive: 0.84 });
          s.pop();
        }
        s.push().translate(-1.2, 2.8, 0).scale(1.35);
        r.draw('star3d', '#ffd86b', { alpha, emissive: 0.92 });
        s.pop();
        s.pop();
      } else {
        s.push().translate(-10.0, 8.6 + cBob, 3.8);
        s.push().scale(6.8, 5.6, 1.2);
        r.draw('softBox', '#fffaf0', { alpha, roughness: 0.26, emissive: 0.66 });
        s.pop();
        s.push().translate(0, 3.6, 0.3).scale(1.5, 1.2, 1.5);
        r.draw('bellDome', '#ffd86b', { alpha, emissive: 0.84 });
        s.pop();
        s.push().translate(0, 5.4, 0.4).scale(1.4);
        r.draw('star3d', '#fff6d6', { alpha, emissive: 0.95 });
        s.pop();
        s.pop();
      }
    }
  } else if (motif === 'dawn') {
    s.push().translate(5.5, 8.5, -4.6).scale(15.2, 15.2, 1.8);
    r.draw('ringedDisc', '#ffeab4', { alpha: alpha * 0.72, emissive: 0.92, aniso: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(5.5, 8.5, -4).scale(10.5, 10.5, 4.5);
    r.draw('sphere', '#ffdf9a', { alpha, emissive: 0.88, roughness: 0.15 });
    s.pop();
    s.push().translate(-4.5, -1.5, 1.5).scale(13, 11, 9.5);
    r.draw('softBox', '#fffbf2', { alpha, roughness: 0.34, emissive: 0.36, rim: 0.78 });
    s.pop();
    s.push().translate(-4.5, 6.2, 1.5).scale(15.5, 6.8, 11.2);
    r.draw('cone', '#ff2e55', { alpha, roughness: 0.32, emissive: 0.38, rim: 0.75 });
    s.pop();
    s.push().translate(-4.5, 10.6, 2.2).scale(2.2, 2.2, 2.2);
    r.draw('bellDome', '#f6d486', { alpha, roughness: 0.18, emissive: 0.52 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(-4.5 + side * 4.8, 10.2, 2.2).rotateZ(side * -0.28).scale(side * 3.9, 2.0, 1.1);
      r.draw('wing', '#ffecc0', { alpha, roughness: 0.22, emissive: 0.54 });
      s.pop();
    }
    s.push().translate(7.5, -1.2, 5.2).rotateZ(-0.22);
    s.push().scale(9.5, 6.2, 1.4);
    r.draw('softBox', '#fff1d4', { alpha, emissive: 0.35 });
    s.pop();
    s.push().translate(0, -0.4, 0.9).scale(1.6, 1.6, 0.65);
    r.draw('lowSphere', '#ff3860', { alpha, roughness: 0.26, emissive: 0.42 });
    s.pop();
    s.push().translate(2.8, 1.4, 0.92).scale(1.15);
    r.draw('star3d', '#ffe394', { alpha, emissive: 0.78 });
    s.pop();
    s.pop();
    const pdPhase = scene.postDelivery?.phase;
    if (pdPhase && pdPhase !== 'idle') {
      const dBob = reduced ? 0 : Math.sin(t * 2.8) * 1.3;
      s.push().translate(2.2, 15.6 + dBob, 4.2).rotateZ(reduced ? 0.1 : Math.sin(t * 2.0) * 0.1);
      s.push().rotateX(Math.PI * 0.46).rotateZ(reduced ? 0.2 : t * 1.4).scale(10.8, 10.8, 0.9);
      r.draw('thinTorus', '#ffd86b', { alpha: alpha * 0.88, emissive: 0.90, depthWrite: false });
      s.pop();
      s.push().scale(7.4, 5.0, 1.2);
      r.draw('softBox', '#fffaf0', { alpha, roughness: 0.22, emissive: 0.74 });
      s.pop();
      s.push().translate(0, -0.2, 0.75).rotateX(Math.PI * 0.5).scale(1.5, 0.6, 1.5);
      r.draw('cylinder', '#ff3860', { alpha, roughness: 0.20, emissive: 0.78 });
      s.pop();
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 5.2, 1.0, 0.2).rotateZ(wSide * -0.28).scale(wSide * 3.2, 1.6, 0.8);
        r.draw('wing', '#fff6de', { alpha, emissive: 0.86 });
        s.pop();
      }
      s.push().translate(0, 4.2, 0.6).scale(1.65);
      r.draw('star3d', '#ffd86b', { alpha, emissive: 0.96 });
      s.pop();
      s.pop();
    }
  } else if (motif === 'pumpkin') {
    for (let k = 0; k < 3; k++) {
      s.push().translate(0, 1.5, 0).rotateY((k * Math.PI) / 3).scale(12.2, 9.6, 8.8);
      r.draw('sphere', '#ec9e58', { alpha, roughness: 0.44, subsurface: 0.35 });
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.6, 3.2, 0).rotateZ(side * -0.32).scale(side * 4.8, 2.4, 1.2);
      r.draw('wing', '#8ec8ff', { alpha, roughness: 0.28, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(0, 9.8, 0).rotateZ(-0.14);
    s.push().scale(14, 1.8, 14);
    r.draw('cylinder', '#1e3888', { alpha, roughness: 0.44 });
    s.pop();
    s.push().translate(0, 6.8, 0).scale(8.2, 12.5, 8.2);
    r.draw('cone', '#2c52b4', { alpha, roughness: 0.42 });
    s.pop();
    s.push().translate(2.4, 12.2, 1.2).scale(2.1, 2.1, 2.1);
    r.draw('bellDome', '#f4d082', { alpha, roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.pop();
    for (const sx of [-3.8, 3.8]) {
      s.push().translate(sx, 2.8, 9.2).scale(2.1, 2.4, 1.2);
      r.draw('cone', '#ffe8a2', { alpha, emissive: 0.92 });
      s.pop();
    }
  } else if (motif === 'table') {
    s.push().translate(0, -2.5, 0).scale(24, 2.8, 13);
    r.draw('softBox', '#ee9e52', { alpha, roughness: 0.38, emissive: 0.24 });
    s.pop();
    s.push().translate(-2, 3.2, 0).scale(7.5, 5.8, 7.5);
    r.draw('sphere', '#fffaf0', { alpha, roughness: 0.28, emissive: 0.28 });
    s.pop();
    s.push().translate(-2, 7.2, 0).scale(2.2, 2.2, 2.2);
    r.draw('bellDome', '#f2cf7e', { alpha, roughness: 0.18, emissive: 0.48 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(-2 + side * 6.8, 4.4, 0.8).rotateZ(side * -0.26).scale(side * 4.2, 2.1, 1.1);
      r.draw('wing', '#ffe4a4', { alpha, roughness: 0.24, emissive: 0.46 });
      s.pop();
    }
    s.push().translate(10.5, 2.5, 0).scale(5.5, 11, 5.5);
    r.draw('box', '#c9966b', { alpha, roughness: 0.48 });
    s.pop();
  } else if (motif === 'bell') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.6, 1.8, 0).rotateZ(side * -0.26);
      s.push().scale(7.4, 10.8, 7.4);
      r.draw('bellDome', '#efd08c', { alpha, roughness: 0.18, rim: 0.62, aniso: 0.75 });
      s.pop();
      s.push().translate(0, -5.2, 0).scale(1.85);
      r.draw('sphere', '#fff0be', { alpha, emissive: 0.65, roughness: 0.15 });
      s.pop();
      s.pop();
    }
    s.push().translate(0, 10.2, 2.6).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe69c', { alpha, roughness: 0.18, emissive: 0.62 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 7.8, 8.6, 2.0).rotateZ(side * -0.28).scale(side * 4.4, 2.2, 1.1);
      r.draw('wing', '#fff6e4', { alpha, roughness: 0.22, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(0, 8.2, 2.2).scale(5.2, 3.4, 3.2);
    r.draw('torus', '#d65564', { alpha, roughness: 0.38 });
    s.pop();
    s.push().translate(0, 2.4, 3.2).scale(3.6, 9.2, 2.2);
    r.draw('twistedRibbon', '#e86878', { alpha: alpha * 0.9, emissive: 0.32, roughness: 0.32 });
    s.pop();
  } else if (motif === 'firework') {
    s.push().translate(0, -2.5, 0).rotateX(Math.PI / 2).scale(11, 2.8, 11);
    r.draw('torus', '#dec07c', { alpha, roughness: 0.24 });
    s.pop();
    s.push().translate(0, 1.8, 0).scale(2.6, 2.4, 2.6);
    r.draw('bellDome', '#f5d486', { alpha, roughness: 0.18, emissive: 0.56 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.4, 2.4, 0.8).rotateZ(side * -0.28).scale(side * 4.2, 2.1, 1.1);
      r.draw('wing', '#ffeab4', { alpha, roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
    for (const [fx, fy, fz, col] of [[0, 9.5, 0, '#ffe49c'], [-8.5, 5.5, 2, '#b9c6fa'], [8.5, 6.2, -2, '#ff7a9e']]) {
      s.push().translate(fx, fy, fz).rotateZ(t * 1.4).scale(4.6);
      r.draw('star3d', col, { alpha, emissive: 0.85 });
      s.pop();
    }
  } else if (motif === 'nian') {
    s.push().translate(0, 1.5, 0).rotateX(Math.PI / 2).scale(10.5, 9.5, 10.5);
    r.draw('cylinder', '#c8525e', { alpha, roughness: 0.4, rim: 0.45 });
    s.pop();
    s.push().translate(0, 1.5, 4.9).scale(9.2, 9.2, 1.2);
    r.draw('sphere', '#f5e4be', { alpha, roughness: 0.42 });
    s.pop();
    s.push().translate(0, 2.0, 5.8).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe496', { alpha, roughness: 0.18, emissive: 0.64 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.5, 10.5, 0).rotateZ(side * -0.35).scale(2.8, 7.2, 2.8);
      r.draw('cone', '#f2cf7e', { alpha, roughness: 0.26, emissive: 0.25 });
      s.pop();
      s.push().translate(side * 10.8, 2.8, 1.2).rotateZ(side * -0.30).scale(side * 4.2, 2.2, 1.1);
      r.draw('wing', '#ffdfa2', { alpha, roughness: 0.22, emissive: 0.54 });
      s.pop();
    }
  } else if (motif === 'rabbit') {
    s.push().translate(0, 0.5, 0).scale(10.5, 9.5, 11.5);
    r.draw('sphere', '#fff3d6', { alpha, emissive: 0.62, roughness: 0.3 });
    s.pop();
    s.push().translate(0, 5.6, 9.8).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.0);
    r.draw('crescent3d', '#ffe69e', { alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, -5.2, 9.6).scale(2.2, 2.0, 2.2);
    r.draw('bellDome', '#f5d284', { alpha, roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.2, 10.8, 1).rotateZ(side * -0.15).scale(2.6, 8.2, 2.0);
      r.draw('sphere', '#fae8cf', { alpha, emissive: 0.45 });
      s.pop();
      s.push().translate(side * 10.6, 1.6, 0.8).rotateZ(side * -0.28).scale(side * 4.2, 2.1, 1.1);
      r.draw('wing', '#fff6e0', { alpha, roughness: 0.22, emissive: 0.56 });
      s.pop();
    }
  } else if (motif === 'heart') {
    s.push().translate(0, 3.2, 0).scale(9.2, 9.2, 9.2);
    r.draw('heart3d', '#ee9eb8', { alpha, emissive: 0.38, roughness: 0.28, subsurface: 0.5 });
    s.pop();
    s.push().translate(0, 10.6, 1.2).scale(2.2, 2.2, 2.2);
    r.draw('bellDome', '#f6d68a', { alpha, roughness: 0.18, emissive: 0.56 });
    s.pop();
    s.push().translate(0, 12.4, 1.4).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.1);
    r.draw('crescent3d', '#ffe8a4', { alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 10.5, 4.2, -1).rotateZ(side * -0.35).scale(6.5, 3.8, 2.5);
      r.draw('wing', '#f7e9f0', { alpha, roughness: 0.35 });
      s.pop();
    }
  } else if (motif === 'boat') {
    s.push().translate(0, -1.5, 0).scale(16.5, 7.5, 10.5);
    r.draw('boatHull', '#c87c4a', { alpha, roughness: 0.42, rim: 0.45 });
    s.pop();
    s.push().translate(0, 3.8, 0).scale(6.2, 7.2, 6.2);
    r.draw('cone', '#e8b45a', { alpha, roughness: 0.42 });
    s.pop();
    s.push().translate(-15.5, 4.2, 0).scale(4.2, 5.2, 3.8);
    r.draw('sphere', '#ffd686', { alpha, roughness: 0.30 });
    s.pop();
    s.push().translate(-17.8, 1.2, 0).scale(2.0, 2.0, 2.0);
    r.draw('bellDome', '#f5d282', { alpha, roughness: 0.18, emissive: 0.54 });
    s.pop();
  } else if (motif === 'bridge') {
    s.push().translate(0, -3.5, 0).scale(16.5, 12.5, 8.5);
    r.draw('arch', '#b8b6ee', { alpha, emissive: 0.35, roughness: 0.32 });
    s.pop();
    s.push().translate(0, 9.6, 2.2).scale(2.2, 2.2, 2.2);
    r.draw('bellDome', '#f4d48c', { alpha, roughness: 0.18, emissive: 0.56 });
    s.pop();
    s.push().translate(0, 11.4, 2.4).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe8a6', { alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 1.5, -2.2).rotateZ(Math.PI * 0.5).scale(4.2, 24.5, 2.6);
    r.draw('twistedRibbon', '#a8e8f8', { alpha: alpha * 0.72, emissive: 0.82, aniso: 0.95, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.5, 9.2, 1.5).scale(3.6);
      r.draw('star3d', '#ffe6a8', { alpha, emissive: 0.88 });
      s.pop();
      s.push().translate(side * 10.2, 7.6, 1.8).rotateZ(side * -0.28).scale(side * 4.2, 2.1, 1.1);
      r.draw('wing', '#e8f0ff', { alpha, roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
  } else {
    s.push().translate(0, -1.5, 0).scale(12.5, 6.8, 12.5);
    r.draw('cylinder', '#dfac6c', { alpha, roughness: 0.4, rim: 0.45 });
    s.pop();
    s.push().translate(0, 2.2, 0).scale(10.2, 1.8, 10.2);
    r.draw('cylinder', '#f4cd8e', { alpha, roughness: 0.35 });
    s.pop();
    s.push().translate(0, 5.2, 0).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f5d282', { alpha, roughness: 0.18, emissive: 0.52 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.6, 3.6, 0.8).rotateZ(side * -0.28).scale(side * 4.2, 2.1, 1.1);
      r.draw('wing', '#ffeab4', { alpha, roughness: 0.22, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(5.5, 9.8, -3).scale(6.8, 6.8, 3.5);
    r.draw('sphere', '#fff0be', { alpha, emissive: 0.82 });
    s.pop();
  }

  s.pop();
  s.pop();
}

/** Draw all 11 3D Festive Hats on Ashi's head! */
/** 根据当前穿戴的节庆或星光装扮在阿拾头盖骨顶盖上绘制专属 3D 礼帽。 */
function draw3DAshiHat(r, outfit, clothMat, time, reduced) {
  const s = r.stack;
  const t = reduced ? 0 : time;
  if (!outfit || outfit === 'auto' || outfit === 'everyday') {
    // v134.0.0: Sculpted Snow-Ivory & Crimson-Scarlet Dawn-Postman Peaked Cap + Winged Gold Mail-Badge!
    s.push().translate(0, 16.8, -0.4).rotateX(-0.10);
    // Crimson-scarlet postman cap band
    s.push().translate(0, 0.6, 0.4).scale(16.2, 3.2, 15.8);
    r.draw('cylinder', '#ff2e55', { alpha: clothMat.alpha, roughness: 0.28, emissive: 0.46, rim: 0.85, rimColor: '#ffffff' });
    s.pop();
    // Puffed snow-ivory postman crown
    s.push().translate(0, 4.6, -0.4).rotateX(-0.08).scale(18.2, 6.2, 17.8);
    r.draw('sphere', '#fffbf2', { alpha: clothMat.alpha, roughness: 0.30, emissive: 0.50, rim: 0.92, rimColor: '#ffffff' });
    s.pop();
    // Sunlit-gold crown piping & top button
    s.push().translate(0, 2.2, 0.4).scale(16.5, 1.1, 16.1);
    r.draw('torus', '#ffd84d', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 9.8, -0.8).scale(2.4, 1.4, 2.4);
    r.draw('lowSphere', '#ffd84d', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.72 });
    s.pop();
    // Forward peaked visor with gold trim
    s.push().translate(0, -0.6, 12.6).rotateX(0.22).scale(13.6, 1.35, 7.6);
    r.draw('cylinder', '#1e2e62', { alpha: clothMat.alpha, roughness: 0.22, emissive: 0.22, rim: 0.75, rimColor: '#ffd84d' });
    s.pop();
    s.push().translate(0, -0.5, 13.2).rotateX(0.22).scale(14.1, 0.75, 7.9);
    r.draw('torus', '#ffd84d', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.74 });
    s.pop();
    // Front Winged Brass Mail-Badge
    s.push().translate(0, 2.6, 15.8).rotateX(0.06);
    s.push().scale(1.85, 1.55, 1.25);
    r.draw('bellDome', '#ffd86b', { alpha: clothMat.alpha, roughness: 0.16, emissive: 0.78 });
    s.pop();
    s.push().translate(0, 1.55, 0.4).rotateZ(t * 1.8).scale(1.85);
    r.draw('star3d', '#fff8de', { alpha: clothMat.alpha, emissive: 0.96 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 2.8, 0.4, 0.1).rotateZ(bSide * -0.22).scale(bSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#fff4cc', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.76 });
      s.pop();
    }
    s.pop();
    s.pop();
    return;
  }

  if (outfit === 'halloween') {
    s.push().translate(0, 18.2, 0).rotateZ(-0.12);
    s.push().scale(20.5, 2.2, 20.5);
    r.draw('cylinder', '#1c3480', clothMat);
    s.pop();
    s.push().translate(0, 2.5, 0).scale(12.2, 2.6, 12.2);
    r.draw('torus', '#ffd86b', { ...clothMat, roughness: 0.24 });
    s.pop();
    s.push().translate(0.8, 10.2, -0.8).rotateZ(-0.14).scale(11.5, 18.5, 11.5);
    r.draw('cone', '#2a4ca8', clothMat);
    s.pop();
    s.push().translate(2.6, 19.2, -1.2).rotateY(t * 2.2).scale(2.35);
    r.draw('star3d', '#ffe394', { alpha: clothMat.alpha, emissive: 0.85 });
    s.pop();
    s.push().translate(2.4, 17.2, -1.2).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(0, 2.9, 11.9).rotateZ(0.35).scale(2.9, 2.9, 1.1);
    r.draw('crescent3d', '#ffe394', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.48 });
    s.pop();
    for (const hSide of [-1, 1]) {
      s.push().translate(hSide * 3.4, 3.2, 11.6).rotateZ(hSide * -0.28).scale(hSide * 2.4, 1.2, 0.8);
      r.draw('wing', '#f5c982', { alpha: clothMat.alpha, roughness: 0.22, emissive: 0.46 });
      s.pop();
    }
    s.push().translate(-7.5, 1.2, -8.5).rotateX(0.48).scale(1.6, 7.2, 1.2);
    r.draw('twistedRibbon', '#e4af75', { alpha: clothMat.alpha, roughness: 0.32, emissive: 0.22 });
    s.pop();
    s.pop();
  } else if (outfit === 'christmas') {
    s.push().translate(0, 17.2, 0).scale(15.8, 4.0, 15.8);
    r.draw('torus', '#f7f1e6', clothMat);
    s.pop();
    // Festive Holly Leaves & Ruby Berries on Santa Hat Brim
    s.push().translate(-8.2, 18.4, 13.2).rotateY(-0.45).rotateZ(0.28);
    s.push().translate(0, 1.1, 0.4).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.85);
    r.draw('crescent3d', '#ffe69c', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(-1.8, 0.4, 0).rotateZ(0.4).scale(3.0, 1.4, 1.4);
    r.draw('wing', '#ffe498', clothMat);
    s.pop();
    s.push().translate(1.8, 0.4, 0).rotateZ(-0.4).scale(-3.0, 1.4, 1.4);
    r.draw('wing', '#ffe498', clothMat);
    s.pop();
    for (const bx of [-0.6, 0.7]) {
      s.push().translate(bx, -0.2, 0.8).scale(0.95);
      r.draw('lowSphere', '#df4856', { alpha: clothMat.alpha, emissive: 0.35 });
      s.pop();
    }
    s.pop();
    s.push().translate(1.8, 24.8, -1.2).rotateZ(-0.24).scale(12.2, 14.8, 12.2);
    r.draw('cone', '#c94c58', clothMat);
    s.pop();
    s.push().translate(6.2, 30.8, -2.0).scale(3.9);
    r.draw('sphere', '#fff8ee', clothMat);
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(8.4 + cSide * 2.4, 29.4, -1.0).rotateZ(cSide * -0.26).scale(cSide * 2.2, 1.2, 0.85);
      r.draw('wing', '#fff8ee', { alpha: clothMat.alpha, roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(8.4, 28.6, -1.2).rotateZ(Math.sin(t * 3.5) * 0.16).scale(2.1, 2.2, 2.1);
    r.draw('bellDome', '#f6d278', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.36 });
    s.pop();
  } else if (outfit === 'thanksgiving') {
    s.push().translate(0, 17.8, 0);
    s.push().scale(20.0, 2.0, 20.0);
    r.draw('cylinder', '#b99964', clothMat);
    s.pop();
    s.push().translate(0, 6.5, 0).scale(13.2, 11.5, 13.2);
    r.draw('taperCyl', '#c7a673', clothMat);
    s.pop();
    s.push().translate(0, 2.2, 0).scale(13.6, 3.0, 13.6);
    r.draw('cylinder', '#7d645b', clothMat);
    s.pop();
    s.push().translate(0, 2.5, 13.6).rotateZ(Math.PI * 0.5).scale(3.0, 3.0, 1.0);
    r.draw('crescent3d', '#ffe69c', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.72 });
    s.pop();
    for (const tSide of [-1, 1]) {
      s.push().translate(tSide * 10.5, 5.5, 6.5).rotateZ(tSide * -0.4).scale(tSide * 4.5, 2.4, 2.2);
      r.draw('wing', '#de865c', clothMat);
      s.pop();
    }
    s.push().translate(8.2, 3.6, 8.8);
    s.push().translate(0, 1.1, 0).scale(1.9, 1.2, 1.9);
    r.draw('bellDome', '#7a5842', clothMat);
    s.pop();
    s.push().translate(-2.4, 0.8, 1.2).scale(1.45, 1.2, 1.45);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(0, 2.6, 0).scale(1.55);
    r.draw('star3d', '#fff2be', { alpha: clothMat.alpha, emissive: 0.84 });
    s.pop();
    s.push().scale(1.6, 2.0, 1.6);
    r.draw('sphere', '#df9e58', { ...clothMat, roughness: 0.30 });
    s.pop();
    s.pop();
    s.pop();
  } else if (outfit === 'newyear') {
    s.push().translate(0.8, 24.5, 0).rotateZ(-0.08);
    s.push().scale(10.5, 16.5, 10.5);
    r.draw('cone', '#5e73a3', clothMat);
    s.pop();
    s.push().translate(0, -6.5, 0).scale(11.0, 2.8, 11.0);
    r.draw('torus', '#e5c07b', { ...clothMat, roughness: 0.25 });
    s.pop();
    s.push().translate(0, -5.2, 10.6).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
    r.draw('crescent3d', '#ffe69c', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 6.8, 0).scale(2.4, 1.9, 2.4);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.56 });
    s.pop();
    for (const nSide of [-1, 1]) {
      s.push().translate(nSide * 3.2, 8.6, 0).rotateZ(nSide * -0.24).scale(nSide * 2.5, 1.35, 0.9);
      r.draw('wing', '#fff6de', { alpha: clothMat.alpha, roughness: 0.20, emissive: 0.66 });
      s.pop();
    }
    s.push().translate(0, 9.2, 0).rotateZ(t * 1.5).scale(3.8);
    r.draw('star3d', '#ffe39e', { alpha: clothMat.alpha, emissive: 0.82 });
    s.pop();
    s.push().translate(-5.5, 2.5, -5.5).rotateZ(0.35).scale(1.6, 8.2, 1.2);
    r.draw('twistedRibbon', '#ffe39e', { alpha: clothMat.alpha * 0.86, emissive: 0.55, depthWrite: false });
    s.pop();
    s.pop();
  } else if (outfit === 'spring') {
    s.push().translate(0, 16.5, 0.5).scale(16.2, 3.6, 15.8);
    r.draw('torus', '#c44d5c', clothMat);
    s.pop();
    s.push().translate(0, 18.6, 14.6).rotateZ(Math.PI * 0.5).scale(3.0, 3.0, 1.0);
    r.draw('crescent3d', '#ffe8a2', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.74 });
    s.pop();
    for (const sSide of [-1, 1]) {
      s.push().translate(sSide * 3.8, 17.8, 14.4).rotateZ(sSide * -0.25).scale(sSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#ffeab4', { alpha: clothMat.alpha, roughness: 0.20, emissive: 0.64 });
      s.pop();
    }
    s.push().translate(0, 17.5, 14.8).scale(3.6);
    r.draw('star3d', '#f5d68a', { alpha: clothMat.alpha, emissive: 0.55 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 11.5, 23.2, 1.5).rotateZ(side * -0.28).scale(3.4, 9.5, 3.4);
      r.draw('cone', '#edd08d', { ...clothMat, roughness: 0.28 });
      s.pop();
      s.push().translate(side * 13.8, 16.2, -2.2).scale(1.9, 1.5, 1.9);
      r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.52 });
      s.pop();
      s.push().translate(side * 14.2, 12.5, -2.5).rotateZ(side * 0.22).scale(1.3, 6.8, 1.1);
      r.draw('twistedRibbon', '#e85866', { alpha: clothMat.alpha, emissive: 0.35 });
      s.pop();
    }
  } else if (outfit === 'lantern') {
    s.push().translate(0, 17.2, 0).scale(15.6, 3.4, 15.4);
    r.draw('torus', '#d9486a', clothMat);
    s.pop();
    s.push().translate(0, 19.6, 12.3).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 0.95);
    r.draw('crescent3d', '#ffe69c', { alpha: clothMat.alpha, roughness: 0.16, emissive: 0.72 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 3.6, 20.2, 12.1).rotateZ(lSide * -0.26).scale(lSide * 2.6, 1.3, 0.85);
      r.draw('wing', '#ffeab4', { alpha: clothMat.alpha, roughness: 0.20, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(0, 20.5, 12.5).scale(3.4);
    r.draw('star3d', '#ffe09c', { alpha: clothMat.alpha, emissive: 0.65 });
    s.pop();
    for (const side of [-1, 1]) {
      const sway = Math.sin(t * 3 + side) * 0.8;
      s.push().translate(side * 16.8 + sway, 10.2, 4.5);
      s.push().translate(0, 2.6, 0).scale(2.6, 1.4, 2.6);
      r.draw('bellDome', '#ecc478', { alpha: clothMat.alpha, roughness: 0.20, emissive: 0.30 });
      s.pop();
      s.push().scale(2.8, 3.8, 2.8);
      r.draw('sphere', '#f7be86', { alpha: clothMat.alpha, emissive: 0.72 });
      s.pop();
      s.push().translate(0, -4.2, 0).scale(0.95, 3.6, 0.95);
      r.draw('twistedRibbon', '#e86878', { alpha: clothMat.alpha, emissive: 0.35 });
      s.pop();
      s.pop();
    }
  } else if (outfit === 'valentine') {
    s.push().translate(1.5, 18.2, 0.5).rotateZ(-0.12).scale(15.2, 4.2, 14.8);
    r.draw('sphere', '#ff7a9e', clothMat);
    s.pop();
    s.push().translate(7.5, 21.0, 10.5).rotateY(0.35);
    s.push().translate(0, -1.2, -0.3).rotateZ(Math.PI * 0.5).scale(3.6, 3.6, 1.1);
    r.draw('crescent3d', '#ffe69c', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const vSide of [-1, 1]) {
      s.push().translate(vSide * 3.8, 0.8, -0.2).rotateZ(vSide * 0.25).scale(vSide * 2.6, 1.4, 0.9);
      r.draw('wing', '#fff6de', { alpha: clothMat.alpha, roughness: 0.20, emissive: 0.62 });
      s.pop();
    }
    s.push().scale(4.2);
    r.draw('heart3d', '#f28ca8', { alpha: clothMat.alpha, emissive: 0.42, roughness: 0.28 });
    s.pop();
    s.push().translate(0, -2.6, 0.4).scale(1.55, 1.25, 1.55);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.64 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 2.4, -3.5, -0.4).rotateZ(side * 0.28).scale(1.2, 5.2, 0.9);
      r.draw('twistedRibbon', '#f7ccd8', { ...clothMat, emissive: 0.25 });
      s.pop();
    }
    s.pop();
  } else if (outfit === 'dragonboat') {
    s.push().translate(0, 21.8, 0);
    s.push().scale(23.5, 11.5, 23.5);
    r.draw('cone', '#e8be6e', { ...clothMat, roughness: 0.52 });
    s.pop();
    s.push().translate(0, 6.2, 0).scale(2.8, 2.4, 2.8);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(0, -5.2, 0).scale(23.8, 1.8, 23.8);
    r.draw('torus', '#fff0be', clothMat);
    s.pop();
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 14.5, -2.5, 8.5).rotateZ(dSide * -0.42).scale(dSide * 5.4, 2.4, 2.2);
      r.draw('wing', '#ff8896', clothMat);
      s.pop();
    }
    s.push().translate(16.5, -6.8, 8.8).scale(1.2, 5.6, 1.0);
    r.draw('twistedRibbon', '#9ed8ff', { alpha: clothMat.alpha, emissive: 0.42 });
    s.pop();
    s.pop();
  } else if (outfit === 'qixi') {
    s.push().translate(0, 17.5, 1.2).rotateX(-0.15).scale(15.4, 2.6, 15.0);
    r.draw('torus', '#c7b5e6', { ...clothMat, roughness: 0.28 });
    s.pop();
    s.push().translate(-5.8, 21.2, 11.6).rotateZ(0.38).scale(3.6, 3.6, 1.2);
    r.draw('crescent3d', '#fff0be', { alpha: clothMat.alpha, emissive: 0.82, roughness: 0.16 });
    s.pop();
    s.push().translate(6.5, 21.5, 11.8).rotateY(0.3).scale(4.2);
    r.draw('star3d', '#ffe3a4', { alpha: clothMat.alpha, emissive: 0.8 });
    s.pop();
    s.push().translate(9.5, 13.5, -5.5).rotateX(0.45).scale(1.6, 8.2, 1.2);
    r.draw('twistedRibbon', '#a8e4ff', { alpha: clothMat.alpha * 0.82, emissive: 0.65, depthWrite: false });
    s.pop();
  } else if (outfit === 'midautumn') {
    s.push().translate(0, 16.8, 0.5).scale(15.6, 3.0, 15.2);
    r.draw('torus', '#6b84c8', clothMat);
    s.pop();
    s.push().translate(0, 18.8, 14.2).rotateZ(0.35).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe69e', { alpha: clothMat.alpha, emissive: 0.82, roughness: 0.16 });
    s.pop();
    s.push().translate(0, 17.2, 14.5).scale(1.85, 1.55, 1.85);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.56 });
    s.pop();
    s.push().translate(2.2, 19.6, 14.4).scale(1.85);
    r.draw('star3d', '#fff4c8', { alpha: clothMat.alpha, emissive: 0.86 });
    s.pop();
    for (const side of [-1, 1]) {
      const wiggle = Math.sin(t * 2.4 + side) * 0.08;
      s.push().translate(side * 6.8, 26.8, 1.5).rotateZ(side * (-0.12 + wiggle));
      s.push().scale(3.6, 10.8, 2.4);
      r.draw('sphere', '#f2f0de', clothMat);
      s.pop();
      s.push().translate(0, -0.5, 1.1).scale(1.9, 7.2, 1.2);
      r.draw('sphere', '#dfb2b0', clothMat);
      s.pop();
      s.push().translate(side * 2.2, -6.2, 1.8).rotateZ(side * 0.28).scale(side * 2.6, 1.5, 0.9);
      r.draw('wing', '#ffe8a8', { alpha: clothMat.alpha, roughness: 0.22, emissive: 0.58 });
      s.pop();
      s.pop();
    }
  } else if (outfit === 'starlight') {
    s.push().translate(0, 18.0, 0.8).rotateX(-0.12);
    s.push().scale(14.8, 2.8, 14.5);
    r.draw('torus', '#e8ca82', { alpha: clothMat.alpha, roughness: 0.18, rim: 0.55 });
    s.pop();
    s.push().translate(0, 6.2, 0).rotateX(Math.PI * 0.5).rotateZ(t * 0.9).scale(12.5, 12.5, 1.4);
    r.draw('ringedDisc', '#ffeaa2', { alpha: clothMat.alpha * 0.56, emissive: 0.88, aniso: 0.95, depthWrite: false });
    s.pop();
    s.push().translate(0, 7.6, 12.2).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#ffe69c', { alpha: clothMat.alpha, roughness: 0.16, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 2.8, 12.4).scale(1.75, 1.4, 1.75);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(0, 6.4, 0).rotateX(Math.PI * 0.5).scale(13.6, 13.6, 1.1);
    r.draw('thinTorus', '#9ef6ff', { alpha: clothMat.alpha * 0.72, emissive: 0.88, depthWrite: false });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 11.8, 4.5, 6.2).rotateZ(wSide * -0.28).scale(wSide * 4.4, 2.2, 1.2);
      r.draw('wing', '#fff6e0', { alpha: clothMat.alpha, roughness: 0.20, emissive: 0.68 });
      s.pop();
      s.push().translate(wSide * 12.6, 2.4, 6.4).scale(1.25, 1.0, 1.25);
      r.draw('bellDome', '#ffd86b', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.72 });
      s.pop();
    }
    for (const [sx, sy, sz, sc] of [[0, 4.8, 12.2, 4.2], [-8.5, 3.2, 9.5, 2.8], [8.5, 3.2, 9.5, 2.8]]) {
      s.push().translate(sx, sy, sz).scale(sc);
      r.draw('star3d', '#fff0b8', { alpha: clothMat.alpha, emissive: 0.88 });
      s.pop();
    }
    s.pop();
  }
}

/**
 * Draw 3D Stereoscopic Ashi (阿拾) with contextual micro-expressions & interactive gestures.
 */
export function draw3DAshi(r, {
  body,
  presentation,
  motion,
  faceView,
  dress,
  outfit = null,
  capScene = null,
  capOpen = 0,
  time = 0,
  reducedMotion = false,
  yaw = 1.44,
  featherCharges = 0,
  opacity = 1,
  interaction = null,
  stageKey = null,
}) {
  if (!body || !presentation || !motion) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const Everyday = !outfit || outfit === 'everyday' || outfit === 'auto' || dress?.coat === '#3d6f9d' || dress?.coat === '#ff9438' || dress?.coat === '#fffbf2';
  const skinMat = { alpha: opacity, roughness: 0.53, subsurface: 0.48, emissive: 0.13, rim: 0.27, rimColor: '#ffe3c7' };
  const clothMat = { alpha: opacity, roughness: 0.66, subsurface: 0.22, emissive: 0.12, rim: 0.23, rimColor: '#a2c2e3' };
  const hairMat = { alpha: opacity, roughness: 0.58, subsurface: 0.16, emissive: 0.09, rim: 0.28, aniso: 0.48, rimColor: '#daa283' };

  const scaleY = clamp(finite(presentation.scaleY, 1), 0.72, 1.22);
  const hop = finite(presentation.hop, 0);
  const speed = clamp(finite(motion.speed, 0), 0, 1);
  const phase = finite(motion.phase, 0);
  const rise = clamp(finite(motion.rise, 0), 0, 1);
  const fall = clamp(finite(motion.fall, 0), 0, 1);
  const landing = clamp(finite(motion.landing, 0), 0, 1);
  const breathe = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.65;
  const followLag = reducedMotion ? 0 : Math.sin(phase - 0.68) * speed;

  // Contextual micro-expression & gesture drivers (purely read-only presentation)
  const nearFriend = Boolean(interaction?.nearFriend);
  const nearMystery = Boolean(interaction?.nearMystery);
  const soulBond = Boolean(interaction?.soulBond) || Boolean(faceView?.attentive);
  const cameraGlance = clamp(finite(interaction?.cameraGlance, 0), -1, 1);
  const isIdle = speed < 0.08 && Math.abs(rise) < 0.05 && Math.abs(fall) < 0.05 && landing < 0.05;
  const tiredSlump = faceView?.kind === 'tired' ? -0.9 : 0;

  s.push().translate(finite(body.x), -finite(body.y), 0);

  if (opacity > 0.1) {
    // v128.0.0: Dark-Velvet Contrast Moat + Warm Ivory-Gold Traveler Beacon + Jump/Soul Resonance Rings
    s.push().translate(0, 0.5, 0).scale(25.2, 0.55, 25.2);
    r.draw('cylinder', '#090e1c', { alpha: opacity * 0.56, roughness: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, 0.85, 0).rotateX(Math.PI * 0.5).rotateZ(t * 0.55).scale(22.5, 22.5, 1.2);
    r.draw('ringedDisc', '#fff0a8', { alpha: opacity * 0.48, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.15, 0).rotateX(Math.PI * 0.5).scale(24.8, 24.8, 1.55);
    r.draw('thinTorus', '#ffd878', { alpha: opacity * 0.78, emissive: 0.96, depthWrite: false });
    s.pop();
    if (rise > 0.16 && !reducedMotion) {
      const liftScale = 14 + rise * 14;
      s.push().translate(0, 3.5 + rise * 8, 0).rotateX(Math.PI * 0.5).rotateZ(t * 2.6).scale(liftScale, liftScale, 1.2);
      r.draw('thinTorus', '#fff4be', { alpha: opacity * rise * 0.72, emissive: 0.96, depthWrite: false });
      s.pop();
    }
    if (landing > 0.12 && !reducedMotion) {
      const landR = 22 + (1 - landing) * 14;
      s.push().translate(0, 1.6, 0).rotateX(Math.PI * 0.5).rotateZ(-t * 2.2).scale(landR, landR, 1.35);
      r.draw('thinTorus', '#ffe28a', { alpha: opacity * landing * 0.76, emissive: 0.96, depthWrite: false });
      s.pop();
    }
    if (soulBond) {
      s.push().translate(0, 34, -8.5).scale(19.5, 24.5, 1.1);
      r.draw('ringedDisc', '#ffeab2', { alpha: opacity * 0.28, emissive: 0.92, doubleSided: true, depthWrite: false });
      s.pop();
    }
    if (speed > 0.15 && !reducedMotion) {
      const walkDir = finite(body.face, 1) >= 0 ? 1 : -1;
      for (let si = 1; si <= 2; si++) {
        const sp = (t * 4.4 + si * 0.45) % 1;
        s.push().translate(-walkDir * (12 + si * 9 + sp * 7), 2.4 + sp * 6.5, (si === 1 ? -3 : 3)).rotateZ(t * 3.0 + si).scale((1.1 - sp * 0.4) * 2.1);
        r.draw('star3d', si === 1 ? '#ffe898' : '#ffb88c', { alpha: opacity * (1 - sp) * 0.76, emissive: 0.94, depthWrite: false });
        s.pop();
      }
    }
  }

  if (featherCharges > 0 && opacity > 0.1) {
    // Clean Starlight Feather-Talisman Plumes & Golden Breeze Halo (`轻羽护符`)
    s.push().translate(0, 26, 0).rotateX(Math.PI * 0.46).rotateZ(t * 0.9).scale(24.5, 24.5, 2.0);
    r.draw('thinTorus', '#a8dcff', { alpha: opacity * 0.56, emissive: 0.84, depthWrite: false });
    s.pop();
    const plumeCount = Math.max(2, Math.min(3, featherCharges + 1));
    for (let i = 0; i < plumeCount; i++) {
      const a = t * 1.45 + (i * TAU) / plumeCount;
      s.push().translate(Math.cos(a) * 26.5, 36 + Math.sin(a * 1.5) * 6.5, Math.sin(a) * 22.5).rotateY(a + 0.4);
      s.push().translate(2.2, 0.8, 0).rotateZ(-0.36).scale(5.2, 2.4, 1.8);
      r.draw('wing', '#fff4d8', { alpha: opacity * 0.88, emissive: 0.66, subsurface: 0.45 });
      s.pop();
      s.push().translate(-1.8, -2.4, 0).scale(1.85);
      r.draw('star3d', '#ffe8a4', { alpha: opacity * 0.92, emissive: 0.92 });
      s.pop();
      s.pop();
    }
    const resolvedAegisKey = stageKey ?? capScene?.id ?? outfit ?? 'story-0';
    draw3DFeatherAegisChapterCrest(r, resolvedAegisKey, featherCharges, opacity, t, reducedMotion);
  }

  // --- 0b2. Clean Starlight & Golden Dust Landing Ripple ---
  if (landing > 0.12 && !reducedMotion) {
    const puffProg = clamp(landing, 0, 1);
    const puffRad = 9.5 + (1 - puffProg) * 14.0;
    s.push().translate(0, 1.1, 0).rotateX(Math.PI * 0.5).scale(puffRad * 1.08, puffRad * 1.08, 1.4);
    r.draw('ringedDisc', '#ffe8a4', { alpha: opacity * puffProg * 0.44, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    for (let pi = 0; pi < 4; pi++) {
      const pAng = pi * Math.PI * 0.5 + 0.38;
      s.push().translate(Math.cos(pAng) * puffRad, 2.2 + puffProg * 2.4, Math.sin(pAng) * puffRad * 0.72)
        .scale(2.8 * puffProg, 1.7 * puffProg, 2.8 * puffProg);
      r.draw('lowSphere', pi % 2 === 0 ? '#bce2ff' : '#ffeaa8', { alpha: opacity * puffProg * 0.70, emissive: 0.68, depthWrite: false });
      s.pop();
    }
  }

  const leanForward = reducedMotion ? 0 : speed * 0.12 + rise * 0.06 - fall * 0.08 + landing * 0.10 + (nearMystery && isIdle ? 0.04 : 0);
  const chestTwist = reducedMotion ? 0 : Math.sin(phase) * speed * 0.17 + (isIdle ? Math.sin(t * 0.85) * 0.035 : 0);

  s.push().scale(1, scaleY, 1).translate(0, hop, 0).rotateY(yaw);

  // --- 1. 3D Articulated Crisp White Stockings & Crimson-Gold Dawn-Postman Boots ---
  for (let i = 0; i < 2; i++) {
    const leg = motion.legs?.[i];
    const side = i === 0 ? -4.6 : 4.6;
    const strideZ = leg ? clamp(finite(leg.foot.x) - (i === 0 ? -7 : 7), -16, 16) * 0.94 : 0;
    const liftY = leg ? clamp(-finite(leg.foot.y) + hop, -3, 16) : 0;
    const kneeForwardZ = strideZ * 0.54 + 4.3 + landing * 3.6 + rise * 2.8;
    const hipPos = [side, 22.5, 0];
    const anklePos = [side * 1.04, 4.6 + liftY, strideZ];
    const kneePos = [side * 1.02, (hipPos[1] + anklePos[1]) * 0.52 - landing * 1.5, kneeForwardZ];

    const stockingColor = i === 0 ? '#f6f4ff' : '#fffdf9';
    draw3DSegment(r, hipPos, kneePos, 3.7, stockingColor, clothMat, 'thickLimb');
    s.push().translate(kneePos[0], kneePos[1], kneePos[2]).scale(3.45);
    r.draw('lowSphere', '#ffffff', clothMat);
    s.pop();
    draw3DSegment(r, kneePos, anklePos, 3.3, stockingColor, clothMat, 'limb');

    const pushOff = (!reducedMotion && strideZ < -3.5 && speed > 0.1) ? (-strideZ - 3.5) * 0.028 : 0;
    const idleToeTap = (!reducedMotion && isIdle && i === 0) ? Math.max(0, Math.sin(t * 2.35) - 0.55) * 0.24 : 0;
    const footPitch = reducedMotion ? 0 : (leg ? finite(leg.foot.angle) * 0.85 : 0) + pushOff - idleToeTap;
    s.push().translate(anklePos[0], anklePos[1] - 1.8, anklePos[2] + 2.2).rotateX(footPitch);
    // Vivid Crimson-Scarlet Boot Body
    s.push().translate(0, 1.0, 0.5).scale(7.2, 5.6, 12.6);
    r.draw('softBox', i === 0 ? '#e8264c' : '#ff3358', { alpha: opacity, roughness: 0.30, emissive: 0.44, rim: 0.88, rimColor: '#fff8e6' });
    s.pop();
    // Sunlit-Gold Boot Cuff
    s.push().translate(0, 3.9, -1.0).scale(4.1, 2.2, 4.3);
    r.draw('cylinder', '#ffd84d', { alpha: opacity, roughness: 0.22, emissive: 0.62 });
    s.pop();
    // Crisp Snow-Ivory Toe Cap & Sole
    s.push().translate(0, -0.3, 5.2).scale(6.5, 2.9, 3.8);
    r.draw('sphere', '#fffaf0', { alpha: opacity, roughness: 0.28, emissive: 0.46 });
    s.pop();
    s.push().translate(0, -1.5, 0.5).scale(7.5, 2.1, 13.4);
    r.draw('box', '#fffdf8', { alpha: opacity, roughness: 0.32, emissive: 0.42 });
    s.pop();
    const bootCharmKey = (!Everyday && outfit) ? outfit : (stageKey ?? capScene?.id ?? 'story-0');
    s.push().translate((i === 0 ? -1 : 1) * 3.8, 2.3, -4.4);
    draw3DAshiBootWingedSpurCharm(r, bootCharmKey, i === 0 ? -1 : 1, opacity, t, reducedMotion);
    s.pop();
    s.pop();
  }

  // 夹克、内搭与背包共用躯干姿态。节日外套保留原色，暖光只落在接缝和扣件。
  const hemFlare = clamp(finite(motion.hem, 0), -3, 4) + fall * 1.4;
  s.push().translate(0, 29.5 + breathe * 0.38 + tiredSlump, 0).rotateX(leanForward).rotateY(chestTwist);

  const coatHex = Everyday ? '#fffbf2' : (dress?.coat || '#fffbf2');
  const coatRgb = parseHexColor(coatHex);
  const lapelRgb = Everyday ? parseHexColor('#7096b4') : mixRgb(coatRgb, [1, 0.96, 0.88], 0.42);
  const jacket = '#365f87';
  const scarfColor = Everyday ? '#ff2e55' : (dress?.scarf || '#ff2e55');

  // Festive cape for special gala outfits
  if (!Everyday && ['starlight', 'halloween', 'qixi', 'christmas'].includes(outfit)) {
    const capeWave = reducedMotion ? 0 : Math.sin(t * 3.1) * 2.2 + speed * 3.5;
    s.push().translate(0, 8.2, -5.5).rotateX(0.24 + speed * 0.22 + fall * 0.18);
    s.push().translate(0, -10.5, -2.5).scale(15.5, 22.5, 4.2);
    r.draw('coat', coatRgb, { ...clothMat, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0 + capeWave * 0.15, -17, -5.2).scale(2.2);
    r.draw('star3d', '#ffd84d', { alpha: opacity, emissive: 0.85 });
    s.pop();
    s.pop();
  }

  s.push().translate(0, -0.6, -0.2).scale(14.4 + hemFlare * 0.30 + breathe * 0.18, 22.4, 11.8 + Math.abs(hemFlare) * 0.22 + breathe * 0.15);
  r.draw('coat', coatRgb, clothMat);
  s.pop();

  // 节日用不同的滚边、里衬下摆和鞋帽，人物的蓝夹克与米色内搭仍能辨认。
  for (const side of [-1, 1]) {
    s.push().translate(side * 7.0, 0.5, 6.3).rotateZ(side * -0.07).scale(7.4, 18.2, 8.1);
    r.draw('softBox', jacket, clothMat);
    s.pop();
    s.push().translate(side * 4.2, 5.1, 10.7).rotateZ(side * -0.31).scale(2.8, 8.3, 1.8);
    r.draw('softBox', lapelRgb, clothMat);
    s.pop();
    s.push().translate(side * 8.6, -4.0, 12.5).rotateZ(side * -0.16).scale(4.8, 0.88, 0.62);
    r.draw('softBox', '#a7b9bd', clothMat);
    s.pop();
  }
  s.push().translate(0, 0.5, 9.5).scale(4.1, 12.6, 2.1);
  r.draw('softBox', '#e9d3b1', clothMat);
  s.pop();

  // Crimson-Scarlet Hem Trim & Sunlit-Gold Waist Belt + Center Star Buckle
  s.push().translate(0, -10.6, 0.2).scale(14.8 + hemFlare * 0.28, 2.2, 12.2);
  r.draw('torus', scarfColor, { alpha: opacity, roughness: 0.28, emissive: 0.48 });
  s.pop();
  s.push().translate(0, -2.2, 0.5).scale(12.2, 2.4, 10.2);
  r.draw('torus', '#ffd84d', { alpha: opacity, roughness: 0.20, emissive: 0.68 });
  s.pop();
  s.push().translate(0, -2.2, 10.6).scale(2.35);
  r.draw('star3d', '#fffbe6', { alpha: opacity, emissive: 0.94 });
  s.pop();

  // Crisp Crimson Placket & Sunlit-Gold Brass Buttons
  s.push().translate(0, 2.4, 7.6).scale(4.8, 13.8, 2.0);
  r.draw('softBox', '#dec8a6', clothMat);
  s.pop();
  for (const by of [5.2, 1.2, -6.2]) {
    s.push().translate(0, by, 8.9).scale(1.45, 1.45, 0.95);
    r.draw('lowSphere', '#ffd84d', { alpha: opacity, roughness: 0.16, emissive: 0.74 });
    s.pop();
  }

  // Iconic Vivid Crimson-Scarlet Sailor Postman Collar & Fluttering Twin Scarf Tails (ALL outfits incl. Everyday!)
  s.push().translate(0, 9.8, 0.9).scale(11.6, 4.4, 10.6);
  r.draw('torus', scarfColor, { alpha: opacity, roughness: 0.28, emissive: 0.50, rim: 0.88, rimColor: '#ffffff' });
  s.pop();
  const broochKey = (!Everyday && outfit) ? outfit : (stageKey ?? capScene?.id ?? 'story-0');
  s.push().translate(0, 9.4, 11.4);
  draw3DAshiCollarPostmasterBrooch(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(-7.8, 10.6, 4.2);
  draw3DAshiLeftShoulderChronographEpaulette(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(7.8, 10.6, 4.2);
  draw3DAshiRightShoulderCompassEpaulette(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(5.6, -5.8, 8.8);
  draw3DAshiBicentennialPocketFobSeal(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(-5.6, -5.8, 8.8);
  draw3DAshiLeftPocketCompassWatchChain(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(-4.8, 3.6, 8.8);
  draw3DAshiBaldricCrossbeltWingClasp(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(4.8, 3.6, 8.8);
  draw3DAshiRightLapelHarpLyrePin(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(11.8, -2.2, 3.2);
  draw3DAshiRightBeltWindchimeKeyring(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(-11.8, -2.2, 3.2);
  draw3DAshiLeftBeltHourglassVial(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(-7.6, -10.8, 8.4);
  draw3DAshiCoatHemCornerSignet(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(7.6, -10.8, 8.4);
  draw3DAshiRightHemTasselSignet(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  const lift = clamp(finite(motion.scarfLift, 0), -4, 10);
  const wave = clamp(finite(motion.scarfWave, 0), -6, 6) + (reducedMotion ? 0 : Math.sin(t * 3.4) * 2.2);
  for (const tailSide of [-1, 1]) {
    const midScarf = [tailSide * 3.6 + wave * 0.55, 8.8 + lift * 0.5, -13.8];
    const tipScarf = [tailSide * 5.8 + wave * 1.15, 7.4 + lift, -23.2];
    draw3DSegment(r, [tailSide * 2.2, 9.2, -7.2], midScarf, 3.1, scarfColor, clothMat, 'thickLimb');
    draw3DSegment(r, midScarf, tipScarf, 2.6, '#ff5274', clothMat, 'hairLock');
    s.push().translate(tipScarf[0], tipScarf[1], tipScarf[2]).scale(1.85);
    r.draw('star3d', '#ffd84d', { alpha: opacity, emissive: 0.88 });
    s.pop();
  }

  // Dawn-Postman Berry-Crimson & Snow-Ivory Rucksack + Swaying Brass Wayfarer Mini-Lantern (#ffe882)
  if (Everyday) {
    s.push().translate(0, 1.5, -9.2).rotateX(-0.05);
    s.push().scale(14.8, 17.2, 8.4);
    r.draw('softBox', '#e0284d', { alpha: opacity, roughness: 0.34, emissive: 0.42, rim: 0.82, rimColor: '#fff6e6' });
    s.pop();
    // Snow-Ivory Top Flap & Gold Star Seal
    s.push().translate(0, 6.2, -0.2).scale(15.4, 5.8, 9.0);
    r.draw('softBox', '#fffbf2', { alpha: opacity, roughness: 0.30, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 3.2, -4.8).scale(2.4);
    r.draw('star3d', '#ffd84d', { alpha: opacity, emissive: 0.86 });
    s.pop();
    // Swaying Brass Wayfarer Mini-Lantern (#ffe882 — preserved for v131 test invariant!)
    const lanternSway = reducedMotion ? 0 : Math.sin(t * 3.8 + phase) * 0.18;
    s.push().translate(8.4, -2.5, -4.6).rotateZ(lanternSway);
    s.push().translate(0, 2.4, 0).scale(2.4, 1.6, 2.4);
    r.draw('bellDome', '#ffd84d', { alpha: opacity, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().scale(2.8, 3.4, 2.8);
    r.draw('sphere', '#ffe882', { alpha: opacity, emissive: 0.94, roughness: 0.12 });
    s.pop();
    s.pop();
    const rucksackKey = stageKey ?? capScene?.id ?? outfit ?? 'story-0';
    s.push().translate(-7.8, -1.8, -5.0);
    draw3DAshiSatchelChapterTag(r, rucksackKey, opacity, t, reducedMotion);
    s.pop();
    s.pop();

    for (const side of [-1, 1]) {
      s.push().translate(side * 7.6, 3.8, 1.2).rotateX(0.08).scale(2.6, 15.8, 11.4);
      r.draw('torus', '#ffd84d', { alpha: opacity, roughness: 0.24, emissive: 0.56 });
      s.pop();
    }
  } else {
    s.push().translate(-8.5, -4.5, -7.5).rotateZ(0.2);
    s.push().scale(11.4, 14.2, 6.8);
    r.draw('softBox', '#fffbf2', { alpha: opacity, roughness: 0.32, emissive: 0.44 });
    s.pop();
    s.push().translate(0, 4.2, -0.2).scale(11.8, 5.2, 7.2);
    r.draw('softBox', scarfColor, { alpha: opacity, roughness: 0.32, emissive: 0.44 });
    s.pop();
    const satchelKey = stageKey ?? capScene?.id ?? outfit ?? 'story-0';
    s.push().translate(0, 0.8, -3.9);
    draw3DAshiSatchelChapterTag(r, satchelKey, opacity, t, reducedMotion);
    s.pop();
    s.pop();
  }

  // --- 3. 3D Articulated Arms, Friendly Wave Gesture & Fingered Hands ---
  const grip = clamp(finite(presentation.grip, 0), 0, 1);
  const clasp = clamp(finite(presentation.clasp, 0), 0, 1);
  const rightLegForward = motion.legs?.[0]
    ? clamp(finite(motion.legs[0].foot.x) + 7, -16, 16)
    : Math.cos(phase) * speed * 14;
  const armSwing = reducedMotion ? 0 : rightLegForward * 0.72;
  const friendlyWave = !reducedMotion && nearFriend && isIdle && grip < 0.08 && clasp < 0.08;

  for (const [idx, key] of ['right', 'left'].entries()) {
    const side = idx === 0 ? -1 : 1;
    const arm2d = presentation.arms?.[key];
    const busy = key === 'left' ? grip : clasp;
    const shoulder = [side * 11.4, 8.2, 0.4];
    const wavingThisArm = friendlyWave && idx === 0;
    const waveSway = wavingThisArm ? Math.sin(t * 4.8) * 3.4 : 0;

    const freeWristX = wavingThisArm
      ? side * 17.5 + waveSway * 0.65
      : side * (13.8 + (rise + fall) * 3.8 + landing * 2.5);
    const freeWristY = wavingThisArm
      ? 11.5 + Math.cos(t * 4.8) * 1.2
      : -7.5 + (rise * 7.5 + fall * 5.0 - landing * 2.5) + Math.abs(armSwing) * 0.22;
    const freeWristZ = wavingThisArm
      ? 9.5
      : (side < 0 ? -armSwing : armSwing) + 2.8 + fall * 3.5;

    const targetFromRigY = arm2d ? (-finite(arm2d.wrist.y, -16) - 29.5) : freeWristY;
    const targetFromRigZ = arm2d ? finite(arm2d.wrist.x, 0) * 0.62 + 4.5 : freeWristZ;
    const targetFromRigX = side * (11.5 - busy * 4.5);

    const wrist = [
      freeWristX + (targetFromRigX - freeWristX) * busy,
      freeWristY + (targetFromRigY - freeWristY) * busy,
      freeWristZ + (targetFromRigZ - freeWristZ) * busy,
    ];
    const elbow = wavingThisArm
      ? [side * 15.8, 1.5, 5.2]
      : [
          (shoulder[0] + wrist[0]) * 0.5 + side * (3.2 + busy * 2.4),
          (shoulder[1] + wrist[1]) * 0.5 - 2.4,
          (shoulder[2] + wrist[2]) * 0.5 - 2.8 + busy * 3.5,
        ];

    const cuffColor = Everyday ? '#adc2c7' : lapelRgb;
    draw3DSegment(r, shoulder, elbow, 3.6, jacket, clothMat, 'thickLimb');
    s.push().translate(elbow[0], elbow[1], elbow[2]).scale(3.25);
    r.draw('lowSphere', jacket, clothMat);
    s.pop();
    draw3DSegment(r, elbow, wrist, 3.15, jacket, clothMat, 'limb');
    const cuffY = wrist[1] + (wavingThisArm ? -1.0 : 1.2);
    s.push().translate(wrist[0], cuffY, wrist[2]).scale(3.45, 1.5, 3.45);
    r.draw('torus', cuffColor, { alpha: opacity, roughness: 0.28, emissive: 0.48 });
    s.pop();
    if (idx === 1) {
      s.push().translate(wrist[0] + side * 2.95, cuffY - 0.15, wrist[2] + 1.15);
      draw3DAshiWristChronometerCharm(r, broochKey, side, opacity, t, reducedMotion);
      s.pop();
    } else {
      s.push().translate(wrist[0] + side * 2.95, cuffY + 0.10, wrist[2] + 1.15);
      draw3DAshiRightCuffPostmarkClasp(r, broochKey, opacity, t, reducedMotion);
      s.pop();
    }

    s.push().translate(wrist[0], wrist[1] - 0.5, wrist[2]);
    if (wavingThisArm) s.rotateX(Math.PI * 0.85).rotateZ(waveSway * 0.08);
    draw3DHand(r, side, skinMat, busy, wavingThisArm ? 1 : 0);
    s.pop();
  }

  // --- 4. 3D Neck, Cute Storybook Natural Human Head & Sparkling Amber Eyes ---
  const listenTilt = !reducedMotion && (nearFriend || soulBond) && isIdle ? 0.095 : 0;
  const idleCuriosityRoll = !reducedMotion && isIdle ? Math.sin(t * 0.72) * 0.05 : 0;
  const headTilt = clamp(finite(presentation.tilt, 0), -0.25, 0.25) + listenTilt + idleCuriosityRoll;
  const friendlyGreetingNod = !reducedMotion && nearFriend && isIdle ? Math.sin(t * 2.8) * 0.055 - 0.035 : 0;
  const headNod = (faceView?.attentive ? -0.14 : faceView?.sleepy ? 0.16 : nearMystery && isIdle ? -0.06 : 0) + friendlyGreetingNod - capOpen * 0.08 + breathe * 0.018;
  const idleHeadSweep = !reducedMotion && isIdle && !soulBond ? Math.sin(t * 0.62) * 0.09 : 0;
  const headTurn = clamp(finite(faceView?.lookX, 0) * 0.06 + idleHeadSweep + cameraGlance * 0.16, -0.32, 0.32);

  s.push().translate(0, 12.0, 0.8).scale(4.0, 5.4, 4.0);
  r.draw('cylinder', '#eec2aa', skinMat);
  s.pop();

  s.push().translate(0, 25.4, 1.3).rotateZ(-headTilt * 0.65).rotateX(headNod).rotateY(headTurn);

  // Softer, rounder storybook boy-traveler face while keeping natural human structure
  s.push().scale(19.0, 19.4, 17.8);
  r.draw('head', '#ffe8d6', skinMat);
  s.pop();

  for (const side of [-1, 1]) {
    s.push().translate(side * 18.5, -1.2, -1.0).rotateY(side * -0.25);
    s.push().scale(2.9, 5.0, 3.3);
    r.draw('sphere', '#ebb69e', skinMat);
    s.pop();
    s.push().translate(side * 0.6, 0, 1.2).scale(1.4, 2.6, 1.4);
    r.draw('lowSphere', '#d4927e', skinMat);
    s.pop();
    s.pop();
  }

  // Cute soft button nose
  draw3DSegment(r, [0, 1.1, 17.2], [0, -3.1, 18.9], 1.35, '#f0c4ab', skinMat, 'limb');
  s.push().translate(0, -3.3, 18.9).scale(2.15, 1.75, 1.95);
  r.draw('lowSphere', '#ecb49c', skinMat);
  s.pop();

  const kind = faceView?.kind || 'neutral';
  const blushAlpha = kind === 'joy' ? 0.68 : (soulBond || nearFriend ? 0.58 : 0.48);
  for (const side of [-1, 1]) {
    s.push().translate(side * 11.4, -3.8, 14.8).rotateY(side * 0.42).scale(4.4, 2.65, 1.5);
    r.draw('lowSphere', '#f28f88', { alpha: opacity * blushAlpha, roughness: 0.7, subsurface: 0.82, depthWrite: false });
    s.pop();
  }

  if (kind === 'joy' && !reducedMotion) {
    for (const [mx, my, mz, sc] of [[16.5, 7.8, 13.2, 2.3], [-16.2, 10.5, 12.2, 1.8]]) {
      s.push().translate(mx, my + Math.sin(t * 5 + mx) * 1.2, mz).rotateZ(t * 2.4).scale(sc);
      r.draw('star3d', faceView?.light || '#ffe49e', { alpha: opacity * 0.94, emissive: 0.94 });
      s.pop();
    }
  }
  if (kind === 'tired' && !reducedMotion) {
    const sigh = (t * 0.7) % 1;
    s.push().translate(4.5 + sigh * 4.2, -9.2 + sigh * 3.5, 19.2 + sigh * 3).scale(1.2 + sigh * 1.3);
    r.draw('lowSphere', '#e8eff2', { alpha: opacity * (1 - sigh) * 0.36, depthWrite: false });
    s.pop();
  }

  // Bright Expressive Storybook Amber Eyes with Twin Starry Catchlights
  const blink = clamp(finite(faceView?.blink, 1), 0.08, 1.12);
  const microGaze = reducedMotion ? 0 : Math.sin(t * 0.83) * 0.08 + Math.sin(t * 2.3) * 0.03;
  const lookX = clamp(finite(faceView?.lookX, 0), -3, 3) * 0.48 + microGaze + cameraGlance * 0.28;
  const lookY = clamp(-finite(faceView?.lookY, -0.7), -2.5, 3.0) * 0.36;
  const pupilScale = (nearMystery || capOpen > 0.2) ? 1.14 : (kind === 'tired' ? 0.90 : 1.04);
  const chapterLight = faceView?.light || '#ffe4a8';

  for (const side of [-1, 1]) {
    s.push().translate(side * 7.2, 0.7, 15.8).rotateY(side * 0.24);
    if (kind === 'joy' || blink <= 0.22) {
      const archY = kind === 'joy' ? 1.0 : 0.0;
      s.push().translate(0, archY, 1.15).rotateZ(side * -0.06).scale(4.35, kind === 'joy' ? 1.75 : 0.9, 1.45);
      r.draw('arch', '#3c2a26', { alpha: opacity, roughness: 0.45 });
      s.pop();
    } else {
      const openH = clamp(blink * (nearMystery ? 1.05 : 1.0), 0.32, 1.10);
      s.push().scale(4.35, 4.82 * openH, 2.2);
      r.draw('sphere', '#fff6ec', { alpha: opacity, roughness: 0.22, subsurface: 0.35 });
      s.pop();
      s.push().translate(lookX, lookY * openH, 1.52).scale(2.78 * pupilScale, 3.22 * openH * pupilScale, 1.2);
      r.draw('sphere', '#805038', { alpha: opacity, roughness: 0.18, rim: 0.28 });
      s.pop();
      s.push().translate(lookX, (lookY - 0.75) * openH, 1.92).scale(1.95, 1.22 * openH, 0.76);
      r.draw('lowSphere', '#ba7a4c', { alpha: opacity, emissive: 0.38, roughness: 0.18 });
      s.pop();
      s.push().translate(lookX * 1.08, lookY * openH, 2.18).scale(1.52 * pupilScale, 1.92 * openH * pupilScale, 0.88);
      r.draw('lowSphere', '#12204c', { alpha: opacity, roughness: 0.12 });
      s.pop();
      s.push().translate(lookX * 0.6 - 0.98, (lookY + 1.28) * openH, 2.72).scale(1.02, 1.08, 0.62);
      r.draw('lowSphere', '#ffffff', { alpha: opacity, emissive: 0.98, roughness: 0.05 });
      s.pop();
      s.push().translate(lookX * 0.6 + 1.05, (lookY - 0.95) * openH, 2.62).scale(0.58, 0.62, 0.48);
      r.draw('lowSphere', chapterLight, { alpha: opacity, emissive: 0.92, roughness: 0.08 });
      s.pop();
      if (soulBond || capOpen > 0.2 || nearMystery) {
        s.push().translate(lookX * 0.55, (lookY + 0.18) * openH, 2.78).rotateZ(reducedMotion ? 0.35 : t * 2.2).scale(0.68, 0.68, 0.42);
        r.draw('star3d', '#fff7d6', { alpha: opacity * 0.92, emissive: 0.98, depthWrite: false });
        s.pop();
      }
      s.push().translate(0, 4.02 * openH, 1.25).rotateX(0.3).scale(4.48, 0.92, 1.55);
      r.draw('softBox', '#452f29', { alpha: opacity, roughness: 0.40 });
      s.pop();
      if (kind === 'tired') {
        s.push().translate(0, 2.4, 1.55).scale(4.45, 2.0, 1.75);
        r.draw('sphere', '#ebb9a2', skinMat);
        s.pop();
      }
    }
    s.pop();
  }

  const baseBrowLift = kind === 'attentive' ? 1.55 : kind === 'joy' ? 1.05 : kind === 'tired' ? -0.55 : (nearMystery ? 0.72 : 0.15);
  for (const side of [-1, 1]) {
    const curiousAsym = (nearMystery && kind === 'neutral' && side > 0) ? 0.82 : 0;
    const tiltBrow = kind === 'tired'
      ? side * 0.20
      : (soulBond || nearFriend)
        ? side * 0.05
        : side * (-0.08 - (curiousAsym ? 0.08 : 0));
    s.push().translate(side * 7.2, 7.25 + baseBrowLift + curiousAsym, 16.5).rotateY(side * 0.24).rotateZ(tiltBrow).scale(4.05, 0.95, 1.35);
    r.draw('softBox', '#654032', hairMat);
    s.pop();
  }

  if (kind === 'joy') {
    s.push().translate(0, -8.8, 16.8).rotateX(0.15);
    s.push().scale(4.8, 2.8, 1.5);
    r.draw('sphere', '#944a48', { alpha: opacity, roughness: 0.46 });
    s.pop();
    s.push().translate(0, 0.95, 0.65).scale(3.6, 0.95, 1.1);
    r.draw('softBox', '#fff5e8', { alpha: opacity, roughness: 0.28 });
    s.pop();
    s.pop();
  } else if (kind === 'tired') {
    s.push().translate(0, -9.0, 17.0).scale(2.1, 2.4, 1.3);
    r.draw('sphere', '#8a5853', { alpha: opacity, roughness: 0.5 });
    s.pop();
  } else if (nearMystery && isIdle) {
    s.push().translate(0, -8.9, 17.1).scale(1.95, 2.15, 1.2);
    r.draw('sphere', '#96544f', { alpha: opacity, roughness: 0.45 });
    s.pop();
  } else {
    const smileDip = (soulBond || nearFriend) ? -9.85 : -9.62;
    draw3DSegment(r, [-3.8, -8.35, 16.8], [0, smileDip, 17.5], 0.78, '#a65c56', { alpha: opacity, roughness: 0.44 });
    draw3DSegment(r, [0, smileDip, 17.5], [3.8, -8.35, 16.8], 0.78, '#a65c56', { alpha: opacity, roughness: 0.44 });
  }

  // 栗棕短发由发冠、异向刘海和修短的后颈组成，受力时发梢才摆动。
  const hairBounce = reducedMotion ? 0 : (fall * 0.16 - rise * 0.12 - landing * 0.14 + followLag * 0.09);
  const hairShadow = '#483027';
  const hairMid = '#674237';
  const hairLight = '#80523c';

  s.push().translate(0, 7.4, -3.1).rotateX(-0.14).scale(20.25, 15.7, 18.3);
  r.draw('sphere', hairMid, hairMat);
  s.pop();
  s.push().translate(0, -1.2, -6.5).scale(19.0, 15.6, 14.4);
  r.draw('sphere', hairShadow, hairMat);
  s.pop();

  const bangs = [
    { p: [-9.2, 16.2, 12.0], t: [-13.4, 9.0 + hairBounce * 3, 16.6], rad: 4.4, col: hairMid },
    { p: [-1.8, 17.2, 13.2], t: [-6.8, 10.2 + hairBounce * 6, 18.0], rad: 4.8, col: hairLight },
    { p: [5.6, 16.8, 12.8], t: [1.2, 10.6 + hairBounce * 6, 17.8], rad: 4.35, col: hairLight },
    { p: [11.8, 15.4, 10.6], t: [14.6, 9.0 + hairBounce * 3, 15.8], rad: 4.0, col: hairMid },
  ];
  for (const b of bangs) {
    draw3DSegment(r, b.p, b.t, b.rad, b.col, hairMat, 'hairLock');
  }
  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 16.8, 9.8, 5.8], [side * 18.2, 1.2 + hairBounce * 4, 7.8], 3.6, hairMid, hairMat, 'hairLock');
    draw3DSegment(r, [side * 13.4, 15.2, -1.5], [side * (19.8 + hairBounce * 4), 7.6 + hairBounce * 8, -2.5], 4.4, hairShadow, hairMat, 'hairLock');
    // Clean starlight side hair-pin star
    s.push().translate(side * 13.4, 11.8 + hairBounce * 2.0, 11.6).rotateY(side * 0.42).scale(1.45);
    r.draw('star3d', '#ffd970', { alpha: opacity, emissive: 0.54 });
    s.pop();
  }
  for (const bx of [-8.0, 0, 8.0]) {
    draw3DSegment(r, [bx, 3.2, -15.4], [bx * 1.15, -6.4 + hairBounce * 6, -17.6], 4.2, hairShadow, hairMat, 'hairLock');
  }
  const tuftSway = reducedMotion ? 0 : followLag * 1.35;
  draw3DSegment(r, [-1.0, 20.8, 1.5], [5.8 + tuftSway, 25.8 + hairBounce * 7.5, -1.2], 3.3, hairLight, hairMat, 'hairLock');

  draw3DAshiHat(r, Everyday ? 'everyday' : outfit, clothMat, t, reducedMotion);
  s.push().translate(15.6, 17.6, 2.2);
  draw3DAshiHatBrimFeatherClip(r, broochKey, opacity, t, reducedMotion);
  s.pop();
  s.push().translate(-15.6, 17.6, 2.2);
  draw3DAshiLeftHatBrimCompassPin(r, broochKey, opacity, t, reducedMotion);
  s.pop();

  // --- 6. 3D Imagination Portal & Swirling Twin Thought-Ribbons ("掀起脑洞") ---
  const open = clamp(finite(capOpen, 0), 0, 1);
  if (open > 0.02) {
    s.push().translate(0, 17.0, 0).rotateX(Math.PI * 0.47).scale(16.8 * open, 16.8 * open, 8.2 * open);
    r.draw('torus', '#ffd984', { alpha: opacity * open * 0.92, emissive: 0.82, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 18.2, 0).rotateX(Math.PI * 0.48).rotateZ(reducedMotion ? 0.2 : t * 1.1).scale(20.5 * open, 20.5 * open, 1.6 * open);
    r.draw('ringedDisc', '#ffe8a8', { alpha: opacity * open * 0.58, emissive: 0.88, aniso: 0.95, depthWrite: false });
    s.pop();
    const helixTwist = reducedMotion ? 0 : Math.sin(t * 3.2) * 0.22;
    s.push().translate(-11.2 * open, 23.5 + open * 6, -2.0).rotateZ(0.28).rotateY(helixTwist).scale(3.0 * open, 12.5 * open, 2.2 * open);
    r.draw('twistedRibbon', '#a8dcff', { alpha: opacity * open * 0.76, emissive: 0.86, aniso: 1.0, depthWrite: false });
    s.pop();
    s.push().translate(11.2 * open, 23.5 + open * 6, -2.0).rotateZ(-0.28).rotateY(-helixTwist).scale(3.0 * open, 12.5 * open, 2.2 * open);
    r.draw('twistedRibbon', '#ffe5a8', { alpha: opacity * open * 0.76, emissive: 0.86, aniso: 1.0, depthWrite: false });
    s.pop();
    if (!reducedMotion) {
      for (let sp = 0; sp < 2; sp++) {
        const sa = t * 2.2 + sp * Math.PI;
        const sx = Math.cos(sa) * 15 * open;
        const sy = 23 + sp * 6 * open;
        const sz = Math.sin(sa) * 13 * open;
        s.push().translate(sx, sy, sz).rotateY(t * 3).scale(2.1 * open);
        r.draw('star3d', sp === 0 ? '#ffe59e' : '#bce2ff', { alpha: opacity * open * 0.92, emissive: 0.94 });
        s.pop();
      }
    }

    draw3DCapDiorama(r, capScene, open, t, reducedMotion);
  }

  s.pop(); // head
  s.pop(); // torso
  s.pop(); // character yaw
  s.pop(); // world root
}

/** 绘制 3D 立体伙伴拾光（悬浮轻盈摆动、星眸注视与陪伴互动姿态）。 */
export function draw3DShiguang(r, {
  soul,
  game,
  time = 0,
  reducedMotion = false,
  joyful = false,
  yaw = null,
  flightPitch = null,
  yawOffset = 0,
  stageKey = null,
}) {
  if (!soul || !Number.isFinite(soul.x) || !Number.isFinite(soul.y)) return;
  const size = clamp(finite(soul.scale, 1), 0, 4);
  const alpha = clamp(finite(soul.alpha, 1), 0, 1);
  if (size <= 0.01 || alpha <= 0.01) return;

  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const vx = finite(soul.vx, 0);
  const vy = finite(soul.vy, 0);
  const energy = finite(game?.energy, 100);
  const sleepy = energy < 25;
  const returning = soul.pose === 'return';
  const peeking = soul.pose === 'peek';

  const speedNorm = clamp(Math.hypot(vx, vy) / 340, 0, 1);
  const holdingTicket = ['held', 'returning'].includes(game?.firstTicket?.phase);
  const holdingSeed = ['held', 'returning'].includes(game?.greenhousePlant?.phase);
  const holdingItem = holdingTicket || holdingSeed;

  // Contextual spirit-girl interactions with Ashi, Companion Cat & Unlit Lanterns
  const distToAshi = game?.body ? Math.hypot(soul.x - game.body.x, soul.y - (game.body.y - 42)) : 999;
  const distToCat = game?.companion ? Math.hypot(soul.x - game.companion.x, soul.y - (game.companion.y - 24)) : 999;
  const nearLantern = (game?.lanterns || []).some(l => !l?.lit && Math.hypot(l.x - soul.x, l.y - soul.y) < 110);
  const affectionateHover = !reducedMotion && soul.layer === 'world' && !returning && !peeking && !holdingItem && !sleepy && speedNorm < 0.25 && (distToAshi < 96 || distToCat < 92);

  const bob = reducedMotion || soul.layer === 'inside' ? 0 : Math.sin(t * 3.0) * 2.2;
  const moveDir = vx > 5 ? 1 : vx < -5 ? -1 : (game?.body?.face === -1 ? -1 : 1);
  const horizSpeed = clamp(Math.abs(vx) / 75, 0, 1);
  const resolvedYaw = (Number.isFinite(yaw) ? yaw : moveDir * (1.32 + horizSpeed * 0.16)) + finite(yawOffset, 0);
  // In local space (+Z forward, +Y up): negative pitchX tilts nose UP into ascent (vy < 0), positive tilts forward/down!
  const pitchX = reducedMotion
    ? 0.04
    : (Number.isFinite(flightPitch)
        ? flightPitch
        : clamp(vy / 300, -1, 1) * 0.34 + speedNorm * 0.14 + 0.04);
  const bankZ = reducedMotion ? 0 : clamp(-vx / 380, -1, 1) * 0.08 * clamp(vy / 260, -1, 1);

  const skinMat = { alpha, roughness: 0.52, subsurface: 0.52, emissive: 0.18, rim: 0.32, rimColor: '#ffe4cb' };
  const coatMat = { alpha, roughness: 0.66, subsurface: 0.23, emissive: 0.16, rim: 0.38, rimColor: '#e7e8df' };
  const hairMat = { alpha, roughness: 0.58, subsurface: 0.17, emissive: 0.10, rim: 0.35, aniso: 0.52, rimColor: '#cf9c85' };
  const scarfMat = { alpha, roughness: 0.67, subsurface: 0.26, emissive: 0.15, rim: 0.31, rimColor: '#f0a393' };

  const worldZ = soul.layer === 'inside' ? 3 : 14;
  if (soul.layer === 'world' && typeof r.drawHalo === 'function') {
    r.drawHalo(soul.x, -(soul.y + bob * size), worldZ - 4, 46 * size, 46 * size, '#ffe89c', alpha * 0.42);
  }

  s.push().translate(soul.x, -(soul.y + bob * size), worldZ);
  s.scale(size, size, size);

  if (soul.layer === 'world') {
    s.push().translate(0, -24.5, 0).rotateX(Math.PI * 0.5).rotateZ(-t * 0.75).scale(18.5, 18.5, 1.4);
    r.draw('ringedDisc', '#ffe8a4', { alpha: alpha * 0.52, emissive: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 23.8, 0).rotateX(Math.PI * 0.5).rotateZ(t * 1.4).scale(10.8, 10.8, 1.2);
    r.draw('thinTorus', '#fff0b2', { alpha: alpha * 0.82, emissive: 0.95, depthWrite: false });
    s.pop();
    if (!reducedMotion && speedNorm > 0.12) {
      for (const aSide of [-1, 1]) {
        s.push().translate(aSide * 11.5, -2.5, -6.5).rotateY(t * 2.8 * aSide).scale(1.6, 9.2, 1.6);
        r.draw('twistedRibbon', aSide > 0 ? '#fff2be' : '#bce2ff', { alpha: alpha * 0.62, emissive: 0.92, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.push().rotateX(Math.PI * 0.42).rotateZ(t * 0.9).scale(26.5, 26.5, 26.5);
    r.draw('thinTorus', '#ffe69c', { alpha: alpha * 0.36, emissive: 0.86, depthWrite: false });
    s.pop();
    if (joyful || affectionateHover || holdingItem || finite(game?.emoteTime, 0) > 0) {
      for (const [sx, sy, sz] of [[-21, 14, 8], [22, 18, 6]]) {
        s.push().translate(sx, sy, sz).rotateY(t * 2.5).scale(affectionateHover ? 2.8 : 3.4);
        r.draw('star3d', '#ffe89c', { alpha: alpha * 0.94, emissive: 0.94 });
        s.pop();
      }
    }
  }

  s.push().rotateY(resolvedYaw).rotateX(pitchX).rotateZ(bankZ);

  // --- 0b. Translucent 3D Spirit-Wisp Wings (Warm Pearl-Gold & Starlight Feathers) ---
  if (soul.layer === 'world') {
    const wingBeat = reducedMotion ? 0 : Math.sin(t * 5.2) * (0.16 + speedNorm * 0.14);
    const wingTint = joyful || affectionateHover ? '#fff0ba' : '#fff6e4';
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.4, 3.8, -7.6)
        .rotateY(side * (-0.34 - wingBeat))
        .rotateZ(side * (0.24 + wingBeat * 0.55))
        .scale(side * 13.0, 7.5, 2.9);
      r.draw('wing', wingTint, { alpha: alpha * 0.50, emissive: 0.84, subsurface: 0.58, aniso: 1.05, depthWrite: false });
      s.pop();
    }
    // v126: Dorsal Star-Compass Astrolabe Wing-Clasp & Chime Bell anchoring Shiguang's spirit-wings
    s.push().translate(0, 3.6, -7.9).rotateZ(reducedMotion ? 0.2 : t * 1.6).scale(3.4, 3.4, 0.9);
    r.draw('thinTorus', '#ffe69c', { alpha: alpha * 0.86, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 3.8, -8.3).scale(1.45);
    r.draw('star3d', '#fff6dc', { alpha: alpha * 0.94, emissive: 0.94 });
    s.pop();
    s.push().translate(0, 1.4, -8.1).scale(1.05, 0.85, 1.05);
    r.draw('bellDome', '#f6d588', { alpha: alpha * 0.88, roughness: 0.18, emissive: 0.64 });
    s.pop();
    const dorsalStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
    s.push().translate(0, -0.4, -8.15);
    draw3DShiguangDorsalAstrolabePendant(r, dorsalStageKey, alpha, t, reducedMotion);
    s.pop();
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 4.4, 3.7, -7.85);
      draw3DShiguangWingRootAstrometerClasp(r, dorsalStageKey, dSide, alpha, t, reducedMotion);
      s.pop();
    }
    for (const gSide of [-1, 1]) {
      s.push().translate(gSide * 11.2, 6.4, -7.75);
      draw3DShiguangWingArchGoniometerCrest(r, dorsalStageKey, gSide, alpha, t, reducedMotion);
      s.pop();
    }
    for (const wTipSide of [-1, 1]) {
      s.push().translate(wTipSide * 14.8, 1.2, -7.70);
      draw3DShiguangWingTipPolarimeterPlume(r, dorsalStageKey, wTipSide, alpha, t, reducedMotion);
      s.pop();
    }
    for (const wMidSide of [-1, 1]) {
      s.push().translate(wMidSide * 7.8, 5.1, -7.80);
      draw3DShiguangWingMidribSpectrophotometerClasp(r, dorsalStageKey, wMidSide, alpha, t, reducedMotion);
      s.pop();
    }
    for (const wPinSide of [-1, 1]) {
      s.push().translate(wPinSide * 13.4, 7.6, -7.68);
      draw3DShiguangWingOuterPinionEriometerPin(r, dorsalStageKey, wPinSide, alpha, t, reducedMotion);
      s.pop();
    }
    // v72/v76/v96: Floating Twin-Winged Spirit-Post Envelope Satchel + Lunar Seal & Chime Bell beside Shiguang!
    const bagBob = reducedMotion ? 0 : Math.sin(t * 3.4) * 1.15;
    s.push().translate(12.2, -6.2 + bagBob, 4.6).rotateY(-0.35).rotateZ(0.16);
    if (holdingItem) {
      s.push().translate(0, -2.8, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.8).scale(5.2, 5.2, 0.9);
      r.draw('ringedDisc', '#ffe8a2', { alpha: alpha * 0.54, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
    }
    s.push().scale(5.4, 3.8, 1.2);
    r.draw('softBox', '#fff4dc', { alpha: alpha * 0.92, roughness: 0.34, emissive: 0.36 });
    s.pop();
    s.push().translate(0, 1.8, 0.8).rotateZ(Math.PI * 0.5).scale(1.65, 1.65, 0.65);
    r.draw('crescent3d', '#ffe69c', { alpha: alpha * 0.92, emissive: 0.78 });
    s.pop();
    s.push().translate(0, -2.2, 0.6).scale(1.25, 1.05, 1.25);
    r.draw('bellDome', '#f6d588', { alpha: alpha * 0.90, roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(0, 0, 0.75).scale(1.15);
    r.draw('heart3d', '#ff8da8', { alpha: alpha * 0.94, emissive: 0.68 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 3.4, 1.2, 0).rotateZ(wSide * -0.32).scale(wSide * 2.4, 1.25, 0.85);
      r.draw('wing', '#fffaf0', { alpha: alpha * 0.88, emissive: 0.55 });
      s.pop();
    }
    const resolvedStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
    draw3DShiguangChapterSeal(r, resolvedStageKey, alpha, t, reducedMotion);
    for (const sSide of [-1, 1]) {
      s.push().translate(sSide * 4.2, -1.6, 0.72);
      draw3DShiguangSatchelFlankHeliostatClasp(r, resolvedStageKey, sSide, alpha, t, reducedMotion);
      s.pop();
    }
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 4.4, 2.2, 0.74);
      draw3DShiguangSatchelCornerPhotoheliographPin(r, resolvedStageKey, cSide, alpha, t, reducedMotion);
      s.pop();
    }
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 4.2, -2.0, 0.74);
      draw3DShiguangSatchelLowerCornerDiaphanometerClasp(r, resolvedStageKey, dSide, alpha, t, reducedMotion);
      s.pop();
    }
    s.pop();
  }

  const wave1 = reducedMotion ? 0 : Math.sin(t * 4.2) * (1.2 + speedNorm * 1.8);
  const wave2 = reducedMotion ? 0 : Math.cos(t * 4.2 - 0.9) * (1.6 + speedNorm * 2.4);
  const wave3 = reducedMotion ? 0 : Math.sin(t * 4.2 - 1.7) * (2.0 + speedNorm * 2.8);
  const trailLift = clamp(vy / 340, -1, 1) * 5.5 + speedNorm * 4.5;

  // --- 1. Multi-Jointed 3-Segment Long Chestnut Back Hair Cascade ---
  const hairDark = '#3a2829';
  const hairMid = '#583b32';
  const hairWarm = '#7d5441';
  const backPlumes = [
    { x: -8.6, col: hairMid, r: 4.5, spread: -3.4 },
    { x: -4.3, col: hairWarm, r: 5.2, spread: -1.6 },
    { x: 0.0, col: hairMid, r: 5.6, spread: 0.0 },
    { x: 4.3, col: hairWarm, r: 5.2, spread: 1.6 },
    { x: 8.6, col: hairDark, r: 4.5, spread: 3.4 },
  ];
  for (const [idx, p] of backPlumes.entries()) {
    const ph1 = reducedMotion ? 0 : Math.sin(t * 3.8 + idx * 0.65) * 1.2;
    const ph2 = reducedMotion ? 0 : Math.sin(t * 3.8 + idx * 0.65 - 0.8) * 1.9;
    const root = [p.x, 12.2, -6.4];
    const upper = [p.x + p.spread * 0.35 + ph1 * 0.4, 2.5 + trailLift * 0.3, -10.2 - speedNorm * 3.5];
    const lower = [p.x + p.spread * 0.7 + ph1 * 0.8, -8.5 + trailLift * 0.65, -13.6 - speedNorm * 6.8 + wave2 * 0.3];
    const tip = [p.x + p.spread + ph2, -20.2 + trailLift, -16.8 - speedNorm * 10.2 + wave3 * 0.45];
    draw3DSegment(r, root, upper, p.r, p.col, hairMat, 'thickLimb');
    draw3DSegment(r, upper, lower, p.r * 0.92, p.col, hairMat, 'thickLimb');
    draw3DSegment(r, lower, tip, p.r * 0.80, p.col, hairMat, 'hairLock');
    if (soul.layer === 'world' && (idx % 2 === 0)) {
      const motePulse = reducedMotion ? 0.82 : (0.65 + 0.35 * Math.sin(t * 4.4 + idx));
      s.push().translate(tip[0], tip[1] - 1.2, tip[2] - 1.4).scale(1.15 * motePulse);
      r.draw('lowSphere', idx === 2 ? '#ffeab8' : '#bce2ff', {
        alpha: alpha * 0.78 * motePulse,
        emissive: 0.94,
        depthWrite: false,
      });
      s.pop();
      if (idx === 2) {
        s.push().translate(tip[0], tip[1] - 2.6, tip[2] - 1.5).rotateZ(Math.PI * 0.5).scale(1.45 * motePulse, 1.45 * motePulse, 0.55);
        r.draw('crescent3d', '#ffeab8', { alpha: alpha * 0.84 * motePulse, emissive: 0.92, depthWrite: false });
        s.pop();
      }
    }
  }
  const hairStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
  for (const hSide of [-1, 1]) {
    s.push().translate(hSide * 8.6, 12.6, -6.2);
    draw3DShiguangBackHairRootClinometerBarrette(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 6.8, -1.8 + trailLift * 0.4, -11.4 - speedNorm * 4.2);
    draw3DShiguangBackHairMidPyrheliometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 7.8, -11.6 + trailLift * 0.72, -14.8 - speedNorm * 7.4);
    draw3DShiguangBackHairLowerMicrodensitometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 7.2, 5.4 + trailLift * 0.2, -8.8 - speedNorm * 2.1);
    draw3DShiguangBackHairUpperNephoscopeClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 7.6, 8.9 + trailLift * 0.14, -7.6 - speedNorm * 1.4);
    draw3DShiguangBackHairApexSelenographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 7.9, 10.6 + trailLift * 0.10, -6.9 - speedNorm * 1.0);
    draw3DShiguangBackHairCrownAstromicrometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 8.2, 12.1 + trailLift * 0.06, -6.2 - speedNorm * 0.8);
    draw3DShiguangBackHairZenithBarographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 8.5, 13.4 + trailLift * 0.04, -5.6 - speedNorm * 0.6);
    draw3DShiguangBackHairSpireAnemographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 8.8, 14.6 + trailLift * 0.02, -5.0 - speedNorm * 0.4);
    draw3DShiguangBackHairTipHygrographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 9.1, 15.8 + trailLift * 0.01, -4.4 - speedNorm * 0.2);
    draw3DShiguangBackHairSummitThermographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 9.4, 17.0 + trailLift * 0.01, -3.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestPluviographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 9.7, 18.2 + trailLift * 0.01, -3.2 - speedNorm * 0.1);
    draw3DShiguangBackHairApexActinographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 10.0, 19.4 + trailLift * 0.01, -2.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownSolarigraphClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 10.3, 20.6 + trailLift * 0.01, -2.0 - speedNorm * 0.1);
    draw3DShiguangBackHairApexAlbedometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 10.6, 21.8 + trailLift * 0.01, -1.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestPyranometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 10.9, 23.0 + trailLift * 0.01, -0.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownCeilometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 11.2, 24.2 + trailLift * 0.01, -0.2 - speedNorm * 0.1);
    draw3DShiguangBackHairApexTransmissometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 11.5, 25.4 + trailLift * 0.01, 0.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownLuxmeterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 11.8, 26.6 + trailLift * 0.01, 1.0 - speedNorm * 0.1);
    draw3DShiguangBackHairApexOzonographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 12.1, 27.8 + trailLift * 0.01, 1.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestAerosolmeterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 12.4, 29.0 + trailLift * 0.01, 2.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownPsychrometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 12.7, 30.2 + trailLift * 0.01, 2.8 - speedNorm * 0.1);
    draw3DShiguangBackHairApexEvaporimeterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 13.0, 31.4 + trailLift * 0.01, 3.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestBarocyclonometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 13.3, 32.6 + trailLift * 0.01, 4.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownElectrometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 13.6, 33.8 + trailLift * 0.01, 4.6 - speedNorm * 0.1);
    draw3DShiguangBackHairApexKeraunographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 13.9, 35.0 + trailLift * 0.01, 5.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownMeteorospectrographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 14.2, 36.2 + trailLift * 0.01, 5.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestAuroragraphClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 14.5, 37.4 + trailLift * 0.01, 6.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownMagnetometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 14.8, 38.6 + trailLift * 0.01, 7.0 - speedNorm * 0.1);
    draw3DShiguangBackHairApexIonographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 15.1, 39.8 + trailLift * 0.01, 7.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownCoronameterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 15.4, 41.0 + trailLift * 0.01, 8.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestSpectropolarimeterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 15.7, 42.2 + trailLift * 0.01, 8.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownRefractometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 16.0, 43.4 + trailLift * 0.01, 9.4 - speedNorm * 0.1);
    draw3DShiguangBackHairApexPyrheliographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 16.3, 44.6 + trailLift * 0.01, 10.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownInterferographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 16.6, 45.8 + trailLift * 0.01, 10.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestBolidegraphClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 16.9, 47.0 + trailLift * 0.01, 11.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownZodiacographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 17.2, 48.2 + trailLift * 0.01, 11.8 - speedNorm * 0.1);
    draw3DShiguangBackHairApexTellurographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 17.5, 49.4 + trailLift * 0.01, 12.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownSelenopolarimeterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 17.8, 50.6 + trailLift * 0.01, 13.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestHeliopolarigraphClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 18.1, 51.8 + trailLift * 0.01, 13.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownCosmographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 18.4, 53.0 + trailLift * 0.01, 14.2 - speedNorm * 0.1);
    draw3DShiguangBackHairApexEchellegraphClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 18.7, 54.2 + trailLift * 0.01, 14.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownAstropolarimeterClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 19.0, 55.4 + trailLift * 0.01, 15.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestZeemanographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 19.3, 56.6 + trailLift * 0.01, 16.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownChronomicrometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 19.6, 57.8 + trailLift * 0.01, 16.6 - speedNorm * 0.1);
    draw3DShiguangBackHairApexHeliometrographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 19.9, 59.0 + trailLift * 0.01, 17.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownDopplerographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 20.2, 60.2 + trailLift * 0.01, 17.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestEtalonographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 20.5, 61.4 + trailLift * 0.01, 18.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownChromospherographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 20.8, 62.6 + trailLift * 0.01, 19.0 - speedNorm * 0.1);
    draw3DShiguangBackHairApexAberratographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 21.1, 63.8 + trailLift * 0.01, 19.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownNutatographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 21.4, 65.0 + trailLift * 0.01, 20.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestLibratographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 21.7, 66.2 + trailLift * 0.01, 20.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownPrecessiographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 22.0, 67.4 + trailLift * 0.01, 21.4 - speedNorm * 0.1);
    draw3DShiguangBackHairApexOccultographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 22.3, 68.6 + trailLift * 0.01, 22.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownGranulographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 22.6, 69.8 + trailLift * 0.01, 22.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestFaculographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 22.9, 71.0 + trailLift * 0.01, 23.2 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownAsteroseismographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 23.2, 72.2 + trailLift * 0.01, 23.8 - speedNorm * 0.1);
    draw3DShiguangBackHairApexAstroluminographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 23.5, 73.4 + trailLift * 0.01, 24.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownSpiculographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 23.8, 74.6 + trailLift * 0.01, 25.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestHeliotachographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 24.1, 75.8 + trailLift * 0.01, 25.6 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownAstrotachographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 24.4, 77.0 + trailLift * 0.01, 26.2 - speedNorm * 0.1);
    draw3DShiguangBackHairApexCoronascopographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 24.7, 78.2 + trailLift * 0.01, 26.8 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownPhotopolarigraphClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 25.0, 79.4 + trailLift * 0.01, 27.4 - speedNorm * 0.1);
    draw3DShiguangBackHairCrestPlageographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 25.3, 80.6 + trailLift * 0.01, 28.0 - speedNorm * 0.1);
    draw3DShiguangBackHairCrownSelenotachographClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(hSide * 25.6, 81.8 + trailLift * 0.01, 28.6 - speedNorm * 0.1);
    draw3DShiguangBackHairApexAstrogoniometerClasp(r, hairStageKey, hSide, alpha, t, reducedMotion);
    s.pop();
  }

  // --- 2. 3D Human Legs, Warm Stockings & Strapped Mary-Jane Shoes with Gentle Mid-Air Flutter ---
  for (const side of [-1, 1]) {
    const legSwing = reducedMotion ? 0 : Math.sin(t * 3.5 + side * 1.1) * (1.85 + speedNorm * 1.2);
    const shoePitch = 0.32 + (reducedMotion ? 0 : Math.cos(t * 3.5 + side * 1.1) * 0.10);
    const hip = [side * 4.0, -13.5, 0.0];
    const knee = [side * 4.6, -23.0 + trailLift * 0.25, -2.2 - speedNorm * 3.2 + legSwing * 0.5];
    const ankle = [side * 5.0, -32.2 + trailLift * 0.5, -5.2 - speedNorm * 6.5 + legSwing];
    draw3DSegment(r, hip, knee, 2.68, '#e8dac6', coatMat, 'thickLimb');
    draw3DSegment(r, knee, ankle, 2.28, '#f0e4d4', coatMat, 'limb');
    const kneeStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
    s.push().translate(knee[0] + side * 1.35, knee[1] + 0.6, knee[2] + 1.85);
    draw3DShiguangKneeGarterTriquetrumClasp(r, kneeStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate((hip[0] + knee[0]) * 0.5 + side * 1.55, (hip[1] + knee[1]) * 0.5 + 0.8, (hip[2] + knee[2]) * 0.5 + 2.05);
    draw3DShiguangStockingWeltSiderostatRosette(r, kneeStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate((knee[0] + ankle[0]) * 0.5 + side * 1.48, (knee[1] + ankle[1]) * 0.5 + 0.45, (knee[2] + ankle[2]) * 0.5 + 1.75);
    draw3DShiguangCalfRibbonActinometerClasp(r, kneeStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(knee[0] + side * 1.82, knee[1] + 0.35, knee[2] + 1.65);
    draw3DShiguangOuterKneeAtmometerBuckle(r, kneeStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(ankle[0], ankle[1] - 1.0, ankle[2] + 1.4).rotateX(shoePitch);
    s.push().scale(4.65, 3.4, 7.7);
    r.draw('softBox', '#5c4340', { alpha, roughness: 0.44, rim: 0.32 });
    s.pop();
    s.push().translate(0, 1.4, 0.8).scale(4.8, 0.8, 1.4);
    r.draw('box', '#43302e', { alpha, roughness: 0.4 });
    s.pop();
    s.push().translate(0, 1.85, 1.4).rotateZ(Math.PI * 0.5).scale(0.95, 0.95, 0.45);
    r.draw('crescent3d', '#ffe8a4', { alpha, roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 2.25, 1.55).scale(0.76);
    r.draw('star3d', '#fff4be', { alpha, emissive: 0.78 });
    s.pop();
    s.push().translate(side * 2.2, 1.5, 0.8).scale(0.85);
    r.draw('lowSphere', '#f0cf8e', { alpha, roughness: 0.2 });
    s.pop();
    s.push().translate(side * 2.65, 0.65, 0.8).scale(0.95, 0.82, 0.95);
    r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.50 });
    s.pop();
    s.push().translate(side * 3.1, 1.85, 0.5).rotateZ(side * -0.32).scale(side * 1.95, 1.05, 0.85);
    r.draw('wing', '#ffe8a8', { alpha, roughness: 0.22, emissive: 0.46 });
    s.pop();
    const ankleStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
    s.push().translate(side * 2.75, 2.95, -0.4);
    draw3DShiguangAnkleWingedClaspCharm(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(0, 1.9, 2.35);
    draw3DShiguangShoeToeQuadrantBuckle(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(0, 1.85, -3.55);
    draw3DShiguangShoeHeelAlidadeSpur(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(side * -2.25, 3.25, 0.65);
    draw3DShiguangBootCuffEquatoriumRosette(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(side * 2.45, 1.45, 0.82);
    draw3DShiguangShoeStrapScapheBuckle(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(side * 2.55, 2.15, -1.85);
    draw3DShiguangShoeOuterQuarterNephelometerStud(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(side * 2.35, 3.65, 0.25);
    draw3DShiguangBootOuterCuffPyrgeometerBadge(r, ankleStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.pop();
  }

  // --- 3. 3D Beige Outer Coat + Delicate Cream Pleated Inner-Skirt Ruffle ---
  s.push().translate(0, -15.4, 0.2).scale(10.8, 2.2, 9.0);
  r.draw('torus', '#fcf3e3', coatMat);
  s.pop();
  s.push().translate(0, -16.6, 0.2).rotateX(Math.PI * 0.5).scale(11.1, 9.3, 1.3);
  r.draw('thinTorus', '#efd298', { alpha: alpha * 0.86, roughness: 0.28, emissive: 0.16 });
  s.pop();
  const ruffleStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
  for (const rSide of [-1, 1]) {
    s.push().translate(rSide * 10.6, -15.8, 0.4);
    draw3DShiguangSkirtRuffleAnalemmaDrop(r, ruffleStageKey, rSide, alpha, t, reducedMotion);
    s.pop();
  }
  s.push().translate(0, -4.5, 0.4).scale(11.5, 21.2, 9.5);
  r.draw('coat', '#fffef8', coatMat);
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 3.4, 1.2, 6.4).rotateZ(side * -0.18).scale(2.85, 10.6, 1.85);
    r.draw('softBox', '#fff4e0', coatMat);
    s.pop();
  }
  for (const by of [-2.2, -7.8]) {
    s.push().translate(1.4, by, 7.65).scale(1.08, 1.08, 0.82);
    r.draw('lowSphere', '#ffd84d', { alpha, roughness: 0.18, emissive: 0.72 });
    s.pop();
  }
  // Shiguang's Collar Ribbon Chime Brooch
  s.push().translate(0, 3.8, 7.45);
  s.push().translate(0, 0.85, 0.15).rotateZ(Math.PI * 0.5).scale(1.28, 1.28, 0.52);
  r.draw('crescent3d', '#ffe8a2', { alpha, roughness: 0.18, emissive: 0.72 });
  s.pop();
  s.push().translate(0, -0.55, 0.2).scale(1.08, 0.92, 1.08);
  r.draw('bellDome', '#f5d284', { alpha, roughness: 0.18, emissive: 0.64 });
  s.pop();
  s.push().translate(0, 0.2, 0.35).scale(0.95);
  r.draw('star3d', '#fff6d8', { alpha, emissive: 0.86 });
  s.pop();
  s.pop();
  // Shiguang's Little Coat Side-Pocket + Golden Dawn-Stamp Corner, Lunar Seal, Chime Bell & Courier Wings!
  s.push().translate(-5.8, -8.6, 6.6).rotateY(-0.34).rotateZ(0.10);
  s.push().scale(3.6, 3.4, 1.1);
  r.draw('softBox', '#dfc8ac', coatMat);
  s.pop();
  s.push().translate(0.2, 1.8, 0.2).rotateZ(-0.18).scale(2.6, 2.2, 0.65);
  r.draw('softBox', '#ffe8a8', { alpha, roughness: 0.26, emissive: 0.45 });
  s.pop();
  s.push().translate(0.1, 0.2, 0.72).rotateZ(0.45).scale(1.25, 1.25, 0.45);
  r.draw('crescent3d', '#ffe69c', { alpha, roughness: 0.18, emissive: 0.66 });
  s.pop();
  s.push().translate(0.1, -1.65, 0.68).scale(0.92, 0.78, 0.92);
  r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.60 });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 2.1, 0.4, 0.68).rotateZ(pSide * -0.26).scale(pSide * 1.35, 0.72, 0.42);
    r.draw('wing', '#fff6de', { alpha, roughness: 0.22, emissive: 0.56 });
    s.pop();
  }
  s.pop();
  const hemStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
  s.push().translate(5.8, -14.2, 6.0);
  draw3DShiguangCoatHemTasselCharm(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(-5.8, -14.2, 6.0);
  draw3DShiguangLeftHemBellChimeSignet(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  for (const bSide of [-1, 1]) {
    s.push().translate(bSide * 5.6, -14.2, -5.8);
    draw3DShiguangBackHemTorquetumTassel(r, hemStageKey, bSide, alpha, t, reducedMotion);
    s.pop();
  }
  s.push().translate(-7.2, 5.0, 3.6);
  draw3DShiguangShoulderEpauletteStarPin(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(7.2, 5.0, 3.6);
  draw3DShiguangRightShoulderAstrolabeBrooch(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  for (const lSide of [-1, 1]) {
    s.push().translate(lSide * 3.8, 2.6, 7.55);
    draw3DShiguangCoatLapelUranometerPin(r, hemStageKey, lSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 6.2, -4.8, 5.2);
    draw3DShiguangCoatWaistFlankBlinkComparatorBuckle(r, hemStageKey, wSide, alpha, t, reducedMotion);
    s.pop();
  }
  s.push().translate(5.8, -8.6, 6.6);
  draw3DShiguangRightPocketCarillonFob(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(-5.8, -8.6, 6.6);
  draw3DShiguangLeftPocketPlanetariumFob(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  for (const pkSide of [-1, 1]) {
    s.push().translate(pkSide * 6.5, -6.9, 6.85);
    draw3DShiguangPocketFlapCoronagraphPin(r, hemStageKey, pkSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const hmSide of [-1, 1]) {
    s.push().translate(hmSide * 8.4, -12.8, 6.2);
    draw3DShiguangCoatHemCornerHeliomicrometerClasp(r, hemStageKey, hmSide, alpha, t, reducedMotion);
    s.pop();
  }
  s.push().translate(-3.4, 2.0, 7.5);
  draw3DShiguangLeftLapelHarborBeaconPin(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(3.4, 2.0, 7.5);
  draw3DShiguangRightLapelAirshipCompassPin(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(-7.6, -3.2, 5.4);
  draw3DShiguangLeftWaistPlanisphereClasp(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(7.6, -3.2, 5.4);
  draw3DShiguangRightWaistMeridianClasp(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(0, 1.8, 7.6);
  draw3DShiguangCollarArmillaryClasp(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(0, -3.2, 6.8);
  draw3DShiguangBeltEquatorialBuckle(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(0, 3.6, -5.8);
  draw3DShiguangBackCapeEclipticClasp(r, hemStageKey, alpha, t, reducedMotion);
  s.pop();
  for (const cSide of [-1, 1]) {
    s.push().translate(cSide * 4.8, 3.8, -5.6);
    draw3DShiguangBackCollarDioptraAgraffe(r, hemStageKey, cSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const cpSide of [-1, 1]) {
    s.push().translate(cpSide * 6.8, -1.8, -5.9);
    draw3DShiguangCapeHemCornerAethrioscopeClasp(r, hemStageKey, cpSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const vSide of [-1, 1]) {
    s.push().translate(vSide * 7.8, -9.2, 1.4);
    draw3DShiguangCoatVentCollimatorAgraffe(r, hemStageKey, vSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const pSide of [-1, 1]) {
    s.push().translate(pSide * 3.4, -5.8, 7.35);
    draw3DShiguangPlacketOctantStud(r, hemStageKey, pSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const skSide of [-1, 1]) {
    s.push().translate(skSide * 7.4, -15.4, 3.8);
    draw3DShiguangSkirtOuterFlankCyanometerClasp(r, hemStageKey, skSide, alpha, t, reducedMotion);
    s.pop();
  }

  // --- 4. 3D Sleeves, Affectionate Hover Wave & Held Story Item ---
  const armSweep = reducedMotion ? 0 : clamp(vy / 340, -1, 1) * 3.0;
  for (const side of [-1, 1]) {
    const waving = affectionateHover && side === 1;
    const waveWiggle = waving ? Math.sin(t * 5.2) * 2.8 : 0;
    const sh = [side * 8.4, 4.2, 0.8];
    const el = holdingItem
      ? [side * 9.8, -1.5, 4.6]
      : waving
        ? [side * 12.6, 4.8, 4.5]
        : [side * (12.8 + speedNorm * 1.8), -1.8 - armSweep * 0.5, -1.2 - speedNorm * 2.2];
    const wr = holdingItem
      ? [side * 4.8, -5.8, 9.8]
      : waving
        ? [side * 14.5 + waveWiggle, 11.2, 8.2]
        : [side * (14.2 + (returning ? -3.2 : 1.2)), -8.4 - armSweep, (returning ? 4.2 : -2.6 - speedNorm * 3.5)];
    draw3DSegment(r, sh, el, 2.95, '#fffef8', coatMat, 'thickLimb');
    draw3DSegment(r, el, wr, 2.65, '#fff8e6', coatMat, 'limb');
    const elbowStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
    s.push().translate(el[0] + side * 1.35, el[1] + 0.5, el[2] + 0.65);
    draw3DShiguangElbowSleeveNocturnalRosette(r, elbowStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(sh[0] + side * 1.45, sh[1] + 0.8, sh[2] + 0.6);
    draw3DShiguangShoulderCuffCosmolabeMedallion(r, elbowStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate((el[0] + wr[0]) * 0.5 + side * 1.55, (el[1] + wr[1]) * 0.5 + 0.45, (el[2] + wr[2]) * 0.5 + 0.85);
    draw3DShiguangForearmSleeveBolometerStud(r, elbowStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate((sh[0] + el[0]) * 0.5 + side * 1.50, (sh[1] + el[1]) * 0.5 + 0.65, (sh[2] + el[2]) * 0.5 + 0.72);
    draw3DShiguangUpperArmSleeveMagnetographBadge(r, elbowStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(wr[0], wr[1], wr[2]);
    s.push().translate(0, 0.8, 0).scale(2.8, 1.1, 2.8);
    r.draw('torus', '#ffd84d', { alpha, roughness: 0.20, emissive: 0.68 });
    s.pop();
    s.push().translate(side * 1.85, 1.55, 1.45);
    draw3DShiguangWristCuffSelenometerStud(r, elbowStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(side * -1.75, 1.45, 1.48);
    draw3DShiguangInnerWristPhotochronographBuckle(r, elbowStageKey, side, alpha, t, reducedMotion);
    s.pop();
    if (side === 1) {
      const wristStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
      s.push().translate(2.55, 0.75, 0.65);
      draw3DShiguangWristRibbonChime(r, wristStageKey, side, alpha, t, reducedMotion);
      s.pop();
    } else {
      const wristStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
      s.push().translate(-2.55, 0.75, 0.65);
      draw3DShiguangLeftWristAzimuthCuff(r, wristStageKey, alpha, t, reducedMotion);
      s.pop();
    }
    if (waving) s.rotateX(Math.PI * 0.84).rotateZ(waveWiggle * 0.08);
    s.scale(0.82);
    draw3DHand(r, side, skinMat, holdingItem ? 0.65 : 0.15, waving ? 1 : 0);
    s.pop();
  }

  if (holdingTicket) {
    // Sculpted 3D Perforated Station Ticket with Emerald Locomotive Relief, Conductor Wings & Punch-Bell
    s.push().translate(0, -6.2, 11.4).rotateX(-0.22).rotateZ(-0.08);
    s.push().translate(0, -4.6, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.6).scale(7.2, 7.2, 1.0);
    r.draw('ringedDisc', '#ffe8a2', { alpha: alpha * 0.52, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(13.2, 8.2, 1.55);
    r.draw('softBox', '#f9dfa2', { alpha, roughness: 0.28, emissive: 0.36 });
    s.pop();
    s.push().translate(-1.5, 0, 0.92).scale(8.4, 4.8, 0.55);
    r.draw('box', '#345694', { alpha, roughness: 0.36 });
    s.pop();
    s.push().translate(3.4, 0, 0.95).scale(0.65, 6.6, 0.6);
    r.draw('box', '#c99454', { alpha, roughness: 0.28 });
    s.pop();
    s.push().translate(4.9, 0.2, 1.1).scale(1.65);
    r.draw('star3d', '#fff6cc', { alpha, emissive: 0.92 });
    s.pop();
    s.pop();
  } else if (holdingSeed) {
    // Glowing Starlight-Rose Blossom Seed Kernel
    s.push().translate(0, -6.0, 11.2);
    s.push().translate(0, -3.4, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.6).scale(6.4, 6.4, 1.0);
    r.draw('ringedDisc', '#ffe8a4', { alpha: alpha * 0.54, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, -2.2, 0).scale(5.2, 2.0, 5.0);
    r.draw('mushroom', '#e07a96', { alpha, roughness: 0.40, subsurface: 0.42 });
    s.pop();
    s.push().scale(4.4, 5.6, 4.4);
    r.draw('sphere', '#ffd884', { alpha, roughness: 0.28, emissive: 0.52 });
    s.pop();
    draw3DSegment(r, [0, 4.2, 0], [0.8, 8.6, 0.4], 1.15, '#ffa686', { alpha, emissive: 0.48 }, 'hairLock');
    for (const lSide of [-1, 1]) {
      s.push().translate(0.8 + lSide * 2.2, 8.8, 0.5).rotateZ(lSide * -0.55).scale(lSide * 2.8, 1.35, 1.8);
      r.draw('wing', '#ff9bb8', { alpha, emissive: 0.56, roughness: 0.32 });
      s.pop();
    }
    s.push().translate(0.8, 10.6, 0.5).rotateY(reducedMotion ? 0.3 : t * 2.8).scale(1.45);
    r.draw('star3d', '#fff4be', { alpha, emissive: 0.94 });
    s.pop();
    s.pop();
  }

  // --- 5. Iconic 3D Red Scarf with Cute Fluffy Bow Knot & Knitted Cream Fringe Tassels ---
  const scarfRed = '#dc575e';
  const scarfDeep = '#a83c48';
  s.push().translate(0, 6.2, 1.2).rotateX(0.14).scale(9.2, 4.5, 8.8);
  r.draw('torus', scarfRed, scarfMat);
  s.pop();
  s.push().translate(-2.4, 4.8, 7.8).scale(3.75, 3.15, 3.05);
  r.draw('sphere', '#ee6e73', scarfMat);
  s.pop();
  // Sculpted Golden Moon-Brooch, Brass Chime Bell + Twin Winged-Star Filigrees pinned on Shiguang's red scarf bow!
  s.push().translate(-2.1, 4.9, 10.6).rotateZ(0.42).scale(1.75, 1.75, 0.85);
  r.draw('crescent3d', '#ffe38c', { alpha, roughness: 0.16, emissive: 0.68, aniso: 0.80 });
  s.pop();
  s.push().translate(-2.1, 3.2, 10.55).rotateZ(reducedMotion ? 0 : Math.sin(t * 4.4) * 0.18).scale(1.35, 1.15, 1.35);
  r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.66 });
  s.pop();
  for (const bSide of [-1, 1]) {
    s.push().translate(-2.1 + bSide * 2.1, 5.1, 10.4).rotateZ(bSide * -0.28).scale(bSide * 1.75, 0.95, 0.65);
    r.draw('wing', '#fff6e2', { alpha, roughness: 0.22, emissive: 0.54 });
    s.pop();
  }
  s.push().translate(-1.9, 5.1, 10.95).rotateZ(reducedMotion ? 0.2 : t * 2.2).scale(0.95);
  r.draw('star3d', '#fff4c8', { alpha, emissive: 0.88 });
  s.pop();
  const scarfStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
  s.push().translate(-2.1, 6.2, 10.75);
  draw3DShiguangScarfKnotHeliometerBrooch(r, scarfStageKey, alpha, t, reducedMotion);
  s.pop();
  for (const scSide of [-1, 1]) {
    s.push().translate(scSide * 8.4, 6.2, 3.6);
    draw3DShiguangScarfCollarHorologiumPin(r, scarfStageKey, scSide, alpha, t, reducedMotion);
    s.pop();
  }
  const sRoot = [-4.5, 5.2, -5.8];
  const sMid = [-11.5 - speedNorm * 4.5, 4.8 + trailLift * 0.4 + wave1, -12.5 - speedNorm * 6.0];
  const sTip = [-20.8 - speedNorm * 8.8, 3.5 + trailLift * 0.8 + wave2, -19.2 - speedNorm * 10.6 + wave3 * 0.4];
  draw3DSegment(r, sRoot, sMid, 3.35, scarfRed, scarfMat, 'thickLimb');
  draw3DSegment(r, sMid, sTip, 3.05, '#f0797d', scarfMat, 'hairLock');
  for (const fOff of [-1.2, 0, 1.2]) {
    draw3DSegment(r, [sTip[0], sTip[1] + fOff * 0.9, sTip[2]], [sTip[0] - 2.6, sTip[1] + fOff * 1.4 - 0.5, sTip[2] - 2.2], 0.82, '#fff1dd', { alpha, roughness: 0.48 });
  }
  for (const fSide of [-1, 1]) {
    s.push().translate(sTip[0] - 2.6, sTip[1] + fSide * 1.4 - 0.5, sTip[2] - 2.2);
    draw3DShiguangScarfFringeZenithSectorDrop(r, scarfStageKey, fSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const mSide of [-1, 1]) {
    s.push().translate(sMid[0], sMid[1] + mSide * 1.15, sMid[2] + mSide * 1.65);
    draw3DShiguangScarfMidFlankRadiometerClasp(r, scarfStageKey, mSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const kSide of [-1, 1]) {
    s.push().translate((sMid[0] + sTip[0]) * 0.5, (sMid[1] + sTip[1]) * 0.5 + kSide * 1.28, (sMid[2] + sTip[2]) * 0.5 + kSide * 1.52);
    draw3DShiguangScarfTailEdgeKoniscopeDrop(r, scarfStageKey, kSide, alpha, t, reducedMotion);
    s.pop();
  }
  draw3DSegment(r, [-3.0, 3.8, 7.8], [-5.2 + wave1 * 0.35, -4.8, 8.6], 2.48, scarfDeep, scarfMat, 'hairLock');
  if (soul.layer === 'world' && speedNorm > 0.22 && !reducedMotion) {
    s.push().translate(sTip[0] - 4.2, sTip[1] + 0.8, sTip[2] - 4.2).rotateX(Math.PI * 0.44).rotateZ(t * 2.4).scale(2.8 * speedNorm + 1.0, 10.5 * speedNorm + 3.0, 2.0);
    r.draw('twistedRibbon', '#ff9ea6', { alpha: alpha * 0.68, emissive: 0.82, aniso: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(sTip[0] - 2.5, sTip[1] + 1.2, sTip[2] - 2.5).rotateY(t * 4.2).scale(2.1 * speedNorm + 0.8);
    r.draw('star3d', game?.level?.theme?.light || '#ffe5a2', { alpha: alpha * 0.82, emissive: 0.92, depthWrite: false });
    s.pop();
  }

  // --- 6. Cute Storybook Girl Head, Sparkling Starry Eyes & Rosy Cheeks ---
  s.push().translate(0, 9.2, 1.0).scale(3.2, 4.8, 3.2);
  r.draw('cylinder', '#eec2aa', skinMat);
  s.pop();

  const headNod = sleepy ? 0.16 : returning ? -0.08 : nearLantern ? -0.06 : 0;
  const headRoll = affectionateHover ? Math.sin(t * 2.2) * 0.10 + 0.08 : 0;
  s.push().translate(0, 19.0, 1.4).rotateX(headNod).rotateZ(headRoll);

  s.push().scale(13.0, 13.8, 12.4);
  r.draw('head', '#ffebd9', skinMat);
  s.pop();

  const earStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
  for (const side of [-1, 1]) {
    s.push().translate(side * 12.5, -0.8, -0.6).scale(2.2, 3.4, 2.4);
    r.draw('lowSphere', '#e5b29b', skinMat);
    s.pop();
    s.push().translate(side * 12.6, -3.2, -0.4);
    draw3DShiguangEarDropVolvellePendant(r, earStageKey, side, alpha, t, reducedMotion);
    s.pop();
  }

  s.push().translate(0, -2.0, 12.8).scale(1.52, 1.28, 1.50);
  r.draw('lowSphere', '#edb49e', skinMat);
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 7.8, -2.5, 10.4).rotateY(side * 0.42).scale(3.35, 2.05, 1.2);
    r.draw('lowSphere', '#f5958c', { alpha: alpha * (affectionateHover || joyful ? 0.68 : 0.56), roughness: 0.7, subsurface: 0.82, depthWrite: false });
    s.pop();
  }

  const sgElapsed = t + 1.92;
  const sgCycle = sgElapsed % 4.35;
  const sgDouble = (Math.floor(sgElapsed / 4.35) % 3) === 2;
  const isSgBlinking = !reducedMotion && (sgCycle < 0.105 || (sgDouble && sgCycle > 0.205 && sgCycle < 0.295));
  const blink = isSgBlinking ? 0.16 : 1;
  const eyelid = sleepy ? 0.42 : blink;
  const sgMicroGaze = reducedMotion ? 0 : Math.sin(t * 0.94 + 1.4) * 0.14;
  const lookX = clamp(vx / 250, -1.1, 1.1) * 0.44 + sgMicroGaze;
  const lookY = clamp(-vy / 340, -1, 1) * 0.36;
  const braveFocus = nearLantern || holdingItem;

  for (const side of [-1, 1]) {
    const browRise = returning ? 1.05 : joyful || affectionateHover ? 0.82 : braveFocus ? 0.58 : sleepy ? -0.6 : 0.1;
    const browTilt = braveFocus ? side * -0.14 : side * -0.07;
    s.push().translate(side * 5.0, 5.4 + browRise, 11.5).rotateY(side * 0.22).rotateZ(browTilt).scale(2.95, 0.72, 1.0);
    r.draw('softBox', '#d99b34', hairMat);
    s.pop();

    s.push().translate(side * 4.9, 0.65, 11.0).rotateY(side * 0.22);
    if (returning || ((joyful || affectionateHover) && eyelid > 0.3) || eyelid <= 0.25) {
      s.push().translate(0, 0.55, 0.95).scale(3.15, returning || joyful || affectionateHover ? 1.38 : 0.65, 1.15);
      r.draw('arch', '#473634', { alpha, roughness: 0.4 });
      s.pop();
    } else {
      s.push().scale(3.22, 3.68 * eyelid, 1.72);
      r.draw('sphere', '#fff7ee', { alpha, roughness: 0.22, subsurface: 0.35 });
      s.pop();
      s.push().translate(lookX, lookY * eyelid, 1.15).scale(2.22, 2.65 * eyelid, 1.0);
      r.draw('sphere', '#2658b8', { alpha, roughness: 0.14, emissive: 0.36 });
      s.pop();
      s.push().translate(lookX * 1.05, lookY * eyelid, 1.62).scale(1.22, 1.52 * eyelid, 0.74);
      r.draw('lowSphere', '#122254', { alpha, roughness: 0.12 });
      s.pop();
      s.push().translate(lookX * 0.5 - 0.72, (lookY + 0.95) * eyelid, 2.02).scale(0.84, 0.92, 0.54);
      r.draw('lowSphere', '#ffffff', { alpha, emissive: 0.98, roughness: 0.05 });
      s.pop();
      s.push().translate(lookX * 0.5 + 0.72, (lookY - 0.65) * eyelid, 1.98).scale(braveFocus ? 0.74 : 0.52);
      r.draw(braveFocus ? 'star3d' : 'lowSphere', '#ffe7a0', { alpha, emissive: 0.95 });
      s.pop();
      s.push().translate(0, 3.02 * eyelid, 0.95).scale(3.28, 0.72, 1.25);
      r.draw('softBox', '#493430', { alpha, roughness: 0.40 });
      s.pop();
    }
    s.pop();
  }

  if (sleepy || peeking) {
    s.push().translate(0, -6.2, 11.8).scale(1.65, 1.95, 1.0);
    r.draw('lowSphere', '#8f5e5a', { alpha, roughness: 0.5 });
    s.pop();
  } else if (joyful || returning || affectionateHover) {
    s.push().translate(0, -6.0, 11.7).scale(3.45, 2.05, 1.25);
    r.draw('sphere', '#944e4c', { alpha, roughness: 0.45 });
    s.pop();
  } else {
    draw3DSegment(r, [-2.5, -5.9, 11.8], [0, -6.7, 12.2], 0.62, '#a8645e', { alpha, roughness: 0.46 });
    draw3DSegment(r, [0, -6.7, 12.2], [2.5, -5.9, 11.8], 0.62, '#a8645e', { alpha, roughness: 0.46 });
  }

  // 将栗棕前发落到脸颊两侧，避免白色脸部和米色外套在远景中吞掉拾光的角色轮廓。
  // 前发只包住脸缘，眼睛、眉毛和表情仍保持清晰。
  const faceHair = [
    { side: -1, root: [-9.2, 12.4, 11.1], mid: [-11.8, 6.8, 12.7], tip: [-10.6, -3.8, 12.6], color: hairWarm },
    { side: 1, root: [9.2, 12.4, 11.1], mid: [11.8, 6.8, 12.7], tip: [10.6, -3.8, 12.6], color: hairMid },
  ];
  for (const lock of faceHair) {
    draw3DSegment(r, lock.root, lock.mid, 2.45, lock.color, hairMat, 'hairLock');
    draw3DSegment(r, lock.mid, lock.tip, 2.05, lock.color, hairMat, 'hairLock');
  }
  // 额前保留一块低光栗棕发冠，让拾光在冷色场景和平台遮挡下仍有明确发色。
  s.push().translate(0, 8.4, 12.1).rotateX(-0.08).scale(12.2, 5.8, 2.35);
  r.draw('sphere', hairMid, { ...hairMat, emissive: 0.14, rim: 0.40, rimColor: '#c98d6f' });
  s.pop();

  s.push().translate(0, 3.6, -1.4).scale(13.9, 12.8, 13.6);
  r.draw('sphere', hairMid, hairMat);
  s.pop();
  draw3DSegment(r, [-4.8, 12.6, 8.2], [-9.2, 6.4, 11.0], 3.45, hairWarm, hairMat, 'hairLock');
  draw3DSegment(r, [1.5, 13.0, 8.6], [-1.2, 7.6, 11.6], 3.25, hairWarm, hairMat, 'hairLock');
  draw3DSegment(r, [6.0, 12.4, 8.0], [9.2, 6.4, 10.9], 3.45, hairMid, hairMat, 'hairLock');

  for (const side of [-1, 1]) {
    const lockRoot = [side * 11.4, 7.6, 4.0];
    const lockMid = [side * 12.2, -3.5, 5.4];
    const lockTip = [side * 9.8, -13.8 + trailLift * 0.22, 6.3 + wave1 * 0.22];
    draw3DSegment(r, lockRoot, lockMid, 3.15, side < 0 ? hairWarm : hairMid, hairMat, 'thickLimb');
    draw3DSegment(r, lockMid, lockTip, 2.6, side < 0 ? hairWarm : hairMid, hairMat, 'hairLock');
    // Crimson silk spirit-ribbon bows + lunar hair-clasps, chime bells, pearl-winged loops & fluttering silk tails tying Shiguang's side locks!
    s.push().translate(side * 11.8, 6.2, 5.2).rotateY(side * 0.35).rotateZ(side * -0.25).scale(1.95, 1.95, 1.2);
    r.draw('heart3d', '#ee6e73', scarfMat);
    s.pop();
    s.push().translate(side * 12.1, 7.6, 5.3).rotateY(side * 0.32).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
    r.draw('crescent3d', '#ffe8a4', { alpha, roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(side * 12.0, 4.9, 5.4).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(side * 12.6, 6.4, 5.0).rotateY(side * 0.32).rotateZ(side * -0.28).scale(side * 2.2, 1.15, 0.78);
    r.draw('wing', '#fff6de', { alpha, roughness: 0.22, emissive: 0.56 });
    s.pop();
    s.push().translate(side * 12.6, 3.8, 4.8).rotateZ(side * 0.22).scale(0.85, 3.8, 0.75);
    r.draw('twistedRibbon', '#f58c92', { alpha, roughness: 0.34, emissive: 0.28 });
    s.pop();
    s.push().translate(side * 13.0, 1.85, 4.85).scale(0.86);
    r.draw('star3d', '#fff4be', { alpha, emissive: 0.86 });
    s.pop();
    const lockStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
    s.push().translate(side * 12.2, 6.2, 5.75);
    draw3DShiguangSideLockEquinoxClasp(r, lockStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(side * 13.1, 1.15, 5.15);
    draw3DShiguangRibbonTailCoelostatDrop(r, lockStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(lockTip[0] + side * 0.85, lockTip[1] + 0.45, lockTip[2] + 0.72);
    draw3DShiguangSideLockTipHelioscopeBead(r, lockStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate(lockMid[0] + side * 1.05, lockMid[1] + 0.35, lockMid[2] + 0.78);
    draw3DShiguangSideLockMidSpectroheliographRing(r, lockStageKey, side, alpha, t, reducedMotion);
    s.pop();
    s.push().translate((lockRoot[0] + lockMid[0]) * 0.5 + side * 1.12, (lockRoot[1] + lockMid[1]) * 0.5 + 0.35, (lockRoot[2] + lockMid[2]) * 0.5 + 0.78);
    draw3DShiguangSideLockUpperScintillometerBead(r, lockStageKey, side, alpha, t, reducedMotion);
    s.pop();
  }

  // Cute Sculpted Crescent-and-Star Golden Hairpin with Dewdrop Bell-Pendant on Shiguang's side bangs!
  s.push().translate(-8.2, 9.2, 10.2).rotateY(-0.45).rotateZ(0.28);
  s.push().scale(2.8, 1.5, 1.1);
  r.draw('softBox', '#f4c474', { alpha, roughness: 0.18, emissive: 0.38 });
  s.pop();
  s.push().translate(-1.2, 0.2, 0.65).rotateZ(0.35).scale(1.55, 1.55, 0.65);
  r.draw('crescent3d', '#ffe8a2', { alpha, roughness: 0.14, emissive: 0.78 });
  s.pop();
  s.push().translate(1.0, 0, 0.85).scale(1.85);
  r.draw('star3d', '#fff6d8', { alpha, emissive: 0.88 });
  s.pop();
  s.push().translate(-1.8, -1.65, 0.75).scale(0.95, 1.15, 0.95);
  r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.52, doubleSided: true });
  s.pop();
  s.push().translate(-1.8, -2.55, 0.75).scale(0.68);
  r.draw('lowSphere', '#fff9e6', { alpha, emissive: 0.92 });
  s.pop();
  s.pop();

  const tiaraStageKey = stageKey ?? game?.level?.festivalId ?? game?.festivalId ?? (Number.isInteger(game?.chapterIndex) ? ('story-' + game.chapterIndex) : 'story-0');
  s.push().translate(0, 10.6, 11.4);
  draw3DShiguangBrowCelestialTiara(r, tiaraStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(8.2, 9.0, 9.8);
  draw3DShiguangTemplePearlWingBarrette(r, tiaraStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(-8.2, 9.0, 9.8);
  draw3DShiguangLeftTempleStarlightHairpin(r, tiaraStageKey, alpha, t, reducedMotion);
  s.pop();
  s.push().translate(0, 9.4, -12.2);
  draw3DShiguangCrownBackSolsticeComb(r, tiaraStageKey, alpha, t, reducedMotion);
  s.pop();
  for (const tSide of [-1, 1]) {
    s.push().translate(tSide * 6.4, 11.4, -9.6);
    draw3DShiguangCrownFlankTellurionHairpin(r, tiaraStageKey, tSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const bSide of [-1, 1]) {
    s.push().translate(bSide * 5.2, 12.2, 9.8);
    draw3DShiguangBrowFlankParallacticonPin(r, tiaraStageKey, bSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const iSide of [-1, 1]) {
    s.push().translate(iSide * 7.6, 12.8, 1.8);
    draw3DShiguangCrownArchInterferometerPin(r, tiaraStageKey, iSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const aSide of [-1, 1]) {
    s.push().translate(aSide * 9.2, 11.2, 7.6);
    draw3DShiguangTempleCrestAstrographHairpin(r, tiaraStageKey, aSide, alpha, t, reducedMotion);
    s.pop();
  }
  for (const eSide of [-1, 1]) {
    s.push().translate(eSide * 10.2, 4.6, 1.2);
    draw3DShiguangUpperEarHelixDrosometerStud(r, tiaraStageKey, eSide, alpha, t, reducedMotion);
    s.pop();
  }

  s.pop(); // head
  s.pop(); // orientation
  s.pop(); // world root
}

/**
 * Draw 3D Moss-Colored Companion Cat (小旅伴) with ear twitches, dilated eyes & playful paw-beckon.
 */
export function draw3DCompanionCat(r, view, facing = 1, yawOffset = 0) {
  if (!view || !Number.isFinite(view.x) || !Number.isFinite(view.y)) return;
  const s = r.stack;
  const t = finite(view.time, 0);
  const furMat = { roughness: 0.34, subsurface: 0.48, emissive: 0.46, rim: 0.90, rimColor: '#ffffff' };
  const catDir = finite(view.lookX, 0) < -0.18 ? -1 : finite(view.lookX, 0) > 0.18 ? 1 : (facing >= 0 ? 1 : -1);
  const yaw = catDir * 1.18 + clamp(finite(view.lookX, 0) * 0.14, -0.22, 0.22) + finite(yawOffset, 0);
  const playful = Boolean(view.happy || view.pawWave || finite(view.attention, 0) > 0.65);

  s.push().translate(view.x, -(view.y + finite(view.bob, 0)), -6).rotateY(yaw);
  // Dark-Velvet Contrast Moat + Crisp Golden Spotlight Pad (Zero Green)
  s.push().translate(0, 0.5, 0).scale(19.5, 0.5, 19.5);
  r.draw('cylinder', '#090e1c', { alpha: 0.60, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.1, 0).rotateX(Math.PI * 0.5).rotateZ(t > 0 ? t * 1.1 : 0.25).scale(17.0, 17.0, 1.2);
  r.draw('ringedDisc', '#ffe8a2', { alpha: playful ? 0.50 : 0.40, emissive: 0.92, aniso: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.4, 0).rotateX(Math.PI * 0.5).scale(18.2, 18.2, 1.25);
  r.draw('thinTorus', '#ffd878', { alpha: 0.74, emissive: 0.94, depthWrite: false });
  s.pop();

  const purrBreathe = t > 0 ? Math.sin(t * 2.8) * 0.032 : 0;
  const tailSwish = (finite(view.tailBend, 0) + (t > 0 ? Math.sin(t * 2.9) * 2.4 : 0)) * (playful ? 1.42 : 1);
  const tailLift = playful && t > 0 ? Math.cos(t * 5.8) * 1.8 : 0;
  // Fluffy Ginger-Apricot & Cream Tail with figure-8 joyful lift
  draw3DSegment(r, [0, 11, -9], [-2 + tailSwish * 0.4, 19 + tailLift * 0.5, -20], 3.7, '#ffa654', furMat, 'thickLimb');
  draw3DSegment(r, [-2 + tailSwish * 0.4, 19 + tailLift * 0.5, -20], [tailSwish * 0.9, 30.5 + tailLift, -17], 3.3, '#ffbe78', furMat, 'hairLock');
  s.push().translate(tailSwish * 0.92, 31.2 + tailLift, -16.8);
  s.push().scale(3.0);
  r.draw('lowSphere', '#fff8ec', furMat);
  s.pop();
  draw3DCompanionTailTipRibbonChime(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();

  // Plump Ginger-Apricot Postman Cat Body + Honey-Caramel Tabby Stripes + Warm Cream Belly
  s.push().translate(0, 18.2, 0).scale(13.6 * (1 + purrBreathe), 15.6 * (1 - purrBreathe * 0.5), 13.8 * (1 + purrBreathe));
  r.draw('sphere', '#ffaa5c', furMat);
  s.pop();
  for (const [sy, sz, sw] of [[21.5, -10.8, 9.2], [17.0, -12.0, 10.6], [12.8, -11.2, 8.8]]) {
    s.push().translate(0, sy, sz).rotateX(0.24).scale(sw, 1.7, 2.6);
    r.draw('softBox', '#de7834', furMat);
    s.pop();
  }
  s.push().translate(0, 17.4, 6.4).scale(8.8 * (1 + purrBreathe), 11.4, 7.8);
  r.draw('sphere', '#fff7ea', furMat);
  s.pop();

  // Single Clean Sunset-Coral Postman Bandana + Shining Brass Chime Bell + Gold Star Charm
  s.push().translate(0, 26.2, 1.2).rotateX(0.16).scale(9.6, 2.2, 9.2);
  r.draw('torus', '#ff5468', { roughness: 0.36, emissive: 0.30, rim: 0.72, rimColor: '#fff4d2' });
  s.pop();
  s.push().translate(0, 25.4, 10.6).scale(2.85);
  r.draw('sphere', '#ffd86b', { roughness: 0.16, emissive: 0.48, rim: 0.68 });
  s.pop();
  s.push().translate(2.8, 25.8, 10.2).rotateZ(-0.25).scale(1.45);
  r.draw('star3d', '#ffe89c', { roughness: 0.20, emissive: 0.64 });
  s.pop();
  s.push().translate(-3.2, 25.4, 10.1);
  draw3DCompanionLeftCollarPendulumFob(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();
  s.push().translate(3.4, 24.8, 10.1);
  draw3DCompanionRightCollarShellChime(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();
  s.push().translate(0, 22.8, 10.9);
  draw3DCompanionCollarPostageMedal(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();
  s.push().translate(0, 26.8, -8.8);
  draw3DCompanionNapeBandanaKnotClasp(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();

  // Clean Leather Postage-Stamp Courier Pouch + 16-Stage Bespoke Keepsake Charm
  s.push().translate(-8.8, 15.8, -0.6).rotateY(-0.22).rotateZ(0.16);
  s.push().scale(2.8, 4.2, 4.8);
  r.draw('softBox', '#a8643c', { roughness: 0.46, rim: 0.35 });
  s.pop();
  s.push().translate(-1.35, 0.6, 0).scale(0.65, 2.4, 3.2);
  r.draw('softBox', '#fff5dc', { roughness: 0.34, emissive: 0.20 });
  s.pop();
  s.push().translate(-1.6, 0.2, 0).scale(0.60, 0.85, 0.85);
  r.draw('lowSphere', '#ffd86b', { roughness: 0.18, emissive: 0.42 });
  s.pop();
  draw3DCompanionChapterCharm(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();
  s.push().translate(8.8, 16.0, -0.6).rotateY(0.22).rotateZ(-0.24);
  draw3DCompanionFlankScrollTubeCharm(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();
  s.push().translate(-8.8, 16.0, -0.6).rotateY(-0.22).rotateZ(0.24);
  draw3DCompanionLeftFlankSextantCharm(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();

  // Four Soft Cream Paws with Rosy Toe-Bean Pads
  for (const side of [-1, 1]) {
    const beckon = playful && t > 0 && side === 1;
    const pawY = beckon ? 11.8 + Math.sin(t * 5.2) * 2.5 : 3.4;
    const pawZ = beckon ? 10.0 : 5.2;
    if (beckon) {
      draw3DSegment(r, [6.4, 14.5, 4.5], [6.6, pawY, pawZ], 3.0, '#ffaa5c', furMat);
    }
    s.push().translate(side * 5.4, pawY, pawZ).scale(4.4, 3.0, 5.4);
    r.draw('sphere', '#fff7ea', furMat);
    s.pop();
    if (side === 1) {
      s.push().translate(5.4, pawY + 1.55, pawZ - 0.55);
      draw3DCompanionForepawPostbellBracelet(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
      s.pop();
    } else {
      s.push().translate(-5.4, pawY + 1.55, pawZ - 0.55);
      draw3DCompanionLeftForepawPostmarkCuff(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
      s.pop();
    }
    s.push().translate(side * 5.4, pawY - 0.25, pawZ + 4.45).scale(1.65, 1.25, 0.85);
    r.draw('lowSphere', '#ffa6b4', { roughness: 0.48 });
    s.pop();
    s.push().translate(side * 6.0, 3.2, -4.2).scale(4.1, 2.8, 4.8);
    r.draw('lowSphere', '#f5a050', furMat);
    s.pop();
    s.push().translate(side * 6.6, 4.6, -4.2);
    draw3DCompanionHindpawAnkletChime(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', side, playful, t);
    s.pop();
  }

  const pitch = clamp(finite(view.lookY, 0) * 0.18, -0.32, 0.22) - finite(view.attention, 0) * 0.12;
  const roll = -finite(view.headTilt, 0) + (playful && t > 0 ? Math.sin(t * 2.4) * 0.09 : 0);
  s.push().translate(0, 33.2, 2.4).rotateX(pitch).rotateZ(roll);

  // Round Ginger-Apricot & Cream Kitty Head + Forehead Tabby Stripes
  s.push().scale(14.2, 12.6, 12.8);
  r.draw('sphere', '#ffb266', furMat);
  s.pop();
  for (const fx of [-2.4, 0, 2.4]) {
    s.push().translate(fx, 8.2, 10.6).rotateX(-0.35).scale(0.85, 2.4, 0.9);
    r.draw('softBox', '#de7834', furMat);
    s.pop();
  }
  s.push().translate(1.8, 11.6, 2.4);
  draw3DCompanionCrownPostcapBadge(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();
  s.push().translate(-1.8, 11.6, 2.4);
  draw3DCompanionLeftCrownOrreryCrest(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
  s.pop();

  const earLift = finite(view.earLift, 0) * 0.5;
  for (const side of [-1, 1]) {
    const earTwitch = t > 0 && side > 0 && Math.sin(t * 1.9) > 0.88 ? Math.sin(t * 18) * 0.12 : 0;
    s.push().translate(side * 9.2, 10.8 + earLift, 0.6).rotateZ(side * (-0.30 + earTwitch)).rotateX(0.12);
    s.push().scale(5.2, 9.0, 4.2);
    r.draw('cone', '#ffa24e', furMat);
    s.pop();
    s.push().translate(0, -0.5, 1.5).scale(3.0, 5.8, 2.0);
    r.draw('cone', '#ffa8b6', { roughness: 0.52, subsurface: 0.55 });
    s.pop();
    if (side === -1) {
      s.push().translate(-3.4, -1.2, 1.8);
      draw3DCompanionEarPostalClipCharm(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
      s.pop();
    } else {
      s.push().translate(3.4, -1.2, 1.8);
      draw3DCompanionRightEarSundialStud(r, view.stageKey ?? view.festivalId ?? view.chapterIndex ?? 'story-0', playful, t);
      s.pop();
    }
    s.pop();
  }

  const blink = clamp(finite(view.blink, 1), 0.1, 1);
  const lx = clamp(finite(view.lookX, 0), -1.3, 1.3) * 0.55;
  const ly = clamp(-finite(view.lookY, 0), -1.3, 1.3) * 0.45;
  const eyeScale = playful ? 1.16 : 1.04;
  const whiskerFlutter = t > 0 ? Math.sin(t * 4.5) * 0.45 : 0;
  for (const side of [-1, 1]) {
    s.push().translate(side * 8.4, -2.6, 9.6).rotateY(side * 0.36).scale(2.8, 1.7, 1.1);
    r.draw('lowSphere', '#ff98a8', { alpha: 0.58, depthWrite: false });
    s.pop();

    s.push().translate(side * 5.2, 1.3, 11.0).rotateY(side * 0.22);
    if (view.happy) {
      s.push().translate(0, 0.6, 0.9).scale(3.1, 1.5, 1.2);
      r.draw('arch', '#232846', { roughness: 0.3 });
      s.pop();
    } else {
      s.push().scale(3.25 * eyeScale, 3.95 * blink * eyeScale, 1.6);
      r.draw('sphere', '#232846', { roughness: 0.12 });
      s.pop();
      if (blink > 0.3) {
        s.push().translate(lx - 0.6, (ly + 0.9) * blink, 1.35).scale(1.12 * eyeScale, 1.32 * eyeScale, 0.55);
        r.draw('lowSphere', '#fffbe6', { emissive: 0.98, roughness: 0.06 });
        s.pop();
        s.push().translate(lx + 0.7, (ly - 0.7) * blink, 1.30).scale(0.55 * eyeScale);
        r.draw('lowSphere', '#a8dcff', { emissive: 0.92 });
        s.pop();
      }
    }
    s.pop();
    draw3DSegment(r, [side * 8.0, -2.2, 9.8], [side * 15.2, -1.4 + whiskerFlutter, 10.6], 0.44, '#fffaf0', furMat);
    draw3DSegment(r, [side * 8.0, -3.5, 9.6], [side * 14.6, -4.1 + whiskerFlutter * 0.7, 10.2], 0.44, '#fffaf0', furMat);
  }

  for (const side of [-1, 1]) {
    s.push().translate(side * 2.7, -3.3, 11.5).scale(3.5, 2.6, 2.5);
    r.draw('lowSphere', '#fff8ee', furMat);
    s.pop();
  }
  s.push().translate(0, -1.9, 13.4).scale(1.75, 1.35, 1.4);
  r.draw('lowSphere', '#ff8698', { roughness: 0.40 });
  s.pop();

  if (view.happy || playful) {
    s.push().translate(15.5, 14.5 + (t > 0 ? Math.sin(t * 3.6) * 1.6 : 0), 4.5).rotateY(t * 2).scale(3.6);
    r.draw(view.happy ? 'heart3d' : 'star3d', view.happy ? '#ff8aa8' : '#ffe498', { emissive: 0.90, roughness: 0.18 });
    s.pop();
  }

  s.pop(); // head
  s.pop(); // root
}

/**
 * Draw all 10 3D Festival Host Friends with warm greeting head-tilts & festive sparkles.
 */
/** 绘制十位四季节庆使者的 3D 立体角色模型、手持信物与呼吸微动画。 */
export function draw3DFestivalNPC(r, {
  festivalId = 'halloween',
  x = 0,
  y = 0,
  lookX = 0,
  near = false,
  dress = null,
  theme = null,
  time = 0,
  reducedMotion = false,
  yawOffset = 0,
}) {
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const breathe = reducedMotion ? 0 : Math.sin(t * 1.8) * 1.4;
  const npcDir = lookX >= 0 ? 1 : -1;
  const yaw = npcDir * (near ? 1.06 : 1.18) + clamp(lookX, -1, 1) * 0.16 + finite(yawOffset, 0);
  const coatCol = dress?.coat || '#fffbf2';
  const trimCol = dress?.trim || '#fffdf8';
  const scarfCol = dress?.scarf || '#ff2e55';
  const lightCol = theme?.light || '#ffe69c';
  const clothMat = { roughness: 0.32, subsurface: 0.34, emissive: 0.46, rim: 0.92, rimColor: '#ffffff' };
  const furMat = { roughness: 0.34, subsurface: 0.48, emissive: 0.44, rim: 0.90, rimColor: '#ffffff' };

  s.push().translate(x, -y + breathe, -8).rotateY(yaw);

  // Permanent Dark-Velvet Contrast Moat + Warm Golden Host Spotlight Ring
  s.push().translate(0, 0.6, 0).scale(24.0, 0.55, 24.0);
  r.draw('cylinder', '#090e1c', { alpha: 0.60, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.1, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.25 : t * 0.85).scale(20.5, 20.5, 1.2);
  r.draw('ringedDisc', '#ffe8a2', { alpha: near ? 0.54 : 0.40, emissive: 0.94, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.5, 0).rotateX(Math.PI * 0.5).scale(22.4, 22.4, 1.3);
  r.draw('thinTorus', near ? '#fff4be' : '#ffd84d', { alpha: near ? 0.86 : 0.70, emissive: 0.96, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.8, 20.6);
  draw3DNpcWelcomePedestalCrest(r, festivalId, near, t, reducedMotion);
  s.pop();
  s.push().translate(-15.5, 1.2, -14.5);
  draw3DNpcRearSanctuaryLanternPost(r, festivalId, near, t, reducedMotion);
  s.pop();

  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 5.8, 16, 0], [side * 6.4, 3, 0], 3.3, '#fffbf2', clothMat);
    s.push().translate(side * 6.8, 2.4, 2.2).scale(5.6, 3.8, 9.0);
    r.draw('softBox', '#ff3358', { roughness: 0.32, emissive: 0.42, rim: 0.86, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(side * 6.8, 4.4, 0.8).scale(3.6, 1.4, 3.6);
    r.draw('cylinder', '#ffd84d', { roughness: 0.20, emissive: 0.64 });
    s.pop();
  }

  if (festivalId === 'thanksgiving') {
    draw3DSegment(r, [-14, 58, -7], [-26, 18, -9], 2.4, '#c48c62', clothMat);
    s.push().translate(-14, 62, -7).scale(8.5, 11.5, 6.5);
    r.draw('sphere', '#f2c48d', clothMat);
    s.pop();
  } else if (festivalId === 'dragonboat') {
    draw3DSegment(r, [-14, 58, -7], [-24, 16, -9], 2.2, '#dcd4a8', clothMat);
    s.push().translate(-13, 62, -7).rotateZ(-0.35).scale(7.5, 15, 2.4);
    r.draw('softBox', '#f0e2a8', clothMat);
    s.pop();
  } else if (festivalId === 'valentine' || festivalId === 'qixi') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 10, 38, -6).rotateY(side * -0.4).rotateZ(side * -0.35).scale(11, 16, 2.8);
      r.draw('wing', festivalId === 'qixi' ? '#ffe09e' : '#fff0f5', furMat);
      s.pop();
    }
  }

  if (near) {
    const bellY = 58 + (reducedMotion ? 0 : Math.sin(t * 3.0) * 1.8);
    s.push().translate(-18.5, bellY, 6.5).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#ffd874', { roughness: 0.18, emissive: 0.82 });
    s.pop();
    s.push().translate(-18.5, bellY + 2.4, 6.5).rotateY(reducedMotion ? 0.2 : t * 2.4).scale(1.45);
    r.draw('star3d', '#fff4be', { emissive: 0.96 });
    s.pop();
  }
  s.push().translate(0, 32, 0).scale(16.8, 40, 13.4);
  r.draw('coat', coatCol, clothMat);
  s.pop();
  s.push().translate(0, 13.2, 0).scale(16.2, 2.2, 13.0);
  r.draw('torus', trimCol, clothMat);
  s.pop();
  for (const hSide of [-1, 1]) {
    s.push().translate(hSide * 8.4, 12.6, 8.8).scale(1.55, 1.25, 1.55);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: near ? 0.64 : 0.30 });
    s.pop();
    s.push().translate(hSide * 8.4, 14.1, 9.0).rotateZ(Math.PI * 0.5).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: near ? 0.68 : 0.32 });
    s.pop();
  }
  s.push().translate(0, 50, 1.2).scale(12.2, 4.4, 11.4);
  r.draw('torus', scarfCol, clothMat);
  s.pop();
  for (const eSide of [-1, 1]) {
    const chimeTilt = near && !reducedMotion ? Math.sin(t * 4.2 + eSide) * 0.12 : 0;
    s.push().translate(eSide * 14.2, 48.2, 1.5).rotateZ(eSide * -0.24 + chimeTilt);
    s.push().scale(3.6, 1.1, 3.2);
    r.draw('thinTorus', trimCol, { roughness: 0.22, emissive: 0.28 });
    s.pop();
    s.push().translate(eSide * 1.6, -2.2, 0).scale(1.85, 2.1, 1.85);
    r.draw('bellDome', '#f4cf7c', { roughness: 0.18, emissive: near ? 0.62 : 0.30 });
    s.pop();
    s.pop();
  }
  s.push().translate(0, 48.8, 11.9).scale(3.6, 3.6, 0.75);
  r.draw('ringedDisc', '#ffe8a8', { alpha: 0.58, emissive: near ? 0.86 : 0.42, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 48.8, 12.2).rotateZ(-Math.PI * 0.5).scale(2.8, 2.8, 1.5);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: near ? 0.68 : 0.32 });
  s.pop();
  s.push().translate(0, 46.2, 12.3).scale(1.25);
  r.draw('star3d', '#fff6dc', { emissive: near ? 0.90 : 0.45 });
  s.pop();
  for (const bSide of [-1, 1]) {
    s.push().translate(bSide * 3.1, 49.0, 12.0).rotateZ(bSide * -0.26).scale(bSide * 2.4, 1.25, 0.82);
    r.draw('wing', '#ffeab4', { roughness: 0.20, emissive: near ? 0.74 : 0.38 });
    s.pop();
  }
  s.push().translate(0, 48.8, 12.9).rotateZ(reducedMotion ? 0.2 : t * 1.8).scale(1.65);
  r.draw('star3d', '#fff6d8', { roughness: 0.14, emissive: near ? 0.92 : 0.48 });
  s.pop();
  for (const by of [41, 31, 21]) {
    s.push().translate(1.8, by, 10.6).scale(1.5);
    r.draw('lowSphere', trimCol, { roughness: 0.25 });
    s.pop();
  }

  const waveY = near && !reducedMotion ? Math.sin(t * 3.8) * 4.2 + 5 : (reducedMotion ? 0 : Math.sin(t * 2) * 2);
  draw3DSegment(r, [-14.5, 46, 0], [-22, 28, 7], 3.5, trimCol, clothMat, 'thickLimb');
  s.push().translate(-22.5, 27.5, 7.5).scale(3.4);
  r.draw('sphere', '#eadbc0', furMat);
  s.pop();
  draw3DSegment(r, [14.5, 46, 0], [22.5, 31 + waveY, 8.5], 3.5, trimCol, clothMat, 'thickLimb');
  s.push().translate(23, 30.5 + waveY, 9.0).scale(3.4);
  r.draw('sphere', '#eadbc0', furMat);
  s.pop();

  // Signature Held Festive Keepsake Prop for each Seasonal Host Friend!
  if (festivalId === 'lantern') {
    s.push().translate(25, 21.5 + waveY, 10.5);
    s.push().translate(0, 6.2, 0).scale(6.8, 3.6, 6.8);
    r.draw('bellDome', '#ecc478', { roughness: 0.20, emissive: 0.30, aniso: 0.72 });
    s.pop();
    s.push().scale(6.2, 8.2, 6.2);
    r.draw('sphere', '#f5b28a', { emissive: 0.82, roughness: 0.24 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.4, 1.4, 0.6).rotateZ(side * -0.28).scale(side * 3.8, 2.1, 1.1);
      r.draw('wing', '#ffe6a8', { roughness: 0.22, emissive: 0.56 });
      s.pop();
    }
    s.push().translate(0, -7.8, 0).scale(2.1, 6.8, 1.6);
    r.draw('twistedRibbon', '#df6270', clothMat);
    s.pop();
    s.pop();
  } else if (festivalId === 'newyear') {
    s.push().translate(0, 35, 11.4);
    s.push().scale(8.2, 8.2, 2.8);
    r.draw('cylinder', '#e8d4b2', { roughness: 0.28 });
    s.pop();
    s.push().translate(0, 0, 1.6).scale(8.8, 8.8, 1.4);
    r.draw('thinTorus', '#f2cf84', { roughness: 0.2, emissive: 0.35 });
    s.pop();
    s.push().translate(0, 8.8, 0.8).scale(2.4, 2.2, 2.4);
    r.draw('bellDome', '#f4cf7e', { roughness: 0.18, emissive: 0.46 });
    s.pop();
    s.push().translate(0, 0.2, 2.2).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
    r.draw('crescent3d', '#fff0b8', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.6, 2.4, 1.2).rotateZ(side * -0.28).scale(side * 3.8, 2.0, 1.1);
      r.draw('wing', '#ffe6a2', { roughness: 0.22, emissive: 0.54 });
      s.pop();
    }
    s.pop();
  } else if (festivalId === 'halloween') {
    s.push().translate(-23, 21.5, 9.0);
    s.push().scale(5.6, 4.8, 5.6);
    r.draw('sphere', '#f29e54', { roughness: 0.36, emissive: 0.32 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.8, 1.2, 0.4).rotateZ(side * -0.34).scale(side * 3.6, 2.0, 1.1);
      r.draw('wing', '#8ec8ff', { roughness: 0.26, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(0, 5.8, 1.2).scale(1.8, 1.8, 1.8);
    r.draw('bellDome', '#f4d082', { roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 4.5, 0).scale(4.6, 3.8, 1.4);
    r.draw('arch', '#1e3888', clothMat);
    s.pop();
    s.pop();
  } else if (festivalId === 'christmas') {
    s.push().translate(-23, 25.5, 9.5).rotateY(0.35);
    s.push().scale(6.2, 6.2, 2.0);
    r.draw('torus', '#ffd878', clothMat);
    s.pop();
    s.push().translate(0, 5.2, 0.8).scale(2.2);
    r.draw('heart3d', '#ff4d68', { emissive: 0.46 });
    s.pop();
    s.pop();
  } else if (festivalId === 'spring') {
    s.push().translate(-23, 26.5, 9.2).rotateZ(0.28);
    s.push().scale(2.6, 12.5, 2.6);
    r.draw('cylinder', '#d44c5c', clothMat);
    s.pop();
    for (const sy of [-6.5, 6.5]) {
      s.push().translate(0, sy, 0).scale(3.1, 1.4, 3.1);
      r.draw('cylinder', '#f5d588', { roughness: 0.22 });
      s.pop();
    }
    s.pop();
  } else if (festivalId === 'valentine') {
    s.push().translate(-22.5, 28.5, 9.5).rotateZ(0.24);
    s.push().scale(3.6, 7.5, 3.6);
    r.draw('cone', '#f2d4de', clothMat);
    s.pop();
    s.push().translate(0, 4.8, 0).scale(3.2);
    r.draw('sphere', '#e66486', { emissive: 0.32, roughness: 0.32 });
    s.pop();
    s.pop();
  } else if (festivalId === 'midautumn') {
    s.push().translate(-23, 26.5, 9.8);
    s.push().scale(6.5, 1.2, 6.5);
    r.draw('cylinder', '#f5efe4', { roughness: 0.26 });
    s.pop();
    s.push().translate(0, 2.0, 0).scale(4.4, 2.6, 4.4);
    r.draw('cylinder', '#dba262', { roughness: 0.36 });
    s.pop();
    s.push().translate(0, 4.2, 0.8).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.0);
    r.draw('crescent3d', '#ffe496', { roughness: 0.18, emissive: 0.62 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.8, 2.6, 0.4).rotateZ(side * -0.26).scale(side * 3.4, 1.8, 1.0);
      r.draw('wing', '#fff4dc', { roughness: 0.22, emissive: 0.48 });
      s.pop();
    }
    s.pop();
  } else if (festivalId === 'qixi') {
    s.push().translate(-23, 28.5, 9.6).rotateZ(0.3);
    s.push().scale(5.8, 5.8, 1.1);
    r.draw('sphere', '#6e9cf4', { roughness: 0.32, emissive: 0.22 });
    s.pop();
    s.push().translate(-1.0, 0.4, 0.85).rotateZ(0.35).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#fff0be', { emissive: 0.85, roughness: 0.18 });
    s.pop();
    s.push().translate(1.2, 0.8, 0.9).scale(1.85);
    r.draw('star3d', '#ffe4a2', { emissive: 0.82 });
    s.pop();
    s.pop();
  } else if (festivalId === 'thanksgiving') {
    // Warm Golden Autumn Pumpkin-Berry Tart on Ceramic Dish
    s.push().translate(-23, 26.5, 9.6);
    s.push().scale(6.6, 1.4, 6.6);
    r.draw('cylinder', '#f7efe2', { roughness: 0.26 });
    s.pop();
    s.push().translate(0, 2.0, 0).scale(5.2, 2.4, 5.2);
    r.draw('taperCyl', '#df9b52', { roughness: 0.36, emissive: 0.18 });
    s.pop();
    s.push().translate(0, 3.6, 0).scale(1.8);
    r.draw('sphere', '#d94e5a', { roughness: 0.24, emissive: 0.28 });
    s.pop();
    s.push().translate(2.4, 3.8, 1.4).scale(1.6, 1.7, 1.6);
    r.draw('bellDome', '#e8be6e', { roughness: 0.20, emissive: 0.42 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.2, 2.4, 0.4).rotateZ(side * -0.28).scale(side * 3.4, 1.8, 1.0);
      r.draw('wing', '#ffe29e', { roughness: 0.24, emissive: 0.46 });
      s.pop();
    }
    s.pop();
  } else if (festivalId === 'dragonboat') {
    // Golden-Honey Silk Zongzi with Crimson-Gold Cord
    s.push().translate(-23, 27.5, 9.6).rotateZ(0.22);
    s.push().scale(4.6, 6.8, 4.6);
    r.draw('cone', '#e8b45a', { roughness: 0.38, subsurface: 0.35 });
    s.pop();
    s.push().translate(0, -1.0, 0).scale(4.2, 1.2, 4.2);
    r.draw('torus', '#fff0be', { roughness: 0.26 });
    s.pop();
    s.push().translate(0, -5.2, 0).scale(1.4, 4.8, 1.2);
    r.draw('twistedRibbon', '#e86a78', { roughness: 0.34, emissive: 0.28 });
    s.pop();
    s.pop();
  }
  if (near) {
    s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.3 : t * 1.1).scale(22, 22, 1.6);
    r.draw('ringedDisc', lightCol, { alpha: 0.34, emissive: 0.82, aniso: 0.92, depthWrite: false });
    s.pop();
    if (!reducedMotion) {
      for (const side of [-1, 1]) {
        const lift = Math.sin(t * 2.6 + side) * 3.5;
        s.push().translate(side * 18, 34 + lift, -4).rotateY(t * 2.2 * side).rotateZ(side * -0.22).scale(2.4, 12.5, 2.4);
        r.draw('twistedRibbon', side < 0 ? lightCol : scarfCol, { alpha: 0.52, emissive: 0.86, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
  }

  const greetTilt = near && !reducedMotion ? Math.sin(t * 2.2) * 0.08 + 0.05 : 0;
  s.push().translate(0, 70, 1.5).rotateZ(greetTilt);
  if (near && !reducedMotion) {
    s.push().translate(22, 16 + Math.sin(t * 3.2) * 2, 8).rotateY(t * 2).scale(3.2);
    r.draw(festivalId === 'valentine' ? 'heart3d' : 'star3d', lightCol, { emissive: 0.88 });
    s.pop();
  }

  if (festivalId === 'halloween') {
    for (let k = 0; k < 3; k++) {
      s.push().rotateY((k * Math.PI) / 3).scale(18.5, 15.2, 14.5);
      r.draw('sphere', '#ec9f5c', { roughness: 0.45, subsurface: 0.35 });
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.5, 2.2, 14.8).scale(3.2, 3.8, 1.5);
      r.draw('cone', '#ffe79e', { emissive: 0.92 });
      s.pop();
    }
    s.push().translate(0, -4.8, 14.6).scale(7.5, 2.8, 1.5);
    r.draw('arch', '#ffe79e', { emissive: 0.9 });
    s.pop();
    s.push().translate(0, 14.5, 0).rotateZ(-0.1);
    s.push().scale(22, 2.4, 22);
    r.draw('cylinder', '#1c3480', clothMat);
    s.pop();
    s.push().translate(0, 11, 0).scale(12.5, 22, 12.5);
    r.draw('cone', '#2c50ad', clothMat);
    s.pop();
    s.pop();
  } else if (festivalId === 'newyear') {
    s.push().scale(18.2, 17.5, 16.8);
    r.draw('sphere', '#968476', furMat);
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.5, 14.5, 0).rotateZ(side * -0.35).scale(5.2, 10.5, 4.2);
      r.draw('cone', '#8a786a', furMat);
      s.pop();
      s.push().translate(side * 7.2, 1.2, 13.8).scale(7.2, 8.2, 2.2);
      r.draw('sphere', '#e6d0ac', furMat);
      s.pop();
      s.push().translate(side * 7.0, 1.2, 15.6).scale(3.6, 4.2, 1.4);
      r.draw('sphere', '#182e74', { roughness: 0.16 });
      s.pop();
      s.push().translate(side * 7.5, 2.2, 16.8).scale(1.2);
      r.draw('lowSphere', lightCol, { emissive: 0.9 });
      s.pop();
    }
    s.push().translate(0, -3.5, 16.8).rotateX(Math.PI).scale(3.4, 5.8, 3.4);
    r.draw('cone', '#d9ae6c', { roughness: 0.3 });
    s.pop();
    s.push().translate(0, 21, 2).scale(4.2);
    r.draw('star3d', lightCol, { emissive: 0.85 });
    s.pop();
  } else {
    const furMap = {
      thanksgiving: '#d49c72', christmas: '#d6ae86', spring: '#da9888',
      dragonboat: '#f2d4b0', qixi: '#f8ecec', lantern: '#f5ead6',
      midautumn: '#fff6ec', valentine: '#faecee',
    };
    const furCol = furMap[festivalId] || '#dfd2b6';
    s.push().scale(17.2, 16.2, 16.2);
    r.draw('sphere', furCol, furMat);
    s.pop();
    if (festivalId === 'qixi') {
      s.push().translate(0, 4.5, -1.2).scale(17.6, 12.8, 16.5);
      r.draw('sphere', '#224298', furMat);
      s.pop();
    }
    if (festivalId === 'valentine' || festivalId === 'qixi') {
      s.push().translate(0, -2.5, 16.6).rotateX(Math.PI * 0.5).scale(3.4, 6.5, 3.2);
      r.draw('cone', '#cfa27e', { roughness: 0.35 });
      s.pop();
    } else {
      s.push().translate(0, -3.8, 13.8).scale(7.5, 5.5, 4.5);
      r.draw('sphere', '#f0dec0', furMat);
      s.pop();
      s.push().translate(0, -2.2, 17.6).scale(2.6, 1.9, 2.0);
      r.draw('lowSphere', festivalId === 'christmas' ? '#d45f66' : '#7d6964', { emissive: festivalId === 'christmas' ? 0.45 : 0, roughness: 0.3 });
      s.pop();
    }
    const blink = !reducedMotion && Math.sin(t * 1.4) > 0.985 ? 0.2 : 1;
    for (const side of [-1, 1]) {
      s.push().translate(side * 9.6, -2.2, 13.4).rotateY(side * 0.34).scale(2.8, 1.6, 1.0);
      r.draw('lowSphere', '#f49aa6', { alpha: 0.56, depthWrite: false });
      s.pop();
      s.push().translate(side * 6.4, 1.4, 14.8).rotateY(side * 0.2);
      s.push().scale(2.8, 3.6 * blink, 1.5);
      r.draw('sphere', '#182e74', { roughness: 0.16 });
      s.pop();
      if (blink > 0.4) {
        s.push().translate(0.5, 0.9 * blink, 1.3).scale(0.95);
        r.draw('lowSphere', lightCol, { emissive: 0.92 });
        s.pop();
      }
      s.pop();
    }
    if (!(festivalId === 'valentine' || festivalId === 'qixi')) {
      s.push().translate(0, -5.6, 16.8).rotateZ(Math.PI).scale(2.4, 1.1, 1.0);
      r.draw('arch', '#a83e56', { roughness: 0.4 });
      s.pop();
    }
    if (festivalId === 'thanksgiving') {
      s.push().translate(0, 14.5, 0).scale(15.5, 6.5, 15.5);
      r.draw('cylinder', '#e5dcc4', clothMat);
      s.pop();
      for (const px of [-6.5, 0, 6.5]) {
        s.push().translate(px, 20.5, 0).scale(7.8, 7.5, 7.8);
        r.draw('sphere', '#f5ecda', clothMat);
        s.pop();
      }
    } else if (festivalId === 'christmas') {
      for (const side of [-1, 1]) {
        draw3DSegment(r, [side * 9, 13, 0], [side * 15, 28, 1], 1.8, '#9d8768', clothMat);
        draw3DSegment(r, [side * 12, 21, 0.5], [side * 20, 26, 2], 1.4, '#9d8768', clothMat);
      }
      s.push().translate(0, 13.8, 0).scale(16.2, 3.8, 16.2);
      r.draw('torus', '#f5eee0', clothMat);
      s.pop();
      s.push().translate(2, 22, -1).rotateZ(-0.24).scale(12, 15, 12);
      r.draw('cone', '#c4586a', clothMat);
      s.pop();
      s.push().translate(6.5, 27.5, -1.2).scale(2.2, 1.9, 2.2);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.52 });
      s.pop();
    } else if (festivalId === 'spring') {
      s.push().translate(0, 13.5, 0).scale(15.5, 4.2, 15.5);
      r.draw('torus', '#c24e62', clothMat);
      s.pop();
      s.push().translate(0, 14.8, 15.2).scale(2.2, 1.8, 2.2);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.56 });
      s.pop();
      for (const side of [-1, 1]) {
        s.push().translate(side * 11, 21, 1).rotateZ(side * -0.28).scale(3.6, 10.5, 3.6);
        r.draw('cone', '#f0cf88', { roughness: 0.25 });
        s.pop();
      }
    } else if (festivalId === 'lantern' || festivalId === 'midautumn') {
      const droopy = festivalId === 'lantern';
      for (const side of [-1, 1]) {
        s.push().translate(side * 8.2, droopy ? 18 : 24, 0).rotateZ(side * (droopy ? -0.32 : -0.1)).scale(4.0, 12.5, 2.6);
        r.draw('sphere', furCol, furMat);
        s.pop();
      }
    } else if (festivalId === 'dragonboat') {
      s.push().translate(0, 17.5, 0).scale(24, 11.5, 24);
      r.draw('cone', '#e8be6e', clothMat);
      s.pop();
    } else if (festivalId === 'valentine') {
      s.push().translate(0, 14.2, 2.8).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.68 });
      s.pop();
      for (const fSide of [-1, 1]) {
        s.push().translate(fSide * 4.2, 15.6, 2.8).rotateZ(fSide * 0.25).scale(fSide * 2.8, 1.5, 0.9);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.62 });
        s.pop();
      }
      s.push().translate(0, 15.5, 3).scale(4.8);
      r.draw('heart3d', '#eb9cb6', { emissive: 0.4, roughness: 0.3 });
      s.pop();
    } else if (festivalId === 'qixi') {
      s.push().translate(3.5, 16.2, 3.8).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.1);
      r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.72 });
      s.pop();
      for (const qSide of [-1, 1]) {
        s.push().translate(3.5 + qSide * 4.0, 17.5, 3.8).rotateZ(qSide * -0.24).scale(qSide * 2.8, 1.5, 0.9);
        r.draw('wing', '#fff6de', { roughness: 0.20, emissive: 0.66 });
        s.pop();
      }
      s.push().translate(3.5, 17.5, 4).scale(4.4);
      r.draw('star3d', '#ffe3a2', { emissive: 0.82 });
      s.pop();
    }
  }
  s.pop(); // head
  s.pop(); // root
}

/** 绘制主线旅途 3D 伙伴（绒绒飞蛾、归先生怀表守夜人与蓝页星鲸）。 */
export function draw3DStoryNPC(r, view, time = 0, reducedMotion = false, yawOffset = 0) {
  if (!view || !['moth', 'keeper', 'whale'].includes(view.motif)) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const x = finite(view.x), y = finite(view.y);
  const lookDx = finite(view.look?.x, x) - x;
  const npcDir = lookDx >= 0 ? 1 : -1;
  const yaw = npcDir * (view.near ? 1.06 : 1.18) + clamp(lookDx / 180, -1, 1) * 0.16 + finite(yawOffset, 0);
  const breathe = reducedMotion ? 0 : Math.sin(t * 1.6) * 0.9;
  const open = Boolean(view.near && (view.form === 'soul' || view.stationTicket?.phase === 'returning') && view.capOpen);
  const lift = (open ? 10 : view.talking ? 3.5 : 0);

  s.push().translate(x, -y, -8);
  // v129.0.0: Permanent Dark-Velvet Contrast Moat + Warm Golden Story-Friend Spotlight Ring
  s.push().translate(0, 0.5, 0).scale(25.0, 0.55, 25.0);
  r.draw('cylinder', '#090e1c', { alpha: 0.54, roughness: 0.92, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.0, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 0.7).scale(22.5, 22.5, 1.2);
  r.draw('ringedDisc', '#ffe8a4', { alpha: 0.44, emissive: 0.92, doubleSided: true, depthWrite: false });
  s.pop();
  s.push().translate(0, 1.35, 0).rotateX(Math.PI * 0.5).scale(24.2, 24.2, 1.3);
  r.draw('thinTorus', '#ffd878', { alpha: 0.70, emissive: 0.94, depthWrite: false });
  s.pop();
  const storyNpcStageKey = Number.isInteger(view.chapterIndex) ? ('story-' + view.chapterIndex) : (view.motif === 'whale' ? 'story-3' : view.motif === 'keeper' ? 'story-1' : 'story-0');
  s.push().translate(0, 1.8, 22.4);
  draw3DNpcWelcomePedestalCrest(r, storyNpcStageKey, Boolean(view.near || open), t, reducedMotion);
  s.pop();
  s.push().translate(-16.5, 1.2, -15.5);
  draw3DNpcRearSanctuaryLanternPost(r, storyNpcStageKey, Boolean(view.near || open), t, reducedMotion);
  s.pop();

  if (view.motif === 'whale') {
    const bob = reducedMotion ? 0 : Math.sin(t * 1.6) * 2.6;
    const swim = reducedMotion ? 0 : Math.sin(t * 2.4) * 0.12;
    s.push().translate(0, 38 + bob, 0).rotateY(clamp(lookDx / 220, -1, 1) * 0.28 - 0.18 + finite(yawOffset, 0) * 0.5).rotateZ(swim * 0.35);

    s.push().translate(0, -2, 0).rotateX(Math.PI * 0.46).rotateZ(reducedMotion ? 0.2 : t * 0.45).scale(36.5, 24.5, 2.2);
    r.draw('ringedDisc', '#ffe8a8', { alpha: 0.46, emissive: 0.88, aniso: 0.95, depthWrite: false });
    s.pop();
    s.push().scale(28.5, 16.8, 17.8);
    r.draw('sphere', '#9ecfff', { roughness: 0.26, subsurface: 0.50, emissive: 0.50, rim: 0.92, rimColor: '#ffffff' });
    s.pop();
    for (const side of [-1, 1]) {
      for (const [fx, fy, fz, fs] of [[-8.5, 4.5, 15.8, 1.15], [1.2, 6.2, 15.2, 0.95], [9.8, 3.2, 13.5, 1.25]]) {
        s.push().translate(fx, fy, side * fz).scale(fs);
        r.draw('lowSphere', fx > 0 ? '#ffeaa8' : '#e6f4ff', { emissive: 0.90, roughness: 0.15 });
        s.pop();
      }
    }
    s.push().translate(-2, -4.5, 2.5).scale(22.2, 11.2, 14.6);
    r.draw('sphere', '#fffdf8', { roughness: 0.32, subsurface: 0.42, emissive: 0.48, rim: 0.88, rimColor: '#ffffff' });
    s.pop();
    draw3DSegment(r, [20, 1, 0], [36, 4 + Math.sin(t * 2.4) * 4, 0], 7.5, '#6a9ed8', { roughness: 0.42 }, 'hairLock');
    for (const side of [-1, 1]) {
      const flukeY = 5 + Math.sin(t * 2.4) * 4;
      s.push().translate(37, flukeY, side * 7.5).rotateY(side * 0.35).rotateZ(0.3).scale(8.8, 2.2, 6.4);
      r.draw('wing', '#b8dcff', { roughness: 0.38, rim: 0.50, emissive: 0.18 });
      s.pop();
      s.push().translate(-4, -9, side * 14).rotateX(side * (0.55 + swim)).scale(9.8, 2.2, 5.4);
      r.draw('wing', '#a8d2ff', { roughness: 0.40, emissive: 0.16 });
      s.pop();
    }
    s.push().translate(-16.5, 16.8, 0).rotateY(reducedMotion ? 0.2 : t * 1.8).scale(1.95);
    r.draw('star3d', '#fff6dc', { emissive: view.near || open ? 0.94 : 0.56 });
    s.pop();
    s.push().translate(-16.5, 18.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? -0.2 : t * 1.8).scale(5.4, 5.4, 0.9);
    r.draw('thinTorus', '#ffe89c', { alpha: view.near || open ? 0.86 : 0.56, emissive: 0.92, depthWrite: false });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(-18, 2, side * 12.5).scale(2.8, 3.4, 2.0);
      r.draw('sphere', '#2b3d54', { roughness: 0.14 });
      s.pop();
      s.push().translate(-19, 3.2, side * 13.8).scale(0.98);
      r.draw('lowSphere', '#fff4d8', { emissive: 0.92 });
      s.pop();
    }
    // Archivist's Brass Reading Monocle + Aura Ring, Lunar Fob Clasp, Chime Bell & Swinging Star Fob perched gently over Blue-Page's front eye!
    s.push().translate(-18.4, 2.2, 14.4).rotateY(0.42).scale(4.2, 4.2, 1.4);
    r.draw('thinTorus', '#f2d694', { roughness: 0.16, emissive: 0.34 });
    s.pop();
    s.push().translate(-18.4, 2.2, 14.6).rotateY(0.42).rotateZ(reducedMotion ? 0.2 : t * 1.6).scale(4.8, 4.8, 0.85);
    r.draw('ringedDisc', '#ffe8a8', { alpha: 0.38, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-18.4, -0.8, 15.0).rotateZ(Math.PI * 0.5).scale(1.65, 1.65, 0.65);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.72 });
    s.pop();
    s.push().translate(-18.4, -1.8, 15.1).scale(1.35, 1.15, 1.35);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(-18.4, -2.6, 15.2).rotateZ(reducedMotion ? 0.2 : t * 2.2).scale(1.45);
    r.draw('star3d', '#ffe8a2', { emissive: 0.84 });
    s.pop();
    // Starlight Mist Spout when Ashi or Shiguang approaches Blue-Page!
    if ((view.near || open) && !reducedMotion) {
      s.push().translate(-10, 26, 0).rotateY(t * 2.2).scale(3.6, 16.5, 3.6);
      r.draw('twistedRibbon', '#bce2ff', { alpha: 0.66, emissive: 0.88, aniso: 0.95, depthWrite: false });
      s.pop();
      for (let sp = 0; sp < 3; sp++) {
        const u = ((t * 1.1 + sp * 0.33) % 1);
        const arcX = -10 + (sp - 1) * 6 * u;
        const arcY = 17 + u * 22;
        s.push().translate(arcX, arcY, 0).scale((1 - u * 0.45) * 2.4);
        r.draw(sp === 1 ? 'star3d' : 'lowSphere', '#ffe8a4', { alpha: (1 - u) * 0.88, emissive: 0.92, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(0, 27 + lift * 0.8, 2).rotateX(0.35).rotateY(reducedMotion ? 0 : Math.sin(t * 1.2) * 0.18);
    for (const side of [-1, 1]) {
      const flap = open ? 0.22 : 0.34;
      s.push().translate(side * 8.2, 0, 0).rotateZ(side * -flap);
      s.push().scale(16, 2.0, 12);
      r.draw('box', '#224298', { roughness: 0.44 });
      s.pop();
      s.push().translate(0, 1.4, 0).scale(14.5, 1.8, 10.8);
      r.draw('softBox', '#f7ebd2', { roughness: 0.45, emissive: open ? 0.24 : 0.05 });
      s.pop();
      s.pop();
    }
    // Trailing Crimson-Gold Silk Bookmark Tassel + Bookmark Bell + Lunar Spine Buckle + Winged Clasps on Blue-Page's Open Tome
    s.push().translate(0, 1.8, 6.1).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.9);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: open ? 0.78 : 0.38 });
    s.pop();
    const markSway = reducedMotion ? 0 : Math.sin(t * 2.6) * 2.2;
    draw3DSegment(r, [0, 0.8, 6.2], [2.4 + markSway, -6.5, 12.2], 1.15, '#d66272', { roughness: 0.38 }, 'hairLock');
    s.push().translate(2.5 + markSway, -5.8, 12.3).scale(1.45, 1.2, 1.45);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.66 });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(2.6 + markSway + bSide * 1.6, -6.9, 12.5).rotateZ(bSide * -0.28).scale(bSide * 1.6, 0.85, 0.65);
      r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.58 });
      s.pop();
    }
    s.push().translate(2.6 + markSway, -7.2, 12.6).scale(1.65);
    r.draw('star3d', '#ffe294', { emissive: 0.82 });
    s.pop();
    if (open || view.near) {
      s.push().translate(0, 9.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 0.9).scale(9.2, 9.2, 1.2);
      r.draw('ringedDisc', '#ffe6a2', { alpha: 0.54, emissive: 0.88, doubleSided: true, depthWrite: false });
      s.pop();
      s.push().translate(0, 11.4, 0).scale(2.1, 1.65, 2.1);
      r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: 0.76 });
      s.pop();
    }
    if (open) {
      for (const rSide of [-1, 1]) {
        const rOrb = reducedMotion ? (rSide * 0.8) : (t * 2.2 + (rSide < 0 ? 0 : Math.PI));
        s.push().translate(Math.cos(rOrb) * 8.5, 7.5 + Math.sin(rOrb * 2) * 1.8, Math.sin(rOrb) * 5.2).rotateY(rOrb).scale(1.4, 4.2, 1.1);
        r.draw('twistedRibbon', rSide < 0 ? '#a8dcff' : '#ffe6a2', { alpha: 0.84, emissive: 0.90, aniso: 0.92, depthWrite: false });
        s.pop();
      }
    }
    s.pop();

    s.pop();
    s.pop();
    return;
  }

  if (view.motif === 'moth') {
    const theatre = view.chapterIndex === 2 && view.prop === 'theatre-ticket';
    const wingFlap = reducedMotion ? 0.22 : 0.24 + Math.sin(t * 2.4) * 0.15 + (open ? 0.12 : 0);
    const nod = (view.near || view.talking) && !reducedMotion ? Math.sin(t * 2.6) * 0.07 : 0;
    s.push().translate(0, breathe, 0).rotateY(yaw);

    for (const side of [-1, 1]) {
      s.push().translate(side * 6, 44, -7).rotateY(side * (-0.38 - wingFlap)).rotateZ(side * -0.28);
      s.push().translate(side * 12, 8, -2).scale(15.5, 22, 3.2);
      r.draw('wing', theatre ? '#ffe8f8' : '#fff6df', { roughness: 0.28, subsurface: 0.56, emissive: 0.48, rim: 0.90, rimColor: '#ffffff' });
      s.pop();
      // Luminous Moth Wing Lunar Eyespot & Shimmering Wing-Scale Dust Motes
      s.push().translate(side * 13.5, 10.5, -0.2).scale(3.4, 4.2, 1.1);
      r.draw('lowSphere', '#2448a4', { roughness: 0.34 });
      s.pop();
      s.push().translate(side * 13.6, 10.8, 0.45).scale(1.75, 2.15, 0.85);
      r.draw('lowSphere', '#ffe8a8', { emissive: 0.78 });
      s.pop();
      s.push().translate(side * 13.6, 10.8, 0.72).rotateZ(Math.PI * 0.5).scale(2.15, 2.15, 0.68);
      r.draw('crescent3d', '#fff2c4', { roughness: 0.18, emissive: 0.82 });
      s.pop();
      s.push().translate(side * 18.2, 16.4, -1.2).scale(1.25, 1.0, 1.25);
      r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: view.near || open ? 0.78 : 0.46 });
      s.pop();
      s.push().translate(side * 9, -10, -2.5).scale(11.5, 14.5, 2.8);
      r.draw('wing', theatre ? '#9ecfff' : '#d8bfa4', { roughness: 0.44, subsurface: 0.48 });
      s.pop();
      const dustDrift = reducedMotion ? 0.4 : ((t * 0.65 + (side < 0 ? 0.2 : 0.7)) % 1);
      s.push().translate(side * (16 + dustDrift * 6), 4 - dustDrift * 14, -4.5).scale((1 - dustDrift * 0.45) * (open ? 1.85 : 1.35));
      r.draw('star3d', theatre ? '#f2dcff' : '#ffe9b0', { alpha: (1 - dustDrift * 0.6) * 0.82, emissive: 0.92, depthWrite: false });
      s.pop();
      s.pop();
    }

    for (const side of [-1, 1]) {
      draw3DSegment(r, [side * 5, 14, 0], [side * 5.5, 2, 0], 3.0, '#fffbf2', { roughness: 0.34, emissive: 0.42 });
      s.push().translate(side * 5.8, 2, 2).scale(5.2, 3.6, 8.2);
      r.draw('softBox', '#ff3358', { roughness: 0.32, emissive: 0.40, rim: 0.84, rimColor: '#ffffff' });
      s.pop();
    }

    s.push().translate(0, 29, 0).scale(13.8, 36, 11.2);
    r.draw('coat', theatre ? '#ff5278' : '#ff4d68', { roughness: 0.32, subsurface: 0.34, emissive: 0.46, rim: 0.92, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, 47.5, 1.2).rotateX(0.12).scale(12.4, 5.8, 11.6);
    r.draw('torus', '#fffdf8', { roughness: 0.38, subsurface: 0.48, emissive: 0.46, rim: 0.90, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, 42.6, 10.8).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 1.1);
    r.draw('crescent3d', '#f2cf88', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(0, 40.4, 11.2).scale(2.1, 1.9, 2.1);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: view.near || open ? 0.72 : 0.46 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 4.2, 43.2, 10.9).rotateZ(cSide * -0.26).scale(cSide * 2.9, 1.5, 0.9);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: view.near || open ? 0.76 : 0.48 });
      s.pop();
    }
    if (view.near || open) {
      s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 0.85).scale(19.5, 19.5, 1.4);
      r.draw('ringedDisc', theatre ? '#ffd8ec' : '#ffe8a8', { alpha: 0.42, emissive: 0.90, doubleSided: true, depthWrite: false });
      s.pop();
      if (!reducedMotion) {
        for (const side of [-1, 1]) {
          s.push().translate(side * 16.5, 31 + Math.sin(t * 2.5 + side) * 3, -5).rotateY(t * 2.1 * side).scale(2.0, 11.2, 2.0);
          r.draw('twistedRibbon', theatre ? '#ffd8ec' : '#ffe8a8', { alpha: 0.58, emissive: 0.90, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
    }

    s.push().translate(0, 44.2, 11.2).rotateZ(reducedMotion ? 0 : Math.sin(t * 2.4) * 0.18).scale(1.55);
    r.draw('star3d', '#fff4be', { emissive: view.near || open ? 0.92 : 0.58 });
    s.pop();
    s.push().translate(0, 63, 1.5).rotateZ(nod);
    s.push().scale(14.8, 15.8, 14.2);
    r.draw('sphere', '#fff7ea', { roughness: 0.36, subsurface: 0.56, emissive: 0.42, rim: 0.88, rimColor: '#ffffff' });
    s.pop();
    // Snow-Ivory & Crimson Stationmaster / Theatre Usher Cap with Golden Winged-Star Badge
    s.push().translate(0, 14.2, 0.6).rotateX(-0.12);
    s.push().scale(10.8, 4.6, 10.6);
    r.draw('cylinder', '#fffbf2', { roughness: 0.30, emissive: 0.46, rim: 0.90, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(0, -1.2, 0.4).scale(11.1, 1.6, 10.9);
    r.draw('torus', '#ff2e55', { roughness: 0.28, emissive: 0.48 });
    s.pop();
    s.push().translate(0, -1.8, 5.6).rotateX(0.18).scale(11.6, 1.2, 5.8);
    r.draw('softBox', '#ffd84d', { roughness: 0.22, emissive: 0.64 });
    s.pop();
    s.push().translate(0, 5.2, 0).rotateY(reducedMotion ? 0.2 : t * 1.8).scale(1.65);
    r.draw('star3d', '#fff4be', { emissive: 0.88 });
    s.pop();
    // v132.0.0: Radiant Golden Crown-Halo Ring above Moth's Stationmaster Cap
    s.push().translate(0, 6.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.4).scale(8.8, 8.8, 0.95);
    r.draw('thinTorus', '#ffe89c', { alpha: view.near || open ? 0.84 : 0.54, emissive: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, -0.2, 10.55).rotateZ(Math.PI * 0.5).scale(1.95, 1.95, 0.72);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.74 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(wSide * 2.8, 0.5, 10.4).rotateZ(wSide * -0.25).scale(wSide * 2.3, 1.15, 0.75);
      r.draw('wing', '#fff4d8', { emissive: 0.58, roughness: 0.22 });
      s.pop();
    }
    s.push().translate(0, 0.4, 10.5).scale(2.15);
    r.draw('star3d', '#ffe296', { emissive: 0.76, roughness: 0.18 });
    s.pop();
    s.pop();
    const antSway = reducedMotion ? 0 : Math.sin(t * 3.1) * 1.4;
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.2, 0.5, 13.2).rotateY(side * 0.2);
      s.push().rotateX(Math.PI / 2).scale(5.2, 5.2, 5.2);
      r.draw('thinTorus', '#caa978', { roughness: 0.20 });
      s.pop();
      s.push().scale(2.4, 3.1, 1.4);
      r.draw('sphere', '#1d357a', { roughness: 0.14 });
      s.pop();
      s.push().translate(-0.5, 0.9, 1.2).scale(0.82);
      r.draw('lowSphere', '#fff6de', { emissive: 0.92 });
      s.pop();
      s.pop();
      const tipX = side * 12.5 + antSway * side * 0.5;
      draw3DSegment(r, [side * 5.5, 13.5, 3], [tipX, 24.5, 5], 1.65, '#cbb3a8', { roughness: 0.48 }, 'hairLock');
      s.push().translate(tipX, 24.0, 5.2).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.72 });
      s.pop();
      s.push().translate(tipX, 23.1, 5.2).scale(0.95, 0.8, 0.95);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
      s.pop();
      s.push().translate(tipX, 25.0, 5.2).scale(1.15);
      r.draw('lowSphere', '#ffe8a8', { emissive: 0.86, roughness: 0.18 });
      s.pop();
    }
    s.pop();

    const handY = 30 + lift;
    for (const side of [-1, 1]) {
      draw3DSegment(r, [side * 11, 43, 1], [side * 9, handY, 12], 2.8, '#cbb6ac', { roughness: 0.55 });
      s.push().translate(side * 8.5, handY, 12.5).scale(2.6);
      r.draw('lowSphere', '#eedbc0', { roughness: 0.5 });
      s.pop();
    }
    if (theatre) {
      for (const [i, ang] of [-0.28, 0, 0.28].entries()) {
        s.push().translate((i - 1) * 4.2, handY + 2, 14.5).rotateZ(-ang);
        s.push().scale(8.5, 14.5, 1.2);
        r.draw('softBox', i === 1 ? '#f6e4c2' : '#e6f0ff', { roughness: 0.36, emissive: open ? 0.22 : 0.04 });
        s.pop();
        s.push().translate(0, 3.2, 0.72).scale(1.45);
        r.draw('star3d', '#ffd984', { emissive: 0.68 });
        s.pop();
        if (i === 1) {
          s.push().translate(0, 5.2, 0.78).scale(1.25, 1.0, 1.25);
          r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: open ? 0.76 : 0.42 });
          s.pop();
          s.push().translate(0, -1.8, 0.78).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.95);
          r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: open ? 0.84 : 0.46 });
          s.pop();
          for (const pSide of [-1, 1]) {
            s.push().translate(pSide * 3.8, 3.2, 0.82).rotateZ(pSide * 0.22).scale(pSide * 2.2, 1.25, 0.85);
            r.draw('wing', '#fff6de', { roughness: 0.22, emissive: open ? 0.76 : 0.38 });
            s.pop();
          }
        }
        s.pop();
      }
    } else {
      const warm = Boolean(view.stationTicket && ['held', 'returning', 'stowed'].includes(view.stationTicket.phase));
      s.push().translate(0, handY - 3, 14.5);
      s.push().translate(0, 14.8, 0).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.1);
      r.draw('crescent3d', '#ffe8a2', { roughness: 0.16, emissive: warm || open ? 0.78 : 0.38 });
      s.pop();
      for (const bSide of [-1, 1]) {
        s.push().translate(bSide * 5.2, 12.4, 0).rotateZ(bSide * -0.26).scale(bSide * 2.8, 1.4, 1.0);
        r.draw('wing', '#fff6de', { roughness: 0.22, emissive: warm || open ? 0.62 : 0.28 });
        s.pop();
      }
      s.push().translate(0, 12.6, 0).scale(3.6, 3.6, 1.6);
      r.draw('thinTorus', '#e5ca94', { roughness: 0.20 });
      s.pop();
      s.push().translate(0, 10.2, 0).scale(11.4, 4.6, 11.4);
      r.draw('bellDome', '#dfc48e', { roughness: 0.18, aniso: 0.72 });
      s.pop();
      s.push().scale(4.6, 11.5, 4.6);
      r.draw('crystalSpire', '#fff6d8', { roughness: 0.10, emissive: warm || open ? 0.96 : 0.68, aniso: 0.88 });
      s.pop();
      s.push().scale(7.8, 15, 7.8);
      r.draw('cylinder', warm || open ? '#ffe6a8' : '#e6cb98', { alpha: 0.62, roughness: 0.16, emissive: warm || open ? 0.85 : 0.50, depthWrite: false });
      s.pop();
      for (let rIdx = 0; rIdx < 4; rIdx++) {
        const ra = (rIdx / 4) * TAU;
        s.push().rotateY(ra).translate(8.1, 0, 0).scale(0.85, 15.6, 0.85);
        r.draw('cylinder', '#caa972', { roughness: 0.22 });
        s.pop();
      }
      s.push().translate(0, -8.5, 0).scale(10, 2.4, 10);
      r.draw('cylinder', '#bfa374', { roughness: 0.24 });
      s.pop();
      s.push().translate(0, -11.2, 0).scale(1.85, 1.45, 1.85);
      r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: warm || open ? 0.72 : 0.36 });
      s.pop();
      s.push().translate(0, -13.4, 0).scale(1.45);
      r.draw('star3d', '#ffe8a2', { emissive: warm || open ? 0.88 : 0.45 });
      s.pop();
      if (!reducedMotion) {
        for (let mIdx = 0; mIdx < 2; mIdx++) {
          const ma = t * 2.2 + mIdx * Math.PI;
          s.push().translate(Math.cos(ma) * 12.5, Math.sin(ma * 2) * 3.5, Math.sin(ma) * 9.5).scale(1.55);
          r.draw('lowSphere', '#ffe8a8', { alpha: 0.82, emissive: 0.92, depthWrite: false });
          s.pop();
        }
      }
      s.pop();
    }

    s.pop();
    s.pop();
    return;
  }

  // --- 3D 归先生 (Mr. Gui — Luminous Snow-Ivory & Crimson Dawn-Postmaster) ---
  const guiNod = (view.near || view.talking) && !reducedMotion ? Math.sin(t * 2.2) * 0.07 + 0.05 : 0;
  s.push().translate(0, breathe, 0).rotateY(yaw);
  // Golden Clockwork Crown-Halo Ring above Keeper (Mr. Gui)
  s.push().translate(0, 91.5, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? -0.2 : -t * 1.2).scale(10.2, 10.2, 0.95);
  r.draw('thinTorus', '#ffe89c', { alpha: view.near || open ? 0.88 : 0.62, emissive: 0.94, depthWrite: false });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 6.5, 2.4, 2).scale(5.4, 3.8, 9.0);
    r.draw('softBox', '#ff3358', { roughness: 0.30, emissive: 0.42, rim: 0.86, rimColor: '#ffffff' });
    s.pop();
    s.push().translate(side * 6.5, 4.4, 0.8).scale(3.6, 1.4, 3.6);
    r.draw('cylinder', '#ffd84d', { roughness: 0.20, emissive: 0.64 });
    s.pop();
  }
  // Tailored Snow-Ivory Postmaster Overcoat + Vivid Crimson Waistcoat Placket + Gold Hem Trim
  s.push().translate(0, 28.5, 0).scale(16.4, 41.5, 12.8);
  r.draw('coat', '#fffaf2', { roughness: 0.28, subsurface: 0.36, emissive: 0.48, rim: 0.94, rimColor: '#ffffff' });
  s.pop();
  s.push().translate(0, 9.2, 0.2).scale(16.6, 2.0, 13.0);
  r.draw('torus', '#ff2e55', { roughness: 0.28, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 31.0, 10.2).scale(4.6, 22.0, 2.0);
  r.draw('softBox', '#ff2e55', { roughness: 0.30, emissive: 0.46 });
  s.pop();
  for (const by of [38.5, 32.0, 25.5]) {
    s.push().translate(0, by, 11.4).scale(1.35, 1.35, 0.85);
    r.draw('lowSphere', '#ffd84d', { roughness: 0.16, emissive: 0.76 });
    s.pop();
  }
  // Brass Olive-Star Postmaster Lapel Pin
  s.push().translate(-5.2, 40.8, 11.3).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.7);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: view.near ? 0.78 : 0.46 });
  s.pop();
  s.push().translate(-5.2, 39.2, 11.4).scale(1.1, 0.9, 1.1);
  r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: view.near ? 0.72 : 0.44 });
  s.pop();
  for (const lSide of [-1, 1]) {
    s.push().translate(-5.2 + lSide * 2.1, 41.9, 11.3).rotateZ(lSide * -0.26).scale(lSide * 1.75, 0.9, 0.65);
    r.draw('wing', '#fff6de', { roughness: 0.22, emissive: view.near ? 0.74 : 0.44 });
    s.pop();
  }
  s.push().translate(-5.2, 41.8, 11.4).scale(1.45);
  r.draw('star3d', '#ffe294', { roughness: 0.18, emissive: view.near ? 0.82 : 0.48 });
  s.pop();
  s.push().translate(0, 47.5, 1.2).scale(12.4, 4.4, 11.2);
  r.draw('torus', '#ff2e55', { roughness: 0.30, emissive: 0.48, rim: 0.88, rimColor: '#ffffff' });
  s.pop();

  s.push().translate(0, 64, 1.2).rotateX(guiNod);
  // Luminous Silver-Snow Hair & Gentle Mustache + Postmaster Cap
  s.push().translate(0, 2, -2.5).scale(16.5, 17.5, 16.0);
  r.draw('sphere', '#f4f7ff', { roughness: 0.32, emissive: 0.44, rim: 0.90, rimColor: '#ffffff' });
  s.pop();
  s.push().scale(13.6, 15.2, 13.4);
  r.draw('head', '#ffeedd', { roughness: 0.36, subsurface: 0.68, emissive: 0.38, rim: 0.84, rimColor: '#ffffff' });
  s.pop();
  for (const hx of [-8, -2.5, 3.5, 8.5]) {
    draw3DSegment(r, [hx, 13.5, 7.5], [hx * 1.1, 5.5, 12.2], 3.2, '#f8faff', { roughness: 0.30, emissive: 0.42, aniso: 0.6 }, 'hairLock');
  }
  for (const mSide of [-1, 1]) {
    draw3DSegment(r, [mSide * 0.8, -4.6, 13.0], [mSide * 5.6, -5.8, 12.2], 1.45, '#ffffff', { roughness: 0.30, emissive: 0.46 }, 'hairLock');
  }
  // Sculpted Snow-Ivory & Crimson Dawn-Postmaster Cap
  s.push().translate(0, 15.2, 0.2).rotateX(-0.10);
  s.push().scale(12.2, 4.8, 12.0);
  r.draw('cylinder', '#fffaf2', { roughness: 0.28, emissive: 0.48, rim: 0.92, rimColor: '#ffffff' });
  s.pop();
  s.push().translate(0, -1.5, 0.2).scale(12.5, 1.6, 12.3);
  r.draw('torus', '#ff2e55', { roughness: 0.28, emissive: 0.48 });
  s.pop();
  s.push().translate(0, -2.1, 7.2).rotateX(0.18).scale(11.4, 1.1, 5.6);
  r.draw('softBox', '#ffd84d', { roughness: 0.20, emissive: 0.68 });
  s.pop();
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 5.6, 0.8, 12.2).rotateY(side * 0.2);
    s.push().scale(2.6, 3.2, 1.5);
    r.draw('sphere', '#2450a8', { roughness: 0.14, emissive: 0.32 });
    s.pop();
    s.push().translate(0, 0.5, 1.2).scale(1.1, 1.3, 0.7);
    r.draw('lowSphere', '#ffffff', { emissive: 0.96 });
    s.pop();
    s.pop();
  }
  s.push().translate(5.8, 0.8, 13.6).rotateX(Math.PI / 2).scale(6.2, 6.2, 6.2);
  r.draw('thinTorus', '#ffd84d', { roughness: 0.16, emissive: view.near ? 0.68 : 0.42 });
  s.pop();
  draw3DSegment(r, [8.6, -1.2, 13.0], [7.2, -14.5, 10.2], 0.45, '#ffd84d', { roughness: 0.18, emissive: 0.46 });
  s.pop();
  // Gentleman's glinting gold watch-chain arc + swinging Horologist Fob Seal + Floating Chrono-Escapement
  s.push().translate(4.2, 34.5, 11.4).rotateZ(-0.28).scale(6.8, 3.8, 1.8);
  r.draw('thinTorus', '#ffd84d', { roughness: 0.18, emissive: 0.54 });
  s.pop();
  s.push().translate(7.4, 30.8, 11.9).rotateZ(reducedMotion ? 0 : Math.sin(t * 2.2) * 0.16);
  s.push().scale(2.1, 2.1, 0.75);
  r.draw('ringedDisc', '#f6dc9c', { roughness: 0.16, emissive: 0.56, aniso: 0.82 });
  s.pop();
  s.push().scale(2.55, 2.55, 0.65);
  r.draw('thinTorus', '#ffe8a4', { roughness: 0.16, emissive: 0.72 });
  s.pop();
  s.push().translate(0, 2.2, 0.2).rotateZ(Math.PI * 0.5).scale(1.8, 1.8, 0.7);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.72 });
  s.pop();
  s.push().translate(0, -2.1, 0.2).scale(1.4, 1.2, 1.4);
  r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
  s.pop();
  s.push().translate(0, -3.5, 0.25).scale(1.05);
  r.draw('star3d', '#fff6dc', { emissive: 0.90 });
  s.pop();
  s.pop();
  if (view.near || view.talking || open) {
    s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : -t * 0.72).scale(20.5, 20.5, 1.4);
    r.draw('ringedDisc', '#f4dc9e', { alpha: 0.42, emissive: 0.88, aniso: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-15.5, 56, -6.5).rotateZ(reducedMotion ? -0.25 : -t * 1.1).scale(9.2, 9.2, 1.2);
    r.draw('ringedDisc', '#a8dcff', { alpha: 0.48, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-15.5, 56, -6.5).rotateZ(reducedMotion ? 0.3 : t * 0.85).scale(7.2, 7.2, 1.8);
    r.draw('gear3d', '#ffd86b', { alpha: 0.84, roughness: 0.20, emissive: 0.68, depthWrite: false });
    s.pop();
    s.push().translate(-15.5, 56, -5.2).scale(1.9, 1.7, 1.9);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(-15.5, 64.2, -6.0).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.78 });
    s.pop();
  }

  for (const cSide of [-1, 1]) {
    s.push().translate(cSide * 10.6, 44.5, 5.2).scale(1.35);
    r.draw('star3d', '#ffe8a2', { emissive: 0.90 });
    s.pop();
  }
  s.push().translate(4.6, 26.5, 9.6).scale(2.8, 2.8, 0.9);
  r.draw('thinTorus', '#ffe8a4', { alpha: 0.84, emissive: 0.88, depthWrite: false });
  s.pop();
  s.push().translate(4.6, 26.5, 10.1).scale(1.35);
  r.draw('star3d', '#fff6dc', { emissive: 0.94 });
  s.pop();
  const handY = 29 + lift;
  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 13, 43, 0], [side * 10, handY, 12], 3.3, '#fffaf2', { roughness: 0.30, emissive: 0.46, rim: 0.90, rimColor: '#ffffff' });
    s.push().translate(side * 9.8, handY + 1.2, 11.4).scale(3.4, 1.4, 3.4);
    r.draw('torus', '#ff2e55', { roughness: 0.28, emissive: 0.48 });
    s.pop();
    s.push().translate(side * 9.5, handY, 12.5).scale(2.9);
    r.draw('lowSphere', '#ffeedd', { roughness: 0.36, emissive: 0.38 });
    s.pop();
  }
  if (view.prop === 'greenhouse-can') {
    s.push().translate(0, handY - 1, 14.8).rotateZ(open ? 0.18 : 0);
    s.push().translate(0, -8.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.2).scale(12.5, 12.5, 1.1);
    r.draw('ringedDisc', '#ffe8a4', { alpha: 0.44, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(11.5, 14.5, 11.5);
    r.draw('cylinder', '#e5b468', { roughness: 0.28, rim: 0.48 });
    s.pop();
    s.push().translate(0, 7.6, 0).scale(8.2, 4.6, 2.2);
    r.draw('torus', '#f5d894', { roughness: 0.20 });
    s.pop();
    draw3DSegment(r, [-8, 0, 2], [-19, 8, 3], 2.2, '#dfa85c', { roughness: 0.28 });
    s.push().translate(-19.5, 8.5, 3).rotateZ(0.6).scale(3.4, 2.2, 3.4);
    r.draw('taperCyl', '#fff0be', { roughness: 0.20 });
    s.pop();
    if (open || view.near) {
      s.push().translate(-22.5, 11.2 + Math.sin(t * 3.4) * 2.2, 3.2).scale(1.45);
      r.draw('lowSphere', '#a8dcff', { emissive: 0.90, depthWrite: false });
      s.pop();
    }
    s.pop();
  } else if (view.prop === 'post-letter') {
    s.push().translate(0, handY, 14.8).rotateX(-0.15);
    s.push().scale(18.5, 12.8, 2.2);
    r.draw('softBox', '#f6e7cb', { roughness: 0.40 });
    s.pop();
    s.push().scale(18.8, 1.8, 2.35);
    r.draw('box', '#e2be84', { roughness: 0.30 });
    s.pop();
    s.push().translate(0, 2.6, 1.45).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.9);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(-5.2, 3.0, 1.45).scale(1.6, 1.3, 1.6);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(0, -0.5, 1.35).scale(2.8, 2.8, 1.0);
    r.draw('sphere', '#c95c68', { roughness: 0.26, emissive: 0.24 });
    s.pop();
    s.push().translate(5.2, 3.0, 1.35).scale(1.65);
    r.draw('star3d', '#ffe394', { emissive: 0.78 });
    s.pop();
    if (open || view.near) {
      for (const wSide of [-1, 1]) {
        s.push().translate(wSide * 11.2, 2.4, 0.5).rotateZ(wSide * -0.28).scale(wSide * 4.2, 2.1, 1.2);
        r.draw('wing', '#fffaf0', { alpha: 0.88, emissive: 0.62 });
        s.pop();
      }
    }
    s.pop();
  } else {
    s.push().translate(0, handY - 1, 14.8);
    s.push().translate(0, 9.8, 0).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.95);
    r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: open || view.near ? 0.72 : 0.34 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 4.2, 8.2, 0).rotateZ(cSide * -0.26).scale(cSide * 2.4, 1.25, 0.9);
      r.draw('wing', '#fff4d8', { roughness: 0.22, emissive: open || view.near ? 0.58 : 0.26 });
      s.pop();
    }
    s.push().translate(0, 7.6, 0).scale(3.2, 3.2, 1.6);
    r.draw('thinTorus', '#edd296', { roughness: 0.18 });
    s.pop();
    s.push().translate(0, 5.8, 0.4).scale(1.85, 1.65, 1.85);
    r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: open || view.near ? 0.58 : 0.28 });
    s.pop();
    s.push().scale(10.8, 10.8, 3.8);
    r.draw('sphere', '#e6cb92', { roughness: 0.18, rim: 0.52 });
    s.pop();
    s.push().translate(0, 0, 1.8).scale(8.5, 8.5, 1.2);
    r.draw('sphere', '#f5e7c6', { roughness: 0.36 });
    s.pop();
    draw3DSegment(r, [0, 0, 2.55], [0, 4.4, 2.6], 0.55, '#182e74', { roughness: 0.3 });
    draw3DSegment(r, [0, 0, 2.55], [3.4, -1.8, 2.6], 0.62, '#c93856', { roughness: 0.3 });
    s.pop();
  }

  s.pop();
  s.pop();
}

/** 绘制衣橱 3D 试衣展台旁随 12 款装扮动态切换的皇家蓝鎏金工坊陈列立架与冠饰。 */
export function draw3DWardrobeAtelierProp(r, outfitKey = null, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : (Number(time) || 0);
  const key = (!outfitKey || outfitKey === 'auto' || outfitKey === 'default') ? 'default' : String(outfitKey);
  const floatY = reducedMotion ? 0 : Math.sin(t * 2.1) * 1.1;
  const spinY = reducedMotion ? 0.32 : t * 0.85;

  s.push();
  // Ground contact shadow & golden halo
  s.push().translate(0, 0.3, 0).rotateX(-Math.PI * 0.5).scale(11.5, 11.5, 1);
  r.draw('shadow', '#08112c', { alpha: 0.38, unlit: true });
  s.pop();
  s.push().translate(0, 0.5, 0).rotateX(-Math.PI * 0.5).scale(13.5, 13.5, 1);
  r.draw('halo', '#ffd86b', { alpha: 0.22, unlit: true });
  s.pop();

  // Royal-sapphire stepped pedestal & champagne-gold trim
  s.push().translate(0, 2.0, 0).scale(8.8, 2.0, 8.8);
  r.draw('cylinder', '#162c6e', { roughness: 0.32, rim: 0.42 });
  s.pop();
  s.push().translate(0, 4.1, 0).rotateX(Math.PI * 0.5).scale(8.2, 8.2, 1.3);
  r.draw('torus', '#ffd86b', { roughness: 0.2, rim: 0.55 });
  s.pop();
  s.push().translate(0, 5.4, 0).scale(6.2, 1.6, 6.2);
  r.draw('cylinder', '#224298', { roughness: 0.3, rim: 0.4 });
  s.pop();
  s.push().translate(0, 2.2, 8.95);
  draw3DWardrobeAtelierPedestalPlaque(r, key, t, reducedMotion);
  s.pop();

  // Brass fluted atelier column & top cushion dish
  s.push().translate(0, 18.0, 0).scale(2.1, 11.6, 2.1);
  r.draw('flutedPillar', '#ecc878', { roughness: 0.22, rim: 0.5 });
  s.pop();
  s.push().translate(0, 30.2, 0).scale(6.4, 1.5, 6.4);
  r.draw('cylinder', '#162c6e', { roughness: 0.28, rim: 0.44 });
  s.pop();
  s.push().translate(0, 31.6, 0).rotateX(Math.PI * 0.5).scale(6.6, 6.6, 1.2);
  r.draw('torus', '#ffd86b', { roughness: 0.18, rim: 0.56 });
  s.pop();

  // Floating bespoke outfit keepsake finial
  s.push().translate(0, 38.6 + floatY, 0).rotateY(spinY);
  if (key === 'starlight') {
    s.push().rotateZ(0.22).scale(5.4, 5.4, 1.8);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, rim: 0.62 });
    s.pop();
    s.push().translate(0.6, 0.8, 0).scale(2.6, 5.6, 2.6);
    r.draw('crystalSpire', '#8ec8ff', { emissive: 0.42, roughness: 0.14 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.8, 1.2, 0).rotateZ(side * 0.38).scale(side * 3.8, 2.6, 1.2);
      r.draw('wing', '#fffbf2', { emissive: 0.2, roughness: 0.24 });
      s.pop();
    }
  } else if (key === 'halloween') {
    s.push().translate(0, -1.2, 0).scale(5.2, 4.2, 5.2);
    r.draw('sphere', '#ff9638', { roughness: 0.3, rim: 0.42 });
    s.pop();
    s.push().translate(0, 2.2, 0).rotateX(Math.PI * 0.5).scale(5.8, 5.8, 1.0);
    r.draw('torus', '#24449c', { roughness: 0.32 });
    s.pop();
    s.push().translate(0, 5.8, 0).rotateZ(-0.14).scale(3.6, 4.4, 3.6);
    r.draw('cone', '#18327c', { roughness: 0.28, rim: 0.46 });
    s.pop();
    s.push().translate(2.6, 4.2, 2.4).scale(1.6, 1.6, 1.6);
    r.draw('star3d', '#ffd86b', { emissive: 0.46 });
    s.pop();
  } else if (key === 'thanksgiving') {
    s.push().translate(0, -1.0, 0).scale(4.8, 3.8, 4.8);
    r.draw('sphere', '#e08a48', { roughness: 0.28, rim: 0.42 });
    s.pop();
    s.push().translate(0, 2.6, 0).scale(3.6, 2.2, 3.6);
    r.draw('bellDome', '#ffd86b', { roughness: 0.2, rim: 0.52 });
    s.pop();
    s.push().translate(-4.4, -0.4, 0).rotateZ(0.45).scale(1.8, 1.8, 1.0);
    r.draw('torus', '#ecc878', { roughness: 0.24 });
    s.pop();
    s.push().translate(0.6, 6.2, 0).scale(1.6, 3.2, 1.6);
    r.draw('twistedRibbon', '#fffbf2', { alpha: 0.85, emissive: 0.26 });
    s.pop();
  } else if (key === 'christmas') {
    s.push().translate(0, -1.6, 0).scale(5.2, 3.8, 5.2);
    r.draw('cone', '#8ec8ff', { roughness: 0.22, emissive: 0.2 });
    s.pop();
    s.push().translate(0, 2.2, 0).scale(3.8, 3.4, 3.8);
    r.draw('cone', '#fffbf2', { roughness: 0.22, emissive: 0.18 });
    s.pop();
    s.push().translate(0, -3.4, 0).rotateX(Math.PI * 0.5).scale(4.8, 4.8, 1.1);
    r.draw('torus', '#ff2e55', { roughness: 0.24, rim: 0.48 });
    s.pop();
    s.push().translate(0, 6.0, 0).scale(2.0, 2.2, 2.0);
    r.draw('bellDome', '#ffd86b', { emissive: 0.36, roughness: 0.16 });
    s.pop();
  } else if (key === 'newyear') {
    s.push().scale(5.2, 5.2, 1.6);
    r.draw('cylinder', '#18327c', { roughness: 0.26, rim: 0.48 });
    s.pop();
    s.push().translate(0, 0, 1.5).scale(4.2, 4.2, 1.0);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, rim: 0.58 });
    s.pop();
    s.push().translate(0, 5.8, 0).scale(2.2, 2.2, 1.6);
    r.draw('star3d', '#fffbf2', { emissive: 0.5 });
    s.pop();
  } else if (key === 'spring') {
    s.push().scale(4.8, 4.6, 4.8);
    r.draw('sphere', '#ff2e55', { emissive: 0.26, roughness: 0.24 });
    s.pop();
    for (const yOff of [-3.4, 3.4]) {
      s.push().translate(0, yOff, 0).rotateX(Math.PI * 0.5).scale(3.6, 3.6, 1.0);
      r.draw('torus', '#ffd86b', { roughness: 0.18, rim: 0.54 });
      s.pop();
    }
    s.push().translate(0, -6.2, 0).scale(1.4, 2.6, 1.4);
    r.draw('cone', '#ffaa5c', { emissive: 0.24, roughness: 0.26 });
    s.pop();
  } else if (key === 'lantern') {
    s.push().translate(0, -0.8, 0).scale(4.6, 4.2, 4.8);
    r.draw('sphere', '#fffbf2', { emissive: 0.24, roughness: 0.22 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.8, 4.2, -0.4).rotateZ(side * -0.18).scale(1.2, 3.2, 0.9);
      r.draw('sphere', '#ff9eb5', { roughness: 0.28 });
      s.pop();
    }
    s.push().translate(0, -1.2, 4.4).scale(1.4, 1.4, 1.4);
    r.draw('sphere', '#ffd86b', { emissive: 0.45 });
    s.pop();
  } else if (key === 'valentine') {
    s.push().translate(0, 1.4, 0).scale(4.4, 4.4, 2.4);
    r.draw('heart3d', '#ff3860', { emissive: 0.28, roughness: 0.22 });
    s.pop();
    s.push().translate(0, -2.8, 1.4).scale(4.6, 2.8, 1.2);
    r.draw('softBox', '#fffbf2', { roughness: 0.24 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.0, 1.6, -0.4).rotateZ(side * 0.32).scale(side * 3.4, 2.4, 1.1);
      r.draw('wing', '#ffeaf2', { emissive: 0.18, roughness: 0.26 });
      s.pop();
    }
  } else if (key === 'dragonboat') {
    s.push().translate(0, -0.6, 0).scale(6.2, 2.4, 2.8);
    r.draw('boatHull', '#e29a52', { roughness: 0.3, rim: 0.42 });
    s.pop();
    s.push().translate(0, -3.0, 0).rotateZ(Math.PI * 0.5).scale(2.4, 5.6, 1.8);
    r.draw('crescent3d', '#8ec8ff', { emissive: 0.24, roughness: 0.2 });
    s.pop();
    s.push().translate(3.6, 2.8, 0).rotateZ(-0.3).scale(1.8, 3.2, 1.4);
    r.draw('cone', '#ff2e55', { emissive: 0.22, roughness: 0.24 });
    s.pop();
  } else if (key === 'qixi') {
    s.push().translate(0, -1.4, 0).scale(5.4, 3.8, 2.0);
    r.draw('arch', '#8ec8ff', { emissive: 0.22, roughness: 0.22 });
    s.pop();
    s.push().translate(0, 1.8, 0).scale(3.2, 3.8, 2.2);
    r.draw('twistedRibbon', '#dbeeff', { emissive: 0.32, roughness: 0.18 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 3.8, 3.6, 0.8).scale(1.7, 1.7, 1.4);
      r.draw('star3d', '#ffd86b', { emissive: 0.48 });
      s.pop();
    }
  } else if (key === 'midautumn') {
    s.push().translate(-1.0, 1.2, -0.6).rotateZ(0.26).scale(5.2, 5.2, 1.8);
    r.draw('crescent3d', '#ffd86b', { emissive: 0.34, roughness: 0.18 });
    s.pop();
    s.push().translate(1.8, -2.4, 1.2).scale(3.4, 1.5, 3.4);
    r.draw('cylinder', '#f2a855', { roughness: 0.28, rim: 0.42 });
    s.pop();
    s.push().translate(1.8, 0.2, 1.4).scale(2.0, 2.2, 2.0);
    r.draw('sphere', '#fffbf2', { emissive: 0.2, roughness: 0.22 });
    s.pop();
  } else {
    // Default Dawn Postbox keepsake with ivory courier wings
    s.push().translate(0, -0.8, 0).scale(4.2, 4.8, 3.6);
    r.draw('softBox', '#ff2e55', { roughness: 0.24, rim: 0.48 });
    s.pop();
    s.push().translate(0, 3.6, 0).scale(4.4, 2.4, 3.8);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, rim: 0.56 });
    s.pop();
    s.push().translate(0, 0.4, 3.5).scale(2.8, 1.6, 0.6);
    r.draw('softBox', '#fffbf2', { roughness: 0.22 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.8, 1.0, 0).rotateZ(side * 0.28).scale(side * 3.2, 2.2, 1.0);
      r.draw('wing', '#fffbf2', { emissive: 0.18, roughness: 0.24 });
      s.pop();
    }
  }
  s.pop();
  s.pop();
}

/** 为十六幕 3D 脑洞八音盒星轨环天顶塑造随场景意象（motif）切换的专属冠顶微雕。 */
export function draw3DCapDioramaZenithCrest(r, motif = 'station', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const a = clamp(finite(alpha, 1), 0, 1);
  const m = String(motif || 'station');
  const gold = '#ffd86b';
  const ivory = '#fffbf2';
  const crimson = '#ff2e55';
  const azure = '#8ec8ff';

  s.push().translate(0, 27.6, 0).rotateY(reducedMotion ? 0.22 : t * 1.5);
  if (m === 'station') {
    s.push().scale(1.4, 1.2, 1.4);
    r.draw('bellDome', gold, { alpha: 0.9 * a, emissive: 0.86, depthWrite: false });
    s.pop();
  } else if (m === 'sprout') {
    s.push().scale(1.0, 2.0, 1.0);
    r.draw('crystalSpire', azure, { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (m === 'moon' || m === 'mooncake') {
    s.push().rotateZ(0.32).scale(1.65, 1.65, 0.65);
    r.draw('crescent3d', gold, { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (m === 'whale') {
    s.push().scale(1.75, 1.2, 0.55);
    r.draw('softBox', ivory, { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (m === 'clock' || m === 'firework') {
    s.push().scale(1.65, 1.65, 0.6);
    r.draw('gear3d', gold, { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (m === 'dawn' || m === 'heart') {
    s.push().scale(1.5, 1.5, 0.85);
    r.draw('heart3d', '#ff3860', { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (m === 'pumpkin') {
    s.push().scale(1.5, 1.3, 1.5);
    r.draw('sphere', '#ff9638', { alpha: 0.9 * a, emissive: 0.84, depthWrite: false });
    s.pop();
  } else if (m === 'table' || m === 'bell') {
    s.push().scale(1.5, 1.3, 1.5);
    r.draw('bellDome', gold, { alpha: 0.9 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (m === 'nian') {
    s.push().scale(1.45, 1.35, 1.45);
    r.draw('sphere', crimson, { alpha: 0.9 * a, emissive: 0.86, depthWrite: false });
    s.pop();
  } else if (m === 'rabbit') {
    s.push().scale(1.45, 1.35, 1.45);
    r.draw('sphere', ivory, { alpha: 0.92 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (m === 'boat') {
    s.push().scale(1.95, 0.9, 1.0);
    r.draw('boatHull', '#e29a52', { alpha: 0.9 * a, emissive: 0.78, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.75, 1.3, 0.75);
    r.draw('arch', azure, { alpha: 0.9 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为随行邮差小猫橘球的邮包塑造随 6 主线章节与 10 四季节庆切换的 16 款专属立体信物挂饰。 */
export function draw3DCompanionChapterCharm(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey) ? ('story-' + stageKey) : String(stageKey ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const sway = t > 0 ? Math.sin(t * (playful ? 4.2 : 2.3)) * 0.16 : 0;
  const spin = t > 0 ? t * 1.6 : 0.24;

  s.push().translate(-1.2, 4.9, 0.4).rotateZ(sway).rotateY(spin * 0.35);
  // Brass clasp ring anchoring the courier charm to the satchel flap
  s.push().translate(0, -1.0, 0).scale(0.85, 0.85, 0.35);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.68 });
  s.pop();

  if (k === 'story-0' || k === 'station' || k === 'postman' || k === 'auto') {
    s.push().scale(0.95, 1.65, 0.95);
    r.draw('cylinder', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
    s.pop();
    s.push().translate(-0.7, 1.1, 0.5).scale(1.05);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: 0.88 });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(1.05, 1.45, 1.05);
    r.draw('taperCyl', '#ffaa5c', { roughness: 0.24, emissive: 0.64 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(0, 1.0, side * 0.95).rotateX(side * 0.42).scale(1.15, 0.55, 0.75);
      r.draw('wing', '#ffd86b', { roughness: 0.18, emissive: 0.80 });
      s.pop();
    }
    s.push().translate(0, 1.85, 0).scale(0.92);
    r.draw('heart3d', '#ff2e55', { roughness: 0.20, emissive: 0.84 });
    s.pop();
  } else if (k === 'story-2' || k === 'moon') {
    s.push().translate(0, 0.6, 0).rotateZ(0.32).scale(1.55, 1.55, 0.62);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.16, emissive: 0.90 });
    s.pop();
    s.push().translate(0, 0.5, 0).rotateX(0.45).scale(1.75, 1.75, 0.45);
    r.draw('thinTorus', '#ff3860', { roughness: 0.20, emissive: 0.78 });
    s.pop();
  } else if (k === 'story-3' || k === 'whale') {
    s.push().scale(1.65, 1.05, 1.15);
    r.draw('lowSphere', '#8ec8ff', { roughness: 0.22, emissive: 0.72, rim: 0.82, rimColor: '#fffbf2' });
    s.pop();
    s.push().translate(-1.35, 0.45, 0).rotateZ(0.38).scale(0.95, 0.55, 0.75);
    r.draw('wing', '#ffd86b', { roughness: 0.18, emissive: 0.82 });
    s.pop();
  } else if (k === 'story-4' || k === 'clock') {
    s.push().translate(0, 0.55, 0).scale(1.55, 1.55, 0.55);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(0, 0.55, 0.45).scale(0.72);
    r.draw('sphere', '#ff2e55', { roughness: 0.20, emissive: 0.84 });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn' || k === 'starlight') {
    s.push().translate(0, 0.75, 0).scale(1.45, 1.45, 0.65);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(0, 0.75, side * 1.25).rotateX(side * 0.36).scale(1.25, 0.58, 0.82);
      r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.86 });
      s.pop();
    }
  } else if (k === 'halloween' || k === 'pumpkin') {
    s.push().scale(1.35, 1.12, 1.35);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.24, emissive: 0.72 });
    s.pop();
    s.push().translate(0, 1.35, 0).rotateZ(-0.14).scale(1.05, 1.45, 1.05);
    r.draw('cone', '#24489e', { roughness: 0.26, emissive: 0.52, rim: 0.78, rimColor: '#ffd86b' });
    s.pop();
  } else if (k === 'thanksgiving' || k === 'table') {
    s.push().scale(1.25, 1.35, 1.25);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: 0.74 });
    s.pop();
    s.push().translate(0, 1.45, 0).scale(0.85);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'christmas' || k === 'bell') {
    for (const side of [-1, 1]) {
      s.push().translate(0, 0.35, side * 0.75).rotateX(side * 0.22).scale(0.95, 1.18, 0.95);
      r.draw('bellDome', '#ffd86b', { roughness: 0.16, emissive: 0.80 });
      s.pop();
    }
    s.push().translate(0, 1.35, 0).scale(1.05, 0.58, 0.85);
    r.draw('wing', '#ff2e55', { roughness: 0.20, emissive: 0.82 });
    s.pop();
  } else if (k === 'newyear' || k === 'firework') {
    s.push().scale(0.72, 1.55, 0.72);
    r.draw('crystalSpire', '#fff6d6', { roughness: 0.14, emissive: 0.92 });
    s.pop();
    s.push().translate(0, 1.55, 0).scale(1.22);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'spring' || k === 'nian') {
    s.push().scale(1.32, 1.15, 1.32);
    r.draw('softBox', '#ff2e55', { roughness: 0.22, emissive: 0.72, rim: 0.78, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(0, 1.35, 0).scale(0.65, 1.15, 0.65);
    r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
    s.pop();
  } else if (k === 'lantern' || k === 'rabbit') {
    s.push().scale(1.28, 1.15, 1.22);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.20, emissive: 0.86, rim: 0.75, rimColor: '#ffd86b' });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(0, 1.38, side * 0.52).scale(0.38, 1.12, 0.45);
      r.draw('taperCyl', '#ff5c82', { roughness: 0.22, emissive: 0.76 });
      s.pop();
    }
  } else if (k === 'valentine' || k === 'heart') {
    s.push().translate(0, 0.55, 0).scale(1.28, 1.28, 0.92);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 0.65, 0).rotateX(Math.PI * 0.5).scale(1.65, 1.65, 0.42);
    r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
    s.pop();
  } else if (k === 'dragonboat' || k === 'boat') {
    s.push().scale(1.75, 0.95, 1.15);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.56, rim: 0.82, rimColor: '#ffd86b' });
    s.pop();
    s.push().translate(1.15, 0.75, 0).rotateZ(0.95).scale(0.85, 0.85, 0.45);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (k === 'qixi' || k === 'bridge') {
    s.push().translate(0, 0.45, 0).scale(1.62, 1.15, 0.68);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 1.35, 0).scale(0.98);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    // 'midautumn' / 'mooncake' & safe warm fallback
    s.push().scale(1.38, 0.82, 1.38);
    r.draw('cylinder', '#ffd86b', { roughness: 0.20, emissive: 0.78 });
    s.pop();
    s.push().translate(0, 0.68, 0).rotateX(Math.PI * 0.5).scale(0.95, 0.95, 0.42);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.16, emissive: 0.90 });
    s.pop();
  }
  s.pop();
}

/** 为拾光随身悬浮的双翼灵信囊塑造随 6 主线章节与 10 四季节庆切换的 16 款专属火漆星徽顶饰。 */
export function draw3DShiguangChapterSeal(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey) ? ('story-' + stageKey) : String(stageKey ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const spin = reducedMotion ? 0.22 : t * 1.65;

  s.push().translate(0, 3.35, 0.85).rotateY(spin);
  if (k === 'story-0' || k === 'station' || k === 'postman' || k === 'auto') {
    s.push().scale(1.05, 0.9, 1.05);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.05, 0).scale(0.95);
    r.draw('star3d', '#fffbf2', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(0.75, 1.55, 0.75);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
    s.push().translate(0, -0.35, 0).rotateX(Math.PI * 0.5).scale(1.45, 1.45, 0.42);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.90 * a, emissive: 0.86, depthWrite: false });
    s.pop();
  } else if (k === 'story-2' || k === 'moon') {
    s.push().rotateZ(0.35).scale(1.38, 1.38, 0.55);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (k === 'story-3' || k === 'whale') {
    s.push().scale(1.42, 0.92, 0.98);
    r.draw('lowSphere', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(-1.05, 0.4, 0).rotateZ(0.35).scale(0.85, 0.48, 0.65);
    r.draw('wing', '#ffd86b', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (k === 'story-4' || k === 'clock') {
    s.push().scale(1.38, 1.38, 0.5);
    r.draw('gear3d', '#ffd86b', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn' || k === 'starlight') {
    s.push().scale(1.25);
    r.draw('star3d', '#ffd86b', { alpha: 0.96 * a, emissive: 0.96, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(1.85, 1.85, 0.45);
    r.draw('thinTorus', '#fffbf2', { alpha: 0.90 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (k === 'halloween' || k === 'pumpkin') {
    s.push().scale(1.12, 0.95, 1.12);
    r.draw('lowSphere', '#ffaa5c', { alpha: 0.92 * a, emissive: 0.84, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.05, 0).scale(0.85, 1.18, 0.85);
    r.draw('cone', '#24489e', { alpha: 0.92 * a, emissive: 0.66, depthWrite: false });
    s.pop();
  } else if (k === 'thanksgiving' || k === 'table') {
    s.push().scale(1.12, 1.18, 1.12);
    r.draw('bellDome', '#ffaa5c', { alpha: 0.92 * a, emissive: 0.84, depthWrite: false });
    s.pop();
  } else if (k === 'christmas' || k === 'bell') {
    s.push().scale(1.15);
    r.draw('star3d', '#9ecfff', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
    s.push().translate(0, -0.55, 0).scale(0.95, 0.5, 0.72);
    r.draw('wing', '#ff2e55', { alpha: 0.92 * a, emissive: 0.86, depthWrite: false });
    s.pop();
  } else if (k === 'newyear' || k === 'firework') {
    s.push().scale(0.68, 1.48, 0.68);
    r.draw('crystalSpire', '#fff6d6', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'spring' || k === 'nian') {
    s.push().scale(1.15, 0.98, 1.15);
    r.draw('softBox', '#ff2e55', { alpha: 0.92 * a, emissive: 0.84, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.02, 0).scale(0.55, 0.95, 0.55);
    r.draw('cone', '#ffd86b', { alpha: 0.94 * a, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (k === 'lantern' || k === 'rabbit') {
    s.push().scale(1.12, 1.02, 1.08);
    r.draw('lowSphere', '#fffbf2', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else if (k === 'valentine' || k === 'heart') {
    s.push().scale(1.15, 1.15, 0.82);
    r.draw('heart3d', '#ff2e55', { alpha: 0.94 * a, emissive: 0.90, depthWrite: false });
    s.pop();
  } else if (k === 'dragonboat' || k === 'boat') {
    s.push().scale(1.48, 0.82, 0.96);
    r.draw('boatHull', '#24489e', { alpha: 0.92 * a, emissive: 0.68, depthWrite: false });
    s.pop();
  } else if (k === 'qixi' || k === 'bridge') {
    s.push().scale(1.42, 1.02, 0.62);
    r.draw('arch', '#9ecfff', { alpha: 0.94 * a, emissive: 0.90, depthWrite: false });
    s.pop();
  } else {
    s.push().rotateZ(0.32).scale(1.28, 1.28, 0.52);
    r.draw('crescent3d', '#ffd86b', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为阿拾背负的平日双肩邮包与佳节斜挎信囊塑造随 6 主线章节与 10 四季节庆切换的 16 款专属行李铭牌徽章。 */
export function draw3DAshiSatchelChapterTag(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey) ? ('story-' + stageKey) : String(stageKey ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const sway = reducedMotion ? 0.08 : Math.sin(t * 2.7) * 0.14;

  s.push().rotateZ(sway);
  // Brass luggage-tag grommet + ivory ticket backing plate
  s.push().translate(0, 1.35, 0).scale(0.75, 0.75, 0.32);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.68 });
  s.pop();
  s.push().scale(2.15, 2.75, 0.55);
  r.draw('softBox', '#fffbf2', { alpha: a, roughness: 0.24, emissive: 0.54 });
  s.pop();

  s.push().translate(0, -0.1, -0.45);
  if (k === 'story-0' || k === 'station' || k === 'postman' || k === 'everyday' || k === 'auto') {
    s.push().scale(1.2, 0.95, 0.75);
    r.draw('softBox', '#24489e', { alpha: a, roughness: 0.24, emissive: 0.58 });
    s.pop();
    s.push().translate(0, 0.75, -0.25).scale(0.95);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.90 });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(0.78, 1.45, 0.78);
    r.draw('crystalSpire', '#9ecfff', { alpha: a, roughness: 0.16, emissive: 0.88 });
    s.pop();
    s.push().translate(0, -0.55, -0.2).scale(0.88);
    r.draw('heart3d', '#ff2e55', { alpha: a, emissive: 0.84 });
    s.pop();
  } else if (k === 'story-2' || k === 'moon') {
    s.push().rotateZ(0.32).scale(1.32, 1.32, 0.52);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.90 });
    s.pop();
  } else if (k === 'story-3' || k === 'whale') {
    s.push().scale(1.35, 0.88, 0.82);
    r.draw('lowSphere', '#8ec8ff', { alpha: a, roughness: 0.20, emissive: 0.82 });
    s.pop();
  } else if (k === 'story-4' || k === 'clock') {
    s.push().scale(1.32, 1.32, 0.48);
    r.draw('gear3d', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: 0.84 });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn' || k === 'starlight') {
    s.push().scale(1.22);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.94 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.15, 0.1, 0).rotateZ(side * -0.26).scale(side * 1.05, 0.52, 0.45);
      r.draw('wing', '#ff2e55', { alpha: a, emissive: 0.84 });
      s.pop();
    }
  } else if (k === 'halloween' || k === 'pumpkin') {
    s.push().scale(1.12, 0.92, 0.85);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, emissive: 0.80 });
    s.pop();
    s.push().translate(0, 0.95, 0).scale(0.78, 1.08, 0.78);
    r.draw('cone', '#24489e', { alpha: a, emissive: 0.62 });
    s.pop();
  } else if (k === 'thanksgiving' || k === 'table') {
    s.push().scale(1.08, 1.15, 0.95);
    r.draw('bellDome', '#ffaa5c', { alpha: a, emissive: 0.80 });
    s.pop();
  } else if (k === 'christmas' || k === 'bell') {
    s.push().scale(1.05, 1.12, 0.95);
    r.draw('bellDome', '#ffd86b', { alpha: a, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 0.85, -0.2).scale(0.85);
    r.draw('heart3d', '#ff2e55', { alpha: a, emissive: 0.84 });
    s.pop();
  } else if (k === 'newyear' || k === 'firework') {
    s.push().scale(1.25);
    r.draw('star3d', '#ff2e55', { alpha: a, emissive: 0.88 });
    s.pop();
  } else if (k === 'spring' || k === 'nian') {
    s.push().scale(1.15, 1.05, 0.72);
    r.draw('softBox', '#ff2e55', { alpha: a, emissive: 0.82 });
    s.pop();
    s.push().translate(0, 0, -0.25).scale(0.82);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.92 });
    s.pop();
  } else if (k === 'lantern' || k === 'rabbit') {
    s.push().scale(1.08, 1.0, 0.82);
    r.draw('lowSphere', '#ff5c82', { alpha: a, emissive: 0.80 });
    s.pop();
  } else if (k === 'valentine' || k === 'heart') {
    s.push().scale(1.15, 1.15, 0.78);
    r.draw('heart3d', '#ff2e55', { alpha: a, emissive: 0.88 });
    s.pop();
  } else if (k === 'dragonboat' || k === 'boat') {
    s.push().scale(1.42, 0.78, 0.82);
    r.draw('boatHull', '#24489e', { alpha: a, emissive: 0.66 });
    s.pop();
  } else if (k === 'qixi' || k === 'bridge') {
    s.push().scale(1.38, 0.98, 0.58);
    r.draw('arch', '#9ecfff', { alpha: a, emissive: 0.88 });
    s.pop();
  } else {
    s.push().scale(1.18, 0.75, 0.82);
    r.draw('cylinder', '#ffd86b', { alpha: a, emissive: 0.84 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为六幕主线同伴与十位节庆使者的迎宾光圈前沿塑造 16 款专属引路石座徽灯（靠近交谈时绽放暖金星芒）。 */
export function draw3DNpcWelcomePedestalCrest(r, stageKey = 'story-0', near = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey) ? ('story-' + stageKey) : String(stageKey ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const spin = reducedMotion ? 0.2 : t * 1.4;
  const glowEmissive = near ? 0.94 : 0.72;

  s.push();
  // Snow-ivory pedestal plinth + champagne brass collar
  s.push().scale(2.4, 1.35, 2.4);
  r.draw('cylinder', '#fffbf2', { roughness: 0.26, emissive: 0.56 });
  s.pop();
  s.push().translate(0, 1.0, 0).scale(2.65, 0.55, 2.65);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: glowEmissive });
  s.pop();

  s.push().translate(0, 2.75, 0).rotateY(spin);
  if (k === 'story-0' || k === 'station') {
    s.push().scale(1.35, 1.25, 1.35);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: glowEmissive });
    s.pop();
    s.push().translate(0, 1.35, 0).scale(1.15);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(0.95, 2.05, 0.95);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: glowEmissive });
    s.pop();
  } else if (k === 'story-2' || k === 'moon') {
    s.push().rotateZ(0.32).scale(1.65, 1.65, 0.62);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.16, emissive: glowEmissive });
    s.pop();
  } else if (k === 'story-3' || k === 'whale') {
    s.push().scale(1.68, 1.05, 1.12);
    r.draw('lowSphere', '#8ec8ff', { roughness: 0.20, emissive: glowEmissive });
    s.pop();
  } else if (k === 'story-4' || k === 'clock') {
    s.push().scale(1.62, 1.62, 0.58);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.18, emissive: glowEmissive });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn') {
    s.push().scale(1.48);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
    s.push().rotateX(Math.PI * 0.5).scale(2.2, 2.2, 0.48);
    r.draw('thinTorus', '#ff2e55', { alpha: 0.9, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(1.32, 1.08, 1.32);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.24, emissive: glowEmissive });
    s.pop();
    s.push().translate(0, 1.25, 0).scale(0.95, 1.35, 0.95);
    r.draw('cone', '#24489e', { roughness: 0.26, emissive: 0.62 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.35, 1.42, 1.35);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: glowEmissive });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(1.42);
    r.draw('star3d', '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.88, 1.95, 0.88);
    r.draw('crystalSpire', '#ffd86b', { roughness: 0.14, emissive: 0.94 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(1.38, 1.18, 1.38);
    r.draw('softBox', '#ff2e55', { roughness: 0.22, emissive: glowEmissive });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(1.35, 1.25, 1.35);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.20, emissive: 0.92 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(1.38, 1.38, 0.95);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: glowEmissive });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.85, 0.92, 1.12);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.66 });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.75, 1.22, 0.68);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: glowEmissive });
    s.pop();
  } else {
    s.push().rotateZ(0.32).scale(1.55, 1.55, 0.58);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: glowEmissive });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为阿拾激活轻羽护符（featherCharges > 0）时的头顶守护光环塑造随 16 幕场景切换的天顶护翼冠徽。 */
export function draw3DFeatherAegisChapterCrest(r, stageKey = 'story-0', charges = 1, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey) ? ('story-' + stageKey) : String(stageKey ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const spin = reducedMotion ? 0.22 : t * 1.5;

  s.push().translate(0, 44.5, 0).rotateY(spin);
  if (Number(charges) >= 2) {
    s.push().rotateX(Math.PI * 0.5).scale(4.6, 4.6, 0.55);
    r.draw('thinTorus', '#ffd86b', { alpha: 0.88 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  }
  for (const side of [-1, 1]) {
    s.push().translate(side * 2.1, -0.2, 0).rotateZ(side * -0.28).scale(side * 1.85, 0.85, 0.65);
    r.draw('wing', '#fffbf2', { alpha: 0.9 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  }
  if (k === 'story-0' || k === 'station' || k === 'postman' || k === 'everyday' || k === 'auto') {
    s.push().scale(1.15, 1.05, 1.15);
    r.draw('bellDome', '#ffd86b', { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(0.85, 1.85, 0.85);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'story-2' || k === 'moon' || k === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.5, 1.5, 0.58);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.94 * a, emissive: 0.94, depthWrite: false });
    s.pop();
  } else if (k === 'story-3' || k === 'whale' || k === 'dragonboat') {
    s.push().scale(1.65, 0.88, 1.0);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.88, depthWrite: false });
    s.pop();
  } else if (k === 'story-4' || k === 'clock' || k === 'newyear') {
    s.push().scale(1.48, 1.48, 0.55);
    r.draw('gear3d', '#ffd86b', { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn' || k === 'starlight') {
    s.push().scale(1.45);
    r.draw('star3d', '#ffd86b', { alpha: 0.96 * a, emissive: 0.96, depthWrite: false });
    s.pop();
  } else if (k === 'halloween' || k === 'thanksgiving' || k === 'lantern') {
    s.push().scale(1.28, 1.15, 1.28);
    r.draw('lowSphere', k === 'lantern' ? '#fffbf2' : '#ffaa5c', { alpha: 0.94 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  } else if (k === 'christmas' || k === 'spring') {
    s.push().scale(1.38);
    r.draw('star3d', k === 'spring' ? '#ff2e55' : '#9ecfff', { alpha: 0.95 * a, emissive: 0.95, depthWrite: false });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(1.3, 1.3, 0.9);
    r.draw('heart3d', '#ff3860', { alpha: 0.94 * a, emissive: 0.92, depthWrite: false });
    s.pop();
  } else {
    s.push().scale(1.65, 1.15, 0.65);
    r.draw('arch', '#9ecfff', { alpha: 0.92 * a, emissive: 0.9, depthWrite: false });
    s.pop();
  }
  s.pop();
}

/** 为脑洞画册 3D 八音盒收藏转盘底座正门镶嵌随 16 幕剧目切换的鎏金剧目铭牌徽章。 */
export function draw3DCapBookPlinthFrontispiece(r, sceneId = 'story-0', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof sceneId === 'number' && Number.isInteger(sceneId) ? ('story-' + sceneId) : String(sceneId ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const spin = reducedMotion ? 0.2 : t * 1.35;

  s.push();
  // Snow-ivory & champagne brass cartouche shield on turntable front rim
  s.push().scale(6.8, 4.2, 1.15);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.52 });
  s.pop();
  s.push().translate(0, 0, 0.45).scale(3.6, 2.2, 0.45);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
  s.pop();

  s.push().translate(0, 0.2, 0.95).rotateY(spin * 0.28);
  if (k === 'story-0' || k === 'station') {
    s.push().scale(1.45, 1.2, 1.25);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(0.95, 1.95, 0.95);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: 0.9 });
    s.pop();
  } else if (k === 'story-2' || k === 'moon' || k === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.65, 1.65, 0.58);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: 0.9 });
    s.pop();
  } else if (k === 'story-3' || k === 'whale' || k === 'dragonboat') {
    s.push().scale(1.85, 0.92, 1.05);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.68 });
    s.pop();
  } else if (k === 'story-4' || k === 'clock' || k === 'newyear') {
    s.push().scale(1.65, 1.65, 0.55);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.18, emissive: 0.86 });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn' || k === 'valentine') {
    s.push().scale(1.45, 1.45, 0.88);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (k === 'halloween' || k === 'thanksgiving' || k === 'lantern') {
    s.push().scale(1.32, 1.15, 1.15);
    r.draw('lowSphere', k === 'lantern' ? '#ff5c82' : '#ffaa5c', { roughness: 0.22, emissive: 0.84 });
    s.pop();
  } else if (k === 'christmas' || k === 'spring') {
    s.push().scale(1.52);
    r.draw('star3d', k === 'spring' ? '#ff2e55' : '#9ecfff', { emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(1.75, 1.18, 0.65);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为节庆中心 3D 立体试衣展台底座正门镶嵌随 12 套衣橱华服切换的裁云鎏金铭牌徽章。 */
export function draw3DWardrobePedestalFrontispiece(r, outfitKey = 'postman', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const k = String(outfitKey || 'postman').trim();
  const spin = reducedMotion ? 0.2 : t * 1.3;

  s.push();
  s.push().scale(5.8, 3.6, 1.05);
  r.draw('softBox', '#fffbf2', { roughness: 0.24, emissive: 0.52 });
  s.pop();
  s.push().translate(0, 0, 0.42).scale(3.1, 1.9, 0.42);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
  s.pop();

  s.push().translate(0, 0.15, 0.88).rotateY(spin * 0.26);
  if (k === 'starlight') {
    s.push().scale(1.48);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.45, 0.1, 0).rotateZ(side * -0.26).scale(side * 1.25, 0.58, 0.45);
      r.draw('wing', '#9ecfff', { emissive: 0.9 });
      s.pop();
    }
  } else if (k === 'halloween' || k === 'thanksgiving' || k === 'lantern') {
    s.push().scale(1.25, 1.1, 1.05);
    r.draw('lowSphere', k === 'lantern' ? '#ff5c82' : '#ffaa5c', { roughness: 0.22, emissive: 0.84 });
    s.pop();
  } else if (k === 'christmas' || k === 'newyear' || k === 'spring') {
    s.push().scale(1.42);
    r.draw('star3d', k === 'spring' ? '#ff2e55' : k === 'christmas' ? '#9ecfff' : '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(1.35, 1.35, 0.85);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.68, 0.85, 0.95);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.68 });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.62, 1.12, 0.62);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.52, 1.52, 0.55);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: 0.9 });
    s.pop();
  } else {
    // 'postman' / 'default' / 'auto'
    s.push().scale(1.28, 1.1, 1.15);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕 3D 脑洞八音盒正面旋转发条柄顶端塑造随场景意象（motif）切换的专属发条花柄微雕。 */
export function draw3DCapDioramaWindingKeyBow(r, motif = 'station', alpha = 1) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  const m = String(motif || 'station');

  s.push();
  if (m === 'station') {
    s.push().scale(1.05);
    r.draw('star3d', '#ffd86b', { alpha: 0.94 * a, emissive: 0.92 });
    s.pop();
  } else if (m === 'sprout') {
    s.push().scale(0.68, 1.35, 0.68);
    r.draw('crystalSpire', '#9ecfff', { alpha: 0.94 * a, emissive: 0.92 });
    s.pop();
  } else if (m === 'moon' || m === 'mooncake') {
    s.push().rotateZ(0.32).scale(1.22, 1.22, 0.48);
    r.draw('crescent3d', '#fff6d6', { alpha: 0.94 * a, emissive: 0.92 });
    s.pop();
  } else if (m === 'whale' || m === 'boat') {
    s.push().scale(1.38, 0.72, 0.85);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.92 * a, emissive: 0.86 });
    s.pop();
  } else if (m === 'clock' || m === 'firework') {
    s.push().scale(1.22, 1.22, 0.45);
    r.draw('gear3d', '#ffd86b', { alpha: 0.94 * a, emissive: 0.9 });
    s.pop();
  } else if (m === 'dawn' || m === 'heart') {
    s.push().scale(1.12, 1.12, 0.78);
    r.draw('heart3d', '#ff3860', { alpha: 0.94 * a, emissive: 0.9 });
    s.pop();
  } else if (m === 'pumpkin' || m === 'table' || m === 'rabbit') {
    s.push().scale(1.02, 0.92, 1.02);
    r.draw('lowSphere', m === 'rabbit' ? '#fffbf2' : '#ffaa5c', { alpha: 0.94 * a, emissive: 0.88 });
    s.pop();
  } else if (m === 'bell' || m === 'nian') {
    s.push().scale(1.12);
    r.draw('star3d', m === 'nian' ? '#ff2e55' : '#9ecfff', { alpha: 0.95 * a, emissive: 0.94 });
    s.pop();
  } else {
    s.push().scale(1.32, 0.92, 0.55);
    r.draw('arch', '#9ecfff', { alpha: 0.92 * a, emissive: 0.9 });
    s.pop();
  }
  s.pop();
}

/** 为脑洞画册 3D 典藏转盘四角水晶尖塔顶端加冕随 16 幕剧目切换的鎏金星芒冠徽。 */
export function draw3DCapBookCornerFinialEmblem(r, sceneId = 'story-0', cornerIndex = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const idx = Math.abs(Math.trunc(finite(cornerIndex, 0))) % 4;
  const raw = typeof sceneId === 'number' && Number.isInteger(sceneId) ? ('story-' + sceneId) : String(sceneId ?? 'story-0').trim();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const spin = reducedMotion ? (idx * 0.4) : (t * 1.55 + idx * (Math.PI * 0.5));

  s.push();
  s.push().rotateX(Math.PI * 0.5).scale(1.85, 1.85, 0.45);
  r.draw('torus', '#ffd86b', { roughness: 0.16, emissive: 0.78 });
  s.pop();
  if (idx % 2 === 1) {
    s.push().rotateX(Math.PI * 0.5).rotateZ(-spin * 0.5).scale(2.45, 2.45, 0.35);
    r.draw('thinTorus', '#9ecfff', { alpha: 0.88, emissive: 0.90, depthWrite: false });
    s.pop();
  }
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 1.35, 0.25, 0).rotateZ(wSide * -0.26).scale(wSide * 1.15, 0.58, 0.45);
    r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: 0.84 });
    s.pop();
  }

  s.push().translate(0, 1.45, 0).rotateY(spin);
  if (k === 'story-0' || k === 'station') {
    s.push().scale(1.12, 0.98, 1.12);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 1.05, 0).scale(0.92);
    r.draw('star3d', '#fffbf2', { emissive: 0.94 });
    s.pop();
  } else if (k === 'story-1' || k === 'sprout') {
    s.push().scale(0.75, 1.62, 0.75);
    r.draw('crystalSpire', '#9ecfff', { roughness: 0.14, emissive: 0.92 });
    s.pop();
    s.push().translate(0, -0.35, 0.45).scale(0.75);
    r.draw('heart3d', '#ff2e55', { emissive: 0.88 });
    s.pop();
  } else if (k === 'story-2' || k === 'moon') {
    s.push().rotateZ(0.32).scale(1.35, 1.35, 0.52);
    r.draw('crescent3d', '#fff6d6', { roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else if (k === 'story-3' || k === 'whale') {
    s.push().scale(1.38, 0.88, 0.95);
    r.draw('lowSphere', '#8ec8ff', { roughness: 0.20, emissive: 0.86 });
    s.pop();
    s.push().translate(-1.0, 0.35, 0).rotateZ(0.35).scale(0.85, 0.48, 0.62);
    r.draw('wing', '#ffd86b', { emissive: 0.88 });
    s.pop();
  } else if (k === 'story-4' || k === 'clock') {
    s.push().scale(1.32, 1.32, 0.48);
    r.draw('gear3d', '#ffaa5c', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  } else if (k === 'story-5' || k === 'dawn') {
    s.push().scale(1.28);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
    s.push().translate(0, -0.35, 0.48).scale(0.78);
    r.draw('heart3d', '#ff3860', { emissive: 0.90 });
    s.pop();
  } else if (k === 'halloween' || k === 'pumpkin') {
    s.push().scale(1.12, 0.92, 1.12);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.22, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 0.98, 0).scale(0.78, 1.12, 0.78);
    r.draw('cone', '#24489e', { roughness: 0.24, emissive: 0.66 });
    s.pop();
  } else if (k === 'thanksgiving' || k === 'table') {
    s.push().scale(1.12, 1.18, 1.12);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: 0.86 });
    s.pop();
    s.push().translate(0, 1.12, 0).scale(0.68);
    r.draw('lowSphere', '#fffbf2', { emissive: 0.92 });
    s.pop();
  } else if (k === 'christmas' || k === 'bell') {
    s.push().scale(1.08, 1.12, 1.08);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 1.15, 0).scale(0.95);
    r.draw('star3d', '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear' || k === 'firework') {
    s.push().scale(0.72, 1.55, 0.72);
    r.draw('crystalSpire', '#ffd86b', { roughness: 0.14, emissive: 0.94 });
    s.pop();
    s.push().scale(1.18, 1.18, 0.42);
    r.draw('gear3d', '#fffbf2', { emissive: 0.88 });
    s.pop();
  } else if (k === 'spring' || k === 'nian') {
    s.push().scale(1.15, 0.98, 1.15);
    r.draw('softBox', '#ff2e55', { roughness: 0.22, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 1.05, 0).scale(0.58, 0.98, 0.58);
    r.draw('cone', '#ffd86b', { emissive: 0.92 });
    s.pop();
  } else if (k === 'lantern' || k === 'rabbit') {
    s.push().scale(1.12, 1.02, 1.08);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.20, emissive: 0.92 });
    s.pop();
    s.push().translate(0, 1.08, 0).scale(0.45, 0.95, 0.45);
    r.draw('taperCyl', '#ff5c82', { emissive: 0.86 });
    s.pop();
  } else if (k === 'valentine' || k === 'heart') {
    s.push().scale(1.18, 1.18, 0.82);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'dragonboat' || k === 'boat') {
    s.push().scale(1.48, 0.78, 0.92);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.68 });
    s.pop();
    s.push().translate(0.95, 0.62, 0).rotateZ(0.88).scale(0.75, 0.75, 0.4);
    r.draw('crescent3d', '#ffd86b', { emissive: 0.90 });
    s.pop();
  } else if (k === 'qixi' || k === 'bridge') {
    s.push().scale(1.42, 1.0, 0.58);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.90 });
    s.pop();
    s.push().translate(0, 1.08, 0).scale(0.88);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else {
    s.push().scale(1.18, 0.72, 1.18);
    r.draw('cylinder', '#ffd86b', { roughness: 0.20, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 0.85, 0).rotateZ(0.32).scale(1.05, 1.05, 0.45);
    r.draw('crescent3d', '#fff6d6', { emissive: 0.92 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为节庆中心 3D 试衣展台四盏黄铜足灯顶端加冕随 12 套衣橱装扮切换的裁云工坊灯冠。 */
export function draw3DWardrobeCornerAtelierLamp(r, outfitKey = 'postman', cornerIndex = 0, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time, 0);
  const idx = Math.abs(Math.trunc(finite(cornerIndex, 0))) % 4;
  const k = String(outfitKey || 'postman').trim();
  const spin = reducedMotion ? (idx * 0.35) : (t * 1.45 + idx * (Math.PI * 0.5));

  s.push();
  s.push().scale(0.58, 1.35, 0.58);
  r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: 0.72 });
  s.pop();

  s.push().translate(0, 1.48, 0).rotateY(spin);
  if (k === 'starlight') {
    s.push().scale(1.25);
    r.draw('star3d', '#ffd86b', { emissive: 0.96 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 1.15, 0.08, 0).rotateZ(side * -0.26).scale(side * 1.05, 0.48, 0.42);
      r.draw('wing', '#9ecfff', { emissive: 0.90 });
      s.pop();
    }
  } else if (k === 'halloween') {
    s.push().scale(1.02, 0.86, 1.02);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.22, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 0.92, 0).scale(0.75, 1.08, 0.75);
    r.draw('cone', '#24489e', { roughness: 0.24, emissive: 0.66 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.08, 1.12, 1.08);
    r.draw('bellDome', '#ffaa5c', { roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(1.02, 1.05, 1.02);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
    s.push().translate(0, 1.05, 0).scale(0.92);
    r.draw('star3d', '#9ecfff', { emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(1.22, 1.22, 0.45);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(1.08, 0.95, 1.08);
    r.draw('softBox', '#ff2e55', { roughness: 0.22, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 0.98, 0).scale(0.88);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(1.05, 0.96, 1.05);
    r.draw('lowSphere', '#fffbf2', { roughness: 0.20, emissive: 0.92 });
    s.pop();
    s.push().translate(0, 0.92, 0).scale(0.75);
    r.draw('heart3d', '#ff5c82', { emissive: 0.88 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(1.12, 1.12, 0.78);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.42, 0.75, 0.88);
    r.draw('boatHull', '#24489e', { roughness: 0.24, emissive: 0.68 });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.35, 0.95, 0.55);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.32).scale(1.28, 1.28, 0.48);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(1.05, 0.92, 1.05);
    r.draw('bellDome', '#ff2e55', { roughness: 0.20, emissive: 0.84 });
    s.pop();
    s.push().translate(0, 1.0, 0).scale(0.88);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为十六幕脑洞八音盒底盘黄铜边圈的四方中点绘制无绿高对比 3D 剧目边钉徽饰。 */
export function draw3DCapDioramaRimCardinalStud(r, motif = 'station', cardinalIndex = 0, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const m = String(motif || 'station');
  const idx = ((Number(cardinalIndex) | 0) % 4 + 4) % 4;
  const t = reducedMotion ? 0 : finite(time);
  const pulse = reducedMotion ? 1 : (0.96 + Math.sin(t * 2.4 + idx * 0.8) * 0.05);
  const em = 0.84;

  s.push();
  s.push().scale(1.15 * pulse, 1.15 * pulse, 0.36);
  r.draw('thinTorus', '#ffd86b', { alpha: 0.92 * a, roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.24);
  if (m === 'station' || m === 'story-0') {
    s.push().scale(0.76, 0.56, 0.32);
    r.draw('arch', '#ffd86b', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'sprout' || m === 'story-1') {
    s.push().scale(0.46, 0.82, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'moon' || m === 'story-2') {
    s.push().scale(0.68, 0.68, 0.34);
    r.draw('crescent3d', '#fffbf2', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'whale' || m === 'story-3') {
    s.push().scale(0.92, 0.46, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'clock' || m === 'story-4') {
    s.push().scale(0.68, 0.68, 0.34);
    r.draw('gear3d', '#ffd86b', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'dawn' || m === 'story-5') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff3860', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'pumpkin' || m === 'halloween') {
    s.push().scale(0.68, 0.58, 0.46);
    r.draw('sphere', '#ff8f3d', { alpha: 0.94 * a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'table' || m === 'thanksgiving') {
    s.push().scale(0.88, 0.56, 0.40);
    r.draw('gableRoof', '#ffaa5c', { alpha: 0.94 * a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'bell' || m === 'christmas') {
    s.push().scale(0.64, 0.68, 0.48);
    r.draw('bellDome', '#ffd86b', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'firework' || m === 'newyear') {
    s.push().scale(0.68);
    r.draw('star3d', '#8ec8ff', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'nian' || m === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.72, 0.72, 0.36);
    r.draw('softBox', '#ff2e55', { alpha: 0.94 * a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (m === 'rabbit' || m === 'lantern') {
    s.push().scale(0.66, 0.72, 0.48);
    r.draw('sphere', '#ff3860', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'heart' || m === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'boat' || m === 'dragonboat') {
    s.push().scale(0.92, 0.46, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (m === 'bridge' || m === 'qixi') {
    s.push().scale(0.84, 0.56, 0.36);
    r.draw('arch', '#8ec8ff', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.68, 0.68, 0.46);
    r.draw('sphere', '#ffd86b', { alpha: 0.94 * a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 12 套衣橱工坊道具立架底座前壁绘制无绿高对比 3D 裁云铭牌浮雕。 */
export function draw3DWardrobeAtelierPedestalPlaque(r, outfitKey = 'postman', time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = (!outfitKey || outfitKey === 'auto' || outfitKey === 'default') ? 'postman' : String(outfitKey);
  const t = reducedMotion ? 0 : finite(time);
  const pulse = reducedMotion ? 1 : (0.96 + Math.sin(t * 2.4) * 0.04);
  const em = 0.86;

  s.push();
  s.push().scale(4.6, 2.2, 0.65);
  r.draw('softBox', '#112256', { roughness: 0.28, emissive: 0.26 });
  s.pop();
  s.push().translate(0, 0, 0.24).scale(2.45 * pulse, 1.18 * pulse, 0.36);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.42);
  if (k === 'starlight') {
    s.push().scale(0.86, 0.86, 0.38);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0.22, 0.06, 0.14).scale(0.62);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.84, 0.72, 0.48);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.12, 0.68, 0.44);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.76, 0.82, 0.52);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.84, 0.84, 0.36);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.88, 0.88, 0.38);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.80, 0.88, 0.52);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.72);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.18, 0.54, 0.44);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.06, 0.72, 0.38);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.82, 0.82, 0.38);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.96, 0.68, 0.36);
    r.draw('softBox', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
    s.push().translate(0, 0, 0.18).scale(0.56);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为 6 幕主线伙伴与 10 场佳节使者身后绘制无绿高对比 3D 守夜街灯立柱与分幕挂灯。 */
export function draw3DNpcRearSanctuaryLanternPost(r, stageKey = 'story-0', near = false, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.10;
  const em = near ? 0.92 : 0.54;

  s.push();
  // 皇室蓝灯座与雪白凹槽灯柱
  s.push().scale(3.6, 1.4, 3.6);
  r.draw('cylinder', '#112256', { roughness: 0.30, emissive: near ? 0.34 : 0.16 });
  s.pop();
  s.push().translate(0, 18.5, 0).scale(1.25, 35.0, 1.25);
  r.draw('flutedPillar', '#fffbf2', { roughness: 0.26, emissive: 0.36 });
  s.pop();
  s.push().translate(2.8, 35.8, 0).scale(3.2, 2.4, 0.85);
  r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: em * 0.85 });
  s.pop();

  // 悬垂分幕暖灯
  s.push().translate(5.4, 33.4, 0).rotateZ(sway);
  s.push().translate(0, 1.2, 0).scale(1.65, 1.05, 1.65);
  r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  if (k === 'halloween') {
    s.push().scale(1.45, 1.25, 1.45);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.85, 1.05, 1.25);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(1.38, 1.45, 1.38);
    r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(1.42, 1.42, 0.56);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(1.48, 1.48, 0.62);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(1.42, 1.58, 1.42);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(1.22);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.88, 0.82, 0.85);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.42, 1.42, 0.52);
    r.draw('crescent3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(1.42);
    r.draw('sphere', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(1.02, 1.72, 1.02);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(1.45, 1.45, 0.52);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.82, 0.82, 0.85);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(1.42, 1.42, 0.56);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(1.22);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.38);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为主角阿拾胸前水手邮差领结正中绘制覆盖 6 幕主线、10 场佳节与晨星披风共 17 款无绿高对比 3D 同心领章。 */
export function draw3DAshiCollarPostmasterBrooch(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time);
  const pulse = reducedMotion ? 1 : (0.97 + Math.sin(t * 2.4) * 0.04);
  const em = 0.88;

  s.push();
  s.push().rotateX(Math.PI * 0.5).scale(1.85, 0.55, 1.85);
  r.draw('cylinder', '#112256', { alpha: a, roughness: 0.28, emissive: 0.28 });
  s.pop();
  s.push().translate(0, 0, 0.28).scale(1.95 * pulse, 1.95 * pulse, 0.36);
  r.draw('thinTorus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 2.15, 0.15, 0.12).rotateZ(side * -0.22).scale(side * 1.15, 0.62, 0.35);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }

  s.push().translate(0, 0, 0.52);
  if (k === 'starlight') {
    s.push().scale(0.95, 0.95, 0.40);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(0.22, 0.06, 0.14).scale(0.68);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.88, 0.76, 0.52);
    r.draw('sphere', '#ff8f3d', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.12, 0.72, 0.46);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.84, 0.90, 0.56);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.90, 0.90, 0.38);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.94, 0.94, 0.40);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.86, 0.94, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.78);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.18, 0.54, 0.46);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.06, 0.72, 0.40);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.88, 0.88, 0.40);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.62, 1.06, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.88, 0.88, 0.40);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.18, 0.54, 0.46);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.90, 0.90, 0.38);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.80);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(1.06, 0.72, 0.40);
    r.draw('arch', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为伙伴拾光背翼星盘扣下缘绘制 6 幕主线与 10 场佳节共 16 款无绿高对比 3D 垂铃灵坠。 */
export function draw3DShiguangDorsalAstrolabePendant(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.9) * 0.14;
  const spin = reducedMotion ? 0.2 : t * 1.8;
  const em = 0.90;

  s.push().rotateZ(sway);
  s.push().translate(0, 0.55, 0).scale(0.56, 0.56, 0.32);
  r.draw('thinTorus', '#ffd86b', { alpha: a * 0.92, roughness: 0.18, emissive: em });
  s.pop();

  s.push().rotateY(spin);
  if (k === 'halloween') {
    s.push().scale(0.82, 0.72, 0.82);
    r.draw('sphere', '#ff8f3d', { alpha: a * 0.94, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.05, 0.68, 0.72);
    r.draw('gableRoof', '#ffaa5c', { alpha: a * 0.94, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.80, 0.86, 0.80);
    r.draw('bellDome', '#ff2e55', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.84, 0.84, 0.36);
    r.draw('gear3d', '#8ec8ff', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.88, 0.88, 0.38);
    r.draw('softBox', '#ff2e55', { alpha: a * 0.94, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.82, 0.92, 0.82);
    r.draw('sphere', '#ff3860', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.76);
    r.draw('heart3d', '#ff2e55', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.06, 0.50, 0.52);
    r.draw('boatHull', '#ffaa5c', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.96, 0.66, 0.38);
    r.draw('arch', '#8ec8ff', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.84, 0.84, 0.38);
    r.draw('crescent3d', '#ffd86b', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.58, 1.04, 0.58);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.84, 0.84, 0.38);
    r.draw('crescent3d', '#fffbf2', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.06, 0.50, 0.52);
    r.draw('boatHull', '#8ec8ff', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.84, 0.84, 0.36);
    r.draw('gear3d', '#ffd86b', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.76);
    r.draw('heart3d', '#ff3860', { alpha: a * 0.94, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.84);
    r.draw('star3d', '#ffd86b', { alpha: a * 0.94, roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为橘球邮猫胸前项圈金铃下方绘制 6 幕主线与 10 场佳节共 16 款无绿高对比 3D 邮票铭牌。 */
export function draw3DCompanionCollarPostageMedal(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = finite(time);
  const sway = t > 0 ? Math.sin(t * (playful ? 4.4 : 2.5)) * 0.14 : 0;
  const em = playful ? 0.92 : 0.68;

  s.push().rotateZ(sway);
  s.push().scale(1.85, 2.05, 0.46);
  r.draw('softBox', '#112256', { roughness: 0.28, emissive: 0.26 });
  s.pop();
  s.push().translate(0, 0, 0.18).scale(1.02, 1.12, 0.30);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.34);
  if (k === 'halloween') {
    s.push().scale(0.68, 0.58, 0.42);
    r.draw('sphere', '#ff8f3d', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.88, 0.56, 0.38);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.64, 0.70, 0.46);
    r.draw('bellDome', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.72, 0.72, 0.34);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.66, 0.74, 0.46);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.92, 0.44, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.84, 0.56, 0.34);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.68, 0.68, 0.34);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.48, 0.84, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.68, 0.68, 0.34);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.92, 0.44, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.68);
    r.draw('star3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为邮差阿拾左右靴踵外侧绘制十七式（六章主线、十佳节与晨星披风）无绿高对比飞翼铃饰。 */
export function draw3DAshiBootWingedSpurCharm(r, stageOrOutfitKey = 'story-0', side = 1, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const dir = side < 0 ? -1 : 1;
  const k = String(stageOrOutfitKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time);
  const flutter = reducedMotion ? 0.22 : (0.22 + Math.sin(t * 3.2 + dir) * 0.08);
  const em = 0.86;

  s.push();
  s.push().rotateZ(Math.PI * 0.5).scale(0.75, 0.35, 0.75);
  r.draw('cylinder', '#142862', { alpha: a, roughness: 0.28, emissive: 0.28 });
  s.pop();
  s.push().translate(dir * 0.45, 0.55, -0.75).rotateY(dir * -0.32).rotateZ(dir * -flutter).scale(dir * 1.55, 0.78, 0.42);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(dir * 0.34, 0, 0);
  if (k === 'starlight') {
    s.push().scale(0.66, 0.66, 0.32);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
    s.push().translate(0, 0.18, 0.18).scale(0.48);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.94 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.58);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.48, 0.46);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.58, 0.64, 0.58);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.30);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.62, 0.62, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.58, 0.66, 0.58);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.52, 0.34);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.62, 0.62, 0.32);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.44, 0.78, 0.44);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.62, 0.62, 0.32);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.62, 0.62, 0.30);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.56, 0.62, 0.56);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为伙伴拾光额前眉心上方绘制十六式（六章主线与十幕四季佳节）无绿高对比星冕灵饰。 */
export function draw3DShiguangBrowCelestialTiara(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time);
  const pulse = reducedMotion ? 1 : (0.96 + Math.sin(t * 2.6) * 0.05);
  const em = 0.88;

  s.push();
  s.push().scale(2.1 * pulse, 0.9, 0.55);
  r.draw('arch', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  for (const wSide of [-1, 1]) {
    s.push().translate(wSide * 2.15, 0.15, -0.05).rotateZ(wSide * -0.22).scale(wSide * 1.15, 0.52, 0.32);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }

  s.push().translate(0, 0.35, 0.34);
  if (k === 'halloween') {
    s.push().scale(0.66, 0.56, 0.56);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.84, 0.54, 0.44);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.68);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.30);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.66, 0.66, 0.34);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.64, 0.72, 0.58);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.92, 0.42, 0.42);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.84, 0.56, 0.34);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.48, 0.86, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.92, 0.42, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.68, 0.68, 0.30);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.62, 0.68, 0.62);
    r.draw('bellDome', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为随行邮差橘猫蓬松奶白尾尖挂载绯红束环、双雪象牙燕尾缎带与十七式（十六幕加晨星礼服）尾端响铃。 */
export function draw3DCompanionTailTipRibbonChime(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = finite(time, 0);
  const flutter = t > 0 ? Math.sin(t * (playful ? 5.4 : 2.8)) * (playful ? 0.24 : 0.10) : 0;
  const em = playful ? 0.88 : 0.62;

  s.push().translate(0, -1.6, -1.2);
  s.push().rotateX(Math.PI * 0.42).scale(2.15, 2.15, 0.65);
  r.draw('thinTorus', '#ff3860', { roughness: 0.22, emissive: 0.48 });
  s.pop();
  for (const rSide of [-1, 1]) {
    s.push().translate(rSide * 1.65, -0.55, -0.55).rotateZ(rSide * (-0.36 + flutter)).scale(rSide * 1.55, 0.72, 0.45);
    r.draw('wing', '#fffbf2', { roughness: 0.20, emissive: em });
    s.pop();
  }
  s.push().translate(0, -0.95, -0.85).scale(0.85);
  r.draw('lowSphere', '#ffd86b', { roughness: 0.16, emissive: 0.82 });
  s.pop();

  s.push().translate(0, -2.05, -1.05).rotateY(t > 0 ? flutter * 1.4 : 0.18);
  if (k === 'starlight') {
    s.push().scale(0.95);
    r.draw('star3d', '#fffbf2', { emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.88, 0.76, 0.88);
    r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(1.05, 0.72, 0.68);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.92);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.88, 0.88, 0.42);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.82, 0.82, 0.44);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.82, 0.96, 0.82);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.18, 0.56, 0.58);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.08, 0.72, 0.45);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.88, 0.88, 0.42);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.62, 1.12, 0.62);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.88, 0.88, 0.42);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.18, 0.56, 0.58);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.88, 0.88, 0.42);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.82, 0.88, 0.82);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为邮差阿拾袖口手腕绘制鎏金星晷表圈、雪象牙表盘与十七式（十六幕加晨星礼服）腕链微坠。 */
export function draw3DAshiWristChronometerCharm(r, stageOrOutfitKey = 'story-0', side = 1, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey ?? 'story-0');
  const dir = side >= 0 ? 1 : -1;
  const t = reducedMotion ? 0 : finite(time, 0);
  const sway = reducedMotion ? 0 : Math.sin(t * 3.1) * 0.14;
  const em = 0.84;

  s.push().rotateY(dir * 0.42);
  s.push().scale(1.35, 1.35, 0.45);
  r.draw('thinTorus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().scale(1.05, 1.05, 0.35);
  r.draw('lowSphere', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.72 });
  s.pop();
  s.push().translate(dir * 1.1, 0.25, 0.12).rotateZ(dir * -0.24).scale(dir * 0.95, 0.46, 0.32);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, -1.45, 0.18).rotateZ(sway);
  if (k === 'starlight') {
    s.push().scale(0.68);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.62, 0.54, 0.62);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.52, 0.48);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ff2e55', { alpha: a, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.58, 0.58, 0.34);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.58, 0.68, 0.58);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.78, 0.52, 0.34);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.46, 0.84, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.58, 0.64, 0.58);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为伙伴拾光手腕金环外侧绘制绯红丝结、双雪象牙流光丝带与十七式（十六幕加晨星礼服）腕铃微坠。 */
export function draw3DShiguangWristRibbonChime(r, stageKey = 'story-0', side = 1, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const dir = side >= 0 ? 1 : -1;
  const t = reducedMotion ? 0 : finite(time, 0);
  const flutter = reducedMotion ? 0 : Math.sin(t * 3.6) * 0.18;
  const em = 0.86;

  s.push().rotateY(dir * 0.36);
  s.push().scale(0.76);
  r.draw('lowSphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.58 });
  s.pop();
  for (const rSide of [-1, 1]) {
    s.push().translate(rSide * 0.95, -0.35, -0.15).rotateZ(rSide * (-0.34 + flutter)).scale(rSide * 1.12, 0.48, 0.34);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }

  s.push().translate(0, -1.35, 0.15).rotateY(reducedMotion ? 0.2 : flutter * 1.3);
  if (k === 'starlight') {
    s.push().scale(0.66);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.60, 0.52, 0.60);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.50, 0.46);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.64);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.30);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.56, 0.56, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.66, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.82, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.50, 0.32);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.62, 0.62, 0.30);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.44, 0.82, 0.44);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.62, 0.62, 0.30);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.82, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.62, 0.62, 0.30);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.56, 0.62, 0.56);
    r.draw('bellDome', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为邮差阿拾礼帽右侧帽箍挂载鎏金信羽夹座、双层雪象牙风羽与十七式（十六幕加晨星礼服）帽侧徽记。 */
export function draw3DAshiHatBrimFeatherClip(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time, 0);
  const plumeSway = reducedMotion ? 0 : Math.sin(t * 2.9) * 0.11;
  const em = 0.84;

  s.push().rotateY(0.38).rotateZ(-0.14);
  s.push().scale(0.95, 0.95, 0.45);
  r.draw('thinTorus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0.95, 1.55, -0.45).rotateZ(0.42 + plumeSway).scale(2.45, 0.92, 0.55);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0.55, 0.95, -0.75).rotateZ(0.24 + plumeSway * 0.8).scale(1.75, 0.68, 0.45);
  r.draw('wing', '#9ecfff', { alpha: a, roughness: 0.18, emissive: 0.78 });
  s.pop();

  s.push().translate(0, 0, 0.36);
  if (k === 'starlight') {
    s.push().scale(0.76);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.70, 0.60, 0.65);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.86, 0.58, 0.52);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.74);
    r.draw('star3d', '#ff2e55', { alpha: a, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.72, 0.72, 0.34);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.66, 0.66, 0.36);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.66, 0.78, 0.64);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.68);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.96, 0.44, 0.46);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.88, 0.58, 0.36);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.72, 0.72, 0.34);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.52, 0.94, 0.50);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.72, 0.72, 0.34);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.96, 0.44, 0.46);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.72, 0.72, 0.34);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.68);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.66, 0.72, 0.66);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为随行邮差橘猫左耳廓外沿挂载鎏金耳扣、雪象牙信羽与十七式（十六幕加晨星礼服）耳畔响铃。 */
export function draw3DCompanionEarPostalClipCharm(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = finite(time, 0);
  const sway = t > 0 ? Math.sin(t * (playful ? 5.2 : 2.7)) * (playful ? 0.22 : 0.09) : 0;
  const em = playful ? 0.88 : 0.68;

  s.push().rotateY(-0.32);
  s.push().scale(0.92, 0.92, 0.42);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.16, emissive: 0.84 });
  s.pop();
  s.push().translate(-0.95, 0.55, -0.15).rotateZ(-0.34 + sway).scale(-1.45, 0.66, 0.42);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, -0.78, 0.12).scale(0.58);
  r.draw('lowSphere', '#ff3860', { roughness: 0.20, emissive: 0.62 });
  s.pop();

  s.push().translate(0, -1.55, 0.16).rotateY(t > 0 ? sway * 1.4 : 0.2);
  if (k === 'starlight') {
    s.push().scale(0.72);
    r.draw('star3d', '#fffbf2', { emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.66, 0.56, 0.66);
    r.draw('sphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.82, 0.54, 0.50);
    r.draw('gableRoof', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.70);
    r.draw('star3d', '#ffd86b', { emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('gear3d', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.62, 0.62, 0.34);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.62, 0.74, 0.62);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.90, 0.42, 0.44);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.84, 0.54, 0.34);
    r.draw('arch', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.48, 0.88, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.90, 0.42, 0.44);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.62, 0.68, 0.62);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为伙伴拾光雪白大衣右下前摆挂载鎏金花扣、双燕尾雪丝穗与十七式（十六幕加晨星礼服）下摆星坠。 */
export function draw3DShiguangCoatHemTasselCharm(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time, 0);
  const sway = reducedMotion ? 0 : Math.sin(t * 3.2) * 0.15;
  const em = 0.86;

  s.push().rotateY(0.28);
  s.push().scale(0.95, 0.95, 0.42);
  r.draw('thinTorus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  for (const rSide of [-1, 1]) {
    s.push().translate(rSide * 0.88, -0.45, -0.1).rotateZ(rSide * (-0.30 + sway)).scale(rSide * 1.05, 0.48, 0.34);
    r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }

  s.push().translate(0, -1.42, 0.14).rotateY(reducedMotion ? 0.2 : sway * 1.4);
  if (k === 'starlight') {
    s.push().scale(0.68);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.62, 0.54, 0.62);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.52, 0.48);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.58, 0.58, 0.34);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.58, 0.68, 0.58);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.78, 0.52, 0.34);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.46, 0.84, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.64, 0.64, 0.32);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.58, 0.64, 0.58);
    r.draw('bellDome', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为邮差阿拾前襟下袋挂载 v200.0.0 双百里程碑鎏金怀链表环、绯红火漆印底座与十七式（十六幕加晨星礼服）浮雕印章。 */
export function draw3DAshiBicentennialPocketFobSeal(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey ?? 'story-0');
  const t = reducedMotion ? 0 : finite(time, 0);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.8) * 0.12;
  const em = 0.86;

  s.push().rotateY(0.24).rotateZ(sway);
  s.push().translate(0, 1.15, 0).scale(0.85, 0.85, 0.36);
  r.draw('thinTorus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().scale(1.18, 1.18, 0.44);
  r.draw('lowSphere', '#ff2e55', { alpha: a, roughness: 0.22, emissive: 0.58 });
  s.pop();
  s.push().translate(1.22, 0.25, -0.05).rotateZ(-0.24).scale(1.15, 0.52, 0.34);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, 0, 0.42);
  if (k === 'starlight') {
    s.push().scale(0.72);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.66, 0.56, 0.56);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.82, 0.54, 0.48);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.70);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.95 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.62, 0.62, 0.34);
    r.draw('softBox', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.62, 0.72, 0.58);
    r.draw('sphere', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.64);
    r.draw('heart3d', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.88, 0.42, 0.42);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.82, 0.54, 0.34);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.48, 0.86, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.88, 0.42, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.68, 0.68, 0.32);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.62, 0.68, 0.62);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 为伙伴拾光双足玛丽珍鞋踝外侧绘制鎏金踝环扣、雪象牙轻翼与十七式（十六幕加晨星礼服）踝间星坠。 */
export function draw3DShiguangAnkleWingedClaspCharm(r, stageKey = 'story-0', side = 1, alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const a = clamp(Number.isFinite(alpha) ? alpha : 1, 0, 1);
  if (a <= 0.01) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0');
  const dir = side >= 0 ? 1 : -1;
  const t = reducedMotion ? 0 : finite(time, 0);
  const flutter = reducedMotion ? 0 : Math.sin(t * 3.4 + dir) * 0.15;
  const em = 0.85;

  s.push().rotateY(dir * 0.36);
  s.push().scale(0.76, 0.76, 0.34);
  r.draw('thinTorus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.82, 0.35, -0.15).rotateZ(dir * (-0.28 + flutter)).scale(dir * 1.18, 0.52, 0.34);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  s.push().translate(0, -0.82, 0.16);
  if (k === 'starlight') {
    s.push().scale(0.58);
    r.draw('star3d', '#fffbf2', { alpha: a, emissive: 0.96 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.54, 0.46, 0.54);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.44, 0.42);
    r.draw('gableRoof', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.56);
    r.draw('star3d', '#ffd86b', { alpha: a, emissive: 0.95 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.54, 0.54, 0.28);
    r.draw('gear3d', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.50, 0.50, 0.30);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.58, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.30);
    r.draw('arch', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().scale(0.54, 0.54, 0.28);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.72, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().scale(0.54, 0.54, 0.28);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.54, 0.54, 0.28);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else {
    s.push().scale(0.50, 0.56, 0.50);
    r.draw('bellDome', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在橘猫信使右前爪腕间绘制十六幕专属星邮金铃手环与雪象牙微翼坠饰（v202.0.0，严禁使用 head/gem 图元）。 */
export function draw3DCompanionForepawPostbellBracelet(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const jingle = t > 0 ? Math.sin(t * (playful ? 6.4 : 3.0)) * (playful ? 0.22 : 0.10) : 0;
  const em = playful ? 0.92 : 0.72;

  s.push();
  // 1. 香槟金腕间星环、皇家蓝珐琅扣珠与雪象牙微翼
  s.push().rotateX(0.18).scale(3.15, 0.62, 3.35);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.68, rim: 0.64 });
  s.pop();
  s.push().translate(2.55, 0.15, 1.35).scale(0.72, 0.72, 0.58);
  r.draw('lowSphere', '#1c3882', { roughness: 0.24, emissive: 0.44 });
  s.pop();
  s.push().translate(3.05, 0.55, 1.15).rotateZ(-0.28 + jingle * 0.5).scale(1.18, 0.58, 0.42);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.88 });
  s.pop();

  // 2. 腕扣外侧随招手轻晃的十六幕专属星邮微坠
  s.push().translate(2.85, -0.45, 1.65).rotateZ(jingle);
  if (k === 'christmas') {
    s.push().scale(0.68);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.28);
    r.draw('torus', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.56, 0.56, 0.34);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.58, 0.68, 0.58);
    r.draw('bellDome', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.62, 0.54, 0.62);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().rotateZ(-0.22).scale(0.95, 0.48, 0.36);
    r.draw('wing', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.86, 0.42, 0.44);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.38, 0.92, 0.38);
    r.draw('twistedRibbon', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.66, 0.66, 0.30);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.46, 0.86, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.66, 0.66, 0.30);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.64, 0.64, 0.28);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.58, 0.64, 0.58);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: 0.88 });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在阿拾左胸斜挎邮带交汇处绘制十七式皇家蓝与香槟金星翼日字扣及舞台徽印（v203.0.0，严禁使用 head/gem 图元）。 */
export function draw3DAshiBaldricCrossbeltWingClasp(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageOrOutfitKey === 'number' && Number.isInteger(stageOrOutfitKey)
    ? ('story-' + stageOrOutfitKey)
    : String(stageOrOutfitKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = reducedMotion ? 0 : Math.sin(t * 2.8) * 0.08;
  const em = k === 'starlight' ? 0.96 : 0.84;

  s.push().rotateZ(0.36);
  // 1. 皇家蓝斜挎带扣底座、香槟金日字外环与雪象牙信使侧翼
  s.push().scale(1.65, 1.35, 0.46);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.30, emissive: 0.38, rim: 0.54 });
  s.pop();
  s.push().translate(0, 0, 0.18).scale(1.18, 0.98, 0.36);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.76 });
  s.pop();
  s.push().translate(-1.35, 0.25, 0.24).rotateZ(0.22 + flutter).scale(-1.15, 0.56, 0.38);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.88 });
  s.pop();

  // 2. 扣心十七式舞台与礼装专属浮雕徽记
  s.push().translate(0, 0, 0.38);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.6).scale(0.76);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.64, 0.54, 0.54);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.84, 0.48, 0.52);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.70);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.28);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.58, 0.58, 0.34);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.68, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.86, 0.42, 0.44);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.82, 0.56, 0.34);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.66, 0.66, 0.28);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.46, 0.86, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.66, 0.66, 0.28);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.64, 0.64, 0.28);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.58, 0.62, 0.58);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在拾光左肩披肩领缘绘制十七式皇家蓝与香槟金星翎肩章扣（v204.0.0，严禁使用 head/gem 图元）。 */
export function draw3DShiguangShoulderEpauletteStarPin(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = reducedMotion ? 0 : Math.sin(t * 3.1) * 0.09;
  const em = k === 'starlight' ? 0.96 : 0.84;

  s.push().rotateY(-0.32).rotateZ(0.18);
  // 1. 皇家蓝小肩章底牌、香槟金花丝金圈与雪象牙星翎羽翼
  s.push().scale(1.52, 0.98, 0.48);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.28, emissive: 0.40, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0.08, 0.18).scale(1.06, 0.78, 0.34);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.78 });
  s.pop();
  s.push().translate(-1.25, 0.32, 0.22).rotateZ(0.24 + flutter).scale(-1.12, 0.54, 0.36);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.90 });
  s.pop();

  // 2. 肩章中央十七式舞台与星辉礼装专属徽印
  s.push().translate(0, 0.08, 0.36);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.8).scale(0.72);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.50);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.78, 0.44, 0.48);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.52, 0.32);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.58, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在橘猫信使右侧腰胁绘制对称配重的十七式皇家蓝星邮火漆卷轴筒与微翼扣（v205.0.0，严禁使用 head/gem 图元）。 */
export function draw3DCompanionFlankScrollTubeCharm(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const bob = t > 0 ? Math.sin(t * (playful ? 5.4 : 2.6)) * (playful ? 0.16 : 0.07) : 0;
  const em = k === 'starlight' ? 0.96 : (playful ? 0.92 : 0.76);

  s.push().rotateX(0.32 + bob);
  // 1. 皇家蓝星邮卷轴圆筒、香槟金箍口环与雪象牙信使小翼
  s.push().rotateX(Math.PI * 0.5).scale(1.28, 5.4, 1.28);
  r.draw('cylinder', '#183278', { roughness: 0.28, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 2.35).scale(1.36, 1.36, 0.36);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.78 });
  s.pop();
  s.push().translate(1.42, 0.45, 0.35).rotateZ(-0.24 + bob * 0.5).scale(1.26, 0.62, 0.44);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.90 });
  s.pop();

  // 2. 卷轴外侧十七式火漆舞台与礼装徽印
  s.push().translate(1.38, -0.15, -0.25).rotateY(Math.PI * 0.5);
  if (k === 'starlight') {
    s.push().rotateZ(t * 1.6).scale(0.76);
    r.draw('star3d', '#ffd86b', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.64, 0.54, 0.54);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.84, 0.48, 0.52);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.70);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.28);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.58, 0.58, 0.34);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.68, 0.56);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.86, 0.42, 0.44);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.82, 0.56, 0.34);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.66, 0.66, 0.28);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.46, 0.86, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.66, 0.66, 0.28);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.64, 0.64, 0.28);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.58, 0.62, 0.58);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在阿拾大衣前左衣摆角绘制随步伐轻扬的十七式皇家蓝星邮封缄角章与微翼坠（v206.0.0，严禁使用 head/gem 图元）。 */
export function draw3DAshiCoatHemCornerSignet(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageOrOutfitKey === 'number' && Number.isInteger(stageOrOutfitKey)
    ? ('story-' + stageOrOutfitKey)
    : String(stageOrOutfitKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const sway = reducedMotion ? 0 : Math.sin(t * 3.0 + 0.8) * 0.12;
  const em = k === 'starlight' ? 0.96 : 0.84;

  s.push().rotateY(-0.26).rotateZ(-0.18 + sway);
  // 1. 皇家蓝衣摆封缄底章、香槟金扣眼圆环与雪象牙微风小翼
  s.push().scale(1.42, 1.56, 0.44);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.28, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0.86, 0.16).scale(0.56, 0.56, 0.28);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.80 });
  s.pop();
  s.push().translate(-1.18, 0.22, 0.20).rotateZ(0.24).scale(-1.08, 0.52, 0.36);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.90 });
  s.pop();

  // 2. 角章中央十七式舞台与星辉礼装专属徽记
  s.push().translate(0, -0.10, 0.34);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.7).scale(0.72);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.50);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.78, 0.44, 0.48);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.52, 0.32);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.58, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在拾光右鬓发侧绘制与左鬓金簪呼应的十七式香槟金珍珠星羽发夹（v207.0.0，严禁使用 head/gem 图元）。 */
export function draw3DShiguangTemplePearlWingBarrette(r, stageKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = reducedMotion ? 0 : Math.sin(t * 3.4) * 0.10;
  const em = k === 'starlight' ? 0.96 : 0.86;

  s.push().rotateY(0.42).rotateZ(-0.24);
  // 1. 香槟金发夹横梁、雪象牙温润珍珠扣与微颤星羽
  s.push().scale(2.45, 0.78, 0.62);
  r.draw('softBox', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.72, rim: 0.58 });
  s.pop();
  s.push().translate(-0.85, 0.05, 0.42).scale(0.62);
  r.draw('lowSphere', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.90 });
  s.pop();
  s.push().translate(1.35, 0.35, 0.36).rotateZ(-0.22 + flutter).scale(1.18, 0.56, 0.38);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 发夹前端十七式舞台与星辉礼装专属微雕星饰
  s.push().translate(0.35, 0.05, 0.52);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.8).scale(0.74);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.50);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.44, 0.48);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.68);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.52, 0.32);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.58, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在橘猫信使头顶两耳之间绘制歪戴的十七式皇家蓝迷你邮差船帽与帽徽（v208.0.0，严禁使用 head/gem 图元）。 */
export function draw3DCompanionCrownPostcapBadge(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const tilt = t > 0 ? Math.sin(t * (playful ? 4.8 : 2.2)) * (playful ? 0.08 : 0.03) : 0;
  const em = k === 'starlight' ? 0.96 : (playful ? 0.92 : 0.80);

  s.push().rotateZ(-0.18 + tilt).rotateX(-0.08);
  // 1. 皇家蓝迷你邮差船帽冠体、香槟金帽檐金绳环与雪象牙信使侧翼
  s.push().translate(0, 0.85, 0).scale(3.6, 2.25, 4.4);
  r.draw('bellDome', '#183278', { roughness: 0.26, emissive: 0.38, rim: 0.58 });
  s.pop();
  s.push().translate(0, 0.15, 0.15).rotateX(Math.PI * 0.5).scale(3.75, 4.55, 0.42);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.82 });
  s.pop();
  s.push().translate(3.45, 0.82, 0.45).rotateZ(-0.24).scale(1.65, 0.78, 0.52);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 船帽前额十七式舞台与星辉礼装专属帽徽
  s.push().translate(0, 0.95, 4.25);
  if (k === 'starlight') {
    s.push().rotateZ(t * 1.8).scale(0.92);
    r.draw('star3d', '#ffd86b', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.76, 0.66, 0.66);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.96, 0.56, 0.60);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.86);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.82, 0.82, 0.32);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.70, 0.70, 0.40);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.68, 0.84, 0.68);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.74);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.02, 0.48, 0.50);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.96, 0.66, 0.40);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.80, 0.80, 0.32);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.54, 1.02, 0.54);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.80, 0.80, 0.32);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(1.00, 0.48, 0.50);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.78, 0.78, 0.32);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.72);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.70, 0.74, 0.70);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在阿拾右袖口外侧（与左腕航海时计表对称配重）绘制十七式皇家蓝星邮袖扣与飞翼徽（v209.0.0，严禁使用 head/gem 图元）。 */
export function draw3DAshiRightCuffPostmarkClasp(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageOrOutfitKey === 'number' && Number.isInteger(stageOrOutfitKey)
    ? ('story-' + stageOrOutfitKey)
    : String(stageOrOutfitKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = reducedMotion ? 0 : Math.sin(t * 2.9) * 0.05;
  const em = k === 'starlight' ? 0.96 : 0.86;

  s.push().rotateY(-0.48).rotateZ(0.16);
  // 1. 皇家蓝袖扣底牌、香槟金滚边扣环与雪象牙微颤星翼
  s.push().scale(1.52, 1.16, 0.48);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.18).scale(0.84, 0.84, 0.26);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.82 });
  s.pop();
  s.push().translate(-1.26, 0.28, 0.24).rotateZ(0.22 + flutter).scale(-1.12, 0.54, 0.36);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 袖扣中央十七式舞台与星辉礼装专属微雕徽印
  s.push().translate(0, 0, 0.40);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.8).scale(0.72);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.48);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.42, 0.46);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.30);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.78, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.30);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.56, 0.52);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在拾光右肩披肩处（与左肩星翎肩章对称配重）绘制十七式皇家蓝浑天璇玑肩扣与飞翼徽（v210.0.0 里程碑版，严禁使用 head/gem 图元）。 */
export function draw3DShiguangRightShoulderAstrolabeBrooch(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageOrOutfitKey === 'number' && Number.isInteger(stageOrOutfitKey)
    ? ('story-' + stageOrOutfitKey)
    : String(stageOrOutfitKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = reducedMotion ? 0 : Math.sin(t * 2.8 + 0.6) * 0.05;
  const em = k === 'starlight' ? 0.98 : 0.88;

  s.push().rotateY(0.32).rotateZ(-0.22);
  // 1. 皇家蓝肩扣底牌、香槟金璇玑轨环与向右舒展的雪象牙星翎小翼
  s.push().scale(1.68, 0.92, 0.82);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.26, emissive: 0.40, rim: 0.58 });
  s.pop();
  s.push().translate(0, 0.16, 0.28).scale(0.88, 0.88, 0.28);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(1.42, 0.30, 0.26).rotateZ(-0.24 + flutter).scale(1.22, 0.56, 0.38);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 肩扣中央十七式舞台与星辉礼装专属微雕星饰
  s.push().translate(0, 0.16, 0.52);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.9).scale(0.76);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.50);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.44, 0.48);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.68);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.52, 0.32);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.58, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在橘猫信使左前腕（与右前腕招财邮铃环对称配重）绘制十七式皇家蓝星邮护腕与飞翼徽（v211.0.0，严禁使用 head/gem 图元）。 */
export function draw3DCompanionLeftForepawPostmarkCuff(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = t > 0 ? Math.sin(t * (playful ? 5.2 : 2.5)) * 0.08 : 0;
  const em = k === 'starlight' ? 0.96 : (playful ? 0.92 : 0.80);

  s.push();
  // 1. 皇家蓝前腕护环、香槟金细镶圈与向左舒展的雪象牙信使小翼
  s.push().rotateX(Math.PI * 0.5).scale(2.85, 2.85, 0.62);
  r.draw('torus', '#183278', { roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0.35, 0).rotateX(Math.PI * 0.5).scale(2.98, 2.98, 0.32);
  r.draw('thinTorus', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(-3.15, 0.45, 0.35).rotateZ(0.24 + flutter).scale(-1.45, 0.72, 0.48);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 护腕正外侧十七式舞台与星辉礼装专属徽印
  s.push().translate(-1.85, 0.25, 2.25).rotateY(-0.52);
  if (k === 'starlight') {
    s.push().rotateZ(t * 1.8).scale(0.84);
    r.draw('star3d', '#ffd86b', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.68, 0.58, 0.58);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.86, 0.50, 0.54);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.78);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.74, 0.74, 0.28);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.62, 0.62, 0.36);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.60, 0.76, 0.60);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.66);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.92, 0.44, 0.46);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.86, 0.58, 0.36);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.72, 0.72, 0.30);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.48, 0.92, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.72, 0.72, 0.30);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.90, 0.44, 0.46);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.70, 0.70, 0.30);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.62, 0.66, 0.62);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在阿拾大衣右下摆前襟（与左摆封缄角章对称配重）绘制十七式皇家蓝八音流苏角章与飞翼扣（v212.0.0，严禁使用 head/gem 图元）。 */
export function draw3DAshiRightHemTasselSignet(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageOrOutfitKey === 'number' && Number.isInteger(stageOrOutfitKey)
    ? ('story-' + stageOrOutfitKey)
    : String(stageOrOutfitKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const sway = reducedMotion ? 0 : Math.sin(t * 2.5 + 0.8) * 0.05;
  const em = k === 'starlight' ? 0.96 : 0.86;

  s.push().rotateY(0.26).rotateZ(0.18 + sway);
  // 1. 皇家蓝右摆角章底牌、香槟金八音发条扣环与向右舒展的雪象牙风翼
  s.push().scale(1.42, 1.56, 0.44);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.28, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0.86, 0.16).scale(0.56, 0.56, 0.28);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.82 });
  s.pop();
  s.push().translate(1.18, 0.22, 0.20).rotateZ(-0.24).scale(1.08, 0.52, 0.36);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.90 });
  s.pop();

  // 2. 角章中央十七式舞台与星辉礼装专属徽记
  s.push().translate(0, -0.10, 0.34);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.7).scale(0.72);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.50);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.78, 0.44, 0.48);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.30);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.78, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.30);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.56, 0.52);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在拾光百褶外衣左下摆（与右摆星坠流苏坠对称配重）绘制十七式皇家蓝潮音铃扣与飞翼徽（v213.0.0，严禁使用 head/gem 图元）。 */
export function draw3DShiguangLeftHemBellChimeSignet(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const a = clamp(finite(alpha, 1), 0, 1);
  if (a <= 0.01) return;
  const t = reducedMotion ? 0 : finite(time, 0);
  const raw = typeof stageOrOutfitKey === 'number' && Number.isInteger(stageOrOutfitKey)
    ? ('story-' + stageOrOutfitKey)
    : String(stageOrOutfitKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const sway = reducedMotion ? 0 : Math.sin(t * 2.7 + 0.5) * 0.06;
  const em = k === 'starlight' ? 0.96 : 0.88;

  s.push().rotateY(-0.28).rotateZ(-0.16 + sway);
  // 1. 皇家蓝衣摆潮音底章、香槟金铃扣圆环与向左舒展的雪象牙风翼
  s.push().scale(1.36, 1.48, 0.42);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0.82, 0.16).scale(0.54, 0.54, 0.26);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(-1.14, 0.20, 0.18).rotateZ(0.24).scale(-1.06, 0.50, 0.34);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 底章中央十七式舞台与星辉礼装专属微雕星徽
  s.push().translate(0, -0.10, 0.32);
  if (k === 'starlight') {
    s.push().rotateZ(reducedMotion ? 0.2 : t * 1.8).scale(0.70);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.48);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.42, 0.46);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.64);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60, 0.60, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.50, 0.50, 0.28);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.60, 0.48);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.72, 0.48, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.38, 0.76, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.56, 0.56, 0.24);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.50, 0.54, 0.50);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 在橘猫信使后颈邮差领巾结扣处绘制十七式皇家蓝星邮领巾扣与飞翼结（v214.0.0，严禁使用 head/gem 图元）。 */
export function draw3DCompanionNapeBandanaKnotClasp(r, stageKey = 'story-0', playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const t = finite(time, 0);
  const raw = typeof stageKey === 'number' && Number.isInteger(stageKey)
    ? ('story-' + stageKey)
    : String(stageKey ?? 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw.replace(/^chapter-/, 'story-');
  const flutter = t > 0 ? Math.sin(t * (playful ? 5.0 : 2.4)) * 0.08 : 0;
  const em = k === 'starlight' ? 0.96 : (playful ? 0.92 : 0.80);

  s.push().rotateX(0.22);
  // 1. 皇家蓝后颈领巾方扣、香槟金束环与雪象牙飘带单翼
  s.push().scale(2.35, 1.75, 0.82);
  r.draw('softBox', '#183278', { roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, -0.32).scale(1.18, 1.18, 0.32);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(1.95, 0.28, -0.30).rotateZ(-0.26 + flutter).scale(1.52, 0.72, 0.48);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 领巾扣正背面十七式舞台与星辉礼装专属徽印
  s.push().translate(0, 0, -0.62);
  if (k === 'starlight') {
    s.push().rotateZ(t * 1.8).scale(0.84);
    r.draw('star3d', '#ffd86b', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.68, 0.58, 0.58);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.88, 0.50, 0.54);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.78);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.74, 0.74, 0.28);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.62, 0.62, 0.36);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.60, 0.76, 0.60);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.66);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.92, 0.44, 0.46);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.86, 0.58, 0.36);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.72, 0.72, 0.30);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.48, 0.92, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26).scale(0.72, 0.72, 0.30);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.90, 0.44, 0.46);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.70, 0.70, 0.30);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.62, 0.66, 0.62);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制阿拾左帽檐对称的十七式（六幕主线、十大节庆与晨星披风礼装）星盘羽针微雕饰件。 */
export function draw3DAshiLeftHatBrimCompassPin(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey || 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time, 0);
  const flutter = reducedMotion ? 0 : Math.sin(t * 2.9 + 0.7) * 0.06;
  const em = k === 'starlight' ? 0.96 : 0.84;

  s.push().rotateY(-0.34).rotateZ(0.16);
  // 1. 皇家蓝左帽檐星盘底托、香槟金罗盘刻度圈与外展雪象牙信羽
  s.push().scale(1.85, 1.38, 0.68);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.28).scale(1.02, 1.02, 0.28);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(-1.62, 0.42, 0.24).rotateZ(0.28 - flutter).scale(-1.46, 0.70, 0.46);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 星盘羽针中心十七式舞台与晨星礼装专属微雕徽印
  s.push().translate(0, 0, 0.54);
  if (k === 'starlight') {
    s.push().rotateZ(-t * 1.8).scale(0.76);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.62, 0.52, 0.52);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.80, 0.46, 0.50);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.70);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68, 0.68, 0.26);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.56, 0.56, 0.34);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.68, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.84, 0.40, 0.42);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.78, 0.52, 0.34);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.66, 0.66, 0.28);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.44, 0.84, 0.44);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.26).scale(0.66, 0.66, 0.28);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.82, 0.40, 0.42);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.64, 0.64, 0.28);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.60, 0.56);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制拾光左鬓对称的十七式（六幕主线、十大节庆与晨星披风礼装）星露羽簪微雕发饰。 */
export function draw3DShiguangLeftTempleStarlightHairpin(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey || 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time, 0);
  const flutter = reducedMotion ? 0 : Math.sin(t * 3.0 + 1.1) * 0.06;
  const em = k === 'starlight' ? 0.96 : 0.86;

  s.push().rotateY(-0.36).rotateZ(0.18);
  // 1. 皇家蓝左鬓发簪底托、香槟金星露花环与外展雪象牙灵羽
  s.push().scale(1.62, 1.24, 0.60);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.26).scale(0.92, 0.92, 0.26);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.88 });
  s.pop();
  s.push().translate(-1.46, 0.38, 0.22).rotateZ(0.28 - flutter).scale(-1.36, 0.66, 0.42);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.94 });
  s.pop();

  // 2. 星露羽簪中央十七式舞台与晨星礼装专属微雕徽印
  s.push().translate(0, 0, 0.50);
  if (k === 'starlight') {
    s.push().rotateZ(-t * 1.9).scale(0.70);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.48);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.42, 0.46);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.64);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.72, 0.48, 0.32);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.26).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.56, 0.52);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制随行橘猫后足踝外侧的十七式（六幕主线、十大节庆与晨星披风礼装）星邮踝铃微雕饰件。 */
export function draw3DCompanionHindpawAnkletChime(r, stageOrOutfitKey = 'story-0', side = 1, playful = false, time = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const raw = Number.isInteger(stageOrOutfitKey) ? ('story-' + stageOrOutfitKey) : String(stageOrOutfitKey || 'story-0').trim().toLowerCase();
  const k = /^[0-5]$/.test(raw) ? ('story-' + raw) : raw;
  const t = finite(time, 0);
  const sgn = side >= 0 ? 1 : -1;
  const flutter = t > 0 ? Math.sin(t * 3.2 + sgn) * 0.06 : 0;
  const em = (k === 'starlight' || playful) ? 0.96 : 0.84;

  s.push().rotateY(sgn * 0.42);
  // 1. 皇家蓝后踝护扣、香槟金踝铃环与外展雪象牙信使小翼
  s.push().scale(1.55, 1.20, 0.62);
  r.draw('softBox', '#183278', { roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.26).scale(0.88, 0.88, 0.26);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(sgn * 1.38, 0.32, 0.22).rotateZ(sgn * (-0.26 + flutter)).scale(sgn * 1.28, 0.62, 0.42);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 踝铃扣中心十七式舞台与晨星礼装专属微雕徽印
  s.push().translate(0, 0, 0.50);
  if (k === 'starlight') {
    s.push().rotateZ(t * 1.8 * sgn).scale(0.68);
    r.draw('star3d', '#ffd86b', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.54, 0.46, 0.46);
    r.draw('lowSphere', '#ffaa5c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.72, 0.40, 0.44);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60, 0.60, 0.24);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.50, 0.50, 0.30);
    r.draw('softBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.60, 0.48);
    r.draw('sphere', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.70, 0.46, 0.30);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24 * sgn).scale(0.58, 0.58, 0.26);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1') {
    s.push().scale(0.38, 0.74, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2') {
    s.push().rotateZ(0.26 * sgn).scale(0.58, 0.58, 0.26);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4') {
    s.push().scale(0.56, 0.56, 0.26);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.50, 0.54, 0.50);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制阿拾左侧衣袋对称的十七式（六幕主线、十大节庆与晨星披风礼装）星引怀表链扣微雕饰件。 */
export function draw3DAshiLeftPocketCompassWatchChain(r, stageOrOutfitKey = 'story-0', alpha = 1, time = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageOrOutfitKey || 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const t = reducedMotion ? 0 : finite(time, 0);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.8 + 0.8) * 0.05;
  const em = k === 'starlight' ? 0.96 : 0.84;

  s.push().rotateY(-0.18).rotateZ(sway);
  // 1. 皇家蓝左袋表扣底盘、香槟金怀表外圈与外展雪象牙信翼
  s.push().scale(1.75, 1.35, 0.65);
  r.draw('softBox', '#183278', { alpha: a, roughness: 0.26, emissive: 0.38, rim: 0.56 });
  s.pop();
  s.push().translate(0, 0, 0.28).scale(0.98, 0.98, 0.28);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(-1.54, 0.36, 0.24).rotateZ(0.26).scale(-1.38, 0.66, 0.44);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.92 });
  s.pop();

  // 2. 怀表盘中心十七式舞台与晨星礼装专属微雕徽印
  s.push().translate(0, 0, 0.54);
  if (k === 'starlight') {
    s.push().rotateZ(-t * 1.8).scale(0.72);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.58, 0.50, 0.50);
    r.draw('lowSphere', '#ffaa5c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.44, 0.48);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em, doubleSided: true });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.32);
    r.draw('softBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.32);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.58, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制拾光右衣袋编钟星坠链（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DShiguangRightPocketCarillonFob(r, stageKey = 'story-0', alpha = 1, t = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const sway = reducedMotion ? 0 : Math.sin(finite(t) * 2.5 + 0.8) * 0.08;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金袋口圆扣、流金编钟坠环与雪象牙外展小音翼
  s.push().rotateX(Math.PI * 0.5).scale(0.72, 0.30, 0.72);
  r.draw('cylinder', isStarlight ? '#ffd86b' : '#182c68', { alpha: a, roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0, -0.92, 0.14).scale(0.66, 0.66, 0.24);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(1.06, -0.82, 0.18).rotateZ(-0.24).scale(0.84, 0.42, 0.26);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.84 });
  s.pop();

  // 2. 编钟星坠下方十七式专属微雕坠芯
  s.push().translate(0, -1.78, 0.22);
  if (isStarlight) {
    s.push().scale(0.64);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.68, 0.46, 0.42);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.26);
    r.draw('pillowBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.30);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.60, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制橘猫旅伴右耳廓日晷星铆耳扣（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DCompanionRightEarSundialStud(r, stageKey = 'story-0', playful = false, t = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const sway = playful && finite(t) > 0 ? Math.sin(finite(t) * 3.2 + 0.9) * 0.09 : 0;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金耳廓圆铆底座、流金日晷刻度圈与雪象牙风羽小翼
  s.push().rotateX(Math.PI * 0.5).scale(0.70, 0.30, 0.70);
  r.draw('cylinder', isStarlight ? '#ffd86b' : '#182c68', { roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0.15, -0.78, 0.16).scale(0.64, 0.64, 0.22);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.84 });
  s.pop();
  s.push().translate(1.02, -0.58, 0.20).rotateZ(-0.26).scale(0.86, 0.44, 0.26);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.84 });
  s.pop();

  // 2. 右耳扣下方十七式专属日晷微雕星坠
  s.push().translate(0.15, -1.56, 0.24);
  if (isStarlight) {
    s.push().scale(0.62);
    r.draw('star3d', '#fffbf2', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.44, 0.42);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.24);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.26);
    r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.78, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.72, 0.48, 0.28);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.26).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.58, 0.52);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制阿拾右翻领天琴星弦胸针（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DAshiRightLapelHarpLyrePin(r, stageKey = 'story-0', alpha = 1, t = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const sway = reducedMotion ? 0 : Math.sin(finite(t) * 2.4 + 0.6) * 0.06;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金翻领琴托底盘、流金天琴圆框与雪象牙外展小音翼
  s.push().rotateX(Math.PI * 0.5).scale(0.74, 0.30, 0.74);
  r.draw('cylinder', isStarlight ? '#ffd86b' : '#182c68', { alpha: a, roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0, 0.12, 0.18).scale(0.76, 0.88, 0.24);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(1.12, 0.24, 0.20).rotateZ(-0.24).scale(0.88, 0.44, 0.26);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 天琴框心十七式专属微雕星徽
  s.push().translate(0, 0.12, 0.34);
  if (isStarlight) {
    s.push().scale(0.64);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.68, 0.46, 0.42);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.26);
    r.draw('pillowBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.30);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.60, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制拾光左翻领星港灯塔胸针（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DShiguangLeftLapelHarborBeaconPin(r, stageKey = 'story-0', alpha = 1, t = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const sway = reducedMotion ? 0 : Math.sin(finite(t) * 2.3 + 1.2) * 0.06;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金灯塔翻领底托、流金护航灯环与雪象牙外展小港翼
  s.push().scale(0.50, 0.92, 0.44);
  r.draw('taperCyl', isStarlight ? '#ffd86b' : '#182c68', { alpha: a, roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0, 0.46, 0.12).rotateX(Math.PI * 0.5).scale(0.68, 0.68, 0.22);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(-1.02, 0.22, 0.16).rotateZ(0.24).scale(-0.84, 0.42, 0.26);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 灯塔胸针顶端十七式专属引航微雕
  s.push().translate(0, 1.02, 0.18);
  if (isStarlight) {
    s.push().scale(0.62);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.54, 0.46, 0.54);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.44, 0.40);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.24);
    r.draw('pillowBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.70, 0.48, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.26).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.24);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.58, 0.52);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制橘猫旅伴左项圈星摆挂坠（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DCompanionLeftCollarPendulumFob(r, stageKey = 'story-0', playful = false, t = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const sway = playful && finite(t) > 0 ? Math.sin(finite(t) * 3.0 + 0.7) * 0.10 : 0;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金项圈扣钮、流金摆轨环与雪象牙外展小翼
  s.push().rotateX(Math.PI * 0.5).scale(0.68, 0.28, 0.68);
  r.draw('cylinder', isStarlight ? '#ffd86b' : '#182c68', { roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(-0.12, -0.82, 0.14).scale(0.64, 0.64, 0.22);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(-1.02, -0.68, 0.18).rotateZ(0.26).scale(-0.84, 0.42, 0.26);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 摆轨下方十七式专属星摆坠芯
  s.push().translate(-0.12, -1.62, 0.22);
  if (isStarlight) {
    s.push().scale(0.62);
    r.draw('star3d', '#fffbf2', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.54, 0.46, 0.54);
    r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.44, 0.40);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.24);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.24);
    r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.70, 0.48, 0.28);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.26).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.24);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.58, 0.52);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制阿拾右腰带风铃星钥扣（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DAshiRightBeltWindchimeKeyring(r, stageKey = 'story-0', alpha = 1, t = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const sway = reducedMotion ? 0 : Math.sin(finite(t) * 2.6 + 1.0) * 0.08;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金腰带挂扣、流金风铃圆环与雪象牙外展小风翼
  s.push().scale(0.68, 0.34, 0.68);
  r.draw('cylinder', isStarlight ? '#ffd86b' : '#182c68', { alpha: a, roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0.16, -0.88, 0.12).scale(0.68, 0.68, 0.24);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(1.06, -0.74, 0.16).rotateZ(-0.24).scale(0.86, 0.44, 0.26);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 风铃圆环下方十七式专属星钥风铎
  s.push().translate(0.16, -1.72, 0.18);
  if (isStarlight) {
    s.push().scale(0.64);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.68, 0.46, 0.42);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.26);
    r.draw('pillowBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.30);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.60, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制拾光右翻领飞艇星盘胸针（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DShiguangRightLapelAirshipCompassPin(r, stageKey = 'story-0', alpha = 1, t = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const sway = reducedMotion ? 0 : Math.sin(finite(t) * 2.4 + 0.4) * 0.06;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金飞艇流线底托、流金星盘赤道箍与雪象牙外展小航翼
  s.push().scale(0.84, 0.44, 0.42);
  r.draw('sphere', isStarlight ? '#ffd86b' : '#182c68', { alpha: a, roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0, 0, 0.14).scale(0.68, 0.68, 0.22);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(1.04, 0.22, 0.16).rotateZ(-0.24).scale(0.86, 0.42, 0.26);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 星盘中心十七式专属飞艇邮航微雕
  s.push().translate(0, 0, 0.32);
  if (isStarlight) {
    s.push().scale(0.62);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.54, 0.46, 0.54);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.44, 0.40);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.24);
    r.draw('pillowBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.70, 0.48, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.26).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.24);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.58, 0.52);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制橘猫旅伴右项圈贝壳八音坠（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DCompanionRightCollarShellChime(r, stageKey = 'story-0', playful = false, t = 0) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const sway = playful && finite(t) > 0 ? Math.sin(finite(t) * 3.1 + 1.4) * 0.10 : 0;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金项圈圆扣、流金贝壳拱冠与雪象牙外展小音翼
  s.push().rotateX(Math.PI * 0.5).scale(0.66, 0.28, 0.66);
  r.draw('cylinder', isStarlight ? '#ffd86b' : '#182c68', { roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(0.12, -0.74, 0.14).scale(0.76, 0.54, 0.24);
  r.draw('arch', '#ffd86b', { roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(1.02, -0.66, 0.18).rotateZ(-0.26).scale(0.84, 0.42, 0.26);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 贝拱下方十七式专属八音微雕珠芯
  s.push().translate(0.12, -1.52, 0.22);
  if (isStarlight) {
    s.push().scale(0.62);
    r.draw('star3d', '#fffbf2', { roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.54, 0.46, 0.54);
    r.draw('sphere', '#ffaa5c', { roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.44, 0.40);
    r.draw('gableRoof', '#ffd86b', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62, 0.62, 0.24);
    r.draw('ringedDisc', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.52, 0.52, 0.24);
    r.draw('pillowBox', '#ff2e55', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.70, 0.48, 0.28);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.26).scale(0.60, 0.60, 0.24);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.24);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff3860', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.58, 0.52);
    r.draw('bellDome', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/** 绘制阿拾左腰带星砂沙漏瓶扣（覆盖主线六章、十佳节与星光礼装共十七式微雕，零 head/gem 干扰）。 */
export function draw3DAshiLeftBeltHourglassVial(r, stageKey = 'story-0', alpha = 1, t = 0, reducedMotion = false) {
  if (!r?.stack) return;
  const s = r.stack;
  const k = String(stageKey ?? 'story-0').trim().toLowerCase();
  const a = clamp(finite(alpha, 1), 0, 1);
  const sway = reducedMotion ? 0 : Math.sin(finite(t) * 2.5 + 1.8) * 0.08;
  const isStarlight = k === 'starlight';
  const em = isStarlight ? 0.96 : 0.78;

  s.push().rotateZ(sway);
  // 1. 皇家蓝/香槟金腰带沙漏瓶冠、流金束腰砂圈与雪象牙外展小砂翼
  s.push().scale(0.56, 0.78, 0.56);
  r.draw('taperCyl', isStarlight ? '#ffd86b' : '#182c68', { alpha: a, roughness: 0.24, emissive: isStarlight ? 0.90 : 0.44 });
  s.pop();
  s.push().translate(-0.14, -0.84, 0.12).scale(0.66, 0.66, 0.24);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();
  s.push().translate(-1.04, -0.72, 0.16).rotateZ(0.24).scale(-0.86, 0.44, 0.26);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: 0.86 });
  s.pop();

  // 2. 束腰砂圈下方十七式专属星砂瓶芯
  s.push().translate(-0.14, -1.68, 0.18);
  if (isStarlight) {
    s.push().scale(0.64);
    r.draw('star3d', '#fffbf2', { alpha: a, roughness: 0.14, emissive: 0.98 });
    s.pop();
  } else if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ffaa5c', { alpha: a, roughness: 0.22, emissive: em });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.68, 0.46, 0.42);
    r.draw('gableRoof', '#ffd86b', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.94 });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64, 0.64, 0.24);
    r.draw('ringedDisc', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'spring') {
    s.push().rotateZ(Math.PI * 0.25).scale(0.54, 0.54, 0.26);
    r.draw('pillowBox', '#ff2e55', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.38, 0.40);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.50, 0.30);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.26).scale(0.62, 0.62, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.78, 0.38, 0.40);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.60, 0.60, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.60, 0.54);
    r.draw('bellDome', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在拾光左衣袋对称位置绘制十七款浑天星仪怀表坠，呈流金表盖环、悬链环、雪羽表翼与主题天象核心。
 */
export function draw3DShiguangLeftPocketPlanetariumFob(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = clamp(alpha, 0.08, 1);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.1 + 0.9) * 0.07;
  const em = 0.72;

  s.push().rotateZ(sway);
  // 1. 浑天怀表流金悬链环、流金表壳环与雪羽表翼
  s.push().translate(0, 0.85, 0).rotateX(Math.PI * 0.5).scale(0.42, 0.42, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, -0.35, 0).rotateX(Math.PI * 0.5).scale(0.76, 0.76, 0.22);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-0.78, 0.15, 0).rotateZ(0.24).scale(-0.72, 0.34, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  // 2. 十七款专属天象仪怀表核心
  s.push().translate(0, -0.35, 0.18);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ff8c38', { alpha: a, roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.74, 0.52);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伴侣左肋对称位置绘制十七款星澜六分仪挂饰，呈流金刻度半环、指针臂、雪羽护翼与主题核心。
 */
export function draw3DCompanionLeftFlankSextantCharm(r, stageKey = 'starlight', playful = false, t = 0) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const sway = playful ? Math.sin(t * 3.1 + 0.6) * 0.10 : 0;
  const em = playful ? 0.84 : 0.68;

  s.push().rotateZ(sway);
  // 1. 流金六分仪刻度环、游标斜臂与雪羽小翼
  s.push().rotateX(Math.PI * 0.5).scale(0.78, 0.78, 0.22);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0.18, 0.32, 0.08).rotateZ(-0.46).scale(0.22, 0.92, 0.22);
  r.draw('taperCyl', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-0.76, 0.12, 0).rotateZ(0.24).scale(-0.72, 0.34, 0.22);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
  s.pop();

  // 2. 十七款专属六分仪核心
  s.push().translate(0, -0.18, 0.16);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ff8c38', { roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.74, 0.52);
    r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在阿诗左肩位置绘制十七款星澜天时仪肩章，呈流金表盘环、天文游标针、雪羽肩翼与主题核心。
 */
export function draw3DAshiLeftShoulderChronographEpaulette(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = clamp(alpha, 0.08, 1);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.0 + 0.5) * 0.07;
  const em = 0.72;

  s.push().rotateZ(sway);
  // 1. 流金天时仪肩环、指针臂与雪羽肩翼
  s.push().rotateX(Math.PI * 0.5).scale(0.76, 0.76, 0.22);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0.16, 0.30, 0.08).rotateZ(-0.42).scale(0.20, 0.88, 0.20);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-0.78, 0.12, 0).rotateZ(0.24).scale(-0.72, 0.34, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  // 2. 十七款专属天时仪肩章核心
  s.push().translate(0, -0.16, 0.16);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ff8c38', { alpha: a, roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.74, 0.52);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在阿诗右肩对称位置绘制十七款星澜罗盘肩章，呈流金方位圈、指南星针、雪羽肩翼与主题核心。
 */
export function draw3DAshiRightShoulderCompassEpaulette(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = clamp(alpha, 0.08, 1);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.0 + 1.1) * 0.07;
  const em = 0.72;

  s.push().rotateZ(sway);
  // 1. 流金罗盘方位圈、指南星针与雪羽肩翼
  s.push().rotateX(Math.PI * 0.5).scale(0.76, 0.76, 0.22);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-0.16, 0.30, 0.08).rotateZ(0.42).scale(0.20, 0.88, 0.20);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0.78, 0.12, 0).rotateZ(-0.24).scale(0.72, 0.34, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  // 2. 十七款专属罗盘肩章核心
  s.push().translate(0, -0.16, 0.16);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ff8c38', { alpha: a, roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.74, 0.52);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伴侣头顶左冠对称位置绘制十七款星澜浑仪冠徽，呈双正交倾斜流金行星环、雪羽冠翼与主题核心。
 */
export function draw3DCompanionLeftCrownOrreryCrest(r, stageKey = 'starlight', playful = false, t = 0) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const sway = playful ? Math.sin(t * 3.0 + 0.8) * 0.10 : 0;
  const em = playful ? 0.84 : 0.68;

  s.push().rotateZ(sway);
  // 1. 双正交倾斜流金浑仪行星环与雪羽冠翼
  s.push().rotateX(Math.PI * 0.36).rotateZ(0.28).scale(0.76, 0.76, 0.22);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().rotateY(Math.PI * 0.38).rotateX(-0.26).scale(0.68, 0.68, 0.20);
  r.draw('torus', '#ffd86b', { roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-0.74, 0.12, 0).rotateZ(0.24).scale(-0.70, 0.34, 0.22);
  r.draw('wing', '#fffbf2', { roughness: 0.18, emissive: em });
  s.pop();

  // 2. 十七款专属浑仪冠徽核心
  s.push().translate(0, 0.04, 0.16);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ff8c38', { roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.74, 0.52);
    r.draw('cone', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在拾光左腰位置绘制十七款星澜星座盘挂扣，呈流金星图圈、指星斜针、雪羽挂翼与主题核心。
 */
export function draw3DShiguangLeftWaistPlanisphereClasp(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = clamp(alpha, 0.08, 1);
  const sway = reducedMotion ? 0 : Math.sin(t * 2.0 + 0.7) * 0.07;
  const em = 0.72;

  s.push().rotateZ(sway);
  // 1. 流金星图外环、指星斜针与雪羽挂翼
  s.push().rotateX(Math.PI * 0.42).rotateZ(-0.26).scale(0.76, 0.76, 0.22);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0.16, 0.30, 0.08).rotateZ(0.40).scale(0.20, 0.88, 0.20);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(-0.78, 0.12, 0).rotateZ(0.24).scale(-0.72, 0.34, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();

  // 2. 十七款专属星座盘挂扣核心
  s.push().translate(0, -0.16, 0.16);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.48, 0.56);
    r.draw('sphere', '#ff8c38', { alpha: a, roughness: 0.20, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.74, 0.52);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光右腰绘制十七型子午星象挂扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangRightWaistMeridianClasp(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.08;

  s.push().rotateZ(-sway);
  s.push().scale(0.90, 0.62, 0.90);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.34, 0).rotateX(Math.PI * 0.5).scale(1.04, 1.04, 0.20);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0.76, 0.44, 0).rotateZ(-0.22).scale(0.74, 0.32, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.96, 0);
  if (k === 'halloween') {
    s.push().scale(0.62, 0.56, 0.62);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.58, 0.70, 0.58);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.56, 0.76, 0.56);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.60, 0.60, 0.28);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.66, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光领口绘制十七型浑天星仪胸扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangCollarArmillaryClasp(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.08;

  s.push().rotateZ(sway);
  s.push().scale(0.90, 0.62, 0.90);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.34, 0).rotateX(Math.PI * 0.5).scale(1.04, 1.04, 0.20);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0, 0.44, 0.54).rotateZ(0.20).scale(0.74, 0.32, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.96, 0);
  if (k === 'halloween') {
    s.push().scale(0.62, 0.56, 0.62);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.58, 0.70, 0.58);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.56, 0.76, 0.56);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.60, 0.60, 0.28);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.66, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光正腰带绘制十七型赤道星仪带扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangBeltEquatorialBuckle(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.15) * 0.08;

  s.push().rotateZ(-sway);
  s.push().scale(0.92, 0.62, 0.92);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.34, 0).rotateX(Math.PI * 0.5).scale(1.06, 1.06, 0.20);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0, 0.44, 0.55).rotateZ(-0.20).scale(0.75, 0.32, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.96, 0);
  if (k === 'halloween') {
    s.push().scale(0.62, 0.56, 0.62);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.58, 0.70, 0.58);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.56, 0.76, 0.56);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.60, 0.60, 0.28);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.66, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光后背披肩绘制十七型黄道星仪背扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangBackCapeEclipticClasp(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.18) * 0.08;

  s.push().rotateZ(sway);
  s.push().scale(0.92, 0.62, 0.92);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.34, 0).rotateX(Math.PI * 0.5).scale(1.06, 1.06, 0.20);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0, 0.44, -0.55).rotateZ(0.20).scale(0.75, 0.32, 0.22);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.96, 0);
  if (k === 'halloween') {
    s.push().scale(0.62, 0.56, 0.62);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.58, 0.70, 0.58);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.56, 0.76, 0.56);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.60, 0.60, 0.28);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.66, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.46, 0.28);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.80, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.60, 0.60, 0.26);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.36, 0.38);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光左腕绘制十七型地平经仪袖扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangLeftWristAzimuthCuff(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.24) * 0.08;

  s.push().rotateZ(-sway);
  s.push().scale(0.86, 0.58, 0.86);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.32, 0).rotateX(Math.PI * 0.5).scale(1.00, 1.00, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(-0.70, 0.42, 0).rotateZ(0.22).scale(-0.70, 0.30, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.90, 0);
  if (k === 'halloween') {
    s.push().scale(0.60, 0.54, 0.60);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.56, 0.68, 0.56);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.54, 0.74, 0.54);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.64, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.72, 0.34, 0.36);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.64, 0.44, 0.26);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.72, 0.34, 0.36);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.56, 0.56, 0.24);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.54, 0.54);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双鞋前端系带绘制十七型象限星仪鞋扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangShoeToeQuadrantBuckle(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.3 + dir * 0.5) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.80, 0.54, 0.80);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.30, 0).rotateX(Math.PI * 0.5).scale(0.94, 0.94, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.64, 0.38, 0).rotateZ(dir * -0.22).scale(dir * 0.64, 0.28, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.84, 0);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.50, 0.56);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.50, 0.70, 0.50);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.54);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.54, 0.54, 0.24);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.60, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.68, 0.32, 0.34);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.60, 0.40, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.54, 0.54, 0.22);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.52, 0.52, 0.52);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.38, 0.74, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * -0.24).scale(0.54, 0.54, 0.22);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.68, 0.32, 0.34);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.52, 0.52, 0.22);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光后脑发髻绘制十七型至日星仪发梳，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangCrownBackSolsticeComb(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.16) * 0.08;

  s.push().rotateZ(-sway);
  s.push().scale(0.88, 0.58, 0.88);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.32, 0).rotateX(Math.PI * 0.5).scale(1.02, 1.02, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0, 0.42, -0.52).rotateZ(-0.20).scale(0.72, 0.30, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.92, 0);
  if (k === 'halloween') {
    s.push().scale(0.60, 0.54, 0.60);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.56, 0.68, 0.56);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.54, 0.74, 0.54);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.64, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.74, 0.34, 0.36);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.66, 0.44, 0.26);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(-0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.34, 0.36);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.56, 0.56, 0.24);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.54, 0.54);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双侧鬓发丝带绘制十七型二分星仪发扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangSideLockEquinoxClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.26 + dir * 0.4) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.82, 0.56, 0.82);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.30, 0).rotateX(Math.PI * 0.5).scale(0.96, 0.96, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.66, 0.38, 0).rotateZ(dir * -0.22).scale(dir * 0.66, 0.28, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.86, 0);
  if (k === 'halloween') {
    s.push().scale(0.58, 0.52, 0.58);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.72, 0.52);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.56);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.56, 0.56, 0.24);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.62, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.70, 0.32, 0.34);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.62, 0.42, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.56, 0.56, 0.22);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.54, 0.54, 0.54);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.38, 0.76, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * -0.24).scale(0.56, 0.56, 0.22);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.70, 0.32, 0.34);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.54, 0.54, 0.22);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.52, 0.52);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光红围巾前结绘制十七型量日星仪胸针，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangScarfKnotHeliometerBrooch(r, stageKey = 'starlight', alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.22) * 0.08;

  s.push().rotateZ(sway);
  s.push().scale(0.86, 0.58, 0.86);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.32, 0).rotateX(Math.PI * 0.5).scale(1.00, 1.00, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(0, 0.42, 0.52).rotateZ(0.20).scale(0.70, 0.30, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.90, 0);
  if (k === 'halloween') {
    s.push().scale(0.60, 0.54, 0.60);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.56, 0.68, 0.56);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.54, 0.74, 0.54);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.26);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.64, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.72, 0.34, 0.36);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.64, 0.44, 0.26);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.78, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(-0.24).scale(0.58, 0.58, 0.24);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.72, 0.34, 0.36);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.56, 0.56, 0.24);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.54, 0.54);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光大衣双排门襟绘制十七型八分星仪饰扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangPlacketOctantStud(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.2 + dir * 0.4) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.80, 0.54, 0.80);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.30, 0).rotateX(Math.PI * 0.5).scale(0.94, 0.94, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.64, 0.38, 0).rotateZ(dir * -0.22).scale(dir * 0.64, 0.28, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.84, 0);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.50, 0.56);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.50, 0.70, 0.50);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.54);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.54, 0.54, 0.24);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.60, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.68, 0.32, 0.34);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.60, 0.40, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.54, 0.54, 0.22);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.52, 0.52, 0.52);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.38, 0.74, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * -0.24).scale(0.54, 0.54, 0.22);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.68, 0.32, 0.34);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.52, 0.52, 0.22);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双鞋后跟绘制十七型照准星仪星刺扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangShoeHeelAlidadeSpur(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.28 + dir * 0.5) * 0.08;

  s.push().rotateZ(-dir * sway);
  s.push().scale(0.78, 0.52, 0.78);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.28, 0).rotateX(Math.PI * 0.5).scale(0.92, 0.92, 0.17);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.62, 0.36, -0.18).rotateZ(dir * -0.22).scale(dir * 0.62, 0.26, 0.18);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.82, 0);
  if (k === 'halloween') {
    s.push().scale(0.54, 0.48, 0.54);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.48, 0.68, 0.48);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.52);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.52, 0.52, 0.23);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.58, 0.48);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.50);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.58, 0.38, 0.23);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.36, 0.72, 0.36);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.50, 0.50, 0.21);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.52);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双袖肘部绘制十七型夜晷星仪袖花，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangElbowSleeveNocturnalRosette(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.24 + dir * 0.45) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.80, 0.54, 0.80);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.30, 0).rotateX(Math.PI * 0.5).scale(0.94, 0.94, 0.18);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.64, 0.38, 0).rotateZ(dir * -0.22).scale(dir * 0.64, 0.28, 0.20);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.84, 0);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.50, 0.56);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.50, 0.70, 0.50);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.54);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.54, 0.54, 0.24);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.60, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.68, 0.32, 0.34);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.60, 0.40, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.54, 0.54, 0.22);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.52, 0.52, 0.52);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.38, 0.74, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * -0.24).scale(0.54, 0.54, 0.22);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.68, 0.32, 0.34);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.52, 0.52, 0.22);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双腿暖袜膝畔绘制十七型三尺星仪袜扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangKneeGarterTriquetrumClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.26 + dir * 0.45) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.78, 0.52, 0.78);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.28, 0).rotateX(Math.PI * 0.5).scale(0.92, 0.92, 0.17);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.62, 0.36, 0).rotateZ(dir * -0.22).scale(dir * 0.62, 0.26, 0.18);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.82, 0);
  if (k === 'halloween') {
    s.push().scale(0.54, 0.48, 0.54);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.48, 0.68, 0.48);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.52);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.52, 0.52, 0.23);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.58, 0.48);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.50);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.58, 0.38, 0.23);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.36, 0.72, 0.36);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.50, 0.50, 0.21);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.52);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光风衣后摆双角绘制十七型星象简仪流苏坠，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangBackHemTorquetumTassel(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.28 + dir * 0.48) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.76, 0.50, 0.76);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, -0.28, 0).rotateX(Math.PI * 0.44).scale(0.90, 0.90, 0.17);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.60, -0.34, 0).rotateZ(dir * -0.22).scale(dir * 0.60, 0.25, 0.18);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, -0.84, 0);
  if (k === 'halloween') {
    s.push().scale(0.54, 0.48, 0.54);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.48, 0.68, 0.48);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.52);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.52, 0.52, 0.23);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.58, 0.48);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.50);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.58, 0.38, 0.23);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.36, 0.72, 0.36);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.50, 0.50, 0.21);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.52);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光披肩后领双侧绘制十七型星象窥衡领扣，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangBackCollarDioptraAgraffe(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.30 + dir * 0.50) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.75, 0.50, 0.75);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.26, 0).rotateX(Math.PI * 0.45).scale(0.88, 0.88, 0.17);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.58, 0.34, 0).rotateZ(dir * -0.22).scale(dir * 0.58, 0.25, 0.18);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.80, 0);
  if (k === 'halloween') {
    s.push().scale(0.54, 0.48, 0.54);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.48, 0.68, 0.48);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.52);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.52, 0.52, 0.23);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.58, 0.48);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.50);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.58, 0.38, 0.23);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.36, 0.72, 0.36);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.52, 0.52, 0.21);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.66, 0.30, 0.32);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.50, 0.50, 0.21);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.52);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双耳垂畔绘制十七型星历璇玑耳坠，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangEarDropVolvellePendant(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.34 + dir * 0.52) * 0.09;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.68, 0.44, 0.68);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, -0.26, 0).rotateX(Math.PI * 0.46).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, -0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.54, 0.23, 0.17);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, -0.78, 0);
  if (k === 'halloween') {
    s.push().scale(0.50, 0.45, 0.50);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.46, 0.58, 0.46);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.45, 0.64, 0.45);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.48);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.48, 0.48, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.45, 0.54, 0.45);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.47);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.54, 0.35, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.34, 0.68, 0.34);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.48);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双靴靴口内襟绘制十七型七曜行星仪星花，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangBootCuffEquatoriumRosette(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.36 + dir * 0.54) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.70, 0.46, 0.70);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.25, 0).rotateX(Math.PI * 0.46).scale(0.86, 0.86, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * -0.56, 0.32, 0).rotateZ(dir * 0.22).scale(dir * -0.56, 0.24, 0.17);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.78, 0);
  if (k === 'halloween') {
    s.push().scale(0.50, 0.45, 0.50);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.46, 0.58, 0.46);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.45, 0.64, 0.45);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.48);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.48, 0.48, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.45, 0.54, 0.45);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.47);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.54, 0.35, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.34, 0.68, 0.34);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.48);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光后冠双侧发髻绘制十七型日地月三球仪发簪，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangCrownFlankTellurionHairpin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.38 + dir * 0.56) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.72, 0.48, 0.72);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.26, 0).rotateX(Math.PI * 0.45).scale(0.88, 0.88, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.56, 0.34, 0).rotateZ(dir * -0.22).scale(dir * 0.56, 0.24, 0.17);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.80, 0);
  if (k === 'halloween') {
    s.push().scale(0.52, 0.46, 0.52);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.48, 0.60, 0.48);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.46, 0.66, 0.46);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.50);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.50, 0.50, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.46, 0.56, 0.46);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.48);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.64, 0.29, 0.31);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.56, 0.36, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.50, 0.50, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.35, 0.70, 0.35);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.50, 0.50, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.64, 0.29, 0.31);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.48, 0.48, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.50);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光双袖肩笼外缘绘制十七型万象测星仪徽章，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangShoulderCuffCosmolabeMedallion(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.40 + dir * 0.58) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.70, 0.46, 0.70);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.25, 0).rotateX(Math.PI * 0.45).scale(0.86, 0.86, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.56, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.56, 0.24, 0.17);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.78, 0);
  if (k === 'halloween') {
    s.push().scale(0.50, 0.45, 0.50);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.46, 0.58, 0.46);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.45, 0.64, 0.45);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.48);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.48, 0.48, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.45, 0.54, 0.45);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.47);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.54, 0.35, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.34, 0.68, 0.34);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.48);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 为拾光百褶内裙双侧褶边绘制十七型八字日行迹仪垂饰，覆盖六大剧情章节、十大节日主题与星光默认样式且零用 head/gem 原语。
 */
export function draw3DShiguangSkirtRuffleAnalemmaDrop(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.42 + dir * 0.60) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.70, 0.46, 0.70);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, -0.25, 0).rotateX(Math.PI * 0.45).scale(0.86, 0.86, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.56, -0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.56, 0.24, 0.17);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, -0.78, 0);
  if (k === 'halloween') {
    s.push().scale(0.50, 0.45, 0.50);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.46, 0.58, 0.46);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.45, 0.64, 0.45);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.48);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.48, 0.48, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.45, 0.54, 0.45);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.47);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.54, 0.35, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.34, 0.68, 0.34);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.48);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光背侧灵翼根部双侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比星等测光仪翼扣，且零用 head/gem 原语。
 */
export function draw3DShiguangWingRootAstrometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.40 + dir * 0.58) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.68, 0.46, 0.68);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.25, 0).rotateX(Math.PI * 0.45).scale(0.86, 0.86, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.56, 0.34, 0).rotateZ(dir * -0.22).scale(dir * 0.56, 0.24, 0.17);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.78, 0);
  if (k === 'halloween') {
    s.push().scale(0.50, 0.45, 0.50);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.46, 0.58, 0.46);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.45, 0.64, 0.45);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.48);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.48, 0.48, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.45, 0.54, 0.45);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.47);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.54, 0.35, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.34, 0.68, 0.34);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.48);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双侧风衣翻领前襟绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比天图测星仪领针，且零用 head/gem 原语。
 */
export function draw3DShiguangCoatLapelUranometerPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.38 + dir * 0.62) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.66, 0.44, 0.66);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.54, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.76, 0);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.44, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.56, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.62, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.52, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.52, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.66, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双腕金边袖口外侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比望月测距星仪袖钉，且零用 head/gem 原语。
 */
export function draw3DShiguangWristCuffSelenometerStud(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.41 + dir * 0.64) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.65, 0.44, 0.65);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.83, 0.83, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.53, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.53, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光后发两侧发束根部绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比天极倾角测星仪发夹，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairRootClinometerBarrette(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.39 + dir * 0.61) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.67, 0.45, 0.67);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.85, 0.85, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.55, 0.33, 0).rotateZ(dir * -0.22).scale(dir * 0.55, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.77, 0);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.44, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.57, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.63, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.53, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.61, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.53, 0.35, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.67, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.61, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鞋外侧搭扣带端绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比半球碗晷星仪鞋扣，且零用 head/gem 原语。
 */
export function draw3DShiguangShoeStrapScapheBuckle(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.43 + dir * 0.59) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.65, 0.44, 0.65);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.83, 0.83, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.53, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.53, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光红巾领圈双侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比星辰时计钟仪领针，且零用 head/gem 原语。
 */
export function draw3DShiguangScarfCollarHorologiumPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.40 + dir * 0.63) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.66, 0.44, 0.66);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.54, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.76, 0);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.44, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.56, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.62, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.52, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.52, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.66, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光额冠双侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比三竿视差测星仪冠针，且零用 head/gem 原语。
 */
export function draw3DShiguangBrowFlankParallacticonPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.42 + dir * 0.60) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.66, 0.44, 0.66);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.54, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.76, 0);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.44, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.56, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.62, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.52, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.52, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.66, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光背侧灵翼上拱肩缘双侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比星象晶棱测角仪翼徽，且零用 head/gem 原语。
 */
export function draw3DShiguangWingArchGoniometerCrest(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.41 + dir * 0.62) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.66, 0.44, 0.66);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.54, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.76, 0);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.44, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.56, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.62, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.52, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.52, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.66, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光风衣双侧开衩腰摆绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比星束准直仪饰扣，且零用 head/gem 原语。
 */
export function draw3DShiguangCoatVentCollimatorAgraffe(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.40 + dir * 0.61) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.66, 0.44, 0.66);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.54, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.76, 0);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.44, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.56, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.62, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.52, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.52, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.66, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.60, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鬓绯色丝带垂梢绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比定天追星仪垂坠，且零用 head/gem 原语。
 */
export function draw3DShiguangRibbonTailCoelostatDrop(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.43 + dir * 0.65) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.65, 0.44, 0.65);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, -0.24, 0).rotateX(Math.PI * 0.45).scale(0.83, 0.83, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.53, -0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.53, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, -0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双腿暖色长袜上口外侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比恒星导向镜仪袜花，且零用 head/gem 原语。
 */
export function draw3DShiguangStockingWeltSiderostatRosette(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.41 + dir * 0.63) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.65, 0.44, 0.65);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.83, 0.83, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.53, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.53, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光灵邮信袋下缘双侧绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比定日导光星仪包扣，且零用 head/gem 原语。
 */
export function draw3DShiguangSatchelFlankHeliostatClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.43 + dir * 0.65) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光红围巾针织奶白流苏双侧尾梢绘制十七式（六章主线、十幕四季佳节与星光盛装）对称无绿高对比天顶扇形测星仪流苏坠，且零用 head/gem 原语。
 */
export function draw3DShiguangScarfFringeZenithSectorDrop(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.45 + dir * 0.67) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发中段两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比直射测日星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairMidPyrheliometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.47 + dir * 0.69) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双袖前臂外侧袖褶对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比微热测星仪袖扣，且零用 head/gem 原语。
 */
export function draw3DShiguangForearmSleeveBolometerStud(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.49 + dir * 0.71) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双腿小腿中段外侧暖袜绑带对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比光化测星仪绑扣，且零用 head/gem 原语。
 */
export function draw3DShiguangCalfRibbonActinometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.51 + dir * 0.73) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光风衣双侧口袋袋盖外角对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比日冕星仪袋针，且零用 head/gem 原语。
 */
export function draw3DShiguangPocketFlapCoronagraphPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.53 + dir * 0.75) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鬓垂肩发束尾梢对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比观日棱镜星仪发珠，且零用 head/gem 原语。
 */
export function draw3DShiguangSideLockTipHelioscopeBead(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.55 + dir * 0.77) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光灵翼双侧下缘翼尖对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比偏振测星仪翼坠，且零用 head/gem 原语。
 */
export function draw3DShiguangWingTipPolarimeterPlume(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.57 + dir * 0.79) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光顶冠侧拱双翼对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比恒星干涉测星仪冠簪，且零用 head/gem 原语。
 */
export function draw3DShiguangCrownArchInterferometerPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.59 + dir * 0.81) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.45).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光风衣收腰两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比闪烁比对测星仪腰扣，且零用 head/gem 原语。
 */
export function draw3DShiguangCoatWaistFlankBlinkComparatorBuckle(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.61 + dir * 0.83) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鬓垂肩发束中段对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比单色光日像测星仪发环，且零用 head/gem 原语。
 */
export function draw3DShiguangSideLockMidSpectroheliographRing(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.63 + dir * 0.85) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鞋后侧外踝对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比星云散射测光仪鞋钉，且零用 head/gem 原语。
 */
export function draw3DShiguangShoeOuterQuarterNephelometerStud(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.65 + dir * 0.87) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发下段两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比微密度测星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairLowerMicrodensitometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.67 + dir * 0.89) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光灵翼中脉两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比分光光度测星仪翼扣，且零用 head/gem 原语。
 */
export function draw3DShiguangWingMidribSpectrophotometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.69 + dir * 0.91) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光灵邮信袋上角两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比太阳照相测星仪包针，且零用 head/gem 原语。
 */
export function draw3DShiguangSatchelCornerPhotoheliographPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.71 + dir * 0.93) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鬓上冠两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比天体照相测星仪星簪，且零用 head/gem 原语。
 */
export function draw3DShiguangTempleCrestAstrographHairpin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.73 + dir * 0.95) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光红巾中段两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比星光辐射测星仪巾扣，且零用 head/gem 原语。
 */
export function draw3DShiguangScarfMidFlankRadiometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.75 + dir * 0.97) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.51, 0.34, 0.22);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * -0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双袖上臂外侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比恒星磁像测星仪袖徽，且零用 head/gem 原语。
 */
export function draw3DShiguangUpperArmSleeveMagnetographBadge(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.71 + dir * 1.01) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光风衣前下摆双角对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比太阳测微星仪衣扣，且零用 head/gem 原语。
 */
export function draw3DShiguangCoatHemCornerHeliomicrometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.69 + dir * 1.05) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双靴靴筒上口外侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比长波夜空测星仪靴徽，且零用 head/gem 原语。
 */
export function draw3DShiguangBootOuterCuffPyrgeometerBadge(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.67 + dir * 1.09) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光后披肩下缘双角对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比晴空温差测星仪披扣，且零用 head/gem 原语。
 */
export function draw3DShiguangCapeHemCornerAethrioscopeClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.65 + dir * 1.13) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光百褶裙摆外侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比天穹蔚蓝度测天仪裙扣，且零用 head/gem 原语。
 */
export function draw3DShiguangSkirtOuterFlankCyanometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.63 + dir * 1.17) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光灵邮信袋下角两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比大气透光度测天仪包扣，且零用 head/gem 原语。
 */
export function draw3DShiguangSatchelLowerCornerDiaphanometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.61 + dir * 1.21) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双耳上廓对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比夜露凝星仪耳钉，且零用 head/gem 原语。
 */
export function draw3DShiguangUpperEarHelixDrosometerStud(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.59 + dir * 1.25) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双膝外侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比云雾蒸散测天仪护扣，且零用 head/gem 原语。
 */
export function draw3DShiguangOuterKneeAtmometerBuckle(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.57 + dir * 1.29) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光灵翼上外梢对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比星冕衍射测微仪翼簪，且零用 head/gem 原语。
 */
export function draw3DShiguangWingOuterPinionEriometerPin(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.55 + dir * 1.33) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光红巾后摆下段双侧边缘对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比凝结核霞彩测天仪巾坠，且零用 head/gem 原语。
 */
export function draw3DShiguangScarfTailEdgeKoniscopeDrop(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.53 + dir * 1.37) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双鬓垂肩发束上段对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比星光闪烁测天仪发珠，且零用 head/gem 原语。
 */
export function draw3DShiguangSideLockUpperScintillometerBead(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.51 + dir * 1.41) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光双腕内侧袖口对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比照相计时测星仪腕扣，且零用 head/gem 原语。
 */
export function draw3DShiguangInnerWristPhotochronographBuckle(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.49 + dir * 1.45) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发上段两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比云镜测速星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairUpperNephoscopeClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.47 + dir * 1.49) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.82, 0.82, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.75, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发顶弧两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比月面经纬测绘星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairApexSelenographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.49 + dir * 1.51) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.83, 0.83, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.53, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.76, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发冠顶两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比星距测微星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairCrownAstromicrometerClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.51 + dir * 1.53) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.84, 0.84, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.77, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发天顶两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比气压自记星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairZenithBarographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.53 + dir * 1.55) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.85, 0.85, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.55, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.78, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发尖顶两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比风速自记星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairSpireAnemographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.55 + dir * 1.57) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.86, 0.86, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.56, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.79, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发梢顶两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比湿度自记星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairTipHygrographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.57 + dir * 1.59) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.87, 0.87, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.57, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.80, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发绝顶两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比温度自记星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairSummitThermographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.59 + dir * 1.61) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.88, 0.88, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.58, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.81, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发巅冠两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比雨量自记星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairCrestPluviographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.61 + dir * 1.63) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.89, 0.89, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.59, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.82, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 在伙伴拾光栗色长发顶弧两侧对称绘制十七式（六章主线、十幕四季佳节与星光盛装）无绿高对比日射自记星仪发扣，且零用 head/gem 原语。
 */
export function draw3DShiguangBackHairApexActinographClasp(r, stageKey = 'starlight', side = 1, alpha = 1, t = 0, reducedMotion = false) {
  const s = r.stack;
  const k = String(stageKey || 'starlight').toLowerCase();
  const a = alpha * 0.94;
  const em = 0.84;
  const dir = side >= 0 ? 1 : -1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.63 + dir * 1.65) * 0.08;

  s.push().rotateZ(dir * sway);
  s.push().scale(0.64, 0.43, 0.64);
  r.draw('cylinder', '#182c68', { alpha: a, roughness: 0.20, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.24, 0).rotateX(Math.PI * 0.44).scale(0.90, 0.90, 0.16);
  r.draw('torus', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
  s.pop();
  s.push().translate(dir * 0.60, 0.32, 0).rotateZ(dir * -0.22).scale(dir * 0.52, 0.23, 0.16);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(0, 0.83, 0);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.43, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.55, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.61, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.22);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.55, 0.36, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.65, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.46, 0.46, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.59, 0.27, 0.29);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.46);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.43, 0.43, 0.43);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠太阳辐射自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownSolarigraphClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.18 + dir * 0.72) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝日曝自记环座、流金自记笔杆与雪羽日晷翼
  s.push().rotateX(Math.PI * 0.5).scale(0.84, 0.84, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.68, 0.08).scale(0.29, 0.88, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.48, 0.46, 0.10).rotateZ(dir * -0.22).scale(dir * 0.88, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.38, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.45, 0.40, 0.45);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.41, 0.53, 0.41);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.42, 0.58, 0.42);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.46);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.45, 0.45, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.42, 0.50, 0.42);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.43);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.60, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.56, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.49, 0.49, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.32, 0.66, 0.32);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.47, 0.47, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.60, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.47);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.44, 0.44, 0.44);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧反照率自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexAlbedometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.20 + dir * 0.74) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝反照率双环座、流金漫射测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.85, 0.85, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.69, 0.08).scale(0.29, 0.89, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.49, 0.47, 0.10).rotateZ(dir * -0.22).scale(dir * 0.89, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.40, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.46, 0.40, 0.46);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.42, 0.54, 0.42);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.43, 0.59, 0.43);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.47);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.46, 0.46, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.43, 0.51, 0.43);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.44);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.61, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.57, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.50, 0.50, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.33, 0.67, 0.33);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.48, 0.48, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.61, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.48);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.45, 0.45, 0.45);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊总辐射自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestPyranometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.22 + dir * 0.76) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝热电堆环座、流金全波段测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.86, 0.86, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.70, 0.08).scale(0.29, 0.90, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.50, 0.48, 0.10).rotateZ(dir * -0.22).scale(dir * 0.90, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.42, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.47, 0.41, 0.47);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.43, 0.55, 0.43);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.44, 0.60, 0.44);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.48);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.47, 0.47, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.44, 0.52, 0.44);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.45);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.58, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.51, 0.51, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.34, 0.68, 0.34);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.49, 0.49, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.62, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.48, 0.48, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.49);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.46, 0.46, 0.46);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠云高自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownCeilometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.24 + dir * 0.78) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝测云环座、流金回波测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.87, 0.87, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.71, 0.08).scale(0.29, 0.91, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.51, 0.49, 0.10).rotateZ(dir * -0.22).scale(dir * 0.91, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.44, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.48, 0.42, 0.48);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.44, 0.56, 0.44);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.45, 0.61, 0.45);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.49);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.48, 0.48, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.45, 0.53, 0.45);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.46);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.63, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.59, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.52, 0.52, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.49, 0.49, 0.49);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.35, 0.69, 0.35);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.50, 0.50, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.63, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.49, 0.49, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.50);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.47, 0.47, 0.47);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧透射率自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexTransmissometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.26 + dir * 0.80) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝透射准直环座、流金消光测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.88, 0.88, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.72, 0.08).scale(0.29, 0.92, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.52, 0.50, 0.10).rotateZ(dir * -0.22).scale(dir * 0.92, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.46, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.49, 0.43, 0.49);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.45, 0.57, 0.45);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.46, 0.62, 0.46);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.50);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.49, 0.49, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.46, 0.54, 0.46);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.47);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.64, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.60, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.53, 0.53, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.36, 0.70, 0.36);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.51, 0.51, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.64, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.50, 0.50, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.51);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.48, 0.48, 0.48);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠照度自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownLuxmeterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.28 + dir * 0.82) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝余弦校正环座、流金勒克斯测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.89, 0.89, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.73, 0.08).scale(0.29, 0.93, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.53, 0.51, 0.10).rotateZ(dir * -0.22).scale(dir * 0.93, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.48, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.50, 0.44, 0.50);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.46, 0.58, 0.46);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.47, 0.63, 0.47);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.51);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.50, 0.50, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.47, 0.55, 0.47);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.48);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.65, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.61, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.54, 0.54, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.51, 0.51, 0.51);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.37, 0.71, 0.37);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.52, 0.52, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.65, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.51, 0.51, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.52);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.49, 0.49, 0.49);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧臭氧自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexOzonographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.30 + dir * 0.84) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝紫外分光环座、流金多布森测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.90, 0.90, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.74, 0.08).scale(0.29, 0.94, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.54, 0.52, 0.10).rotateZ(dir * -0.22).scale(dir * 0.94, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.50, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.51, 0.45, 0.51);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.47, 0.59, 0.47);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.48, 0.64, 0.48);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.52);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.51, 0.51, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.48, 0.56, 0.48);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.49);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.66, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.62, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.55, 0.55, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.52, 0.52, 0.52);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.38, 0.72, 0.38);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.53, 0.53, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.66, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.52, 0.52, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.53);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.50, 0.50, 0.50);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊气溶胶自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestAerosolmeterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.32 + dir * 0.86) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝光学散射环座、流金微粒谱测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.91, 0.91, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.75, 0.08).scale(0.29, 0.95, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.55, 0.53, 0.10).rotateZ(dir * -0.22).scale(dir * 0.95, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.52, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.52, 0.46, 0.52);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.48, 0.60, 0.48);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.49, 0.65, 0.49);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.53);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.52, 0.52, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.49, 0.57, 0.49);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.50);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.67, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.63, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.56, 0.56, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.53, 0.53, 0.53);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.39, 0.73, 0.39);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.54, 0.54, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.67, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.53, 0.53, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.54);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.51, 0.51, 0.51);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠干湿球自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownPsychrometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.34 + dir * 0.88) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝通风干湿环座、流金露点测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.92, 0.92, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.76, 0.08).scale(0.29, 0.96, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.56, 0.54, 0.10).rotateZ(dir * -0.22).scale(dir * 0.96, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.54, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.53, 0.47, 0.53);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.49, 0.61, 0.49);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.50, 0.66, 0.50);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.54);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.53, 0.53, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.50, 0.58, 0.50);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.51);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.68, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.64, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.57, 0.57, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.54, 0.54, 0.54);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.40, 0.74, 0.40);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.55, 0.55, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.68, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.54, 0.54, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.55);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.52, 0.52, 0.52);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧蒸发量自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexEvaporimeterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.36 + dir * 0.90) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝水汽通量环座、流金浮子测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.93, 0.93, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.77, 0.08).scale(0.29, 0.97, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.57, 0.55, 0.10).rotateZ(dir * -0.22).scale(dir * 0.97, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.56, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.54, 0.48, 0.54);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.50, 0.62, 0.50);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.51, 0.67, 0.51);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.55);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.54, 0.54, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.51, 0.59, 0.51);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.52);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.69, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.65, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.58, 0.58, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.55, 0.55, 0.55);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.41, 0.75, 0.41);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.56, 0.56, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.69, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.55, 0.55, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.56);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.53, 0.53, 0.53);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊气旋气压自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestBarocyclonometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.38 + dir * 0.92) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝等压罗盘环座、流金梯度测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.94, 0.94, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.78, 0.08).scale(0.29, 0.98, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.58, 0.56, 0.10).rotateZ(dir * -0.22).scale(dir * 0.98, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.58, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.55, 0.49, 0.55);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.51, 0.63, 0.51);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.52, 0.68, 0.52);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.56);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.55, 0.55, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.52, 0.60, 0.52);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.53);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.70, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.66, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.59, 0.59, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.42, 0.76, 0.42);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.57, 0.57, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.70, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.56, 0.56, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.57);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.54, 0.54, 0.54);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠静电电位自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownElectrometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.40 + dir * 0.94) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝电场屏蔽环座、流金集电测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.95, 0.95, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.79, 0.08).scale(0.29, 0.99, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.59, 0.57, 0.10).rotateZ(dir * -0.22).scale(dir * 0.99, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.60, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.56, 0.50, 0.56);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.52, 0.64, 0.52);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.53, 0.69, 0.53);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.57);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.56, 0.56, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.53, 0.61, 0.53);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.54);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.71, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.67, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.60, 0.60, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.57, 0.57, 0.57);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.43, 0.77, 0.43);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.58, 0.58, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.71, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.57, 0.57, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.58);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.55, 0.55, 0.55);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧雷电远测自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexKeraunographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.42 + dir * 0.96) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝电磁谐振环座、流金天电测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.96, 0.96, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.80, 0.08).scale(0.29, 1.00, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.60, 0.58, 0.10).rotateZ(dir * -0.22).scale(dir * 1.00, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.62, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.57, 0.51, 0.57);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.53, 0.65, 0.53);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.54, 0.70, 0.54);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.58);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.57, 0.57, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.54, 0.62, 0.54);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.55);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.72, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.68, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.61, 0.61, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.44, 0.78, 0.44);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.59, 0.59, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.72, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.58, 0.58, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.59);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.56, 0.56, 0.56);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠流星摄谱自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownMeteorospectrographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.44 + dir * 0.98) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝棱镜色散环座、流金光栅测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.97, 0.97, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.81, 0.08).scale(0.29, 1.01, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.61, 0.59, 0.10).rotateZ(dir * -0.22).scale(dir * 1.01, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.64, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.58, 0.52, 0.58);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.54, 0.66, 0.54);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.55, 0.71, 0.55);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.59);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.58, 0.58, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.55, 0.63, 0.55);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.56);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.73, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.69, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.62, 0.62, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.59, 0.59, 0.59);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.45, 0.79, 0.45);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.60, 0.60, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.73, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.59, 0.59, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.60);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.57, 0.57, 0.57);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊极光全天自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestAuroragraphClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.46 + dir * 1.00) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝极光方位环座、流金磁纬测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.98, 0.98, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.82, 0.08).scale(0.29, 1.02, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.62, 0.60, 0.10).rotateZ(dir * -0.22).scale(dir * 1.02, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.66, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.59, 0.53, 0.59);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.55, 0.67, 0.55);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.56, 0.72, 0.56);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.60);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.59, 0.59, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.56, 0.64, 0.56);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.57);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.74, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.70, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.63, 0.63, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.60, 0.60, 0.60);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.46, 0.80, 0.46);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.61, 0.61, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.74, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.60, 0.60, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.61);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.58, 0.58, 0.58);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠地磁强度自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownMagnetometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.48 + dir * 1.02) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝磁通门环座、流金磁偏角测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(0.99, 0.99, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.83, 0.08).scale(0.29, 1.03, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.63, 0.61, 0.10).rotateZ(dir * -0.22).scale(dir * 1.03, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.68, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.60, 0.54, 0.60);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.56, 0.68, 0.56);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.57, 0.73, 0.57);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.61);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.60, 0.60, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.57, 0.65, 0.57);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.58);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.75, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.71, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.64, 0.64, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.61, 0.61, 0.61);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.47, 0.81, 0.47);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.62, 0.62, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.75, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.61, 0.61, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.62);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.59, 0.59, 0.59);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧电离层探空自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexIonographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.50 + dir * 1.04) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝扫频耦合环座、流金临界频率测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.00, 1.00, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.84, 0.08).scale(0.29, 1.04, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.64, 0.62, 0.10).rotateZ(dir * -0.22).scale(dir * 1.04, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.70, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.61, 0.55, 0.61);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.57, 0.69, 0.57);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.58, 0.74, 0.58);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.62);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.61, 0.61, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.58, 0.66, 0.58);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.59);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.76, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.72, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.65, 0.65, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.62, 0.62, 0.62);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.48, 0.82, 0.48);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.63, 0.63, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.76, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.62, 0.62, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.63);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.60, 0.60, 0.60);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠日冕光度自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownCoronameterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.52 + dir * 1.06) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝遮光衍射环座、流金日冕光度测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.01, 1.01, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.85, 0.08).scale(0.29, 1.05, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.65, 0.63, 0.10).rotateZ(dir * -0.22).scale(dir * 1.05, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.72, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.62, 0.56, 0.62);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.58, 0.70, 0.58);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.59, 0.75, 0.59);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.63);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.62, 0.62, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.59, 0.67, 0.59);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.60);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.77, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.73, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.66, 0.66, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.63, 0.63, 0.63);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.49, 0.83, 0.49);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.64, 0.64, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.77, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.63, 0.63, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.64);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.61, 0.61, 0.61);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊分光偏振自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestSpectropolarimeterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.54 + dir * 1.08) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝双折射波片环座、流金斯托克斯测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.02, 1.02, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.86, 0.08).scale(0.29, 1.06, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.66, 0.64, 0.10).rotateZ(dir * -0.22).scale(dir * 1.06, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.74, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.63, 0.57, 0.63);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.59, 0.71, 0.59);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.60, 0.76, 0.60);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.64);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.63, 0.63, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.60, 0.68, 0.60);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.61);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.78, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.74, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.67, 0.67, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.64, 0.64, 0.64);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.50, 0.84, 0.50);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.65, 0.65, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.78, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.64, 0.64, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.65);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.62, 0.62, 0.62);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠大气折光自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownRefractometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.56 + dir * 1.10) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝蒙气差棱镜环座、流金天顶折光测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.03, 1.03, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.87, 0.08).scale(0.29, 1.07, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.67, 0.65, 0.10).rotateZ(dir * -0.22).scale(dir * 1.07, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.76, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.64, 0.58, 0.64);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.60, 0.72, 0.60);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.61, 0.77, 0.61);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.65);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.64, 0.64, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.61, 0.69, 0.61);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.62);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.79, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.75, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.68, 0.68, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.65, 0.65, 0.65);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.51, 0.85, 0.51);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.66, 0.66, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.79, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.65, 0.65, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.66);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.63, 0.63, 0.63);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧银盘日射自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexPyrheliographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.58 + dir * 1.12) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝银盘准直环座、流金直射辐照测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.04, 1.04, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.88, 0.08).scale(0.29, 1.08, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.68, 0.66, 0.10).rotateZ(dir * -0.22).scale(dir * 1.08, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.78, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.65, 0.59, 0.65);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.61, 0.73, 0.61);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.62, 0.78, 0.62);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.66);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.65, 0.65, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.62, 0.70, 0.62);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.63);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.80, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.76, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.69, 0.69, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.66, 0.66, 0.66);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.52, 0.86, 0.52);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.67, 0.67, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.80, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.66, 0.66, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.67);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.64, 0.64, 0.64);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠天光干涉自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownInterferographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.60 + dir * 1.14) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝干涉分束环座、流金光程差测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.05, 1.05, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.89, 0.08).scale(0.29, 1.09, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.69, 0.67, 0.10).rotateZ(dir * -0.22).scale(dir * 1.09, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.80, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.66, 0.60, 0.66);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.62, 0.74, 0.62);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.63, 0.79, 0.63);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.67);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.66, 0.66, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.63, 0.71, 0.63);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.64);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.81, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.77, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.70, 0.70, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.67, 0.67, 0.67);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.53, 0.87, 0.53);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.68, 0.68, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.81, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.67, 0.67, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.68);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.65, 0.65, 0.65);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊火流星天光自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestBolidegraphClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.62 + dir * 1.16) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝旋转快门斩波环座、流金流火定轨测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.06, 1.06, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.90, 0.08).scale(0.29, 1.10, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.70, 0.68, 0.10).rotateZ(dir * -0.22).scale(dir * 1.10, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.82, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.67, 0.61, 0.67);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.63, 0.75, 0.63);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.64, 0.80, 0.64);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.68);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.67, 0.67, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.64, 0.72, 0.64);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.65);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.82, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.78, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.71, 0.71, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.68, 0.68, 0.68);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.54, 0.88, 0.54);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.69, 0.69, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.82, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.68, 0.68, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.69);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.66, 0.66, 0.66);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠黄道光光度自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownZodiacographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.64 + dir * 1.18) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝黄道尘散遮光环座、流金对日照扫描测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.07, 1.07, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.91, 0.08).scale(0.29, 1.11, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.71, 0.69, 0.10).rotateZ(dir * -0.22).scale(dir * 1.11, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.84, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.68, 0.62, 0.68);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.64, 0.76, 0.64);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.65, 0.81, 0.65);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.69);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.68, 0.68, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.65, 0.73, 0.65);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.66);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.83, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.79, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.72, 0.72, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.69, 0.69, 0.69);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.55, 0.89, 0.55);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.70, 0.70, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.83, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.69, 0.69, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.70);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.67, 0.67, 0.67);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧地电流自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexTellurographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.66 + dir * 1.20) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝正交电极耦合环座、流金大地脉动测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.08, 1.08, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.92, 0.08).scale(0.29, 1.12, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.72, 0.70, 0.10).rotateZ(dir * -0.22).scale(dir * 1.12, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.86, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.69, 0.63, 0.69);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.65, 0.77, 0.65);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.66, 0.82, 0.66);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.70);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.69, 0.69, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.66, 0.74, 0.66);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.67);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.84, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.80, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.73, 0.73, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.70, 0.70, 0.70);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.56, 0.90, 0.56);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.71, 0.71, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.84, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.70, 0.70, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.71);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.68, 0.68, 0.68);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠月华偏振自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownSelenopolarimeterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.68 + dir * 1.22) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝利奥月相检偏环座、流金月华相位角测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.09, 1.09, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.93, 0.08).scale(0.29, 1.13, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.73, 0.71, 0.10).rotateZ(dir * -0.22).scale(dir * 1.13, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.88, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.70, 0.64, 0.70);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.66, 0.78, 0.66);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.67, 0.83, 0.67);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.71);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.70, 0.70, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.67, 0.75, 0.67);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.68);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.85, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.81, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.74, 0.74, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.71, 0.71, 0.71);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.57, 0.91, 0.57);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.72, 0.72, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.85, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.71, 0.71, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.72);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.69, 0.69, 0.69);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊日冕偏振自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestHeliopolarigraphClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.70 + dir * 1.24) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝塞曼磁光调制环座、流金日偏扫描测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.10, 1.10, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.94, 0.08).scale(0.29, 1.14, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.74, 0.72, 0.10).rotateZ(dir * -0.22).scale(dir * 1.14, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.90, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.71, 0.65, 0.71);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.67, 0.79, 0.67);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.68, 0.84, 0.68);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.72);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.71, 0.71, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.68, 0.76, 0.68);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.69);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.86, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.82, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.75, 0.75, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.72, 0.72, 0.72);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.58, 0.92, 0.58);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.73, 0.73, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.86, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.72, 0.72, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.73);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.70, 0.70, 0.70);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠寰宇星象自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownCosmographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.72 + dir * 1.26) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝三球同轴星历环座、流金岁差星象联测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.11, 1.11, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.95, 0.08).scale(0.29, 1.15, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.75, 0.73, 0.10).rotateZ(dir * -0.22).scale(dir * 1.15, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.92, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.72, 0.66, 0.72);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.68, 0.80, 0.68);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.69, 0.85, 0.69);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.73);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.72, 0.72, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.69, 0.77, 0.69);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.70);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.87, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.83, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.76, 0.76, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.73, 0.73, 0.73);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.59, 0.93, 0.59);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.74, 0.74, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.87, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.73, 0.73, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.74);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.71, 0.71, 0.71);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧阶梯光栅高色散摄谱星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexEchellegraphClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.74 + dir * 1.28) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝交叉色散阶梯环座、流金视向速度测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.12, 1.12, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.96, 0.08).scale(0.29, 1.16, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.76, 0.74, 0.10).rotateZ(dir * -0.22).scale(dir * 1.16, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.94, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.73, 0.67, 0.73);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.69, 0.81, 0.69);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.70, 0.86, 0.70);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.74);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.73, 0.73, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.70, 0.78, 0.70);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.71);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.88, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.84, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.77, 0.77, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.74, 0.74, 0.74);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.60, 0.94, 0.60);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.75, 0.75, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.88, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.74, 0.74, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.75);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.72, 0.72, 0.72);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠恒星偏振自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownAstropolarimeterClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.76 + dir * 1.30) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝沃拉斯顿分偏环座、流金半波片星偏测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.13, 1.13, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.97, 0.08).scale(0.29, 1.17, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.77, 0.75, 0.10).rotateZ(dir * -0.22).scale(dir * 1.17, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.96, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.74, 0.68, 0.74);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.70, 0.82, 0.70);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.71, 0.87, 0.71);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.75);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.74, 0.74, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.71, 0.79, 0.71);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.72);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.89, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.85, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.78, 0.78, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.75, 0.75, 0.75);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.61, 0.95, 0.61);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.76, 0.76, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.89, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.75, 0.75, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.76);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.73, 0.73, 0.73);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊恒星塞曼磁谱自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestZeemanographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.78 + dir * 1.32) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝圆偏振差分环座、流金塞曼磁裂测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.14, 1.14, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.98, 0.08).scale(0.29, 1.18, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.78, 0.76, 0.10).rotateZ(dir * -0.22).scale(dir * 1.18, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 1.98, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.75, 0.69, 0.75);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.71, 0.83, 0.71);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.72, 0.88, 0.72);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.76);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.75, 0.75, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.72, 0.80, 0.72);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.73);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.90, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.86, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.79, 0.79, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.76, 0.76, 0.76);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.62, 0.96, 0.62);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.77, 0.77, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.90, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.76, 0.76, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.77);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.74, 0.74, 0.74);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠天文记时测微自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownChronomicrometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.80 + dir * 1.34) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝电接点游丝鼓轮环座、流金毫秒恒星时丝杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.15, 1.15, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 0.99, 0.08).scale(0.29, 1.19, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.79, 0.77, 0.10).rotateZ(dir * -0.22).scale(dir * 1.19, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.00, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.76, 0.70, 0.76);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.72, 0.84, 0.72);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.73, 0.89, 0.73);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.77);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.76, 0.76, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.73, 0.81, 0.73);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.74);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.91, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.87, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.80, 0.80, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.77, 0.77, 0.77);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.63, 0.97, 0.63);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.78, 0.78, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.91, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.77, 0.77, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.78);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.75, 0.75, 0.75);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶弧日径测微自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexHeliometrographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.82 + dir * 1.36) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝对剖物镜滑移环座、流金日轮视直径测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.16, 1.16, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.00, 0.08).scale(0.29, 1.20, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.80, 0.78, 0.10).rotateZ(dir * -0.22).scale(dir * 1.20, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.02, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.77, 0.71, 0.77);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.73, 0.85, 0.73);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.74, 0.90, 0.74);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.78);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.77, 0.77, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.74, 0.82, 0.74);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.75);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.92, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.88, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.81, 0.81, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.78, 0.78, 0.78);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.64, 0.98, 0.64);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.79, 0.79, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.92, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.78, 0.78, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.79);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.76, 0.76, 0.76);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠天体多普勒频移自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownDopplerographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.84 + dir * 1.38) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝窄带双翼滤光环座、流金星震频移测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.17, 1.17, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.01, 0.08).scale(0.29, 1.21, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.81, 0.79, 0.10).rotateZ(dir * -0.22).scale(dir * 1.21, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.04, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.78, 0.72, 0.78);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.86, 0.74);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.75, 0.91, 0.75);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.79);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.78, 0.78, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.75, 0.83, 0.75);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.76);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.93, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.89, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.82, 0.82, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.79, 0.79, 0.79);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.65, 0.99, 0.65);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.80, 0.80, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.93, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.79, 0.79, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.80);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.77, 0.77, 0.77);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊法布里标准具叠镜自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestEtalonographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.86 + dir * 1.36) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝平行石英标准具间隔环座、流金叠镜精细度测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.16, 1.16, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.00, 0.08).scale(0.29, 1.20, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.80, 0.78, 0.10).rotateZ(dir * -0.22).scale(dir * 1.20, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.02, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.78, 0.72, 0.78);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.86, 0.74);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.76, 0.92, 0.76);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.80);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.79, 0.79, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.76, 0.84, 0.76);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.77);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.94, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.90, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.83, 0.83, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.80, 0.80, 0.80);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.66, 1.00, 0.66);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.81, 0.81, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.94, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.80, 0.80, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.81);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.78, 0.78, 0.78);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠日珥色球自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownChromospherographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.88 + dir * 1.38) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝双折射单色滤光环座、流金色球日珥测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.17, 1.17, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.01, 0.08).scale(0.29, 1.21, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.80, 0.78, 0.10).rotateZ(dir * -0.22).scale(dir * 1.21, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.04, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.78, 0.72, 0.78);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.74, 0.86, 0.74);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.76, 0.92, 0.76);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.80);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.79, 0.79, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.76, 0.84, 0.76);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.77);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.94, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.90, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.83, 0.83, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.80, 0.80, 0.80);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.66, 1.00, 0.66);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.81, 0.81, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.94, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.80, 0.80, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.81);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.78, 0.78, 0.78);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶恒星光行差自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexAberratographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.90 + dir * 1.40) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝周年光行差椭圆环座、流金天顶铅垂测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.18, 1.18, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.02, 0.08).scale(0.29, 1.22, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.81, 0.79, 0.10).rotateZ(dir * -0.22).scale(dir * 1.22, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.06, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.79, 0.73, 0.79);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.75, 0.87, 0.75);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.77, 0.93, 0.77);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.81);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.80, 0.80, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.77, 0.85, 0.77);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.78);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.95, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.91, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.84, 0.84, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.81, 0.81, 0.81);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.67, 1.01, 0.67);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.82, 0.82, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.95, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.81, 0.81, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.82);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.79, 0.79, 0.79);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠天轴章动自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownNutatographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.92 + dir * 1.42) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝章动椭圆环座、流金天极点头摆动测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.19, 1.19, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.03, 0.08).scale(0.29, 1.23, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.82, 0.80, 0.10).rotateZ(dir * -0.22).scale(dir * 1.23, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.08, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.79, 0.73, 0.79);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.75, 0.87, 0.75);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.77, 0.93, 0.77);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.81);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.80, 0.80, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.77, 0.85, 0.77);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.78);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.95, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.91, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.84, 0.84, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.81, 0.81, 0.81);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.67, 1.01, 0.67);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.82, 0.82, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.95, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.81, 0.81, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.82);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.79, 0.79, 0.79);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊月球天平动自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestLibratographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.94 + dir * 1.44) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝天平动双轴倾摆环座、流金卡西尼极轴测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.20, 1.20, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.04, 0.08).scale(0.29, 1.24, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.83, 0.81, 0.10).rotateZ(dir * -0.22).scale(dir * 1.24, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.10, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.80, 0.74, 0.80);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.88, 0.76);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.78, 0.94, 0.78);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.82);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.81, 0.81, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.78, 0.86, 0.78);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.79);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.96, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.92, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.85, 0.85, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.82, 0.82, 0.82);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.68, 1.02, 0.68);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.83, 0.83, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.96, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.82, 0.82, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.83);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.80, 0.80, 0.80);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠岁差春分点自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownPrecessiographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.96 + dir * 1.46) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝岁差大圆环座、流金春分点历元测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.21, 1.21, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.05, 0.08).scale(0.29, 1.25, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.84, 0.82, 0.10).rotateZ(dir * -0.22).scale(dir * 1.25, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.12, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.80, 0.74, 0.80);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.76, 0.88, 0.76);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.78, 0.94, 0.78);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.82);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.81, 0.81, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.78, 0.86, 0.78);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.79);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.96, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.92, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.85, 0.85, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.82, 0.82, 0.82);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.68, 1.02, 0.68);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.83, 0.83, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.96, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.82, 0.82, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.83);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.80, 0.80, 0.80);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶掩星菲涅耳衍射自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexOccultographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 2.98 + dir * 1.48) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝菲涅耳直边衍射环座、流金毫秒掩星测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.22, 1.22, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.06, 0.08).scale(0.29, 1.26, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.85, 0.83, 0.10).rotateZ(dir * -0.22).scale(dir * 1.26, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.14, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.81, 0.75, 0.81);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.77, 0.89, 0.77);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.79, 0.95, 0.79);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.83);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.82, 0.82, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.79, 0.87, 0.79);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.80);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.97, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.93, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.86, 0.86, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.83, 0.83, 0.83);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.69, 1.03, 0.69);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.84, 0.84, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.97, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.83, 0.83, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.84);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.81, 0.81, 0.81);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠日面米粒组织对流自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownGranulographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.00 + dir * 1.50) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝光球蜂窝对流元环座、流金米粒演化测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.23, 1.23, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.07, 0.08).scale(0.29, 1.27, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.86, 0.84, 0.10).rotateZ(dir * -0.22).scale(dir * 1.27, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.16, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.81, 0.75, 0.81);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.77, 0.89, 0.77);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.79, 0.95, 0.79);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.83);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.82, 0.82, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.79, 0.87, 0.79);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.80);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.97, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.93, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.86, 0.86, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.83, 0.83, 0.83);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.69, 1.03, 0.69);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.84, 0.84, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.97, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.83, 0.83, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.84);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.81, 0.81, 0.81);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊日面光斑自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestFaculographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.02 + dir * 1.52) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝临边热壁光斑环座、流金总辐照补偿测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.24, 1.24, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.08, 0.08).scale(0.29, 1.28, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.87, 0.85, 0.10).rotateZ(dir * -0.22).scale(dir * 1.28, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.18, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.82, 0.76, 0.82);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.78, 0.90, 0.78);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.80, 0.96, 0.80);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.84);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.83, 0.83, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.80, 0.88, 0.80);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.81);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.98, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.94, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.87, 0.87, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.84, 0.84, 0.84);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.70, 1.04, 0.70);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.85, 0.85, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.98, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.84, 0.84, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.85);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.82, 0.82, 0.82);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠星震声模本征频自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownAsteroseismographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.04 + dir * 1.54) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝声模大频率间隔环座、流金球谐本征频测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.25, 1.25, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.09, 0.08).scale(0.29, 1.29, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.88, 0.86, 0.10).rotateZ(dir * -0.22).scale(dir * 1.29, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.20, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.82, 0.76, 0.82);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.78, 0.90, 0.78);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.80, 0.96, 0.80);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.84);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.83, 0.83, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.80, 0.88, 0.80);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.81);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.98, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.94, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.87, 0.87, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.84, 0.84, 0.84);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.70, 1.04, 0.70);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.85, 0.85, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.98, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.84, 0.84, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.85);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.82, 0.82, 0.82);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶星光微光度自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexAstroluminographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.06 + dir * 1.56) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝波格森对数星等零点环座、流金微星等测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.26, 1.26, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.10, 0.08).scale(0.29, 1.30, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.89, 0.87, 0.10).rotateZ(dir * -0.22).scale(dir * 1.30, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.22, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.83, 0.77, 0.83);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.79, 0.91, 0.79);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.81, 0.97, 0.81);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.85);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.84, 0.84, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.81, 0.89, 0.81);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.82);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.99, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.95, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.88, 0.88, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.85, 0.85, 0.85);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.71, 1.05, 0.71);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.86, 0.86, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.99, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.85, 0.85, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.86);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.83, 0.83, 0.83);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠色球针状体喷流自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownSpiculographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.08 + dir * 1.58) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝超米粒磁簇喷流环座、流金针状体测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.27, 1.27, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.11, 0.08).scale(0.29, 1.31, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.90, 0.88, 0.10).rotateZ(dir * -0.22).scale(dir * 1.31, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.24, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.83, 0.77, 0.83);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.79, 0.91, 0.79);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.81, 0.97, 0.81);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.85);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.84, 0.84, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.81, 0.89, 0.81);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.82);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(0.99, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.95, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.88, 0.88, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.85, 0.85, 0.85);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.71, 1.05, 0.71);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.86, 0.86, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(0.99, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.85, 0.85, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.86);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.83, 0.83, 0.83);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊日面较差自转测速自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestHeliotachographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.10 + dir * 1.60) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝较差自转纬度环座、流金差旋层测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.28, 1.28, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.12, 0.08).scale(0.29, 1.32, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.91, 0.89, 0.10).rotateZ(dir * -0.22).scale(dir * 1.32, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.26, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.84, 0.78, 0.84);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.80, 0.92, 0.80);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.82, 0.98, 0.82);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.86);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.85, 0.85, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.82, 0.90, 0.82);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.83);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.00, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.96, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.89, 0.89, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.86, 0.86, 0.86);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.72, 1.06, 0.72);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.87, 0.87, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.00, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.86, 0.86, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.87);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.84, 0.84, 0.84);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠恒星视向速度交相关自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownAstrotachographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.12 + dir * 1.62) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝光谱掩模交相关环座、流金激光频率梳测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.29, 1.29, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.13, 0.08).scale(0.29, 1.33, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.92, 0.90, 0.10).rotateZ(dir * -0.22).scale(dir * 1.33, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.28, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.84, 0.78, 0.84);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.80, 0.92, 0.80);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.82, 0.98, 0.82);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.86);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.85, 0.85, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.82, 0.90, 0.82);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.83);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.00, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.96, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.89, 0.89, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.86, 0.86, 0.86);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.72, 1.06, 0.72);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.87, 0.87, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.00, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.86, 0.86, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.87);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.84, 0.84, 0.84);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶日冕白光散射巡测自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexCoronascopographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.14 + dir * 1.64) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝外遮光消衍射环座、流金盔状冕流测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.30, 1.30, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.14, 0.08).scale(0.29, 1.34, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.93, 0.91, 0.10).rotateZ(dir * -0.22).scale(dir * 1.34, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.30, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.85, 0.79, 0.85);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.81, 0.93, 0.81);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.83, 0.99, 0.83);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.87);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.86, 0.86, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.83, 0.91, 0.83);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.84);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.01, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.97, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.90, 0.90, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.87, 0.87, 0.87);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.73, 1.07, 0.73);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.88, 0.88, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.01, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.87, 0.87, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.88);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.85, 0.85, 0.85);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠光电偏振自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownPhotopolarigraphClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.16 + dir * 1.66) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝沃拉斯顿偏振环座、流金半波片快轴测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.31, 1.31, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.15, 0.08).scale(0.29, 1.35, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.94, 0.92, 0.10).rotateZ(dir * -0.22).scale(dir * 1.35, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.32, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.86, 0.80, 0.86);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.82, 0.94, 0.82);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.84, 1.00, 0.84);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.88);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.87, 0.87, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.84, 0.92, 0.84);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.85);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.02, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.98, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.91, 0.91, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.88, 0.88, 0.88);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.74, 1.08, 0.74);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.89, 0.89, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.02, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.88, 0.88, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.89);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.86, 0.86, 0.86);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发脊色球谱斑自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrestPlageographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.18 + dir * 1.68) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝钙K窄带环座、流金色球谱斑测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.32, 1.32, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.16, 0.08).scale(0.29, 1.36, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.95, 0.93, 0.10).rotateZ(dir * -0.22).scale(dir * 1.36, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.34, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.87, 0.81, 0.87);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.83, 0.95, 0.83);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.85, 1.01, 0.85);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.89);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.88, 0.88, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.85, 0.93, 0.85);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.86);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.03, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(0.99, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.92, 0.92, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.89, 0.89, 0.89);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.75, 1.09, 0.75);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.90, 0.90, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.03, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.89, 0.89, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.90);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.87, 0.87, 0.87);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发冠月轨视动测速自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairCrownSelenotachographClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.20 + dir * 1.70) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝白道视差环座、流金月缘游丝测速测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.33, 1.33, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.17, 0.08).scale(0.29, 1.37, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.96, 0.94, 0.10).rotateZ(dir * -0.22).scale(dir * 1.37, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.36, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.88, 0.82, 0.88);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.84, 0.96, 0.84);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.86, 1.02, 0.86);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.90);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.89, 0.89, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.86, 0.94, 0.86);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.87);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.04, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.00, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.93, 0.93, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.90, 0.90, 0.90);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.76, 1.10, 0.76);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.91, 0.91, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.04, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.90, 0.90, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.91);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.88, 0.88, 0.88);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

/**
 * 绘制拾光角色后发顶恒星测角自记星仪发扣（17 种主线、节日与星光皮肤样式），对称 4 次绘制且不使用 head 或 gem 图元。
 */
export function draw3DShiguangBackHairApexAstrogoniometerClasp(r, stageKey, side, alpha, t, reducedMotion) {
  const k = String(stageKey || 'story-0').toLowerCase();
  const dir = side < 0 ? -1 : 1;
  const a = alpha ?? 1;
  const sway = reducedMotion ? 0 : Math.sin(t * 3.22 + dir * 1.72) * 0.07;
  const em = 0.88;
  const s = r.stack;

  s.push().rotateZ(dir * (0.14 + sway));

  // 1. 皇家蓝对径分度游标环座、流金位置角测杆与雪羽晴空翼
  s.push().rotateX(Math.PI * 0.5).scale(1.34, 1.34, 0.30);
  r.draw('torus', '#182c68', { alpha: a, roughness: 0.18, emissive: 0.48 });
  s.pop();
  s.push().translate(0, 1.18, 0.08).scale(0.29, 1.38, 0.29);
  r.draw('taperCyl', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
  s.pop();
  s.push().translate(dir * 0.97, 0.95, 0.10).rotateZ(dir * -0.22).scale(dir * 1.38, 0.37, 0.24);
  r.draw('wing', '#fffbf2', { alpha: a, roughness: 0.16, emissive: 0.88 });
  s.pop();

  // 2. 按主线章节、节日或星光切换顶冠饰件
  s.push().translate(0, 2.38, 0.12);
  if (k === 'halloween') {
    s.push().scale(0.89, 0.83, 0.89);
    r.draw('sphere', '#ff9944', { alpha: a, roughness: 0.22, emissive: 0.86 });
    s.pop();
  } else if (k === 'thanksgiving') {
    s.push().scale(0.85, 0.97, 0.85);
    r.draw('taperCyl', '#f2a25c', { alpha: a, roughness: 0.20, emissive: em });
    s.pop();
  } else if (k === 'christmas') {
    s.push().scale(0.87, 1.03, 0.87);
    r.draw('cone', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'newyear') {
    s.push().scale(0.91);
    r.draw('star3d', '#ff3860', { alpha: a, roughness: 0.18, emissive: 0.90 });
    s.pop();
  } else if (k === 'spring') {
    s.push().scale(0.90, 0.90, 0.20);
    r.draw('flower3d', '#ff88a8', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'lantern') {
    s.push().scale(0.87, 0.95, 0.87);
    r.draw('sphere', '#ff3860', { alpha: a, roughness: 0.20, emissive: 0.90 });
    s.pop();
  } else if (k === 'valentine') {
    s.push().scale(0.88);
    r.draw('heart3d', '#ff2e55', { alpha: a, roughness: 0.18, emissive: 0.92 });
    s.pop();
  } else if (k === 'dragonboat') {
    s.push().scale(1.05, 0.28, 0.30);
    r.draw('boatHull', '#ffaa5c', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'qixi') {
    s.push().scale(1.01, 0.37, 0.24);
    r.draw('arch', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'midautumn') {
    s.push().rotateZ(dir * 0.24).scale(0.94, 0.94, 0.20);
    r.draw('crescent3d', '#fffbf2', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-0' || k === '0' || k === 'chapter-0') {
    s.push().scale(0.91, 0.91, 0.91);
    r.draw('sphere', '#9ecfff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-1' || k === '1' || k === 'chapter-1') {
    s.push().scale(0.77, 1.11, 0.77);
    r.draw('crystalSpire', '#8ec8ff', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-2' || k === '2' || k === 'chapter-2') {
    s.push().rotateZ(dir * 0.24).scale(0.92, 0.92, 0.20);
    r.draw('crescent3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: em });
    s.pop();
  } else if (k === 'story-3' || k === '3' || k === 'chapter-3') {
    s.push().scale(1.05, 0.28, 0.30);
    r.draw('boatHull', '#8ec8ff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-4' || k === '4' || k === 'chapter-4') {
    s.push().scale(0.91, 0.91, 0.20);
    r.draw('gear3d', '#ffd86b', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  } else if (k === 'story-5' || k === '5' || k === 'chapter-5') {
    s.push().scale(0.92);
    r.draw('star3d', '#ffd86b', { alpha: a, roughness: 0.16, emissive: 0.92 });
    s.pop();
  } else {
    s.push().scale(0.89, 0.89, 0.89);
    r.draw('bellDome', '#9ecfff', { alpha: a, roughness: 0.18, emissive: em });
    s.pop();
  }
  s.pop();
  s.pop();
}

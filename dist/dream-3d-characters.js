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
export function draw3DCapDiorama(r, scene, openness = 1, time = 0, reduced = false, { standalone = false, spinOffset = 0 } = {}) {
  if (!scene || openness <= 0.03) return;
  const s = r.stack;
  const t = reduced ? 0 : finite(time);
  const bob = reduced ? 0 : Math.sin(t * 2.2) * (standalone ? 1.1 : 1.6);
  const spin = (reduced ? 0.32 : (standalone ? spinOffset : Math.sin(t * 0.65) * 0.38 + spinOffset));
  const alpha = clamp(openness, 0, 1);
  const primary = parseHexColor(scene.color, [0.64, 0.92, 0.85]);
  const accent = parseHexColor(scene.accent, [0.95, 0.78, 0.48]);
  const motif = scene.motif || 'station';

  s.push();
  if (!standalone) {
    s.translate(0, 25.5 + openness * 11.5 + bob, 2).scale(0.47 * openness + 0.13);
  } else {
    s.translate(0, bob, 0);
  }

  // Luminous 3D orbital astrolabe ring + brass footlight proscenium + pearlescent thought-stage disc + rising dream-motes
  s.push().translate(0, -6.8, 0).rotateX(Math.PI * 0.5).rotateZ(reduced ? -0.3 : -t * 0.36).scale(20.5, 20.5, 1.4);
  r.draw('ringedDisc', accent, { alpha: 0.34 * alpha, emissive: 0.74, aniso: 0.92, doubleSided: true, depthWrite: false });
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
    r.draw('box', '#566b6e', { alpha, roughness: 0.55 });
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
        r.draw('cylinder', '#2c444a', { alpha, roughness: 0.32 });
        s.pop();
      }
    }
    if (scene.firstTicket) {
      s.push().translate(0, 16.8, 2.5).rotateZ(0.16);
      s.push().scale(12.2, 7.2, 1.5);
      r.draw('softBox', '#f9dfa2', { alpha, emissive: 0.48, roughness: 0.24 });
      s.pop();
      s.push().translate(-1.2, 0, 0.85).scale(7.6, 4.4, 0.5);
      r.draw('box', '#3c6b63', { alpha, roughness: 0.36 });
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
    s.push().translate(0, 1.4, 10.6).rotateZ(Math.PI * 0.5).scale(2.8, 2.8, 1.1);
    r.draw('crescent3d', '#ffe6a6', { alpha, roughness: 0.20, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 2.8, 0).scale(11.2, 2.8, 11.2);
    r.draw('cylinder', rimCol, { alpha, roughness: 0.46 });
    s.pop();
    s.push().translate(0, 3.6, 0).scale(9.2, 2.0, 9.2);
    r.draw('sphere', '#5a463c', { alpha, roughness: 0.82 });
    s.pop();
    if (stage >= 1) {
      const h = 5.5 + stage * 5.2;
      draw3DSegment(r, [0, 3.5, 0], [1.2, 3.5 + h, 0], 1.65, '#7ec99b', { alpha, roughness: 0.42 });
      if (stage >= 2) {
        for (const side of [-1, 1]) {
          s.push().translate(side * 4.8, 9.2, 0).rotateZ(side * -0.68).scale(5.4, 2.2, 3.4);
          r.draw('wing', '#8cd8a6', { alpha, roughness: 0.42, subsurface: 0.45 });
          s.pop();
        }
        const dewY = reduced ? 13.5 : (11.5 + ((t * 3.2) % 6.5));
        s.push().translate(-3.4, dewY, 2.4).scale(1.35);
        r.draw('lowSphere', '#bdfae0', { alpha: alpha * 0.86, emissive: 0.88, depthWrite: false });
        s.pop();
      }
      if (stage >= 3) {
        s.push().translate(1.2, 4.2 + h, 0);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          s.push().translate(Math.cos(a) * 4.4, 1.2, Math.sin(a) * 4.4).scale(3.4, 1.8, 3.4);
          r.draw('sphere', i % 2 ? '#f7c5b6' : '#fae2bc', { alpha, emissive: 0.28, roughness: 0.36 });
          s.pop();
        }
        s.push().translate(0, 1.9, 0).scale(2.9, 2.3, 2.9);
        r.draw('sphere', accent, { alpha, emissive: 0.62 });
        s.pop();
        for (const side of [-1, 1]) {
          s.push().translate(side * 5.2, -0.4, 0).rotateZ(side * -0.36).scale(side * 4.2, 2.1, 1.4);
          r.draw('wing', '#b6f2cb', { alpha, roughness: 0.28, emissive: 0.42 });
          s.pop();
        }
        s.pop();
      }
    }
  } else if (motif === 'moon') {
    s.push().translate(0, -6.5, 0).scale(24, 3.2, 14);
    r.draw('softBox', '#69455c', { alpha, roughness: 0.52 });
    s.pop();
    s.push().translate(0, -6.2, 0).rotateX(Math.PI * 0.5).scale(18, 12, 1.4);
    r.draw('ringedDisc', '#c79cd8', { alpha: alpha * 0.62, emissive: 0.72, aniso: 0.85, depthWrite: false });
    s.pop();
    s.push().translate(0, -4.5, 0).rotateX(Math.PI / 2).scale(16, 14, 15);
    r.draw('arch', '#9d6b86', { alpha, roughness: 0.48 });
    s.pop();
    s.push().translate(0, 11.4, 2.2).scale(2.4, 2.4, 2.4);
    r.draw('bellDome', '#f4d084', { alpha, roughness: 0.18, emissive: 0.48 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 6.8, 10.6, 2.2).rotateZ(side * -0.28).scale(side * 4.4, 2.2, 1.2);
      r.draw('wing', '#f6dffb', { alpha, roughness: 0.24, emissive: 0.52 });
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
      r.draw('lowSphere', '#d8fff4', { alpha, emissive: 0.86 });
      s.pop();
    }
    s.push().translate(-1.5, -2.4, 1.2).scale(10.5, 5.2, 7.2);
    r.draw('sphere', '#eaf2e6', { alpha, roughness: 0.48 });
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
    draw3DSegment(r, [0, 2.2, 3.4], [Math.sin(ang) * 6.8, 2.2 + Math.cos(ang) * 6.8, 3.5], 0.85, '#534a59', { alpha, roughness: 0.3 });
    draw3DSegment(r, [0, 2.2, 3.4], [4.4, 0.2, 3.5], 1.05, '#8c5f66', { alpha, roughness: 0.3 });
  } else if (motif === 'dawn') {
    s.push().translate(5.5, 8.5, -4.6).scale(15.2, 15.2, 1.8);
    r.draw('ringedDisc', '#ffeab4', { alpha: alpha * 0.72, emissive: 0.92, aniso: 0.88, depthWrite: false });
    s.pop();
    s.push().translate(5.5, 8.5, -4).scale(10.5, 10.5, 4.5);
    r.draw('sphere', '#ffdf9a', { alpha, emissive: 0.88, roughness: 0.15 });
    s.pop();
    s.push().translate(-4.5, -1.5, 1.5).scale(13, 11, 9.5);
    r.draw('softBox', '#b89f96', { alpha, roughness: 0.52 });
    s.pop();
    s.push().translate(-4.5, 6.2, 1.5).scale(15.5, 6.8, 11.2);
    r.draw('cone', '#c9887c', { alpha, roughness: 0.45 });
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
    r.draw('lowSphere', '#d46872', { alpha, roughness: 0.26, emissive: 0.24 });
    s.pop();
    s.push().translate(2.8, 1.4, 0.92).scale(1.15);
    r.draw('star3d', '#ffe394', { alpha, emissive: 0.78 });
    s.pop();
    s.pop();
  } else if (motif === 'pumpkin') {
    for (let k = 0; k < 3; k++) {
      s.push().translate(0, 1.5, 0).rotateY((k * Math.PI) / 3).scale(12.2, 9.6, 8.8);
      r.draw('sphere', '#ec9e58', { alpha, roughness: 0.44, subsurface: 0.35 });
      s.pop();
    }
    for (const side of [-1, 1]) {
      s.push().translate(side * 12.6, 3.2, 0).rotateZ(side * -0.32).scale(side * 4.8, 2.4, 1.2);
      r.draw('wing', '#c2a4f5', { alpha, roughness: 0.28, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(0, 9.8, 0).rotateZ(-0.14);
    s.push().scale(14, 1.8, 14);
    r.draw('cylinder', '#553f6b', { alpha, roughness: 0.5 });
    s.pop();
    s.push().translate(0, 6.8, 0).scale(8.2, 12.5, 8.2);
    r.draw('cone', '#6b4f87', { alpha, roughness: 0.48 });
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
    r.draw('softBox', '#a87956', { alpha, roughness: 0.52 });
    s.pop();
    s.push().translate(-2, 3.2, 0).scale(7.5, 5.8, 7.5);
    r.draw('sphere', '#f2e2c4', { alpha, roughness: 0.32 });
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
    for (const [fx, fy, fz, col] of [[0, 9.5, 0, '#ffe49c'], [-8.5, 5.5, 2, '#b9c6fa'], [8.5, 6.2, -2, '#f2b8dc']]) {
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
    r.draw('boatHull', '#7eb598', { alpha, roughness: 0.42, rim: 0.45 });
    s.pop();
    s.push().translate(0, 3.8, 0).scale(6.2, 7.2, 6.2);
    r.draw('cone', '#96c9a2', { alpha, roughness: 0.45 });
    s.pop();
    s.push().translate(-15.5, 4.2, 0).scale(4.2, 5.2, 3.8);
    r.draw('sphere', '#ebd08c', { alpha, roughness: 0.32 });
    s.pop();
    s.push().translate(-17.8, 1.2, 0).scale(2.0, 2.0, 2.0);
    r.draw('bellDome', '#f5d282', { alpha, roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(2.4, 1.8, side * 6.8).rotateY(side * 0.32).rotateZ(-0.24).scale(4.6, 2.2, 1.2);
      r.draw('wing', '#b6f2cc', { alpha, roughness: 0.24, emissive: 0.48 });
      s.pop();
    }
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
function draw3DAshiHat(r, outfit, clothMat, time, reduced) {
  if (!outfit) return;
  const s = r.stack;
  const t = reduced ? 0 : time;

  if (outfit === 'halloween') {
    s.push().translate(0, 18.2, 0).rotateZ(-0.12);
    s.push().scale(20.5, 2.2, 20.5);
    r.draw('cylinder', '#4a395c', clothMat);
    s.pop();
    s.push().translate(0, 2.5, 0).scale(12.2, 2.6, 12.2);
    r.draw('torus', '#e4af75', { ...clothMat, roughness: 0.3 });
    s.pop();
    s.push().translate(0.8, 10.2, -0.8).rotateZ(-0.14).scale(11.5, 18.5, 11.5);
    r.draw('cone', '#624b7c', clothMat);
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
    r.draw('wing', '#5aa676', clothMat);
    s.pop();
    s.push().translate(1.8, 0.4, 0).rotateZ(-0.4).scale(-3.0, 1.4, 1.4);
    r.draw('wing', '#5aa676', clothMat);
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
    r.draw('torus', '#ab7496', clothMat);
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
    r.draw('sphere', '#dfa6b8', clothMat);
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
    r.draw('cone', '#bcc486', { ...clothMat, roughness: 0.58 });
    s.pop();
    s.push().translate(0, 6.2, 0).scale(2.8, 2.4, 2.8);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(0, -5.2, 0).scale(23.8, 1.8, 23.8);
    r.draw('torus', '#e2d8a2', clothMat);
    s.pop();
    s.push().translate(0, -3.8, 22.8).rotateZ(Math.PI * 0.5).scale(3.2, 3.2, 1.0);
    r.draw('crescent3d', '#ffe8a2', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const dSide of [-1, 1]) {
      s.push().translate(dSide * 14.5, -2.5, 8.5).rotateZ(dSide * -0.42).scale(dSide * 5.4, 2.4, 2.2);
      r.draw('wing', '#72b888', clothMat);
      s.pop();
    }
    s.push().translate(16.5, -6.8, 8.8).scale(1.2, 5.6, 1.0);
    r.draw('twistedRibbon', '#86e2b4', { alpha: clothMat.alpha, emissive: 0.38 });
    s.pop();
    s.pop();
  } else if (outfit === 'qixi') {
    s.push().translate(0, 17.5, 1.2).rotateX(-0.15).scale(15.4, 2.6, 15.0);
    r.draw('torus', '#c7b5e6', { ...clothMat, roughness: 0.28 });
    s.pop();
    for (const qSide of [-1, 1]) {
      s.push().translate(qSide * 2.4, 20.8, 12.2).rotateZ(qSide * -0.24).scale(qSide * 2.8, 1.4, 0.85);
      r.draw('wing', '#fff6de', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.72 });
      s.pop();
    }
    s.push().translate(-5.8, 21.2, 11.6).rotateZ(0.38).scale(3.6, 3.6, 1.2);
    r.draw('crescent3d', '#fff0be', { alpha: clothMat.alpha, emissive: 0.82, roughness: 0.16 });
    s.pop();
    s.push().translate(0, 19.4, 12.6).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#f6d588', { alpha: clothMat.alpha, roughness: 0.18, emissive: 0.66 });
    s.pop();
    s.push().translate(6.5, 21.5, 11.8).rotateY(0.3).scale(4.2);
    r.draw('star3d', '#ffe3a4', { alpha: clothMat.alpha, emissive: 0.8 });
    s.pop();
    s.push().translate(9.5, 13.5, -5.5).rotateX(0.45).scale(1.6, 8.2, 1.2);
    r.draw('twistedRibbon', '#a8e4ff', { alpha: clothMat.alpha * 0.82, emissive: 0.65, depthWrite: false });
    s.pop();
  } else if (outfit === 'midautumn') {
    s.push().translate(0, 16.8, 0.5).scale(15.6, 3.0, 15.2);
    r.draw('torus', '#7ea396', clothMat);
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
}) {
  if (!body || !presentation || !motion) return;
  const s = r.stack;
  const t = reducedMotion ? 0 : finite(time);
  const Everyday = !outfit || outfit === 'everyday' || outfit === 'auto' || dress?.coat === '#3d6f9d';
  const skinMat = { alpha: opacity, roughness: 0.56, subsurface: 0.72, rim: 0.30 };
  const clothMat = { alpha: opacity, roughness: 0.66, subsurface: 0.20, rim: 0.38 };
  const hairMat = { alpha: opacity, roughness: 0.42, subsurface: 0.24, rim: 0.42, aniso: 0.85, rimColor: '#e6b285' };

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

  if (featherCharges > 0 && opacity > 0.1) {
    // 3D Iridescent Feather-Talisman Guardian Plumes, Wind-Cushion Halo & Breeze Ribbons (`轻羽护符`)
    s.push().translate(0, 6.2, 0).rotateX(Math.PI * 0.5).rotateZ(-t * 0.75).scale(22.5, 22.5, 1.6);
    r.draw('ringedDisc', '#9cf5df', { alpha: opacity * 0.34, emissive: 0.86, aniso: 0.98, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 26, 0).rotateX(Math.PI * 0.46).rotateZ(t * 0.9).scale(24.5, 24.5, 2.0);
    r.draw('thinTorus', '#aef4df', { alpha: opacity * 0.56, emissive: 0.82, depthWrite: false });
    s.pop();
    for (const fSide of [-1, 1]) {
      const fa = -t * 1.35 + (fSide > 0 ? Math.PI : 0);
      s.push().translate(Math.cos(fa) * 23.5, 26.5, Math.sin(fa) * 20.5);
      s.push().scale(1.25, 1.05, 1.25);
      r.draw('bellDome', '#b8fae6', { alpha: opacity * 0.88, roughness: 0.18, emissive: 0.78, depthWrite: false });
      s.pop();
      s.push().translate(0, 1.8, 0).scale(1.15);
      r.draw('star3d', '#e8fff8', { alpha: opacity * 0.92, emissive: 0.92, depthWrite: false });
      s.pop();
      s.pop();
    }
    if (!reducedMotion) {
      for (const bSide of [-1, 1]) {
        s.push().translate(bSide * 18.5, 24, -4).rotateY(t * 1.8 * bSide).scale(2.2, 16.5, 2.2);
        r.draw('twistedRibbon', '#c8fff0', { alpha: opacity * 0.46, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    const plumeCount = Math.max(3, Math.min(4, featherCharges + 2));
    for (let i = 0; i < plumeCount; i++) {
      const a = t * 1.45 + (i * TAU) / plumeCount;
      s.push().translate(Math.cos(a) * 26.5, 36 + Math.sin(a * 1.5) * 7.5, Math.sin(a) * 22.5).rotateY(a + 0.4);
      s.push().rotateZ(-0.48).scale(0.65, 8.2, 0.65);
      r.draw('cylinder', '#ffe6a4', { alpha: opacity * 0.92, emissive: 0.72 });
      s.pop();
      s.push().translate(0, 3.6, 0).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.75);
      r.draw('crescent3d', '#ffe69c', { alpha: opacity * 0.90, emissive: 0.78 });
      s.pop();
      s.push().translate(0, -1.6, 0.4).scale(1.35, 1.55, 1.35);
      r.draw('bellDome', '#f6d588', { alpha: opacity * 0.92, roughness: 0.18, emissive: 0.58, doubleSided: true });
      s.pop();
      s.push().translate(2.4, 0.8, 0).rotateZ(-0.36).scale(5.2, 2.4, 1.8);
      r.draw('wing', '#d8fff4', { alpha: opacity * 0.88, emissive: 0.62, subsurface: 0.45 });
      s.pop();
      s.push().translate(-1.9, 1.2, 0.2).rotateZ(0.32).scale(-3.2, 1.55, 1.2);
      r.draw('wing', '#fff6d8', { alpha: opacity * 0.84, emissive: 0.58 });
      s.pop();
      s.push().translate(-1.8, -3.2, 0).scale(1.95);
      r.draw('star3d', '#fff3be', { alpha: opacity * 0.9, emissive: 0.90 });
      s.pop();
      s.pop();
    }
  }

  // --- 0b2. 3D Clover & Stardust Landing Puffs + Dew Ripple (Soft Radial Footstep Bloom) ---
  if (landing > 0.12 && !reducedMotion) {
    const puffProg = clamp(landing, 0, 1);
    const puffRad = 9.5 + (1 - puffProg) * 14.0;
    s.push().translate(0, 1.1, 0).rotateX(Math.PI * 0.5).scale(puffRad * 1.08, puffRad * 1.08, 1.4);
    r.draw('ringedDisc', '#aef4df', { alpha: opacity * puffProg * 0.42, emissive: 0.82, doubleSided: true, depthWrite: false });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * puffRad * 0.78, 3.4 + (1 - puffProg) * 4.5, 2.0).rotateZ(lSide * -0.28).scale(lSide * (3.2 * puffProg + 1.1), 1.6 * puffProg + 0.6, 0.9);
      r.draw('wing', '#fff6de', { alpha: opacity * puffProg * 0.84, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    for (let pi = 0; pi < 4; pi++) {
      const pAng = pi * Math.PI * 0.5 + 0.38;
      s.push().translate(Math.cos(pAng) * puffRad, 2.2 + puffProg * 2.4, Math.sin(pAng) * puffRad * 0.72)
        .scale(3.1 * puffProg, 1.85 * puffProg, 3.1 * puffProg);
      r.draw('lowSphere', pi % 2 === 0 ? '#d6f7e2' : '#ffeaa8', { alpha: opacity * puffProg * 0.68, emissive: 0.58, depthWrite: false });
      s.pop();
      s.push().translate(Math.cos(pAng) * (puffRad * 0.88), 3.6 + (1 - puffProg) * 5.2, Math.sin(pAng) * (puffRad * 0.68)).rotateZ(Math.PI * 0.5).scale(1.8 * puffProg + 0.5, 1.8 * puffProg + 0.5, 0.7);
      r.draw('crescent3d', '#dffef2', { alpha: opacity * puffProg * 0.82, emissive: 0.88, depthWrite: false });
      s.pop();
      s.push().translate(Math.cos(pAng + 0.2) * (puffRad * 0.85), 3.2 + (1 - puffProg) * 5.6, Math.sin(pAng + 0.2) * (puffRad * 0.66)).scale(1.15 * puffProg + 0.35, 0.95 * puffProg + 0.3, 1.15 * puffProg + 0.35);
      r.draw('bellDome', '#f6d588', { alpha: opacity * puffProg * 0.84, emissive: 0.86, depthWrite: false });
      s.pop();
      s.push().translate(Math.cos(pAng + 0.4) * (puffRad * 0.82), 4.2 + (1 - puffProg) * 6.5, Math.sin(pAng + 0.4) * (puffRad * 0.65)).scale(1.45 * puffProg + 0.4);
      r.draw('star3d', '#fff6d2', { alpha: opacity * puffProg * 0.84, emissive: 0.92, depthWrite: false });
      s.pop();
    }
  }

  const leanForward = reducedMotion ? 0 : speed * 0.12 + rise * 0.06 - fall * 0.08 + landing * 0.10 + (nearMystery && isIdle ? 0.04 : 0);
  const chestTwist = reducedMotion ? 0 : Math.sin(phase) * speed * 0.17 + (isIdle ? Math.sin(t * 0.85) * 0.035 : 0);

  s.push().scale(1, scaleY, 1).translate(0, hop, 0).rotateY(yaw);

  // --- 1. 3D Articulated Legs, Rolled Cuffs & Laced Travel Boots ---
  for (let i = 0; i < 2; i++) {
    const leg = motion.legs?.[i];
    const side = i === 0 ? -4.5 : 4.5;
    const strideZ = leg ? clamp(finite(leg.foot.x) - (i === 0 ? -7 : 7), -16, 16) * 0.94 : 0;
    const liftY = leg ? clamp(-finite(leg.foot.y) + hop, -3, 16) : 0;
    const kneeForwardZ = strideZ * 0.54 + 4.3 + landing * 3.6 + rise * 2.8;
    const hipPos = [side, 22.5, 0];
    const anklePos = [side * 1.04, 4.6 + liftY, strideZ];
    const kneePos = [side * 1.02, (hipPos[1] + anklePos[1]) * 0.52 - landing * 1.5, kneeForwardZ];

    const pantColor = i === 0 ? '#cfc5ab' : '#e4d7b9';
    draw3DSegment(r, hipPos, kneePos, 3.65, pantColor, clothMat, 'thickLimb');
    s.push().translate(kneePos[0], kneePos[1], kneePos[2]).scale(3.4);
    r.draw('lowSphere', '#ece1c6', clothMat);
    s.pop();
    draw3DSegment(r, kneePos, anklePos, 3.2, pantColor, clothMat, 'limb');

    const pushOff = (!reducedMotion && strideZ < -3.5 && speed > 0.1) ? (-strideZ - 3.5) * 0.028 : 0;
    const idleToeTap = (!reducedMotion && isIdle && i === 0) ? Math.max(0, Math.sin(t * 2.35) - 0.55) * 0.24 : 0;
    const footPitch = reducedMotion ? 0 : (leg ? finite(leg.foot.angle) * 0.85 : 0) + pushOff - idleToeTap;
    s.push().translate(anklePos[0], anklePos[1] - 1.8, anklePos[2] + 2.2).rotateX(footPitch);
    s.push().translate(0, 0.9, 0.4).scale(6.9, 5.3, 12.4);
    r.draw('softBox', i === 0 ? '#6e948c' : '#80a69b', { alpha: opacity, roughness: 0.50, rim: 0.32 });
    s.pop();
    s.push().translate(0, 3.5, -1.2).scale(3.7, 2.3, 3.9);
    r.draw('cylinder', '#f2e4c7', clothMat);
    s.pop();
    for (const lz of [1.2, 3.4]) {
      s.push().translate(0, 3.2, lz).scale(4.2, 0.85, 1.1);
      r.draw('box', '#f7ebd2', clothMat);
      s.pop();
    }
    s.push().translate(0, 3.55, 2.3).rotateX(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
    r.draw('thinTorus', '#f4d48c', { alpha: opacity, roughness: 0.18, emissive: 0.28 });
    s.pop();
    s.push().translate(0, 3.85, 2.4).rotateZ(Math.PI * 0.5).scale(1.15, 1.15, 0.45);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.18, emissive: 0.48 });
    s.pop();
    s.push().translate(0, 4.25, 2.55).scale(0.82);
    r.draw('star3d', '#fff4be', { alpha: opacity, emissive: 0.72 });
    s.pop();
    const bootSide = i === 0 ? -1 : 1;
    s.push().translate(bootSide * 3.8, 3.3, -0.6).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.46 });
    s.pop();
    s.push().translate(bootSide * 4.2, 3.9, -1.2).rotateY(bootSide * 0.35).rotateZ(bootSide * -0.24).scale(bootSide * 2.4, 1.25, 0.75);
    r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.22, emissive: 0.44 });
    s.pop();
    s.push().translate(0, -0.4, 5.2).scale(6.4, 2.8, 3.6);
    r.draw('sphere', '#4f7072', { alpha: opacity, roughness: 0.55 });
    s.pop();
    s.push().translate(0, -0.75, 0.5).scale(7.15, 0.72, 12.8);
    r.draw('box', '#c89f74', { alpha: opacity, roughness: 0.44 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 2.2, 3.25, 2.3).scale(0.62);
      r.draw('lowSphere', '#f2d394', { alpha: opacity, roughness: 0.22 });
      s.pop();
    }
    s.push().translate(0, -1.6, 0.5).scale(7.3, 2.1, 13.2);
    r.draw('box', '#2e464a', { alpha: opacity, roughness: 0.78 });
    s.pop();
    s.pop();
  }

  // --- 2. 3D Torso: Cream Undershirt + Tailored Blue Jacket + Two-Strap Travel Rucksack ---
  const hemFlare = clamp(finite(motion.hem, 0), -3, 4) + fall * 1.4;
  s.push().translate(0, 29.5 + breathe * 0.38 + tiredSlump, 0).rotateX(leanForward).rotateY(chestTwist);

  s.push().translate(0, 0.5, 1.4).scale(9.7, 18.6, 7.7);
  r.draw('cylinder', '#f5e6c8', { alpha: opacity, roughness: 0.62, subsurface: 0.32 });
  s.pop();
  s.push().translate(0, 9.5, 1.8).rotateX(0.18).scale(5.5, 2.3, 5.3);
  r.draw('torus', '#fff2d8', clothMat);
  s.pop();

  const coatHex = Everyday ? '#3d6f9d' : (dress?.coat || '#3d6f9d');
  const coatRgb = parseHexColor(coatHex);
  const lapelRgb = Everyday ? parseHexColor('#6fa0c7') : mixRgb(coatRgb, [1, 0.95, 0.86], 0.34);
  const darkCoatRgb = mixRgb(coatRgb, [0.08, 0.14, 0.24], 0.35);

  if (!Everyday && ['starlight', 'halloween', 'qixi', 'christmas'].includes(outfit)) {
    const capeWave = reducedMotion ? 0 : Math.sin(t * 3.1) * 2.2 + speed * 3.5;
    s.push().translate(0, 8.2, -5.5).rotateX(0.24 + speed * 0.22 + fall * 0.18);
    s.push().translate(0, -10.5, -2.5).scale(15.5, 22.5, 4.2);
    r.draw('coat', coatRgb, { ...clothMat, rimColor: dress?.trim || '#f2dba4' });
    s.pop();
    s.push().translate(0, -19.8, -4.8).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.64 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 10.6, 0.2, -1.8).rotateZ(cSide * -0.26).scale(cSide * 3.4, 1.75, 0.95);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.58 });
      s.pop();
      s.push().translate(cSide * 9.2 + capeWave * 0.12, -20.2, -4.6).scale(1.45, 1.2, 1.45);
      r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.56 });
      s.pop();
    }
    for (const [cx, cy, cz] of [[-5.5, -13, -5.0], [0, -17, -5.2], [5.5, -12, -5.0]]) {
      s.push().translate(cx + capeWave * 0.15, cy, cz).scale(outfit === 'starlight' || outfit === 'qixi' ? 2.2 : 1.75);
      r.draw('star3d', dress?.trim || '#f5dca2', { alpha: opacity, emissive: 0.72 });
      s.pop();
    }
    s.pop();
  }

  s.push().translate(0, -0.5, -0.4).scale(13.3 + hemFlare * 0.28 + breathe * 0.18, 21.6, 10.9 + Math.abs(hemFlare) * 0.22 + breathe * 0.15);
  r.draw('coat', coatRgb, { alpha: opacity, roughness: 0.56, subsurface: 0.22, rim: 0.44 });
  s.pop();

  s.push().translate(0, 1.2, 6.9).scale(6.7, 16.6, 2.2);
  r.draw('softBox', '#f4e2c3', { alpha: opacity, roughness: 0.60, subsurface: 0.30 });
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 4.85, 1.8, 7.25).rotateZ(side * -0.14).rotateY(side * 0.22).scale(3.85, 15.8, 2.45);
    r.draw('softBox', lapelRgb, { alpha: opacity, roughness: 0.50, rim: 0.40 });
    s.pop();
    s.push().translate(side * 8.6, -5.2, 5.6).rotateY(side * 0.52).scale(4.6, 2.6, 1.6);
    r.draw('softBox', lapelRgb, clothMat);
    s.pop();
    s.push().translate(side * 6.4, 9.9, 2.2).rotateZ(side * -0.35).rotateX(-0.2).scale(3.3, 4.7, 6.3);
    r.draw('softBox', darkCoatRgb, { alpha: opacity, roughness: 0.52 });
    s.pop();
  }
  for (const by of [4.2, -0.8, -5.8]) {
    s.push().translate(-4.65, by, 8.65).scale(1.28, 1.28, 0.92);
    r.draw('lowSphere', '#f2d598', { alpha: opacity, roughness: 0.20, rim: 0.55 });
    s.pop();
  }
  // Brass Winged-Post Courier Pin (right lapel) + Postman's Leather Pocket Notebook & Brass Pen Clip (left breast pocket)
  if (Everyday) {
    s.push().translate(5.1, 5.8, 8.65).rotateY(0.22).rotateZ(-0.12);
    s.push().scale(1.35, 1.35, 0.9);
    r.draw('lowSphere', '#f7da96', { alpha: opacity, roughness: 0.16, emissive: 0.35 });
    s.pop();
    s.push().translate(0, 1.15, 0.25).rotateZ(Math.PI * 0.5).scale(1.05, 1.05, 0.45);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.56 });
    s.pop();
    s.push().translate(0, -1.15, 0.25).scale(0.88, 0.76, 0.88);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.54 });
    s.pop();
    s.push().translate(1.8, 0.5, 0.1).rotateZ(-0.22).scale(2.4, 1.2, 0.8);
    r.draw('wing', '#ffeab8', { alpha: opacity, roughness: 0.22, emissive: 0.28 });
    s.pop();
    s.pop();
    // Field Postman's Pocket Notebook + Glinting Brass Fountain-Pen Clip & Bookmark Star
    s.push().translate(-5.25, 2.8, 8.25).rotateY(-0.20).rotateZ(0.08);
    s.push().scale(3.4, 4.2, 1.1);
    r.draw('softBox', '#7d5642', { alpha: opacity, roughness: 0.48, rim: 0.34 });
    s.pop();
    s.push().translate(0, 0.45, 0.1).scale(2.9, 3.6, 0.75);
    r.draw('softBox', '#faefd9', { alpha: opacity, roughness: 0.38, emissive: 0.12 });
    s.pop();
    s.push().translate(1.15, 0.9, 0.58).scale(0.38, 3.1, 0.38);
    r.draw('cylinder', '#f4d58e', { alpha: opacity, roughness: 0.16, emissive: 0.28 });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(1.15 + fSide * 0.72, 2.35, 0.65).rotateZ(fSide * -0.26).scale(fSide * 1.05, 0.55, 0.36);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(-0.85, 2.45, 0.65).scale(0.86);
    r.draw('star3d', '#ffe8a2', { alpha: opacity, emissive: 0.74 });
    s.pop();
    s.pop();
  } else {
    s.push().translate(0, 6.2, 8.8).rotateZ(-Math.PI * 0.5).scale(2.3, 2.3, 1.1);
    r.draw('crescent3d', '#ffe496', { alpha: opacity, roughness: 0.16, emissive: 0.52 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 9.8, 10.6, 1.8).rotateZ(side * -0.28);
      s.push().scale(side * 3.2, 1.55, 1.2);
      r.draw('wing', '#ffe8a8', { alpha: opacity, roughness: 0.22, emissive: 0.45 });
      s.pop();
      s.push().translate(0, 0.9, 0.3).scale(1.35);
      r.draw('star3d', '#fff6d6', { alpha: opacity, emissive: 0.78 });
      s.pop();
      s.pop();
    }
  }
  if (soulBond && opacity > 0.1) {
    s.push().translate(0, 4.2, 9.5).rotateZ(reducedMotion ? 0.25 : t * 1.6).scale(4.6, 4.6, 1.1);
    r.draw('ringedDisc', '#b8fae6', { alpha: opacity * 0.62, emissive: 0.92, aniso: 1.0, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 3.6, 10.0).rotateZ(Math.PI * 0.5).scale(2.4, 2.4, 0.9);
    r.draw('crescent3d', '#ffe89e', { alpha: opacity * 0.92, emissive: 0.88, depthWrite: false });
    s.pop();
    for (const bSide of [-1, 1]) {
      s.push().translate(bSide * 3.8, 4.4, 9.8).rotateZ(bSide * -0.26).scale(bSide * 2.6, 1.35, 0.85);
      r.draw('wing', '#e6fff6', { alpha: opacity * 0.90, emissive: 0.86, depthWrite: false });
      s.pop();
    }
    s.push().translate(0, 4.2, 10.2).rotateZ(reducedMotion ? -0.35 : -t * 2.4).scale(1.85);
    r.draw('star3d', '#fff4c4', { alpha: opacity * 0.94, emissive: 0.98, depthWrite: false });
    s.pop();
  }

  if (Everyday) {
    const packPitch = clamp(finite(motion.satchelAngle, -0.14) * 0.45 + followLag * 0.05, -0.35, 0.25);
    const packLift = reducedMotion ? 0 : -followLag * 0.9 - landing * 1.2;
    s.push().translate(0, 1.2 + packLift, -9.9).rotateX(packPitch);
    s.push().scale(16.9, 22.5, 10.8);
    r.draw('softBox', '#466478', { alpha: opacity, roughness: 0.60, rim: 0.38 });
    s.pop();
    s.push().translate(0, 8.2, 0.2).scale(17.5, 6.9, 11.4);
    r.draw('softBox', '#5e7e8a', { alpha: opacity, roughness: 0.54 });
    s.pop();
    // Rolled journey parchment map & bedroll tied with leather straps + crimson silk ribbon
    s.push().translate(0, 12.3, -0.6).rotateZ(Math.PI / 2).scale(3.15, 16.6, 3.15);
    r.draw('cylinder', '#e4cfa6', { alpha: opacity, roughness: 0.56 });
    s.pop();
    s.push().translate(8.6, 12.3, -0.6).rotateZ(Math.PI / 2).scale(2.35, 2.4, 2.35);
    r.draw('cylinder', '#fff5de', { alpha: opacity, roughness: 0.42 });
    s.pop();
    s.push().translate(1.2, 12.3, -0.6).rotateZ(Math.PI / 2).scale(3.45, 1.15, 3.45);
    r.draw('torus', '#d65f68', { alpha: opacity, roughness: 0.38 });
    s.pop();
    s.push().translate(1.2, 13.8, -3.9).rotateZ(Math.PI * 0.5).scale(1.55, 1.55, 0.65);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().translate(1.2, 11.2, -4.0).scale(1.45, 1.2, 1.45);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(1.2, 12.5, -4.1).scale(1.55);
    r.draw('star3d', '#ffe8a2', { alpha: opacity, emissive: 0.76 });
    s.pop();
    for (const rx of [-4.8, 4.8]) {
      s.push().translate(rx, 12.3, -0.6).rotateZ(Math.PI / 2).scale(3.4, 1.2, 3.4);
      r.draw('cylinder', '#9e7552', { alpha: opacity, roughness: 0.48 });
      s.pop();
    }
    s.push().translate(0, -4.4, -5.3).scale(13.5, 9.6, 4.5);
    r.draw('softBox', '#344f66', { alpha: opacity, roughness: 0.58 });
    s.pop();
    s.push().translate(0, 0.2, -7.2).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.75);
    r.draw('crescent3d', '#ffe69c', { alpha: opacity, roughness: 0.18, emissive: 0.58 });
    s.pop();
    for (const pSide of [-1, 1]) {
      s.push().translate(pSide * 2.4, 0.4, -7.1).rotateZ(pSide * -0.26).scale(pSide * 1.85, 0.95, 0.65);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.22, emissive: 0.52 });
      s.pop();
    }
    s.push().translate(0, 2.2, -5.9).scale(3.2, 11.6, 1.8);
    r.draw('box', '#b68c63', { alpha: opacity, roughness: 0.46 });
    s.pop();
    s.push().translate(0, 0.2, -6.7).scale(2.3, 2.5, 1.2);
    r.draw('box', '#f6dba4', { alpha: opacity, roughness: 0.18 });
    s.pop();
    // Cute dangling plush star charm (right) & faceted prism-core brass travel lantern (left) on Ashi's rucksack!
    const charmSwing = reducedMotion ? 0 : Math.sin(t * 3.8 + followLag * 2) * 0.24;
    s.push().translate(6.6, -2.5, -6.4).rotateZ(charmSwing);
    s.push().scale(2.8);
    r.draw('star3d', '#ffe394', { alpha: opacity, emissive: 0.55, roughness: 0.22 });
    s.pop();
    s.push().translate(0, -2.1, 0).scale(1.35, 1.15, 1.35);
    r.draw('bellDome', '#f5d284', { alpha: opacity, roughness: 0.18, emissive: 0.62 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 2.2, 0.6, 0).rotateZ(cSide * -0.28).scale(cSide * 1.85, 0.95, 0.7);
      r.draw('wing', '#fff4dc', { alpha: opacity, roughness: 0.24, emissive: 0.42 });
      s.pop();
    }
    s.pop();
    s.push().translate(-7.8, -1.8, -5.6).rotateZ(-charmSwing * 0.85);
    s.push().translate(0, 3.8, 0).rotateZ(Math.PI * 0.5).scale(1.55, 1.55, 0.65);
    r.draw('crescent3d', '#ffe69c', { alpha: opacity, roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(0, 2.6, 0).scale(2.6, 1.7, 2.6);
    r.draw('bellDome', '#dfb574', { alpha: opacity, roughness: 0.20, aniso: 0.72 });
    s.pop();
    for (const lSide of [-1, 1]) {
      s.push().translate(lSide * 2.4, 2.4, 0).rotateZ(lSide * -0.26).scale(lSide * 1.75, 0.88, 0.55);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.58 });
      s.pop();
    }
    s.push().scale(1.15, 2.1, 1.15);
    r.draw('crystalSpire', '#fff9de', { alpha: opacity, emissive: 0.96, roughness: 0.08, aniso: 0.92 });
    s.pop();
    s.push().scale(2.2, 2.9, 2.2);
    r.draw('sphere', faceView?.light || '#ffe4a2', { alpha: opacity * 0.58, emissive: 0.82, roughness: 0.14, depthWrite: false });
    s.pop();
    s.push().translate(0, -3.2, 0).scale(1.15, 0.95, 1.15);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(0, -4.4, 0).scale(1.15);
    r.draw('star3d', '#ffe8a2', { alpha: opacity, emissive: 0.86 });
    s.pop();
    s.pop();
    s.pop();

    for (const side of [-1, 1]) {
      s.push().translate(side * 7.6, 3.8, 1.2).rotateX(0.08).scale(2.85, 16.3, 11.9);
      r.draw('torus', '#2c4a66', { alpha: opacity, roughness: 0.54 });
      s.pop();
      s.push().translate(side * 7.5, 1.8, 7.85).scale(3.2, 2.4, 1.4);
      r.draw('box', '#dac8a4', { alpha: opacity, roughness: 0.26 });
      s.pop();
      s.push().translate(side * 8.9, 2.2, 8.35).rotateZ(side * -0.26).scale(side * 1.65, 0.85, 0.55);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.58 });
      s.pop();
      s.push().translate(side * 7.5, -0.4, 8.2).scale(1.45, 1.45, 0.8);
      r.draw('thinTorus', '#f2d596', { alpha: opacity, roughness: 0.18 });
      s.pop();
    }
  } else {
    const scarfColor = dress?.scarf || '#d97b6c';
    s.push().translate(0, 9.6, 0.8).scale(10.8, 4.2, 9.8);
    r.draw('torus', scarfColor, clothMat);
    s.pop();
    const lift = clamp(finite(motion.scarfLift, 0), -4, 10);
    const wave = clamp(finite(motion.scarfWave, 0), -6, 6);
    const midScarf = [wave * 0.6, 9.2 + lift * 0.5, -14.2];
    const tipScarf = [wave * 1.25, 9.6 + lift, -22.5];
    draw3DSegment(r, [0, 8.6, -7.5], midScarf, 3.4, scarfColor, clothMat, 'thickLimb');
    draw3DSegment(r, midScarf, tipScarf, 3.0, scarfColor, clothMat, 'hairLock');
    s.push().translate(tipScarf[0], tipScarf[1] - 1.2, tipScarf[2] - 0.8);
    s.push().rotateZ(Math.PI * 0.5).scale(1.45, 1.45, 0.55);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.66 });
    s.pop();
    s.push().translate(0, -1.25, 0).scale(1.25, 1.05, 1.25);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.pop();
    s.push().translate(-8.5, -4.5, -7.5).rotateZ(0.2);
    s.push().scale(11.2, 14.2, 6.6);
    r.draw('softBox', '#be8a5f', { alpha: opacity, roughness: 0.50 });
    s.pop();
    s.push().translate(0, 4.2, -0.2).scale(11.6, 5.2, 7.0);
    r.draw('softBox', '#d29c6e', { alpha: opacity, roughness: 0.44 });
    s.pop();
    s.push().translate(0, 1.2, -3.8).rotateZ(Math.PI * 0.5).scale(2.2, 2.2, 0.8);
    r.draw('crescent3d', '#ffe69c', { alpha: opacity, roughness: 0.18, emissive: 0.62 });
    s.pop();
    s.push().translate(0, -1.2, -3.9).scale(1.7, 1.6, 1.7);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.54 });
    s.pop();
    for (const fSide of [-1, 1]) {
      s.push().translate(fSide * 2.8, 1.6, -3.7).rotateZ(fSide * -0.26).scale(fSide * 2.2, 1.15, 0.75);
      r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.22, emissive: 0.52 });
      s.pop();
    }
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

    const sleeveColor = Everyday ? '#356591' : coatRgb;
    const cuffColor = Everyday ? '#6e9ec2' : lapelRgb;
    draw3DSegment(r, shoulder, elbow, 3.45, sleeveColor, clothMat, 'thickLimb');
    s.push().translate(elbow[0], elbow[1], elbow[2]).scale(3.15);
    r.draw('lowSphere', sleeveColor, clothMat);
    s.pop();
    draw3DSegment(r, elbow, wrist, 3.05, cuffColor, clothMat, 'limb');
    const cuffY = wrist[1] + (wavingThisArm ? -1.0 : 1.2);
    s.push().translate(wrist[0], cuffY, wrist[2]).scale(3.25, 1.35, 3.25);
    r.draw('torus', '#f3e3c6', clothMat);
    s.pop();
    s.push().translate(wrist[0] + side * 2.4, wrist[1] + 1.2, wrist[2] + 1.2).scale(0.68);
    r.draw('lowSphere', '#f4d698', { alpha: opacity, roughness: 0.2 });
    s.pop();
    s.push().translate(wrist[0] + side * 2.85, cuffY + 0.45, wrist[2] + 0.85).rotateZ(Math.PI * 0.5).scale(0.95, 0.95, 0.42);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(wrist[0] + side * 2.95, cuffY - 0.55, wrist[2] + 0.85).scale(0.84, 0.72, 0.84);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.56 });
    s.pop();

    s.push().translate(wrist[0], wrist[1] - 0.5, wrist[2]);
    if (wavingThisArm) s.rotateX(Math.PI * 0.85).rotateZ(waveSway * 0.08);
    draw3DHand(r, side, skinMat, busy, wavingThisArm ? 1 : 0);
    s.pop();
  }

  // --- 4. 3D Neck, Cute Storybook Natural Human Head & Sparkling Amber Eyes ---
  const listenTilt = !reducedMotion && (nearFriend || soulBond) && isIdle ? 0.095 : 0;
  const idleCuriosityRoll = !reducedMotion && isIdle ? Math.sin(t * 0.72) * 0.05 : 0;
  const headTilt = clamp(finite(presentation.tilt, 0), -0.25, 0.25) + listenTilt + idleCuriosityRoll;
  const headNod = (faceView?.attentive ? -0.14 : faceView?.sleepy ? 0.16 : nearMystery && isIdle ? -0.06 : 0) - capOpen * 0.08 + breathe * 0.018;
  const idleHeadSweep = !reducedMotion && isIdle && !soulBond ? Math.sin(t * 0.62) * 0.09 : 0;
  const headTurn = clamp(finite(faceView?.lookX, 0) * 0.06 + idleHeadSweep + cameraGlance * 0.16, -0.32, 0.32);

  s.push().translate(0, 12.0, 0.8).scale(4.0, 5.4, 4.0);
  r.draw('cylinder', '#eec2aa', skinMat);
  s.pop();

  s.push().translate(0, 25.4, 1.3).rotateZ(-headTilt * 0.65).rotateX(headNod).rotateY(headTurn);

  // Softer, rounder storybook boy-traveler face while keeping natural human structure
  s.push().scale(19.0, 19.4, 17.8);
  r.draw('head', '#f9d8c0', skinMat);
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
      r.draw('lowSphere', '#221b20', { alpha: opacity, roughness: 0.12 });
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
    r.draw('softBox', '#5c3b2d', hairMat);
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

  // --- 5. Fluffy Chestnut-Brown 3D Layered Short Hair + Bouncy Cute Ahoge Tuft ---
  const hairBounce = reducedMotion ? 0 : (fall * 0.16 - rise * 0.12 - landing * 0.14 + followLag * 0.09);
  const chestnutDark = '#5c3927';
  const chestnutMid = '#7d4f36';
  const chestnutLight = '#a46c4a';

  s.push().translate(0, 4.5, -1.6).rotateX(-0.14).scale(20.0, 17.4, 19.2);
  r.draw('sphere', chestnutMid, hairMat);
  s.pop();
  s.push().translate(0, -1.5, -6.5).scale(18.6, 15.2, 14.0);
  r.draw('sphere', chestnutDark, hairMat);
  s.pop();

  const bangs = [
    { p: [-9.2, 16.6, 11.8], t: [-13.2, 8.0 + hairBounce * 3, 16.4], rad: 4.5, col: chestnutMid },
    { p: [-1.8, 17.6, 13.0], t: [-5.0, 9.4 + hairBounce * 6, 17.8], rad: 4.8, col: chestnutLight },
    { p: [5.6, 17.2, 12.6], t: [2.8, 9.8 + hairBounce * 6, 17.6], rad: 4.45, col: chestnutMid },
    { p: [11.8, 15.6, 10.4], t: [14.4, 7.8 + hairBounce * 3, 15.6], rad: 4.1, col: chestnutDark },
  ];
  for (const b of bangs) {
    draw3DSegment(r, b.p, b.t, b.rad, b.col, hairMat, 'hairLock');
  }
  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 16.6, 9.8, 5.8], [side * 17.8, -1.8 + hairBounce * 5, 7.6], 3.7, chestnutDark, hairMat, 'hairLock');
    draw3DSegment(r, [side * 13.2, 15.2, -1.5], [side * (20.8 + hairBounce * 4), 7.8 + hairBounce * 8, -2.5], 4.7, chestnutMid, hairMat, 'hairLock');
  }
  for (const bx of [-8.0, 0, 8.0]) {
    draw3DSegment(r, [bx, 3.2, -15.4], [bx * 1.15, -8.8 + hairBounce * 7, -18.2], 4.5, chestnutDark, hairMat, 'hairLock');
  }
  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 10.6, 15.8, 7.6], [side * 13.8, 8.8 + hairBounce * 3.5, 12.2], 2.45, '#be865c', hairMat, 'hairLock');
    const clipSway = reducedMotion ? 0 : Math.sin(t * 3.8 + side) * 0.14;
    s.push().translate(side * 12.8, 12.4 + hairBounce * 2.2, 11.2).rotateY(side * 0.42);
    s.push().rotateZ(Math.PI * 0.5).scale(1.45, 1.45, 0.65);
    r.draw('crescent3d', '#ffe8a4', { alpha: opacity, roughness: 0.16, emissive: 0.56 });
    s.pop();
    s.push().translate(0, -1.4, 0.2).rotateZ(clipSway).scale(1.05, 0.88, 1.05);
    r.draw('bellDome', '#f6d588', { alpha: opacity, roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(side * 1.55, 0.25, 0.25).rotateZ(side * -0.26).scale(side * 1.45, 0.75, 0.45);
    r.draw('wing', '#fff6de', { alpha: opacity, roughness: 0.20, emissive: 0.62 });
    s.pop();
    s.push().translate(side * 0.8, 0.5, 0.35).scale(1.05);
    r.draw('star3d', '#fff4be', { alpha: opacity, roughness: 0.14, emissive: 0.78 });
    s.pop();
    s.pop();
  }
  // Feathered crown & bouncy two-tuft chestnut ahoge with lively spring follow-through!
  const ahogeWag = reducedMotion ? 0 : Math.sin(t * 3.6) * 1.65;
  draw3DSegment(r, [-1.2, 19.2, -0.5], [5.6 + ahogeWag, 26.8 + hairBounce * 8.5, -3.4], 3.45, chestnutLight, hairMat, 'hairLock');
  if (soulBond || nearFriend) {
    s.push().translate(6.2 + ahogeWag, 28.2 + hairBounce * 8.5, -3.4).rotateY(reducedMotion ? 0.2 : t * 2.6).scale(1.18);
    r.draw('star3d', '#ffe8a2', { alpha: opacity * 0.92, emissive: 0.88 });
    s.pop();
  }
  draw3DSegment(r, [-4.2, 18.4, -2.2], [-9.2 - ahogeWag * 0.5, 23.6 + hairBounce * 6, -5.2], 2.75, chestnutMid, hairMat, 'hairLock');

  if (!Everyday) {
    draw3DAshiHat(r, outfit, clothMat, t, reducedMotion);
  }

  // --- 6. 3D Imagination Portal & Swirling Twin Thought-Ribbons ("掀起脑洞") ---
  const open = clamp(finite(capOpen, 0), 0, 1);
  if (open > 0.02) {
    s.push().translate(0, 17.0, 0).rotateX(Math.PI * 0.47).scale(16.8 * open, 16.8 * open, 8.2 * open);
    r.draw('torus', '#a8ecd8', { alpha: opacity * open * 0.9, emissive: 0.78, roughness: 0.18 });
    s.pop();
    s.push().translate(0, 17.6, 15.2 * open).rotateZ(Math.PI * 0.5).scale(4.2 * open, 4.2 * open, 1.5 * open);
    r.draw('crescent3d', '#ffe394', { alpha: opacity * open * 0.94, roughness: 0.16, emissive: 0.76 });
    s.pop();
    s.push().translate(0, 15.4, 15.4 * open).scale(2.4 * open, 2.2 * open, 2.4 * open);
    r.draw('bellDome', '#f6d588', { alpha: opacity * open * 0.94, roughness: 0.18, emissive: 0.64 });
    s.pop();
    const finialFlap = reducedMotion ? 0.16 : 0.16 + Math.sin(t * 4.4) * 0.12;
    for (const side of [-1, 1]) {
      s.push().translate(side * 5.8 * open, 17.8, 14.6 * open).rotateZ(side * finialFlap).scale(side * 3.8 * open, 2.2 * open, 1.4 * open);
      r.draw('wing', '#fff6e2', { alpha: opacity * open * 0.92, roughness: 0.22, emissive: 0.72 });
      s.pop();
      s.push().translate(side * 12.8 * open, 20.4, 2.2 * open).rotateZ(side * -finialFlap).scale(side * 4.6 * open, 2.4 * open, 1.4 * open);
      r.draw('wing', '#ffeab8', { alpha: opacity * open * 0.90, roughness: 0.20, emissive: 0.76 });
      s.pop();
      s.push().translate(side * 8.4 * open, 18.4, 14.2 * open).rotateZ(reducedMotion ? 0.2 : t * 2.4 * side).scale(2.1 * open);
      r.draw('star3d', '#ffe69c', { alpha: opacity * open * 0.95, emissive: 0.90, roughness: 0.14 });
      s.pop();
    }
    s.push().translate(0, 18.2, 0).rotateX(Math.PI * 0.48).rotateZ(reducedMotion ? 0.2 : t * 1.1).scale(21.5 * open, 21.5 * open, 1.8 * open);
    r.draw('ringedDisc', '#ffe8a8', { alpha: opacity * open * 0.64, emissive: 0.86, aniso: 0.95, depthWrite: false });
    s.pop();
    s.push().translate(0, 19.8, 0).rotateX(Math.PI * 0.48).rotateZ(reducedMotion ? -0.3 : -t * 1.5).scale(14.6 * open, 14.6 * open, 1.4 * open);
    r.draw('ringedDisc', '#9ef6e4', { alpha: opacity * open * 0.56, emissive: 0.90, doubleSided: true, depthWrite: false });
    s.pop();
    const helixTwist = reducedMotion ? 0 : Math.sin(t * 3.2) * 0.22;
    s.push().translate(-11.2 * open, 23.5 + open * 6, -2.0).rotateZ(0.28).rotateY(helixTwist).scale(3.4 * open, 13.5 * open, 2.4 * open);
    r.draw('twistedRibbon', '#b4f5e4', { alpha: opacity * open * 0.78, emissive: 0.84, aniso: 1.0, depthWrite: false });
    s.pop();
    s.push().translate(11.2 * open, 23.5 + open * 6, -2.0).rotateZ(-0.28).rotateY(-helixTwist).scale(3.4 * open, 13.5 * open, 2.4 * open);
    r.draw('twistedRibbon', '#ffe5a8', { alpha: opacity * open * 0.76, emissive: 0.86, aniso: 1.0, depthWrite: false });
    s.pop();
    const pulse = reducedMotion ? 0 : Math.sin(t * 2.6) * 1.5 * open;
    const ribbonStart = [10.5, 16.2, 4.5];
    const ribbonMid = [14.6, 22.8 + open * 7 + pulse, 6.2];
    const ribbonTip = [7.6, 29.5 + open * 10 + pulse, 2.5];
    draw3DSegment(r, ribbonStart, ribbonMid, 2.2 * open + 0.6, '#ffdfb5', { alpha: opacity * open * 0.92, emissive: 0.68 }, 'limb');
    draw3DSegment(r, ribbonMid, ribbonTip, 1.8 * open + 0.4, '#a6edd8', { alpha: opacity * open * 0.88, emissive: 0.78 }, 'hairLock');
    if (!reducedMotion) {
      for (let sp = 0; sp < 2; sp++) {
        const sa = t * 2.2 + sp * Math.PI;
        const sx = Math.cos(sa) * 15 * open;
        const sy = 23 + sp * 6 * open;
        const sz = Math.sin(sa) * 13 * open;
        s.push().translate(sx, sy + 1.6 * open, sz).rotateZ(Math.PI * 0.5).scale(1.35 * open, 1.35 * open, 0.55 * open);
        r.draw('crescent3d', '#ffe8a4', { alpha: opacity * open * 0.88, emissive: 0.88 });
        s.pop();
        s.push().translate(sx, sy - 1.5 * open, sz).scale(1.25 * open, 1.0 * open, 1.25 * open);
        r.draw('bellDome', '#f6d588', { alpha: opacity * open * 0.88, emissive: 0.84 });
        s.pop();
        s.push().translate(sx, sy, sz).rotateY(t * 3).scale(2.2 * open);
        r.draw('star3d', sp === 0 ? '#ffe59e' : '#a8f2df', { alpha: opacity * open * 0.9, emissive: 0.92 });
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

/**
 * Draw 3D Stereoscopic Shiguang (拾光 — Complete 3D Human Girl Companion)
 * with affectionate hover waves, starry focus eyes & companion interactions.
 */
export function draw3DShiguang(r, {
  soul,
  game,
  time = 0,
  reducedMotion = false,
  joyful = false,
  yaw = null,
  flightPitch = null,
  yawOffset = 0,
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

  const skinMat = { alpha, roughness: 0.52, subsurface: 0.76, rim: 0.38 };
  const coatMat = { alpha, roughness: 0.58, subsurface: 0.26, rim: 0.44 };
  const hairMat = { alpha, roughness: 0.40, subsurface: 0.26, rim: 0.46, aniso: 0.90, rimColor: '#eab68c' };
  const scarfMat = { alpha, roughness: 0.50, subsurface: 0.34, rim: 0.48, rimColor: '#ffbcb5' };

  const worldZ = soul.layer === 'inside' ? 3 : 14;
  if (soul.layer === 'world' && typeof r.drawHalo === 'function') {
    const spiritHex = game?.level?.theme?.spirit || '#a2ead9';
    r.drawHalo(soul.x, -(soul.y + bob * size), worldZ - 4, 44 * size, 44 * size, spiritHex, alpha * 0.34);
  }

  s.push().translate(soul.x, -(soul.y + bob * size), worldZ);
  s.scale(size, size, size);

  if (soul.layer === 'world') {
    const spiritHex = game?.level?.theme?.spirit || '#a2ead9';
    s.push().translate(0, -24.5, 0).rotateX(Math.PI * 0.5).rotateZ(-t * 0.75).scale(16.5, 16.5, 1.4);
    r.draw('ringedDisc', '#b8fae6', { alpha: alpha * 0.28, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().rotateX(Math.PI * 0.42).rotateZ(t * 0.9).scale(26.5, 26.5, 26.5);
    r.draw('thinTorus', spiritHex, { alpha: alpha * 0.34, emissive: 0.82, depthWrite: false });
    s.pop();
    if (joyful || affectionateHover || holdingItem || finite(game?.emoteTime, 0) > 0) {
      s.push().translate(0, 26.5, 1.5).rotateZ(Math.PI * 0.5).scale(4.2, 4.2, 1.2);
      r.draw('crescent3d', '#ffe69c', { alpha: alpha * 0.88, emissive: 0.90, roughness: 0.16, depthWrite: false });
      s.pop();
      for (const hSide of [-1, 1]) {
        s.push().translate(hSide * 5.4, 26.8, 1.5).rotateZ(hSide * -0.26).scale(hSide * 3.4, 1.75, 0.95);
        r.draw('wing', '#fff6de', { alpha: alpha * 0.88, emissive: 0.86, depthWrite: false });
        s.pop();
      }
      s.push().translate(0, 29.2, 1.8).rotateY(reducedMotion ? 0.3 : t * 2.8).scale(2.15);
      r.draw('star3d', '#fff8dc', { alpha: alpha * 0.95, emissive: 0.96, depthWrite: false });
      s.pop();
      for (const [sx, sy, sz] of [[-21, 14, 8], [22, 18, 6]]) {
        s.push().translate(sx, sy, sz).rotateY(t * 2.5).scale(affectionateHover ? 2.8 : 3.6);
        r.draw('star3d', game?.level?.theme?.light || '#ffe39f', { alpha: alpha * 0.92, emissive: 0.92 });
        s.pop();
      }
    }
  }

  s.push().rotateY(resolvedYaw).rotateX(pitchX).rotateZ(bankZ);

  // --- 0b. Translucent 3D Spirit-Wisp Wings (World Flight Ethereal Feathers) ---
  if (soul.layer === 'world') {
    const wingBeat = reducedMotion ? 0 : Math.sin(t * 5.2) * (0.16 + speedNorm * 0.14);
    const wingTint = joyful || affectionateHover ? '#fff0ba' : (game?.level?.theme?.spirit || '#c6faf0');
    for (const side of [-1, 1]) {
      s.push().translate(side * 8.4, 3.8, -7.6)
        .rotateY(side * (-0.34 - wingBeat))
        .rotateZ(side * (0.24 + wingBeat * 0.55))
        .scale(side * 13.0, 7.5, 2.9);
      r.draw('wing', wingTint, { alpha: alpha * 0.50, emissive: 0.84, subsurface: 0.58, aniso: 1.05, depthWrite: false });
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
      r.draw('lowSphere', idx === 2 ? '#ffeab8' : (game?.level?.theme?.spirit || '#b8fae6'), {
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

  // --- 2. 3D Human Legs, Warm Stockings & Strapped Mary-Jane Shoes with Gentle Mid-Air Flutter ---
  for (const side of [-1, 1]) {
    const legSwing = reducedMotion ? 0 : Math.sin(t * 3.5 + side * 1.1) * (1.85 + speedNorm * 1.2);
    const shoePitch = 0.32 + (reducedMotion ? 0 : Math.cos(t * 3.5 + side * 1.1) * 0.10);
    const hip = [side * 4.0, -13.5, 0.0];
    const knee = [side * 4.6, -23.0 + trailLift * 0.25, -2.2 - speedNorm * 3.2 + legSwing * 0.5];
    const ankle = [side * 5.0, -32.2 + trailLift * 0.5, -5.2 - speedNorm * 6.5 + legSwing];
    draw3DSegment(r, hip, knee, 2.68, '#e8dac6', coatMat, 'thickLimb');
    draw3DSegment(r, knee, ankle, 2.28, '#f0e4d4', coatMat, 'limb');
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
    s.pop();
  }

  // --- 3. 3D Beige Outer Coat + Delicate Cream Pleated Inner-Skirt Ruffle ---
  s.push().translate(0, -15.4, 0.2).scale(10.8, 2.2, 9.0);
  r.draw('torus', '#fcf3e3', coatMat);
  s.pop();
  s.push().translate(0, -16.6, 0.2).rotateX(Math.PI * 0.5).scale(11.1, 9.3, 1.3);
  r.draw('thinTorus', '#efd298', { alpha: alpha * 0.86, roughness: 0.28, emissive: 0.16 });
  s.pop();
  s.push().translate(0, -4.5, 0.4).scale(11.5, 21.2, 9.5);
  r.draw('coat', '#ebd9c2', coatMat);
  s.pop();
  for (const side of [-1, 1]) {
    s.push().translate(side * 3.4, 1.2, 6.4).rotateZ(side * -0.18).scale(2.85, 10.6, 1.85);
    r.draw('softBox', '#fff4e0', coatMat);
    s.pop();
  }
  for (const by of [-2.2, -7.8]) {
    s.push().translate(1.4, by, 7.65).scale(1.08, 1.08, 0.82);
    r.draw('lowSphere', '#8d7669', { alpha, roughness: 0.36 });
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
    draw3DSegment(r, sh, el, 2.85, '#e2cfb8', coatMat, 'thickLimb');
    draw3DSegment(r, el, wr, 2.55, '#f2e4cf', coatMat, 'limb');
    s.push().translate(wr[0], wr[1], wr[2]);
    s.push().translate(side * 1.65, 0.85, 0.4).scale(0.88, 0.75, 0.88);
    r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(0, 1.35, 0.95).rotateZ(Math.PI * 0.5).scale(1.05, 1.05, 0.45);
    r.draw('crescent3d', '#ffe8a4', { alpha, roughness: 0.18, emissive: 0.62 });
    s.pop();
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
    r.draw('box', '#3d6b63', { alpha, roughness: 0.36 });
    s.pop();
    s.push().translate(3.4, 0, 0.95).scale(0.65, 6.6, 0.6);
    r.draw('box', '#c99454', { alpha, roughness: 0.28 });
    s.pop();
    s.push().translate(4.9, 0.2, 1.1).scale(1.65);
    r.draw('star3d', '#fff6cc', { alpha, emissive: 0.92 });
    s.pop();
    s.push().translate(4.9, -2.2, 1.05).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.52);
    r.draw('crescent3d', '#ffe69c', { alpha, roughness: 0.18, emissive: 0.74 });
    s.pop();
    s.push().translate(0, 4.8, 0.95).scale(1.65, 1.35, 1.65);
    r.draw('bellDome', '#f5d284', { alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    for (const tSide of [-1, 1]) {
      s.push().translate(tSide * 7.8, 1.2, 0.85).rotateZ(tSide * -0.26).scale(tSide * 2.6, 1.35, 0.65);
      r.draw('wing', '#fff6de', { alpha, roughness: 0.20, emissive: 0.66 });
      s.pop();
    }
    s.pop();
  } else if (holdingSeed) {
    // Glowing Golden Seed Kernel nestled in a Moss Leaf Cradle with Lunar Calyx, Dew-Bell & Twin Cotyledons
    s.push().translate(0, -6.0, 11.2);
    s.push().translate(0, -3.4, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.6).scale(6.6, 6.6, 1.0);
    r.draw('ringedDisc', '#a8f4c8', { alpha: alpha * 0.52, emissive: 0.88, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, -2.2, 0).scale(5.4, 2.0, 5.2);
    r.draw('mushroom', '#6ea884', { alpha, roughness: 0.44, subsurface: 0.38 });
    s.pop();
    s.push().translate(0, -0.6, 4.4).rotateZ(Math.PI * 0.5).scale(2.2, 2.2, 0.85);
    r.draw('crescent3d', '#ffe8a2', { alpha, roughness: 0.18, emissive: 0.76 });
    s.pop();
    s.push().translate(0, -3.6, 3.8).scale(1.55, 1.25, 1.55);
    r.draw('bellDome', '#f6d588', { alpha, roughness: 0.18, emissive: 0.68 });
    s.pop();
    s.push().scale(4.4, 5.6, 4.4);
    r.draw('sphere', '#e5c87e', { alpha, roughness: 0.30, emissive: 0.48 });
    s.pop();
    draw3DSegment(r, [0, 4.2, 0], [0.8, 8.6, 0.4], 1.15, '#8be0aa', { alpha, emissive: 0.48 }, 'hairLock');
    for (const lSide of [-1, 1]) {
      s.push().translate(0.8 + lSide * 2.2, 8.8, 0.5).rotateZ(lSide * -0.55).scale(lSide * 2.8, 1.35, 1.8);
      r.draw('wing', '#9cf0b6', { alpha, emissive: 0.54, roughness: 0.32 });
      s.pop();
    }
    s.push().translate(0.8, 10.6, 0.5).rotateY(reducedMotion ? 0.3 : t * 2.8).scale(1.45);
    r.draw('star3d', '#fff4be', { alpha, emissive: 0.92 });
    s.pop();
    s.push().translate(0, -4.4, 3.8).rotateZ(Math.PI * 0.5).scale(1.65, 1.65, 0.58);
    r.draw('crescent3d', '#b8fae6', { alpha, roughness: 0.16, emissive: 0.84 });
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
  const sRoot = [-4.5, 5.2, -5.8];
  const sMid = [-11.5 - speedNorm * 4.5, 4.8 + trailLift * 0.4 + wave1, -12.5 - speedNorm * 6.0];
  const sTip = [-20.8 - speedNorm * 8.8, 3.5 + trailLift * 0.8 + wave2, -19.2 - speedNorm * 10.6 + wave3 * 0.4];
  draw3DSegment(r, sRoot, sMid, 3.35, scarfRed, scarfMat, 'thickLimb');
  draw3DSegment(r, sMid, sTip, 3.05, '#f0797d', scarfMat, 'hairLock');
  for (const fOff of [-1.2, 0, 1.2]) {
    draw3DSegment(r, [sTip[0], sTip[1] + fOff * 0.9, sTip[2]], [sTip[0] - 2.6, sTip[1] + fOff * 1.4 - 0.5, sTip[2] - 2.2], 0.82, '#fff1dd', { alpha, roughness: 0.48 });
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
  r.draw('head', '#fcd9c2', skinMat);
  s.pop();

  for (const side of [-1, 1]) {
    s.push().translate(side * 12.5, -0.8, -0.6).scale(2.2, 3.4, 2.4);
    r.draw('lowSphere', '#e5b29b', skinMat);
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

  const blink = 1 - 0.84 * clamp((Math.sin(t * 1.42 + 1) - 0.975) / 0.025, 0, 1);
  const eyelid = sleepy ? 0.42 : blink;
  const lookX = clamp(vx / 250, -1.1, 1.1) * 0.44;
  const lookY = clamp(-vy / 340, -1, 1) * 0.36;
  const braveFocus = nearLantern || holdingItem;

  for (const side of [-1, 1]) {
    const browRise = returning ? 1.05 : joyful || affectionateHover ? 0.82 : braveFocus ? 0.58 : sleepy ? -0.6 : 0.1;
    const browTilt = braveFocus ? side * -0.14 : side * -0.07;
    s.push().translate(side * 5.0, 5.4 + browRise, 11.5).rotateY(side * 0.22).rotateZ(browTilt).scale(2.95, 0.72, 1.0);
    r.draw('softBox', '#68473d', hairMat);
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
      r.draw('sphere', '#68483d', { alpha, roughness: 0.18 });
      s.pop();
      s.push().translate(lookX * 1.05, lookY * eyelid, 1.62).scale(1.22, 1.52 * eyelid, 0.74);
      r.draw('lowSphere', '#241c20', { alpha, roughness: 0.12 });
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
  const furMat = { roughness: 0.60, subsurface: 0.38, rim: 0.40, rimColor: '#ebf4d2' };
  const catDir = finite(view.lookX, 0) < -0.18 ? -1 : finite(view.lookX, 0) > 0.18 ? 1 : (facing >= 0 ? 1 : -1);
  const yaw = catDir * 1.18 + clamp(finite(view.lookX, 0) * 0.14, -0.22, 0.22) + finite(yawOffset, 0);
  const playful = Boolean(view.happy || view.pawWave || finite(view.attention, 0) > 0.65);

  s.push().translate(view.x, -(view.y + finite(view.bob, 0)), -6).rotateY(yaw);
  if (playful) {
    s.push().translate(0, 1.4, 0).rotateX(Math.PI * 0.5).rotateZ(t > 0 ? t * 1.2 : 0.25).scale(17.5, 17.5, 1.2);
    r.draw('ringedDisc', '#b8f2c8', { alpha: 0.38, emissive: 0.86, aniso: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    const heartY = 52 + (t > 0 ? Math.sin(t * 3.8) * 1.8 : 0);
    s.push().translate(0, heartY, 8).rotateY(t > 0 ? t * 2.2 : 0.2);
    s.push().scale(2.2, 2.2, 1.4);
    r.draw('heart3d', '#ff9db2', { alpha: 0.88, emissive: 0.86, depthWrite: false });
    s.pop();
    s.push().translate(0, -1.6, 0.2).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.8);
    r.draw('crescent3d', '#ffe8a2', { alpha: 0.90, emissive: 0.84, depthWrite: false });
    s.pop();
    for (const hSide of [-1, 1]) {
      s.push().translate(hSide * 2.8, 0.4, 0).rotateZ(hSide * -0.28).scale(hSide * 2.2, 1.15, 0.75);
      r.draw('wing', '#fff6de', { alpha: 0.88, emissive: 0.84, depthWrite: false });
      s.pop();
    }
    s.pop();
  }

  const purrBreathe = t > 0 ? Math.sin(t * 2.8) * 0.032 : 0;
  const tailSwish = (finite(view.tailBend, 0) + (t > 0 ? Math.sin(t * 2.9) * 2.2 : 0)) * (playful ? 1.35 : 1);
  draw3DSegment(r, [0, 11, -9], [-2 + tailSwish * 0.4, 19, -20], 3.7, '#94bd9f', furMat, 'thickLimb');
  draw3DSegment(r, [-2 + tailSwish * 0.4, 19, -20], [tailSwish * 0.9, 30.5, -17], 3.3, '#c4e0be', furMat, 'hairLock');
  s.push().translate(tailSwish * 0.92, 31.2, -16.8).scale(2.9);
  r.draw('lowSphere', '#f6fae4', furMat);
  s.pop();
  s.push().translate(tailSwish * 0.92, 28.6, -16.8).scale(1.5, 1.4, 1.5);
  r.draw('bellDome', '#f5d282', { roughness: 0.18, emissive: 0.52 });
  s.pop();
  s.push().translate(tailSwish * 0.92, 33.8, -16.8).scale(1.25);
  r.draw('star3d', '#b8f6cc', { emissive: 0.82 });
  s.pop();

  // Plump mochi-round cat body + moss tabby stripes + purring creamy belly + clover bell collar
  s.push().translate(0, 18.2, 0).scale(13.6 * (1 + purrBreathe), 15.6 * (1 - purrBreathe * 0.5), 13.8 * (1 + purrBreathe));
  r.draw('sphere', '#aed0ac', furMat);
  s.pop();
  for (const [sy, sz, sw] of [[21.5, -10.8, 9.2], [17.0, -12.0, 10.6], [12.8, -11.2, 8.8]]) {
    s.push().translate(0, sy, sz).rotateX(0.24).scale(sw, 1.7, 2.6);
    r.draw('softBox', '#7da888', furMat);
    s.pop();
  }
  s.push().translate(0, 17.4, 6.4).scale(8.8 * (1 + purrBreathe), 11.4, 7.8);
  r.draw('sphere', '#f5f7dc', furMat);
  s.pop();
  s.push().translate(0, 26.8, 1.8).rotateX(0.16).scale(9.6, 2.4, 9.4);
  r.draw('torus', '#ea737a', { roughness: 0.42, rim: 0.45 });
  s.pop();
  s.push().translate(0, 27.8, 10.7).rotateZ(Math.PI * 0.5).scale(1.65, 1.65, 0.65);
  r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.62 });
  s.pop();
  s.push().translate(0, 26.5, 10.6).scale(2.9, 2.1, 2.9);
  r.draw('bellDome', '#f6cf70', { roughness: 0.18, emissive: 0.34, aniso: 0.72 });
  s.pop();
  for (const bSide of [-1, 1]) {
    s.push().translate(bSide * 2.8, 26.8, 10.5).rotateZ(bSide * -0.26).scale(bSide * 2.2, 1.15, 0.85);
    r.draw('wing', '#ffeab4', { roughness: 0.22, emissive: 0.42 });
    s.pop();
    s.push().translate(bSide * 6.4, 5.2, 6.2).scale(1.05, 0.85, 1.05);
    r.draw('bellDome', '#aef5d8', { roughness: 0.18, emissive: 0.58 });
    s.pop();
    s.push().translate(bSide * 6.4, 6.2, 6.4).scale(0.85);
    r.draw('star3d', '#fff4be', { emissive: 0.82 });
    s.pop();
  }
  s.push().translate(0, 25.4, 10.6).scale(2.7);
  r.draw('sphere', '#ffd978', { roughness: 0.16, emissive: 0.36, rim: 0.6 });
  s.pop();
  s.push().translate(2.8, 25.8, 10.2).rotateZ(-0.25).scale(1.45);
  r.draw('star3d', '#8de4a6', { roughness: 0.26, emissive: 0.38 });
  s.pop();
  // Tiny Brass-Clasped Postage-Stamp Courier Pouch with Lunar Wax-Seal & Winged Ribbons strapped at Moss Cat's side!
  s.push().translate(-8.8, 15.8, -0.6).rotateY(-0.22).rotateZ(0.16);
  s.push().scale(2.8, 4.2, 4.8);
  r.draw('softBox', '#8d6249', { roughness: 0.48, rim: 0.35 });
  s.pop();
  s.push().translate(-1.35, 0.6, 0).scale(0.65, 2.4, 3.2);
  r.draw('softBox', '#faecd2', { roughness: 0.36, emissive: 0.16 });
  s.pop();
  s.push().translate(-1.6, 0.2, 0).scale(0.55, 0.85, 0.85);
  r.draw('lowSphere', '#f5d484', { roughness: 0.18, emissive: 0.35 });
  s.pop();
  s.push().translate(-1.68, 0.22, 0).rotateY(-Math.PI * 0.5).rotateZ(Math.PI * 0.5).scale(1.15, 1.15, 0.55);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.16, emissive: 0.52 });
  s.pop();
  s.push().translate(-1.72, -1.05, 0).scale(0.92, 0.78, 0.92);
  r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.54 });
  s.pop();
  s.push().translate(-1.75, 1.15, 0).rotateY(-Math.PI * 0.5).scale(0.85);
  r.draw('star3d', '#fff4be', { roughness: 0.16, emissive: 0.76 });
  s.pop();
  for (const pSide of [-1, 1]) {
    s.push().translate(-1.62, 0.28, pSide * 1.15).rotateY(-Math.PI * 0.5).rotateZ(pSide * -0.28).scale(pSide * 1.45, 0.82, 0.55);
    r.draw('wing', '#fff6de', { roughness: 0.22, emissive: 0.48 });
    s.pop();
  }
  s.pop();

  // Four Soft 3D Paws with rosy toe-bean pads
  for (const side of [-1, 1]) {
    const beckon = playful && t > 0 && side === 1;
    const pawY = beckon ? 11.8 + Math.sin(t * 5.2) * 2.5 : 3.4;
    const pawZ = beckon ? 10.0 : 5.2;
    if (beckon) {
      draw3DSegment(r, [6.4, 14.5, 4.5], [6.6, pawY, pawZ], 3.0, '#c5dec0', furMat);
    }
    s.push().translate(side * 5.4, pawY, pawZ).scale(4.4, 3.0, 5.4);
    r.draw('sphere', '#eef3d4', furMat);
    s.pop();
    s.push().translate(side * 5.4, pawY - 0.25, pawZ + 4.45).scale(1.65, 1.25, 0.85);
    r.draw('lowSphere', '#f4a3a8', { roughness: 0.48 });
    s.pop();
    s.push().translate(side * 6.0, 3.2, -4.2).scale(4.1, 2.8, 4.8);
    r.draw('lowSphere', '#8cb598', furMat);
    s.pop();
  }

  const pitch = clamp(finite(view.lookY, 0) * 0.18, -0.32, 0.22) - finite(view.attention, 0) * 0.12;
  const roll = -finite(view.headTilt, 0) + (playful && t > 0 ? Math.sin(t * 2.4) * 0.09 : 0);
  s.push().translate(0, 33.2, 2.4).rotateX(pitch).rotateZ(roll);

  // Bigger rounder baby-cat cheeks & head + adorable tiny moss-sprout leaf tuft & morning dew + playful firefly!
  s.push().scale(14.2, 12.6, 12.8);
  r.draw('sphere', '#cbe0be', furMat);
  s.pop();
  const sproutSway = t > 0 ? Math.sin(t * 3.8) * 0.12 : 0;
  for (const lSide of [-1, 1]) {
    s.push().translate(lSide * 2.1, 13.4, 1.2).rotateZ(lSide * (-0.52 + sproutSway)).scale(lSide * 3.6, 1.6, 2.0);
    r.draw('wing', '#7ec98a', { roughness: 0.42, subsurface: 0.5, emissive: 0.18 });
    s.pop();
  }
  s.push().translate(0, 13.8, 1.4).rotateZ(Math.PI * 0.5).scale(1.65, 1.65, 0.75);
  r.draw('crescent3d', '#aef5d8', { roughness: 0.18, emissive: 0.64 });
  s.pop();
  s.push().translate(0, 14.6, 1.45).scale(1.05);
  r.draw('lowSphere', '#e4fff0', { alpha: 0.92, roughness: 0.08, emissive: 0.72 });
  s.pop();
  if (playful) {
    const ffa = t > 0 ? t * 3.4 : 0.7;
    s.push().translate(Math.cos(ffa) * 8.6, 17.8 + Math.sin(ffa * 2) * 1.8, Math.sin(ffa) * 6.5).rotateY(ffa * 1.5).scale(1.95);
    r.draw('star3d', '#d8ff9e', { alpha: 0.92, emissive: 0.96, depthWrite: false });
    s.pop();
  }

  const earLift = finite(view.earLift, 0) * 0.5;
  for (const side of [-1, 1]) {
    const earTwitch = t > 0 && side > 0 && Math.sin(t * 1.9) > 0.88 ? Math.sin(t * 18) * 0.12 : 0;
    s.push().translate(side * 9.2, 10.8 + earLift, 0.6).rotateZ(side * (-0.30 + earTwitch)).rotateX(0.12);
    s.push().scale(5.2, 9.0, 4.2);
    r.draw('cone', '#b8d4ae', furMat);
    s.pop();
    s.push().translate(0, -0.5, 1.5).scale(3.0, 5.8, 2.0);
    r.draw('cone', '#f2a9a6', { roughness: 0.52, subsurface: 0.55 });
    s.pop();
    s.pop();
  }

  const blink = clamp(finite(view.blink, 1), 0.1, 1);
  const lx = clamp(finite(view.lookX, 0), -1.3, 1.3) * 0.55;
  const ly = clamp(-finite(view.lookY, 0), -1.3, 1.3) * 0.45;
  const eyeScale = playful ? 1.16 : 1.04;
  const whiskerFlutter = t > 0 ? Math.sin(t * 4.5) * 0.45 : 0;
  for (const side of [-1, 1]) {
    // Dewdrop-gold ear-tuft chime & fern-wing tuft!
    s.push().translate(side * 7.8, 8.2, 2.0).scale(1.35, 1.15, 1.35);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.56 });
    s.pop();
    s.push().translate(side * 9.6, 8.4, 2.2).rotateZ(side * -0.28).scale(side * 2.2, 1.1, 0.75);
    r.draw('wing', '#aef5d8', { roughness: 0.24, emissive: 0.58 });
    s.pop();
    // Rosy kitty cheek blush!
    s.push().translate(side * 8.4, -2.6, 9.6).rotateY(side * 0.36).scale(2.8, 1.7, 1.1);
    r.draw('lowSphere', '#f59ca2', { alpha: 0.56, depthWrite: false });
    s.pop();

    s.push().translate(side * 5.2, 1.3, 11.0).rotateY(side * 0.22);
    if (view.happy) {
      s.push().translate(0, 0.6, 0.9).scale(3.1, 1.5, 1.2);
      r.draw('arch', '#254244', { roughness: 0.3 });
      s.pop();
    } else {
      s.push().scale(3.25 * eyeScale, 3.95 * blink * eyeScale, 1.6);
      r.draw('sphere', '#254244', { roughness: 0.12 });
      s.pop();
      if (blink > 0.3) {
        s.push().translate(lx - 0.6, (ly + 0.9) * blink, 1.35).scale(1.12 * eyeScale, 1.32 * eyeScale, 0.55);
        r.draw('lowSphere', '#fffbe6', { emissive: 0.98, roughness: 0.06 });
        s.pop();
        s.push().translate(lx + 0.7, (ly - 0.7) * blink, 1.30).scale(0.55 * eyeScale);
        r.draw('lowSphere', '#b8f7e6', { emissive: 0.90 });
        s.pop();
      }
    }
    s.pop();
    draw3DSegment(r, [side * 8.0, -2.2, 9.8], [side * 15.2, -1.4 + whiskerFlutter, 10.6], 0.44, '#f7f8e6', furMat);
    draw3DSegment(r, [side * 8.0, -3.5, 9.6], [side * 14.6, -4.1 + whiskerFlutter * 0.7, 10.2], 0.44, '#f7f8e6', furMat);
  }

  for (const side of [-1, 1]) {
    s.push().translate(side * 2.7, -3.3, 11.5).scale(3.5, 2.6, 2.5);
    r.draw('lowSphere', '#f6f8e2', furMat);
    s.pop();
  }
  s.push().translate(0, -1.9, 13.4).scale(1.75, 1.35, 1.4);
  r.draw('lowSphere', '#e88e94', { roughness: 0.40 });
  s.pop();

  if (view.happy || playful) {
    s.push().translate(15.5, 14.5 + (t > 0 ? Math.sin(t * 3.6) * 1.6 : 0), 4.5).rotateY(t * 2).scale(3.9);
    r.draw(view.happy ? 'heart3d' : 'star3d', view.happy ? '#ff96ad' : (view.light || '#ffe098'), { emissive: 0.88, roughness: 0.18 });
    s.pop();
  }

  s.pop(); // head
  s.pop(); // root
}

/**
 * Draw all 10 3D Festival Host Friends with warm greeting head-tilts & festive sparkles.
 */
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
  const coatCol = dress?.coat || '#6f4c89';
  const trimCol = dress?.trim || '#ebd9c2';
  const scarfCol = dress?.scarf || '#eba15f';
  const lightCol = theme?.light || '#ffdf9e';
  const clothMat = { roughness: 0.56, subsurface: 0.24, rim: 0.42 };
  const furMat = { roughness: 0.52, subsurface: 0.45, rim: 0.40 };

  s.push().translate(x, -y + breathe, -8).rotateY(yaw);

  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 5.8, 16, 0], [side * 6.4, 3, 0], 3.2, '#c8c0af', clothMat);
    s.push().translate(side * 6.8, 2.4, 2.2).scale(5.6, 3.8, 9.0);
    r.draw('softBox', '#494252', { roughness: 0.55 });
    s.pop();
  }

  if (festivalId === 'thanksgiving') {
    draw3DSegment(r, [-14, 58, -7], [-26, 18, -9], 2.4, '#a67653', clothMat);
    s.push().translate(-14, 62, -7).scale(8.5, 11.5, 6.5);
    r.draw('sphere', '#d8ae7e', clothMat);
    s.pop();
  } else if (festivalId === 'dragonboat') {
    draw3DSegment(r, [-14, 58, -7], [-24, 16, -9], 2.2, '#b9b498', clothMat);
    s.push().translate(-13, 62, -7).rotateZ(-0.35).scale(7.5, 15, 2.4);
    r.draw('softBox', '#cfc696', clothMat);
    s.pop();
  } else if (festivalId === 'valentine' || festivalId === 'qixi') {
    for (const side of [-1, 1]) {
      s.push().translate(side * 10, 38, -6).rotateY(side * -0.4).rotateZ(side * -0.35).scale(11, 16, 2.8);
      r.draw('wing', festivalId === 'qixi' ? '#9ba7d4' : '#e4e0ea', furMat);
      s.pop();
    }
  }

  if (near) {
    s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.25 : t * 1.1).scale(19.5, 19.5, 1.2);
    r.draw('ringedDisc', lightCol, { alpha: 0.36, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(0, 1.6, 0).rotateX(Math.PI * 0.5).scale(21.6, 21.6, 1.1);
    r.draw('thinTorus', '#b8fae6', { alpha: 0.62, emissive: 0.88, depthWrite: false });
    s.pop();
    const bellY = 58 + (reducedMotion ? 0 : Math.sin(t * 3.0) * 1.8);
    s.push().translate(-18.5, bellY, 6.5).scale(2.1, 1.65, 2.1);
    r.draw('bellDome', '#ffd874', { roughness: 0.18, emissive: 0.78 });
    s.pop();
    s.push().translate(-18.5, bellY + 2.4, 6.5).rotateY(reducedMotion ? 0.2 : t * 2.4).scale(1.35);
    r.draw('star3d', '#fff4be', { emissive: 0.92 });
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
      r.draw('wing', '#b89cf2', { roughness: 0.26, emissive: 0.48 });
      s.pop();
    }
    s.push().translate(0, 5.8, 1.2).scale(1.8, 1.8, 1.8);
    r.draw('bellDome', '#f4d082', { roughness: 0.18, emissive: 0.52 });
    s.pop();
    s.push().translate(0, 4.5, 0).scale(4.6, 3.8, 1.4);
    r.draw('arch', '#5c4274', clothMat);
    s.pop();
    s.pop();
  } else if (festivalId === 'christmas') {
    s.push().translate(-23, 25.5, 9.5).rotateY(0.35);
    s.push().scale(6.2, 6.2, 2.0);
    r.draw('torus', '#5aa676', clothMat);
    s.pop();
    s.push().translate(0, 5.2, 0.8).scale(2.2);
    r.draw('heart3d', '#df5264', { emissive: 0.42 });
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
    r.draw('sphere', '#bcb2ec', { roughness: 0.32, emissive: 0.22 });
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
    // Emerald Bamboo-Leaf Zongzi with Fragrant Five-Color Silk Ribbon
    s.push().translate(-23, 27.5, 9.6).rotateZ(0.22);
    s.push().scale(4.6, 6.8, 4.6);
    r.draw('cone', '#7ec092', { roughness: 0.40, subsurface: 0.35 });
    s.pop();
    for (const side of [-1, 1]) {
      s.push().translate(side * 4.4, 0.8, 0.4).rotateZ(side * -0.32).scale(side * 3.5, 1.9, 1.0);
      r.draw('wing', '#a8ecc0', { roughness: 0.24, emissive: 0.44 });
      s.pop();
    }
    s.push().translate(0, -2.4, 1.8).scale(1.8, 1.8, 1.8);
    r.draw('bellDome', '#f5d280', { roughness: 0.18, emissive: 0.48 });
    s.pop();
    s.push().translate(0, -1.0, 0).scale(4.2, 1.2, 4.2);
    r.draw('torus', '#f5dfa2', { roughness: 0.28 });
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
    r.draw('cylinder', '#574369', clothMat);
    s.pop();
    s.push().translate(0, 11, 0).scale(12.5, 22, 12.5);
    r.draw('cone', '#695080', clothMat);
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
      r.draw('sphere', '#3d3645', { roughness: 0.16 });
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
      thanksgiving: '#c89670', christmas: '#caa580', spring: '#c99180',
      dragonboat: '#b8bda9', qixi: '#e3e7e2', lantern: '#e8e2ce',
      midautumn: '#e4e8d6', valentine: '#ece6e2',
    };
    const furCol = furMap[festivalId] || '#dfd2b6';
    s.push().scale(17.2, 16.2, 16.2);
    r.draw('sphere', furCol, furMat);
    s.pop();
    if (festivalId === 'qixi') {
      s.push().translate(0, 4.5, -1.2).scale(17.6, 12.8, 16.5);
      r.draw('sphere', '#4b4e6b', furMat);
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
      r.draw('sphere', '#353442', { roughness: 0.16 });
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
      r.draw('arch', '#6b5054', { roughness: 0.4 });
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
      r.draw('cone', '#b8c286', clothMat);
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

/**
 * Draw 3D Story Friends (绒绒 Moth, 归先生 Keeper, 蓝页 Library Whale)
 * with antennae flutter, gentleman's nod & starlight whale spout.
 */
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

  if (view.motif === 'whale') {
    const bob = reducedMotion ? 0 : Math.sin(t * 1.6) * 2.6;
    const swim = reducedMotion ? 0 : Math.sin(t * 2.4) * 0.12;
    s.push().translate(0, 38 + bob, 0).rotateY(clamp(lookDx / 220, -1, 1) * 0.28 - 0.18 + finite(yawOffset, 0) * 0.5).rotateZ(swim * 0.35);

    s.push().translate(0, -2, 0).rotateX(Math.PI * 0.46).rotateZ(reducedMotion ? 0.2 : t * 0.45).scale(36.5, 24.5, 2.2);
    r.draw('ringedDisc', '#9ce8dc', { alpha: 0.42, emissive: 0.78, aniso: 0.95, depthWrite: false });
    s.pop();
    s.push().scale(28.5, 16.8, 17.8);
    r.draw('sphere', '#689db8', { roughness: 0.42, subsurface: 0.42, rim: 0.50, rimColor: '#d2f5ef' });
    s.pop();
    // Luminous Constellation Star-Freckles along Blue-Page's flanks
    for (const side of [-1, 1]) {
      for (const [fx, fy, fz, fs] of [[-8.5, 4.5, 15.8, 1.15], [1.2, 6.2, 15.2, 0.95], [9.8, 3.2, 13.5, 1.25]]) {
        s.push().translate(fx, fy, side * fz).scale(fs);
        r.draw('lowSphere', fx > 0 ? '#ffeaa8' : '#cbfcf2', { emissive: 0.88, roughness: 0.15 });
        s.pop();
      }
    }
    s.push().translate(-2, -4.5, 2.5).scale(22.2, 11.2, 14.6);
    r.draw('sphere', '#e7efe0', { roughness: 0.54, subsurface: 0.32 });
    s.pop();
    draw3DSegment(r, [20, 1, 0], [36, 4 + Math.sin(t * 2.4) * 4, 0], 7.5, '#5286a4', { roughness: 0.44 }, 'hairLock');
    for (const side of [-1, 1]) {
      const flukeY = 5 + Math.sin(t * 2.4) * 4;
      s.push().translate(37, flukeY, side * 7.5).rotateY(side * 0.35).rotateZ(0.3).scale(8.8, 2.2, 6.4);
      r.draw('wing', '#8bc2d4', { roughness: 0.40, rim: 0.48 });
      s.pop();
      s.push().translate(40.5, flukeY - 1.2, side * 9.8).scale(1.45, 1.15, 1.45);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.62 });
      s.pop();
      s.push().translate(40.5, flukeY + 0.2, side * 9.8).rotateZ(Math.PI * 0.5).scale(1.55, 1.55, 0.6);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.68 });
      s.pop();
      s.push().translate(-4, -9, side * 14).rotateX(side * (0.55 + swim)).scale(9.8, 2.2, 5.4);
      r.draw('wing', '#7bb3c9', { roughness: 0.44 });
      s.pop();
      s.push().translate(-4, -10.4, side * 17.8).scale(1.25, 1.0, 1.25);
      r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.60 });
      s.pop();
      s.push().translate(-4, -9.2, side * 17.8).rotateZ(Math.PI * 0.5).scale(1.35, 1.35, 0.55);
      r.draw('crescent3d', '#ffe8a4', { roughness: 0.16, emissive: 0.66 });
      s.pop();
      if ((view.near || open) && !reducedMotion) {
        s.push().translate(6, -10, side * 16.5).rotateZ(-Math.PI * 0.46).rotateY(t * 2.4 * side).scale(1.6, 9.5, 1.6);
        r.draw('twistedRibbon', '#9ef6ea', { alpha: 0.56, emissive: 0.88, doubleSided: true, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(-16.5, 13.2, 0).scale(2.6, 1.9, 2.6);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: view.near || open ? 0.66 : 0.32 });
    s.pop();
    for (const wSide of [-1, 1]) {
      s.push().translate(-16.5, 14.8, wSide * 4.2).rotateX(wSide * 0.28).scale(2.8, 1.5, 1.2);
      r.draw('wing', '#e8fcf8', { roughness: 0.20, emissive: view.near || open ? 0.72 : 0.36 });
      s.pop();
    }
    s.push().translate(-16.5, 14.5, 0).rotateZ(Math.PI * 0.5).scale(3.4, 3.4, 1.2);
    r.draw('crescent3d', '#ffe6a2', { roughness: 0.16, emissive: view.near || open ? 0.78 : 0.36 });
    s.pop();
    s.push().translate(-16.5, 16.8, 0).rotateY(reducedMotion ? 0.2 : t * 1.8).scale(1.85);
    r.draw('star3d', '#fff6dc', { emissive: view.near || open ? 0.94 : 0.52 });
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
      r.draw('twistedRibbon', '#aef6ea', { alpha: 0.66, emissive: 0.88, aniso: 0.95, depthWrite: false });
      s.pop();
      for (let sp = 0; sp < 3; sp++) {
        const u = ((t * 1.1 + sp * 0.33) % 1);
        const arcX = -10 + (sp - 1) * 6 * u;
        const arcY = 17 + u * 22;
        s.push().translate(arcX, arcY, 0).scale((1 - u * 0.45) * 2.4);
        r.draw(sp === 1 ? 'star3d' : 'lowSphere', '#bdf8ee', { alpha: (1 - u) * 0.85, emissive: 0.9, depthWrite: false });
        s.pop();
      }
    }
    s.push().translate(0, 27 + lift * 0.8, 2).rotateX(0.35).rotateY(reducedMotion ? 0 : Math.sin(t * 1.2) * 0.18);
    for (const side of [-1, 1]) {
      const flap = open ? 0.22 : 0.34;
      s.push().translate(side * 8.2, 0, 0).rotateZ(side * -flap);
      s.push().scale(16, 2.0, 12);
      r.draw('box', '#6e5e82', { roughness: 0.5 });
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
      for (const tSide of [-1, 1]) {
        s.push().translate(tSide * 6.8, 10.2, 0).rotateZ(tSide * -0.26).scale(tSide * 4.2, 2.1, 1.1);
        r.draw('wing', '#dffaf4', { roughness: 0.20, emissive: 0.78 });
        s.pop();
      }
    }
    if (open) {
      for (const rSide of [-1, 1]) {
        const rOrb = reducedMotion ? (rSide * 0.8) : (t * 2.2 + (rSide < 0 ? 0 : Math.PI));
        s.push().translate(Math.cos(rOrb) * 8.5, 7.5 + Math.sin(rOrb * 2) * 1.8, Math.sin(rOrb) * 5.2).rotateY(rOrb).scale(1.4, 4.2, 1.1);
        r.draw('twistedRibbon', rSide < 0 ? '#9ef5e2' : '#ffe6a2', { alpha: 0.84, emissive: 0.90, aniso: 0.92, depthWrite: false });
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
      r.draw('wing', theatre ? '#dfd0e6' : '#ebd7b9', { roughness: 0.40, subsurface: 0.52, rim: 0.58, rimColor: '#fff2d6' });
      s.pop();
      // Luminous Moth Wing Lunar Eyespot & Shimmering Wing-Scale Dust Motes
      s.push().translate(side * 13.5, 10.5, -0.2).scale(3.4, 4.2, 1.1);
      r.draw('lowSphere', '#6e527c', { roughness: 0.38 });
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
      r.draw('wing', theatre ? '#c4b0d1' : '#d8bfa4', { roughness: 0.44, subsurface: 0.48 });
      s.pop();
      const dustDrift = reducedMotion ? 0.4 : ((t * 0.65 + (side < 0 ? 0.2 : 0.7)) % 1);
      s.push().translate(side * (16 + dustDrift * 6), 4 - dustDrift * 14, -4.5).scale((1 - dustDrift * 0.45) * (open ? 1.85 : 1.35));
      r.draw('star3d', theatre ? '#f2dcff' : '#ffe9b0', { alpha: (1 - dustDrift * 0.6) * 0.82, emissive: 0.92, depthWrite: false });
      s.pop();
      s.pop();
    }

    for (const side of [-1, 1]) {
      draw3DSegment(r, [side * 5, 14, 0], [side * 5.5, 2, 0], 2.9, '#cbbdae', { roughness: 0.6 });
      s.push().translate(side * 5.8, 2, 2).scale(5.2, 3.6, 8.2);
      r.draw('softBox', '#69586e', { roughness: 0.55 });
      s.pop();
    }

    s.push().translate(0, 29, 0).scale(13.8, 36, 11.2);
    r.draw('coat', theatre ? '#9c86b3' : '#8d799c', { roughness: 0.56, subsurface: 0.24, rim: 0.42 });
    s.pop();
    s.push().translate(0, 47.5, 1.2).rotateX(0.12).scale(12.4, 5.8, 11.6);
    r.draw('torus', '#f6ead2', { roughness: 0.64, subsurface: 0.48 });
    s.pop();
    s.push().translate(0, 42.6, 10.8).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 1.1);
    r.draw('crescent3d', '#f2cf88', { roughness: 0.18, emissive: 0.46 });
    s.pop();
    s.push().translate(0, 40.4, 11.2).scale(2.1, 1.9, 2.1);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: view.near || open ? 0.64 : 0.36 });
    s.pop();
    for (const cSide of [-1, 1]) {
      s.push().translate(cSide * 4.2, 43.2, 10.9).rotateZ(cSide * -0.26).scale(cSide * 2.9, 1.5, 0.9);
      r.draw('wing', '#fff6de', { roughness: 0.20, emissive: view.near || open ? 0.68 : 0.38 });
      s.pop();
    }
    if (view.near || open) {
      s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 0.85).scale(19.5, 19.5, 1.4);
      r.draw('ringedDisc', theatre ? '#e5c8ff' : '#ffe8a8', { alpha: 0.36, emissive: 0.86, doubleSided: true, depthWrite: false });
      s.pop();
      if (!reducedMotion) {
        for (const side of [-1, 1]) {
          s.push().translate(side * 16.5, 31 + Math.sin(t * 2.5 + side) * 3, -5).rotateY(t * 2.1 * side).scale(2.0, 11.2, 2.0);
          r.draw('twistedRibbon', theatre ? '#e5c8ff' : '#ffe8a8', { alpha: 0.52, emissive: 0.88, doubleSided: true, depthWrite: false });
          s.pop();
        }
      }
    }

    s.push().translate(0, 63, 1.5).rotateZ(nod);
    s.push().scale(14.8, 15.8, 14.2);
    r.draw('sphere', '#f4e1c1', { roughness: 0.50, subsurface: 0.56 });
    s.pop();
    // Vintage Stationmaster / Theatre Usher Cap with Golden Winged-Star Badge
    s.push().translate(0, 14.2, 0.6).rotateX(-0.12);
    s.push().scale(10.8, 4.6, 10.6);
    r.draw('cylinder', theatre ? '#6c5280' : '#4a5f68', { roughness: 0.44, rim: 0.42 });
    s.pop();
    s.push().translate(0, -1.8, 5.6).rotateX(0.18).scale(11.6, 1.2, 5.8);
    r.draw('softBox', '#2e3c46', { roughness: 0.34 });
    s.pop();
    s.push().translate(0, 5.2, 0).rotateY(reducedMotion ? 0.2 : t * 1.8).scale(1.65);
    r.draw('star3d', '#fff4be', { emissive: 0.88 });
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
      r.draw('sphere', '#453852', { roughness: 0.14 });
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
        r.draw('softBox', i === 1 ? '#f6e4c2' : '#dec6dc', { roughness: 0.36, emissive: open ? 0.22 : 0.04 });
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

  // --- 3D 归先生 (Mr. Gui) ---
  const guiNod = (view.near || view.talking) && !reducedMotion ? Math.sin(t * 2.2) * 0.06 + 0.05 : 0;
  s.push().translate(0, breathe, 0).rotateY(yaw);
  for (const side of [-1, 1]) {
    s.push().translate(side * 6.5, 2.4, 2).scale(5.4, 3.8, 9.0);
    r.draw('softBox', '#334a46', { roughness: 0.6 });
    s.pop();
  }
  s.push().translate(0, 28.5, 0).scale(16.2, 41, 12.6);
  r.draw('coat', '#4b6670', { roughness: 0.60, subsurface: 0.18, rim: 0.40 });
  s.pop();
  // Folded cream silk handkerchief + Brass Olive-Star Lapel Pin in Mr. Gui's breast pocket
  s.push().translate(-5.6, 39.8, 10.6).rotateZ(0.22).scale(2.8, 3.6, 1.2);
  r.draw('cone', '#f6efe0', { roughness: 0.42 });
  s.pop();
  s.push().translate(-5.2, 40.8, 11.3).rotateZ(Math.PI * 0.5).scale(1.85, 1.85, 0.7);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: view.near ? 0.68 : 0.32 });
  s.pop();
  s.push().translate(-5.2, 39.2, 11.4).scale(1.1, 0.9, 1.1);
  r.draw('bellDome', '#f5d284', { roughness: 0.18, emissive: view.near ? 0.62 : 0.30 });
  s.pop();
  for (const lSide of [-1, 1]) {
    s.push().translate(-5.2 + lSide * 2.1, 41.9, 11.3).rotateZ(lSide * -0.26).scale(lSide * 1.75, 0.9, 0.65);
    r.draw('wing', '#fff6de', { roughness: 0.22, emissive: view.near ? 0.64 : 0.30 });
    s.pop();
  }
  s.push().translate(-5.2, 41.8, 11.4).scale(1.45);
  r.draw('star3d', '#ffe294', { roughness: 0.18, emissive: view.near ? 0.72 : 0.34 });
  s.pop();
  s.push().translate(0, 47.5, 1.2).scale(12.4, 4.4, 11.2);
  r.draw('torus', '#9baaa3', { roughness: 0.50 });
  s.pop();

  s.push().translate(0, 64, 1.2).rotateX(guiNod);
  s.push().translate(0, 2, -2.5).scale(16.5, 17.5, 16.0);
  r.draw('sphere', '#354b56', { roughness: 0.64 });
  s.pop();
  s.push().scale(13.6, 15.2, 13.4);
  r.draw('head', '#ead8b8', { roughness: 0.46, subsurface: 0.38 });
  s.pop();
  for (const hx of [-8, -2.5, 3.5, 8.5]) {
    draw3DSegment(r, [hx, 13.5, 7.5], [hx * 1.1, 5.5, 12.2], 3.2, '#cfd4cb', { roughness: 0.40, aniso: 0.6 }, 'hairLock');
  }
  for (const side of [-1, 1]) {
    s.push().translate(side * 5.6, 0.8, 12.2).rotateY(side * 0.2);
    s.push().scale(2.6, 3.2, 1.5);
    r.draw('sphere', '#3b464d', { roughness: 0.18 });
    s.pop();
    s.push().translate(0, 0.4, 1.2).scale(1.2, 1.5, 0.7);
    r.draw('lowSphere', '#e8d49e', { emissive: 0.68 });
    s.pop();
    s.pop();
  }
  s.push().translate(5.8, 0.8, 13.6).rotateX(Math.PI / 2).scale(6.2, 6.2, 6.2);
  r.draw('thinTorus', '#ecd69f', { roughness: 0.16, emissive: view.near ? 0.45 : 0.22 });
  s.pop();
  draw3DSegment(r, [8.6, -1.2, 13.0], [7.2, -14.5, 10.2], 0.42, '#ecd69f', { roughness: 0.2, emissive: 0.24 });
  s.pop();
  // Gentleman's glinting brass waistcoat watch-chain arc + swinging Horologist Fob Seal + Floating Chrono-Escapement
  s.push().translate(4.2, 34.5, 11.4).rotateZ(-0.28).scale(6.8, 3.8, 1.8);
  r.draw('thinTorus', '#e8cf94', { roughness: 0.18, emissive: 0.28 });
  s.pop();
  s.push().translate(7.4, 30.8, 11.9).rotateZ(reducedMotion ? 0 : Math.sin(t * 2.2) * 0.16);
  s.push().scale(2.1, 2.1, 0.75);
  r.draw('ringedDisc', '#f6dc9c', { roughness: 0.16, emissive: 0.38, aniso: 0.82 });
  s.pop();
  s.push().scale(2.55, 2.55, 0.65);
  r.draw('thinTorus', '#ffe8a4', { roughness: 0.16, emissive: 0.62 });
  s.pop();
  s.push().translate(0, 2.2, 0.2).rotateZ(Math.PI * 0.5).scale(1.8, 1.8, 0.7);
  r.draw('crescent3d', '#ffe69c', { roughness: 0.18, emissive: 0.64 });
  s.pop();
  s.push().translate(0, -2.1, 0.2).scale(1.4, 1.2, 1.4);
  r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.52 });
  s.pop();
  s.push().translate(0, -3.5, 0.25).scale(1.05);
  r.draw('star3d', '#fff6dc', { emissive: 0.86 });
  s.pop();
  s.pop();
  if (view.near || view.talking || open) {
    for (const kSide of [-1, 1]) {
      s.push().translate(kSide * 12.2, 48.8, 4.2).scale(1.25);
      r.draw('star3d', '#ffe8a2', { emissive: 0.88 });
      s.pop();
    }
    s.push().translate(0, 1.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : -t * 0.72).scale(20.5, 20.5, 1.4);
    r.draw('ringedDisc', '#f4dc9e', { alpha: 0.36, emissive: 0.84, aniso: 0.94, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-15.5, 56, -6.5).rotateZ(reducedMotion ? -0.25 : -t * 1.1).scale(9.2, 9.2, 1.2);
    r.draw('ringedDisc', '#aef2de', { alpha: 0.44, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().translate(-15.5, 56, -6.5).rotateZ(reducedMotion ? 0.3 : t * 0.85).scale(7.2, 7.2, 1.8);
    r.draw('gear3d', '#edd292', { alpha: 0.78, roughness: 0.20, emissive: 0.52, depthWrite: false });
    s.pop();
    s.push().translate(-15.5, 56, -5.2).scale(1.9, 1.7, 1.9);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: 0.64 });
    s.pop();
    s.push().translate(-15.5, 64.2, -6.0).rotateZ(Math.PI * 0.5).scale(2.6, 2.6, 0.9);
    r.draw('crescent3d', '#ffe8a4', { roughness: 0.18, emissive: 0.72 });
    s.pop();
  }

  const handY = 29 + lift;
  for (const side of [-1, 1]) {
    draw3DSegment(r, [side * 13, 43, 0], [side * 10, handY, 12], 3.2, '#5c767c', { roughness: 0.56 });
    s.push().translate(side * 9.5, handY, 12.5).scale(2.8);
    r.draw('lowSphere', '#e8d7b6', { roughness: 0.46 });
    s.pop();
  }
  if (view.prop === 'greenhouse-can') {
    s.push().translate(0, handY - 1, 14.8).rotateZ(open ? 0.18 : 0);
    s.push().translate(0, -8.2, 0).rotateX(Math.PI * 0.5).rotateZ(reducedMotion ? 0.2 : t * 1.2).scale(12.5, 12.5, 1.1);
    r.draw('ringedDisc', '#a8f4c8', { alpha: 0.42, emissive: 0.86, doubleSided: true, depthWrite: false });
    s.pop();
    s.push().scale(11.5, 14.5, 11.5);
    r.draw('cylinder', '#8fae96', { roughness: 0.34, rim: 0.42 });
    s.pop();
    s.push().translate(0, 7.6, 0).scale(8.2, 4.6, 2.2);
    r.draw('torus', '#d9be88', { roughness: 0.22 });
    s.pop();
    for (const gSide of [-1, 1]) {
      s.push().translate(gSide * 9.2, 6.4, 2.5).rotateZ(gSide * -0.28).scale(gSide * 3.4, 1.7, 1.0);
      r.draw('wing', '#b8f2d4', { roughness: 0.24, emissive: open || view.near ? 0.62 : 0.32 });
      s.pop();
    }
    draw3DSegment(r, [-8, 0, 2], [-19, 8, 3], 2.2, '#9cb8a0', { roughness: 0.34 });
    s.push().translate(-19.5, 8.5, 3).rotateZ(0.6).scale(3.4, 2.2, 3.4);
    r.draw('taperCyl', '#e4cf9c', { roughness: 0.20 });
    s.pop();
    s.push().translate(-19.5, 6.6, 3.2).scale(1.25, 1.0, 1.25);
    r.draw('bellDome', '#f6d588', { roughness: 0.18, emissive: open || view.near ? 0.68 : 0.34 });
    s.pop();
    s.push().translate(-20.6, 9.8, 3).rotateZ(Math.PI * 0.5).scale(2.1, 2.1, 0.85);
    r.draw('crescent3d', '#ffe8a2', { roughness: 0.18, emissive: open || view.near ? 0.68 : 0.32 });
    s.pop();
    if (open || view.near) {
      s.push().translate(-22.5, 11.2 + Math.sin(t * 3.4) * 2.2, 3.2).scale(1.45);
      r.draw('lowSphere', '#b8fae2', { emissive: 0.88, depthWrite: false });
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
    draw3DSegment(r, [0, 0, 2.55], [0, 4.4, 2.6], 0.55, '#4b4352', { roughness: 0.3 });
    draw3DSegment(r, [0, 0, 2.55], [3.4, -1.8, 2.6], 0.62, '#8c5a62', { roughness: 0.3 });
    s.pop();
  }

  s.pop();
  s.pop();
}

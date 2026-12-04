import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  MatrixStack,
  buildWorldAlignedViewProj,
  buildArenaOrbitViewProj,
  buildShowcaseViewProj,
  projectWorldToViewport,
  mat3NormalFromMat4,
  parseHexColor,
  mixRgb,
  createDioramaRenderer,
} from '../dist/webgl-3d-core.js';
import {
  draw3DAshi,
  draw3DShiguang,
  draw3DCompanionCat,
  draw3DStoryNPC,
  draw3DFestivalNPC,
  draw3DCapDiorama,
} from '../dist/dream-3d-characters.js';
import { draw3DChapterArchitecture } from '../dist/dream-3d-architecture.js';
import { DREAM_LEVELS } from '../dist/dream-levels.js';
import {
  attachDream3DStage,
  draw3DPlatform,
  draw3DMushroom,
  draw3DPlateAndSemaphore,
  draw3DCheckpoint,
  draw3DLantern,
  draw3DFestivalGift,
  draw3DMemory,
  draw3DHazard,
  draw3DPitWarnings,
  drawCute2DHazard,
  draw3DExitPortal,
  draw3DWindCurrents,
  draw3DTrailSignposts,
  draw3DVeil,
  draw3DSpiritTether,
  draw3DStoryTableauxAccents,
} from '../dist/dream-3d-stage.js';
import {
  draw3DSurvivorHero,
  draw3DArenaEnemy,
  draw3DArenaEnemyShot,
  draw3DAstralShrine,
  draw3DMeteorPod,
  draw3DStarMewPet,
  draw3DCosmicSpaceProps,
  attachArena3DStage,
} from '../dist/arena-3d-stage.js';
import { ArenaGame } from '../dist/engine.js';

function createMockRenderer() {
  const calls = [];
  const shadows = [];
  const halos = [];
  const stack = new MatrixStack(48);
  return {
    calls,
    shadows,
    halos,
    stack,
    viewProj: new Float32Array(16),
    eyePos: new Float32Array([0, 0, 760]),
    canvas: { width: 1280, height: 720 },
    isLost: () => false,
    resize(w, h) { this.canvas.width = w; this.canvas.height = h; },
    clearLights() {},
    addPointLight() {},
    beginFrame() { stack.reset(); return true; },
    draw(meshName, color, opts = {}) {
      calls.push({ meshName, color, opts, matrix: Float32Array.from(stack.current) });
    },
    drawShadow(x, y, z, rx, rz, alpha) {
      shadows.push({ x, y, z, rx, rz, alpha });
    },
    drawHalo(x, y, z, rx, ry, color, alpha) {
      halos.push({ x, y, z, rx, ry, color, alpha });
    },
  };
}

function createMockEventCanvas() {
  const listeners = new Map();
  return {
    width: 1280,
    height: 720,
    style: {},
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    setPointerCapture() {},
    releasePointerCapture() {},
    emit(type, payload = {}) {
      for (const fn of listeners.get(type) || []) {
        fn({ type, preventDefault() {}, ...payload });
      }
    },
  };
}

function projectPoint(vp, x, y, z) {
  const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
  const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
  return [cx / cw, cy / cw, cw];
}

test('buildWorldAlignedViewProj supports 1:1 Z=0 lock, vertical 3D scenePitch tumble, horizontal 3D sceneYaw rotation & projectWorldToViewport', () => {
  const vp = new Float32Array(16);
  const eye = new Float32Array(3);

  for (const yawBias of [-280, 0, 280]) {
    for (const pitchBias of [-20, 24, 78]) {
      buildWorldAlignedViewProj(vp, eye, {
        left: 120,
        top: -40,
        width: 1280,
        height: 720,
        camDist: 760,
        yawBias,
        pitchBias,
      });

      const [tlX, tlY] = projectPoint(vp, 120, 40, 0);
      assert.ok(Math.abs(tlX - (-1)) < 1e-5, 'Z=0 top-left X must stay locked 1:1 at rest');
      assert.ok(Math.abs(tlY - 1) < 1e-5, 'Z=0 top-left Y must stay locked 1:1 at rest');

      const [cX, cY] = projectPoint(vp, 760, -320, 0);
      assert.ok(Math.abs(cX) < 1e-5);
      assert.ok(Math.abs(cY) < 1e-5);
    }
  }

  // Horizontal 3D stage rotation (sceneYaw > 0, mouse drag right) moves foreground Z>0 right and far Z<0 left
  const vpRotRight = new Float32Array(16);
  buildWorldAlignedViewProj(vpRotRight, eye, {
    left: 0,
    top: 0,
    width: 1280,
    height: 720,
    camDist: 760,
    yawBias: -150,
    pitchBias: 24,
    sceneYaw: 0.52,
    scenePitch: 0,
  });
  const [fgX] = projectPoint(vpRotRight, 640, -360, 80);
  const [bgX] = projectPoint(vpRotRight, 640, -360, -240);
  assert.ok(fgX > 0 && bgX < 0, 'Dragging right (sceneYaw > 0) must rotate foreground right and far background left');
  // Eye itself has clipW === 0 in perspective projection (verifies exact inverse eyeOut reconstruction)
  const [, , eyeClipW] = projectPoint(vpRotRight, eye[0], eye[1], eye[2]);
  assert.ok(Math.abs(eyeClipW) < 1e-3, 'World-space eyeOut must match exact analytical camera origin under 3D rotation');

  // Vertical 3D stage tumble (scenePitch > 0 vs scenePitch < 0) tumbles top (+Y) along depth & vertical screen axis
  const vpTumbleOver = new Float32Array(16);
  const vpTumbleUnder = new Float32Array(16);
  buildWorldAlignedViewProj(vpTumbleOver, eye, {
    left: 0,
    top: 0,
    width: 1280,
    height: 720,
    camDist: 760,
    yawBias: 0,
    pitchBias: -80,
    sceneYaw: 0,
    scenePitch: 0.55,
  });
  buildWorldAlignedViewProj(vpTumbleUnder, eye, {
    left: 0,
    top: 0,
    width: 1280,
    height: 720,
    camDist: 760,
    yawBias: 0,
    pitchBias: 120,
    sceneYaw: 0,
    scenePitch: -0.55,
  });
  const [, overY, overW] = projectPoint(vpTumbleOver, 640, -240, 0);
  const [, underY, underW] = projectPoint(vpTumbleUnder, 640, -240, 0);
  assert.notEqual(Math.round(overY * 1000), Math.round(underY * 1000), 'Wheel vertical tumble must pitch world points vertically');
  assert.ok(overW < underW, 'Positive scenePitch must roll upper (+Y) structures closer (+Z) toward viewer');

  const pt = projectWorldToViewport(vpTumbleOver, 640, 360, 0, 1280, 720, 0, 0);
  assert.ok(Array.isArray(pt) && Math.abs(pt[0] - 640) < 1e-3 && Math.abs(pt[1] - 360) < 1e-3, 'Pivot (cx, cy, 0) stays anchored');

  buildShowcaseViewProj(vp, eye, { aspect: 1.5, fovY: 0.72, eye: [0, 30, 120], target: [0, 20, 0] });
  assert.ok(vp.every(Number.isFinite));
});

test('3D Ashi, Shiguang & Arena Heroes/Monsters genuinely face their forward travel / pursuit directions', () => {
  const r = createMockRenderer();

  // 1. Ashi moving right (face = 1, yaw = +1.48): head nose (+Z column m[8..10]) points along +X, backpack sits behind (-X)
  draw3DAshi(r, {
    body: { x: 300, y: 520, vx: 180, vy: 0, walk: 1.2, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0.04, lift: 0 },
    motion: { speed: 1, phase: 1.2, rise: 0, fall: 0, landing: 0 },
    faceView: { kind: 'neutral', blink: 1, lookX: 0.4, lookY: 0, light: '#f4d599' },
    dress: { coat: '#3d6f9d', shirt: '#f0dfbe', scarf: '#d4826a', pack: '#8c6648', trim: '#e8c488' },
    outfit: 'auto',
    capScene: { motif: 'station', accent: '#f5d491', sky: '#a2ead9' },
    capOpen: 0.85,
    time: 1.5,
    reducedMotion: false,
    yaw: 1.48,
  });
  const rightHead = r.calls.find(c => c.meshName === 'head');
  assert.ok(rightHead && rightHead.matrix[8] > 0.92, `Ashi moving right must face +X (got noseX=${rightHead?.matrix[8]})`);

  // 2. Ashi moving left (face = -1, yaw = -1.48): head nose (+Z column) points along -X
  r.calls.length = 0;
  draw3DAshi(r, {
    body: { x: 300, y: 520, vx: -180, vy: 0, walk: 1.2, grounded: true, face: -1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: -0.04, lift: 0 },
    motion: { speed: 1, phase: 1.2, rise: 0, fall: 0, landing: 0 },
    faceView: { kind: 'neutral', blink: 1, lookX: -0.4, lookY: 0, light: '#f4d599' },
    dress: { coat: '#3d6f9d', shirt: '#f0dfbe', scarf: '#d4826a', pack: '#8c6648', trim: '#e8c488' },
    outfit: 'auto',
    capScene: null,
    capOpen: 0,
    time: 1.5,
    reducedMotion: false,
    yaw: -1.48,
  });
  const leftHead = r.calls.find(c => c.meshName === 'head');
  assert.ok(leftHead && leftHead.matrix[8] < -0.92, `Ashi moving left must face -X (got noseX=${leftHead?.matrix[8]})`);

  // 3. Shiguang flying right vs flying left
  r.calls.length = 0;
  draw3DShiguang(r, {
    soul: { x: 320, y: 440, vx: 150, vy: -90, pose: 'free', layer: 'world', scale: 1, alpha: 1 },
    game: { body: { x: 240, y: 520, face: 1 }, level: { theme: { spirit: '#a2ead9', light: '#ffe09a' } } },
    time: 1.2,
    reducedMotion: false,
  });
  const soulRightHead = r.calls.find(c => c.meshName === 'head');
  assert.ok(soulRightHead && soulRightHead.matrix[8] > 0.80, 'Shiguang flying right must orient nose along +X');

  r.calls.length = 0;
  draw3DShiguang(r, {
    soul: { x: 200, y: 440, vx: -150, vy: 80, pose: 'free', layer: 'world', scale: 1, alpha: 1 },
    game: { body: { x: 240, y: 520, face: -1 }, level: { theme: { spirit: '#a2ead9', light: '#ffe09a' } } },
    time: 1.2,
    reducedMotion: false,
  });
  const soulLeftHead = r.calls.find(c => c.meshName === 'head');
  assert.ok(soulLeftHead && soulLeftHead.matrix[8] < -0.80, 'Shiguang flying left must orient nose along -X');

  // 4. Arena 360° Hero & Monster forward headings: Right (+pi/2), Left (-pi/2), Down (0), Up (pi)
  const dirs = [
    { dx: 1, dy: 0, check: m => m[8] > 0.9 },
    { dx: -1, dy: 0, check: m => m[8] < -0.9 },
    { dx: 0, dy: 1, check: m => m[10] > 0.85 },
    { dx: 0, dy: -1, check: m => m[10] < -0.85 },
  ];
  for (const { dx, dy, check } of dirs) {
    const heading = Math.atan2(dx, dy);
    r.calls.length = 0;
    draw3DSurvivorHero(r, { variant: 'bone', walking: true, headingYaw: heading });
    const hHead = r.calls.find(c => c.meshName === 'head');
    assert.ok(hHead && check(hHead.matrix), `Arena hero heading (${dx}, ${dy}) must point nose forward`);

    r.calls.length = 0;
    draw3DArenaEnemy(r, { kind: 'boss', boss: true, stage: 1, r: 24, age: 0 }, 0, true, heading);
    const bHead = r.calls.find(c => c.meshName === 'head');
    assert.ok(bHead && check(bHead.matrix), `Arena boss heading (${dx}, ${dy}) must point nose toward target`);
  }
});

test('attachDream3DStage & attachArena3DStage map wheel up/down to vertical 3D tumble and mouse left/right drag to horizontal 3D rotation', () => {
  // 1. DreamGame 3D Stage interaction mapping
  const dreamCanvas = createMockEventCanvas();
  const mockDreamRenderer = createMockRenderer();
  const dreamGame = {
    canvas: dreamCanvas,
    state: 'playing',
    destroyed: false,
    mode: 'story',
    chapterIndex: 0,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0,
    capScene: null,
    form: 'body',
    energy: 100,
    maxEnergy: 100,
    options: { reducedMotion: true },
    body: { x: 220, y: 560, vx: 120, vy: 0, walk: 0.5, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 220, y: 500, vx: 0, vy: 0, alpha: 0 },
    level: DREAM_LEVELS[0],
    movers: [],
    pads: [],
    memories: [],
    lanterns: [],
    hazards: [],
    particles: [],
    pulses: [],
    thoughtFlights: [],
    plateState: new Map(),
    barrierOpen: () => false,
    exitReady: () => false,
    getOutfitId: () => 'auto',
    getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, rig: { openingWorld: { x: 220, y: 500 } } }),
    getSoulPresentation: () => null,
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
    drawArchitecture() {},
    drawVeil() {},
    drawPlatform() {},
    drawMushroom() {},
    drawPlate() {},
    drawCheckpoint() {},
    drawExit() {},
    drawMemory() {},
    drawLantern() {},
    drawHazard() {},
    drawCompanion() {},
    drawCharacter() {},
    drawSoul() {},
    drawForeground() {},
  };

  const dreamCtrl = attachDream3DStage(dreamGame, { renderer: mockDreamRenderer });
  assert.ok(dreamCtrl);

  // Wheel down -> vertical tumble ONLY (azimuth must stay 0)
  dreamCanvas.emit('wheel', { deltaY: 120, deltaX: 0 });
  dreamCanvas.emit('wheel', { deltaY: 120, deltaX: 0 });
  assert.ok(dreamCtrl.getViewAngles().tumble > 0.45, 'Wheel scroll down must increase vertical 3D tumble');
  assert.equal(dreamCtrl.getViewAngles().azimuth, 0, 'Wheel scroll must NOT rotate horizontal azimuth');

  // Touch drag ignored (protects mobile touch controls)
  dreamCanvas.emit('pointerdown', { pointerType: 'touch', button: 0, clientX: 200, pointerId: 2 });
  dreamCanvas.emit('pointermove', { pointerType: 'touch', clientX: 360, pointerId: 2 });
  dreamCanvas.emit('pointerup', { pointerType: 'touch', pointerId: 2 });
  assert.equal(dreamCtrl.getViewAngles().azimuth, 0, 'Touch pointer must not hijack 3D mouse drag');

  // Mouse horizontal drag -> horizontal scene rotation ONLY (tumble stays unchanged)
  const savedTumble = dreamCtrl.getViewAngles().tumble;
  dreamCanvas.emit('pointerdown', { pointerType: 'mouse', button: 0, clientX: 200, pointerId: 1 });
  dreamCanvas.emit('pointermove', { pointerType: 'mouse', clientX: 330, pointerId: 1 });
  dreamCanvas.emit('pointerup', { pointerType: 'mouse', pointerId: 1 });
  assert.ok(dreamCtrl.getViewAngles().azimuth > 0.45, 'Mouse horizontal drag right must rotate horizontal azimuth');
  assert.equal(dreamCtrl.getViewAngles().tumble, savedTumble, 'Mouse horizontal drag must keep vertical tumble independent');

  // Verify full 3D pass executes cleanly under combined horizontal rotation + vertical tumble
  const mock2d = {
    save() {}, restore() {}, setTransform() {}, translate() {}, scale() {},
    drawImage() {}, beginPath() {}, roundRect() {}, fill() {}, stroke() {},
    arc() {}, ellipse() {}, fillText() {}, strokeText() {}, measureText: () => ({ width: 120 }),
  };
  dreamGame.update(0.016);
  dreamGame.drawForeground(mock2d, 1280, 720, 1.5);
  assert.equal(mockDreamRenderer.stack.depth, 0, 'Full DreamGame 3D pass must keep MatrixStack balanced');
  assert.ok(mockDreamRenderer.calls.length > 20, 'Full DreamGame 3D pass must emit stage & character meshes');

  // Double-click resets both axes to 0
  dreamCanvas.emit('dblclick', {});
  assert.equal(dreamCtrl.getViewAngles().azimuth, 0);
  assert.equal(dreamCtrl.getViewAngles().tumble, 0);

  // 2. ArenaGame 3D Stage interaction mapping
  const arenaCanvas = createMockEventCanvas();
  const mockArenaRenderer = createMockRenderer();
  const arenaGame = {
    canvas: arenaCanvas,
    state: 'playing',
    destroyed: false,
    reducedMotion: true,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.0,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 0, y: -1 },
    player: { x: 0, y: 0, hp: 80, facing: 1, invincible: 0, dashTime: 0 },
    stats: { maxHp: 100 },
    upgrades: { orbit: 2, shield: 1 },
    shieldCooldown: 0,
    evolutions: new Set(['bone']),
    enemies: [{ x: 120, y: -80, r: 16, hp: 20, maxHp: 30, kind: 'ghost', dead: false, boss: false, age: 1 }],
    gems: [{ x: 40, y: 30, rare: true }],
    hearts: [{ x: -40, y: 20 }],
    shots: [],
    enemyShots: [],
    arcs: [],
    rings: [],
    particles: [],
    labels: [{ x: 10, y: -20, text: '24', color: '#fff', life: 0.5, big: false }],
    ctx: {
      ...mock2d,
      fillRect() {},
      strokeRect() {},
      moveTo() {},
      lineTo() {},
      closePath() {},
      rotate() {},
      createRadialGradient: () => ({ addColorStop() {} }),
    },
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };

  const arenaCtrl = attachArena3DStage(arenaGame, { renderer: mockArenaRenderer });
  assert.ok(arenaCtrl);
  arenaCanvas.emit('wheel', { deltaY: -120 });
  arenaCanvas.emit('wheel', { deltaY: -120 });
  assert.ok(arenaCtrl.getViewAngles().tumble < -0.45, 'Arena wheel scroll up must tumble backward');
  assert.equal(arenaCtrl.getViewAngles().azimuth, 0, 'Arena wheel scroll must not rotate horizontally');

  arenaCanvas.emit('pointerdown', { pointerType: 'mouse', button: 0, clientX: 400, pointerId: 5 });
  arenaCanvas.emit('pointermove', { pointerType: 'mouse', clientX: 270, pointerId: 5 });
  arenaCanvas.emit('pointerup', { pointerType: 'mouse', pointerId: 5 });
  assert.ok(arenaCtrl.getViewAngles().azimuth < -0.45, 'Arena mouse drag left must rotate horizontally left');

  arenaGame.update(0.016);
  arenaGame.render();
  assert.equal(mockArenaRenderer.stack.depth, 0, 'Full ArenaGame 3D pass must keep MatrixStack balanced');
  assert.ok(mockArenaRenderer.calls.length > 20, 'Full ArenaGame 3D pass must emit 3D heroes, enemies & tombstones');

  arenaCanvas.emit('auxclick', { button: 1 });
  assert.equal(arenaCtrl.getViewAngles().azimuth, 0);
  assert.equal(arenaCtrl.getViewAngles().tumble, 0);

  dreamGame.destroy();
  arenaGame.destroy();
});

test('All 6 Story Chapters + Festival Mode build Far, Mid & Near 3D architectural planes with balanced stacks', () => {
  const r = createMockRenderer();
  for (let chapterIndex = 0; chapterIndex < 6; chapterIndex++) {
    r.calls.length = 0;
    const level = DREAM_LEVELS[chapterIndex];
    draw3DChapterArchitecture(
      r,
      {
        mode: 'story',
        chapterIndex,
        camera: 240,
        viewWidth: 1280,
        level,
        lanterns: [{ lit: true }, { lit: false }],
        hazards: [{ frozen: chapterIndex === 4 ? 2.5 : 0 }],
        options: { reducedMotion: false },
      },
      3.2,
      { left: 240, width: 1280, camDist: 760, yawBias: 180, pitchBias: 36 }
    );
    assert.equal(r.stack.depth, 0, `Chapter ${chapterIndex + 1} 3D architecture must keep MatrixStack balanced`);
    const zPositions = r.calls.map(c => c.matrix[14]);
    assert.ok(zPositions.some(z => z < -220), `Chapter ${chapterIndex + 1} must build Far 3D skyline (Z < -220)`);
    assert.ok(zPositions.some(z => z < -70 && z > -180), `Chapter ${chapterIndex + 1} must build Midground 3D arcade (-180 < Z < -70)`);
    assert.ok(zPositions.some(z => z > 50), `Chapter ${chapterIndex + 1} must build Near 3D foreground framing (Z > +50)`);
  }

  r.calls.length = 0;
  draw3DChapterArchitecture(
    r,
    {
      mode: 'festival',
      chapterIndex: 0,
      camera: 100,
      viewWidth: 1280,
      level: DREAM_LEVELS[0],
      lanterns: [],
      hazards: [],
      options: { reducedMotion: true },
    },
    0,
    { left: 100, width: 1280, camDist: 760, yawBias: -140, pitchBias: 24 }
  );
  assert.equal(r.stack.depth, 0, 'Festival 3D architecture must keep MatrixStack balanced');
  assert.ok(r.calls.length >= 8);
});

test('MatrixStack and mat3NormalFromMat4 preserve balanced transforms and valid unit normals', () => {
  const stack = new MatrixStack();
  stack.push().translate(10, -20, 5).rotateY(0.6).scale(2, 3, 4);
  const nMat = new Float32Array(9);
  mat3NormalFromMat4(nMat, stack.current);
  assert.ok(nMat.every(Number.isFinite));
  stack.pop();
  assert.equal(stack.depth, 0);
  assert.deepEqual(parseHexColor('#3d6f9d').map(v => Number(v.toFixed(2))), [0.24, 0.44, 0.62]);
  assert.deepEqual(mixRgb([0, 0, 0], [1, 0.5, 0], 0.5), [0.5, 0.25, 0]);
  assert.equal(createDioramaRenderer(null), null);
});

test('3D Ashi (all 11 outfits + micro-expressions), Shiguang, Moss Cat & Story/Festival NPCs preserve CHARACTER-ART-CONSTRAINTS', () => {
  const r = createMockRenderer();

  draw3DAshi(r, {
    body: { x: 240, y: 520, vx: 0, vy: 0, walk: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0.04, lift: 0, grip: 0, clasp: 0 },
    motion: { speed: 0, phase: 0, rise: 0, fall: 0, landing: 0 },
    faceView: { kind: 'neutral', blink: 1, lookX: 0.4, lookY: -0.2, light: '#f4d599' },
    dress: { coat: '#3d6f9d', shirt: '#f0dfbe', scarf: '#d4826a', pack: '#8c6648', trim: '#e8c488' },
    outfit: 'auto',
    capScene: { motif: 'station', accent: '#f5d491', sky: '#a2ead9' },
    capOpen: 0.9,
    time: 2.5,
    reducedMotion: false,
    yaw: 1.36,
    interaction: { nearFriend: true, nearMystery: true, soulBond: false, cameraGlance: 0.5 },
  });
  assert.equal(r.stack.depth, 0, 'draw3DAshi with friendly wave & curious expression must leave MatrixStack balanced');
  assert.ok(r.calls.some(c => c.meshName === 'head'), 'Ashi must use sculpted natural human head');
  assert.ok(r.calls.filter(c => c.meshName === 'hairLock').length >= 9, 'Ashi must render volumetric chestnut hair locks');
  const expectedBlue = parseHexColor('#3d6f9d');
  assert.ok(
    r.calls.some(c => c.meshName === 'coat' && Array.isArray(c.color) && Math.abs(c.color[0] - expectedBlue[0]) < 1e-4 && Math.abs(c.color[2] - expectedBlue[2]) < 1e-4),
    'Ashi must wear signature blue jacket'
  );

  const outfits = [
    'halloween', 'thanksgiving', 'christmas', 'newyear', 'spring',
    'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn', 'starlight',
  ];
  for (const outfit of outfits) {
    r.calls.length = 0;
    draw3DAshi(r, {
      body: { x: 240, y: 520, vx: 0, vy: 0, walk: 0, grounded: true, face: 1 },
      presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0 },
      motion: { stride: 0, armSwing: 0, headBob: 0, packBounce: 0, coatTail: 0 },
      faceView: { kind: outfit === 'christmas' ? 'joy' : outfit === 'halloween' ? 'tired' : 'neutral', blink: 1, lookX: 0, lookY: 0, light: '#f4d599' },
      dress: { coat: '#3d6f9d', shirt: '#f0dfbe', scarf: '#d4826a', pack: '#8c6648', trim: '#e8c488' },
      outfit,
      capScene: null,
      capOpen: 0,
      time: 1.2,
      reducedMotion: false,
      yaw: 1.36,
    });
    assert.equal(r.stack.depth, 0, `Ashi outfit ${outfit} must leave MatrixStack balanced`);
  }

  r.calls.length = 0;
  draw3DShiguang(r, {
    soul: { x: 265, y: 485, vx: 12, vy: -8, pose: 'free', layer: 'world', scale: 1, alpha: 1 },
    game: {
      body: { x: 240, y: 520, face: 1 },
      companion: { x: 220, y: 520 },
      lanterns: [{ x: 310, y: 470, lit: false }],
      firstTicket: { phase: 'idle' },
      greenhousePlant: { phase: 'idle' },
      level: { theme: { spirit: '#a2ead9', light: '#ffe09a' } },
    },
    time: 2.5,
    reducedMotion: false,
    joyful: true,
    yawOffset: 0,
  });
  assert.equal(r.stack.depth, 0, 'draw3DShiguang with affectionate hover wave must leave MatrixStack balanced');
  assert.ok(r.calls.some(c => c.meshName === 'head'), 'Shiguang must have human head');
  assert.ok(r.calls.some(c => c.meshName === 'coat'), 'Shiguang must wear beige outer coat');
  assert.ok(r.calls.filter(c => c.meshName === 'limb').length >= 4, 'Shiguang must have articulated arms and legs');

  draw3DCompanionCat(r, { x: 180, y: 520, time: 1.4, lookX: 0.5, lookY: -0.3, attention: 0.85, pawWave: true, happy: true, blink: 1, bob: 1, tailBend: 2 }, 1, 0);
  assert.equal(r.stack.depth, 0, 'Moss cat with playful paw-beckon must leave MatrixStack balanced');
  for (const motif of ['moth', 'keeper', 'whale']) {
    draw3DStoryNPC(r, { x: 400, y: 520, motif, chapterIndex: 0, litCount: 1, near: true, talking: true }, 1.5, false, 0);
    assert.equal(r.stack.depth, 0, `NPC ${motif} must leave MatrixStack balanced`);
  }
  for (const festivalId of outfits.filter(o => o !== 'starlight')) {
    draw3DFestivalNPC(r, { x: 420, y: 520, festivalId, near: true, time: 1.5, yawOffset: 0 }, 1.5, false);
    assert.equal(r.stack.depth, 0, `Festival NPC ${festivalId} must leave MatrixStack balanced`);
  }
});

test('All 16 3D Cap-Theatre Dioramas and all 3D Arena Heroes, Monsters & 3-Stage Bosses keep balanced stacks', () => {
  const r = createMockRenderer();
  const motifs = [
    'station', 'sprout', 'moon', 'whale', 'clock', 'dawn',
    'pumpkin', 'table', 'bell', 'firework', 'nian', 'rabbit',
    'heart', 'boat', 'bridge', 'mooncake',
  ];
  for (const motif of motifs) {
    r.calls.length = 0;
    draw3DCapDiorama(r, { motif, accent: '#f5d491', sky: '#a2ead9' }, 1.0, 2.0, false);
    assert.equal(r.stack.depth, 0, `Cap diorama ${motif} must leave MatrixStack balanced`);
    assert.ok(r.calls.length >= 3, `Cap diorama ${motif} must emit 3D miniature meshes`);
  }

  for (const variant of ['bone', 'witch', 'rogue']) {
    draw3DSurvivorHero(r, { variant, time: 1.0, walking: true, facing: 1, headingYaw: 0.8 });
    assert.equal(r.stack.depth, 0, `Survivor hero ${variant} must leave MatrixStack balanced`);
  }

  for (const kind of ['ghost', 'bat', 'slime', 'mage', 'charger']) {
    draw3DArenaEnemy(r, { kind, boss: false, r: 16, age: 1.4, flash: 0, slow: 0.5, telegraph: 0.2 }, 1.4, false, -0.8);
    assert.equal(r.stack.depth, 0, `Arena enemy ${kind} must leave MatrixStack balanced`);
  }

  for (const stage of [1, 2, 3]) {
    r.calls.length = 0;
    draw3DArenaEnemy(r, { kind: 'boss', boss: true, stage, r: 32, age: 2.0, flash: 0, slow: 0, telegraph: 0 }, 2.0, false, 0.8);
    assert.equal(r.stack.depth, 0, `Boss stage ${stage} must leave MatrixStack balanced`);
    assert.ok(r.calls.length >= 6, `Boss stage ${stage} must build multi-part 3D silhouette`);
  }

  assert.equal(attachDream3DStage(null), null);
  assert.equal(attachArena3DStage(null), null);
});

test('3D & 2D Hazards clearly depict unmistakable Skulls and Lit Fuse-Bombs across DreamGame and ArenaGame', () => {
  const r = createMockRenderer();

  // 1. DreamGame Pendulum -> 3D Spiked Skull-Mace (8 spikes + embossed front/back `head` skulls)
  r.calls.length = 0;
  draw3DHazard(r, { kind: 'pendulum', x: 600, y: 260, px: 630, py: 410, r: 22, angle: 0.3, frozen: 0 }, 1.2, false);
  assert.equal(r.stack.depth, 0, 'Pendulum skull-mace must keep MatrixStack balanced');
  assert.ok(r.calls.filter(c => c.meshName === 'head').length >= 2, 'Pendulum must render front & back 3D skull faces');
  assert.ok(r.calls.filter(c => c.meshName === 'cone').length >= 8, 'Pendulum must render ring of conical danger spikes');

  // 2. DreamGame Drifter -> 3D Winged Cartoon Fuse-Bomb (bomb sphere + star3d fuse sparks + skull badge)
  r.calls.length = 0;
  draw3DHazard(r, { kind: 'drifter', px: 520, py: 420, r: 19, frozen: 0 }, 1.6, false);
  assert.equal(r.stack.depth, 0, 'Drifter fuse-bomb must keep MatrixStack balanced');
  assert.ok(r.calls.some(c => c.meshName === 'sphere'), 'Drifter must render round 3D bomb shell');
  assert.ok(r.calls.some(c => c.meshName === 'star3d'), 'Unfrozen bomb must render lit 3D fuse spark');
  assert.ok(r.calls.filter(c => c.meshName === 'head').length >= 2, 'Bomb must carry embossed 3D skull emblems');

  // 3. Bottomless Pit Warning Signposts on chapters with ground gaps (e.g. Chapter 3 Moonlit Theatre)
  r.calls.length = 0;
  draw3DPitWarnings(r, { camera: 400, viewWidth: 1280, level: DREAM_LEVELS[2] }, 1.0, false);
  assert.equal(r.stack.depth, 0, 'Pit skull warning signposts must keep MatrixStack balanced');
  assert.ok(r.calls.some(c => c.meshName === 'head'), 'Abyss pit edges must place 3D skull warning signposts');

  // 4. 2D Fallback cute bomb & skull-mace hazard renderer
  const ops = [];
  const ctx2d = {
    save() { ops.push('save'); },
    restore() { ops.push('restore'); },
    translate() {},
    rotate() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    closePath() {},
    arc() { ops.push('arc'); },
    fill() {},
    stroke() {},
    fillRect() {},
  };
  drawCute2DHazard(ctx2d, { kind: 'pendulum', x: 100, y: 50, px: 120, py: 180, r: 20, angle: 0.2, frozen: 0 }, 1.0, false);
  drawCute2DHazard(ctx2d, { kind: 'drifter', px: 200, py: 180, r: 18, frozen: 0 }, 1.0, false);
  assert.ok(ops.filter(o => o === 'arc').length >= 6, '2D fallback hazard renderer must draw crisp skull & bomb silhouettes');

  // 5. ArenaGame Damaging Enemy Shots -> 3D Fizzing Fuse-Bombs & Boss Horned Skull-Bombs
  r.calls.length = 0;
  draw3DArenaEnemyShot(r, { x: 80, y: -40, r: 6, boss: false }, 1.5, false);
  assert.equal(r.stack.depth, 0);
  assert.ok(r.calls.some(c => c.meshName === 'sphere') && r.calls.some(c => c.meshName === 'star3d'), 'Enemy shot must render as 3D lit fuse-bomb');

  r.calls.length = 0;
  draw3DArenaEnemyShot(r, { x: -60, y: 50, r: 7, boss: true }, 1.5, false);
  assert.equal(r.stack.depth, 0);
  assert.ok(r.calls.some(c => c.meshName === 'head') && r.calls.some(c => c.meshName === 'star3d'), 'Boss shot must render as 3D horned skull-bomb');
});

test('ArenaGame (《再活一局》) eliminates all blue diamonds (`gem`), renders Skulls/Bombs/Mines/TNT for every enemy, and builds 3D Cosmic Space scenery', () => {
  const r = createMockRenderer();

  // 1. Every damaging enemy kind has an unmistakable Skull or Lit-Bomb/Spiked-Mine/TNT silhouette and ZERO `gem` meshes
  const expectedByKind = {
    ghost: calls => calls.some(c => c.meshName === 'head') && calls.filter(c => c.meshName === 'cylinder').length >= 2,
    bat: calls => calls.some(c => c.meshName === 'sphere') && calls.some(c => c.meshName === 'wing') && calls.some(c => c.meshName === 'star3d'),
    slime: calls => calls.some(c => c.meshName === 'sphere') && calls.filter(c => c.meshName === 'cone').length >= 8 && calls.some(c => c.meshName === 'head'),
    mage: calls => calls.filter(c => c.meshName === 'head').length >= 2 && calls.some(c => c.meshName === 'sphere') && calls.some(c => c.meshName === 'star3d'),
    charger: calls => calls.some(c => c.meshName === 'cylinder') && calls.some(c => c.meshName === 'head') && calls.some(c => c.meshName === 'star3d'),
  };
  for (const [kind, check] of Object.entries(expectedByKind)) {
    r.calls.length = 0;
    draw3DArenaEnemy(r, { kind, boss: false, r: 16, age: 1.2, flash: 0, slow: 0.8, telegraph: 0.3 }, 1.2, false, 0);
    assert.equal(r.stack.depth, 0, `${kind} must keep MatrixStack balanced`);
    assert.equal(r.calls.filter(c => c.meshName === 'gem').length, 0, `${kind} (even when slowed) must NEVER emit blue diamond 'gem' meshes`);
    assert.ok(check(r.calls), `${kind} must emit its unmistakable skull/bomb/mine/TNT 3D silhouette`);
  }

  // 2. Full ArenaGame 3D pass: XP drops -> golden `star3d`, heals -> pink `heart3d`, meadow props -> `mushroom` cottages & trees, ZERO `gem`
  const arenaCanvas = createMockEventCanvas();
  const mockArena = createMockRenderer();
  const mock2d = {
    save() {}, restore() {}, setTransform() {}, translate() {}, scale() {}, rotate() {},
    drawImage() {}, beginPath() {}, roundRect() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
    moveTo() {}, lineTo() {}, closePath() {}, arc() {}, ellipse() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 120 }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const game = {
    canvas: arenaCanvas,
    state: 'playing',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.4,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 70, facing: 1, invincible: 0, dashTime: 0 },
    stats: { maxHp: 85 },
    upgrades: { orbit: 2, shield: 1 },
    shieldCooldown: 0,
    evolutions: new Set(['orbit']),
    enemies: [
      { x: 90, y: -60, r: 13, hp: 18, maxHp: 18, kind: 'ghost', dead: false, boss: false, age: 1.1, slow: 0.5, telegraph: 0 },
      { x: -110, y: 50, r: 12, hp: 15, maxHp: 15, kind: 'bat', dead: false, boss: false, age: 1.5, slow: 0, telegraph: 0 },
      { x: 130, y: 70, r: 20, hp: 40, maxHp: 55, kind: 'slime', dead: false, boss: false, age: 2.0, slow: 0, telegraph: 0 },
      { x: -140, y: -80, r: 17, hp: 42, maxHp: 42, kind: 'mage', dead: false, boss: false, age: 1.8, slow: 0, telegraph: 0.3 },
      { x: 60, y: 110, r: 18, hp: 65, maxHp: 65, kind: 'charger', dead: false, boss: false, age: 0.9, slow: 0, telegraph: 0.4 },
    ],
    gems: [{ x: 35, y: 25, rare: false }, { x: -45, y: -30, rare: true }],
    hearts: [{ x: -30, y: 40 }],
    shots: [{ x: 20, y: 0, r: 5, angle: 0, crit: false }],
    enemyShots: [{ x: -50, y: -20, r: 6, boss: false }, { x: 70, y: -30, r: 7, boss: true }],
    arcs: [],
    rings: [],
    particles: [],
    labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };

  attachArena3DStage(game, { renderer: mockArena });
  game.render();
  assert.equal(mockArena.stack.depth, 0, 'Cosmic Space 3D Arena render pass must keep MatrixStack balanced');
  assert.equal(mockArena.calls.filter(c => c.meshName === 'gem').length, 0, 'Arena 3D pass must contain ZERO blue diamond `gem` meshes');
  assert.ok(mockArena.calls.some(c => c.meshName === 'star3d'), 'XP gems & fuse sparks must use 3D 5-pointed stars (`star3d`)');
  assert.ok(mockArena.calls.some(c => c.meshName === 'heart3d'), 'HP drops must use 3D hearts (`heart3d`)');
  assert.ok(mockArena.calls.some(c => c.matrix[14] < -65), 'Cosmic Space background must render deep-space 3D ringed planets beneath the astral deck (Z < -65)');
  game.destroy();
});

test('3D Chibi Heroes & Monsters express attack cast/slash arcs, hurt wince, level-up cheer, dash star-ribbons & hit/windup animations cleanly', () => {
  const r = createMockRenderer();

  // 1. All 3 hero variants across attackPulse, hurtPulse, celebrate, dashing & natural blink states
  for (const variant of ['bone', 'witch', 'rogue']) {
    for (const state of [
      { attackPulse: 0.85, hurtPulse: 0, celebrate: 0, dashing: false, time: 0.5 },
      { attackPulse: 0, hurtPulse: 0.9, celebrate: 0, dashing: false, time: 0.5 },
      { attackPulse: 0, hurtPulse: 0, celebrate: 0.8, dashing: false, time: 0.5 },
      { attackPulse: 0, hurtPulse: 0, celebrate: 0, dashing: true, time: 0.5 },
      { attackPulse: 0, hurtPulse: 0, celebrate: 0, dashing: false, time: 0.47 },
    ]) {
      r.calls.length = 0;
      draw3DSurvivorHero(r, { variant, walking: true, headingYaw: Math.PI * 0.5, ...state });
      assert.equal(r.stack.depth, 0, `${variant} in state ${JSON.stringify(state)} must leave MatrixStack balanced`);
      assert.equal(r.calls.filter(c => c.meshName === 'gem').length, 0, `${variant} must NEVER emit 'gem'`);
      const head = r.calls.find(c => c.meshName === 'head');
      assert.ok(head && head.matrix[8] > 0.9, `${variant} must preserve crisp +X forward heading across all expressive states`);
    }
  }

  // 2. Attack pulse emits glowing 3D magic-cast / blade-slash ring (`thinTorus`)
  r.calls.length = 0;
  draw3DSurvivorHero(r, { variant: 'bone', time: 1.0, attackPulse: 0 });
  const idleTorusCount = r.calls.filter(c => c.meshName === 'thinTorus').length;
  r.calls.length = 0;
  draw3DSurvivorHero(r, { variant: 'bone', time: 1.0, attackPulse: 0.8 });
  const castTorusCount = r.calls.filter(c => c.meshName === 'thinTorus').length;
  assert.ok(castTorusCount > idleTorusCount, 'Attack pulse must emit glowing 3D cast/slash arc ring');

  // 3. Enemies & 3-stage bosses with hit-flash squash & telegraph windup keep balanced stacks and zero `gem`
  for (const kind of ['ghost', 'bat', 'slime', 'mage', 'charger']) {
    r.calls.length = 0;
    draw3DArenaEnemy(r, { kind, boss: false, r: 16, age: 2.1, flash: 0.1, slow: 0.4, telegraph: 0.5 }, 2.1, false, 0.6);
    assert.equal(r.stack.depth, 0, `Enemy ${kind} under hit-flash + telegraph windup must keep MatrixStack balanced`);
    assert.equal(r.calls.filter(c => c.meshName === 'gem').length, 0);
  }
  for (const stage of [1, 2, 3]) {
    r.calls.length = 0;
    draw3DArenaEnemy(r, { kind: 'boss', boss: true, stage, r: 34, age: 1.8, flash: 0.1, slow: 0, telegraph: 0.6 }, 1.8, false, 0);
    assert.equal(r.stack.depth, 0, `Boss stage ${stage} under hit-flash + telegraph must keep MatrixStack balanced`);
  }

  // 4. Live ArenaGame stage triggers attackPulse on shots fired, level-up celebration stars/hearts, and multi-ghost dash trail
  const arenaCanvas = createMockEventCanvas();
  const mockArena = createMockRenderer();
  const mock2d = {
    save() {}, restore() {}, setTransform() {}, translate() {}, scale() {}, rotate() {},
    drawImage() {}, beginPath() {}, roundRect() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
    moveTo() {}, lineTo() {}, closePath() {}, arc() {}, ellipse() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 120 }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const liveGame = {
    canvas: arenaCanvas,
    state: 'playing',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.5,
    level: 1,
    fireTimer: 0.1,
    shake: 0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 70, facing: 1, invincible: 0.4, dashTime: 0.15, dashX: 1, dashY: 0 },
    stats: { maxHp: 90 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    enemies: [{ x: 80, y: 0, r: 14, hp: 18, maxHp: 18, kind: 'ghost', dead: false, boss: false, age: 1.0, flash: 0.1, slow: 0, telegraph: 0 }],
    gems: [],
    hearts: [],
    shots: [],
    enemyShots: [],
    arcs: [],
    rings: [],
    particles: [],
    labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {
      this.shots.push({ x: 10, y: 0, r: 5, angle: 0, crit: true });
      this.level = 2;
    },
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(liveGame, { renderer: mockArena });
  liveGame.update(0.016);
  liveGame.render();
  assert.equal(mockArena.stack.depth, 0, 'Live ArenaGame render with dash ribbon + attack cast + level-up celebration must keep MatrixStack balanced');
  assert.equal(mockArena.calls.filter(c => c.meshName === 'head').length, 4, 'Dash ribbon must render 2 starlight afterimages + 1 main hero + 1 skull enemy');
  assert.ok(mockArena.calls.some(c => c.meshName === 'heart3d'), 'Level-up celebration must spawn floating 3D celebration hearts/stars');
  liveGame.destroy();
});

test('v45 3D Tactical Buff Auras (Aegis/Magnet/Ankh), Cosmic UFO & Star-Gate Landmarks, and Dream 3D Star-Compass Wayfinder keep balanced stacks', () => {
  // 1. ArenaGame 3D Tactical Buffs + Wide-Sector Cosmic UFO & Star-Gate Landmarks
  const mockArena = createMockRenderer();
  const mock2d = {
    setTransform() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
    rotate() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    ellipse() {},
    roundRect() {},
    fill() {},
    stroke() {},
    fillRect() {},
    strokeRect() {},
    drawImage() {},
    fillText() {},
    strokeText() {},
    measureText: () => ({ width: 120 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const buffedArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 2200,
    height: 1600,
    dpr: 1,
    zoom: 0.7,
    time: 2.1,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    aegisCharges: 3,
    xpBoostTimer: 10,
    hasReviveAnkh: true,
    camera: { x: 640, y: 420 },
    input: { x: 0, y: 0 },
    player: { x: 640, y: 420, hp: 85, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 85 },
    upgrades: { orbit: 1 },
    shieldCooldown: 0,
    evolutions: new Set(),
    enemies: [],
    gems: [],
    hearts: [],
    shots: [],
    enemyShots: [],
    arcs: [],
    rings: [],
    particles: [],
    labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(buffedArena, { renderer: mockArena });
  buffedArena.render();
  assert.equal(mockArena.stack.depth, 0, 'Buffed ArenaGame + wide cosmic landmarks must keep MatrixStack balanced');
  assert.equal(mockArena.calls.filter(c => c.meshName === 'gem').length, 0, 'Interstellar cosmos & tactical buffs must never emit gem meshes');
  assert.ok(mockArena.calls.some(c => c.meshName === 'taperCyl' && c.color === '#6ce0ff'), 'Wide interstellar field must render realistic ion-tail comets');
  assert.ok(mockArena.calls.some(c => c.meshName === 'softBox' && c.color === '#6ce8b8'), 'Aegis charges must render orbiting 3D mint crystal shield petals');
  buffedArena.destroy();

  // 2. DreamGame 3D Star-Compass Wayfinder Ring & Directional Pointer (`compassTime > 0`)
  const mockDream = createMockRenderer();
  const dreamGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    destroyed: false,
    mode: 'festival',
    festivalId: 'midautumn',
    chapterIndex: 0,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0.9,
    capScene: { motif: 'rabbit', color: '#a2ead9', accent: '#ffe09a' },
    form: 'soul',
    compassTime: 8.5,
    featherCharges: 2,
    energy: 90,
    maxEnergy: 100,
    options: { reducedMotion: false },
    body: { x: 220, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 310, y: 460, vx: 60, vy: -20, alpha: 1 },
    companion: { x: 185, y: 560 },
    level: DREAM_LEVELS[0],
    movers: [],
    pads: [],
    memories: [{ x: 620, y: 410, collected: false, name: '桂花月饼' }],
    lanterns: [{ x: 780, y: 420, lit: false }],
    hazards: [],
    particles: [],
    pulses: [],
    thoughtFlights: [],
    plateState: new Map(),
    barrierOpen: () => false,
    exitReady: () => false,
    getOutfitId: () => 'auto',
    getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0, rig: { openingWorld: { x: 220, y: 500 } } }),
    getSoulPresentation: () => ({ x: 310, y: 460, vx: 60, vy: -20, scale: 1, alpha: 1, layer: 'world', pose: 'free' }),
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
    drawArchitecture() {},
    drawVeil() {},
    drawPlatform() {},
    drawMushroom() {},
    drawPlate() {},
    drawCheckpoint() {},
    drawExit() {},
    drawMemory() {},
    drawLantern() {},
    drawHazard() {},
    drawCompanion() {},
    drawCharacter() {},
    drawSoul() {},
    drawForeground() {},
  };
  attachDream3DStage(dreamGame, { renderer: mockDream });
  dreamGame.drawForeground(mock2d, 1280, 720, 1.8);
  assert.equal(mockDream.stack.depth, 0, 'DreamGame 3D pass with active Star-Compass & Festival Sky-Lanterns must keep MatrixStack balanced');
  assert.ok(mockDream.calls.some(c => c.meshName === 'thinTorus' && c.color === '#f6d588'), 'Active Star-Compass must render 3D golden wayfinder ring');
  dreamGame.destroy();
});

test('v46 3D Astral Shrines, Frenzy/Combo Solar-Flare Aura, and Dream 3D Star-Chime Emote Resonance Ring keep balanced stacks and zero gem', () => {
  const r = createMockRenderer();
  for (const kind of ['frenzy', 'radiance', 'wealth']) {
    r.calls.length = 0;
    draw3DAstralShrine(r, { id: 1, kind, x: 120, y: -80, r: 22, age: 1.5, life: 20 }, 1.5, false);
    assert.equal(r.stack.depth, 0, `3D Astral Shrine (${kind}) must keep MatrixStack balanced`);
    assert.equal(r.calls.filter(c => c.meshName === 'gem').length, 0, `3D Astral Shrine (${kind}) must NEVER emit gem`);
    assert.equal(r.calls.filter(c => c.meshName === 'head').length, 0, `3D Astral Shrine (${kind}) must not emit head`);
    const expectedEmblem = kind === 'radiance' ? 'heart3d' : 'star3d';
    assert.ok(r.calls.some(c => c.meshName === expectedEmblem), `3D Astral Shrine (${kind}) must feature glowing 3D ${expectedEmblem}`);
  }

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 100 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };

  // ArenaGame with active Astral Shrine + Frenzy Overdrive + High Combo
  const mockArena = createMockRenderer();
  const shrineArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 3.2,
    level: 4,
    fireTimer: 0.1,
    frenzyTimer: 7.5,
    combo: 15,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [
      { id: 1, kind: 'frenzy', name: '星怒圣坛', color: '#ffb84d', x: 90, y: -40, r: 22, age: 1.2, life: 20, used: false },
      { id: 2, kind: 'wealth', name: '聚星圣坛', color: '#7ad8ff', x: 980, y: -620, r: 22, age: 2.0, life: 20, used: false },
    ],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(shrineArena, { renderer: mockArena });
  shrineArena.render();
  assert.equal(mockArena.stack.depth, 0);
  assert.equal(mockArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(mockArena.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffb347'), 'Frenzy overdrive must render 3D golden solar-flare aura');
  shrineArena.destroy();

  // DreamGame with emoteTime > 0 renders 3D Star-Chime Joy Resonance Ring & Hearts/Stars
  const mockDream = createMockRenderer();
  const joyDream = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    destroyed: false,
    mode: 'story',
    chapterIndex: 0,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0,
    capScene: null,
    form: 'body',
    emoteTime: 1.5,
    energy: 100,
    maxEnergy: 100,
    options: { reducedMotion: false },
    body: { x: 220, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 220, y: 500, vx: 0, vy: 0, alpha: 0 },
    companion: { x: 185, y: 560 },
    level: DREAM_LEVELS[0],
    movers: [], pads: [], memories: [], lanterns: [], hazards: [], particles: [], pulses: [], thoughtFlights: [],
    plateState: new Map(),
    barrierOpen: () => false, exitReady: () => false, getOutfitId: () => 'auto', getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0, rig: { openingWorld: { x: 220, y: 500 } } }),
    getSoulPresentation: () => null,
    update() {}, render() {}, destroy() { this.destroyed = true; },
    drawArchitecture() {}, drawVeil() {}, drawPlatform() {}, drawMushroom() {}, drawPlate() {},
    drawCheckpoint() {}, drawExit() {}, drawMemory() {}, drawLantern() {}, drawHazard() {},
    drawCompanion() {}, drawCharacter() {}, drawSoul() {}, drawForeground() {},
  };
  attachDream3DStage(joyDream, { renderer: mockDream });
  joyDream.drawForeground(mock2d, 1280, 720, 1.2);
  assert.equal(mockDream.stack.depth, 0);
  assert.ok(mockDream.calls.some(c => c.meshName === 'heart3d' && c.color === '#ffb3cb'), 'Active emoteTime must spawn 3D resonance hearts with companion cat');
  joyDream.destroy();
});

test('v47 3D Meteor Pod, 3D Star-Mew Pet, Frost-Nova Halo & Dream 3D Fireflies/Flight Chimes keep balanced stacks and zero gem/head', () => {
  const r = createMockRenderer();

  // 1. Standalone 3D Meteor Pod & 3D Star-Mew Pet (standard + royal) emit zero 'gem' and zero 'head'
  draw3DMeteorPod(r, { id: 1, x: 80, y: -50, r: 20, hp: 40, maxHp: 60, flash: 0.08 }, 1.4, false);
  assert.equal(r.stack.depth, 0);
  assert.equal(r.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(r.calls.filter(c => c.meshName === 'head').length, 0);
  assert.ok(r.calls.some(c => c.meshName === 'heart3d') && r.calls.some(c => c.meshName === 'star3d'));

  for (const royal of [false, true]) {
    r.calls.length = 0;
    draw3DStarMewPet(r, { royal, time: 2.0, reducedMotion: false });
    assert.equal(r.stack.depth, 0);
    assert.equal(r.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(r.calls.filter(c => c.meshName === 'head').length, 0);
    if (royal) assert.ok(r.calls.some(c => c.meshName === 'taperCyl' && c.color === '#ffc857'), 'Royal Star-Pass pet must wear golden crown');
  }

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 100 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };

  // 2. ArenaGame full pass with frost evolution + meteor pod + royal Star-Mew pet + petShots
  const mockArena = createMockRenderer();
  const v47Arena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    hasStarPass: true,
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.6,
    level: 5,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 85, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 85 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['frost']),
    shrines: [],
    pods: [
      { id: 1, x: 95, y: -45, r: 20, hp: 35, maxHp: 60, flash: 0, opened: false },
      { id: 2, x: 920, y: -640, r: 20, hp: 60, maxHp: 60, flash: 0, opened: false },
    ],
    petShots: [{ x: 40, y: -15, vx: 380, vy: 0, r: 6, life: 1.0 }],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(v47Arena, { renderer: mockArena });
  v47Arena.render();
  assert.equal(mockArena.stack.depth, 0);
  assert.equal(mockArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(mockArena.calls.some(c => c.meshName === 'thinTorus' && c.color === '#7ee4ff'), 'Frost evolution must render 3D ice-crystal halo');
  v47Arena.destroy();

  // 3. DreamGame full pass with uncollected memory stardust orbit + active thoughtFlight ascending chime
  const mockDream = createMockRenderer();
  const v47Dream = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    destroyed: false,
    mode: 'story',
    chapterIndex: 1,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0.8,
    capScene: null,
    form: 'body',
    energy: 100,
    maxEnergy: 100,
    options: { reducedMotion: false },
    body: { x: 240, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 240, y: 500, vx: 0, vy: 0, alpha: 0 },
    level: DREAM_LEVELS[1],
    movers: [], pads: [],
    memories: [{ x: 380, y: 470, collected: false }],
    lanterns: [], hazards: [], particles: [], pulses: [],
    thoughtFlights: [{ x: 310, y: 480, age: 0.15, duration: 0.8, color: '#ffe4a2' }],
    plateState: new Map(),
    barrierOpen: () => false, exitReady: () => false, getOutfitId: () => 'auto', getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0, rig: { openingWorld: { x: 240, y: 500 } } }),
    getSoulPresentation: () => null,
    update() {}, render() {}, destroy() { this.destroyed = true; },
    drawArchitecture() {}, drawVeil() {}, drawPlatform() {}, drawMushroom() {}, drawPlate() {},
    drawCheckpoint() {}, drawExit() {}, drawMemory() {}, drawLantern() {}, drawHazard() {},
    drawCompanion() {}, drawCharacter() {}, drawSoul() {}, drawForeground() {},
  };
  attachDream3DStage(v47Dream, { renderer: mockDream });
  v47Dream.drawForeground(mock2d, 1280, 720, 1.5);
  assert.equal(mockDream.stack.depth, 0);
  assert.ok(mockDream.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe4a2'), 'Memory pickup flight must emit ascending 3D chime ring');
  v47Dream.destroy();
});

test('v48.0.0 character refinement, 6-chapter & cosmic scene beautification, and story prop overhaul preserve all invariants', () => {
  // 1. Dream characters: Ashi rucksack scroll + D-rings, Shiguang pleated skirt + held ticket/seed, Moss Cat tabby + clover, 3 Story NPCs
  const rChar = createMockRenderer();
  draw3DAshi(rChar, {
    body: { x: 220, y: 560, vx: 60, vy: 0, walk: 1.4, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0.4, speed: 0.6 },
    capOpen: 0.65,
    outfit: null,
    time: 1.8,
  });
  assert.equal(rChar.stack.depth, 0);
  assert.ok(rChar.calls.some(c => c.meshName === 'torus' && c.color === '#d65f68'), 'Ashi rucksack map scroll should carry crimson ribbon');
  assert.ok(rChar.calls.some(c => c.meshName === 'thinTorus' && c.color === '#f2d596'), 'Ashi straps should carry brass D-ring buckles');

  for (const mode of ['ticket', 'seed']) {
    const rSoul = createMockRenderer();
    draw3DShiguang(rSoul, {
      soul: { x: 260, y: 420, vx: 30, vy: -10, alpha: 1, layer: 'world' },
      game: {
        firstTicket: mode === 'ticket' ? { phase: 'held' } : null,
        greenhousePlant: mode === 'seed' ? { phase: 'held' } : null,
      },
      time: 1.5,
    });
    assert.equal(rSoul.stack.depth, 0);
    assert.ok(rSoul.calls.some(c => c.meshName === 'torus' && c.color === '#fcf3e3'), 'Shiguang should render cream pleated inner-skirt ruffle');
    if (mode === 'ticket') {
      assert.ok(rSoul.calls.some(c => c.color === '#3d6b63'), 'Held ticket should include emerald locomotive relief');
    } else {
      assert.ok(rSoul.calls.some(c => c.meshName === 'mushroom' && c.color === '#6ea884'), 'Held seed should rest in a moss leaf cradle');
    }
  }

  const rCat = createMockRenderer();
  draw3DCompanionCat(rCat, { x: 180, y: 560, time: 1.2, happy: true, pawWave: true }, 1, 0);
  assert.equal(rCat.stack.depth, 0);
  assert.ok(rCat.calls.some(c => c.color === '#7da888'), 'Moss Cat should render back tabby stripes');
  assert.ok(rCat.calls.some(c => c.meshName === 'star3d' && c.color === '#8de4a6'), 'Moss Cat should wear emerald clover collar charm');

  for (const npc of [
    { motif: 'whale', x: 300, y: 480, near: true, capOpen: true, form: 'soul' },
    { motif: 'moth', x: 190, y: 560, chapterIndex: 0, prop: 'station-lantern', near: true },
    { motif: 'moth', x: 190, y: 560, chapterIndex: 2, prop: 'theatre-ticket', near: true },
    { motif: 'keeper', x: 190, y: 560, prop: 'greenhouse-can', near: true },
    { motif: 'keeper', x: 190, y: 560, prop: 'post-letter', near: true },
    { motif: 'keeper', x: 190, y: 560, prop: 'pocket-watch', near: true },
  ]) {
    const rNpc = createMockRenderer();
    draw3DStoryNPC(rNpc, npc, 1.4, false, 0);
    assert.equal(rNpc.stack.depth, 0, `NPC ${npc.motif}:${npc.prop} must balance MatrixStack`);
  }

  for (const motif of ['station', 'sprout', 'moon', 'whale', 'clock', 'dawn']) {
    const rCap = createMockRenderer();
    draw3DCapDiorama(rCap, { motif, firstTicket: true, greenhouse: { stage: 3, pot: 'ticket' } }, 1, 1.2, false);
    assert.equal(rCap.stack.depth, 0, `Cap diorama ${motif} must balance MatrixStack`);
  }

  // 2. Six Story Chapters architecture & Cosmic Space Lighthouses / Nebula Archways
  for (let ch = 0; ch < 6; ch++) {
    const rArch = createMockRenderer();
    draw3DChapterArchitecture(rArch, {
      mode: 'story',
      chapterIndex: ch,
      level: DREAM_LEVELS[ch],
      camera: 320,
      viewWidth: 1600,
      lanterns: [{ lit: true }, { lit: false }],
      hazards: [],
      options: { reducedMotion: false },
    }, 2.1, false);
    assert.equal(rArch.stack.depth, 0, `Chapter ${ch} architecture must balance MatrixStack`);
    assert.ok(rArch.calls.length > 40, `Chapter ${ch} should render rich multi-depth fairytale landmarks`);
  }

  const rSpace = createMockRenderer();
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 100 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const wideArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    hasStarPass: true,
    destroyed: false,
    reducedMotion: false,
    width: 2800,
    height: 2800,
    dpr: 1,
    zoom: 1,
    time: 2.8,
    level: 4,
    fireTimer: 0.1,
    shake: 0,
    characterId: 'rogue',
    camera: { x: 800, y: 800 },
    input: { x: 1, y: 0 },
    player: { x: 800, y: 800, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [],
    pods: [],
    petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(wideArena, { renderer: rSpace });
  wideArena.render();
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'gem').length, 0, 'Arena space props & StarMewPet must never emit gem meshes');
  assert.ok(rSpace.calls.some(c => c.meshName === 'taperCyl' && c.color === '#6ce0ff'), 'Interstellar field should spawn 3D active ion-tail comets');
  assert.ok(rSpace.calls.some(c => c.meshName === 'sphere' && (c.color === '#dfc08a' || c.color === '#397fd4')), 'Interstellar field should spawn realistic banded gas/ice giants');
  wideArena.destroy();

  // 3. Story Props: First Ticket, Weathered Boot + Seed, Wax-Seal Envelope, 6-Ribbed Poem-Lantern, 10 Festival Gifts & Story Tableaux
  const rTicket = createMockRenderer();
  draw3DMemory(rTicket, { x: 270, y: 420 }, 0, { isFirstTicket: i => i === 0, isGreenhouseSeed: () => false }, 1.2);
  assert.equal(rTicket.stack.depth, 0);
  assert.ok(rTicket.calls.some(c => c.color === '#35635c'), 'First ticket prop should sculpt dark-emerald locomotive panel');

  const rBootSeed = createMockRenderer();
  draw3DMemory(rBootSeed, { x: 970, y: 275 }, 1, { isFirstTicket: () => false, isGreenhouseSeed: i => i === 1 }, 1.2);
  assert.equal(rBootSeed.stack.depth, 0);
  assert.ok(rBootSeed.calls.some(c => c.meshName === 'taperCyl' && c.color === '#7d5946'), 'Greenhouse seed prop should sculpt weathered leather boot shaft');
  assert.ok(rBootSeed.calls.some(c => c.meshName === 'wing' && c.color === '#9cf2b6'), 'Greenhouse seed prop should sprout twin emerald cotyledons');

  const rEnv = createMockRenderer();
  draw3DMemory(rEnv, { x: 520, y: 360 }, 2, { isFirstTicket: () => false, isGreenhouseSeed: () => false }, 1.2);
  assert.equal(rEnv.stack.depth, 0);
  assert.ok(rEnv.calls.some(c => c.meshName === 'cylinder' && c.color === '#c85268'), 'Standard memory prop should carry embossed crimson-rose wax seal');

  for (const lit of [false, true]) {
    const rLamp = createMockRenderer();
    draw3DLantern(rLamp, { x: 640, y: 280, lit }, 0, { level: DREAM_LEVELS[0] }, 1.6);
    assert.equal(rLamp.stack.depth, 0);
    assert.ok(rLamp.calls.some(c => c.meshName === 'taperCyl' && c.color === '#ce5b68'), 'Poem lantern should carry swaying crimson silk tassel');
  }

  for (const fid of ['halloween', 'thanksgiving', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn', 'christmas']) {
    const rGift = createMockRenderer();
    draw3DFestivalGift(rGift, { x: 400, y: 420 }, 0, { festivalId: fid, level: DREAM_LEVELS[0] }, 1.3);
    assert.equal(rGift.stack.depth, 0, `Festival gift ${fid} must balance MatrixStack`);
  }

  for (const stage of [0, 1, 2, 3]) {
    const rTab = createMockRenderer();
    draw3DStoryTableauxAccents(rTab, {
      greenhousePlant: { phase: 'planted', stage, pot: stage >= 2 ? 'ticket' : 'clay' },
      capActivity: { getView: () => ({ phase: 'active', anchor: { x: 310, y: 560, r: 26 }, switches: [{ x: 420, y: 480, nearby: true }] }) },
      lostCase: { getView: () => ({ visible: true, available: true, phase: 'open', opened: stage >= 2, solvedVariants: [0], box: { x: 520, y: 560 } }) },
      moonPlay: {
        getView: () => ({
          anchor: { x: 1460, y: 560 },
          mirror: { x: 1460, y: 380, angle: Math.PI / 4 },
          illuminated: true,
          beam: [{ x: 1360, y: 320 }, { x: 1460, y: 380 }, { x: 1612, y: 292 }],
          targets: [{ x: 1612, y: 292, lit: true, charge: 1 }],
        }),
      },
      getStoryAwakeningViews: () => [{ anchor: { x: 700, y: 500 }, progress: 0.8 }],
    }, 2.0, false);
    assert.equal(rTab.stack.depth, 0, `Story tableaux accents at stage ${stage} must balance MatrixStack`);
    if (stage === 3) {
      assert.ok(rTab.calls.some(c => c.color === '#ffe38c'), 'Stage 3 greenhouse pot must bloom golden-heart dawn flower');
      assert.ok(rTab.calls.some(c => c.color === '#fff4c8'), 'Illuminated moon mirror must project 3D shimmering moonbeam pearls');
    }
  }

  // 4. HTML bespoke multi-tone SVG relic & quick-pouch symbols
  const dreamHtml = fs.readFileSync(new URL('../dist/dream.html', import.meta.url), 'utf8');
  for (let i = 0; i < 6; i++) {
    assert.ok(dreamHtml.includes(`id="d-relic-${i}"`), `dream.html must define bespoke SVG symbol #d-relic-${i}`);
  }
  for (const pouchId of ['d-pouch-candy', 'd-pouch-compass', 'd-pouch-feather']) {
    assert.ok(dreamHtml.includes(`id="${pouchId}"`), `dream.html must define quick-pouch SVG symbol #${pouchId}`);
  }
});

test('v49.0.0 seasonal NPCs & hats, fairytale stage mechanisms & 3D wind currents, and hero-specific 3D projectiles keep balanced stacks', () => {
  // 1. All 10 Festival Host NPCs + Ashi's 11 seasonal hats + Festival Pavilion architecture
  const festivalIds = ['halloween', 'thanksgiving', 'christmas', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn'];
  for (const fid of festivalIds) {
    const rFest = createMockRenderer();
    draw3DFestivalNPC(rFest, { festivalId: fid, x: 240, y: 560, lookX: 1, near: true, time: 1.6 });
    assert.equal(rFest.stack.depth, 0, `Festival NPC ${fid} must balance MatrixStack`);
  }
  for (const outfit of [...festivalIds, 'starlight']) {
    const rHat = createMockRenderer();
    draw3DAshi(rHat, {
      body: { x: 220, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1 },
      presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
      motion: { phase: 0, speed: 0 },
      outfit,
      dress: { coat: '#6e5282', trim: '#f5dca2', scarf: '#d97b6c' },
      time: 1.5,
    });
    assert.equal(rHat.stack.depth, 0, `Ashi seasonal outfit ${outfit} must balance MatrixStack`);
  }
  const rFestArch = createMockRenderer();
  draw3DChapterArchitecture(rFestArch, {
    mode: 'festival',
    chapterIndex: 0,
    level: DREAM_LEVELS[0],
    camera: 180,
    viewWidth: 1280,
    lanterns: [{ lit: true }],
    hazards: [],
    options: { reducedMotion: false },
  }, 1.8, false);
  assert.equal(rFestArch.stack.depth, 0);
  assert.ok(rFestArch.calls.some(c => c.color === '#f4dcb0'), 'Festival pavilion should render lacquered tea-stall table runner');

  // 2. Dream 3D Platforms, Bouncy Mushrooms, Brass Plate + Semaphore, Birdhouse Waystone, Sanctuary Exit Gate & 3D Wind Currents
  for (const kind of ['book', 'stage', 'root', 'gift', 'starbridge', 'dragonboat', 'lantern', 'ground']) {
    const rPlat = createMockRenderer();
    draw3DPlatform(rPlat, { x: 200, y: 460, w: 160, h: 18, kind }, { camera: 0, viewWidth: 1280, chapterIndex: 3, level: DREAM_LEVELS[3] }, 1.4);
    assert.equal(rPlat.stack.depth, 0, `Platform kind ${kind} must balance MatrixStack`);
  }

  const rMush = createMockRenderer();
  draw3DMushroom(rMush, { x: 745, y: 560, w: 115, boing: 0.4 }, { chapterIndex: 1, options: {} }, 1.6);
  assert.equal(rMush.stack.depth, 0);
  assert.ok(rMush.calls.some(c => c.meshName === 'torus' && c.color === '#74b888'), 'Mushroom should render mossy grass base collar');

  const rPlate = createMockRenderer();
  draw3DPlateAndSemaphore(rPlate, { id: 'ticket', x: 365, y: 560, w: 110 }, {
    mode: 'story',
    chapterIndex: 0,
    plateState: new Map([['ticket', true]]),
    lanterns: [{ lit: true }],
    level: DREAM_LEVELS[0],
  });
  assert.equal(rPlate.stack.depth, 0);
  assert.ok(rPlate.calls.some(c => c.meshName === 'sphere' && c.color === '#8cf2c8'), 'Active railway semaphore should glow emerald signal lens');

  for (const active of [false, true]) {
    const rCp = createMockRenderer();
    draw3DCheckpoint(rCp, { x: 570, y: 560 }, { checkpoint: active ? { x: 570 } : null, level: DREAM_LEVELS[1] }, 1.5);
    assert.equal(rCp.stack.depth, 0);
  }
  for (const open of [false, true]) {
    const rExit = createMockRenderer();
    draw3DExitPortal(rExit, { level: DREAM_LEVELS[1], exitReady: () => open, mode: 'story' }, 1.8);
    assert.equal(rExit.stack.depth, 0);
    assert.ok(rExit.calls.some(c => c.meshName === 'flutedPillar'), 'Exit portal should sculpt fluted pilasters');
  }

  const rWind = createMockRenderer();
  draw3DWindCurrents(rWind, { camera: 1200, viewWidth: 1280, level: DREAM_LEVELS[1] }, 2.2, false);
  assert.equal(rWind.stack.depth, 0);
  assert.ok(rWind.calls.some(c => c.meshName === 'thinTorus') && rWind.calls.some(c => c.meshName === 'wing'), 'Wind currents should render 3D updraft vortex rings and ascending leaves');

  // 3. Arena hero-specific 3D projectiles (bone, witch, rogue), winged orbit guardians & cherub-winged hearts
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 100 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  for (const cid of ['bone', 'witch', 'rogue']) {
    const rHeroShot = createMockRenderer();
    const shotArena = {
      canvas: createMockEventCanvas(),
      state: 'playing',
      mode: 'standard',
      hasStarPass: false,
      destroyed: false,
      reducedMotion: false,
      width: 1280,
      height: 720,
      dpr: 1,
      zoom: 1,
      time: 2.0,
      level: 3,
      fireTimer: 0.1,
      shake: 0,
      characterId: cid,
      camera: { x: 0, y: 0 },
      input: { x: 1, y: 0 },
      player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
      stats: { maxHp: 100 },
      upgrades: { orbit: 2 },
      shieldCooldown: 0,
      evolutions: new Set(['orbit']),
      shrines: [], pods: [], petShots: [],
      enemies: [
        { kind: 'ghost', x: 110, y: 20, r: 16, hp: 20, maxHp: 20, age: 1.2, flash: 0, slow: 0, telegraph: 0 },
        { kind: 'mage', x: -120, y: -30, r: 18, hp: 30, maxHp: 30, age: 1.5, flash: 0, slow: 0, telegraph: 0.4 },
        { kind: 'boss', boss: true, stage: 3, x: 180, y: -60, r: 32, hp: 400, maxHp: 400, age: 2.1, flash: 0, slow: 0, telegraph: 0.3 },
      ],
      gems: [{ x: 40, y: 30, rare: true }],
      hearts: [{ x: -50, y: 25 }],
      shots: [{ x: 65, y: 0, r: 6, angle: 0, crit: true }],
      enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
      ctx: mock2d,
      drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
    };
    attachArena3DStage(shotArena, { renderer: rHeroShot });
    shotArena.render();
    assert.equal(rHeroShot.stack.depth, 0, `Arena pass for ${cid} must balance MatrixStack`);
    assert.equal(rHeroShot.calls.filter(c => c.meshName === 'gem').length, 0, `Arena pass for ${cid} must emit zero gem meshes`);
    assert.ok(rHeroShot.calls.some(c => c.meshName === 'wing' && c.color === '#fff6fc'), 'Orbit guardians & hearts must render pastel cherub wings');
    shotArena.destroy();
  }
});

test('v50.0.0 3D storybook trail signposts, silk-velvet curtain veils, astral shrine pylons & enemy bomb spark trails keep balanced stacks', () => {
  // 1. 3D Storybook Wooden Trail Signposts across chapters
  const rSigns = createMockRenderer();
  draw3DTrailSignposts(rSigns, {
    camera: 0,
    viewWidth: 1600,
    body: { x: 185, y: 560 },
    level: DREAM_LEVELS[0],
  }, 1.5, false);
  assert.equal(rSigns.stack.depth, 0);
  assert.ok(rSigns.calls.some(c => c.meshName === 'gableRoof' && c.color === '#8c5d58'), 'Trail signposts should sculpt pitched shingle rooflets');

  // 2. Ornate 3D Silk-Velvet & Brass Curtain Veil (closed & open)
  for (const open of [false, true]) {
    const rVeil = createMockRenderer();
    draw3DVeil(rVeil, { x: 520, y: 0, w: 22, h: 560 }, {
      barrierOpen: () => open,
      level: DREAM_LEVELS[0],
    }, 1.8, false);
    assert.equal(rVeil.stack.depth, 0);
    assert.ok(rVeil.calls.some(c => c.meshName === 'coat' && c.color === '#6d4c74'), 'Veil barrier should render draped velvet side curtains');
  }

  // 3. Astral Shrine crystal obelisk pylons & Enemy bomb directional fiery spark wake (zero gem, zero extra head)
  const rShrine = createMockRenderer();
  draw3DAstralShrine(rShrine, { id: 1, kind: 'wealth', x: 100, y: -60, r: 44, charge: 0.6 }, 2.2, false);
  assert.equal(rShrine.stack.depth, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'head').length, 0);
  assert.ok(rShrine.calls.some(c => c.meshName === 'cone' && c.color === '#dceeff'), 'Astral shrine should orbit 4 crystal obelisk pylons');

  const rShot = createMockRenderer();
  draw3DArenaEnemyShot(rShot, { x: 40, y: -20, vx: -180, vy: 90, r: 7, boss: false }, 1.4, false);
  assert.equal(rShot.stack.depth, 0);
  assert.equal(rShot.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(rShot.calls.some(c => c.meshName === 'lowSphere' && c.color === '#ffb347'), 'Moving enemy bomb should trail directional spark wake pearls');
});

test('v51.0.0 12 story awakening vignettes, star-knot spirit tether, feather plumes, lotus pulses & boss/arc/dash effects preserve all invariants', () => {
  // 1. All 12 Story Awakening motif families + Star-Knot Spirit Tether + Feather Plumes
  const awakeningKinds = [
    'station-envelope', 'station-crossing', 'greenhouse-willow', 'greenhouse-sesame',
    'theatre-homeward', 'theatre-moon', 'library-horizon', 'library-bookmark',
    'coast-tide', 'coast-clock', 'post-windows', 'post-dawnstamp',
  ];
  const rAw = createMockRenderer();
  draw3DStoryTableauxAccents(rAw, {
    getStoryAwakeningViews: () => awakeningKinds.map((kind, i) => ({
      kind,
      accent: '#ffe49e',
      progress: 0.9,
      anchor: { x: 200 + i * 120, y: 500 },
    })),
  }, 1.8, false);
  assert.equal(rAw.stack.depth, 0);
  assert.ok(rAw.calls.some(c => c.meshName === 'boatHull') && rAw.calls.some(c => c.meshName === 'arch'), 'Story awakenings must sculpt motif-specific 3D vignettes');

  const rTether = createMockRenderer();
  draw3DSpiritTether(rTether, { rig: { openingWorld: { x: 200, y: 500 } } }, { x: 340, y: 390, alpha: 1, layer: 'world' }, '#a2ead9', 1.6, false);
  assert.equal(rTether.stack.depth, 0);
  assert.ok(rTether.calls.some(c => c.meshName === 'star3d' && c.color === '#ffeaa8'), 'Spirit tether should weave golden star-knots among spirit pearls');

  const rFeather = createMockRenderer();
  draw3DAshi(rFeather, {
    body: { x: 220, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    featherCharges: 2,
    time: 1.5,
  });
  assert.equal(rFeather.stack.depth, 0);
  assert.ok(rFeather.calls.some(c => c.meshName === 'thinTorus' && c.color === '#aef4df'), 'Feather talisman should surround Ashi with a 3D wind-cushion halo');

  // 2. Arena dash sonic ring (exact head count === 3 for hero + 2 ghosts = 3 when no skull enemy, zero gem) + Boss overlord crest + 3D chain-lightning nodes
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 100 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArena = createMockRenderer();
  const v51Arena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    hasStarPass: false,
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.2,
    level: 6,
    fireTimer: 0.1,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0.1, dashTime: 0.12, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: { shield: 1 },
    aegisCharges: 2,
    shieldCooldown: 0,
    evolutions: new Set(['lightning']),
    shrines: [], pods: [], petShots: [],
    enemies: [{ kind: 'boss', boss: true, stage: 2, x: 150, y: -40, r: 32, hp: 350, maxHp: 400, age: 1.8, flash: 0, slow: 0, telegraph: 0.2 }],
    gems: [], hearts: [], shots: [], enemyShots: [],
    arcs: [{ ax: 0, ay: 0, bx: 150, by: -40, offset: 14, life: 0.2 }],
    rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(v51Arena, { renderer: rArena });
  v51Arena.render();
  assert.equal(rArena.stack.depth, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 4, '1 hero + 2 dash ghosts + 1 boss must emit exact 4 head meshes');
  assert.ok(rArena.calls.some(c => c.meshName === 'thinTorus' && c.color === '#9ef0ff'), 'Dash should emit 3D sonic star-burst ring');
  assert.ok(rArena.calls.some(c => c.meshName === 'lowSphere' && c.color === '#ffe880'), 'Chain-lightning should render 3D volumetric relay nodes');
  v51Arena.destroy();
});

test('v52.0.0 borrowed-scene 3D micro-theatre, Ashi landing puffs, Shiguang spirit-wisp wings & dual-wave starlight shockwaves preserve all invariants', () => {
  // 1. Borrowed-scene 3D micro-theatre (`capActivity`): pearl route tracks, crowned goal pedestals & 3D traveler actor
  const rStage = createMockRenderer();
  draw3DStoryTableauxAccents(rStage, {
    capActivity: {
      getView: () => ({
        phase: 'active',
        active: true,
        accent: '#f7dca0',
        color: '#9ee8d6',
        targetIndex: 1,
        anchor: { x: 320, y: 560, r: 28, inRange: true },
        routes: [
          {
            active: true,
            selected: true,
            points: [{ x: 320, y: 520 }, { x: 410, y: 450 }, { x: 500, y: 480 }],
          },
        ],
        destinations: [
          { index: 0, x: 430, y: 500, complete: true },
          { index: 1, x: 500, y: 480, complete: false },
        ],
        switches: [{ x: 370, y: 490, nearby: true }],
        traveler: { visible: true, x: 415, y: 462, angle: 0.22 },
      }),
    },
  }, 2.0, false);
  assert.equal(rStage.stack.depth, 0);
  assert.ok(rStage.calls.some(c => c.meshName === 'lowSphere' && c.color === '#ffe79e'), 'Active borrowed-scene route should render luminous pearl guide beads');
  assert.ok(rStage.calls.some(c => c.meshName === 'cylinder' && c.color === '#edd092'), 'Completed borrowed-scene destination should sculpt gilded goal pedestal');
  assert.ok(rStage.calls.some(c => c.meshName === 'softBox' && c.color === '#f7dca0'), 'Borrowed-scene traveler should render 3D miniature stage actor');

  // 2. Ashi 3D landing clover/stardust puffs & Shiguang world-flight translucent spirit-wisp wings
  const rAshiLand = createMockRenderer();
  draw3DAshi(rAshiLand, {
    body: { x: 220, y: 560, vx: 40, vy: 0, walk: 0.8, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 0.94, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0.3, speed: 0.5, landing: 0.55 },
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rAshiLand.stack.depth, 0);
  assert.ok(rAshiLand.calls.some(c => c.meshName === 'lowSphere' && c.color === '#d6f7e2'), 'Ashi landing should bloom soft 3D clover/stardust footstep puffs');

  const rSoulWings = createMockRenderer();
  draw3DShiguang(rSoulWings, {
    soul: { x: 280, y: 430, vx: 90, vy: -30, alpha: 1, layer: 'world', pose: 'free', scale: 1 },
    game: { body: { x: 220, y: 560, face: 1 }, level: { theme: { spirit: '#a2ead9', light: '#ffe09a' } } },
    time: 1.9,
    reducedMotion: false,
  });
  assert.equal(rSoulWings.stack.depth, 0);
  assert.ok(rSoulWings.calls.filter(c => c.meshName === 'wing').length >= 2, 'World-flight Shiguang should flutter twin translucent 3D spirit-wisp wings');

  // 3. Arena dual-wave starlight crown shockwaves (`rings` with r > 24) + big floating crit labels + astrolabe gimbal HUD
  const strokeRoundRects = [];
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
    roundRect(...args) { strokeRoundRects.push(args); },
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 96 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArena = createMockRenderer();
  const arenaCanvas = createMockEventCanvas();
  const v52Arena = {
    canvas: arenaCanvas,
    state: 'playing',
    mode: 'standard',
    hasStarPass: false,
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.5,
    level: 5,
    fireTimer: 0.1,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 85, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 85 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [{ kind: 'ghost', x: 120, y: -30, r: 14, hp: 18, maxHp: 18, age: 1.1, flash: 0, slow: 0, telegraph: 0 }],
    gems: [], hearts: [], shots: [], enemyShots: [], arcs: [],
    rings: [{ x: 40, y: -15, r: 44, life: 0.45, color: '#7ee4ff' }],
    particles: [],
    labels: [{ x: 30, y: -25, text: '暴击 128!', color: '#ffe484', life: 0.6, big: true }],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(v52Arena, { renderer: rArena });
  arenaCanvas.emit('wheel', { deltaY: 90 });
  v52Arena.update(0.016);
  v52Arena.render();
  assert.equal(rArena.stack.depth, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 2, '1 hero + 1 ghost skull must emit exact 2 head meshes');
  assert.ok(rArena.calls.some(c => c.meshName === 'thinTorus' && c.color === '#fff2c2'), 'Large shockwaves should emit inner harmonic starlight crown ring');
  assert.ok(strokeRoundRects.length >= 2, 'Big combat callouts and astrolabe gimbal HUD should draw framed pill badges');
  v52Arena.destroy();
});

test('v53.0.0 realistic cosmic interstellar scene eliminates all square tiles/blocks and grid lines across 2D & 3D', () => {
  // 1. 3D Interstellar Cosmos at full tiltBlend = 1.0 must emit ZERO box / softBox squares, ZERO gem, ZERO head, ZERO ground shadows
  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 1400, 1100, 1.0, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox').length, 0, '3D cosmic background must contain ZERO square/box tiles even at full 3D tilt');
  assert.equal(rSpace.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rSpace.shadows.length, 0, 'Deep-space celestial bodies must float in 3D void without artificial floor shadows');
  assert.ok(rSpace.calls.some(c => c.meshName === 'sphere' && c.color === '#fff6df'), 'Origin (0,0) should feature a 3D spiral galaxy core');
  assert.ok(rSpace.calls.some(c => c.meshName === 'taperCyl' && c.color === '#6ce0ff'), 'Interstellar space should feature active ion-tail ice comets');
  assert.ok(rSpace.calls.some(c => c.meshName === 'cone' && c.color === '#88e8ff'), 'Interstellar space should feature relativistic pulsar jets');

  // 2. 2D drawFloor(c) must draw ZERO rectangular grid lines across the viewport
  const segments = [];
  let curX = 0, curY = 0;
  const trackCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    beginPath() {},
    ellipse() {},
    arc() {},
    fill() {},
    stroke() {},
    moveTo(x, y) { curX = x; curY = y; },
    lineTo(x, y) { segments.push(Math.hypot(x - curX, y - curY)); curX = x; curY = y; },
  };
  ArenaGame.prototype.drawFloor.call({
    width: 1280,
    height: 720,
    zoom: 1,
    camera: { x: 120, y: -80 },
    time: 1.8,
    reducedMotion: false,
  }, trackCtx);
  assert.ok(segments.every(len => len < 80), '2D drawFloor must never draw full-screen coordinate grid lines or squares');
});

test('v54.0.0 Arena characters & monsters stand strictly perpendicular (+Z) to the XY cosmic plane and orbit/pitch in 1:1 lockstep with the camera', () => {
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 100 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArena = createMockRenderer();
  const arenaCanvas = createMockEventCanvas();
  const game = {
    canvas: arenaCanvas,
    state: 'playing',
    mode: 'standard',
    hasStarPass: true,
    destroyed: false,
    reducedMotion: true,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.5,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 0, y: 1 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 0, dashY: 1 },
    stats: { maxHp: 110 },
    upgrades: { orbit: 1 },
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [{ id: 1, kind: 'frenzy', x: 140, y: -90, r: 40, charge: 0.3 }],
    pods: [{ id: 1, x: -150, y: 80, r: 20, hp: 40, maxHp: 60, flash: 0, opened: false }],
    petShots: [],
    enemies: [{ kind: 'ghost', x: 90, y: -120, r: 14, hp: 18, maxHp: 18, age: 1.0, flash: 0, slow: 0, telegraph: 0 }],
    gems: [{ x: 40, y: 30, rare: true }],
    hearts: [{ x: -40, y: 25 }],
    shots: [{ x: 20, y: 10, r: 5, angle: 0, crit: false }],
    enemyShots: [{ x: 60, y: -60, vx: -50, vy: 50, r: 7, boss: true }],
    arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  const ctrl = attachArena3DStage(game, { renderer: rArena });
  game.update(0.016);
  game.render();
  assert.equal(rArena.stack.depth, 0);

  // 1. Verify Hero, Enemy & Boss Skull-Bomb ALL stand strictly perpendicular (+Z spine) to the Z=0 cosmic plane
  const heads = rArena.calls.filter(c => c.meshName === 'head');
  assert.equal(heads.length, 3, '1 hero + 1 ghost + 1 boss skull-bomb must emit 3 head meshes');
  for (const h of heads) {
    const m = h.matrix;
    const spineLen = Math.hypot(m[4], m[5], m[6]) || 1;
    const spineUpZ = m[6] / spineLen;
    assert.ok(spineUpZ > 0.96, `Character/enemy head spine must stand perpendicular (+Z) to XY background (got spineUpZ=${spineUpZ.toFixed(3)})`);
    assert.ok(m[14] > 12, `Standing character/enemy head must rise along +Z above Z=0 plane (got worldZ=${m[14].toFixed(1)})`);
  }

  // 2. Verify Mouse Wheel Pitch (`tumble`) foreshortens/elongates standing +Z characters in lockstep with cosmos
  ctrl.setAzimuth(0, -0.95); // High overhead bird's-eye view
  const bootsOver = projectWorldToViewport(rArena.viewProj, 0, 0, 0, 1280, 720);
  const crownOver = projectWorldToViewport(rArena.viewProj, 0, 0, 42, 1280, 720);
  const heightOver = bootsOver[1] - crownOver[1];

  ctrl.setAzimuth(0, 0.95); // Low-angle cosmic horizon view
  const bootsLow = projectWorldToViewport(rArena.viewProj, 0, 0, 0, 1280, 720);
  const crownLow = projectWorldToViewport(rArena.viewProj, 0, 0, 42, 1280, 720);
  const heightLow = bootsLow[1] - crownLow[1];
  assert.ok(heightLow > heightOver * 2.4 && heightLow > 34, `Wheel pitch must tilt standing 3D hero from overhead (${heightOver.toFixed(1)}px) to tall horizon view (${heightLow.toFixed(1)}px)`);

  // 3. Verify Pointer Drag Orbit (`azimuth`) orbits BOTH hero's 3D body AND cosmic background around World +Z
  ctrl.setAzimuth(0.75, 0); // Drag right -> camera orbits around +Z
  const spineR = projectWorldToViewport(rArena.viewProj, 0, 0, 24, 1280, 720);
  const noseR = projectWorldToViewport(rArena.viewProj, 0, 18, 24, 1280, 720); // hero's South-facing nose
  const bgNorthR = projectWorldToViewport(rArena.viewProj, 0, -220, -90, 1280, 720);

  ctrl.setAzimuth(-0.75, 0); // Drag left -> camera orbits opposite way around +Z
  const spineL = projectWorldToViewport(rArena.viewProj, 0, 0, 24, 1280, 720);
  const noseL = projectWorldToViewport(rArena.viewProj, 0, 18, 24, 1280, 720);
  const bgNorthL = projectWorldToViewport(rArena.viewProj, 0, -220, -90, 1280, 720);

  assert.ok(noseR[0] - spineR[0] > 8 && noseL[0] - spineL[0] < -8, 'Pointer drag must genuinely turn the standing 3D hero in 3D view');
  assert.ok(bgNorthR[0] < spineR[0] - 80 && bgNorthL[0] > spineL[0] + 80, 'Pointer drag must orbit background cosmos in locked 3D perspective with hero');

  // Direct unit check on buildArenaOrbitViewProj
  const vpTest = new Float32Array(16), eyeTest = new Float32Array(3);
  buildArenaOrbitViewProj(vpTest, eyeTest, { centerX: 50, centerY: -30, centerZ: 14, width: 1280, height: 720, camDist: 720, pitch: 0.78, azimuth: 0 });
  assert.ok(eyeTest[2] > 450 && eyeTest[1] < -450, 'Default Arena 3D camera sits in South-Above looking North-Down at 45°');
  game.destroy();
});

test('v55.0.0 Survivor relocates all top navigation & battle HUD overlays to the bottom-left corner with zero top sightline occlusion', () => {
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const survivorCss = fs.readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');

  // 1. All battle HUD items live inside #hud-corner-left in survivor.html
  assert.match(survivorHtml, /id="hud-corner-left"\s+class="hud-corner-left"/);
  assert.match(survivorHtml, /id="hud-corner-left"[\s\S]*class="hud-status-card"[\s\S]*class="battle-hud"[\s\S]*class="xp-hud"/);

  // 2. Arena fills top 0, and both .game-shell & .hud-corner-left dock at bottom-left (`top:auto; left:14px; bottom:...`)
  assert.match(survivorCss, /\.survivor-play #arena\{inset:0 0 var\(--shell-bottom\) 0/);
  assert.match(survivorCss, /\.survivor-play \.game-shell\{top:auto;left:14px;right:auto;bottom:calc\(var\(--shell-bottom\) \+ 10px\)/);
  assert.match(survivorCss, /\.survivor-play \.hud-corner-left\{position:absolute;z-index:6;top:auto;left:14px;bottom:58px/);
  assert.doesNotMatch(survivorCss, /\.survivor-play \.battle-hud\{top:|\.survivor-play \.xp-hud\{top:|\.survivor-play #boss-hud\{top:|\.survivor-play \.shrine-combo-hud\{[^}]*top:\d/);

  // 3. 3D Orbit Gimbal HUD pill renders in the bottom-left corner (never top-center py=74)
  const pillRects = [];
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
    roundRect(x, y, w, h, r) { pillRects.push({ x, y, w, h, r }); },
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 132 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArena = createMockRenderer();
  const arenaCanvas = createMockEventCanvas();
  const game = {
    canvas: arenaCanvas,
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: true,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.0,
    level: 1,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 0, y: 0 },
    player: { x: 0, y: 0, hp: 110, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(game, { renderer: rArena });
  arenaCanvas.emit('wheel', { deltaY: 100 });
  game.update(0.016);
  game.render();
  assert.equal(pillRects.length, 1, 'Gimbal HUD pill must draw 1 rounded pill when wheel scrolls');
  assert.ok(pillRects[0].x <= 24 && pillRects[0].y > 500, `Gimbal HUD pill must sit in bottom-left corner (got x=${pillRects[0].x}, y=${pillRects[0].y})`);
  game.destroy();
});

test('v65.0.0 100-Round Continuous Evolution (R001-R100): 5 sculpted 3D meshes, astronomical wonders, evolved weapons, Dream 3D upgrades & harmonic chord audio', () => {
  // 1. R001-R008: MatrixStack.orbitXY + procedural mesh library & thin-film shader uniforms
  const stack = new MatrixStack();
  stack.push().orbitXY(50, Math.PI * 0.5, 7);
  assert.ok(Math.abs(stack.current[12]) < 1e-4 && Math.abs(stack.current[13] - 50) < 1e-4 && Math.abs(stack.current[14] - 7) < 1e-4, 'MatrixStack.orbitXY must place point on XY circle and rotate heading along orbit angle');
  stack.pop();
  assert.equal(stack.depth, 0);

  const coreSrc = fs.readFileSync(new URL('../dist/webgl-3d-core.js', import.meta.url), 'utf8');
  for (const meshName of ['crescent3d', 'ringedDisc', 'crystalSpire', 'bellDome', 'twistedRibbon']) {
    assert.ok(coreSrc.includes(`${meshName}:`), `webgl-3d-core.js must register smooth-normal procedural mesh '${meshName}'`);
  }
  assert.ok(coreSrc.includes('uAniso > 0.65') && coreSrc.includes('uShadowMode > 1.5'), 'webgl-3d-core.js FRAG_SHADER must support thin-film iridescence and dual-corona halos');

  // 2. R009-R025: Astronomical Cosmic Wonders emit new sculpted 3D meshes with ZERO squares/boxes/gems/heads
  const rCosmos = createMockRenderer();
  draw3DCosmicSpaceProps(rCosmos, { x: 0, y: 0 }, 2200, 2200, 1.0, 3.2, false);
  assert.equal(rCosmos.stack.depth, 0);
  assert.equal(rCosmos.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rCosmos.calls.some(c => c.meshName === 'ringedDisc'), 'Deep cosmos must render relativistic accretion discs & Cassini planetary rings');
  assert.ok(rCosmos.calls.some(c => c.meshName === 'bellDome'), 'Deep cosmos must render supernova remnant & bipolar planetary nebula shells');
  assert.ok(rCosmos.calls.some(c => c.meshName === 'crystalSpire') && rCosmos.calls.some(c => c.meshName === 'twistedRibbon'), 'Deep cosmos must render twin-tail ice-nucleus comets');

  // 3. R026-R050: Survivor heroes, Star-Mew pet, bosses & all 4 evolved weapons emit sculpted 3D meshes while preserving exact head counts & zero gem
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 110 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rEvolved = createMockRenderer();
  const evolvedGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    hasStarPass: true,
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 3.6,
    level: 10,
    fireTimer: 0.1,
    shake: 0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 20, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: { orbit: 4 },
    shieldCooldown: 0,
    evolutions: new Set(['bone', 'frost', 'orbit', 'lightning']),
    shrines: [{ id: 1, kind: 'radiance', x: 130, y: -80, r: 42, charge: 0.5 }],
    pods: [{ id: 1, x: -130, y: 80, r: 20, hp: 40, maxHp: 60, flash: 0, opened: false }],
    petShots: [],
    enemies: [{ kind: 'boss', boss: true, stage: 3, x: 160, y: 40, r: 34, hp: 800, maxHp: 1000, age: 2.2, flash: 0, slow: 0, telegraph: 0.4 }],
    gems: [], hearts: [],
    shots: [{ x: 40, y: 0, vx: 420, vy: 0, r: 6, angle: 0, crit: true }],
    enemyShots: [],
    arcs: [{ ax: 0, ay: 0, bx: 160, by: 40, offset: 12, life: 0.2 }],
    rings: [{ x: 0, y: 0, r: 48, life: 0.5, color: '#ffe680' }],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(evolvedGame, { renderer: rEvolved });
  evolvedGame.render();
  assert.equal(rEvolved.stack.depth, 0);
  assert.equal(rEvolved.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rEvolved.calls.filter(c => c.meshName === 'head').length, 2, '1 non-dashing hero + 1 stage-3 boss must emit exact 2 head meshes');
  for (const m of ['crescent3d', 'ringedDisc', 'crystalSpire', 'bellDome', 'twistedRibbon']) {
    assert.ok(rEvolved.calls.some(c => c.meshName === m), `Evolved Arena 3D stage must render sculpted '${m}' meshes`);
  }
  evolvedGame.destroy();

  // 4. R051-R075: DreamGame characters, 16 cap dioramas, 6 chapters & stage props utilize all 5 new sculpted 3D meshes
  const rDream = createMockRenderer();
  for (const motif of ['moon', 'clock', 'dawn', 'bell', 'bridge']) {
    draw3DCapDiorama(rDream, { motif, accent: '#ffe49e', color: '#a2ead9' }, 1, 1.8, false);
  }
  draw3DLantern(rDream, { x: 400, y: 300, lit: true }, 0, { level: DREAM_LEVELS[2] }, 1.5);
  draw3DExitPortal(rDream, { level: DREAM_LEVELS[2], exitReady: () => true, mode: 'story' }, 1.5);
  draw3DWindCurrents(rDream, { camera: 1200, viewWidth: 1280, level: DREAM_LEVELS[1] }, 1.5, false);
  draw3DChapterArchitecture(rDream, { mode: 'story', chapterIndex: 2, camera: 200, viewWidth: 1280, level: DREAM_LEVELS[2], lanterns: [{ lit: true }], hazards: [], options: {} }, 1.5, { left: 200, width: 1280, camDist: 760 });
  assert.equal(rDream.stack.depth, 0);
  for (const m of ['crescent3d', 'ringedDisc', 'crystalSpire', 'bellDome', 'twistedRibbon']) {
    assert.ok(rDream.calls.some(c => c.meshName === m), `DreamGame 3D stage & dioramas must render sculpted '${m}' meshes`);
  }

  // 5. R076-R100: Multi-voice WebAudio harmonic chord synthesizer is safe with/without AudioContext
  assert.equal(typeof ArenaGame.prototype.chord, 'function');
  assert.doesNotThrow(() => {
    ArenaGame.prototype.chord.call({ sound: true, audio: null, lastAudio: 0 }, [523.25, 659.25, 783.99, 1046.5], 0.28, 'triangle', 0.03);
  });
});

test('v66.0.0 4-Pillar Evolution: Characters, Scenes, Animations & Dual-Game Story Chronicles', async () => {
  const { CHAPTER_LETTER_NOTES, getJourneyEchoSummary, validateDreamSave } = await import('../dist/dream-story.js');
  const { HERO_QUOTES, STAR_CHRONICLES, getUnlockedChronicles, validateSave } = await import('../dist/content.js');
  const { getWaveAnnouncement } = await import('../dist/engine.js');

  // 1. DreamGame 3D character micro-props, eye star-catchlights, NPC wisps & all 6 chapter scenes keep stack balanced
  const rChars = createMockRenderer();
  draw3DAshi(rChars, {
    body: { x: 240, y: 520, vx: 60, vy: -20, grounded: false, face: 1 },
    presentation: { hop: 0.2 },
    motion: { stride: 0.4, satchelAngle: -0.15 },
    faceView: { kind: 'curious', blink: 1, lookX: 0.3, lookY: -0.4, light: '#ffe4a8' },
    outfit: 'auto',
    capOpen: 0.5,
    time: 2.1,
    interaction: { nearMystery: true, soulBond: true },
  });
  draw3DShiguang(rChars, {
    soul: { x: 280, y: 450, vx: 90, vy: -30, alpha: 1, scale: 1, layer: 'world' },
    game: { level: DREAM_LEVELS[2] },
    time: 2.1,
    joyful: true,
  });
  draw3DCompanionCat(rChars, { x: 200, y: 520, time: 2.1, pawWave: true, happy: true, blink: 1 }, 1, 0);
  draw3DStoryNPC(rChars, { x: 320, y: 520, motif: 'book', near: true, talking: true, chapterIndex: 3 }, 2.1, false);
  draw3DStoryNPC(rChars, { x: 380, y: 520, motif: 'moth', near: true, talking: true, chapterIndex: 2, prop: 'theatre-ticket' }, 2.1, false);
  draw3DStoryNPC(rChars, { x: 440, y: 520, motif: 'clock', near: true, talking: true, chapterIndex: 4 }, 2.1, false);
  assert.equal(rChars.stack.depth, 0);
  for (const m of ['crystalSpire', 'crescent3d', 'twistedRibbon', 'ringedDisc', 'star3d']) {
    assert.ok(rChars.calls.some(c => c.meshName === m), `DreamGame v66 characters must render '${m}' details`);
  }

  for (let ch = 0; ch < 6; ch++) {
    const rScene = createMockRenderer();
    draw3DChapterArchitecture(
      rScene,
      { mode: 'story', chapterIndex: ch, camera: 160, viewWidth: 1280, level: DREAM_LEVELS[ch], lanterns: [{ lit: true }], hazards: [{ frozen: ch === 4 ? 1.5 : 0 }], options: {} },
      2.4,
      { left: 160, width: 1280, camDist: 760 }
    );
    assert.equal(rScene.stack.depth, 0, `Chapter ${ch + 1} architecture must leave matrix stack balanced`);
  }

  // 2. Survivor 3D hero variants, celebrating Nine-Mew astrolabe ring & new cosmic wonders (protoplanetary disc + Wolf-Rayet bubble)
  const rSurv = createMockRenderer();
  for (const variant of ['bone', 'witch', 'rogue']) {
    draw3DSurvivorHero(rSurv, { variant, time: 1.9, walking: true, dashing: variant === 'rogue', attackPulse: 0.4, celebrate: 0.2 });
  }
  draw3DStarMewPet(rSurv, { royal: true, celebrating: true, time: 1.9, reducedMotion: false });
  assert.equal(rSurv.stack.depth, 0);
  assert.equal(rSurv.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rSurv.calls.filter(c => c.meshName === 'head').length, 3, 'Each of the 3 hero variants emits exact 1 head mesh');

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 2600, 2600, 3.2, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#e8b678'), 'Cosmic space must include protoplanetary debris discs');
  assert.ok(rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#72e6ff'), 'Cosmic space must include Wolf-Rayet wind bubbles');

  // 3. Dual-Game Narrative Upgrades: Postman Margin Notes, Journey Echo Chronicle, Hero Quotes & Star Sea Chronicles
  assert.equal(CHAPTER_LETTER_NOTES.length, 6);
  for (const item of CHAPTER_LETTER_NOTES) {
    assert.ok(item.signer.length >= 4 && item.note.length >= 16);
  }
  const dreamSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, (_, i) => ({ completed: i < 4, bestStars: 3, bestMemories: 3, bestTime: 45, bestDeaths: 0, runs: 1 })),
    choices: { letter: 'send', clock: null },
    discoveredEndings: [],
  });
  const echo = getJourneyEchoSummary(dreamSave, { firstTicketCollected: true, greenhouseBloomed: true });
  assert.equal(echo.completed, 4);
  assert.ok(echo.whispers.some(w => w.includes('去程票')));
  assert.ok(echo.whispers.some(w => w.includes('最后一粒种子')));
  assert.ok(echo.whispers.some(w => w.includes('第三章回信')));

  for (const heroId of ['bone', 'witch', 'rogue']) {
    assert.ok(HERO_QUOTES[heroId]?.motto && HERO_QUOTES[heroId]?.dawnLine && HERO_QUOTES[heroId]?.retryLine);
  }
  assert.equal(STAR_CHRONICLES.length, 6);
  const freshChronicles = getUnlockedChronicles(validateSave({ version: 1 }));
  assert.equal(freshChronicles.filter(c => c.unlocked).length, 1);
  const veteranSave = validateSave({
    version: 1,
    unlockedCharacters: ['bone', 'witch', 'rogue'],
    stats: { runs: 5, kills: 320, bosses: 2, wins: 1, bestTime: 300, maxLevel: 12, bestScore: 9800 },
  });
  assert.equal(getUnlockedChronicles(veteranSave).filter(c => c.unlocked).length, 6);
  assert.match(getWaveAnnouncement(3), /^第 3 波 · /);
  assert.match(getWaveAnnouncement(10), /破晓/);
});

test('v67.0.0 4-Pillar Evolution: 16 Cap Dioramas, 10 Festival Hosts, 3-Stage Bosses, Gravitational Lensing & Companion Bonds', async () => {
  const { COMPANION_BONDS, KEEPSAKE_WHISPERS, getCompanionBonds, validateDreamSave } = await import('../dist/dream-story.js');
  const { SYNERGY_LORE, ENEMY_LORE } = await import('../dist/content.js');

  // 1. All 16 Cap Diorama motifs + 10 Seasonal Festival Host NPCs + Whale/Keeper Story NPCs + Festival Architecture
  const rDream = createMockRenderer();
  for (const motif of ['station', 'sprout', 'moon', 'whale', 'clock', 'dawn', 'pumpkin', 'table', 'bell', 'firework', 'nian', 'rabbit', 'heart', 'boat', 'bridge', 'snow']) {
    draw3DCapDiorama(rDream, { motif, color: '#a2ead9', accent: '#ffe49e' }, 0.9, 2.2, false);
  }
  for (const festivalId of ['halloween', 'thanksgiving', 'christmas', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn']) {
    draw3DFestivalNPC(rDream, { festivalId, x: 300, y: 520, lookX: 0.5, near: true, time: 2.2, reducedMotion: false });
  }
  draw3DStoryNPC(rDream, { x: 360, y: 520, motif: 'whale', near: true, talking: true, capOpen: true, form: 'soul' }, 2.2, false);
  draw3DStoryNPC(rDream, { x: 420, y: 520, motif: 'keeper', near: true, talking: true, prop: 'greenhouse-can' }, 2.2, false);
  draw3DChapterArchitecture(
    rDream,
    { mode: 'festival', chapterIndex: 0, camera: 120, viewWidth: 1280, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    2.2,
    { left: 120, width: 1280, camDist: 760 }
  );
  assert.equal(rDream.stack.depth, 0);
  assert.ok(rDream.calls.some(c => c.meshName === 'gear3d'), 'Mr. Gui near/talking state renders floating chrono-escapement gear');

  // 2. Survivor 3-Stage Bosses, Astral Shrine ribbon helix, Gravitational Einstein-Ring Quasar & Cat's Eye Nebula
  const rBoss = createMockRenderer();
  for (const stage of [1, 2, 3]) {
    draw3DArenaEnemy(rBoss, { kind: 'boss', boss: true, stage, r: 34, age: 2.4, telegraph: 0.3, flash: 0 }, 2.4, false);
  }
  draw3DAstralShrine(rBoss, { x: 0, y: 0, kind: 'frenzy', charge: 0.6 }, 2.4, false);
  assert.equal(rBoss.stack.depth, 0);
  assert.equal(rBoss.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rBoss.calls.filter(c => c.meshName === 'head').length, 3, 'Each of the 3 boss stages emits exact 1 head mesh');

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 3.6, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#7ce8ff'), 'Cosmic space must include Gravitational Einstein-Ring Lensing Quasars');
  assert.ok(rSpace.calls.some(c => c.meshName === 'crystalSpire' && c.color === '#aefaff'), 'Cosmic space must include Cat\'s Eye Nebula polar micro-jets');

  // 3. Companion Bond Dossiers, Keepsake Whispers, Synergy Lore & Enemy Ecological Lore
  assert.equal(COMPANION_BONDS.length, 6);
  assert.equal(KEEPSAKE_WHISPERS.length, 6);
  const earlyBonds = getCompanionBonds(validateDreamSave({ version: 1 }));
  assert.equal(earlyBonds.filter(b => b.unlocked).length, 3);
  const fullSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 40, bestDeaths: 0, runs: 1 })),
    choices: { letter: 'send', clock: 'release' },
    discoveredEndings: ['dawn'],
  });
  const fullBonds = getCompanionBonds(fullSave, { firstTicketCollected: true, greenhouseBloomed: true });
  assert.equal(fullBonds.filter(b => b.unlocked).length, 6);
  assert.ok(fullBonds.find(b => b.id === 'keeper').echo.includes('松开了钟摆'));
  assert.ok(fullBonds.find(b => b.id === 'light').echo.includes('送往黎明'));

  for (const synId of ['soul-ring', 'thunder', 'bone-storm', 'frost-nova']) {
    assert.ok(SYNERGY_LORE[synId]?.length >= 16);
  }
  for (const enemyId of ['ghost', 'bat', 'slime', 'mage', 'charger', 'boss']) {
    assert.ok(ENEMY_LORE[enemyId]?.length >= 18);
  }
});

test('v68.0.0 4-Pillar Evolution: 11 Festive Crowns, 6 High-Sky Chapters, 5 Enemy Archetypes, M51/Supernova Wonders & Synergy Hints', async () => {
  const { ENDING_CONSTELLATION_GUIDE, getEndingConstellationView, validateDreamSave } = await import('../dist/dream-story.js');
  const { UPGRADES, UPGRADE_WHISPERS, getUpgradeSynergyHint } = await import('../dist/content.js');

  // 1. Ashi all 11 Festive Hats & Crowns + Chapters 0..5 High-Sky Celestial Wonders
  const rAshi = createMockRenderer();
  for (const outfit of ['halloween', 'christmas', 'thanksgiving', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn', 'starlight']) {
    draw3DAshi(rAshi, {
      body: { x: 240, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
      presentation: { hop: 0 },
      motion: { stride: 0 },
      faceView: { kind: 'joy', blink: 1, lookX: 0, lookY: -0.5, light: '#ffe4a8' },
      outfit,
      capOpen: 0,
      time: 1.7,
    });
  }
  assert.equal(rAshi.stack.depth, 0);

  for (const ch of [0, 1]) {
    const rSky = createMockRenderer();
    draw3DChapterArchitecture(
      rSky,
      { mode: 'story', chapterIndex: ch, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[ch], lanterns: [{ lit: true }], hazards: [], options: {} },
      1.7,
      { left: 0, width: 1600, camDist: 760 }
    );
    assert.equal(rSky.stack.depth, 0);
  }

  // 2. All 5 Non-Boss Enemy Archetypes + Supernova Remnant & Whirlpool M51 Twin Spiral Galaxies
  const rEnemies = createMockRenderer();
  for (const kind of ['ghost', 'bat', 'slime', 'mage', 'charger']) {
    draw3DArenaEnemy(rEnemies, { kind, r: 16, age: 1.8, telegraph: kind === 'charger' ? 0.25 : 0, flash: 0 }, 1.8, false);
  }
  assert.equal(rEnemies.stack.depth, 0);
  assert.equal(rEnemies.calls.filter(c => c.meshName === 'gem').length, 0);

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 2.8, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ff6e9c'), 'Cosmic space must include Supernova Remnant synchrotron filaments');
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#9ecbff'), 'Cosmic space must include Whirlpool M51 twin spiral galaxies');

  // 3. Ending Constellation Sky Atlas & Live Upgrade Synergy Hints
  assert.equal(ENDING_CONSTELLATION_GUIDE.length, 3);
  const partialSky = getEndingConstellationView(validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 42, bestDeaths: 0, runs: 1 })),
    choices: { letter: 'send', clock: 'release' },
    discoveredEndings: ['dawn'],
  }));
  assert.equal(partialSky.length, 3);
  assert.equal(partialSky.find(s => s.id === 'dawn').current, true);
  assert.equal(partialSky.find(s => s.id === 'dawn').discovered, true);
  assert.equal(partialSky.find(s => s.id === 'lanterns').discovered, false);
  assert.ok(partialSky.find(s => s.id === 'lanterns').summary.includes('回信线索'));

  for (const u of UPGRADES) {
    assert.ok(UPGRADE_WHISPERS[u.id]?.length >= 8, `Upgrade '${u.id}' must have an astral whisper`);
  }
  const partHint = getUpgradeSynergyHint('freeze', { freeze: 1, blast: 2 });
  assert.equal(partHint.ready, false);
  assert.ok(partHint.text.includes('极寒星爆'));
  const readyHint = getUpgradeSynergyHint('freeze', { freeze: 3, blast: 4 });
  assert.equal(readyHint.ready, true);
  assert.ok(readyHint.text.includes('立即觉醒'));
  assert.equal(getUpgradeSynergyHint('freeze', { freeze: 4, blast: 4 }), null);
});

test('v69.0.0 4-Pillar Evolution: Special Platforms, Boing Mushroom Halo, M87* Blazar & Pleiades M45, 12-Riddle Archive & Star Almanac', async () => {
  const { PUZZLE_ECHO_REFLECTIONS, getSolvedRiddleArchive, validateDreamSave } = await import('../dist/dream-story.js');
  const { META_UPGRADES, META_LORE, getDailyAlmanac } = await import('../dist/content.js');

  // 1. DreamGame special 3D platforms (`gift`, `starbridge`, `dragonboat`), boing mushroom halo & Shiguang pocket ticket
  const rDream = createMockRenderer();
  for (const kind of ['gift', 'starbridge', 'dragonboat']) {
    draw3DPlatform(rDream, { x: 180, y: 420, w: 140, h: 18, kind }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], options: {} }, 2.1);
  }
  draw3DMushroom(rDream, { x: 260, y: 520, w: 56, boing: 0.65 }, { chapterIndex: 1, options: {} }, 2.1);
  draw3DShiguang(rDream, {
    soul: { x: 300, y: 460, vx: 40, vy: -15, alpha: 1, scale: 1, layer: 'world' },
    game: { level: DREAM_LEVELS[0] },
    time: 2.1,
    joyful: true,
  });
  assert.equal(rDream.stack.depth, 0);
  assert.ok(rDream.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffb8d2'), 'Bouncing mushroom emits fairy-spore boing ring');

  // 2. Survivor M87* Relativistic Blazar Jet & Pleiades M45 Seven Sisters Reflection Nebula
  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 3.1, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ff9e48'), 'Cosmic space must include M87* relativistic accretion discs');
  assert.ok(rSpace.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#74c8ff'), 'Cosmic space must include Pleiades M45 sapphire reflection dust wisps');

  // 3. 12-Riddle Echo Archive, Bonesmith Meta Lore & Deterministic Daily Star Almanac
  assert.equal(Object.keys(PUZZLE_ECHO_REFLECTIONS).length, 12);
  const riddles = getSolvedRiddleArchive(validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, (_, i) => ({ completed: i < 2, bestStars: 3, bestMemories: 3, bestTime: 45, bestDeaths: 0, runs: 1 })),
    riddles: { 'platform-0': { solved: true }, 'greenhouse-1': { solved: true } },
  }));
  assert.equal(riddles.length, 12);
  assert.equal(riddles.filter(r => r.solved).length, 2);
  assert.ok(riddles.find(r => r.id === 'platform-0').reflection.includes('灯芯私语'));

  for (const m of META_UPGRADES) {
    assert.ok(META_LORE[m.id]?.includes('工坊匠语'));
  }
  const almA = getDailyAlmanac('2026-12-02');
  const almB = getDailyAlmanac('2026-12-02');
  assert.deepEqual(almA, almB);
  assert.ok(almA.omen.length >= 6 && almA.motto.length >= 12);
});

test('v70.0.0 Milestone Edition: Skullcap Crown-Latch, Checkpoint Weather-Vane, Magnetar & Sombrero M104, 16 Encore Notes & Run Chronicle', async () => {
  const { STAGE_ENCORE_NOTES } = await import('../dist/cap-book.js');
  const { CAP_SCENES } = await import('../dist/dream-cap-story.js');
  const { ACHIEVEMENTS, ACHIEVEMENT_EPIGRAPHS, buildRunStorySummary } = await import('../dist/content.js');

  // 1. Ashi open skullcap crown-latch, Shiguang crescent hairpin, active checkpoint weather-vane & trail signposts
  const rDream = createMockRenderer();
  draw3DAshi(rDream, {
    body: { x: 200, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { hop: 0 },
    motion: { stride: 0 },
    faceView: { kind: 'open', blink: 1, lookX: 0, lookY: -0.5, light: '#ffe4a8' },
    outfit: 'everyday',
    capScene: CAP_SCENES[0],
    capOpen: 1,
    time: 2.0,
  });
  draw3DShiguang(rDream, {
    soul: { x: 240, y: 460, vx: 20, vy: -10, alpha: 1, scale: 1, layer: 'world' },
    game: { level: DREAM_LEVELS[0] },
    time: 2.0,
    joyful: true,
  });
  draw3DCheckpoint(rDream, { x: 320, y: 520 }, { checkpoint: { x: 320 }, level: DREAM_LEVELS[0], options: {} }, 2.0);
  draw3DTrailSignposts(rDream, { camera: 0, viewWidth: 1280, body: { x: DREAM_LEVELS[0].signs?.[0]?.x || 240 }, level: DREAM_LEVELS[0] }, 2.0, false);
  assert.equal(rDream.stack.depth, 0);
  assert.ok(rDream.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe394'), 'Active checkpoint & open skullcap render gilded crescent details');

  // 2. Magnetar Dipolar Loops (`pick === 11`) & Sombrero Edge-On Dust-Lane Galaxy `M104` (`pick === 22`)
  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 2.5, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'thinTorus' && c.color === '#c6a2ff'), 'Cosmic space must include Magnetar dipolar magnetic field loops');
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#c89664'), 'Cosmic space must include Sombrero M104 equatorial dust lanes');

  // 3. All 16 Cap-Scene Encore Notes, 8 Achievement Epigraphs & Dynamic Post-Run Battle Chronicles
  assert.equal(Object.keys(STAGE_ENCORE_NOTES).length, 16);
  for (const scene of CAP_SCENES) {
    assert.ok(STAGE_ENCORE_NOTES[scene.id]?.includes('幕后谢幕'), `Cap scene '${scene.id}' must have a backstage encore note`);
  }
  for (const ach of ACHIEVEMENTS) {
    assert.ok(ACHIEVEMENT_EPIGRAPHS[ach.id]?.includes('星盘铭记'));
  }
  const winChronicle = buildRunStorySummary({ won: true, time: 300, bosses: 3, level: 15 }, 'witch');
  assert.ok(winChronicle.includes('骨巫') && winChronicle.includes('破晓晨光') && winChronicle.includes('3 尊'));
  const retryChronicle = buildRunStorySummary({ won: false, time: 95, bosses: 1, level: 7 }, 'rogue');
  assert.ok(retryChronicle.includes('夜骨') && retryChronicle.includes('第 4 波') && retryChronicle.includes('1 尊'));
});

test('v71.0.0 upgrades 3D Feather-Aegis/Moss-Firefly/Enemy-Shot Trails, Veil/Lost-Chest/Triple-Star/Butterfly-Nebula M2-9 & Pause/Affinity Lore', async () => {
  const { draw3DAshi, draw3DCompanionCat } = await import('../dist/dream-3d-characters.js');
  const { draw3DVeil, draw3DStoryTableauxAccents } = await import('../dist/dream-3d-stage.js');
  const { draw3DArenaEnemyShot, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { CHAPTERS, CHAPTER_PAUSE_WHISPERS, getPauseCompanionshipWhisper } = await import('../dist/dream-story.js');
  const { CHARACTERS, HERO_AFFINITIES, getArenaPauseWhisper } = await import('../dist/content.js');
  const { DREAM_LEVELS } = await import('../dist/dream-engine-base.js');

  // 1. Ashi Feather-Talisman Breeze Ribbons, Landing Ripple & Moss Cat Playful Firefly
  const rDream = createMockRenderer();
  draw3DAshi(rDream, {
    body: { x: 200, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { hop: 0, rig: { openingWorld: { x: 200, y: 450 } } },
    motion: { phase: 0, speed: 0, rise: 0, fall: 0, landing: 0.55, legs: [], arms: [] },
    faceView: { kind: 'joy', blink: 1, lookX: 0.2, lookY: 0 },
    dress: { coat: '#d58a76', trim: '#f2e0c4', hat: '#6d918b' },
    outfit: 'default',
    capOpen: 0,
    featherCharges: 2,
    time: 2.2,
    yaw: 1.36,
  });
  draw3DCompanionCat(rDream, { x: 240, y: 520, time: 2.2, happy: true, pawWave: true, blink: 1 }, 1, 0);
  draw3DVeil(rDream, { x: 380, y: 360, w: 34, h: 160, plateId: 'p0' }, { barrierOpen: () => true, level: DREAM_LEVELS[0] }, 2.2, false);
  draw3DStoryTableauxAccents(rDream, {
    level: DREAM_LEVELS[0],
    lostCase: { getView: () => ({ visible: true, available: true, phase: 'open', opened: true, solvedVariants: [0], box: { x: 420, y: 520 } }) },
  }, 2.2, false);
  assert.equal(rDream.stack.depth, 0);
  assert.ok(rDream.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#9cf5df'), 'Feather charges must render wind-cushion ringedDisc');
  assert.ok(rDream.calls.some(c => c.meshName === 'star3d' && c.color === '#d8ff9e'), 'Playful Moss Cat must summon orbiting firefly star3d');
  assert.ok(rDream.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe59e'), 'Opened lost-case chest must hover brass magnifier aura');

  // 2. Sizzling Enemy Shot Ember Ribbon + Hierarchical Triple-Star (`pick === 9`) & Butterfly Nebula `M2-9` (`pick === 17`)
  const rShot = createMockRenderer();
  draw3DArenaEnemyShot(rShot, { x: 40, y: -20, vx: 120, vy: 60, r: 7, boss: false }, 1.6, false);
  assert.equal(rShot.stack.depth, 0);
  assert.equal(rShot.calls.filter(c => c.meshName === 'head' || c.meshName === 'gem').length, 0);
  assert.ok(rShot.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ff8c42'));

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 0.2, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ff9e78'), 'Cosmic space must include Hierarchical Triple-Star outer orbit');
  assert.ok(rSpace.calls.some(c => c.meshName === 'wing' && c.color === '#ff7eb8'), 'Cosmic space must include Butterfly Bipolar Nebula M2-9 ionized wings');

  // 3. Chapter Pause Companionship Whispers & Hero Signature Synergy Affinities + Arena Pause Whispers
  assert.equal(Object.keys(CHAPTER_PAUSE_WHISPERS).length, CHAPTERS.length);
  for (let i = 0; i < CHAPTERS.length; i++) {
    const pw = getPauseCompanionshipWhisper(i, null);
    assert.ok(pw.startsWith(CHAPTERS[i].title) && pw.includes('·'));
  }
  const festPause = getPauseCompanionshipWhisper(0, { title: '上元灯会', npc: { name: '小灯匠' } });
  assert.ok(festPause.startsWith('上元灯会') && festPause.includes('小灯匠'));

  for (const hero of CHARACTERS) {
    assert.ok(HERO_AFFINITIES[hero.id]?.badge.includes('本命共鸣'));
  }
  assert.ok(getArenaPauseWhisper({ wave: 4, level: 7 }, 'witch').includes('骨巫'));
  assert.ok(getArenaPauseWhisper({ boss: { name: '永夜骨王' } }, 'rogue').includes('永夜骨王'));
});

test('v72.0.0 upgrades Shiguang Envelope Satchel, Sanctuary Gate Sundial, 3-Hero Regalia, 26/26 Helix/Antennae Cosmos & Festival/Shrine Lore', async () => {
  const { draw3DShiguang } = await import('../dist/dream-3d-characters.js');
  const { draw3DExitPortal, draw3DPlateAndSemaphore, draw3DSpiritTether } = await import('../dist/dream-3d-stage.js');
  const { draw3DSurvivorHero, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { FESTIVALS, FESTIVAL_MEMORY_POSTSCRIPTS, getFestivalPostscript } = await import('../dist/dream-festivals.js');
  const { ASTRAL_WONDERS_LORE } = await import('../dist/content.js');
  const { DREAM_LEVELS } = await import('../dist/dream-engine-base.js');

  // 1. Shiguang World-Flight Envelope Satchel & Sanctuary Gate Sundial + Plate Chime + Spirit Tether Rings
  const rDream = createMockRenderer();
  draw3DShiguang(rDream, {
    soul: { x: 260, y: 440, vx: 35, vy: -12, alpha: 1, scale: 1, layer: 'world' },
    game: { level: DREAM_LEVELS[0] },
    time: 2.5,
    joyful: true,
  });
  draw3DExitPortal(rDream, { level: DREAM_LEVELS[0], exitReady: () => true, options: {} }, 2.5);
  draw3DPlateAndSemaphore(rDream, { id: 'p0', x: 300, y: 520, w: 64 }, {
    mode: 'story',
    chapterIndex: 0,
    plateState: new Map([['p0', true]]),
    lanterns: [{ lit: true }],
    level: { barriers: [{ plateId: 'p0', x: 420 }] },
  });
  draw3DSpiritTether(rDream, { rig: { openingWorld: { x: 220, y: 470 } } }, { x: 280, y: 430, alpha: 1, layer: 'world' }, '#a2ead9', 2.5, false);
  assert.equal(rDream.stack.depth, 0);
  assert.ok(rDream.calls.some(c => c.meshName === 'softBox' && c.color === '#fff4dc'), 'Shiguang world flight must carry winged envelope satchel');
  assert.ok(rDream.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe49e'), 'Open Sanctuary Gate must crown arch with crescent sundial');

  // 2. All 3 Survivor Heroes Back/Hip Regalia (exact 1 `head` each, 0 `gem`)
  for (const variant of ['bone', 'witch', 'rogue']) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, { variant, time: 1.8, walking: true, facing: 1 });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
  }

  // 3. Complete 26/26 Deep-Space Catalog: Helix Nebula (`pick === 3`) & Antennae Starburst Galaxies (`pick === 13`)
  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 0.2, 2.8, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#58ecff'), 'Cosmic space must include Helix Planetary Nebula NGC 7293');
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ff82b8'), 'Cosmic space must include Antennae Starburst Galaxies NGC 4038/4039');

  // 4. All 10 Seasonal Festival Postscripts & 4 Astral Wonders Lore Entries
  assert.equal(Object.keys(FESTIVAL_MEMORY_POSTSCRIPTS).length, FESTIVALS.length);
  for (const f of FESTIVALS) {
    assert.ok(getFestivalPostscript(f.id).includes('佳节附言'), `Festival '${f.id}' must include keepsake postscript`);
  }
  assert.equal(ASTRAL_WONDERS_LORE.length, 4);
});

test('v73.0.0 upgrades Story NPC Halos/Pins, 6-Chapter Foreground Micro-Scenery, Nine-Mew Stabilizer Wings, Hoag/Betelgeuse Deep-Field & Boss/Lost-Case Lore', async () => {
  const { draw3DStoryNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DChapterArchitecture } = await import('../dist/dream-3d-architecture.js');
  const { draw3DStarMewPet, draw3DArenaEnemy, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { LOST_CASE_REUNION_NOTES } = await import('../dist/cap-book.js');
  const { LOST_CASES } = await import('../dist/dream-lost-cases.js');
  const { BOSS_STAGE_LORE, getStarMewCompanionNote } = await import('../dist/content.js');
  const { DREAM_LEVELS } = await import('../dist/dream-engine-base.js');

  // 1. Story NPCs (`whale`, `moth`, `keeper`) + 6-Chapter 3D Architecture Foreground Accents
  const rNpc = createMockRenderer();
  draw3DStoryNPC(rNpc, { motif: 'whale', x: 200, y: 420, near: true, capOpen: true, form: 'soul' }, 2.0, false);
  draw3DStoryNPC(rNpc, { motif: 'moth', chapterIndex: 0, x: 320, y: 520, near: true }, 2.0, false);
  draw3DStoryNPC(rNpc, { motif: 'keeper', prop: 'post-letter', x: 460, y: 520, near: true }, 2.0, false);
  for (let ch = 0; ch < 6; ch++) {
    draw3DChapterArchitecture(rNpc, { mode: 'story', chapterIndex: ch, camera: 0, viewWidth: 960, level: DREAM_LEVELS[ch], lanterns: [] }, 2.0);
  }
  assert.equal(rNpc.stack.depth, 0);
  assert.ok(rNpc.calls.some(c => c.meshName === 'crescent3d' && c.color === '#f2cf88'), 'Moth conductor/usher must wear brass crescent lapel brooch');
  assert.ok(rNpc.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe29a'), 'Coast foreground gantry gear must include brass escapement pawl');

  // 2. Nine-Mew Pet Stabilizer Wings + Enemy Hit-Spark Ripple + Hoag's Ring Galaxy & Betelgeuse Dust Shell
  const rPet = createMockRenderer();
  draw3DStarMewPet(rPet, { royal: true, celebrating: true, time: 2.4 });
  assert.equal(rPet.stack.depth, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'head' || c.meshName === 'gem').length, 0);
  assert.ok(rPet.calls.some(c => c.meshName === 'wing' && c.color === '#ffe898'), 'Nine-Mew jetpack must mount stabilizer wings');
  assert.ok(rPet.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#9ef6ff'), 'Celebrating Nine-Mew must project holographic halo');

  const rHit = createMockRenderer();
  draw3DArenaEnemy(rHit, { kind: 'bat', r: 16, age: 1.2, flash: 0.15, slow: 0, telegraph: 0 }, 1.2, false);
  assert.equal(rHit.stack.depth, 0);
  assert.ok(rHit.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#fff0a8'), 'Flashing hit enemy must emit impact star-ripple');

  const rDeep = createMockRenderer();
  draw3DCosmicSpaceProps(rDeep, { x: 0, y: 0 }, 4200, 4200, 0.25, 3.0, false);
  assert.equal(rDeep.stack.depth, 0);
  assert.equal(rDeep.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rDeep.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#72c8ff'), 'Deep field must include Hoag Ring Galaxy');
  assert.ok(rDeep.calls.some(c => c.meshName === 'sphere' && c.color === '#ff6b4a'), 'Deep field must include Betelgeuse Red Supergiant');

  // 3. Lost-and-Found Reunion Notes, 3-Stage Boss Chronicle & Nine-Mew Post-Run Note
  assert.equal(Object.keys(LOST_CASE_REUNION_NOTES).length, LOST_CASES.length);
  for (const lc of LOST_CASES) {
    assert.ok(LOST_CASE_REUNION_NOTES[lc.id]?.includes('结案后记'));
  }
  assert.equal(BOSS_STAGE_LORE.length, 3);
  assert.ok(getStarMewCompanionNote({ won: true, kills: 128 }, 'standard').includes('128'));
});

test('v74.0.0 upgrades 16-Act Cap Prosceniums, Festival Pavilion Chimes, Moon-Mirror Astrolabe, 3-Stage Boss Vortexes, Fermi Bubbles & Choice/Mode Lore', async () => {
  const { draw3DCapDiorama } = await import('../dist/dream-3d-characters.js');
  const { draw3DChapterArchitecture } = await import('../dist/dream-3d-architecture.js');
  const { draw3DStoryTableauxAccents } = await import('../dist/dream-3d-stage.js');
  const { draw3DAstralShrine, draw3DMeteorPod, draw3DArenaEnemy, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { CHOICE_HEART_ECHOES, getStoryChoiceEcho } = await import('../dist/dream-story.js');
  const { MODE_STAR_PROLOGUES } = await import('../dist/content.js');
  const { DREAM_LEVELS } = await import('../dist/dream-engine-base.js');

  // 1. 16-Act Cap-Theatre Brass Footlight Proscenium, Festival Pavilion Chimes & Moon-Mirror Astrolabe Ring
  const rDream = createMockRenderer();
  draw3DCapDiorama(rDream, { motif: 'station', color: '#a2ead9', accent: '#ffe49e' }, 1.0, 2.0, false);
  draw3DChapterArchitecture(rDream, { mode: 'festival', chapterIndex: 0, camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], lanterns: [{ lit: true }] }, 2.0);
  draw3DStoryTableauxAccents(rDream, {
    level: DREAM_LEVELS[2],
    moonPlay: { getView: () => ({ mirror: { x: 420, y: 360, angle: 0.6 }, anchor: { x: 420, y: 520 }, illuminated: true, targets: [], beam: [] }) },
  }, 2.0, false);
  assert.equal(rDream.stack.depth, 0);
  assert.ok(rDream.calls.some(c => c.meshName === 'torus' && c.color === '#ebd094'), 'Cap-theatre stage must mount brass footlight proscenium rim');
  assert.ok(rDream.calls.some(c => c.meshName === 'lowSphere' && c.color === '#fff3c4'), 'Cap-theatre stage must include glowing footlight pearls');
  assert.ok(rDream.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#dcd0f8'), 'Illuminated Moon-Mirror must project rotating astrolabe aura');

  // 2. Astral Shrine Ascension Crown, Meteor Pod Hit Ring, 3-Stage Boss Regalia/Vortex & (0,0) Galactic Fermi Bubbles
  const rShrine = createMockRenderer();
  draw3DAstralShrine(rShrine, { id: 1, kind: 'frenzy', x: 80, y: -40, r: 44, charge: 0.75 }, 2.2, false);
  draw3DMeteorPod(rShrine, { id: 2, x: -90, y: 50, flash: 0.2 }, 2.2, false);
  assert.equal(rShrine.stack.depth, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'head' || c.meshName === 'gem').length, 0);
  assert.ok(rShrine.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffffff'), 'Charging Astral Shrine must elevate luminous ringedDisc crown');
  assert.ok(rShrine.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe699'), 'Hit Meteor Pod must expand golden ringedDisc ripple');

  const rBoss = createMockRenderer();
  for (const stage of [1, 2, 3]) {
    draw3DArenaEnemy(rBoss, { kind: 'boss', boss: true, stage, r: 34, age: 2.5, telegraph: 0.4, flash: 0 }, 2.5, false);
  }
  assert.equal(rBoss.stack.depth, 0);
  assert.equal(rBoss.calls.filter(c => c.meshName === 'head').length, 3, '3 boss stages must emit exact 3 head meshes');
  assert.equal(rBoss.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(rBoss.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ff788e'), 'Stage 1 Boss must curl phantom lantern smoke');
  assert.ok(rBoss.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ff3b4e'), 'Stage 2 Boss windup must spin crimson halberd vortex');
  assert.ok(rBoss.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ff2e4c'), 'Stage 3 Boss must anchor royal crimson floor vortex');

  const rGal = createMockRenderer();
  draw3DCosmicSpaceProps(rGal, { x: 0, y: 0 }, 1600, 1200, 0.25, 2.8, false);
  assert.equal(rGal.stack.depth, 0);
  assert.equal(rGal.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox' || c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rGal.calls.some(c => c.meshName === 'bellDome' && c.color === '#9e7eff'), 'Origin Spiral Galaxy must feature bipolar relativistic Fermi gamma-ray bubbles');

  // 3. Story Choice Heart-Echoes & Survivor Mode Star Prologues
  assert.equal(Object.keys(CHOICE_HEART_ECHOES).length, 4);
  assert.ok(getStoryChoiceEcho('letter', 'send').includes('回信心声'));
  assert.ok(getStoryChoiceEcho('clock', 'hold').includes('回信心声'));
  assert.equal(getStoryChoiceEcho('unknown', 'x'), '');
  for (const m of ['standard', 'endless', 'daily']) {
    assert.ok(MODE_STAR_PROLOGUES[m]?.includes('星图序章'));
  }
});

test('v75.0.0 Milestone Edition upgrades Ashi soulBond seal, Festival Herald brooches & streamers, Book/Stage/Lantern/Gift halos, 5 Enemy details, 9 Constellations, Tactical & Storm buffs, and Stamp/Ending/Evolution/Workshop narrative lore', async () => {
  const { draw3DAshi, draw3DFestivalNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DPlatform, draw3DLantern, draw3DFestivalGift, draw3DMemory } = await import('../dist/dream-3d-stage.js');
  const { draw3DArenaEnemy, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { STAMPS, ENDINGS, STAMP_POSTMARK_INSCRIPTIONS, getStampInscription, ENDING_EPILOGUE_POSTSCRIPTS, getEndingPostscript } = await import('../dist/dream-story.js');
  const { META_UPGRADES, EVOLUTION_EPIGRAPHS, getWorkshopMasteryWhisper, buildRunStorySummary } = await import('../dist/content.js');

  // 1. Ashi soulBond Chest Heart-Link Compass Seal + Festival Host Herald Brooch & Celebratory Silk Streamers
  const ashiCalm = createMockRenderer();
  draw3DAshi(ashiCalm, {
    body: { x: 100, y: 300, vx: 0, vy: 0, onGround: true, face: 1 },
    dress: { coat: '#3b648c', scarf: '#e0816c' },
    motion: {},
    presentation: {},
    faceView: { kind: 'neutral', blink: 1, lookX: 0, lookY: 0 },
    interaction: { soulBond: false },
    time: 1.2,
  });
  const ashiBonded = createMockRenderer();
  draw3DAshi(ashiBonded, {
    body: { x: 100, y: 300, vx: 0, vy: 0, onGround: true, face: 1 },
    dress: { coat: '#3b648c', scarf: '#e0816c' },
    motion: {},
    presentation: {},
    faceView: { kind: 'attentive', attentive: true, blink: 1, lookX: 0, lookY: 0 },
    interaction: { soulBond: true },
    time: 1.2,
  });
  assert.ok(
    ashiBonded.calls.filter(c => c.meshName === 'ringedDisc').length > ashiCalm.calls.filter(c => c.meshName === 'ringedDisc').length,
    'Ashi soulBond should awaken her chest Heart-Link Astrolabe ringedDisc seal',
  );

  const hostFar = createMockRenderer();
  draw3DFestivalNPC(hostFar, { festivalId: 'lantern', x: 220, y: 340, near: false, time: 1.5 });
  const hostNear = createMockRenderer();
  draw3DFestivalNPC(hostNear, { festivalId: 'lantern', x: 220, y: 340, near: true, time: 1.5 });
  assert.ok(hostFar.calls.some(c => c.meshName === 'crescent3d'), 'Festival host should wear Crescent-Star Herald Brooch');
  assert.ok(
    hostNear.calls.filter(c => c.meshName === 'twistedRibbon').length >= hostFar.calls.filter(c => c.meshName === 'twistedRibbon').length + 2,
    'Approaching festival host should unfurl twin celebratory twistedRibbon streamers',
  );

  // 2. Dream Stage: Book Astrolabe Seal, Stage Brass Footlight Hoods, Lantern Finial & Gift/Memory Sanctuary Halos
  const bookMock = createMockRenderer();
  draw3DPlatform(bookMock, { x: 100, y: 320, w: 120, h: 18, kind: 'book' }, { chapterIndex: 3, options: {} }, 1.4);
  assert.ok(bookMock.calls.some(c => c.meshName === 'ringedDisc'), 'Wide book platform should project hovering Open-Page Astrolabe Rune Seal');

  const stageMock = createMockRenderer();
  draw3DPlatform(stageMock, { x: 100, y: 320, w: 160, h: 18, kind: 'stage' }, { chapterIndex: 4, options: {} }, 1.4);
  assert.ok(stageMock.calls.some(c => c.meshName === 'bellDome'), 'Stage platform should mount brass clamshell footlight hoods');

  const lanternMock = createMockRenderer();
  draw3DLantern(lanternMock, { x: 240, y: 260, lit: true }, 0, { level: { theme: {} }, options: {} }, 1.8);
  assert.ok(lanternMock.calls.some(c => c.meshName === 'crescent3d'), 'Poem-lantern should crown spire with lunar crescent finial');
  assert.ok(lanternMock.calls.some(c => c.meshName === 'ringedDisc'), 'Lit poem-lantern should project Poem-Seal ringedDisc halo');

  const giftMock = createMockRenderer();
  draw3DFestivalGift(giftMock, { x: 180, y: 260 }, 0, { festivalId: 'midautumn', level: { theme: {} }, options: {} }, 1.2);
  assert.ok(giftMock.calls.some(c => c.meshName === 'ringedDisc'), 'Festival gift should float above a Sanctuary Cradle ringedDisc');

  const memMock = createMockRenderer();
  draw3DMemory(memMock, { x: 200, y: 260 }, 1, { level: { theme: {} }, options: {}, isFirstTicket: () => false, isGreenhouseSeed: () => false }, 1.2);
  assert.ok(memMock.calls.some(c => c.meshName === 'ringedDisc'), 'Memory fragment should float above a Sanctuary Cradle ringedDisc');

  // 3. Arena 5 Non-Boss Enemies & Cosmic Space Props preserve strict mesh invariants (zero gem, exact head counts, zero cosmic squares)
  for (const [kind, expectedHeads] of [['ghost', 1], ['bat', 0], ['slime', 1], ['mage', 2], ['charger', 1]]) {
    const em = createMockRenderer();
    draw3DArenaEnemy(em, { kind, x: 0, y: 0, r: 16, hp: 30, maxHp: 30, age: 1.4, telegraph: 0.5 }, 1.4, false, 0);
    assert.equal(em.calls.filter(c => c.meshName === 'gem').length, 0, `${kind} must emit 0 gem meshes`);
    assert.equal(em.calls.filter(c => c.meshName === 'head').length, expectedHeads, `${kind} must preserve exact head mesh count (${expectedHeads})`);
  }
  const cosmicMock = createMockRenderer();
  draw3DCosmicSpaceProps(cosmicMock, { x: 0, y: 0 }, 2.1, false);
  assert.ok(cosmicMock.calls.some(c => c.meshName === 'bellDome' && c.color === '#ff7eb8'), 'Origin spiral galaxy should bloom H-II rosette nebula shells');
  for (const forbidden of ['box', 'softBox', 'gem', 'head']) {
    assert.equal(cosmicMock.calls.filter(c => c.meshName === forbidden).length, 0, `Cosmic space props must emit 0 ${forbidden}`);
  }

  // 4. Dual-Game Narrative Lore: 6 Stamp Inscriptions, 3 Ending Postscripts, 4 Evolution Epigraphs & 5-Tier Workshop Mastery
  for (const st of STAMPS) {
    const ins = getStampInscription(st.id);
    assert.ok(ins.startsWith('邮戳铭文：') && ins === STAMP_POSTMARK_INSCRIPTIONS[st.id], `missing stamp inscription for ${st.id}`);
  }
  for (const endId of Object.keys(ENDINGS)) {
    const ps = getEndingPostscript(endId);
    assert.ok(ps.startsWith('破晓附言：') && ps === ENDING_EPILOGUE_POSTSCRIPTS[endId], `missing ending postscript for ${endId}`);
  }
  for (const evoId of ['orbit', 'lightning', 'bone', 'frost']) {
    assert.ok(EVOLUTION_EPIGRAPHS[evoId]?.name && EVOLUTION_EPIGRAPHS[evoId]?.epigraph.startsWith('超武铭文：'), `missing evolution epigraph for ${evoId}`);
  }
  assert.ok(getWorkshopMasteryWhisper({}).includes('待燃星炉'));
  const maxMeta = Object.fromEntries(META_UPGRADES.map(m => [m.id, m.max]));
  assert.ok(getWorkshopMasteryWhisper(maxMeta).includes('破晓宗师'));
  const summaryWithEvo = buildRunStorySummary({ won: true, time: 305, level: 14, bosses: 3, evolutions: ['bone', 'frost'] }, 'witch');
  assert.ok(summaryWithEvo.includes('白骨风暴') && summaryWithEvo.includes('极寒星爆'), 'Run story summary should weave awakened evolutions into chronicle');
});

test('v76.0.0 Milestone Edition upgrades Shiguang diadem & satchel, Moss Cat joy halo, Witch/Rogue/Cheer hero regalia, Checkpoint/Exit/Wind/Tether effects, Astral Shrine & Kerr Black Hole jets, Evolved orbit/frost/lightning, and Postcard/Vow/Counter-Tactic lore', async () => {
  const { draw3DShiguang, draw3DCompanionCat } = await import('../dist/dream-3d-characters.js');
  const { draw3DCheckpoint, draw3DExitPortal, draw3DWindCurrents, draw3DSpiritTether } = await import('../dist/dream-3d-stage.js');
  const { draw3DAstralShrine, draw3DSurvivorHero, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { CHAPTERS, CHAPTER_POSTCARD_EPIGRAPHS, getChapterPostcardEpigraph } = await import('../dist/dream-story.js');
  const { CHARACTERS, ENEMIES, HERO_STAR_VOWS, getHeroStarVow, ENEMY_COUNTER_TACTICS, getEnemyCounterTactic } = await import('../dist/content.js');

  // 1. Shiguang Dawn-Moon Diadem & Courier Satchel + Moss-Ball Companion Cat Joy Halo & Purr-Heart
  const sgMock = createMockRenderer();
  draw3DShiguang(sgMock, {
    soul: { x: 220, y: 180, vx: 12, vy: -18, scale: 1, alpha: 1, layer: 'world' },
    game: { energy: 90, firstTicket: { phase: 'held' }, level: { theme: {} } },
    time: 1.5,
    joyful: true,
  });
  assert.ok(sgMock.calls.some(c => c.meshName === 'crescent3d'), 'Joyful/courier Shiguang should wear Dawn-Moon crescent diadem');
  assert.ok(sgMock.calls.filter(c => c.meshName === 'wing').length >= 4, 'Shiguang should spread flight wings + twin courier satchel wings');

  const catPlayful = createMockRenderer();
  draw3DCompanionCat(catPlayful, { x: 160, y: 320, time: 1.4, happy: true, pawWave: true, attention: 0.9 }, 1, 0);
  assert.ok(catPlayful.calls.some(c => c.meshName === 'ringedDisc'), 'Playful Moss Cat should project Clover-Star ringedDisc halo');
  assert.ok(catPlayful.calls.some(c => c.meshName === 'heart3d'), 'Playful Moss Cat should float a Purr-Heart note');

  // 2. Survivor Witch/Rogue Regalia & Triumph Cheer Halo preserve strict head=1 & gem=0 invariants
  for (const variant of ['bone', 'witch', 'rogue']) {
    const hm = createMockRenderer();
    draw3DSurvivorHero(hm, { variant, time: 1.4, walking: true, dashing: true, celebrate: 0.8 });
    assert.equal(hm.calls.filter(c => c.meshName === 'head').length, 1, `${variant} hero must emit exactly 1 head mesh`);
    assert.equal(hm.calls.filter(c => c.meshName === 'gem').length, 0, `${variant} hero must emit 0 gem meshes`);
    assert.ok(hm.calls.some(c => c.meshName === 'heart3d'), `${variant} celebrating hero should float Triumph heart3d notes`);
  }

  // 3. Dream Checkpoint Ribbons, Exit Portal Sanctuary Bells & Carpet Seal, Wind Vortex Seal & Spirit Tether Ribbons
  const cpMock = createMockRenderer();
  draw3DCheckpoint(cpMock, { x: 180, y: 320 }, { checkpoint: { x: 180 }, level: { theme: {} }, options: {} }, 1.6);
  assert.ok(cpMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2, 'Active checkpoint should unfurl twin warmth ribbons');

  const exitMock = createMockRenderer();
  draw3DExitPortal(exitMock, { level: { exit: { x: 640, y: 320 }, theme: {} }, exitReady: () => true, options: {} }, 1.6);
  assert.ok(exitMock.calls.filter(c => c.meshName === 'bellDome').length >= 2, 'Exit portal should hang twin brass sanctuary bells');
  assert.ok(exitMock.calls.filter(c => c.meshName === 'ringedDisc').length >= 2, 'Open exit portal should project portal + threshold carpet ringedDisc seals');

  const windMock = createMockRenderer();
  draw3DWindCurrents(windMock, { camera: 0, viewWidth: 960, level: { winds: [{ x: 200, y: 120, w: 120, h: 220, dx: 0 }], theme: {} } }, 1.4, false);
  assert.ok(windMock.calls.some(c => c.meshName === 'ringedDisc'), 'Wind column should anchor base with Gale-Source Vortex ringedDisc');

  const tetherMock = createMockRenderer();
  draw3DSpiritTether(tetherMock, { rig: { openingWorld: { x: 140, y: 260 } } }, { x: 260, y: 180, alpha: 1, layer: 'world' }, '#a2ead9', 1.5, false);
  assert.ok(tetherMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2, 'Spirit tether should weave helical silk ribbons along Bezier arc');

  // 4. Astral Shrine Floor Seal & Crescent Finials + Kerr Black Hole Polar Jets (zero cosmic squares/gems/heads)
  const shrineMock = createMockRenderer();
  draw3DAstralShrine(shrineMock, { id: 1, x: 120, y: -80, r: 46, kind: 'radiance', charge: 0.5 }, 1.6, false);
  assert.equal(shrineMock.calls.filter(c => c.meshName === 'gem').length, 0, 'Astral shrine must emit 0 gem meshes');
  assert.equal(shrineMock.calls.filter(c => c.meshName === 'head').length, 0, 'Astral shrine must emit 0 head meshes');
  assert.ok(shrineMock.calls.filter(c => c.meshName === 'crescent3d').length >= 4, 'Astral shrine pylons should mount 4 lunar crescent finials');

  const wideCosmic = createMockRenderer();
  draw3DCosmicSpaceProps(wideCosmic, { x: 1200, y: 1200 }, 1600, 1600, 0.5, 2.0, false);
  assert.ok(wideCosmic.calls.some(c => c.meshName === 'cone' && c.color === '#7ee8ff'), 'Deep-field Kerr black holes should launch relativistic polar jet cones');
  for (const forbidden of ['box', 'softBox', 'gem', 'head']) {
    assert.equal(wideCosmic.calls.filter(c => c.meshName === forbidden).length, 0, `Deep-field cosmos must emit 0 ${forbidden}`);
  }

  // 5. Dual-Game Narrative Lore: 6 Chapter Postcard Epigraphs, 3 Hero Star Vows & 6 Enemy Counter-Tactics
  assert.equal(CHAPTER_POSTCARD_EPIGRAPHS.length, CHAPTERS.length);
  for (let i = 0; i < CHAPTERS.length; i++) {
    assert.ok(getChapterPostcardEpigraph(i).startsWith('信封题记：'), `missing postcard epigraph for chapter ${i}`);
  }
  for (const hero of CHARACTERS) {
    assert.ok(getHeroStarVow(hero.id).startsWith('守夜誓言：') && getHeroStarVow(hero.id) === HERO_STAR_VOWS[hero.id], `missing star vow for ${hero.id}`);
  }
  for (const enemy of ENEMIES) {
    assert.ok(getEnemyCounterTactic(enemy.id).startsWith('破阵要诀：') && getEnemyCounterTactic(enemy.id) === ENEMY_COUNTER_TACTICS[enemy.id], `missing counter-tactic for ${enemy.id}`);
  }
});

test('v77.0.0 Milestone Edition upgrades 16 Cap-Diorama finials & hoods, Moth/Mr. Gui interactions, Spring Mushroom & Veil Gate mechanics, 3-Stage Bosses, Meteor Pods & Enemy Shots, and Letter Trail Hints & 18 Upgrade Mastery Seals', async () => {
  const { draw3DCapDiorama, draw3DStoryNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DMushroom, draw3DVeil } = await import('../dist/dream-3d-stage.js');
  const { draw3DArenaEnemyShot, draw3DMeteorPod, draw3DArenaEnemy } = await import('../dist/arena-3d-stage.js');
  const { CHAPTERS, LETTER_FRAGMENT_TRAIL_HINTS, getLetterTrailHint } = await import('../dist/dream-story.js');
  const { UPGRADES, UPGRADE_MASTERY_SEALS, getUpgradeMasterySeal } = await import('../dist/content.js');

  // 1. 16 Cap-Theatre Diorama Brass Footlight Hoods & Star-Crown Finial + Moth & Mr. Gui Interactions
  const capMock = createMockRenderer();
  draw3DCapDiorama(capMock, { motif: 'station', color: '#a2ead9', accent: '#f5d596' }, 1.0, 1.4, false);
  assert.ok(capMock.calls.filter(c => c.meshName === 'bellDome').length >= 4, 'Cap diorama should mount 4 brass clamshell footlight hoods');
  assert.ok(capMock.calls.some(c => c.meshName === 'crescent3d'), 'Open cap diorama should crown dome with lunar-star finial');

  const mothMock = createMockRenderer();
  draw3DStoryNPC(mothMock, { motif: 'moth', x: 200, y: 320, near: true, talking: true, chapterIndex: 2, prop: 'theatre-ticket' }, 1.5, false, 0);
  assert.ok(mothMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2, 'Approaching Moth Rongrong should unfurl twin curtain-call ribbons');

  const guiMock = createMockRenderer();
  draw3DStoryNPC(guiMock, { motif: 'keeper', x: 240, y: 320, near: true, talking: true, prop: 'greenhouse-can' }, 1.5, false, 0);
  assert.ok(guiMock.calls.filter(c => c.meshName === 'ringedDisc').length >= 3, 'Approaching Mr. Gui should project fob + sanctuary + escapement ringedDisc seals');

  // 2. Dream Spring Bounce Mushroom Spore-Ribbons & Spirit Veil Lunar-Star Crest + Valance Bells
  const mushIdle = createMockRenderer();
  draw3DMushroom(mushIdle, { x: 180, y: 340, w: 72, boing: 0 }, { chapterIndex: 1, options: {} }, 1.2);
  const mushBoing = createMockRenderer();
  draw3DMushroom(mushBoing, { x: 180, y: 340, w: 72, boing: 0.85 }, { chapterIndex: 1, options: {} }, 1.2);
  assert.ok(
    mushBoing.calls.filter(c => c.meshName === 'twistedRibbon').length >= mushIdle.calls.filter(c => c.meshName === 'twistedRibbon').length + 2,
    'Bouncing mushroom should erupt twin helical spore-spring ribbons',
  );
  assert.ok(mushBoing.calls.filter(c => c.meshName === 'star3d').length >= 4, 'Bouncing mushroom should burst 4 rising spore-stars');

  const veilMock = createMockRenderer();
  draw3DVeil(veilMock, { x: 300, y: 120, w: 28, h: 180 }, { barrierOpen: () => true, level: { theme: {} } }, 1.4, false);
  assert.ok(veilMock.calls.some(c => c.meshName === 'crescent3d'), 'Spirit veil gate should crown curtain rod with Lunar-Star Theatre Crest');
  assert.ok(veilMock.calls.filter(c => c.meshName === 'bellDome').length >= 2, 'Spirit veil gate should hang twin brass valance bells');

  // 3. Arena 3-Stage Bosses, Meteor Gift Pods & Enemy Shots preserve strict head & zero-gem contracts
  for (const stage of [1, 2, 3]) {
    const bm = createMockRenderer();
    draw3DArenaEnemy(bm, { boss: true, stage, x: 0, y: 0, r: 34, age: 1.8, telegraph: 0.4 }, 1.8, false, 0);
    assert.equal(bm.calls.filter(c => c.meshName === 'head').length, 1, `Stage ${stage} boss must emit exactly 1 head mesh`);
    assert.equal(bm.calls.filter(c => c.meshName === 'gem').length, 0, `Stage ${stage} boss must emit 0 gem meshes`);
    assert.ok(bm.calls.some(c => c.meshName === 'ringedDisc'), `Stage ${stage} boss should project war-standard / eclipse ringedDisc seal`);
  }

  const podMock = createMockRenderer();
  draw3DMeteorPod(podMock, { id: 2, x: 80, y: -60, flash: 0 }, 1.5, false);
  assert.equal(podMock.calls.filter(c => c.meshName === 'gem').length, 0, 'Meteor pod must emit 0 gem meshes');
  assert.equal(podMock.calls.filter(c => c.meshName === 'head').length, 0, 'Meteor pod must emit 0 head meshes');
  assert.ok(podMock.calls.some(c => c.meshName === 'crescent3d'), 'Meteor pod should crown gift lid with Lunar Ribbon Clasp');
  assert.ok(podMock.calls.filter(c => c.meshName === 'star3d').length >= 5, 'Meteor pod should orbit 4 wish-star satellites + top star');

  const bossShot = createMockRenderer();
  draw3DArenaEnemyShot(bossShot, { x: 20, y: 30, vx: 90, vy: 40, r: 8, boss: true }, 1.2, false);
  assert.equal(bossShot.calls.filter(c => c.meshName === 'head').length, 1, 'Boss skull-bomb shot must emit exactly 1 head mesh');
  assert.equal(bossShot.calls.filter(c => c.meshName === 'gem').length, 0, 'Boss skull-bomb shot must emit 0 gem meshes');
  assert.ok(bossShot.calls.filter(c => c.meshName === 'wing').length >= 2, 'Boss skull-bomb shot should spread twin crimson bat-fins');

  const normalShot = createMockRenderer();
  draw3DArenaEnemyShot(normalShot, { x: 20, y: 30, vx: 90, vy: 40, r: 6, boss: false }, 1.2, false);
  assert.equal(normalShot.calls.filter(c => c.meshName === 'head').length, 0, 'Normal fuse-bomb shot must emit 0 head meshes');
  assert.ok(normalShot.calls.some(c => c.meshName === 'ringedDisc'), 'Normal fuse-bomb shot should spin an ember gyro-disc');

  // 4. Dual-Game Narrative Lore: 6 Letter Trail Hints & 18 Capstone Upgrade Mastery Seals
  assert.equal(LETTER_FRAGMENT_TRAIL_HINTS.length, CHAPTERS.length);
  for (let i = 0; i < CHAPTERS.length; i++) {
    assert.ok(getLetterTrailHint(i).startsWith('寻信线索：'), `missing letter trail hint for chapter ${i}`);
  }
  assert.equal(Object.keys(UPGRADE_MASTERY_SEALS).length, UPGRADES.length);
  for (const up of UPGRADES) {
    assert.ok(getUpgradeMasterySeal(up.id).startsWith('圆满铭刻：') && getUpgradeMasterySeal(up.id) === UPGRADE_MASTERY_SEALS[up.id], `missing mastery seal for ${up.id}`);
  }
});

test('v78.0.0 Milestone Edition upgrades Ashi gala epaulettes, Blue-Page whale diadem & flipper wakes, StarMew chest star & ribbons, Plate/Semaphore/Signpost & Wardrobe stage, Helix Nebula/Comet bow-shock, Hero shot wakes, and 12 Tailor Whispers & Run Rank Titles', async () => {
  const { draw3DAshi, draw3DStoryNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DPlateAndSemaphore, draw3DTrailSignposts } = await import('../dist/dream-3d-stage.js');
  const { FESTIVALS } = await import('../dist/dream-festivals.js');
  const { OUTFIT_TAILOR_WHISPERS, getOutfitTailorWhisper } = await import('../dist/festival-hub.js');
  const { draw3DStarMewPet, draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { RUN_RANK_TITLES, getRunRankTitle, getArenaPauseWhisper } = await import('../dist/content.js');

  // 1. Ashi Gala Epaulettes & Lunar Clasp on Festival/Starlight Outfits + Blue-Page Whale Diadem & Pectoral Wakes
  const ashiEveryday = createMockRenderer();
  draw3DAshi(ashiEveryday, {
    body: { x: 100, y: 300, vx: 0, vy: 0, onGround: true, face: 1 },
    dress: { coat: '#3b648c', scarf: '#e0816c' },
    outfit: null,
    motion: {},
    presentation: {},
    faceView: { kind: 'neutral', blink: 1, lookX: 0, lookY: 0 },
    time: 1.2,
  });
  const ashiGala = createMockRenderer();
  draw3DAshi(ashiGala, {
    body: { x: 100, y: 300, vx: 0, vy: 0, onGround: true, face: 1 },
    dress: { coat: '#6f4c89', scarf: '#eba15f', trim: '#ffe6a2' },
    outfit: 'lantern',
    motion: {},
    presentation: {},
    faceView: { kind: 'joy', blink: 1, lookX: 0, lookY: 0 },
    time: 1.2,
  });
  assert.ok(ashiGala.calls.some(c => c.meshName === 'crescent3d'), 'Festival outfit Ashi should wear Lunar Collar Clasp');
  assert.ok(ashiGala.calls.filter(c => c.meshName === 'wing').length >= 2, 'Festival outfit Ashi should mount twin Winged-Star Gala Epaulettes');

  const whaleMock = createMockRenderer();
  draw3DStoryNPC(whaleMock, { motif: 'whale', x: 260, y: 240, near: true, form: 'soul', capOpen: true }, 1.6, false, 0);
  assert.ok(whaleMock.calls.some(c => c.meshName === 'crescent3d'), 'Blue-Page whale should wear Archivist Lunar-Star Diadem');
  assert.ok(whaleMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 5, 'Approaching Blue-Page whale should trail spout + tome + twin pectoral wake ribbons');

  // 2. Dream Plate Resonance Coils & Semaphore Star Halo + Trail Signpost Weathervane & Foot-Ring
  const plateMock = createMockRenderer();
  draw3DPlateAndSemaphore(plateMock, { id: 'p1', x: 140, y: 360, w: 64 }, {
    mode: 'story',
    chapterIndex: 0,
    plateState: new Map([['p1', true]]),
    lanterns: [{ lit: true }],
    level: { barriers: [{ plateId: 'p1', x: 260 }] },
    stationSignal: { amount: 1 },
    options: {},
  });
  assert.ok(plateMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2, 'Active pressure plate should project twin helical resonance coils');
  assert.ok(plateMock.calls.some(c => c.meshName === 'star3d'), 'Raised Chapter 1 semaphore arm should shine a Signal-Clear star');

  const signMock = createMockRenderer();
  draw3DTrailSignposts(signMock, {
    camera: 0,
    viewWidth: 960,
    body: { x: 210 },
    level: { signs: [{ x: 200, text: '向前' }], platforms: [{ kind: 'ground', x: 0, y: 360, w: 600 }], theme: {} },
  }, 1.4, false);
  assert.ok(signMock.calls.some(c => c.meshName === 'crescent3d'), 'Trail signpost roof should mount Lunar Weathervane Finial');
  assert.ok(signMock.calls.some(c => c.meshName === 'ringedDisc'), 'Approached trail signpost should project Wayfinder Foot-Ring');

  // 3. Nine-Mew Astronaut Cat Pet & Mid-Field Cosmic Comets/Helix Nebulae preserve strict zero-gem/zero-head/zero-square contracts
  const petMock = createMockRenderer();
  draw3DStarMewPet(petMock, { royal: true, celebrating: true, time: 1.6, reducedMotion: false });
  assert.equal(petMock.calls.filter(c => c.meshName === 'gem').length, 0, 'StarMew pet must emit 0 gem meshes');
  assert.equal(petMock.calls.filter(c => c.meshName === 'head').length, 0, 'StarMew pet must emit 0 head meshes');
  assert.ok(petMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2, 'Celebrating StarMew pet should unfurl twin starlight streamers');

  const midCosmic = createMockRenderer();
  draw3DCosmicSpaceProps(midCosmic, { x: 600, y: -600 }, 1400, 1400, 0.5, 2.2, false);
  assert.ok(midCosmic.calls.some(c => c.meshName === 'wing' && c.color === '#7ee8ff'), 'Active ice comets should spread twin bow-shock ion wings');
  for (const forbidden of ['box', 'softBox', 'gem', 'head']) {
    assert.equal(midCosmic.calls.filter(c => c.meshName === forbidden).length, 0, `Cosmic space props must emit 0 ${forbidden}`);
  }

  // 4. Shared Seasonal Wardrobe 12 Tailor Whispers + Arena Pause Context & 4-Tier Run Rank Titles
  for (const id of ['auto', 'starlight', ...FESTIVALS.map(f => f.id)]) {
    const w = getOutfitTailorWhisper(id);
    assert.ok(w.startsWith('衣橱附言：') && w === OUTFIT_TAILOR_WHISPERS[id], `missing tailor whisper for ${id}`);
  }
  assert.ok(getArenaPauseWhisper({ wave: 3, level: 6, frenzyTimer: 2.5 }, 'bone').includes('星怒圣坛'));
  assert.ok(getArenaPauseWhisper({ wave: 5, level: 9, combo: 14 }, 'rogue').includes('14 连斩'));
  assert.equal(getRunRankTitle({ won: true, time: 300, kills: 200 }), RUN_RANK_TITLES.dawn_commander);
  assert.equal(getRunRankTitle({ won: false, time: 190, kills: 90 }), RUN_RANK_TITLES.abyss_hunter);
  assert.equal(getRunRankTitle({ won: false, time: 75, kills: 20 }), RUN_RANK_TITLES.night_vanguard);
  assert.equal(getRunRankTitle({ won: false, time: 20, kills: 8 }), RUN_RANK_TITLES.star_voyager);
});

test('v79.0.0 Milestone Edition upgrades Ashi feather clasps & landing stars, Greenhouse bloom/Cap-traveler/Relic-chest/Moonbeam tableaux, Hero/Enemy 3D turntables, Protoplanetary HH jets, Orbital & Shockwave wakes, and 10 Collectible Echoes & Performance/Almanac lore', async () => {
  const { draw3DAshi } = await import('../dist/dream-3d-characters.js');
  const { draw3DStoryTableauxAccents } = await import('../dist/dream-3d-stage.js');
  const { FESTIVALS } = await import('../dist/dream-festivals.js');
  const { FESTIVAL_COLLECTIBLE_ECHOES, getFestivalCollectibleEcho } = await import('../dist/festival-hub.js');
  const { draw3DCosmicSpaceProps } = await import('../dist/arena-3d-stage.js');
  const { getChapterPerformancePraise } = await import('../dist/dream-story.js');
  const { DAILY_STAR_ALMANAC, getDailyAlmanac } = await import('../dist/content.js');

  // 1. Ashi Feather-Talisman Lunar Clasps & Symmetric Plumes + Landing Stardust Sparkles
  const ashiFeather = createMockRenderer();
  draw3DAshi(ashiFeather, {
    body: { x: 120, y: 300, vx: 0, vy: 0, onGround: true, face: 1 },
    dress: { coat: '#3b648c', scarf: '#e0816c' },
    featherCharges: 2,
    motion: { landing: 0.65 },
    presentation: {},
    faceView: { kind: 'joy', blink: 1, lookX: 0, lookY: 0 },
    time: 1.4,
  });
  assert.ok(ashiFeather.calls.filter(c => c.meshName === 'crescent3d').length >= 4, 'Feather-protected Ashi should crown all 4 guardian plumes with lunar clasps');
  assert.ok(ashiFeather.calls.filter(c => c.meshName === 'wing').length >= 8, 'Feather-protected Ashi should pair inner & outer wings on guardian plumes');

  // 2. Dream Story Tableaux: Full-Bloom Dawn Flower Halo, Borrowed-Scene Traveler Wings, Relic Chest Escutcheon & Moonbeam Ribbons
  const tabMock = createMockRenderer();
  draw3DStoryTableauxAccents(tabMock, {
    greenhousePlant: { stage: 3, pot: 'ticket', phase: 'bloom' },
    capActivity: {
      getView: () => ({
        phase: 'active',
        active: true,
        anchor: { x: 320, y: 340, r: 26, inRange: true },
        routes: [],
        destinations: [],
        switches: [],
        traveler: { visible: true, x: 340, y: 300, angle: 0.2 },
      }),
    },
    lostCase: {
      getView: () => ({
        visible: true,
        available: true,
        phase: 'open',
        opened: true,
        solvedVariants: ['a'],
        box: { x: 420, y: 340 },
      }),
    },
    moonPlay: {
      getView: () => ({
        illuminated: true,
        mirror: { x: 520, y: 240, angle: 0.5 },
        anchor: { x: 520, y: 360 },
        beam: [{ x: 520, y: 120 }, { x: 520, y: 240 }, { x: 640, y: 280 }],
        targets: [],
      }),
    },
    level: { theme: {} },
  }, 1.5, false);
  assert.ok(tabMock.calls.filter(c => c.meshName === 'twistedRibbon').length >= 5, 'Tableaux should render greenhouse + cap-traveler + moonbeam helical ribbons');
  assert.ok(tabMock.calls.filter(c => c.meshName === 'crescent3d').length >= 2, 'Tableaux should render moon-mirror cradle + lost-chest lunar keyhole escutcheon');

  // 3. Protoplanetary Discs Bipolar Herbig-Haro Protostellar Jets preserve strict zero-square/zero-gem/zero-head cosmos
  const protoCosmic = createMockRenderer();
  draw3DCosmicSpaceProps(protoCosmic, { x: -900, y: 900 }, 1600, 1600, 0.5, 2.0, false);
  assert.ok(protoCosmic.calls.some(c => c.meshName === 'cone' && c.color === '#9ef2ff'), 'Protoplanetary discs should launch bipolar Herbig-Haro protostellar jets');
  for (const forbidden of ['box', 'softBox', 'gem', 'head']) {
    assert.equal(protoCosmic.calls.filter(c => c.meshName === forbidden).length, 0, `Cosmic space props must emit 0 ${forbidden}`);
  }

  // 4. 10 Seasonal Collectible Echoes, Chapter Performance Praise & Daily Almanac Guardian Constellations
  for (const fest of FESTIVALS) {
    const echo = getFestivalCollectibleEcho(fest.id);
    assert.ok(echo.startsWith('纪念回响：') && echo === FESTIVAL_COLLECTIBLE_ECHOES[fest.id], `missing collectible echo for ${fest.id}`);
  }
  assert.ok(getChapterPerformancePraise(3, 0).includes('满星无伤送达'));
  assert.ok(getChapterPerformancePraise(2, 0).includes('稳健无伤抵达'));
  assert.ok(getChapterPerformancePraise(3, 2).includes('三颗晨星尽数收齐'));
  assert.equal(DAILY_STAR_ALMANAC.length, 7);
  const alm = getDailyAlmanac('2026-12-02');
  assert.ok(alm.constellation?.startsWith('值守星官：'), 'Daily almanac should report a guardian constellation');
});

test('v80.0.0 Grand Decennial Milestone: cap-portal winged-star finials, apex hero headgear, abyss eave-lantern signposts & pillars nebula, pickup haloes, and map/chronicle seals', async () => {
  const { CHAPTER_MAP_LANTERN_MOTTOES, getChapterMapMotto } = await import('../dist/dream-story.js');
  const { CHRONICLE_EPILOGUE_SEALS, getUnlockedChronicles, validateSave } = await import('../dist/content.js');

  // 1. Ashi opened skull-cap Imagination Portal winged-star finials & twin helical ribbons
  const rClosed = createMockRenderer();
  draw3DAshi(rClosed, { body: { x: 0, y: 0 }, presentation: {}, motion: {}, time: 1.0, capOpen: 0 });
  const rOpen = createMockRenderer();
  draw3DAshi(rOpen, { body: { x: 0, y: 0 }, presentation: {}, motion: {}, time: 1.0, capOpen: 1.0 });
  assert.ok(
    rOpen.calls.filter(c => c.meshName === 'twistedRibbon').length >= rClosed.calls.filter(c => c.meshName === 'twistedRibbon').length + 2,
    'Opened skull-cap Imagination Portal should emit symmetrical twin helical thought-stream ribbons'
  );
  assert.ok(
    rOpen.calls.filter(c => c.meshName === 'wing').length >= rClosed.calls.filter(c => c.meshName === 'wing').length + 2,
    'Opened skull-cap Imagination Portal should emit twin winged-star theatre finials'
  );
  assert.equal(rOpen.stack.depth, 0);

  // 2. Dream 3D stage hazards & abyss pit eave-lantern signposts
  const rHaz = createMockRenderer();
  draw3DHazard(rHaz, { kind: 'pendulum', x: 100, y: 80, px: 120, py: 150, r: 16 }, 1.2, false);
  draw3DHazard(rHaz, { kind: 'patrol', x: 200, y: 120, px: 200, py: 120, vx: 20, r: 18 }, 1.2, false);
  draw3DPitWarnings(
    rHaz,
    { camera: 0, viewWidth: 960, level: { platforms: [{ kind: 'ground', x: 0, y: 300, w: 120 }, { kind: 'ground', x: 260, y: 300, w: 140 }] } },
    1.2,
    false
  );
  assert.ok(rHaz.calls.some(c => c.meshName === 'gableRoof'), 'Abyss pit warning signposts should feature shingle eave rooflets');
  assert.ok(rHaz.calls.filter(c => c.meshName === 'bellDome').length >= 3, 'Bomb hazards and abyss signposts should include brass fuse-caps and warning lanterns');
  assert.ok(rHaz.calls.filter(c => c.meshName === 'ringedDisc').length >= 3, 'Pendulum pivots and abyss signposts should render warning discs');
  assert.equal(rHaz.stack.depth, 0);

  // 3. Three Arena chibi heroes apex starfarer headgear (strictly zero gem, exact 1 head each)
  for (const variant of ['bone', 'witch', 'rogue']) {
    const rh = createMockRenderer();
    draw3DSurvivorHero(rh, { variant, time: 1.5, walking: true, facing: 1 });
    assert.equal(rh.calls.filter(c => c.meshName === 'head').length, 1, `${variant} must render exactly 1 upright head mesh`);
    assert.equal(rh.calls.filter(c => c.meshName === 'gem').length, 0, `${variant} must emit zero gem meshes`);
    assert.ok(rh.calls.some(c => c.meshName === 'crescent3d'), `${variant} v80 apex headgear should include lunar crescent regalia`);
    assert.equal(rh.stack.depth, 0, `${variant} matrix stack must remain balanced`);
  }

  // 4. Cosmic space props: Magnetar starquake rings & Stellar Nursery Pillars of Creation (zero box/softBox/gem/head/shadow)
  const rc = createMockRenderer();
  draw3DCosmicSpaceProps(rc, { x: 0, y: 0 }, 3200, 3200, 0.5, 2.0, false);
  assert.equal(rc.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rc.shadows.length, 0);
  assert.ok(rc.calls.some(c => c.meshName === 'bellDome' && (c.color === '#ff7eb6' || c.color === '#5ed8ff')), 'Stellar nursery knots should sculpt ionized Pillars-of-Creation domes');
  assert.ok(rc.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#d6b8ff'), 'Magnetars should render equatorial starquake burst rings');
  assert.equal(rc.stack.depth, 0);

  // 5. Rare XP Stars & Cherub Strawberry Hearts haloes via live Arena 3D stage hook
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rPick = createMockRenderer();
  const pickGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 2,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110, pickup: 120 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [],
    gems: [{ x: 40, y: 0, r: 9, value: 8, rare: true }],
    hearts: [{ x: -45, y: 0, r: 10, heal: 22 }],
    shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(pickGame, { renderer: rPick });
  pickGame.render();
  assert.equal(rPick.stack.depth, 0);
  assert.equal(rPick.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPick.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rPick.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe694'), 'Rare XP star should project astrolabe levitation disc');
  assert.ok(rPick.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffb8d2'), 'Strawberry heart should project sanctuary halo disc');
  pickGame.destroy();

  // 6. Chapter Map Lantern Mottoes & Star Chronicle Epilogue Seals
  assert.equal(CHAPTER_MAP_LANTERN_MOTTOES.length, 6);
  for (let i = 0; i < 6; i++) {
    const motto = getChapterMapMotto(i);
    assert.ok(motto.startsWith('驿站灯语：'), `Chapter ${i} should have a station lantern motto`);
  }
  assert.equal(getChapterMapMotto(-1), '');
  assert.equal(getChapterMapMotto(99), '');

  const save = validateSave({
    version: 1,
    unlockedCharacters: ['bone', 'witch', 'rogue'],
    stats: { runs: 3, kills: 150, bosses: 2, wins: 1, bestTime: 300, maxLevel: 10, bestScore: 8000 },
  });
  const chronicles = getUnlockedChronicles(save);
  assert.equal(chronicles.length, 6);
  assert.equal(Object.keys(CHRONICLE_EPILOGUE_SEALS).length, 6);
  for (const c of chronicles) {
    assert.equal(c.unlocked, true);
    assert.ok(c.seal.startsWith('纪事回响：'), `Chronicle ${c.id} should include an epilogue seal`);
  }
});

test('v81.0.0 4-Pillar Evolution: 16-diorama proscenium wings & Moss-Cat dew cradle, StarMew lunar diadem & exhaust rings, 6-chapter sky emblems & spiral/M51 arms, thought-flight & dash streamers, and 16 Stage Prop Curios + 4 Astral Wonder Verses', async () => {
  const { STAGE_PROP_CURIOS, getStagePropCurio } = await import('../dist/cap-book.js');
  const { CAP_SCENES } = await import('../dist/dream-cap-story.js');
  const { ASTRAL_WONDERS_LORE, ASTRAL_WONDER_VERSES, getAstralWonderVerse } = await import('../dist/content.js');

  // 1. 16-Act Cap-Theatre Proscenium Winged Tiebacks & Moss-Ball Companion Cat Winged Bell-Clasp + Lunar Dew-Cradle
  const rCapClosed = createMockRenderer();
  draw3DCapDiorama(rCapClosed, { motif: 'station', color: '#a2ead9', accent: '#f5d491' }, 0.2, 1.5, false);
  const rCapOpen = createMockRenderer();
  draw3DCapDiorama(rCapOpen, { motif: 'station', color: '#a2ead9', accent: '#f5d491' }, 1.0, 1.5, false);
  assert.ok(
    rCapOpen.calls.filter(c => c.meshName === 'wing').length >= rCapClosed.calls.filter(c => c.meshName === 'wing').length + 2,
    'Opened cap-theatre diorama should unfurl twin proscenium winged curtain-tiebacks'
  );
  assert.equal(rCapOpen.stack.depth, 0);

  const rCat = createMockRenderer();
  draw3DCompanionCat(rCat, { x: 180, y: 520, time: 1.4, happy: true, pawWave: true, blink: 1 }, 1, 0);
  assert.equal(rCat.stack.depth, 0);
  assert.ok(rCat.calls.some(c => c.meshName === 'crescent3d' && c.color === '#aef5d8'), 'Moss-Ball cat should cradle morning dew pearl in a lunar leaf finial');
  assert.ok(rCat.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab4').length >= 2, 'Moss-Ball collar bell should carry twin winged brass clasps');

  // 2. Nine-Mew Astronaut Cat Pet Lunar Ear-Bridge Diadem & Jetpack Ion Exhaust Rings (zero gem, zero head)
  for (const royal of [false, true]) {
    const rPet = createMockRenderer();
    draw3DStarMewPet(rPet, { royal, celebrating: true, time: 1.8, reducedMotion: false });
    assert.equal(rPet.stack.depth, 0);
    assert.equal(rPet.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rPet.calls.filter(c => c.meshName === 'crescent3d').length >= 2, 'Nine-Mew pet should wear both Moon-Collar Bell and Starfarer Lunar Diadem');
    assert.ok(rPet.calls.filter(c => c.meshName === 'ringedDisc').length >= 3, 'Celebrating Nine-Mew pet should emit halo + twin jetpack exhaust rings');
  }

  // 3. All 6 Story Chapters Sky Emblems & Fairy-Garland Brass Shades + Origin Spiral Arms & M51 Counter-Tidal Plume
  for (let ch = 0; ch < 6; ch++) {
    const rArch = createMockRenderer();
    draw3DChapterArchitecture(
      rArch,
      { mode: 'story', chapterIndex: ch, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[ch], lanterns: [{ lit: true }], hazards: [], options: {} },
      1.8,
      { left: 0, width: 1600, camDist: 760 }
    );
    assert.equal(rArch.stack.depth, 0, `Chapter ${ch} architecture stack must remain balanced`);
    assert.ok(rArch.calls.some(c => c.meshName === 'bellDome' && c.color === '#f2cf88'), `Chapter ${ch} fairy garland center bulbs should wear brass clamshell shades`);
  }

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3200, 3200, 0.5, 2.2, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#8ad8ff'), 'Origin barred spiral galaxy should sweep star-forming spiral arms');
  assert.ok(rSpace.calls.some(c => c.meshName === 'crescent3d' && c.color === '#cfe8ff'), 'M51 interacting galaxy should sculpt counter-tidal outer plume');

  // 4. Dream Thought-Flight Winged Escort & Arena Dash Twin Helical Comet Streamers
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rFlight = createMockRenderer();
  const dreamGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    destroyed: false,
    mode: 'story',
    chapterIndex: 0,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0.8,
    capScene: null,
    form: 'body',
    energy: 100,
    maxEnergy: 100,
    options: { reducedMotion: false },
    body: { x: 240, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 240, y: 500, vx: 0, vy: 0, alpha: 0 },
    level: DREAM_LEVELS[0],
    movers: [], pads: [], memories: [], lanterns: [], hazards: [], particles: [], pulses: [],
    thoughtFlights: [{ x: 320, y: 480, age: 0.2, duration: 0.8, color: '#ffe4a2' }],
    plateState: new Map(),
    barrierOpen: () => false, exitReady: () => false, getOutfitId: () => 'auto', getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0, rig: { openingWorld: { x: 240, y: 500 } } }),
    getSoulPresentation: () => null,
    update() {}, render() {}, destroy() { this.destroyed = true; },
    drawArchitecture() {}, drawVeil() {}, drawPlatform() {}, drawMushroom() {}, drawPlate() {},
    drawCheckpoint() {}, drawExit() {}, drawMemory() {}, drawLantern() {}, drawHazard() {},
    drawCompanion() {}, drawCharacter() {}, drawSoul() {}, drawForeground() {},
  };
  attachDream3DStage(dreamGame, { renderer: rFlight });
  dreamGame.drawForeground(mock2d, 1280, 720, 1.5);
  assert.equal(rFlight.stack.depth, 0);
  assert.ok(rFlight.calls.some(c => c.meshName === 'wing' && c.color === '#fff8e6'), 'Thought-flight ascending spark should spread twin escort wings');
  dreamGame.destroy();

  const rDash = createMockRenderer();
  const dashArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.6,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0.2, dashTime: 0.14, dashX: 1, dashY: 0 },
    stats: { maxHp: 90 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [{ kind: 'ghost', x: 90, y: 0, r: 14, hp: 18, maxHp: 18, age: 1.0, flash: 0, slow: 0, telegraph: 0 }],
    gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(dashArena, { renderer: rDash });
  dashArena.render();
  assert.equal(rDash.stack.depth, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'head').length, 4, '1 hero + 2 dash ghosts + 1 ghost enemy must emit exact 4 head meshes');
  assert.ok(rDash.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#7ee8ff'), 'Dashing hero should project slipstream wake disc');
  assert.ok(rDash.calls.filter(c => c.meshName === 'twistedRibbon' && (c.color === '#9ef6ff' || c.color === '#ffe898')).length >= 2, 'Dashing hero should trail twin helical comet streamers');
  dashArena.destroy();

  // 5. 16 Stage Prop Curios & 4 Astral Wonder Blessing Verses
  assert.equal(Object.keys(STAGE_PROP_CURIOS).length, 16);
  for (const scene of CAP_SCENES) {
    const curio = getStagePropCurio(scene.id);
    assert.ok(curio.startsWith('舞台道具志：'), `Cap scene ${scene.id} must have a stage prop curio`);
  }
  assert.equal(getStagePropCurio(''), '');
  assert.equal(Object.keys(ASTRAL_WONDER_VERSES).length, ASTRAL_WONDERS_LORE.length);
  for (const w of ASTRAL_WONDERS_LORE) {
    const verse = getAstralWonderVerse(w.id);
    assert.ok(verse.startsWith('圣坛祝词：'), `Astral wonder ${w.id} must have a blessing verse`);
  }
  assert.equal(getAstralWonderVerse(''), '');
});

test('v82.0.0 4-Pillar Evolution: Shiguang & Festival NPC regalia, 3 enemy emblems, festival pavilion & ringed-planet cryoplumes, compass/lotus/petShot animations, and 16 Borrowed-Scene Cues + 10 Wave Omens', async () => {
  const { BORROWED_SCENE_DIRECTOR_CUES, getBorrowedSceneCue } = await import('../dist/cap-book.js');
  const { CAP_SCENES } = await import('../dist/dream-cap-story.js');
  const { WAVE_TITLES, WAVE_OMEN_EPIGRAPHS, getWaveOmenEpigraph, MODE_TACTICAL_CADENCES, getModeTacticalCadence } = await import('../dist/content.js');

  // 1. Shiguang winged ankle clasps & scarf filigrees + Festival Host gilded chime epaulettes
  const rSg = createMockRenderer();
  draw3DShiguang(rSg, {
    soul: { x: 240, y: 420, vx: 40, vy: -15, alpha: 1, scale: 1, layer: 'world' },
    game: { level: DREAM_LEVELS[0] },
    time: 1.6,
    joyful: true,
  });
  assert.equal(rSg.stack.depth, 0);
  assert.ok(rSg.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe8a8').length >= 2, 'Shiguang Mary-Jane shoes should wear winged brass ankle clasps');
  assert.ok(rSg.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6e2').length >= 2, 'Shiguang scarf moon-brooch should wear twin winged-star filigrees');

  const rHost = createMockRenderer();
  draw3DFestivalNPC(rHost, { festivalId: 'spring', x: 260, y: 520, near: true, time: 1.6, reducedMotion: false });
  assert.equal(rHost.stack.depth, 0);
  assert.ok(rHost.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f4cf7c').length >= 2, 'Festival host NPCs should wear gilded chime-bell epaulettes');

  // 2. Arena enemy hardware (`ghost`, `bat`, `charger`) preserves exact head counts and zero gem
  for (const [kind, expectedHeads] of [['ghost', 1], ['bat', 0], ['charger', 1]]) {
    const rEn = createMockRenderer();
    draw3DArenaEnemy(rEn, { kind, x: 0, y: 0, r: 16, hp: 30, maxHp: 30, age: 1.5, telegraph: 0.3 }, 1.5, false, 0);
    assert.equal(rEn.stack.depth, 0);
    assert.equal(rEn.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rEn.calls.filter(c => c.meshName === 'head').length, expectedHeads);
  }

  // 3. Festival Pavilion ridge crest, astrolabe tea-carpet & sky-lantern caps + Ringed Giant shepherd arcs & cryovolcanic helical plumes
  const rFestArch = createMockRenderer();
  draw3DChapterArchitecture(
    rFestArch,
    { mode: 'festival', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rFestArch.stack.depth, 0);
  assert.ok(rFestArch.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Festival pavilion spire should wear a lunar-star ridge crest');
  assert.ok(rFestArch.calls.some(c => c.meshName === 'ringedDisc'), 'Festival tea-stall bays should lay an iridescent astrolabe tea-carpet');

  const rPlanets = createMockRenderer();
  draw3DCosmicSpaceProps(rPlanets, { x: 0, y: 0 }, 3600, 3600, 0.5, 2.2, false);
  assert.equal(rPlanets.stack.depth, 0);
  assert.equal(rPlanets.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rPlanets.shadows.length, 0);
  assert.ok(rPlanets.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#9ef4ff'), 'Icy moons should vent helical cryovolcanic ice-plume ribbons');

  // 4. Dream Star-Compass pointer wings & Lotus pulse petal ribbons + Arena Pet Star-Shot gyro-discs
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rComp = createMockRenderer();
  const compDream = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    destroyed: false,
    mode: 'story',
    chapterIndex: 0,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0,
    capScene: null,
    form: 'body',
    compassTime: 6.0,
    energy: 100,
    maxEnergy: 100,
    options: { reducedMotion: false },
    body: { x: 220, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 220, y: 500, vx: 0, vy: 0, alpha: 0 },
    level: DREAM_LEVELS[0],
    movers: [], pads: [],
    memories: [{ x: 520, y: 420, collected: false }],
    lanterns: [], hazards: [], particles: [],
    pulses: [{ x: 320, y: 480, r: 42, age: 0.2 }],
    thoughtFlights: [],
    plateState: new Map(),
    barrierOpen: () => false, exitReady: () => false, getOutfitId: () => 'auto', getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0, rig: { openingWorld: { x: 220, y: 500 } } }),
    getSoulPresentation: () => null,
    update() {}, render() {}, destroy() { this.destroyed = true; },
    drawArchitecture() {}, drawVeil() {}, drawPlatform() {}, drawMushroom() {}, drawPlate() {},
    drawCheckpoint() {}, drawExit() {}, drawMemory() {}, drawLantern() {}, drawHazard() {},
    drawCompanion() {}, drawCharacter() {}, drawSoul() {}, drawForeground() {},
  };
  attachDream3DStage(compDream, { renderer: rComp });
  compDream.drawForeground(mock2d, 1280, 720, 1.5);
  assert.equal(rComp.stack.depth, 0);
  assert.ok(rComp.calls.some(c => c.meshName === 'wing' && c.color === '#fff6dc'), 'Star-Compass directional pointer should mount twin guide wings');
  assert.ok(rComp.calls.some(c => c.meshName === 'twistedRibbon' && c.color === (DREAM_LEVELS[0].theme.light || '#ffe4a2')), 'Lotus resonance pulses should unfurl spiraling petal ribbons');
  compDream.destroy();

  const rPetShot = createMockRenderer();
  const petArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.5,
    level: 2,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [],
    petShots: [{ x: 45, y: -15, vx: 320, vy: 0, r: 6, life: 1.0 }],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(petArena, { renderer: rPetShot });
  petArena.render();
  assert.equal(rPetShot.stack.depth, 0);
  assert.equal(rPetShot.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPetShot.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rPetShot.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#9ef6ff'), 'Nine-Mew pet star-shots should spin an astrolabe gyro-disc');
  petArena.destroy();

  // 5. 16 Borrowed-Scene Director Cues, 10 Wave Omen Epigraphs & 3 Mode Tactical Cadences
  assert.equal(Object.keys(BORROWED_SCENE_DIRECTOR_CUES).length, 16);
  for (const scene of CAP_SCENES) {
    assert.ok(getBorrowedSceneCue(scene.id).startsWith('导戏手记：'), `Borrowed-scene ${scene.id} must have a director cue`);
  }
  assert.equal(getBorrowedSceneCue(''), '');
  assert.equal(WAVE_OMEN_EPIGRAPHS.length, WAVE_TITLES.length);
  for (let w = 1; w <= 10; w++) {
    assert.ok(getWaveOmenEpigraph(w).startsWith('潮汐预兆：'), `Wave ${w} must have an omen epigraph`);
  }
  for (const m of ['standard', 'endless', 'daily']) {
    assert.ok(getModeTacticalCadence(m).startsWith('巡航节拍：') && getModeTacticalCadence(m) === MODE_TACTICAL_CADENCES[m]);
  }
  assert.equal(getModeTacticalCadence(''), '');
});

test('v83.0.0 4-Pillar Evolution: Ashi & Rongrong lantern finials, slime/mage hardware, lawn clover & root spore halos, M87* & Crab shock shells, emote & crit wings, and 6 Lost-Case Leads + 5 Dawn Post Dispatches', async () => {
  const { LOST_CASE_INSPECTOR_LEADS, getLostCaseLead } = await import('../dist/cap-book.js');
  const { LOST_CASES } = await import('../dist/dream-lost-cases.js');
  const { DAWN_POST_DISPATCHES, getDawnPostDispatch } = await import('../dist/content.js');

  // 1. Ashi rucksack winged star charm & lunar lantern bail + Rongrong moth station-lantern lunar finial & winged bail
  const rAshi = createMockRenderer();
  draw3DAshi(rAshi, {
    body: { x: 220, y: 560, vx: 40, vy: 0, walk: 0.6, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0.2, speed: 0.4 },
    outfit: null,
    time: 1.5,
  });
  assert.equal(rAshi.stack.depth, 0);
  assert.ok(rAshi.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4dc').length >= 2, 'Ashi rucksack star charm should wear twin winged ribbon clasps');
  assert.ok(rAshi.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Ashi rucksack travel lantern should mount a lunar bail clasp');

  const rMoth = createMockRenderer();
  draw3DStoryNPC(rMoth, { motif: 'moth', chapterIndex: 0, prop: 'station-lantern', x: 240, y: 520, near: true }, 1.6, false, 0);
  assert.equal(rMoth.stack.depth, 0);
  assert.ok(rMoth.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'), 'Rongrong station lantern should crown chimney with a lunar finial');

  // 2. Arena `slime` & `mage` hardware preserves exact head counts (`1` and `2`) and zero `gem`
  const rSlime = createMockRenderer();
  draw3DArenaEnemy(rSlime, { kind: 'slime', x: 0, y: 0, r: 18, hp: 40, maxHp: 40, age: 1.4, telegraph: 0 }, 1.4, false, 0);
  assert.equal(rSlime.stack.depth, 0);
  assert.equal(rSlime.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rSlime.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rSlime.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe484'), 'Spiked buoy mine should mount a lunar beacon crest');

  const rMage = createMockRenderer();
  draw3DArenaEnemy(rMage, { kind: 'mage', x: 0, y: 0, r: 17, hp: 35, maxHp: 35, age: 1.4, telegraph: 0.2 }, 1.4, false, 0);
  assert.equal(rMage.stack.depth, 0);
  assert.equal(rMage.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rMage.calls.filter(c => c.meshName === 'head').length, 2);
  assert.ok(rMage.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ff9ec4').length >= 2, 'Skull bomb-mage hat brim should hang twin chime bells');

  // 3. Dream Ground Clover Wings & Root Mushroom Spore Halo + M87* Counter-Jet & Crab Bipolar Shock Shells
  const rGround = createMockRenderer();
  draw3DPlatform(rGround, { x: 0, y: 560, w: 360, h: 40, kind: 'ground' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], options: {} }, 1.5);
  assert.equal(rGround.stack.depth, 0);
  assert.ok(rGround.calls.some(c => c.meshName === 'wing' && c.color === '#88d8a2'), 'Ground wildflowers should sprout twin clover leaf-wings');

  const rRoot = createMockRenderer();
  draw3DPlatform(rRoot, { x: 180, y: 420, w: 120, h: 18, kind: 'root' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[1], options: {} }, 1.5);
  assert.equal(rRoot.stack.depth, 0);
  assert.ok(rRoot.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#aef6dc'), 'Wide root platform baby mushroom should project a fairy-spore halo');

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3600, 3600, 0.5, 2.2, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe294'), 'M87* blazar should render relativistic Doppler photon-ring crescent');
  assert.ok(rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#ff82b2'), 'Supernova remnant should expand bipolar synchrotron shock shells');

  // 4. Dream Companion Emote Winged Heart + Arena Critical-Hit Solar-Flare Wings
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rEmote = createMockRenderer();
  const emoteDream = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    destroyed: false,
    mode: 'story',
    chapterIndex: 0,
    camera: 0,
    shake: 0,
    scale: 1,
    viewportOffsetY: 0,
    cssHeight: 720,
    viewWidth: 1280,
    viewHeight: 720,
    capOpen: 0,
    capScene: null,
    form: 'body',
    emoteTime: 1.2,
    energy: 100,
    maxEnergy: 100,
    options: { reducedMotion: false },
    body: { x: 220, y: 560, vx: 0, vy: 0, walk: 0, grounded: true, face: 1, invulnerable: 0 },
    soul: { x: 220, y: 500, vx: 0, vy: 0, alpha: 0 },
    companion: { x: 180, y: 560 },
    level: DREAM_LEVELS[0],
    movers: [], pads: [], memories: [], lanterns: [], hazards: [], particles: [], pulses: [], thoughtFlights: [],
    plateState: new Map(),
    barrierOpen: () => false, exitReady: () => false, getOutfitId: () => 'auto', getStoryNPCView: () => null,
    getCharacterPresentation: () => ({ scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0, rig: { openingWorld: { x: 220, y: 500 } } }),
    getSoulPresentation: () => null,
    update() {}, render() {}, destroy() { this.destroyed = true; },
    drawArchitecture() {}, drawVeil() {}, drawPlatform() {}, drawMushroom() {}, drawPlate() {},
    drawCheckpoint() {}, drawExit() {}, drawMemory() {}, drawLantern() {}, drawHazard() {},
    drawCompanion() {}, drawCharacter() {}, drawSoul() {}, drawForeground() {},
  };
  attachDream3DStage(emoteDream, { renderer: rEmote });
  emoteDream.drawForeground(mock2d, 1280, 720, 1.4);
  assert.equal(rEmote.stack.depth, 0);
  assert.ok(rEmote.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffb8d2'), 'Emote chime should project a joy sanctuary halo beneath Moss-Ball');
  emoteDream.destroy();

  const rCrit = createMockRenderer();
  const critArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.4,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [],
    shots: [{ x: 40, y: 0, vx: 380, vy: 0, r: 6, angle: 0, crit: true }],
    enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(critArena, { renderer: rCrit });
  critArena.render();
  assert.equal(rCrit.stack.depth, 0);
  assert.equal(rCrit.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rCrit.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rCrit.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6d2').length >= 2, 'Critical-hit hero shots should spread twin solar-flare wings');
  critArena.destroy();

  // 5. 6 Lost-Case Inspector Leads & 5 Dawn Post Dispatches
  assert.equal(Object.keys(LOST_CASE_INSPECTOR_LEADS).length, LOST_CASES.length);
  for (const lc of LOST_CASES) {
    assert.ok(getLostCaseLead(lc.id).startsWith('寻物手札：'), `Lost case ${lc.id} must have an inspector lead`);
  }
  assert.equal(getLostCaseLead(''), '');

  assert.equal(getDawnPostDispatch({ won: true }), DAWN_POST_DISPATCHES.victory);
  assert.equal(getDawnPostDispatch({ won: false, bosses: 1 }), DAWN_POST_DISPATCHES.boss_slayer);
  assert.equal(getDawnPostDispatch({ won: false, evolutions: ['frost'] }), DAWN_POST_DISPATCHES.evolution_awakened);
  assert.equal(getDawnPostDispatch({ won: false, time: 95, kills: 40 }), DAWN_POST_DISPATCHES.steadfast);
  assert.equal(getDawnPostDispatch({ won: false, time: 12, kills: 3 }), DAWN_POST_DISPATCHES.early_scout);
});

test('v84.0.0 4-Pillar Evolution: Blue-Page & Mr. Gui props, 3-stage boss crests, Dawn Postbox & bicycle chimes, Pleiades/Hourglass nebulae, story awakening & chain-lightning coronas, and 6 Letter Seals + 4 Tactical Relic Inscriptions', async () => {
  const { LETTER_COMPLETION_SEALS, getLetterCompletionSeal } = await import('../dist/dream-story.js');
  const { TACTICAL_RELIC_INSCRIPTIONS, getTacticalRelicInscription } = await import('../dist/content.js');
  const { SURVIVOR_TACTICAL_ITEMS } = await import('../dist/commerce.js');

  // 1. Blue-Page tome lunar buckle & winged bookmark + Mr. Gui watering-can rose & pocket-watch winged crown
  const rWhale = createMockRenderer();
  draw3DStoryNPC(rWhale, { motif: 'whale', x: 260, y: 360, near: true, capOpen: true, form: 'soul' }, 1.5, false, 0);
  assert.equal(rWhale.stack.depth, 0);
  assert.ok(rWhale.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Blue-Page open tome should mount a lunar spine buckle');
  assert.ok(rWhale.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Blue-Page bookmark tassel should wear twin winged clasps');

  for (const prop of ['greenhouse-can', 'pocket-watch']) {
    const rGui = createMockRenderer();
    draw3DStoryNPC(rGui, { motif: 'keeper', prop, x: 240, y: 520, near: true }, 1.5, false, 0);
    assert.equal(rGui.stack.depth, 0);
    assert.ok(rGui.calls.some(c => c.meshName === 'crescent3d'), `Mr. Gui ${prop} should include lunar brass craftsmanship`);
  }

  // 2. All 3 Boss Stages preserve exact `head = 1` and `gem = 0` with v84 regalia
  for (const stage of [1, 2, 3]) {
    const rBoss = createMockRenderer();
    draw3DArenaEnemy(rBoss, { kind: 'boss', boss: true, stage, r: 34, age: 1.8, telegraph: 0.3 }, 1.8, false, 0);
    assert.equal(rBoss.stack.depth, 0);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'head').length, 1);
  }

  // 3. Chapter 6 Dawn Postbox crest & Postman Bicycle chime + Pleiades M45 & Hourglass Planetary Nebula waist ring
  const rPost = createMockRenderer();
  draw3DChapterArchitecture(
    rPost,
    { mode: 'story', chapterIndex: 5, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[5], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rPost.stack.depth, 0);
  assert.ok(rPost.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Dawn Postbox dome should mount a lunar-star rooftop crest');

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.2, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#8ad8ff'), 'Pleiades M45 should project Merope sapphire reflection halo');
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe29c'), 'Hourglass planetary nebula should sculpt an equatorial waist ring');

  // 4. 12 Story Awakening Vignettes pedestal disc & streamers + Chain-Lightning relay corona discs
  const rAw = createMockRenderer();
  draw3DStoryTableauxAccents(rAw, {
    getStoryAwakeningViews: () => [{ kind: 'station-envelope', accent: '#ffe49e', progress: 0.9, anchor: { x: 260, y: 500 } }],
  }, 1.6, false);
  assert.equal(rAw.stack.depth, 0);
  assert.ok(rAw.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe49e'), 'Story awakening vignette should project an astrolabe pedestal disc');
  assert.ok(rAw.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2, 'Story awakening vignette should unfurl twin helical streamers');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArc = createMockRenderer();
  const arcArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.5,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 85, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 85 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [],
    arcs: [{ ax: 0, ay: 0, bx: 120, by: -40, offset: 12, life: 0.2 }],
    rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arcArena, { renderer: rArc });
  arcArena.render();
  assert.equal(rArc.stack.depth, 0);
  assert.equal(rArc.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArc.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rArc.calls.filter(c => c.meshName === 'ringedDisc' && c.color === '#8cecff').length >= 3, 'Chain-lightning arcs should project plasma corona discs at relay nodes & strike point');
  arcArena.destroy();

  // 5. 6 Letter Completion Seals & 4 Tactical Relic Inscriptions
  assert.equal(LETTER_COMPLETION_SEALS.length, 6);
  for (let i = 0; i < 6; i++) {
    assert.ok(getLetterCompletionSeal(i).startsWith('火漆封缄：'), `Chapter ${i} letter must have a completion wax seal`);
  }
  assert.equal(getLetterCompletionSeal(-1), '');
  assert.equal(getLetterCompletionSeal(99), '');

  assert.equal(Object.keys(TACTICAL_RELIC_INSCRIPTIONS).length, SURVIVOR_TACTICAL_ITEMS.length);
  for (const item of SURVIVOR_TACTICAL_ITEMS) {
    assert.ok(getTacticalRelicInscription(item.id).startsWith('圣物铭文：'), `Tactical item ${item.id} must have a relic inscription`);
  }
  assert.equal(getTacticalRelicInscription(''), '');
});

test('v85.0.0 Milestone Edition: Starlight Crown & Showcase Escutcheon, Starbridge/Dragonboat/Lantern Platforms, Sombrero M104 & Cat\'s Eye NGC 6543, Book Star-Wisps & Aegis/Ankh Halos, and 4-Tier Postman & Starfarer Ranks', async () => {
  const { render3DSurvivorPortrait } = await import('../dist/arena-3d-stage.js');
  const { TRAVELER_POSTMAN_RANKS, getTravelerPostmanRank, validateDreamSave } = await import('../dist/dream-story.js');
  const { CAREER_STARFARER_RANKS, getCareerStarfarerRank } = await import('../dist/content.js');

  // 1. Ashi `starlight` Royal Starfarer Crown lunar brow finial & twin winged diadem ears + safe Showcase Portrait guard
  const rCrown = createMockRenderer();
  draw3DAshi(rCrown, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#2e416e', scarf: '#d4826a', trim: '#ffe69c' },
    outfit: 'starlight',
    time: 1.8,
  });
  assert.equal(rCrown.stack.depth, 0);
  assert.ok(rCrown.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Starlight Royal Crown should mount a sovereign lunar brow finial');
  assert.ok(rCrown.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6e0').length >= 2, 'Starlight Royal Crown should mount twin winged diadem ears');
  assert.equal(render3DSurvivorPortrait(null, 'bone', 1.2), false, 'render3DSurvivorPortrait must safely return false on null canvas');

  // 2. Dream Special & Animated Stage Platforms (`starbridge`, `dragonboat`, `lantern`, `book`, `stage`)
  const rBridge = createMockRenderer();
  draw3DPlatform(rBridge, { x: 180, y: 420, w: 160, h: 18, kind: 'starbridge' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rBridge.stack.depth, 0);
  assert.ok(rBridge.calls.filter(c => c.meshName === 'twistedRibbon').length >= 2 && rBridge.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#a8e8ff'), 'Starbridge platform should weave twin Milky-Way helical silk ribbons');

  const rBoat = createMockRenderer();
  draw3DPlatform(rBoat, { x: 180, y: 420, w: 160, h: 18, kind: 'dragonboat' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rBoat.stack.depth, 0);
  assert.ok(rBoat.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe89c'), 'Dragonboat platform bow should mount a gilded dragon-pearl star crest');
  assert.ok(rBoat.calls.filter(c => c.meshName === 'wing' && c.color === '#9ef0c8').length >= 2, 'Dragonboat platform bow should flutter twin winged jade streamers');

  const rLanternPlat = createMockRenderer();
  draw3DPlatform(rLanternPlat, { x: 180, y: 420, w: 160, h: 18, kind: 'lantern' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rLanternPlat.stack.depth, 0);
  assert.ok(rLanternPlat.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f2cf88').length >= 2, 'Lantern platform side lanterns should wear brass clamshell caps');
  assert.ok(rLanternPlat.calls.filter(c => c.meshName === 'twistedRibbon' && c.color === '#e86f7c').length >= 2, 'Lantern platform side lanterns should trail crimson silk ribbons');

  const rBook = createMockRenderer();
  draw3DPlatform(rBook, { x: 180, y: 420, w: 120, h: 18, kind: 'book' }, { camera: 0, viewWidth: 960, chapterIndex: 3, level: DREAM_LEVELS[3], options: {} }, 1.6);
  assert.equal(rBook.stack.depth, 0);
  assert.ok(rBook.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4cc'), 'Wide book platform should hover an animated bookmark star-wisp');

  const rStagePlat = createMockRenderer();
  draw3DPlatform(rStagePlat, { x: 180, y: 420, w: 160, h: 18, kind: 'stage' }, { camera: 0, viewWidth: 960, chapterIndex: 2, level: DREAM_LEVELS[2], options: {} }, 1.6);
  assert.equal(rStagePlat.stack.depth, 0);
  assert.ok(rStagePlat.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe49c'), 'Stage platform apron should display a center lunar footlight medallion');

  // 3. Deep-Space Cosmos: Sombrero M104 globular cluster halo stars & Cat's Eye NGC 6543 outer shell + helical micro-jets
  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.ok(rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8b8'), 'Sombrero M104 galaxy should orbit globular cluster halo stars');
  assert.ok(rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#72f6e8'), 'Cat\'s Eye planetary nebula should project an outer concentric ejection shell');
  assert.ok(rSpace.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffb8e2'), 'Cat\'s Eye planetary nebula should launch bipolar helical polar micro-jet filaments');

  // 4. Arena Tactical Buff Auras: Aegis lunar shield-boss crests & Immortal Star-Ankh spinning golden sanctuary halo disc
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rBuff = createMockRenderer();
  const buffArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    aegisCharges: 2,
    hasReviveAnkh: true,
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(buffArena, { renderer: rBuff });
  buffArena.render();
  assert.equal(rBuff.stack.depth, 0);
  assert.equal(rBuff.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rBuff.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rBuff.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#b8ffdf').length >= 2, 'Aegis shield petals should carry lunar shield-boss crests');
  assert.ok(rBuff.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe484'), 'Immortal Star-Ankh should spin a golden sanctuary halo disc');
  buffArena.destroy();

  // 5. Dual-Game 4-Tier Postman & Starfarer Career Ranks
  assert.equal(TRAVELER_POSTMAN_RANKS.length, 4);
  for (const r of TRAVELER_POSTMAN_RANKS) {
    assert.ok(r.rank.length >= 4 && r.motto.startsWith('邮差勋阶：'));
  }
  assert.equal(getTravelerPostmanRank(validateDreamSave({ version: 1 })), TRAVELER_POSTMAN_RANKS[3]);
  assert.equal(getTravelerPostmanRank(validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, (_, i) => ({ completed: i < 2, bestStars: 2, bestMemories: 2, bestTime: 50, bestDeaths: 1, runs: 1 })),
  })), TRAVELER_POSTMAN_RANKS[2]);
  assert.equal(getTravelerPostmanRank(validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, (_, i) => ({ completed: i < 4, bestStars: 3, bestMemories: 3, bestTime: 45, bestDeaths: 0, runs: 1 })),
  })), TRAVELER_POSTMAN_RANKS[1]);
  assert.equal(getTravelerPostmanRank(validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 40, bestDeaths: 0, runs: 1 })),
    discoveredEndings: ['dawn'],
  })), TRAVELER_POSTMAN_RANKS[0]);

  assert.equal(CAREER_STARFARER_RANKS.length, 4);
  for (const cr of CAREER_STARFARER_RANKS) {
    assert.ok(cr.title.length >= 4 && cr.epitaph.startsWith('星航勋阶：'));
  }
  assert.equal(getCareerStarfarerRank({}), CAREER_STARFARER_RANKS[3]);
  assert.equal(getCareerStarfarerRank({ runs: 3, kills: 120 }), CAREER_STARFARER_RANKS[2]);
  assert.equal(getCareerStarfarerRank({ bosses: 3, kills: 320, maxLevel: 12 }), CAREER_STARFARER_RANKS[1]);
  assert.equal(getCareerStarfarerRank({ wins: 2, bosses: 5, kills: 700 }), CAREER_STARFARER_RANKS[0]);
});

test('v86.0.0 Edition: Cap-Box Wind-Up Key & Moss-Ball Courier Seal, Royal Pet & Enemy Showcase, Tidal Coast Mast & 3 Nebulae, Checkpoint/Gate Wings & Boss/Shot FX, and Keepsake Couplets & Star Trophy Notes', async () => {
  const { render3DEnemyPortrait } = await import('../dist/arena-3d-stage.js');
  const { KEEPSAKE_RESONANCE_COUPLETS, getKeepsakeResonanceCouplet, validateDreamSave } = await import('../dist/dream-story.js');
  const { ENEMIES, ENEMY_STAR_TROPHY_NOTES, getEnemyStarTrophyNote } = await import('../dist/content.js');

  // 1. Cap-Theatre Wind-Up Key, Moss-Ball Courier Seal, Royal Nine-Mew Crown Wings & Enemy Portrait Guard
  const rCapKey = createMockRenderer();
  draw3DCapDiorama(rCapKey, { motif: 'station', color: '#a2ead9', accent: '#f5d491' }, 1.0, 1.8, false);
  assert.equal(rCapKey.stack.depth, 0);
  assert.ok(rCapKey.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab4').length >= 2, 'Opened Cap-Theatre diorama should mount a brass wind-up key with twin winged key-ears');

  const rCatPouch = createMockRenderer();
  draw3DCompanionCat(rCatPouch, { x: 180, y: 520, time: 1.4, happy: true, pawWave: true, blink: 1 }, 1, 0);
  assert.equal(rCatPouch.stack.depth, 0);
  assert.ok(rCatPouch.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Moss-Ball courier pouch should mount a gilded lunar wax seal');
  assert.ok(rCatPouch.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Moss-Ball courier pouch should trail twin winged seal ribbons');

  const rRoyalPet = createMockRenderer();
  draw3DStarMewPet(rRoyalPet, { royal: true, celebrating: false, time: 1.6, reducedMotion: false });
  assert.equal(rRoyalPet.stack.depth, 0);
  assert.equal(rRoyalPet.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rRoyalPet.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Royal Nine-Mew crown should mount a lunar brow crest');
  assert.ok(rRoyalPet.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Royal Nine-Mew crown should mount twin winged crown-ears');
  assert.equal(render3DEnemyPortrait(null, 'ghost', 0.6, 3), false, 'render3DEnemyPortrait must safely return false on null canvas');

  // 2. Chapter 5 Tidal Coast Pier Lunar Medallion & Moored Boat Storm-Lantern Mast + Pennant
  const rCoast = createMockRenderer();
  draw3DChapterArchitecture(
    rCoast,
    { mode: 'story', chapterIndex: 4, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[4], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rCoast.stack.depth, 0);
  assert.ok(rCoast.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe49c'), 'Tidal Coast pier arch should carry a lunar tide-phase medallion');
  assert.ok(rCoast.calls.some(c => c.meshName === 'boatHull') && rCoast.calls.some(c => c.meshName === 'twistedRibbon'), 'Moored Tidal Coast rowboats should raise a storm-lantern mast with sea-breeze pennant');

  // 3. Deep-Space Cosmos: Pillars of Creation micro-jets, M13 halo disc + blue-straggler flare, Wolf-Rayet bow-shock ring
  const rSpace86 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace86, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace86.stack.depth, 0);
  assert.equal(rSpace86.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace86.shadows.length, 0);
  assert.ok(rSpace86.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffb894'), 'Pillars of Creation central spire should emit Herbig-Haro protostellar micro-jets');
  assert.ok(rSpace86.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe4a8') && rSpace86.calls.some(c => c.meshName === 'star3d' && c.color === '#dff2ff'), 'M13 globular cluster should project an ancient halo disc and blue-straggler core flare');
  assert.ok(rSpace86.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#8cecff'), 'Wolf-Rayet wind bubble should project an equatorial bow-shock plasma ring');

  // 4. Dream Checkpoint Songbird & Exit Gate Wings + Arena Boss Sovereign Disc & 3-Hero Projectiles
  const rCp86 = createMockRenderer();
  draw3DCheckpoint(rCp86, { x: 320, y: 520 }, { checkpoint: { x: 320 }, level: DREAM_LEVELS[0], options: {} }, 1.8);
  assert.equal(rCp86.stack.depth, 0);
  assert.ok(rCp86.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab8').length >= 2, 'Active checkpoint birdhouse peg should perch a fluttering messenger songbird');

  const rExit86 = createMockRenderer();
  draw3DExitPortal(rExit86, { level: DREAM_LEVELS[0], exitReady: () => true, mode: 'story', options: {} }, 1.8);
  assert.equal(rExit86.stack.depth, 0);
  assert.ok(rExit86.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Opened Sanctuary Exit Portal keystone should unfurl twin dawn-messenger wings');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  for (const heroId of ['bone', 'witch', 'rogue']) {
    const rArena86 = createMockRenderer();
    const arena86 = {
      canvas: createMockEventCanvas(),
      state: 'playing',
      mode: 'daily',
      destroyed: false,
      reducedMotion: false,
      width: 1280,
      height: 720,
      dpr: 1,
      zoom: 1,
      time: 1.8,
      level: 4,
      fireTimer: 0.2,
      shake: 0,
      characterId: heroId,
      camera: { x: 0, y: 0 },
      input: { x: 1, y: 0 },
      player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
      stats: { maxHp: 110 },
      upgrades: {},
      shieldCooldown: 0,
      evolutions: new Set(),
      shrines: [], pods: [], petShots: [],
      enemies: [{ x: 120, y: 0, r: 24, hp: 500, maxHp: 500, kind: 'boss', boss: true, stage: 2, age: 1.5, flash: 0, slow: 0, telegraph: 0, dead: false }],
      gems: [], hearts: [],
      shots: [{ x: 45, y: 0, vx: 320, vy: 0, r: 6, angle: 0, crit: false }],
      enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
      ctx: mock2d,
      drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
    };
    attachArena3DStage(arena86, { renderer: rArena86 });
    arena86.render();
    assert.equal(rArena86.stack.depth, 0);
    assert.equal(rArena86.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rArena86.calls.filter(c => c.meshName === 'head').length, 2);
    assert.ok(rArena86.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ff4757'), 'Boss should project a crimson sovereign astrolabe disc');
    assert.ok(rArena86.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffd468').length >= 4, 'Boss floor crest should orbit 4 golden lunar dread-crests');
    if (heroId === 'bone') assert.ok(rArena86.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe27a'), 'Bone shot should carry a spinning marrow star-spark');
    if (heroId === 'witch') assert.ok(rArena86.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#7ef5dc'), 'Witch shot should trail a mint-starlight ribbon');
    if (heroId === 'rogue') assert.ok(rArena86.calls.filter(c => c.meshName === 'wing' && c.color === '#bfefff').length >= 2, 'Rogue shot should carry twin swept crystal fletching wings');
    arena86.destroy();
  }

  // 5. 6 Keepsake Resonance Couplets & 6 Enemy Star Trophy Notes
  assert.equal(KEEPSAKE_RESONANCE_COUPLETS.length, 6);
  const partialSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, (_, i) => ({ completed: i === 0, bestStars: i === 0 ? 1 : 0, bestMemories: i === 0 ? 1 : 0, bestTime: 60, bestDeaths: 1, runs: 1 })),
  });
  const resonantSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 42, bestDeaths: 0, runs: 1 })),
  });
  assert.equal(getKeepsakeResonanceCouplet(0, partialSave), '');
  for (let i = 0; i < 6; i++) {
    assert.ok(getKeepsakeResonanceCouplet(i, resonantSave).startsWith('信物共鸣：'));
  }
  assert.equal(getKeepsakeResonanceCouplet(-1, resonantSave), '');

  assert.equal(Object.keys(ENEMY_STAR_TROPHY_NOTES).length, ENEMIES.length);
  for (const enemy of ENEMIES) {
    assert.equal(getEnemyStarTrophyNote(enemy.id, { kills: 10, bosses: 0 }), '');
    const unlocked = getEnemyStarTrophyNote(enemy.id, { kills: 30, bosses: 1 });
    assert.ok(unlocked.startsWith('星猎铭记：'), `Enemy ${enemy.id} must unlock a Star Trophy Note`);
  }
});

test('v87.0.0 Edition: GPU Particle Batching & Bloom Hook, Shiguang/Festival/Hero Regalia, Theatre/Festival & 3 Nebulae, Lantern/Tether/Shrine/Pod/Shockwave Animations, and Ending & Workshop Seals', async () => {
  const { drawParticleBatch } = await import('../dist/webgl-3d-core.js');
  const { draw3DShiguang, draw3DFestivalNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DLantern, draw3DSpiritTether } = await import('../dist/dream-3d-stage.js');
  const { draw3DAstralShrine, draw3DMeteorPod } = await import('../dist/arena-3d-stage.js');
  const { ENDINGS, ENDING_SEAL_BENEDICTIONS, getEndingSealBenediction } = await import('../dist/dream-story.js');
  const { META_UPGRADES, META_MASTERY_SEALS, getMetaMasterySeal } = await import('../dist/content.js');

  // 1. GPU Instanced Particle Batching dispatch & Mock fallback
  const rPartFallback = createMockRenderer();
  drawParticleBatch(rPartFallback, 'lowSphere', [
    { x: 10, y: -20, z: 10, scale: 2.5, color: '#9ef6ff', alpha: 0.8 },
    { x: 30, y: -40, z: 10, scale: 1.8, color: '#ffe69c', alpha: 0.001 },
  ], { emissive: 0.8 });
  assert.equal(rPartFallback.stack.depth, 0);
  assert.equal(rPartFallback.calls.filter(c => c.meshName === 'lowSphere').length, 1);

  let batchedCalls = 0;
  let batchedCount = 0;
  drawParticleBatch({
    drawBatch(meshName, items) {
      assert.equal(meshName, 'lowSphere');
      batchedCalls++;
      batchedCount = items.length;
    },
  }, 'lowSphere', [
    { x: 1, y: 2, z: 3, scale: 2, color: '#ffffff', alpha: 0.9 },
    { x: 4, y: 5, z: 6, scale: 2, color: '#ffe484', alpha: 0.7 },
  ]);
  assert.equal(batchedCalls, 1);
  assert.equal(batchedCount, 2);

  // 2. Shiguang Winged Bows + Dewdrop Hairpin, Festival NPC Winged Brooches & 3 Heroes Winged Collar Clasps
  const rShiguang = createMockRenderer();
  draw3DShiguang(rShiguang, {
    soul: { x: 240, y: 420, vx: 12, vy: -8, alpha: 1, scale: 1, layer: 'world' },
    game: { energy: 100, body: { x: 220, y: 480, face: 1 }, lanterns: [], level: DREAM_LEVELS[0] },
    time: 1.8,
    joyful: true,
  });
  assert.equal(rShiguang.stack.depth, 0);
  assert.ok(rShiguang.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Shiguang side-lock bows should carry pearl-cream winged loops');
  assert.ok(rShiguang.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Shiguang golden hairpin should dangle a brass bell-cap dewdrop pendant');

  const rFestNpc = createMockRenderer();
  draw3DFestivalNPC(rFestNpc, { festivalId: 'midautumn', x: 320, y: 520, near: true, time: 1.6 });
  assert.equal(rFestNpc.stack.depth, 0);
  assert.ok(rFestNpc.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab4').length >= 2, 'Festival host friend collar brooch should mount twin festive gilded wings');

  for (const variant of ['bone', 'witch', 'rogue']) {
    const rHero87 = createMockRenderer();
    draw3DSurvivorHero(rHero87, { variant, time: 1.5, walking: true, facing: 1 });
    assert.equal(rHero87.stack.depth, 0);
    assert.equal(rHero87.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rHero87.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(rHero87.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, `Hero ${variant} collar brooch should carry twin sculpted pearl-gold wings`);
  }

  // 3. Theatre Harp Crown + Chandelier Ribbons, Festival Tea-Stall Lotus Lantern & 3 Deep-Space Nebulae
  const rTheatre = createMockRenderer();
  draw3DChapterArchitecture(
    rTheatre,
    { mode: 'story', chapterIndex: 2, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[2], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rTheatre.stack.depth, 0);
  assert.ok(rTheatre.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Moonlight Theatre harp should mount a lunar lyre crown');
  assert.ok(rTheatre.calls.some(c => c.meshName === 'twistedRibbon'), 'Moonlight Theatre crystal chandelier should dangle helical prism ribbons');

  const rFestArch = createMockRenderer();
  draw3DChapterArchitecture(
    rFestArch,
    { mode: 'festival', festival: { id: 'midautumn' }, chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rFestArch.stack.depth, 0);
  assert.ok(rFestArch.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ecc882').length >= 4, 'Festival tea-stall tables should mount brass lotus tea-lanterns');

  const rSpace87 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace87, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace87.stack.depth, 0);
  assert.equal(rSpace87.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace87.shadows.length, 0);
  assert.ok(rSpace87.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#82e8ff'), 'Einstein-ring quasar should launch bipolar micro-quasar polar jets');
  assert.ok(rSpace87.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffb8dc') && rSpace87.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe898'), 'Antennae merging galaxies should form a collision shock bridge and starburst flare');
  assert.ok(rSpace87.calls.some(c => c.meshName === 'star3d' && c.color === '#ffffff'), 'Stellar Nursery nebula knot should ignite a newborn O-type protostar flare');

  // 4. Lit Poem-Lantern Wings & Spirit Tether Heart-Anchor + Shrine/Pod Wings & Shockwave Lunar Crests
  const rLamp = createMockRenderer();
  draw3DLantern(rLamp, { x: 320, y: 380, lit: true }, 0, { level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rLamp.stack.depth, 0);
  assert.ok(rLamp.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab4').length >= 2, 'Lit poem-lantern crown should unfurl twin golden-silk wings');

  const rTether = createMockRenderer();
  draw3DSpiritTether(rTether, { rig: { openingWorld: { x: 200, y: 480 } } }, { x: 280, y: 410, alpha: 1, layer: 'world' }, '#a2ead9', 1.6, false);
  assert.equal(rTether.stack.depth, 0);
  assert.ok(rTether.calls.some(c => c.meshName === 'heart3d' && c.color === '#ffb8cc') && rTether.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6e2').length >= 2, 'Spirit tether apex should hover a pulsing winged heart-anchor');

  const rShrine = createMockRenderer();
  draw3DAstralShrine(rShrine, { x: 80, y: -40, r: 44, kind: 'radiance', charge: 0.65 }, 1.8, false);
  assert.equal(rShrine.stack.depth, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rShrine.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Charging Astral Shrine should unfurl twin sanctuary seraph wings');

  const rPod = createMockRenderer();
  draw3DMeteorPod(rPod, { x: -60, y: 50, id: 1, flash: 0 }, 1.8, false);
  assert.equal(rPod.stack.depth, 0);
  assert.equal(rPod.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rPod.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6e8').length >= 2, 'Meteor Gift Pod star-crest should flutter twin cherub wings');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rRing87 = createMockRenderer();
  let endFrameCalled = false;
  rRing87.endFrame = ({ bloom, bloomStrength }) => {
    endFrameCalled = Boolean(bloom && bloomStrength > 0.1);
  };
  const ringArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [],
    rings: [{ x: 0, y: 0, r: 48, life: 0.5, color: '#ffe680' }],
    particles: [
      { x: 12, y: -8, size: 3, life: 0.5, color: '#8cecff' },
      { x: -14, y: 10, size: 2.5, life: 0.4, color: '#ffe278' },
    ],
    labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(ringArena, { renderer: rRing87 });
  ringArena.render();
  assert.equal(rRing87.stack.depth, 0);
  assert.equal(rRing87.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rRing87.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rRing87.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#fff2c2').length >= 4, 'Expanding shockwave rings should carry outward-surfing lunar crests');
  assert.ok(endFrameCalled, 'Arena 3D pass should invoke endFrame Starlight Bloom hook when reducedMotion is false');
  ringArena.destroy();

  // 5. 3 Ending Wax-Seal Benedictions & 5 Meta Workshop Mastery Seals
  assert.deepEqual(Object.keys(ENDING_SEAL_BENEDICTIONS).sort(), Object.keys(ENDINGS).sort());
  for (const eid of Object.keys(ENDINGS)) {
    assert.ok(getEndingSealBenediction(eid, 1).startsWith('终章火漆：'));
    assert.ok(getEndingSealBenediction(eid, 3).endsWith('· 三色破晓全收集纪念'));
  }
  assert.equal(getEndingSealBenediction('', 3), '');

  assert.equal(Object.keys(META_MASTERY_SEALS).length, META_UPGRADES.length);
  for (const meta of META_UPGRADES) {
    assert.equal(getMetaMasterySeal(meta.id, meta.max - 1), '');
    assert.ok(getMetaMasterySeal(meta.id, meta.max).startsWith('满级铭刻：'));
  }
});

test('v88.0.0 Edition: Ashi Rucksack & Moth Regalia, 5 Base Enemies, Station/Greenhouse & Crab/Triple-Star, Mushroom/Memory & PetShot/EnemyShot FX, and Flawless Citations & Combo Epithets', async () => {
  const { draw3DStoryNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DMushroom, draw3DMemory } = await import('../dist/dream-3d-stage.js');
  const { draw3DArenaEnemy, draw3DArenaEnemyShot } = await import('../dist/arena-3d-stage.js');
  const { FLAWLESS_CHAPTER_CITATIONS, getFlawlessChapterCitation, validateDreamSave } = await import('../dist/dream-story.js');
  const { COMBO_STREAK_EPITHETS, getComboStreakEpithet } = await import('../dist/content.js');

  // 1. Ashi Everyday Rucksack Lunar-Winged Buckle & Moth Wing Lunar Eyespots + Cap Brow Cradle
  const rAshi88 = createMockRenderer();
  draw3DAshi(rAshi88, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#3d6f9d', scarf: '#d4826a', trim: '#f2dba4' },
    outfit: 'everyday',
    time: 1.6,
  });
  assert.equal(rAshi88.stack.depth, 0);
  assert.ok(rAshi88.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Ashi everyday rucksack should mount a lunar buckle');
  assert.ok(rAshi88.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Ashi everyday rucksack should mount twin winged clasps');

  const rMoth = createMockRenderer();
  draw3DStoryNPC(rMoth, { motif: 'moth', x: 320, y: 520, near: true }, 1.6, false, 0);
  assert.equal(rMoth.stack.depth, 0);
  assert.ok(rMoth.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#fff2c4').length >= 2, 'Moth forewings should display iridescent lunar eyespot crescents');
  assert.ok(rMoth.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Moth stationmaster cap should mount a lunar brow cradle');

  // 2. All 5 Base Arena Enemies Regalia (`0` gem, exact head counts)
  const expectedHeads = { ghost: 1, bat: 0, slime: 1, mage: 2, charger: 1 };
  for (const kind of ['ghost', 'bat', 'slime', 'mage', 'charger']) {
    const rEn = createMockRenderer();
    draw3DArenaEnemy(rEn, { kind, boss: false, r: 16, age: 1.5, flash: 0, slow: 0, telegraph: 0 }, 1.5, false, 0);
    assert.equal(rEn.stack.depth, 0);
    assert.equal(rEn.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rEn.calls.filter(c => c.meshName === 'head').length, expectedHeads[kind]);
    if (kind === 'ghost') assert.ok(rEn.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffd468'));
    if (kind === 'bat') assert.ok(rEn.calls.filter(c => c.meshName === 'wing' && c.color === '#ffd468').length >= 2);
    if (kind === 'slime') assert.ok(rEn.calls.filter(c => c.meshName === 'wing' && c.color === '#ff6b81').length >= 2);
    if (kind === 'mage') assert.ok(rEn.calls.filter(c => c.meshName === 'wing' && c.color === '#ff9ec4').length >= 2);
    if (kind === 'charger') assert.ok(rEn.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe278').length >= 2);
  }

  // 3. Chapter 1 Station & Chapter 2 Greenhouse Architecture + Crab Supernova & Triple-Star System
  const rStation = createMockRenderer();
  draw3DChapterArchitecture(
    rStation,
    { mode: 'story', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rStation.stack.depth, 0);
  assert.ok(rStation.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe49c'), 'Station trunk and timetable should mount lunar brass crests');
  assert.ok(rStation.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4d2').length >= 2, 'Station leather trunk should carry winged luggage plates');

  const rGreen = createMockRenderer();
  draw3DChapterArchitecture(
    rGreen,
    { mode: 'story', chapterIndex: 1, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[1], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rGreen.stack.depth, 0);
  assert.ok(rGreen.calls.some(c => c.meshName === 'bellDome' && c.color === '#ebd094'), 'Greenhouse spore-pod lantern should wear a lotus bell-cap');
  assert.ok(rGreen.calls.some(c => c.meshName === 'twistedRibbon'), 'Greenhouse planter should weave an upward-drifting dew stream');

  const rSpace88 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace88, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace88.stack.depth, 0);
  assert.equal(rSpace88.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace88.shadows.length, 0);
  assert.ok(rSpace88.calls.some(c => c.meshName === 'crescent3d' && c.color === '#9ef6ff'), 'Crab supernova remnant should project synchrotron crescent arcs');
  assert.ok(rSpace88.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6d8') && rSpace88.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffb894'), 'Triple-star system should show Lagrange star-knot and outer dwarf wake ribbon');

  // 4. Bouncy Mushroom Wings & Memory Envelope Seal Wings + Enemy Shot Lunar Clasps & Pet-Shot Wings
  const rMush = createMockRenderer();
  draw3DMushroom(rMush, { x: 240, y: 480, w: 72, boing: 0.75 }, { chapterIndex: 1, options: {} }, 1.6);
  assert.equal(rMush.stack.depth, 0);
  assert.ok(rMush.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe8f2').length >= 2, 'Bouncing spore mushroom should unfurl twin fairy-spore wings');

  const rMem = createMockRenderer();
  draw3DMemory(rMem, { x: 300, y: 420, collected: false }, 1, { chapterIndex: 2, level: DREAM_LEVELS[2], options: {} }, 1.6);
  assert.equal(rMem.stack.depth, 0);
  assert.ok(rMem.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Story memory envelope wax seal should flutter twin courier wings');

  const rEShot = createMockRenderer();
  draw3DArenaEnemyShot(rEShot, { x: 40, y: -20, vx: 180, vy: 0, r: 6, boss: false }, 1.6, false);
  assert.equal(rEShot.stack.depth, 0);
  assert.equal(rEShot.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rEShot.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffd468').length >= 2, 'Enemy fuse-bomb shot should spin twin lunar danger clasps');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rPetShot = createMockRenderer();
  const petShotArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [],
    petShots: [{ x: 35, y: 10, vx: 260, vy: 0 }],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(petShotArena, { renderer: rPetShot });
  petShotArena.render();
  assert.equal(rPetShot.stack.depth, 0);
  assert.equal(rPetShot.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPetShot.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rPetShot.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4, 'Nine-Mew support shot should flutter twin star-paw wings alongside hero collar wings');
  petShotArena.destroy();

  // 5. 6 Flawless Zero-Fall Chapter Citations & 4-Tier Combo Streak Epithets
  assert.equal(FLAWLESS_CHAPTER_CITATIONS.length, 6);
  const fallSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 2, bestMemories: 3, bestTime: 48, bestDeaths: 1, runs: 1 })),
  });
  const zeroFallSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 42, bestDeaths: 0, runs: 1 })),
  });
  for (let i = 0; i < 6; i++) {
    assert.equal(getFlawlessChapterCitation(i, fallSave), '');
    assert.ok(getFlawlessChapterCitation(i, zeroFallSave).startsWith('稳行签章：'));
  }

  assert.equal(COMBO_STREAK_EPITHETS.length, 4);
  assert.equal(getComboStreakEpithet(4), null);
  assert.equal(getComboStreakEpithet(7), COMBO_STREAK_EPITHETS[3]);
  assert.equal(getComboStreakEpithet(18), COMBO_STREAK_EPITHETS[2]);
  assert.equal(getComboStreakEpithet(35), COMBO_STREAK_EPITHETS[1]);
  assert.equal(getComboStreakEpithet(64), COMBO_STREAK_EPITHETS[0]);
});

test('v89.0.0 Edition: Ashi Festive Hats/Feather Chimes & Hero Back Regalia, Whale-Fall Library & Pulsar/Magnetar/Butterfly, Semaphore/Gifts & Orbit Lunar Cradles, and Detective Ranks & Synergy Epigraphs', async () => {
  const { draw3DPlateAndSemaphore, draw3DFestivalGift } = await import('../dist/dream-3d-stage.js');
  const { DETECTIVE_POSTMAN_RANKS, getDetectivePostmanRank } = await import('../dist/dream-story.js');
  const { SYNERGIES, SYNERGY_CONSTELLATION_EPIGRAPHS, getSynergyConstellationEpigraph } = await import('../dist/content.js');

  // 1. Ashi Festive Hats (`halloween`, `lantern`, `qixi`), Feather Talisman Bell-Chimes & 3 Heroes Regalia
  for (const [outfit, expectedWingCol] of [['halloween', '#f5c982'], ['lantern', '#ffeab4'], ['qixi', '#fff6de']]) {
    const rHat = createMockRenderer();
    draw3DAshi(rHat, {
      body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
      presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
      motion: { phase: 0, speed: 0 },
      dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
      outfit,
      featherCharges: 2,
      time: 1.6,
    });
    assert.equal(rHat.stack.depth, 0);
    assert.ok(rHat.calls.filter(c => c.meshName === 'wing' && c.color === expectedWingCol).length >= 2, `Ashi ${outfit} hat should mount twin winged accents`);
    assert.ok(rHat.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3, 'Feather talisman guardian plumes should carry brass bell-cap chimes');
  }

  for (const variant of ['bone', 'witch', 'rogue']) {
    const rHero89 = createMockRenderer();
    draw3DSurvivorHero(rHero89, { variant, time: 1.6, walking: true, facing: 1 });
    assert.equal(rHero89.stack.depth, 0);
    assert.equal(rHero89.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rHero89.calls.filter(c => c.meshName === 'head').length, 1);
    if (variant === 'bone') assert.ok(rHero89.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab4').length >= 2);
    if (variant === 'witch') assert.ok(rHero89.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'));
    if (variant === 'rogue') assert.ok(rHero89.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#a8f0ff').length >= 2);
  }

  // 2. Chapter 4 Whale-Fall Library Architecture & Deep-Space Pulsar / Magnetar / Butterfly Nebula
  const rLib = createMockRenderer();
  draw3DChapterArchitecture(
    rLib,
    { mode: 'story', chapterIndex: 3, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[3], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rLib.stack.depth, 0);
  assert.ok(rLib.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Whale-Fall Library celestial globe should mount a polar lunar meridian crest');
  assert.ok(rLib.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Levitating library spellbook should unfurl winged knowledge-wisps');
  assert.ok(rLib.calls.some(c => c.meshName === 'twistedRibbon'), 'Bioluminescent jellyfish reading lamps should trail helical tentacles');

  const rSpace89 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace89, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace89.stack.depth, 0);
  assert.equal(rSpace89.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace89.shadows.length, 0);
  assert.ok(rSpace89.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffcf86'), 'Binary millisecond pulsar should weave a Roche-lobe accretion stream');
  assert.ok(rSpace89.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe898'), 'Magnetar should ignite a central starquake flare');
  assert.ok(rSpace89.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffb8e6'), 'Butterfly bipolar nebula should project ionized polar micro-streamers');

  // 3. Semaphore Signal Clearance Wings, Festival Gifts & Orbit Guardian Lunar Cradles
  const rSem = createMockRenderer();
  draw3DPlateAndSemaphore(
    rSem,
    { id: 'p1', x: 300, y: 520, w: 64 },
    { mode: 'story', chapterIndex: 0, plateState: new Map([['p1', true]]), stationSignal: { amount: 1 }, level: { ...DREAM_LEVELS[0], barriers: [{ plateId: 'p1', x: 420 }] }, options: {} }
  );
  assert.equal(rSem.stack.depth, 0);
  assert.ok(rSem.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Active railway semaphore arm should unfurl twin clearance wings');

  const rGiftMid = createMockRenderer();
  draw3DFestivalGift(rGiftMid, { x: 240, y: 420 }, 0, { festivalId: 'midautumn', level: DREAM_LEVELS[0], options: {} }, 1.5);
  assert.equal(rGiftMid.stack.depth, 0);
  assert.ok(rGiftMid.calls.some(c => c.meshName === 'crescent3d' && c.color === '#fff2be') && rGiftMid.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe8a8').length >= 2);

  const rGiftXmas = createMockRenderer();
  draw3DFestivalGift(rGiftXmas, { x: 240, y: 420 }, 1, { festivalId: 'christmas', level: DREAM_LEVELS[0], options: {} }, 1.5);
  assert.equal(rGiftXmas.stack.depth, 0);
  assert.ok(rGiftXmas.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') && rGiftXmas.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2);

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rOrbit = createMockRenderer();
  const orbitArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: { orbit: 2 },
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(orbitArena, { renderer: rOrbit });
  orbitArena.render();
  assert.equal(rOrbit.stack.depth, 0);
  assert.equal(rOrbit.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rOrbit.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rOrbit.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe69c').length >= 2, 'Orbiting star-guardians should sit in gilded lunar cradles');
  orbitArena.destroy();

  // 4. 4-Tier Detective Postman Ranks & 4 Synergy Constellation Epigraphs
  assert.equal(DETECTIVE_POSTMAN_RANKS.length, 4);
  for (const dr of DETECTIVE_POSTMAN_RANKS) {
    assert.ok(dr.rank.length >= 4 && dr.motto.startsWith('失物案卷：'));
  }
  assert.equal(getDetectivePostmanRank({ solved: 0 }), DETECTIVE_POSTMAN_RANKS[3]);
  assert.equal(getDetectivePostmanRank({ solved: 2 }), DETECTIVE_POSTMAN_RANKS[2]);
  assert.equal(getDetectivePostmanRank({ solved: 4 }), DETECTIVE_POSTMAN_RANKS[1]);
  assert.equal(getDetectivePostmanRank({ solved: 6 }), DETECTIVE_POSTMAN_RANKS[0]);

  assert.equal(Object.keys(SYNERGY_CONSTELLATION_EPIGRAPHS).length, SYNERGIES.length);
  for (const syn of SYNERGIES) {
    assert.ok(getSynergyConstellationEpigraph(syn.id).startsWith('星盘共鸣：'));
  }
  assert.equal(getSynergyConstellationEpigraph(''), '');
});

test('v90.0.0 Milestone Edition: Mid-Autumn Hat/Playbill & Hero Weapon Seals, Storybook Garlands & Deep-Space Flares, Wind Crest/Moon-Mirror Wings & Hyper-Magnet Poles, and Cap Troupe Ranks & Pantheon Achievement Halls', async () => {
  const { CAP_TROUPE_RANKS, getCapTroupeRank } = await import('../dist/dream-story.js');
  const { ACHIEVEMENTS, PANTHEON_ACHIEVEMENT_HALLS, getPantheonAchievementHall } = await import('../dist/content.js');

  // 1. Ashi Mid-Autumn Hat Chime & Winged Bows, Theatre Playbill Premiere Seal & 3 Heroes Weapon Regalia
  const rMid = createMockRenderer();
  draw3DAshi(rMid, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
    outfit: 'midautumn',
    featherCharges: 1,
    time: 1.4,
  });
  assert.equal(rMid.stack.depth, 0);
  assert.ok(rMid.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Mid-Autumn rabbit hat should mount a brass bell-cap chime');
  assert.ok(rMid.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe8a8').length >= 2, 'Mid-Autumn rabbit ears should mount twin osmanthus-gold winged bows');

  const rPlaybill = createMockRenderer();
  draw3DStoryNPC(rPlaybill, { x: 420, y: 520, motif: 'moth', prop: 'theatre-ticket', chapterIndex: 2, litCount: 2, near: true, talking: true }, 1.5, false, 0);
  assert.equal(rPlaybill.stack.depth, 0);
  assert.ok(rPlaybill.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Theatre usher center playbill should mount a gilded lunar premiere seal');
  assert.ok(rPlaybill.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Theatre usher center playbill should unfurl twin curtain-call wings');

  for (const variant of ['bone', 'witch', 'rogue']) {
    const rWep = createMockRenderer();
    draw3DSurvivorHero(rWep, { variant, time: 1.6, walking: true, attackPulse: 0.4, facing: 1 });
    assert.equal(rWep.stack.depth, 0);
    assert.equal(rWep.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rWep.calls.filter(c => c.meshName === 'head').length, 1);
    if (variant === 'bone') assert.ok(rWep.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6cf78'));
    if (variant === 'witch') assert.ok(rWep.calls.filter(c => c.meshName === 'wing' && c.color === '#dffef4').length >= 2);
    if (variant === 'rogue') assert.ok(rWep.calls.filter(c => c.meshName === 'wing' && c.color === '#9ef6ff').length >= 2);
  }

  // 2. Storybook Sky Garland Lunar Clasps & Tassels + Deep-Space Helix / Blazar / Comet Accents
  const rSky = createMockRenderer();
  draw3DChapterArchitecture(
    rSky,
    { mode: 'story', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rSky.stack.depth, 0);
  assert.ok(rSky.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Storybook sky garlands should mount gilded lunar clasps');
  assert.ok(rSky.calls.some(c => c.meshName === 'twistedRibbon'), 'Storybook sky garlands should trail silk tassel ribbons');

  const rSpace90 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace90, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace90.stack.depth, 0);
  assert.equal(rSpace90.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace90.shadows.length, 0);
  assert.ok(rSpace90.calls.some(c => c.meshName === 'star3d' && c.color === '#ffffff'), 'Helix Eye Nebula should ignite a central white-dwarf flare');
  assert.ok(rSpace90.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe898'), 'M87* Blazar should illuminate a relativistic jet shock knot');
  assert.ok(rSpace90.calls.some(c => c.meshName === 'crescent3d' && c.color === '#9ef6ff'), 'Twin-tail ice comet should project a sunward lunar bow-shock arc');

  // 3. Updraft Wind Gale-Spirit Lunar Crest, Moon-Mirror Live Wings & Hyper Star-Magnet Lunar Poles
  const rWind = createMockRenderer();
  draw3DWindCurrents(
    rWind,
    { camera: 0, viewWidth: 960, level: { winds: [{ x: 300, y: 240, w: 120, h: 280, dx: 0 }], theme: DREAM_LEVELS[0].theme } },
    1.6,
    false
  );
  assert.equal(rWind.stack.depth, 0);
  assert.ok(rWind.calls.some(c => c.meshName === 'crescent3d' && c.color === '#dffef2'), 'Updraft wind base vortex should spin a gale-spirit lunar crest');

  const rMoon = createMockRenderer();
  draw3DStoryTableauxAccents(
    rMoon,
    {
      moonPlay: {
        getView: () => ({
          illuminated: true,
          active: true,
          anchor: { x: 420, y: 540 },
          mirror: { x: 420, y: 380, angle: Math.PI / 4 },
          beam: [{ x: 420, y: 220 }, { x: 420, y: 380 }, { x: 560, y: 480 }],
        }),
      },
    },
    1.6,
    false
  );
  assert.equal(rMoon.stack.depth, 0);
  assert.ok(rMoon.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Illuminated moon-mirror should unfurl twin silver-gold moonbeam wings');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rMagnet = createMockRenderer();
  const magnetArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    xpBoostTimer: 2.5,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(magnetArena, { renderer: rMagnet });
  magnetArena.render();
  assert.equal(rMagnet.stack.depth, 0);
  assert.equal(rMagnet.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rMagnet.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rMagnet.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#9ef6ff').length >= 2, 'Hyper star-magnet vortex should orbit twin lunar magnetic-pole arcs');
  magnetArena.destroy();

  // 4. 4-Tier Cap Troupe Ranks & 4-Tier Pantheon Achievement Halls
  assert.equal(CAP_TROUPE_RANKS.length, 4);
  for (const tr of CAP_TROUPE_RANKS) {
    assert.ok(tr.rank.length >= 4 && tr.motto.startsWith('剧团勋阶：'));
  }
  assert.equal(getCapTroupeRank({ completed: 0 }), CAP_TROUPE_RANKS[3]);
  assert.equal(getCapTroupeRank({ completed: 2 }), CAP_TROUPE_RANKS[2]);
  assert.equal(getCapTroupeRank({ completed: 9 }), CAP_TROUPE_RANKS[1]);
  assert.equal(getCapTroupeRank({ completed: 16 }), CAP_TROUPE_RANKS[0]);

  assert.equal(PANTHEON_ACHIEVEMENT_HALLS.length, 4);
  for (const hall of PANTHEON_ACHIEVEMENT_HALLS) {
    assert.ok(hall.title.length >= 4 && hall.inscription.startsWith('成就殿堂：'));
  }
  assert.equal(getPantheonAchievementHall(0, ACHIEVEMENTS.length), PANTHEON_ACHIEVEMENT_HALLS[3]);
  assert.equal(getPantheonAchievementHall(1, ACHIEVEMENTS.length), PANTHEON_ACHIEVEMENT_HALLS[2]);
  assert.equal(getPantheonAchievementHall(Math.ceil(ACHIEVEMENTS.length * 0.5), ACHIEVEMENTS.length), PANTHEON_ACHIEVEMENT_HALLS[1]);
  assert.equal(getPantheonAchievementHall(ACHIEVEMENTS.length, ACHIEVEMENTS.length), PANTHEON_ACHIEVEMENT_HALLS[0]);
});

test('v91.0.0 Edition: Valentine/Dragonboat Hats & 3-Stage Boss Regalia, Dawn Post Office & T-Tauri/Sombrero Cosmos, Blooming Dawn Flower & Sonic Dash Slipstream, and Stamp Curator & Chronicle Archivist Ranks', async () => {
  const { STAMPS, STAMP_CURATOR_RANKS, getStampCuratorRank } = await import('../dist/dream-story.js');
  const { CHRONICLE_ARCHIVIST_RANKS, getChronicleArchivistRank } = await import('../dist/content.js');

  // 1. Ashi Valentine / Dragonboat Hats & 3-Stage Boss Sovereign Regalia
  const rVal = createMockRenderer();
  draw3DAshi(rVal, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
    outfit: 'valentine',
    featherCharges: 1,
    time: 1.4,
  });
  assert.equal(rVal.stack.depth, 0);
  assert.ok(rVal.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Valentine beret brooch should mount a gilded lunar heart-cradle');
  assert.ok(rVal.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Valentine beret brooch should unfurl twin rose-pearl wings');

  const rDrag = createMockRenderer();
  draw3DAshi(rDrag, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
    outfit: 'dragonboat',
    featherCharges: 1,
    time: 1.4,
  });
  assert.equal(rDrag.stack.depth, 0);
  assert.ok(rDrag.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Dragonboat conical hat should mount a mugwort-gourd brass bell chime');
  assert.ok(rDrag.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'), 'Dragonboat conical hat should mount a front lunar clasp');
  assert.ok(rDrag.calls.filter(c => c.meshName === 'wing' && c.color === '#72b888').length >= 2, 'Dragonboat conical hat should mount symmetric reed wings');

  for (const stage of [1, 2, 3]) {
    const rBoss = createMockRenderer();
    draw3DArenaEnemy(rBoss, { boss: true, stage, r: 34, age: 1.6, flash: 0, slow: 0, telegraph: 0.2 }, 1.6, false, 0);
    assert.equal(rBoss.stack.depth, 0);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'head').length, 1);
    if (stage === 1) assert.ok(rBoss.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c') && rBoss.calls.filter(c => c.meshName === 'wing' && c.color === '#ffd478').length >= 4);
    if (stage === 2) assert.ok(rBoss.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe898') && rBoss.calls.filter(c => c.meshName === 'wing' && c.color === '#ffd468').length >= 2);
    if (stage === 3) assert.ok(rBoss.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd468') && rBoss.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe278'));
  }

  // 2. Chapter 6 Dawn Post Office Architecture & Deep-Space T-Tauri / Sombrero Galaxy
  const rPost = createMockRenderer();
  draw3DChapterArchitecture(
    rPost,
    { mode: 'story', chapterIndex: 5, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[5], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rPost.stack.depth, 0);
  assert.ok(rPost.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'), 'Dawn Post Office arch crest should mount a gilded lunar post-horn cradle');
  assert.ok(rPost.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8e6').length >= 2, 'Ascending postbox Dawn-Letters should flutter courier dove-wings');
  assert.ok(rPost.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Post Office arches and overhead mail trolleys should carry brass dispatch bells');

  const rSpace91 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace91, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace91.stack.depth, 0);
  assert.equal(rSpace91.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace91.shadows.length, 0);
  assert.ok(rSpace91.calls.some(c => c.meshName === 'star3d' && c.color === '#fff8dc') && rSpace91.calls.some(c => c.meshName === 'crescent3d' && c.color === '#aef4ff'), 'Protoplanetary disc should ignite a T-Tauri flare and circumplanetary Hill-sphere crescent');
  assert.ok(rSpace91.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6e0') && rSpace91.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffdcb0'), 'Sombrero M104 galaxy should illuminate a Seyfert core flare and polar dust-halo wisps');

  // 3. Chapter 2 Blooming Dawn Flower Calyx Wings & Hero Sonic Dash Slipstream Wings
  const rFlower = createMockRenderer();
  draw3DStoryTableauxAccents(
    rFlower,
    { greenhousePlant: { phase: 'planted', stage: 3, pot: 'ticket' }, level: DREAM_LEVELS[1] },
    1.6,
    false
  );
  assert.equal(rFlower.stack.depth, 0);
  assert.ok(rFlower.calls.filter(c => c.meshName === 'wing' && c.color === '#c8f7dc').length >= 2, 'Full-bloom Dawn Flower should unfurl twin dewdrop-jade calyx wings');
  assert.ok(rFlower.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2') && rFlower.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4be'));

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rDash = createMockRenderer();
  const dashArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0.14, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(dashArena, { renderer: rDash });
  dashArena.render();
  assert.equal(rDash.stack.depth, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(rDash.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe898'), 'Hero dash should project a forward sonic bow-wave crescent');
  assert.ok(rDash.calls.filter(c => c.meshName === 'wing' && c.color === '#aef8ff').length >= 2, 'Hero dash should unfurl twin swept slipstream wings');
  dashArena.destroy();

  // 4. 4-Tier Stamp Curator Ranks & 4-Tier Chronicle Archivist Ranks
  assert.equal(STAMP_CURATOR_RANKS.length, 4);
  for (const sr of STAMP_CURATOR_RANKS) {
    assert.ok(sr.rank.length >= 4 && sr.motto.startsWith('集邮勋阶：'));
  }
  assert.equal(getStampCuratorRank(0, STAMPS.length), STAMP_CURATOR_RANKS[3]);
  assert.equal(getStampCuratorRank(1, STAMPS.length), STAMP_CURATOR_RANKS[2]);
  assert.equal(getStampCuratorRank(Math.ceil(STAMPS.length * 0.5), STAMPS.length), STAMP_CURATOR_RANKS[1]);
  assert.equal(getStampCuratorRank(STAMPS.length, STAMPS.length), STAMP_CURATOR_RANKS[0]);

  assert.equal(CHRONICLE_ARCHIVIST_RANKS.length, 4);
  for (const cr of CHRONICLE_ARCHIVIST_RANKS) {
    assert.ok(cr.rank.length >= 4 && cr.motto.startsWith('星史司辰：'));
  }
  assert.equal(getChronicleArchivistRank(0, 6), CHRONICLE_ARCHIVIST_RANKS[3]);
  assert.equal(getChronicleArchivistRank(1, 6), CHRONICLE_ARCHIVIST_RANKS[2]);
  assert.equal(getChronicleArchivistRank(3, 6), CHRONICLE_ARCHIVIST_RANKS[1]);
  assert.equal(getChronicleArchivistRank(6, 6), CHRONICLE_ARCHIVIST_RANKS[0]);
});

test('v92.0.0 Edition: Christmas/NewYear/Spring Hats & Nine-Mew Pet Regalia, Festival Pavilions & Quasar/Einstein Cosmos, Lost-Chest Clue Wings & Evolved Frost/Lightning Halos, and Riddle Poet & Workshop Artificer Ranks', async () => {
  const { RIDDLE_POET_RANKS, getRiddlePoetRank } = await import('../dist/dream-story.js');
  const { META_UPGRADES, WORKSHOP_ARTIFICER_RANKS, getWorkshopArtificerRank } = await import('../dist/content.js');

  // 1. Ashi Christmas / NewYear / Spring Hats & Nine-Mew Astronaut Cat Pet Regalia
  for (const [outfit, expectedWingCol] of [['christmas', '#fff8ee'], ['newyear', '#fff6de'], ['spring', '#ffeab4']]) {
    const rHat92 = createMockRenderer();
    draw3DAshi(rHat92, {
      body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
      presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
      motion: { phase: 0, speed: 0 },
      dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
      outfit,
      featherCharges: 1,
      time: 1.4,
    });
    assert.equal(rHat92.stack.depth, 0);
    assert.ok(rHat92.calls.filter(c => c.meshName === 'wing' && c.color === expectedWingCol).length >= 2, `Ashi ${outfit} hat should unfurl twin ${expectedWingCol} wings`);
    assert.ok(rHat92.calls.some(c => c.meshName === 'crescent3d'));
  }

  for (const royal of [false, true]) {
    const rPet = createMockRenderer();
    draw3DStarMewPet(rPet, { royal, celebrating: true, time: 1.5, reducedMotion: false });
    assert.equal(rPet.stack.depth, 0);
    assert.equal(rPet.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rPet.calls.filter(c => c.meshName === 'head').length, 0);
    assert.ok(rPet.calls.some(c => c.meshName === 'bellDome' && c.color === (royal ? '#ffd86b' : '#9ef5e2')));
    assert.ok(rPet.calls.filter(c => c.meshName === 'crescent3d' && c.color === (royal ? '#ffe898' : '#aeefff')).length >= 2);
    assert.ok(rPet.calls.filter(c => c.meshName === 'wing' && c.color === (royal ? '#fff4c8' : '#dffaff')).length >= 2);
  }

  // 2. Seasonal Festival Architecture & Deep-Space Galactic Quasar / Einstein-Ring Lens
  const rFest = createMockRenderer();
  draw3DChapterArchitecture(
    rFest,
    { mode: 'festival', festivalId: 'lantern', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rFest.stack.depth, 0);
  assert.ok(rFest.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'));
  assert.ok(rFest.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Festival tea-table dome should unfurl auspicious steam wings');
  assert.ok(rFest.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4dc').length >= 2, 'Ascending festival sky-lanterns should flutter wish-wings');

  const rSpace92 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace92, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace92.stack.depth, 0);
  assert.equal(rSpace92.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace92.shadows.length, 0);
  assert.ok(rSpace92.calls.some(c => c.meshName === 'star3d' && c.color === '#fff9e6') && rSpace92.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe298').length >= 2, 'Galactic core should ignite a quasar flare and twin bar shock-front crescents');
  assert.ok(rSpace92.calls.some(c => c.meshName === 'star3d' && c.color === '#aef8ff'), 'Einstein-Ring lens should illuminate a lensed quasar cross flare');

  // 3. Open Lost-and-Found Detective Chest Clue Wings & Evolved Frost / Lightning Halos
  const rLost = createMockRenderer();
  draw3DStoryTableauxAccents(
    rLost,
    { lostCase: { getView: () => ({ visible: true, available: true, phase: 'open', opened: true, solvedVariants: [0, 1], box: { x: 520, y: 560 } }) } },
    1.6,
    false
  );
  assert.equal(rLost.stack.depth, 0);
  assert.ok(rLost.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6d2') && rLost.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'));
  assert.ok(rLost.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8e8').length >= 2, 'Levitating lost-case clue cards should unfurl courier wings');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rEvo = createMockRenderer();
  const evoArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 8,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['frost', 'lightning']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(evoArena, { renderer: rEvo });
  evoArena.render();
  assert.equal(rEvo.stack.depth, 0);
  assert.equal(rEvo.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rEvo.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rEvo.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#bff8ff').length >= 6, 'Evolved frost prisms should mount glacial lunar frost-scythes');
  assert.ok(rEvo.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe888').length >= 8 && rEvo.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#9ef6ff').length >= 4, 'Evolved lightning rods should unfurl storm-seraph plasma wings and lunar conductors');
  evoArena.destroy();

  // 4. 4-Tier Riddle Poet Ranks & 4-Tier Workshop Artificer Ranks
  assert.equal(RIDDLE_POET_RANKS.length, 4);
  for (const rr of RIDDLE_POET_RANKS) {
    assert.ok(rr.rank.length >= 4 && rr.motto.startsWith('诗灯勋阶：'));
  }
  assert.equal(getRiddlePoetRank(0, 12), RIDDLE_POET_RANKS[3]);
  assert.equal(getRiddlePoetRank(1, 12), RIDDLE_POET_RANKS[2]);
  assert.equal(getRiddlePoetRank(6, 12), RIDDLE_POET_RANKS[1]);
  assert.equal(getRiddlePoetRank(12, 12), RIDDLE_POET_RANKS[0]);

  assert.equal(WORKSHOP_ARTIFICER_RANKS.length, 4);
  for (const wr of WORKSHOP_ARTIFICER_RANKS) {
    assert.ok(wr.rank.length >= 4 && wr.motto.startsWith('工坊勋阶：'));
  }
  const fullMeta = Object.fromEntries(META_UPGRADES.map(m => [m.id, m.max]));
  const halfMeta = { [META_UPGRADES[0].id]: META_UPGRADES[0].max, [META_UPGRADES[1].id]: META_UPGRADES[1].max, [META_UPGRADES[2].id]: META_UPGRADES[2].max };
  assert.equal(getWorkshopArtificerRank({}), WORKSHOP_ARTIFICER_RANKS[3]);
  assert.equal(getWorkshopArtificerRank({ [META_UPGRADES[0].id]: 1 }), WORKSHOP_ARTIFICER_RANKS[2]);
  assert.equal(getWorkshopArtificerRank(halfMeta), WORKSHOP_ARTIFICER_RANKS[1]);
  assert.equal(getWorkshopArtificerRank(fullMeta), WORKSHOP_ARTIFICER_RANKS[0]);
});

test('v93.0.0 Edition: Thanksgiving Hat/Moss-Ball Cat & Astral Shrine Pylons, High-Sky Chapter Wonders & Hoag/Supergiant Cosmos, Borrowed-Scene Switches/Traveler & Evolved Bone Storm, and Companion Fellowship & Bestiary Warden Ranks', async () => {
  const { loadDreamSave, getCompanionBonds, COMPANION_FELLOWSHIP_RANKS, getCompanionFellowshipRank } = await import('../dist/dream-story.js');
  const { BESTIARY_WARDEN_RANKS, getBestiaryWardenRank } = await import('../dist/content.js');

  // 1. Ashi Thanksgiving Hat, Moss-Ball Companion Cat Ear Chimes & Astral Shrine Obelisk Pylons
  const rThanks = createMockRenderer();
  draw3DAshi(rThanks, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
    outfit: 'thanksgiving',
    featherCharges: 1,
    time: 1.4,
  });
  assert.equal(rThanks.stack.depth, 0);
  assert.ok(rThanks.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'));
  assert.ok(rThanks.calls.filter(c => c.meshName === 'wing' && c.color === '#de865c').length >= 2);
  assert.ok(rThanks.calls.some(c => c.meshName === 'star3d' && c.color === '#fff2be'));

  const rCat = createMockRenderer();
  draw3DCompanionCat(rCat, { x: 260, y: 520, vx: 20, vy: 0, face: 1, happy: false, blink: 1, lookX: 0, lookY: 0 }, 1.5, false);
  assert.equal(rCat.stack.depth, 0);
  assert.ok(rCat.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2, 'Moss-Ball companion cat ears should carry dewdrop-gold bell chimes');
  assert.ok(rCat.calls.filter(c => c.meshName === 'wing' && c.color === '#aef5d8').length >= 2, 'Moss-Ball companion cat ears should unfurl fern-wing tufts');

  for (const kind of ['frenzy', 'radiance', 'wealth']) {
    const rShrine = createMockRenderer();
    draw3DAstralShrine(rShrine, { id: 1, x: 100, y: 80, r: 44, kind, charge: 0.5 }, 1.6, false);
    assert.equal(rShrine.stack.depth, 0);
    assert.equal(rShrine.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rShrine.calls.filter(c => c.meshName === 'head').length, 0);
    assert.ok(rShrine.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 6, 'Astral shrine obelisk pylons and core should unfurl seraphic wings');
    assert.ok(rShrine.calls.filter(c => c.meshName === 'bellDome').length >= 5);
  }

  // 2. High-Sky Chapter Celestial Wonders (Chapters 2..5) & Deep-Space Hoag's Object / Red Supergiant
  for (const [chIdx, expectedWing] of [[1, '#c8fae4'], [2, '#f2dcff'], [3, '#fff6de'], [4, '#fff8e8']]) {
    const rChSky = createMockRenderer();
    draw3DChapterArchitecture(
      rChSky,
      { mode: 'story', chapterIndex: chIdx, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[chIdx], lanterns: [{ lit: true }], hazards: [], options: {} },
      1.8,
      { left: 0, width: 1600, camDist: 760 }
    );
    assert.equal(rChSky.stack.depth, 0);
    assert.ok(rChSky.calls.filter(c => c.meshName === 'wing' && c.color === expectedWing).length >= 2, `Chapter ${chIdx + 1} high-sky celestial wonder should unfurl ${expectedWing} wings`);
  }

  const rSpace93 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace93, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace93.stack.depth, 0);
  assert.equal(rSpace93.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace93.shadows.length, 0);
  assert.ok(rSpace93.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6d8') && rSpace93.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#9ed8ff'), "Hoag's Object ring galaxy should illuminate a core flare and polar halo ribbon");
  assert.ok(rSpace93.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe298') && rSpace93.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ff9e68'), 'Red supergiant should project a photosphere flare and silicate dust-plume crescent');

  // 3. Active Borrowed-Scene Switches / Gliding Traveler & Evolved Bone Storm Scythes
  const rCapAct = createMockRenderer();
  draw3DStoryTableauxAccents(
    rCapAct,
    {
      capActivity: {
        getView: () => ({
          phase: 'active',
          anchor: { x: 310, y: 560, r: 26 },
          switches: [{ x: 420, y: 480, nearby: true }],
          traveler: { visible: true, x: 360, y: 510, angle: 0.1 },
        }),
      },
    },
    1.6,
    false
  );
  assert.equal(rCapAct.stack.depth, 0);
  assert.ok(rCapAct.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 2, 'Active borrowed-scene bell-switches and gliding traveler should mount lunar crests');
  assert.ok(rCapAct.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Gliding brain-hole traveler should wear a brass conductor bell-hat');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rBoneEvo = createMockRenderer();
  const boneEvoArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 8,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['bone']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(boneEvoArena, { renderer: rBoneEvo });
  boneEvoArena.render();
  assert.equal(rBoneEvo.stack.depth, 0);
  assert.equal(rBoneEvo.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rBoneEvo.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rBoneEvo.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab4').length >= 8 && rBoneEvo.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 6, 'Evolved bone storm scythes should unfurl hunter wings and brass bell ferrules');
  boneEvoArena.destroy();

  // 4. 4-Tier Companion Fellowship Ranks & 4-Tier Bestiary Warden Ranks
  assert.equal(COMPANION_FELLOWSHIP_RANKS.length, 4);
  for (const fr of COMPANION_FELLOWSHIP_RANKS) {
    assert.ok(fr.rank.length >= 4 && fr.motto.startsWith('同行羁绊：'));
  }
  const bondTotal = getCompanionBonds(loadDreamSave()).length;
  assert.equal(getCompanionFellowshipRank(0, bondTotal), COMPANION_FELLOWSHIP_RANKS[3]);
  assert.equal(getCompanionFellowshipRank(1, bondTotal), COMPANION_FELLOWSHIP_RANKS[2]);
  assert.equal(getCompanionFellowshipRank(Math.ceil(bondTotal * 0.5), bondTotal), COMPANION_FELLOWSHIP_RANKS[1]);
  assert.equal(getCompanionFellowshipRank(bondTotal, bondTotal), COMPANION_FELLOWSHIP_RANKS[0]);

  assert.equal(BESTIARY_WARDEN_RANKS.length, 4);
  for (const br of BESTIARY_WARDEN_RANKS) {
    assert.ok(br.rank.length >= 4 && br.motto.startsWith('猎魔勋阶：'));
  }
  assert.equal(getBestiaryWardenRank({ kills: 0, bosses: 0 }), BESTIARY_WARDEN_RANKS[3]);
  assert.equal(getBestiaryWardenRank({ kills: 25, bosses: 0 }), BESTIARY_WARDEN_RANKS[2]);
  assert.equal(getBestiaryWardenRank({ kills: 320, bosses: 1 }), BESTIARY_WARDEN_RANKS[1]);
  assert.equal(getBestiaryWardenRank({ kills: 1200, bosses: 3 }), BESTIARY_WARDEN_RANKS[0]);
});

test('v94.0.0 Edition: Mr. Gui Props & Meteor Gift Pod, Ch1/Ch6 Sky Wonders & Kerr/Supernova Cosmos, Trail Signpost Wings & Skyward Thunder Wings, and Memory Archivist & Daily Astrologer Ranks', async () => {
  const { MEMORY_ARCHIVIST_RANKS, getMemoryArchivistRank } = await import('../dist/dream-story.js');
  const { DAILY_ASTROLOGER_RANKS, getDailyAstrologerRank } = await import('../dist/content.js');

  // 1. Mr. Gui Waistcoat Fob / Greenhouse Can / Post Letter & Meteor Gift Pod Regalia
  for (const [prop, expectedMesh, expectedCol] of [['greenhouse-can', 'wing', '#b8f2d4'], ['post-letter', 'bellDome', '#f6d588']]) {
    const rGui = createMockRenderer();
    draw3DStoryNPC(rGui, { x: 420, y: 520, motif: 'keeper', prop, chapterIndex: 1, litCount: 2, near: true, talking: true }, 1.5, false, 0);
    assert.equal(rGui.stack.depth, 0);
    assert.ok(rGui.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'), 'Mr. Gui waistcoat fob seal should mount a lunar cradle');
    assert.ok(rGui.calls.some(c => c.meshName === expectedMesh && c.color === expectedCol));
  }

  const rPod = createMockRenderer();
  draw3DMeteorPod(rPod, { id: 2, x: 140, y: -90, flash: 0.2 }, 1.6, false);
  assert.equal(rPod.stack.depth, 0);
  assert.equal(rPod.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPod.calls.filter(c => c.meshName === 'head').length, 0);
  assert.ok(rPod.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b'), 'Meteor gift pod should mount a royal bell-dome topper');
  assert.ok(rPod.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe69c').length >= 4, 'Meteor gift pod orbiting wish-stars should sit in lunar cradles');

  // 2. Chapter 1 & Chapter 6 High-Sky Celestial Wonders & Deep-Space Kerr Black Hole / Supernova Remnant
  const rCh0Sky = createMockRenderer();
  draw3DChapterArchitecture(
    rCh0Sky,
    { mode: 'story', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rCh0Sky.stack.depth, 0);
  assert.ok(rCh0Sky.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Chapter 1 high-sky pocket-watch wonder should unfurl railway-dispatch wings');

  const rCh5Sky = createMockRenderer();
  draw3DChapterArchitecture(
    rCh5Sky,
    { mode: 'story', chapterIndex: 5, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[5], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rCh5Sky.stack.depth, 0);
  assert.ok(rCh5Sky.calls.some(c => c.meshName === 'star3d' && c.color === '#fff8e6'), 'Chapter 6 high-sky dawn sun should mount a zenith dawn-star');

  const rSpace94 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace94, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace94.stack.depth, 0);
  assert.equal(rSpace94.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace94.shadows.length, 0);
  assert.ok(rSpace94.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe898') && rSpace94.calls.some(c => c.meshName === 'star3d' && c.color === '#bff8ff'), 'Kerr black hole should project a Doppler photon-ring crescent and polar jet shock flares');
  assert.ok(rSpace94.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ff9ec8') && rSpace94.calls.some(c => c.meshName === 'star3d' && c.color === '#aef8ff'), 'Deep-field supernova remnant should ignite a pulsar flare and synchrotron bow-shock crescents');

  // 3. Trail Signpost Guide Wings / Ribbon & Skyward Chain-Lightning Thunder Wings
  const rSign = createMockRenderer();
  draw3DTrailSignposts(
    rSign,
    { camera: 0, viewWidth: 960, body: { x: 300 }, level: { signs: [{ x: 320 }], platforms: [{ kind: 'ground', x: 0, y: 560, w: 960 }], theme: DREAM_LEVELS[0].theme } },
    1.6,
    false
  );
  assert.equal(rSign.stack.depth, 0);
  assert.ok(rSign.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Nearby trail signpost rooflet should unfurl guide wings');
  assert.ok(rSign.calls.some(c => c.meshName === 'twistedRibbon'), 'Nearby trail signpost should spin a welcoming ribbon streamer');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArc = createMockRenderer();
  const arcArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['lightning']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [],
    arcs: [{ ax: 0, ay: 0, bx: 120, by: -60, life: 0.2, offset: 8 }],
    rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arcArena, { renderer: rArc });
  arcArena.render();
  assert.equal(rArc.stack.depth, 0);
  assert.equal(rArc.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArc.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rArc.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe888') && rArc.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4b8').length >= 2, 'Skyward lightning strike should unfurl thunderhead plasma wings and lunar discharge crest');
  arcArena.destroy();

  // 4. 4-Tier Memory Archivist Ranks & 4-Tier Daily Astrologer Ranks
  assert.equal(MEMORY_ARCHIVIST_RANKS.length, 4);
  for (const mr of MEMORY_ARCHIVIST_RANKS) {
    assert.ok(mr.rank.length >= 4 && mr.motto.startsWith('残页典藏：'));
  }
  assert.equal(getMemoryArchivistRank(0, 18), MEMORY_ARCHIVIST_RANKS[3]);
  assert.equal(getMemoryArchivistRank(1, 18), MEMORY_ARCHIVIST_RANKS[2]);
  assert.equal(getMemoryArchivistRank(9, 18), MEMORY_ARCHIVIST_RANKS[1]);
  assert.equal(getMemoryArchivistRank(18, 18), MEMORY_ARCHIVIST_RANKS[0]);

  assert.equal(DAILY_ASTROLOGER_RANKS.length, 4);
  for (const ar of DAILY_ASTROLOGER_RANKS) {
    assert.ok(ar.rank.length >= 4 && ar.motto.startsWith('星历司天：'));
  }
  assert.equal(getDailyAstrologerRank({}), DAILY_ASTROLOGER_RANKS[3]);
  assert.equal(getDailyAstrologerRank({ '2026-12-01': { score: 800 } }), DAILY_ASTROLOGER_RANKS[2]);
  assert.equal(getDailyAstrologerRank({ '2026-12-01': { score: 2400 } }), DAILY_ASTROLOGER_RANKS[1]);
  assert.equal(getDailyAstrologerRank({ '2026-12-01': { score: 5600 } }), DAILY_ASTROLOGER_RANKS[0]);
});

test('v95.0.0 Milestone Edition: Blue-Page/Festival Hosts & Showcase Pedestals, Tidal Coast Sea-Bell & Giant Planet Auroras, Starlight Veil Wings & Rare Star/Heart Pickups, and Ending Sky Curator & Endless Voyager Ranks', async () => {
  const { render3DSurvivorPortrait, render3DEnemyPortrait } = await import('../dist/arena-3d-stage.js');
  const { ENDING_SKY_CURATOR_RANKS, getEndingSkyCuratorRank } = await import('../dist/dream-story.js');
  const { ENDLESS_VOYAGER_RANKS, getEndlessVoyagerRank } = await import('../dist/content.js');

  // 1. Blue-Page Whale Companion, Festival Host Friends & 3D Showcase Pedestal Pylons
  const rWhale = createMockRenderer();
  draw3DStoryNPC(rWhale, { x: 420, y: 520, motif: 'whale', chapterIndex: 3, litCount: 2, near: true, talking: true }, 1.6, false, 0);
  assert.equal(rWhale.stack.depth, 0);
  assert.ok(rWhale.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Blue-Page whale brow diadem should mount a brass archivist bell-cap');
  assert.ok(rWhale.calls.filter(c => c.meshName === 'wing' && c.color === '#e8fcf8').length >= 2, 'Blue-Page whale brow diadem should unfurl twin sea-pearl wings');
  assert.ok(rWhale.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8a2'), 'Blue-Page reading monocle should hang a swinging star fob');

  for (const festId of ['valentine', 'qixi']) {
    const rHost = createMockRenderer();
    draw3DFestivalNPC(rHost, { festivalId: festId, x: 420, y: 520, near: true, time: 1.5 });
    assert.equal(rHost.stack.depth, 0);
    assert.ok(rHost.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c') && rHost.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2);
  }

  const fakeCanvas = { width: 116, height: 150, getContext: () => ({ clearRect() {}, drawImage() {} }) };
  const rHeroPort = createMockRenderer();
  assert.equal(render3DSurvivorPortrait(fakeCanvas, 'bone', '#fff7ea', 1.2, 0, rHeroPort), true);
  assert.equal(rHeroPort.stack.depth, 0);
  assert.ok(rHeroPort.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 4 && rHeroPort.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8ee').length >= 4);

  const rEnemyPort = createMockRenderer();
  assert.equal(render3DEnemyPortrait(fakeCanvas, 'boss', 0.8, 3, rEnemyPort), true);
  assert.equal(rEnemyPort.stack.depth, 0);
  assert.ok(rEnemyPort.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe288').length >= 4);

  // 2. Chapter 5 Tidal Coast Pier Sea-Bell Wings & Giant Planet Polar Aurora Curtains / Great Red Spot Crescent
  const rCoast95 = createMockRenderer();
  draw3DChapterArchitecture(
    rCoast95,
    { mode: 'story', chapterIndex: 4, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[4], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rCoast95.stack.depth, 0);
  assert.ok(rCoast95.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c') && rCoast95.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2);
  assert.ok(rCoast95.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffe8b8').length >= 2);

  const rSpace95 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace95, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace95.stack.depth, 0);
  assert.equal(rSpace95.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace95.shadows.length, 0);
  assert.ok(rSpace95.calls.some(c => c.meshName === 'star3d' && c.color === '#e8ffff'), 'Giant planet magnetic poles should ignite polar aurora flares');
  assert.ok(rSpace95.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffd9b8'), 'Jovian Great Red Spot should project an anticyclonic eye-wall crescent');

  // 3. Open Starlight Barrier Veil Tieback Clasps & Rare XP Star / Healing Heart Pickups
  const rVeil = createMockRenderer();
  draw3DVeil(
    rVeil,
    { x: 400, y: 120, w: 36, h: 420 },
    { barrierOpen: () => true, level: DREAM_LEVELS[2] },
    1.6,
    false
  );
  assert.equal(rVeil.stack.depth, 0);
  assert.ok(rVeil.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8e8').length >= 2, 'Open starlight veil crest should unfurl theatrical wings');
  assert.ok(rVeil.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 2, 'Open starlight veil gold tiebacks should mount lunar clasps');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rPick = createMockRenderer();
  const pickArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110, pickup: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [],
    gems: [{ x: 60, y: 40, rare: true }],
    hearts: [{ x: -70, y: 50 }],
    shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(pickArena, { renderer: rPick });
  pickArena.render();
  assert.equal(rPick.stack.depth, 0);
  assert.equal(rPick.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPick.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rPick.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4c8').length >= 2 && rPick.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe898'), 'Rare XP star cluster should unfurl seraphic wings and a lunar crown cradle');
  assert.ok(rPick.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') && rPick.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe6a2'), 'Healing heart pickup should mount a cherub bell and lunar halo cradle');
  pickArena.destroy();

  // 4. 4-Tier Ending Sky Curator Ranks & 4-Tier Endless Voyager Ranks
  assert.equal(ENDING_SKY_CURATOR_RANKS.length, 4);
  for (const sr of ENDING_SKY_CURATOR_RANKS) {
    assert.ok(sr.rank.length >= 4 && sr.motto.startsWith('结局星图：'));
  }
  assert.equal(getEndingSkyCuratorRank(0), ENDING_SKY_CURATOR_RANKS[3]);
  assert.equal(getEndingSkyCuratorRank(1), ENDING_SKY_CURATOR_RANKS[2]);
  assert.equal(getEndingSkyCuratorRank(2), ENDING_SKY_CURATOR_RANKS[1]);
  assert.equal(getEndingSkyCuratorRank(3), ENDING_SKY_CURATOR_RANKS[0]);

  assert.equal(ENDLESS_VOYAGER_RANKS.length, 4);
  for (const vr of ENDLESS_VOYAGER_RANKS) {
    assert.ok(vr.rank.length >= 4 && vr.motto.startsWith('远航勋阶：'));
  }
  assert.equal(getEndlessVoyagerRank(20), ENDLESS_VOYAGER_RANKS[3]);
  assert.equal(getEndlessVoyagerRank(120), ENDLESS_VOYAGER_RANKS[2]);
  assert.equal(getEndlessVoyagerRank(320), ENDLESS_VOYAGER_RANKS[1]);
  assert.equal(getEndlessVoyagerRank(640), ENDLESS_VOYAGER_RANKS[0]);
});

test('v96.0.0 Edition: Cap-Box/Shiguang Regalia & Shield/Aegis Wings, Moonlight Theatre Chandelier & Binary Asteroid Crystals, Story Awakening Wings & Shockwave Wings, and Epistolary Heart & Hero Fellowship Ranks', async () => {
  const { STORY_CHOICES, EPISTOLARY_HEART_RANKS, getEpistolaryHeartRank } = await import('../dist/dream-story.js');
  const { HERO_FELLOWSHIP_RANKS, getHeroFellowshipRank } = await import('../dist/content.js');

  // 1. Cap-Theatre Music-Box Key Bell & Zenith Wings, Shiguang Diadem/Satchel Regalia & Shield/Aegis Wings
  const rCap96 = createMockRenderer();
  draw3DCapDiorama(rCap96, { motif: 'station', color: '#a2ead9', accent: '#f5d491', firstTicket: true }, 1.0, 1.6, false);
  assert.equal(rCap96.stack.depth, 0);
  assert.ok(rCap96.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Cap-theatre wind-up key should mount a brass chime bell');
  assert.ok(rCap96.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Cap-theatre zenith finial should unfurl music-box seraph wings');

  const rShi = createMockRenderer();
  draw3DShiguang(rShi, {
    soul: { x: 240, y: 420, vx: 10, vy: -5, scale: 1, alpha: 1, layer: 'world' },
    game: { energy: 100, body: { x: 250, y: 460, face: 1 }, firstTicket: { phase: 'held' }, level: DREAM_LEVELS[0] },
    time: 1.6,
    joyful: true,
    reducedMotion: false,
  });
  assert.equal(rShi.stack.depth, 0);
  assert.ok(rShi.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Joyful Shiguang diadem should unfurl spirit-halo seraph wings');
  assert.ok(rShi.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'), 'Shiguang spirit-post satchel should mount a brass courier chime bell');

  // 2. Chapter 3 Moonlight Theatre Chandelier/Footlight Crests & Deep-Space Binary Asteroid Crystals
  const rTheatre = createMockRenderer();
  draw3DChapterArchitecture(
    rTheatre,
    { mode: 'story', chapterIndex: 2, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[2], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rTheatre.stack.depth, 0);
  assert.ok(rTheatre.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c') && rTheatre.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4, 'Moonlight Theatre chandeliers should mount lunar yokes and 4 prism wings');
  assert.ok(rTheatre.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'), 'Stage-apron footlights should mount gilded lunar reflector crests');

  const rSpace96 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace96, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace96.stack.depth, 0);
  assert.equal(rSpace96.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace96.shadows.length, 0);
  assert.ok(rSpace96.calls.some(c => c.meshName === 'crystalSpire' && c.color === '#bfe8ff') && rSpace96.calls.some(c => c.meshName === 'crescent3d' && c.color === '#cfe8ff'), 'Binary asteroid system should glint with quartz spires and a Dactyl moonlet wake crescent');

  // 3. Story Awakening Vignette Pedestal Wings & Arena Shield / Aegis / Shockwave Wings
  const rAwake = createMockRenderer();
  draw3DStoryTableauxAccents(
    rAwake,
    { getStoryAwakeningViews: () => [{ kind: 'envelope', accent: '#ffe49e', progress: 0.9, anchor: { x: 400, y: 520 } }], level: DREAM_LEVELS[0] },
    1.6,
    false
  );
  assert.equal(rAwake.stack.depth, 0);
  assert.ok(rAwake.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2') && rAwake.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2, 'Story awakening vignette base should unfurl twin story-bloom wings and a lunar crest');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rShield = createMockRenderer();
  const shieldArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    aegisCharges: 2,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: { shield: 1 },
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [],
    rings: [{ x: 40, y: -30, r: 48, life: 0.4, color: '#ffe680' }],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(shieldArena, { renderer: rShield });
  shieldArena.render();
  assert.equal(rShield.stack.depth, 0);
  assert.equal(rShield.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rShield.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(rShield.calls.filter(c => c.meshName === 'wing' && c.color === '#dffaff').length >= 2, 'Passive shield halo should unfurl guardian wings');
  assert.ok(rShield.calls.filter(c => c.meshName === 'wing' && c.color === '#d8ffef').length >= 4 && rShield.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2, 'Aegis tonic shield petals should mount emerald wings and brass chimes');
  assert.ok(rShield.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4, 'Expanding shockwave ring should unfurl shock-front wings');
  shieldArena.destroy();

  // 4. 4-Tier Epistolary Heart Ranks & 4-Tier Hero Fellowship Ranks
  assert.equal(EPISTOLARY_HEART_RANKS.length, 4);
  for (const er of EPISTOLARY_HEART_RANKS) {
    assert.ok(er.rank.length >= 4 && er.motto.startsWith('回信勋阶：'));
  }
  const choiceKeys = Object.keys(STORY_CHOICES);
  const c1 = { [choiceKeys[0]]: STORY_CHOICES[choiceKeys[0]].options[0].id };
  const c2 = { ...c1, [choiceKeys[1]]: STORY_CHOICES[choiceKeys[1]].options[0].id };
  assert.equal(getEpistolaryHeartRank({}, 0), EPISTOLARY_HEART_RANKS[3]);
  assert.equal(getEpistolaryHeartRank(c1, 0), EPISTOLARY_HEART_RANKS[2]);
  assert.equal(getEpistolaryHeartRank(c2, 1), EPISTOLARY_HEART_RANKS[1]);
  assert.equal(getEpistolaryHeartRank(c2, 3), EPISTOLARY_HEART_RANKS[0]);

  assert.equal(HERO_FELLOWSHIP_RANKS.length, 4);
  for (const hr of HERO_FELLOWSHIP_RANKS) {
    assert.ok(hr.rank.length >= 4 && hr.motto.startsWith('星盟勋阶：'));
  }
  assert.equal(getHeroFellowshipRank(0, 3), HERO_FELLOWSHIP_RANKS[3]);
  assert.equal(getHeroFellowshipRank(1, 3), HERO_FELLOWSHIP_RANKS[2]);
  assert.equal(getHeroFellowshipRank(2, 3), HERO_FELLOWSHIP_RANKS[1]);
  assert.equal(getHeroFellowshipRank(3, 3), HERO_FELLOWSHIP_RANKS[0]);
});

test('v97.0.0 Edition: Cap-Theatre 6-Act Stage Motifs/Festival Host Regalia & Ankh/Frenzy Halos, Abyss Pit Warning Wings & M45/Hourglass Nebulae, Pendulum/Frozen Bomb Wings & 3-Hero Projectiles, and Keepsake Curator & Bone Treasury Ranks', async () => {
  const { KEEPSAKE_CURATOR_RANKS, getKeepsakeCuratorRank } = await import('../dist/dream-story.js');
  const { BONE_TREASURY_RANKS, getBoneTreasuryRank } = await import('../dist/content.js');

  // 1. Cap-Theatre 6 Story Stage Motifs & 6 Remaining Festival Host Keepsake Regalia
  for (const [motif, extra] of [
    ['station', { firstTicket: true }],
    ['sprout', { greenhouse: { stage: 3, pot: 'ticket' } }],
    ['moon', {}],
    ['whale', {}],
    ['clock', {}],
    ['dawn', {}],
  ]) {
    const rCap = createMockRenderer();
    draw3DCapDiorama(rCap, { motif, color: '#a2ead9', accent: '#f5d491', ...extra }, 1.0, 1.8, false);
    assert.equal(rCap.stack.depth, 0, `Cap diorama motif ${motif} must leave stack clean`);
  }
  const rCapStation = createMockRenderer();
  draw3DCapDiorama(rCapStation, { motif: 'station', color: '#a2ead9', accent: '#f5d491' }, 1.0, 1.8, false);
  assert.ok(
    rCapStation.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d282') &&
    rCapStation.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69e') &&
    rCapStation.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab8').length >= 2,
    'Cap-theatre station locomotive should mount a brass steam-bell, cowcatcher crescent, and twin wing plates'
  );

  for (const festId of ['lantern', 'newyear', 'halloween', 'midautumn', 'thanksgiving', 'dragonboat']) {
    const rHost = createMockRenderer();
    draw3DFestivalNPC(rHost, { festivalId: festId, x: 420, y: 520, near: true, time: 1.5 });
    assert.equal(rHost.stack.depth, 0, `Festival host ${festId} must leave stack clean`);
    assert.ok(
      rHost.calls.some(c => c.meshName === 'bellDome' || c.meshName === 'crescent3d') &&
      rHost.calls.filter(c => c.meshName === 'wing').length >= 4,
      `Festival host ${festId} keepsake should include sculpted wing/bell/crescent regalia`
    );
  }

  // 2. Abyss Pit Warning Signpost Wings/Crests & Deep-Space M45 / Bipolar Hourglass Nebulae
  const rPit = createMockRenderer();
  draw3DPitWarnings(
    rPit,
    {
      camera: 0,
      viewWidth: 960,
      level: {
        platforms: [
          { kind: 'ground', x: 0, y: 560, w: 280, h: 40 },
          { kind: 'ground', x: 400, y: 560, w: 320, h: 40 },
        ],
      },
    },
    1.6,
    false
  );
  assert.equal(rPit.stack.depth, 0);
  assert.ok(
    rPit.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe498').length >= 2 &&
    rPit.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4c2').length >= 2 &&
    rPit.calls.filter(c => c.meshName === 'wing' && c.color === '#ffb8c2').length >= 4,
    'Abyss pit warning signposts should mount roof lunar crests, star beacons, and caution guardian wings'
  );

  const rSpace97 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace97, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace97.stack.depth, 0);
  assert.equal(rSpace97.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace97.shadows.length, 0);
  assert.ok(
    rSpace97.calls.some(c => c.meshName === 'wing' && c.color === '#9edfff') &&
    rSpace97.calls.some(c => c.meshName === 'crescent3d' && c.color === '#cfefff'),
    'Pleiades M45 reflection nebula should render Merope dust-veil wings and Alcyone bow-shock crescent'
  );
  assert.ok(
    rSpace97.calls.some(c => c.meshName === 'crescent3d' && c.color === '#aef8ec') &&
    rSpace97.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffb8de'),
    'Bipolar hourglass planetary nebula should render polar shock crescents and helical outflow filaments'
  );

  // 3. Pendulum/Frozen Bomb Hazard Wings & Arena Ankh/Frenzy Halos + 3-Hero Projectiles
  const rPend = createMockRenderer();
  draw3DHazard(rPend, { kind: 'pendulum', x: 300, y: 180, px: 340, py: 310, r: 22, angle: 0.35, frozen: 0 }, 1.6, false);
  assert.equal(rPend.stack.depth, 0);
  assert.ok(
    rPend.calls.filter(c => c.meshName === 'wing' && c.color === '#ff8a96').length >= 2 &&
    rPend.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffd278').length >= 2,
    'Pendulum skull-mace should mount swing-wake wings and lunar blades'
  );

  const rBombFrozen = createMockRenderer();
  draw3DHazard(rBombFrozen, { kind: 'bomb', x: 400, y: 300, px: 400, py: 300, r: 20, frozen: 1.2 }, 1.6, false);
  assert.equal(rBombFrozen.stack.depth, 0);
  assert.ok(rBombFrozen.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe28a'), 'Winged fuse-bomb should mount a brass fuse-collar lunar crest');
  assert.ok(rBombFrozen.calls.filter(c => c.meshName === 'wing' && c.color === '#dffcff').length >= 4, 'Frozen hazard should orbit 4 frost-wing crystals');

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };

  for (const heroId of ['witch', 'rogue', 'bone']) {
    const rArena = createMockRenderer();
    const arenaSim = {
      canvas: createMockEventCanvas(),
      state: 'playing',
      mode: 'survival',
      destroyed: false,
      reducedMotion: false,
      width: 1280,
      height: 720,
      dpr: 1,
      zoom: 1,
      time: 1.8,
      level: 7,
      fireTimer: 0.2,
      shake: 0,
      hasReviveAnkh: true,
      frenzyTimer: 1.4,
      combo: 12,
      characterId: heroId,
      camera: { x: 0, y: 0 },
      input: { x: 1, y: 0 },
      player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
      stats: { maxHp: 110 },
      upgrades: {},
      shieldCooldown: 0,
      evolutions: new Set(),
      shrines: [], pods: [], petShots: [],
      enemies: [], gems: [], hearts: [],
      shots: [{ x: 48, y: -12, vx: 320, vy: 0, r: 6, angle: 0, crit: false }],
      enemyShots: [], arcs: [], rings: [],
      particles: [], labels: [],
      ctx: mock2d,
      drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
    };
    attachArena3DStage(arenaSim, { renderer: rArena });
    arenaSim.render();
    assert.equal(rArena.stack.depth, 0);
    assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(rArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd970'), 'Revive Ankh crown should mount a golden sanctuary bell-dome');
    assert.ok(
      rArena.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeaa8').length >= 4 &&
      rArena.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffd268').length >= 4,
      'Frenzy overdrive halo should orbit solar seraph wings and lunar crests'
    );
    if (heroId === 'witch') {
      assert.ok(rArena.calls.some(c => c.meshName === 'crescent3d' && c.color === '#bffaff') && rArena.calls.filter(c => c.meshName === 'wing' && c.color === '#d8fff4').length >= 2);
    } else if (heroId === 'rogue') {
      assert.ok(rArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd874') && rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#e8fbff'));
    } else {
      assert.ok(rArena.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe694') && rArena.calls.filter(c => c.meshName === 'wing' && c.color === '#fff2c6').length >= 2);
    }
    arenaSim.destroy();
  }

  // 4. 4-Tier Keepsake Curator Ranks & 4-Tier Bone Treasury Ranks
  assert.equal(KEEPSAKE_CURATOR_RANKS.length, 4);
  for (const kr of KEEPSAKE_CURATOR_RANKS) {
    assert.ok(kr.rank.length >= 4 && kr.motto.startsWith('信物司藏：'));
  }
  assert.equal(getKeepsakeCuratorRank(0, 6), KEEPSAKE_CURATOR_RANKS[3]);
  assert.equal(getKeepsakeCuratorRank(1, 6), KEEPSAKE_CURATOR_RANKS[2]);
  assert.equal(getKeepsakeCuratorRank(3, 6), KEEPSAKE_CURATOR_RANKS[1]);
  assert.equal(getKeepsakeCuratorRank(6, 6), KEEPSAKE_CURATOR_RANKS[0]);

  assert.equal(BONE_TREASURY_RANKS.length, 4);
  for (const br of BONE_TREASURY_RANKS) {
    assert.ok(br.rank.length >= 4 && br.motto.startsWith('司库勋阶：'));
  }
  assert.equal(getBoneTreasuryRank(20), BONE_TREASURY_RANKS[3]);
  assert.equal(getBoneTreasuryRank(150), BONE_TREASURY_RANKS[2]);
  assert.equal(getBoneTreasuryRank(600), BONE_TREASURY_RANKS[1]);
  assert.equal(getBoneTreasuryRank(1800), BONE_TREASURY_RANKS[0]);
});

test('v98.0.0 Edition: Cap-Theatre 10 Festive Motifs/Moth Bell & Hero Level-Up Crown, Station/Greenhouse & M16/M13 Wonders, Book/Stage Platforms & Boss/Enemy Shots, and Starlight Collector & Arsenal Ascendant Ranks', async () => {
  const { STARLIGHT_COLLECTOR_RANKS, getStarlightCollectorRank } = await import('../dist/dream-story.js');
  const { ARSENAL_ASCENDANT_RANKS, getArsenalAscendantRank } = await import('../dist/content.js');

  // 1. Cap-Theatre 10 Festive Stage Motifs (completing 16/16), Moth Companion Collar Bell/Wings & Hero Level-Up Crown
  for (const motif of ['pumpkin', 'table', 'bell', 'firework', 'nian', 'rabbit', 'heart', 'boat', 'bridge', 'lantern-drum']) {
    const rCap = createMockRenderer();
    draw3DCapDiorama(rCap, { motif, color: '#f5d491', accent: '#ffe6a2' }, 1.0, 1.6, false);
    assert.equal(rCap.stack.depth, 0, `Cap-theatre festive motif ${motif} must leave stack clean`);
    assert.ok(
      rCap.calls.filter(c => c.meshName === 'wing').length >= 4 &&
      rCap.calls.some(c => c.meshName === 'bellDome' || c.meshName === 'crescent3d'),
      `Cap-theatre festive motif ${motif} must include stage wing/bell/crescent regalia`
    );
  }

  const rMoth = createMockRenderer();
  draw3DStoryNPC(rMoth, { x: 380, y: 520, motif: 'moth', chapterIndex: 0, litCount: 2, near: true, talking: true }, 1.5, false, 0);
  assert.equal(rMoth.stack.depth, 0);
  assert.ok(
    rMoth.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rMoth.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Moth companion collar brooch should mount a brass stationmaster bell and twin collar wings'
  );

  const rHeroCel = createMockRenderer();
  draw3DSurvivorHero(rHeroCel, { variant: 'bone', celebrate: 0.65, time: 1.5, reducedMotion: false });
  assert.equal(rHeroCel.stack.depth, 0);
  assert.equal(rHeroCel.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rHeroCel.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rHeroCel.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rHeroCel.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe494') &&
    rHeroCel.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Celebrating hero should conjure a Level-Up Triumph Crown with bell, crescent, and wings'
  );

  // 2. Chapter 1 Night Station & Chapter 2 Forgotten Greenhouse Architecture + M16 Pillars & M13 Globular Cluster
  const rSt = createMockRenderer();
  draw3DChapterArchitecture(
    rSt,
    { mode: 'story', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rSt.stack.depth, 0);
  assert.ok(
    rSt.calls.some(c => c.meshName === 'wing' && c.color === '#ffeab4') &&
    rSt.calls.some(c => c.meshName === 'wing' && c.color === '#f5dca2'),
    'Chapter 1 Night Station signposts and canopy bell-lamps should mount gilded wings'
  );

  const rGh = createMockRenderer();
  draw3DChapterArchitecture(
    rGh,
    { mode: 'story', chapterIndex: 1, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[1], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rGh.stack.depth, 0);
  assert.ok(
    rGh.calls.some(c => c.meshName === 'wing' && c.color === '#b8f4d4') &&
    rGh.calls.some(c => c.meshName === 'bellDome' && c.color === '#f2cf82') &&
    rGh.calls.some(c => c.meshName === 'wing' && c.color === '#ccf8dc'),
    'Chapter 2 Greenhouse domes and cloche terrariums should mount botanical wings and brass finial bells'
  );

  const rSpace98 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace98, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace98.stack.depth, 0);
  assert.equal(rSpace98.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace98.shadows.length, 0);
  assert.ok(
    rSpace98.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe29e') &&
    rSpace98.calls.some(c => c.meshName === 'wing' && c.color === '#ffc8a2'),
    'M16 Pillars of Creation spires should render ionization bow-shock crescents and protostar dust-wings'
  );
  assert.ok(
    rSpace98.calls.some(c => c.meshName === 'crescent3d' && c.color === '#cfe8ff') &&
    rSpace98.calls.some(c => c.meshName === 'wing' && c.color === '#ffe8b8'),
    'M13 Globular Star Cluster should render core lunar arc and tidal-tail starlight wings'
  );

  // 3. Floating Grimoire Book / Theatre Stage Platforms & Enemy / Boss Projectiles
  const rBook = createMockRenderer();
  draw3DPlatform(
    rBook,
    { kind: 'book', x: 200, y: 420, w: 96, h: 16 },
    { chapterIndex: 3, camera: 0, viewWidth: 960, level: DREAM_LEVELS[3] },
    1.6,
    false
  );
  assert.equal(rBook.stack.depth, 0);
  assert.ok(
    rBook.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c') &&
    rBook.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Floating grimoire book platform should unfurl parchment wings and spine lunar clasp'
  );

  const rStage = createMockRenderer();
  draw3DPlatform(
    rStage,
    { kind: 'stage', x: 360, y: 440, w: 140, h: 18 },
    { chapterIndex: 2, camera: 0, viewWidth: 960, level: DREAM_LEVELS[2] },
    1.6,
    false
  );
  assert.equal(rStage.stack.depth, 0);
  assert.ok(
    rStage.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f4d288').length >= 2 &&
    rStage.calls.filter(c => c.meshName === 'wing' && c.color === '#ffe8b0').length >= 2,
    'Suspended theatre stage platform should mount rigging pulley bells and apron wings'
  );

  const rEnemyShot = createMockRenderer();
  draw3DArenaEnemyShot(rEnemyShot, { x: 30, y: -20, vx: 180, vy: 40, r: 7, boss: false }, 1.6, false);
  assert.equal(rEnemyShot.stack.depth, 0);
  assert.equal(rEnemyShot.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(
    rEnemyShot.calls.filter(c => c.meshName === 'wing' && c.color === '#ff6b7e').length >= 2 &&
    rEnemyShot.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd868'),
    'Non-boss enemy fuse-bomb shot must mount bat-wings and fuse bell-cap with 0 head/gem'
  );

  const rBossShot = createMockRenderer();
  draw3DArenaEnemyShot(rBossShot, { x: 30, y: -20, vx: 180, vy: 40, r: 9, boss: true }, 1.6, false);
  assert.equal(rBossShot.stack.depth, 0);
  assert.equal(rBossShot.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rBossShot.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rBossShot.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd452') &&
    rBossShot.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe27a'),
    'Boss sovereign skull-bomb shot should mount a brass crown bell and lunar brow crest'
  );

  // 4. 4-Tier Starlight Collector Ranks & 4-Tier Arsenal Ascendant Ranks
  assert.equal(STARLIGHT_COLLECTOR_RANKS.length, 4);
  for (const sr of STARLIGHT_COLLECTOR_RANKS) {
    assert.ok(sr.rank.length >= 4 && sr.motto.startsWith('拾星勋阶：'));
  }
  assert.equal(getStarlightCollectorRank(0, 18), STARLIGHT_COLLECTOR_RANKS[3]);
  assert.equal(getStarlightCollectorRank(2, 18), STARLIGHT_COLLECTOR_RANKS[2]);
  assert.equal(getStarlightCollectorRank(9, 18), STARLIGHT_COLLECTOR_RANKS[1]);
  assert.equal(getStarlightCollectorRank(18, 18), STARLIGHT_COLLECTOR_RANKS[0]);

  assert.equal(ARSENAL_ASCENDANT_RANKS.length, 4);
  for (const ar of ARSENAL_ASCENDANT_RANKS) {
    assert.ok(ar.rank.length >= 4 && ar.motto.startsWith('司械勋阶：'));
  }
  assert.equal(getArsenalAscendantRank(0, 2), ARSENAL_ASCENDANT_RANKS[3]);
  assert.equal(getArsenalAscendantRank(0, 5), ARSENAL_ASCENDANT_RANKS[2]);
  assert.equal(getArsenalAscendantRank(1, 8), ARSENAL_ASCENDANT_RANKS[1]);
  assert.equal(getArsenalAscendantRank(2, 12), ARSENAL_ASCENDANT_RANKS[0]);
});

test('v99.0.0 Edition: Ashi Soul-Bond/Festive Satchel & Chilled Enemy Frost-Wings, Whale-Fall Library & Antennae/M51 Galaxies, 10/10 Festival Gifts & Evolved Orbit/Guardians, and Cap Curator & Score Sovereign Ranks', async () => {
  const { CAP_CURATOR_RANKS, getCapCuratorRank } = await import('../dist/dream-story.js');
  const { SCORE_SOVEREIGN_RANKS, getScoreSovereignRank } = await import('../dist/content.js');

  // 1. Ashi Soul-Bond Chest Emblem + Festive Messenger Satchel & Chilled Enemy Frost-Wing Snowballs
  const rAshiFest = createMockRenderer();
  draw3DAshi(rAshiFest, {
    body: { x: 220, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#4a395c', scarf: '#d4826a', trim: '#ffe69c' },
    outfit: 'thanksgiving',
    interaction: { soulBond: true },
    featherCharges: 1,
    time: 1.5,
  });
  assert.equal(rAshiFest.stack.depth, 0);
  assert.ok(
    rAshiFest.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe89e') &&
    rAshiFest.calls.filter(c => c.meshName === 'wing' && c.color === '#e6fff6').length >= 2,
    'Ashi soul-bond chest emblem should unfurl spirit-bond wings and a lunar heart-cradle'
  );
  assert.ok(
    rAshiFest.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rAshiFest.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c') &&
    rAshiFest.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Ashi festive leather messenger satchel should mount a courier bell, lunar buckle, and flap wings'
  );

  const rChill = createMockRenderer();
  draw3DArenaEnemy(rChill, { id: 'ghost', r: 16, slow: 1.2, flash: 0, telegraph: 0, age: 1.4 }, 1.4, false, 0);
  assert.equal(rChill.stack.depth, 0);
  assert.equal(rChill.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rChill.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#bff6ff').length >= 3 &&
    rChill.calls.filter(c => c.meshName === 'wing' && c.color === '#e8fcff').length >= 3,
    'Chilled Arena enemy should orbit 3 frost-wing snowball puffs with lunar cradles and 0 gem diamonds'
  );

  // 2. Chapter 4 Whale-Fall Library Diadem/Astrolabe/Jellyfish & Deep-Space Antennae + Whirlpool M51 Galaxies
  const rLib = createMockRenderer();
  draw3DChapterArchitecture(
    rLib,
    { mode: 'story', chapterIndex: 3, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[3], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rLib.stack.depth, 0);
  assert.ok(
    rLib.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe6a2') &&
    rLib.calls.some(c => c.meshName === 'bellDome' && c.color === '#f4d286') &&
    rLib.calls.some(c => c.meshName === 'wing' && c.color === '#dffaf6'),
    'Whale-Fall Library should render the sky-whale lunar diadem, astrolabe bell, and jellyfish sea-angel wings'
  );

  const rSpace99 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace99, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace99.stack.depth, 0);
  assert.equal(rSpace99.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace99.shadows.length, 0);
  assert.ok(
    rSpace99.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffd6ec') &&
    rSpace99.calls.some(c => c.meshName === 'wing' && c.color === '#ffb8e2'),
    'Interacting Antennae starburst galaxies should render merger shock crescent and starburst plume wings'
  );
  assert.ok(
    rSpace99.calls.some(c => c.meshName === 'wing' && c.color === '#cfe8ff') &&
    rSpace99.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe6a8'),
    'Whirlpool M51 twin galaxies should render tidal-arm wings and NGC 5195 bow-shock crescent'
  );

  // 3. All 10 Seasonal Festival Gifts & Arena Evolved Orbit / Winged Star-Guardians
  for (const festId of ['halloween', 'thanksgiving', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn', 'christmas']) {
    const rGift = createMockRenderer();
    draw3DFestivalGift(rGift, { x: 240, y: 420 }, 1, { festivalId: festId, level: DREAM_LEVELS[0], options: {} }, 1.5);
    assert.equal(rGift.stack.depth, 0, `Festival gift ${festId} must leave stack clean`);
    assert.ok(
      rGift.calls.filter(c => c.meshName === 'wing').length >= 2 &&
      rGift.calls.some(c => c.meshName === 'bellDome' || c.meshName === 'crescent3d'),
      `Festival gift ${festId} must include symmetrical wings and a bell or lunar seal`
    );
  }

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rOrbit = createMockRenderer();
  const orbitArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 9,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 90 },
    upgrades: { orbit: 3 },
    shieldCooldown: 0,
    evolutions: new Set(['orbit']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(orbitArena, { renderer: rOrbit });
  orbitArena.render();
  assert.equal(rOrbit.stack.depth, 0);
  assert.equal(rOrbit.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rOrbit.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rOrbit.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 4 &&
    rOrbit.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd978').length >= 3,
    'Evolved orbit gale blades and winged star-guardians should mount brass eclipse chimes and crown bells'
  );
  orbitArena.destroy();

  // 4. 4-Tier Cap Curator Ranks & 4-Tier Score Sovereign Ranks
  assert.equal(CAP_CURATOR_RANKS.length, 4);
  for (const cr of CAP_CURATOR_RANKS) {
    assert.ok(cr.rank.length >= 4 && cr.motto.startsWith('脑洞司匣：'));
  }
  assert.equal(getCapCuratorRank(0, 16), CAP_CURATOR_RANKS[3]);
  assert.equal(getCapCuratorRank(2, 16), CAP_CURATOR_RANKS[2]);
  assert.equal(getCapCuratorRank(8, 16), CAP_CURATOR_RANKS[1]);
  assert.equal(getCapCuratorRank(16, 16), CAP_CURATOR_RANKS[0]);

  assert.equal(SCORE_SOVEREIGN_RANKS.length, 4);
  for (const sr of SCORE_SOVEREIGN_RANKS) {
    assert.ok(sr.rank.length >= 4 && sr.motto.startsWith('星榜勋阶：'));
  }
  assert.equal(getScoreSovereignRank(400), SCORE_SOVEREIGN_RANKS[3]);
  assert.equal(getScoreSovereignRank(2000), SCORE_SOVEREIGN_RANKS[2]);
  assert.equal(getScoreSovereignRank(7500), SCORE_SOVEREIGN_RANKS[1]);
  assert.equal(getScoreSovereignRank(18000), SCORE_SOVEREIGN_RANKS[0]);
});

test('v100.0.0 Centennial Milestone Edition: Ashi Centennial Imagination Portal & Royal Nine-Mew Crown, Festival Pavilion & Stellar Nursery/Butterfly Nebulae, Seed Boot/First-Ticket & Crit/Pet Shots, and Centennial Dawn Sovereign & Star Pantheon Ranks', async () => {
  const { CENTENNIAL_DAWN_SOVEREIGN_RANKS, getCentennialDawnSovereignRank } = await import('../dist/dream-story.js');
  const { CHARACTERS, ACHIEVEMENTS, META_UPGRADES, CENTENNIAL_STAR_PANTHEON_RANKS, getCentennialStarPantheonRank } = await import('../dist/content.js');

  // 1. Ashi Centennial Imagination Portal & Royal Nine-Mew Centennial Star-Pass Crown
  const rAshi100 = createMockRenderer();
  draw3DAshi(rAshi100, {
    body: { x: 240, y: 520, vx: 0, vy: 0, grounded: true, face: 1 },
    presentation: { scaleX: 1, scaleY: 1, tilt: 0, lift: 0, hop: 0 },
    motion: { phase: 0, speed: 0 },
    dress: { coat: '#3d6f9d', scarf: '#d4826a', trim: '#ffe69c' },
    capScene: { motif: 'station', color: '#a2ead9', accent: '#f5d491', firstTicket: true },
    capOpen: 0.92,
    featherCharges: 1,
    time: 1.6,
  });
  assert.equal(rAshi100.stack.depth, 0);
  assert.ok(
    rAshi100.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rAshi100.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#9ef6e4') &&
    rAshi100.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab8').length >= 2,
    'Ashi Centennial Imagination Portal should mount a golden chime bell, counter-rotating emerald astrolabe halo, and soaring seraph wings'
  );

  const rMew100 = createMockRenderer();
  draw3DStarMewPet(rMew100, { royal: true, celebrating: true, time: 1.5, reducedMotion: false });
  assert.equal(rMew100.stack.depth, 0);
  assert.equal(rMew100.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(
    rMew100.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rMew100.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe688'),
    'Royal Nine-Mew Star-Pass crown should mount a Centennial sanctuary bell and sovereign astrolabe disc'
  );

  // 2. Seasonal Festival Pavilion Ridge/Lantern Regalia & Stellar Nursery + Butterfly Bipolar Nebulae
  const rFestArch = createMockRenderer();
  draw3DChapterArchitecture(
    rFestArch,
    { mode: 'festival', festivalId: 'lantern', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rFestArch.stack.depth, 0);
  assert.ok(
    rFestArch.calls.some(c => c.meshName === 'wing' && c.color === '#fff4d6') &&
    rFestArch.calls.some(c => c.meshName === 'wing' && c.color === '#ffeab4'),
    'Seasonal Festival Pavilion should unfurl roof-ridge seraph wings and hanging palace-lantern wings'
  );

  const rSpace100 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace100, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace100.stack.depth, 0);
  assert.equal(rSpace100.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace100.shadows.length, 0);
  assert.ok(
    rSpace100.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe6a8') &&
    rSpace100.calls.some(c => c.meshName === 'wing' && c.color === '#bfefff'),
    'Stellar Nursery nebula should render newborn protostar bow-shock crescent and ionized cocoon wings'
  );
  assert.ok(
    rSpace100.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8b8').length >= 2,
    'Butterfly Bipolar Nebula M2-9 should render bipolar shock-front lunar crescents'
  );

  // 3. Ch.2 Seed Boot / Ch.1 First-Ticket Memories & Arena Crit / Nine-Mew Support Shots
  const rSeed = createMockRenderer();
  draw3DMemory(
    rSeed,
    { x: 320, y: 500 },
    0,
    { isGreenhouseSeed: () => true, isFirstTicket: () => false, level: DREAM_LEVELS[1], options: {} },
    1.5
  );
  assert.equal(rSeed.stack.depth, 0);
  assert.ok(
    rSeed.calls.some(c => c.meshName === 'bellDome' && c.color === '#f4cf7e') &&
    rSeed.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe89c'),
    'Ch.2 Golden Seed leather boot should mount a brass boot-cuff bell and sprout lunar cradle'
  );

  const rTicket = createMockRenderer();
  draw3DMemory(
    rTicket,
    { x: 280, y: 460 },
    0,
    { isGreenhouseSeed: () => false, isFirstTicket: () => true, level: DREAM_LEVELS[0], options: {} },
    1.5
  );
  assert.equal(rTicket.stack.depth, 0);
  assert.ok(
    rTicket.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rTicket.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Ch.1 First Railway Ticket memory should mount a brass punch-bell and conductor wings'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rCentArena = createMockRenderer();
  const centArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 10,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [],
    petShots: [{ x: 42, y: 20, vx: 260, vy: 20 }],
    enemies: [], gems: [], hearts: [],
    shots: [{ x: 64, y: -18, vx: 320, vy: 0, r: 6, angle: 0, crit: true }],
    enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(centArena, { renderer: rCentArena });
  centArena.render();
  assert.equal(rCentArena.stack.depth, 0);
  assert.equal(rCentArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rCentArena.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rCentArena.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe278') &&
    rCentArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd868'),
    'Crit projectile should emit a golden lunar shock-arc and brass impact chime'
  );
  assert.ok(
    rCentArena.calls.some(c => c.meshName === 'crescent3d' && c.color === '#aef6ff') &&
    rCentArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd974'),
    'Nine-Mew support star-shot should mount a lunar nose-crest and astronaut chime bell'
  );
  centArena.destroy();

  // 4. 4-Tier Centennial Dawn Sovereign Ranks & 4-Tier Centennial Star Pantheon Ranks
  assert.equal(CENTENNIAL_DAWN_SOVEREIGN_RANKS.length, 4);
  for (const dr of CENTENNIAL_DAWN_SOVEREIGN_RANKS) {
    assert.ok(dr.rank.startsWith('百版') && dr.motto.startsWith('百版圣冕：'));
  }
  assert.equal(getCentennialDawnSovereignRank({ chapters: [], discoveredEndings: [] }), CENTENNIAL_DAWN_SOVEREIGN_RANKS[3]);
  assert.equal(getCentennialDawnSovereignRank({ chapters: [{ completed: true, memories: 3, riddles: 2, stars: 3 }], discoveredEndings: [] }), CENTENNIAL_DAWN_SOVEREIGN_RANKS[2]);
  assert.equal(getCentennialDawnSovereignRank({ chapters: Array.from({ length: 4 }, () => ({ completed: true, memories: 3, riddles: 2, stars: 3 })), discoveredEndings: ['dawn'] }), CENTENNIAL_DAWN_SOVEREIGN_RANKS[1]);
  assert.equal(getCentennialDawnSovereignRank({ chapters: Array.from({ length: 6 }, () => ({ completed: true, memories: 3, riddles: 2, stars: 3 })), discoveredEndings: ['dawn', 'stay', 'starbridge'] }), CENTENNIAL_DAWN_SOVEREIGN_RANKS[0]);

  assert.equal(CENTENNIAL_STAR_PANTHEON_RANKS.length, 4);
  for (const pr of CENTENNIAL_STAR_PANTHEON_RANKS) {
    assert.ok(pr.rank.startsWith('百版') && pr.motto.startsWith('百版总冕：'));
  }
  const fullMeta = Object.fromEntries(META_UPGRADES.map(m => [m.id, m.max]));
  assert.equal(getCentennialStarPantheonRank({ unlockedCharacters: ['bone'], achievements: [], meta: {} }), CENTENNIAL_STAR_PANTHEON_RANKS[3]);
  assert.equal(getCentennialStarPantheonRank({ unlockedCharacters: ['bone', 'witch'], achievements: ['first_run', 'kill100'], meta: { damage: 2 } }), CENTENNIAL_STAR_PANTHEON_RANKS[2]);
  assert.equal(getCentennialStarPantheonRank({ unlockedCharacters: ['bone', 'witch'], achievements: ['first_run', 'kill100', 'boss1', 'win'], meta: { damage: 5, vitality: 5, haste: 4 } }), CENTENNIAL_STAR_PANTHEON_RANKS[1]);
  assert.equal(getCentennialStarPantheonRank({ unlockedCharacters: CHARACTERS.map(c => c.id), achievements: ACHIEVEMENTS.map(a => a.id), meta: fullMeta }), CENTENNIAL_STAR_PANTHEON_RANKS[0]);
});

test('v101.0.0 Edition: Moss-Cat Tail Bell/Heart Wings & Hero Attack-Wave Regalia, Dawn Post Cupola/Bicycle & Pulsar/Magnetar Wonders, Checkpoint Songbird/Spirit Tether & Hyper-Magnet Bells, and Seasonal Pilgrim & Expedition Vanguard Ranks', async () => {
  const { SEASONAL_PILGRIM_RANKS, getSeasonalPilgrimRank } = await import('../dist/dream-story.js');
  const { EXPEDITION_VANGUARD_RANKS, getExpeditionVanguardRank } = await import('../dist/content.js');

  // 1. Moss-Ball Companion Cat Tail Bell / Heart Wings & Hero Attack-Wave Regalia
  const rCat = createMockRenderer();
  draw3DCompanionCat(rCat, { x: 320, y: 520, happy: true, pawWave: true, attention: 0.8, time: 1.5 }, 1, 0);
  assert.equal(rCat.stack.depth, 0);
  assert.ok(
    rCat.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d282') &&
    rCat.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2') &&
    rCat.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4,
    'Playful Moss-Ball Companion Cat should mount a tail-tip bell and winged lunar heart-cradle'
  );

  const rHeroAtk = createMockRenderer();
  draw3DSurvivorHero(rHeroAtk, { variant: 'witch', attackPulse: 0.6, time: 1.4, reducedMotion: false });
  assert.equal(rHeroAtk.stack.depth, 0);
  assert.equal(rHeroAtk.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rHeroAtk.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rHeroAtk.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rHeroAtk.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8e6').length >= 2,
    'Firing hero attack wave should unfurl strike seraph wings and a golden strike-echo bell'
  );

  // 2. Chapter 6 Dawn Post Cupola / Postman Bicycle & Binary Pulsar + Magnetar Wonders
  const rPost = createMockRenderer();
  draw3DChapterArchitecture(
    rPost,
    { mode: 'story', chapterIndex: 5, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[5], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rPost.stack.depth, 0);
  assert.ok(
    rPost.calls.some(c => c.meshName === 'wing' && c.color === '#fff6de') &&
    rPost.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4dc').length >= 2,
    'Dawn Post Office copper cupola and postman bicycle basket should unfurl herald and courier wings'
  );

  const rSpace101 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace101, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace101.stack.depth, 0);
  assert.equal(rSpace101.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace101.shadows.length, 0);
  assert.ok(
    rSpace101.calls.some(c => c.meshName === 'wing' && c.color === '#aef6ff') &&
    rSpace101.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe49e'),
    'Binary millisecond pulsar should render relativistic pulsar-wind shock wings and accretion bow-shock crescent'
  );
  assert.ok(
    rSpace101.calls.some(c => c.meshName === 'wing' && c.color === '#e2c8ff') &&
    rSpace101.calls.some(c => c.meshName === 'crescent3d' && c.color === '#9ef6ff'),
    'Magnetar SGR 1806-20 should render starquake gamma-flare wings and polar magnetic reconnection crescents'
  );

  // 3. Checkpoint Songbird Bell/Plume, Spirit Tether Heart-Anchor Bell & Hyper Star-Magnet Pole Bells/Wings
  const rCp = createMockRenderer();
  draw3DCheckpoint(
    rCp,
    { x: 420, y: 540 },
    { checkpoint: { x: 420 }, level: DREAM_LEVELS[0], options: {} },
    1.6
  );
  assert.equal(rCp.stack.depth, 0);
  assert.ok(
    rCp.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d282') &&
    rCp.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe89e'),
    'Active checkpoint songbird should wear a tiny courier bell and lunar tail-plume'
  );

  const rTether = createMockRenderer();
  draw3DSpiritTether(
    rTether,
    { rig: { openingWorld: { x: 240, y: 480 } } },
    { x: 340, y: 410, alpha: 1, layer: 'world' },
    '#a2ead9',
    1.6,
    false
  );
  assert.equal(rTether.stack.depth, 0);
  assert.ok(
    rTether.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rTether.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4'),
    'Spirit tether midpoint heart-anchor should mount a spirit-harmony bell and lunar cradle'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rMag = createMockRenderer();
  const magArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    xpBoostTimer: 2.0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 90 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(magArena, { renderer: rMag });
  magArena.render();
  assert.equal(rMag.stack.depth, 0);
  assert.equal(rMag.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rMag.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rMag.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
    rMag.calls.filter(c => c.meshName === 'wing' && c.color === '#dffaff').length >= 2,
    'Hyper star-magnet vortex poles should mount brass coil bells and collector wings'
  );
  magArena.destroy();

  // 4. 4-Tier Seasonal Pilgrim Ranks & 4-Tier Expedition Vanguard Ranks
  assert.equal(SEASONAL_PILGRIM_RANKS.length, 4);
  for (const pr of SEASONAL_PILGRIM_RANKS) {
    assert.ok(pr.rank.length >= 4 && pr.motto.startsWith('岁时巡礼：'));
  }
  assert.equal(getSeasonalPilgrimRank(0, 10), SEASONAL_PILGRIM_RANKS[3]);
  assert.equal(getSeasonalPilgrimRank(2, 10), SEASONAL_PILGRIM_RANKS[2]);
  assert.equal(getSeasonalPilgrimRank(5, 10), SEASONAL_PILGRIM_RANKS[1]);
  assert.equal(getSeasonalPilgrimRank(10, 10), SEASONAL_PILGRIM_RANKS[0]);

  assert.equal(EXPEDITION_VANGUARD_RANKS.length, 4);
  for (const vr of EXPEDITION_VANGUARD_RANKS) {
    assert.ok(vr.rank.length >= 4 && vr.motto.startsWith('远征勋阶：'));
  }
  assert.equal(getExpeditionVanguardRank(1, false), EXPEDITION_VANGUARD_RANKS[3]);
  assert.equal(getExpeditionVanguardRank(3, false), EXPEDITION_VANGUARD_RANKS[2]);
  assert.equal(getExpeditionVanguardRank(10, false), EXPEDITION_VANGUARD_RANKS[1]);
  assert.equal(getExpeditionVanguardRank(24, true), EXPEDITION_VANGUARD_RANKS[0]);
});

test('v102.0.0 Edition: Mr. Gui Horological Regalia & Invulnerability Sanctuary Ward, Tidal Coast Lighthouse/Boat & Triple-Star/Einstein-Ring Wonders, Poem-Lantern/Exit Gate & Sonic Dash Bell, and Wardrobe Tailor & Slayer Legend Ranks', async () => {
  const { WARDROBE_TAILOR_RANKS, getWardrobeTailorRank } = await import('../dist/dream-story.js');
  const { SLAYER_LEGEND_RANKS, getSlayerLegendRank } = await import('../dist/content.js');

  // 1. Mr. Gui (`motif: 'keeper'`) Lapel Wings / Chrono-Escapement Bell / Pocket-Watch Bell
  const rGui = createMockRenderer();
  draw3DStoryNPC(rGui, { x: 400, y: 520, motif: 'keeper', chapterIndex: 4, litCount: 2, near: true, talking: true }, 1.6, false, 0);
  assert.equal(rGui.stack.depth, 0);
  assert.ok(
    rGui.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rGui.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rGui.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Mr. Gui should mount lapel wings, a floating chrono-escapement chime bell, and a pocket-watch crown bell'
  );

  // 2. Chapter 5 Tidal Coast Lighthouse / Moored Boat & Triple-Star + Einstein-Ring Wonders
  const rCoast = createMockRenderer();
  draw3DChapterArchitecture(
    rCoast,
    { mode: 'story', chapterIndex: 4, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[4], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rCoast.stack.depth, 0);
  assert.ok(
    rCoast.calls.some(c => c.meshName === 'wing' && c.color === '#fff6e0') &&
    rCoast.calls.some(c => c.meshName === 'wing' && c.color === '#e8f8fc'),
    'Tidal Coast lighthouse cupola and moored tide boat masthead should unfurl gull-herald and seabird wings'
  );

  const rSpace102 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace102, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace102.stack.depth, 0);
  assert.equal(rSpace102.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace102.shadows.length, 0);
  assert.ok(
    rSpace102.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe6a2') &&
    rSpace102.calls.some(c => c.meshName === 'wing' && c.color === '#ffd2b0'),
    'Hierarchical Triple-Star system should render Lagrange L1 lunar arc and Proxima dwarf flare wings'
  );
  assert.ok(
    rSpace102.calls.some(c => c.meshName === 'wing' && c.color === '#d8f8ff'),
    'Einstein-Ring lensing quasar should render Einstein-Cross lensed image wings'
  );

  // 3. Poem-Lantern Tassel Bell, Exit Sanctuary Gate Sconce Wings/Door-Knockers & Arena Invulnerability Ward / Dash Bell
  const rLamp = createMockRenderer();
  draw3DLantern(rLamp, { x: 320, y: 400, lit: true }, 0, { level: DREAM_LEVELS[2], options: {} }, 1.6);
  assert.equal(rLamp.stack.depth, 0);
  assert.ok(
    rLamp.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rLamp.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'),
    'Poem-lantern swaying tassel should mount a brass chime bell and lunar tassel clasp'
  );

  const rExit = createMockRenderer();
  draw3DExitPortal(rExit, { exitReady: () => true, mode: 'story', level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rExit.stack.depth, 0);
  assert.ok(
    rExit.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4dc').length >= 4 &&
    rExit.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f4cf7e').length >= 2,
    'Open exit sanctuary gate should mount pillar sconce wings and lunar bell door-knockers'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };

  const rWard = createMockRenderer();
  const wardArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 70, facing: 1, invincible: 0.6, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(wardArena, { renderer: rWard });
  wardArena.render();
  assert.equal(rWard.stack.depth, 0);
  assert.equal(rWard.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rWard.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rWard.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rWard.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8e6').length >= 2 &&
    rWard.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe698').length >= 2,
    'Hurt-invulnerable hero should conjure an Invulnerability Sanctuary Ward with bell, lunar arcs, and wings'
  );
  wardArena.destroy();

  const rDash = createMockRenderer();
  const dashArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0.2, dashTime: 0.16, dashX: 1, dashY: 0 },
    stats: { maxHp: 90 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(dashArena, { renderer: rDash });
  dashArena.render();
  assert.equal(rDash.stack.depth, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'head').length, 3);
  assert.ok(rDash.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b'), 'Sonic dash slipstream should mount a brass sonic-boom chime bell');
  dashArena.destroy();

  // 4. 4-Tier Wardrobe Tailor Ranks & 4-Tier Slayer Legend Ranks
  assert.equal(WARDROBE_TAILOR_RANKS.length, 4);
  for (const tr of WARDROBE_TAILOR_RANKS) {
    assert.ok(tr.rank.length >= 4 && tr.motto.startsWith('华服司衣：'));
  }
  assert.equal(getWardrobeTailorRank(0, 10), WARDROBE_TAILOR_RANKS[3]);
  assert.equal(getWardrobeTailorRank(2, 10), WARDROBE_TAILOR_RANKS[2]);
  assert.equal(getWardrobeTailorRank(5, 10), WARDROBE_TAILOR_RANKS[1]);
  assert.equal(getWardrobeTailorRank(10, 10), WARDROBE_TAILOR_RANKS[0]);

  assert.equal(SLAYER_LEGEND_RANKS.length, 4);
  for (const sr of SLAYER_LEGEND_RANKS) {
    assert.ok(sr.rank.length >= 4 && sr.motto.startsWith('司讨勋阶：'));
  }
  assert.equal(getSlayerLegendRank(40), SLAYER_LEGEND_RANKS[3]);
  assert.equal(getSlayerLegendRank(250), SLAYER_LEGEND_RANKS[2]);
  assert.equal(getSlayerLegendRank(1200), SLAYER_LEGEND_RANKS[1]);
  assert.equal(getSlayerLegendRank(3000), SLAYER_LEGEND_RANKS[0]);
});

test('v103.0.0 upgrades Shiguang courier chimes/wings, 3-stage Boss sovereign bells/wings, Fairy Garland wings & Protoplanetary/Supernova wonders, Mushroom/Plate/Semaphore & Chain-Lightning chimes, and Festival Relic & Synergy Scholar ranks', async () => {
  const { FESTIVAL_RELIC_RANKS, getFestivalRelicRank } = await import('../dist/dream-story.js');
  const { SYNERGY_SCHOLAR_RANKS, getSynergyScholarRank } = await import('../dist/content.js');

  // 1. Shiguang Red-Scarf Chime Bell, Coat Side-Pocket Seal/Wings & Held Ticket Conductor Wings/Bell + 3-Stage Boss Sovereign Bells/Wings
  const rShiguang = createMockRenderer();
  draw3DShiguang(rShiguang, {
    soul: { x: 240, y: 420, vx: 32, vy: -8, scale: 1, alpha: 1, pose: 'follow' },
    game: { energy: 88, firstTicket: { phase: 'held' }, player: { x: 200, y: 450 }, lanterns: [], options: {} },
    time: 1.6,
    reducedMotion: false,
    joyful: true,
  });
  assert.equal(rShiguang.stack.depth, 0);
  assert.ok(
    rShiguang.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rShiguang.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rShiguang.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4,
    'Shiguang should mount a red-scarf brass chime bell, coat side-pocket courier wings, and held First-Ticket conductor wings & punch-bell'
  );

  for (const stage of [1, 2, 3]) {
    const rBoss = createMockRenderer();
    draw3DArenaEnemy(rBoss, { boss: true, stage, r: 34, age: 1.8, flash: 0, slow: 0, telegraph: 0.35 }, 1.8, false, 0);
    assert.equal(rBoss.stack.depth, 0);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'head').length, 1, `Boss stage ${stage} must emit exactly 1 head`);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'gem').length, 0, `Boss stage ${stage} must emit 0 gems`);
    assert.ok(rBoss.calls.some(c => c.meshName === 'bellDome'), `Boss stage ${stage} should mount sovereign crown/lantern bells`);
    assert.ok(rBoss.calls.filter(c => c.meshName === 'wing').length >= 2, `Boss stage ${stage} should unfurl symmetrical wings`);
  }

  // 2. Storybook Fairy Bulb Garland Center Wings & Socket Lunar Caps + Protoplanetary Disc & Supernova Remnant Wonders
  const rGarland = createMockRenderer();
  draw3DChapterArchitecture(
    rGarland,
    { mode: 'story', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rGarland.stack.depth, 0);
  assert.ok(
    rGarland.calls.some(c => c.meshName === 'wing' && c.color === '#fff6de') &&
    rGarland.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4'),
    'Midground fairy bulb garlands should mount center seraph wings and outer socket lunar calyxes'
  );

  const rSpace103 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace103, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace103.stack.depth, 0);
  assert.equal(rSpace103.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace103.shadows.length, 0);
  assert.ok(
    rSpace103.calls.some(c => c.meshName === 'wing' && c.color === '#bfefff') &&
    rSpace103.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd898'),
    'T-Tauri Protoplanetary Disc should render protoplanet accretion wings and protostellar halo bell'
  );
  assert.ok(
    rSpace103.calls.some(c => c.meshName === 'wing' && c.color === '#ffb8d8') &&
    rSpace103.calls.some(c => c.meshName === 'wing' && c.color === '#8efae4'),
    'Crab/Veil Supernova Remnant should render bipolar pulsar-wind synchrotron shock wings'
  );

  // 3. Bouncy Mushroom Cap Spore-Bell, Active Pressure Plate & Semaphore Chimes/Wings + Arena Chain-Lightning Conductor Bell
  const rMush = createMockRenderer();
  draw3DMushroom(rMush, { x: 300, y: 520, w: 72, boing: 0.72 }, { options: {} }, 1.5);
  assert.equal(rMush.stack.depth, 0);
  assert.ok(
    rMush.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rMush.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 2,
    'Bouncy mushroom pad should mount an apex spore-bell and launch an ascending lunar bounce-crest'
  );

  const plate0 = DREAM_LEVELS[0].plates[0];
  const rPlate = createMockRenderer();
  draw3DPlateAndSemaphore(rPlate, plate0, {
    mode: 'story',
    chapterIndex: 0,
    plateState: new Map([[plate0.id, true]]),
    level: DREAM_LEVELS[0],
    options: {},
  });
  assert.equal(rPlate.stack.depth, 0);
  assert.ok(
    rPlate.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rPlate.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rPlate.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4,
    'Active pressure plate and Ch.1 semaphore arm should mount clearance wings, lunar seals, and brass signal bells'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArc = createMockRenderer();
  const arcArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 8,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: { lightning: 4 },
    shieldCooldown: 0,
    evolutions: new Set(['lightning']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [],
    arcs: [{ ax: 0, ay: 0, bx: 120, by: -60, offset: 8, life: 0.14 }],
    rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arcArena, { renderer: rArc });
  arcArena.render();
  assert.equal(rArc.stack.depth, 0);
  assert.equal(rArc.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArc.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rArc.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rArc.calls.filter(c => c.meshName === 'wing' && c.color === '#fff4b8').length >= 6,
    'Evolved chain-lightning arc should mount a golden thunder-conductor bell and relay discharge wings'
  );
  arcArena.destroy();

  // 4. 4-Tier Festival Relic Ranks & 4-Tier Synergy Scholar Ranks
  assert.equal(FESTIVAL_RELIC_RANKS.length, 4);
  for (const fr of FESTIVAL_RELIC_RANKS) {
    assert.ok(fr.rank.length >= 4 && fr.motto.startsWith('岁礼司珍：'));
  }
  assert.equal(getFestivalRelicRank(0, 10), FESTIVAL_RELIC_RANKS[3]);
  assert.equal(getFestivalRelicRank(1, 10), FESTIVAL_RELIC_RANKS[2]);
  assert.equal(getFestivalRelicRank(5, 10), FESTIVAL_RELIC_RANKS[1]);
  assert.equal(getFestivalRelicRank(10, 10), FESTIVAL_RELIC_RANKS[0]);

  assert.equal(SYNERGY_SCHOLAR_RANKS.length, 4);
  for (const sr of SYNERGY_SCHOLAR_RANKS) {
    assert.ok(sr.rank.length >= 4 && sr.motto.startsWith('共鸣勋阶：'));
  }
  assert.equal(getSynergyScholarRank({ achievements: [], stats: { runs: 0 }, meta: {} }), SYNERGY_SCHOLAR_RANKS[3]);
  assert.equal(getSynergyScholarRank({ achievements: [], stats: { runs: 2 }, meta: { might: 1 } }), SYNERGY_SCHOLAR_RANKS[2]);
  assert.equal(getSynergyScholarRank({ achievements: ['synergy'], stats: { runs: 2 }, meta: {} }), SYNERGY_SCHOLAR_RANKS[1]);
  assert.equal(getSynergyScholarRank({ achievements: ['synergy', 'win'], stats: { runs: 6 }, meta: { might: 3 } }), SYNERGY_SCHOLAR_RANKS[0]);
});

test('v104.0.0 upgrades Blue-Page Whale NPC & Nine-Mew Pet, Ch.3 Moonlit Theatre & Helix/M87* cosmic wonders, Memory Envelopes & Shrine/Meteor-Pod animations, and Flawless Stride & Astral Wonder Seeker ranks', async () => {
  const { FLAWLESS_STRIDE_RANKS, getFlawlessStrideRank } = await import('../dist/dream-story.js');
  const { ASTRAL_WONDER_SEEKER_RANKS, getAstralWonderSeekerRank } = await import('../dist/content.js');

  // 1. Whale-Fall Library Keeper "Blue-Page" (`motif: 'whale'`) & Nine-Mew Astronaut Cat Pet (`draw3DStarMewPet`)
  const rWhale = createMockRenderer();
  draw3DStoryNPC(rWhale, { x: 420, y: 480, motif: 'whale', chapterIndex: 3, litCount: 2, near: true, talking: true }, 1.6, false, 0);
  assert.equal(rWhale.stack.depth, 0);
  assert.ok(
    rWhale.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f5d284').length >= 2 &&
    rWhale.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rWhale.calls.filter(c => c.meshName === 'wing' && c.color === '#dffaf4').length >= 2,
    'Blue-Page whale keeper should mount monocle & bookmark brass bells plus open-tome tide-scripture wings & crown bell'
  );

  const rPet = createMockRenderer();
  draw3DStarMewPet(rPet, { royal: true, celebrating: true, time: 1.6, reducedMotion: false });
  assert.equal(rPet.stack.depth, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rPet.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd978') &&
    rPet.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Nine-Mew pet should mount a wagging tail-tip chime bell and celebratory jubilee seraph wings'
  );

  // 2. Chapter 3 Moonlit Theatre Architecture (`chapterIndex: 2`) & Helix Nebula (`NGC 7293`) + M87* Blazar Wonders
  const rTheatre = createMockRenderer();
  draw3DChapterArchitecture(
    rTheatre,
    { mode: 'story', chapterIndex: 2, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[2], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rTheatre.stack.depth, 0);
  assert.ok(
    rTheatre.calls.some(c => c.meshName === 'wing' && c.color === '#fff4dc') &&
    rTheatre.calls.some(c => c.meshName === 'bellDome' && c.color === '#f4cf7e') &&
    rTheatre.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284'),
    'Moonlit Theatre should mount cupola aria wings, proscenium curtain-call bells, and footlight chime bells'
  );

  const rSpace104 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace104, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace104.stack.depth, 0);
  assert.equal(rSpace104.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace104.shadows.length, 0);
  assert.ok(
    rSpace104.calls.some(c => c.meshName === 'wing' && c.color === '#aefaff') &&
    rSpace104.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a8'),
    'Helix Planetary Nebula (NGC 7293) should render bipolar O-III ionization wings and white-dwarf lunar corona'
  );
  assert.ok(
    rSpace104.calls.some(c => c.meshName === 'wing' && c.color === '#ffd89c') &&
    rSpace104.calls.some(c => c.meshName === 'bellDome' && c.color === '#8ceeff'),
    'M87* relativistic blazar jet should render MHD shock wings and standing-shock bell knot'
  );

  // 3. Memory Postcard Envelope Wax-Seal Bell/Lunar Crown & Astral Shrine + Meteor Pod Animations
  const rMem = createMockRenderer();
  draw3DMemory(rMem, { x: 360, y: 420 }, 1, { level: DREAM_LEVELS[2], options: {} }, 1.5);
  assert.equal(rMem.stack.depth, 0);
  assert.ok(
    rMem.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rMem.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 3,
    'Parchment memory envelope should mount a swaying postman chime bell, rose-wax lunar crown, and companion lunar sparks'
  );

  const rShrine = createMockRenderer();
  draw3DAstralShrine(rShrine, { id: 1, x: 80, y: -40, r: 44, kind: 'radiance', charge: 0.65 }, 1.8, false);
  assert.equal(rShrine.stack.depth, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rShrine.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rShrine.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2'),
    'Charging Astral Shrine should crown its armillary emblem with a golden resonance bell and lunar finial'
  );

  const rPod = createMockRenderer();
  draw3DMeteorPod(rPod, { id: 2, x: -90, y: 50, flash: 0.2 }, 1.8, false);
  assert.equal(rPod.stack.depth, 0);
  assert.equal(rPod.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rPod.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rPod.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 6,
    'Flashing Meteor Pod should unfurl burst wings and 4 companion star-sprite wings'
  );

  // 4. 4-Tier Flawless Stride Ranks & 4-Tier Astral Wonder Seeker Ranks
  assert.equal(FLAWLESS_STRIDE_RANKS.length, 4);
  for (const fs of FLAWLESS_STRIDE_RANKS) {
    assert.ok(fs.rank.length >= 4 && fs.motto.startsWith('稳行勋阶：'));
  }
  assert.equal(getFlawlessStrideRank({ chapters: [] }), FLAWLESS_STRIDE_RANKS[3]);
  assert.equal(getFlawlessStrideRank({ chapters: [{ completed: true, bestDeaths: 0 }, { completed: true, bestDeaths: 2 }] }), FLAWLESS_STRIDE_RANKS[2]);
  assert.equal(getFlawlessStrideRank({ chapters: Array.from({ length: 3 }, () => ({ completed: true, bestDeaths: 0 })) }), FLAWLESS_STRIDE_RANKS[1]);
  assert.equal(getFlawlessStrideRank({ chapters: Array.from({ length: 6 }, () => ({ completed: true, bestDeaths: 0 })) }), FLAWLESS_STRIDE_RANKS[0]);

  assert.equal(ASTRAL_WONDER_SEEKER_RANKS.length, 4);
  for (const wr of ASTRAL_WONDER_SEEKER_RANKS) {
    assert.ok(wr.rank.length >= 4 && wr.motto.startsWith('奇遇勋阶：'));
  }
  assert.equal(getAstralWonderSeekerRank({ achievements: [], stats: { runs: 0, bestTime: 0 } }), ASTRAL_WONDER_SEEKER_RANKS[3]);
  assert.equal(getAstralWonderSeekerRank({ achievements: [], stats: { runs: 2, bestTime: 90 } }), ASTRAL_WONDER_SEEKER_RANKS[2]);
  assert.equal(getAstralWonderSeekerRank({ achievements: [], stats: { runs: 5, bestTime: 260 } }), ASTRAL_WONDER_SEEKER_RANKS[1]);
  assert.equal(getAstralWonderSeekerRank({ achievements: ['win'], stats: { runs: 6, bestTime: 620 } }), ASTRAL_WONDER_SEEKER_RANKS[0]);
});

test('v105.0.0 upgrades Ashi Everyday rucksack/epaulets & 5 Arena enemy archetypes, Signposts/Veils & M104 Sombrero/Wolf-Rayet wonders, Wind Currents & Rare-Star/Heart pickups, and Chapter Crown Scholar & Tactical Quartermaster ranks', async () => {
  const { CHAPTER_CROWN_SCHOLAR_RANKS, getChapterCrownScholarRank } = await import('../dist/dream-story.js');
  const { TACTICAL_QUARTERMASTER_RANKS, getTacticalQuartermasterRank } = await import('../dist/content.js');

  // 1. Ashi Everyday Postman Rucksack Map-Scroll Bell, Charm Bell & Epaulet Wings + 5 Arena Enemy Archetypes (`ghost`, `bat`, `slime`, `mage`, `charger`)
  const rAshi = createMockRenderer();
  draw3DAshi(rAshi, {
    body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.4, phase: 0.8, rise: 0, fall: 0, landing: 0, satchelAngle: -0.14 },
    dress: { coat: '#3d6f9d' },
    outfit: 'everyday',
    time: 1.4,
    reducedMotion: false,
  });
  assert.equal(rAshi.stack.depth, 0);
  assert.ok(
    rAshi.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rAshi.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rAshi.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4,
    'Everyday Ashi should mount rucksack map-scroll & plush-star chime bells and twin postman epaulet wings'
  );

  const expectedHeads = { ghost: 1, bat: 0, slime: 1, mage: 2, charger: 1 };
  for (const kind of ['ghost', 'bat', 'slime', 'mage', 'charger']) {
    const rEnemy = createMockRenderer();
    draw3DArenaEnemy(rEnemy, { kind, boss: false, r: 16, age: 1.6, flash: 0, slow: 0, telegraph: 0.25 }, 1.6, false, 0);
    assert.equal(rEnemy.stack.depth, 0);
    assert.equal(rEnemy.calls.filter(c => c.meshName === 'gem').length, 0, `${kind} must emit 0 gems`);
    assert.equal(rEnemy.calls.filter(c => c.meshName === 'head').length, expectedHeads[kind], `${kind} head count must stay invariant`);
    assert.ok(rEnemy.calls.some(c => c.meshName === 'bellDome') && rEnemy.calls.some(c => c.meshName === 'crescent3d'), `${kind} should mount bespoke chime bells & lunar seals`);
  }

  // 2. Trail Signpost & Open Velvet Veil Regalia + M104 Sombrero Galaxy & Wolf-Rayet Wind Bubble Wonders
  const rSign = createMockRenderer();
  draw3DTrailSignposts(rSign, {
    camera: 0,
    viewWidth: 1200,
    body: { x: 260 },
    level: { ...DREAM_LEVELS[0], signs: [{ x: 250, text: '往前走' }] },
  }, 1.5, false);
  assert.equal(rSign.stack.depth, 0);
  assert.ok(
    rSign.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2') &&
    rSign.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284'),
    'Near trail signpost should mount a lantern lunar yoke and ground-echo brass chime bell'
  );

  const rVeil = createMockRenderer();
  draw3DVeil(rVeil, { x: 400, y: 360, w: 32, h: 180 }, { barrierOpen: () => true, level: DREAM_LEVELS[2] }, 1.5, false);
  assert.equal(rVeil.stack.depth, 0);
  assert.ok(
    rVeil.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f5d284').length >= 2 &&
    rVeil.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Open velvet veil should mount tieback curtain-call bells and symmetrical wings'
  );

  const rSpace105 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace105, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace105.stack.depth, 0);
  assert.equal(rSpace105.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace105.shadows.length, 0);
  assert.ok(
    rSpace105.calls.some(c => c.meshName === 'wing' && c.color === '#ffe8c2') &&
    rSpace105.calls.some(c => c.meshName === 'crescent3d' && c.color === '#fff0c8'),
    'M104 Sombrero Galaxy should render bulge halo wings and lunar corona'
  );
  assert.ok(
    rSpace105.calls.some(c => c.meshName === 'wing' && c.color === '#9ef6ff') &&
    rSpace105.calls.some(c => c.meshName === 'crescent3d' && c.color === '#d8c2ff'),
    'Wolf-Rayet Stellar Wind Bubble should render equatorial ionization wings and bipolar shock crescents'
  );

  // 3. Canyon Wind-Current Gale Bells/Wings & Arena Rare-Star Bell + Vitality-Heart Helical Ribbons
  const rWind = createMockRenderer();
  draw3DWindCurrents(rWind, {
    camera: 0,
    viewWidth: 1200,
    level: { ...DREAM_LEVELS[1], winds: [{ x: 300, y: 260, w: 120, h: 240, dx: 0, dy: -120 }] },
  }, 1.6, false);
  assert.equal(rWind.stack.depth, 0);
  assert.ok(
    rWind.calls.some(c => c.meshName === 'bellDome' && c.color === '#e8f8ee') &&
    rWind.calls.filter(c => c.meshName === 'wing' && c.color === '#dffef2').length >= 2 &&
    rWind.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#e6fff6').length >= 2,
    'Wind currents should mount a base gale-chime bell, gale-spirit wings, and updraft lunar crests'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rPickup = createMockRenderer();
  const pickupArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 1.8,
    level: 5,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 90, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 110 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [],
    gems: [{ x: 48, y: 20, rare: true }],
    hearts: [{ x: -52, y: 18 }],
    shots: [], enemyShots: [], arcs: [], rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(pickupArena, { renderer: rPickup });
  pickupArena.render();
  assert.equal(rPickup.stack.depth, 0);
  assert.equal(rPickup.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPickup.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rPickup.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
    rPickup.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffb8d2'),
    'Rare XP star and vitality heart should mount golden chime bells and helical rose-gold healing ribbons'
  );
  pickupArena.destroy();

  // 4. 4-Tier Chapter Crown Scholar Ranks & 4-Tier Tactical Quartermaster Ranks
  assert.equal(CHAPTER_CROWN_SCHOLAR_RANKS.length, 4);
  for (const cr of CHAPTER_CROWN_SCHOLAR_RANKS) {
    assert.ok(cr.rank.length >= 4 && cr.motto.startsWith('满贯勋阶：'));
  }
  const fullCh = { completed: true, memories: [0, 1, 2], riddles: [0, 1], stars: [0, 1, 2] };
  assert.equal(getChapterCrownScholarRank({ chapters: [] }), CHAPTER_CROWN_SCHOLAR_RANKS[3]);
  assert.equal(getChapterCrownScholarRank({ chapters: [fullCh] }), CHAPTER_CROWN_SCHOLAR_RANKS[2]);
  assert.equal(getChapterCrownScholarRank({ chapters: [fullCh, fullCh, fullCh] }), CHAPTER_CROWN_SCHOLAR_RANKS[1]);
  assert.equal(getChapterCrownScholarRank({ chapters: Array.from({ length: 6 }, () => fullCh) }), CHAPTER_CROWN_SCHOLAR_RANKS[0]);

  assert.equal(TACTICAL_QUARTERMASTER_RANKS.length, 4);
  for (const qr of TACTICAL_QUARTERMASTER_RANKS) {
    assert.ok(qr.rank.length >= 4 && qr.motto.startsWith('军需勋阶：'));
  }
  assert.equal(getTacticalQuartermasterRank({ items: {}, starPassActive: false, runs: 0 }), TACTICAL_QUARTERMASTER_RANKS[3]);
  assert.equal(getTacticalQuartermasterRank({ items: { honey: 1 }, starPassActive: false, runs: 2 }), TACTICAL_QUARTERMASTER_RANKS[2]);
  assert.equal(getTacticalQuartermasterRank({ items: { honey: 2 }, starPassActive: true, runs: 2 }), TACTICAL_QUARTERMASTER_RANKS[1]);
  assert.equal(getTacticalQuartermasterRank({ items: { honey: 2, magnet: 2 }, starPassActive: true, runs: 5 }), TACTICAL_QUARTERMASTER_RANKS[0]);
});

test('v106.0.0 completes all 10/10 Ashi festive hats & 3/3 Survivor heroes, 4/4 festive stage platforms & Binary-Asteroid/Cats-Eye wonders, Ashi landing dew-bloom & Evolved Frost/Lightning rings, and Festival Grandmaster & Nemesis Hunter ranks', async () => {
  const { FESTIVAL_GRANDMASTER_RANKS, getFestivalGrandmasterRank } = await import('../dist/dream-story.js');
  const { NEMESIS_HUNTER_RANKS, getNemesisHunterRank } = await import('../dist/content.js');

  // 1. All 10/10 Ashi Festive Hats (`draw3DAshiHat`) + Landing Dew-Bloom & All 3/3 Survivor Heroes (`bone`, `witch`, `rogue`)
  const festiveOutfits = ['halloween', 'christmas', 'thanksgiving', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn', 'starlight'];
  for (const outfit of festiveOutfits) {
    const rHat = createMockRenderer();
    draw3DAshi(rHat, {
      body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
      presentation: { scaleY: 0.94, hop: 0 },
      motion: { speed: 0.2, phase: 0.4, rise: 0, fall: 0, landing: 0.65, satchelAngle: -0.1 },
      dress: { coat: '#4a395c' },
      outfit,
      time: 1.4,
      reducedMotion: false,
    });
    assert.equal(rHat.stack.depth, 0);
    assert.ok(
      rHat.calls.filter(c => c.meshName === 'bellDome').length >= 2 &&
      rHat.calls.some(c => c.meshName === 'crescent3d' && c.color === '#dffef2'),
      `Festive Ashi (${outfit}) should mount a festive hat chime bell and landing dew-bloom lunar petals`
    );
  }

  for (const variant of ['bone', 'witch', 'rogue']) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, {
      variant,
      boneColor: '#fff7eb',
      time: 1.5,
      walking: true,
      facing: 1,
      dashing: false,
      opacity: 1,
      headingYaw: 0.2,
      attackPulse: 0,
      hurtPulse: 0,
      celebrate: 0,
      reducedMotion: false,
    });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1, `Hero ${variant} must emit exactly 1 head`);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0, `Hero ${variant} must emit 0 gems`);
    assert.ok(
      rHero.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
      rHero.calls.filter(c => c.meshName === 'wing').length >= 2,
      `Hero ${variant} should mount a golden back-emblem/grimoire/shuriken chime bell and symmetrical wings`
    );
  }

  // 2. Festive Stage Platforms (`gift`, `starbridge`, `lantern`, `dragonboat`) & Binary-Asteroid + Cat's Eye (`NGC 6543`) Wonders
  for (const kind of ['gift', 'starbridge', 'dragonboat', 'lantern']) {
    const rPlat = createMockRenderer();
    draw3DPlatform(rPlat, { x: 200, y: 420, w: 160, h: 24, kind }, { level: DREAM_LEVELS[0], options: {} }, 1.5);
    assert.equal(rPlat.stack.depth, 0);
    assert.ok(
      rPlat.calls.some(c => c.meshName === 'bellDome') &&
      rPlat.calls.some(c => c.meshName === 'crescent3d') &&
      rPlat.calls.filter(c => c.meshName === 'wing').length >= 2,
      `Festive platform (${kind}) should mount chime bells, lunar crests, and symmetrical wings`
    );
  }

  const rSpace106 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace106, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace106.stack.depth, 0);
  assert.equal(rSpace106.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace106.shadows.length, 0);
  assert.ok(
    rSpace106.calls.some(c => c.meshName === 'bellDome' && c.color === '#9ed8ff') &&
    rSpace106.calls.some(c => c.meshName === 'wing' && c.color === '#cfe8ff'),
    'Binary asteroid & Dactyl moonlet system should render ice-spire bell halo and moonlet wake wings'
  );
  assert.ok(
    rSpace106.calls.some(c => c.meshName === 'bellDome' && c.color === '#72f6e8') &&
    rSpace106.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8b8'),
    "Cat's Eye Planetary Nebula (NGC 6543) should render concentric ejection bell shells and polar shock crescents"
  );

  // 3. Evolved `frost` (`极寒星爆`) & `lightning` (`雷霆永动`) Orbiting Bell-Winged Arrays
  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rEvo = createMockRenderer();
  const evoArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.2,
    level: 10,
    fireTimer: 0.2,
    shake: 0,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: { frost: 4, lightning: 4 },
    shieldCooldown: 0,
    evolutions: new Set(['frost', 'lightning']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(evoArena, { renderer: rEvo });
  evoArena.render();
  assert.equal(rEvo.stack.depth, 0);
  assert.equal(rEvo.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rEvo.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rEvo.calls.filter(c => c.meshName === 'bellDome' && c.color === '#9ef6ff').length >= 6 &&
    rEvo.calls.filter(c => c.meshName === 'wing' && c.color === '#e6fcff').length >= 12 &&
    rEvo.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 5,
    'Evolved frost and lightning rings should mount glacial bells/wings and storm-conductor bells'
  );
  evoArena.destroy();

  // 4. 4-Tier Festival Grandmaster Ranks & 4-Tier Nemesis Hunter Ranks
  assert.equal(FESTIVAL_GRANDMASTER_RANKS.length, 4);
  for (const fg of FESTIVAL_GRANDMASTER_RANKS) {
    assert.ok(fg.rank.length >= 4 && fg.motto.startsWith('岁华总揽：'));
  }
  assert.equal(getFestivalGrandmasterRank({ completed: 0, outfitCount: 0, itemCount: 0 }, 10), FESTIVAL_GRANDMASTER_RANKS[3]);
  assert.equal(getFestivalGrandmasterRank({ completed: 2, outfitCount: 1, itemCount: 1 }, 10), FESTIVAL_GRANDMASTER_RANKS[2]);
  assert.equal(getFestivalGrandmasterRank({ completed: 6, outfitCount: 5, itemCount: 5 }, 10), FESTIVAL_GRANDMASTER_RANKS[1]);
  assert.equal(getFestivalGrandmasterRank({ completed: 10, outfitCount: 10, itemCount: 10 }, 10), FESTIVAL_GRANDMASTER_RANKS[0]);

  assert.equal(NEMESIS_HUNTER_RANKS.length, 4);
  for (const nh of NEMESIS_HUNTER_RANKS) {
    assert.ok(nh.rank.length >= 4 && nh.motto.startsWith('猎魔勋阶：'));
  }
  assert.equal(getNemesisHunterRank({ achievements: [], stats: { kills: 20, bestTime: 40 } }), NEMESIS_HUNTER_RANKS[3]);
  assert.equal(getNemesisHunterRank({ achievements: [], stats: { kills: 150, bestTime: 190 } }), NEMESIS_HUNTER_RANKS[2]);
  assert.equal(getNemesisHunterRank({ achievements: ['win'], stats: { kills: 400, bestTime: 560 } }), NEMESIS_HUNTER_RANKS[1]);
  assert.equal(getNemesisHunterRank({ achievements: ['win'], stats: { kills: 1200, bestTime: 620 } }), NEMESIS_HUNTER_RANKS[0]);
});

test('v107.0.0 upgrades Shiguang held-seed cradle & Rogue twin-blade bells, Meadow/Root flora & Red-Supergiant/Ice-Comet wonders, Pendulum escapement bell & Frenzy-Streak bells, and Soul Confidant & Frenzy Streak ranks', async () => {
  const { SOUL_CONFIDANT_RANKS, getSoulConfidantRank } = await import('../dist/dream-story.js');
  const { FRENZY_STREAK_RANKS, getFrenzyStreakRank } = await import('../dist/content.js');

  // 1. Shiguang Held Greenhouse Seed Cradle (`holdingSeed`) & Rogue Twin Star-Fang Blade Guard Bells
  const rShiguangSeed = createMockRenderer();
  draw3DShiguang(rShiguangSeed, {
    soul: { x: 240, y: 420, vx: 20, vy: -4, scale: 1, alpha: 1, pose: 'follow', layer: 'world' },
    game: { energy: 92, greenhousePlant: { phase: 'held' }, player: { x: 200, y: 450 }, lanterns: [], options: {} },
    time: 1.6,
    reducedMotion: false,
    joyful: true,
  });
  assert.equal(rShiguangSeed.stack.depth, 0);
  assert.ok(
    rShiguangSeed.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#a8f4c8') &&
    rShiguangSeed.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2') &&
    rShiguangSeed.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3,
    'Shiguang holding the Ch.2 greenhouse seed should mount a calyx halo disc, lunar seed cradle, and dew-bell'
  );

  const rRogue = createMockRenderer();
  draw3DSurvivorHero(rRogue, {
    variant: 'rogue',
    boneColor: '#fff7eb',
    time: 1.4,
    walking: true,
    facing: 1,
    dashing: false,
    opacity: 1,
    headingYaw: 0,
    attackPulse: 0.4,
    hurtPulse: 0,
    celebrate: 0,
    reducedMotion: false,
  });
  assert.equal(rRogue.stack.depth, 0);
  assert.equal(rRogue.calls.filter(c => c.meshName === 'head').length, 1);
  assert.equal(rRogue.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rRogue.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 3,
    'Rogue hero should mount twin blade guard gale-bells plus back-shuriken gale-bell'
  );

  // 2. Meadow Ground Wildflower Bells/Calices & Root Baby-Mushroom Fairy Wings/Bell + Red Supergiant & Twin-Tail Comet Wonders
  const rGround = createMockRenderer();
  draw3DPlatform(rGround, { x: 0, y: 540, w: 420, h: 60, kind: 'ground' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[1], options: {} }, 1.5);
  assert.equal(rGround.stack.depth, 0);
  assert.ok(
    rGround.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rGround.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4'),
    'Meadow ground wildflowers should mount golden dew-bells and lunar calices'
  );

  const rRoot = createMockRenderer();
  draw3DPlatform(rRoot, { x: 180, y: 420, w: 120, h: 22, kind: 'root' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[1], options: {} }, 1.5);
  assert.equal(rRoot.stack.depth, 0);
  assert.ok(
    rRoot.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rRoot.calls.filter(c => c.meshName === 'wing' && c.color === '#dffef2').length >= 2,
    'Mossy root platform baby-mushroom should mount a fairy-spore bell, lunar cap, and wings'
  );

  const rSpace107 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace107, { x: 0, y: 0 }, 3800, 3800, 0.5, 2.4, false);
  assert.equal(rSpace107.stack.depth, 0);
  assert.equal(rSpace107.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace107.shadows.length, 0);
  assert.ok(
    rSpace107.calls.some(c => c.meshName === 'wing' && c.color === '#ffc288'),
    'Red Supergiant mass-ejection shell should render convective prominence flare wings'
  );
  assert.ok(
    rSpace107.calls.some(c => c.meshName === 'bellDome' && c.color === '#bff8ff') &&
    rSpace107.calls.some(c => c.meshName === 'crescent3d' && c.color === '#aef8ff'),
    'Active Twin-Tail Ice Comet should render a sublimation coma bell and ion-tail reconnection lunar knot'
  );

  // 3. Pendulum Escapement Pivot Chime Bell/Wings & Arena Frenzy/Combo Solar Flare Bells
  const rPend = createMockRenderer();
  draw3DHazard(rPend, { kind: 'pendulum', x: 300, y: 260, px: 340, py: 360, r: 22, angle: 0.35, frozen: 0 }, 1.6, false);
  assert.equal(rPend.stack.depth, 0);
  assert.ok(
    rPend.calls.some(c => c.meshName === 'bellDome' && c.color === '#f4cf7e') &&
    rPend.calls.filter(c => c.meshName === 'wing' && c.color === '#ffd4dc').length >= 2,
    'Pendulum hazard pivot should mount a brass escapement bell, lunar yoke, and warning wings'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rFrenzy = createMockRenderer();
  const frenzyArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 7,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 1.2,
    combo: 18,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(frenzyArena, { renderer: rFrenzy });
  frenzyArena.render();
  assert.equal(rFrenzy.stack.depth, 0);
  assert.equal(rFrenzy.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rFrenzy.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rFrenzy.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 5,
    'Frenzy overdrive & combo streak halo should mount 4 orbiting solar-flare chime bells'
  );
  frenzyArena.destroy();

  // 4. 4-Tier Soul Confidant Ranks & 4-Tier Frenzy Streak Ranks
  assert.equal(SOUL_CONFIDANT_RANKS.length, 4);
  for (const sc of SOUL_CONFIDANT_RANKS) {
    assert.ok(sc.rank.length >= 4 && sc.motto.startsWith('知交勋阶：'));
  }
  assert.equal(getSoulConfidantRank({ unlockedBonds: 0, repliedChoices: 0, solvedLost: 0 }), SOUL_CONFIDANT_RANKS[3]);
  assert.equal(getSoulConfidantRank({ unlockedBonds: 1, repliedChoices: 0, solvedLost: 0 }), SOUL_CONFIDANT_RANKS[2]);
  assert.equal(getSoulConfidantRank({ unlockedBonds: 3, repliedChoices: 1, solvedLost: 2 }), SOUL_CONFIDANT_RANKS[1]);
  assert.equal(getSoulConfidantRank({ unlockedBonds: 4, repliedChoices: 2, solvedLost: 6 }), SOUL_CONFIDANT_RANKS[0]);

  assert.equal(FRENZY_STREAK_RANKS.length, 4);
  for (const fr of FRENZY_STREAK_RANKS) {
    assert.ok(fr.rank.length >= 4 && fr.motto.startsWith('狂澜勋阶：'));
  }
  assert.equal(getFrenzyStreakRank({ maxCombo: 4, kills: 12 }), FRENZY_STREAK_RANKS[3]);
  assert.equal(getFrenzyStreakRank({ maxCombo: 15, kills: 50 }), FRENZY_STREAK_RANKS[2]);
  assert.equal(getFrenzyStreakRank({ maxCombo: 42, kills: 170 }), FRENZY_STREAK_RANKS[1]);
  assert.equal(getFrenzyStreakRank({ maxCombo: 95, kills: 360 }), FRENZY_STREAK_RANKS[0]);
});

test('v108.0.0 upgrades Shiguang hair-bow clasps/bells & all 3 Hero headgear regalia, Dawn-Flower/Goal-Pedestal & Hoag-Galaxy/Exoplanet-Plume wonders, Fuse-Bomb wings & Shockwave-Ring bells, and Wonder Gardener & Upgrade Oracle ranks', async () => {
  const { WONDER_GARDENER_RANKS, getWonderGardenerRank } = await import('../dist/dream-story.js');
  const { UPGRADE_ORACLE_RANKS, getUpgradeOracleRank } = await import('../dist/content.js');

  // 1. Shiguang Side-Lock Hair-Bow Lunar Clasps/Bells & All 3/3 Survivor Hero Headgear Regalia
  const rShiguangHair = createMockRenderer();
  draw3DShiguang(rShiguangHair, {
    soul: { x: 240, y: 420, vx: 16, vy: -2, scale: 1, alpha: 1, pose: 'follow', layer: 'world' },
    game: { energy: 88, player: { x: 200, y: 450 }, lanterns: [], options: {} },
    time: 1.8,
    reducedMotion: false,
    joyful: true,
  });
  assert.equal(rShiguangHair.stack.depth, 0);
  assert.ok(
    rShiguangHair.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2 &&
    rShiguangHair.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3,
    'Shiguang side-lock crimson hair bows should mount twin lunar clasps and swaying brass chime bells'
  );

  for (const variant of ['witch', 'rogue', 'bone']) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, {
      variant,
      boneColor: '#fff7eb',
      time: 1.5,
      walking: true,
      facing: 1,
      dashing: false,
      opacity: 1,
      headingYaw: 0,
      attackPulse: 0.25,
      hurtPulse: 0,
      celebrate: 0,
      reducedMotion: false,
    });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    if (variant === 'witch') {
      assert.ok(
        rHero.calls.filter(c => c.meshName === 'wing' && c.color === '#9ef5e2').length >= 2,
        'Witch hat-tip lunar cradle should mount arcane mint-cyan feather wings'
      );
    } else if (variant === 'rogue') {
      assert.ok(
        rHero.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 5 &&
        rHero.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
        'Rogue bunny-ear mint bows should mount gale chime bells and cream-silk ear winglets'
      );
    } else {
      assert.ok(
        rHero.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
        rHero.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
        'Bone sovereign crown should mount a royal pom-pom bell and crown wings'
      );
    }
  }

  // 2. Ch.2 Blooming Dawn Flower & Borrowed-Scene Goal Pedestals + Hoag's Object & Cryovolcanic Exoplanet Plume Wonders
  const rTableaux = createMockRenderer();
  draw3DStoryTableauxAccents(
    rTableaux,
    {
      level: DREAM_LEVELS[1],
      greenhousePlant: { stage: 3, pot: 'ticket' },
      capActivity: {
        getView: () => ({
          phase: 'active',
          active: true,
          targetIndex: 0,
          anchor: { x: 420, y: 520, r: 24, inRange: true },
          routes: [],
          destinations: [{ index: 0, x: 480, y: 520, complete: true }],
          switches: [],
        }),
      },
    },
    1.9,
    false
  );
  assert.equal(rTableaux.stack.depth, 0);
  assert.ok(
    rTableaux.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rTableaux.calls.some(c => c.meshName === 'crescent3d' && c.color === '#dffef2'),
    'Ch.2 Blooming Dawn Flower should mount a golden blossom-heart bell and ascending dew lunar crest'
  );
  assert.ok(
    rTableaux.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rTableaux.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Borrowed-Scene Goal Pedestal should mount a curtain-call chime bell and cream-silk wings'
  );

  const rSpace108 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace108, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace108.stack.depth, 0);
  assert.equal(rSpace108.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace108.shadows.length, 0);
  assert.ok(
    rSpace108.calls.some(c => c.meshName === 'wing' && c.color === '#9ed8ff'),
    "Hoag's Object detached ring galaxy should render blue OB star-formation ring wings"
  );
  assert.ok(
    rSpace108.calls.some(c => c.meshName === 'wing' && c.color === '#dffaff'),
    'Ringed Exoplanet shepherd moon should render Enceladus-style cryovolcanic ice-geyser plume wings'
  );

  // 3. Non-Pendulum Fuse-Bomb Fuse-Cap Wings/Spark & Arena Shockwave-Ring Sonic-Boom/Glacial Bells
  const rBomb = createMockRenderer();
  draw3DHazard(rBomb, { kind: 'bomb', x: 260, y: 320, px: 260, py: 320, r: 18, vx: 40, vy: 0, frozen: 0 }, 1.7, false);
  assert.equal(rBomb.stack.depth, 0);
  assert.ok(
    rBomb.calls.filter(c => c.meshName === 'wing' && c.color === '#ffd478').length >= 2 &&
    rBomb.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe878'),
    'Non-pendulum fuse-bomb hazard should mount fuse-cap warning wings and a live fuse-spark lunar arc'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rRings = createMockRenderer();
  const ringsArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.2,
    level: 8,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['frost']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [],
    rings: [
      { x: 20, y: -10, r: 42, life: 0.5, color: '#ffe680' },
      { x: -30, y: 15, r: 48, life: 0.6, color: '#9eeeff' },
    ],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(ringsArena, { renderer: rRings });
  ringsArena.render();
  assert.equal(rRings.stack.depth, 0);
  assert.equal(rRings.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rRings.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rRings.calls.some(c => c.meshName === 'bellDome' && c.color === '#bff8ff'),
    'Frost shockwave rings should mount orbiting glacial chime bells along the wavefront'
  );
  ringsArena.destroy();

  // 4. 4-Tier Wonder Gardener Ranks & 4-Tier Upgrade Oracle Ranks
  assert.equal(WONDER_GARDENER_RANKS.length, 4);
  for (const wg of WONDER_GARDENER_RANKS) {
    assert.ok(wg.rank.length >= 4 && wg.motto.startsWith('造物勋阶：'));
  }
  assert.equal(getWonderGardenerRank({ firstTicketCollected: false, greenhouseBloomed: false, openedCaps: 0, completedChapters: 0 }), WONDER_GARDENER_RANKS[3]);
  assert.equal(getWonderGardenerRank({ firstTicketCollected: true, greenhouseBloomed: false, openedCaps: 0, completedChapters: 1 }), WONDER_GARDENER_RANKS[2]);
  assert.equal(getWonderGardenerRank({ firstTicketCollected: true, greenhouseBloomed: true, openedCaps: 4, completedChapters: 3 }), WONDER_GARDENER_RANKS[1]);
  assert.equal(getWonderGardenerRank({ firstTicketCollected: true, greenhouseBloomed: true, openedCaps: 12, completedChapters: 6 }), WONDER_GARDENER_RANKS[0]);

  assert.equal(UPGRADE_ORACLE_RANKS.length, 4);
  for (const uo of UPGRADE_ORACLE_RANKS) {
    assert.ok(uo.rank.length >= 4 && uo.motto.startsWith('司命勋阶：'));
  }
  assert.equal(getUpgradeOracleRank({ level: 1, evolutionsCount: 0, activeUpgradeCount: 0 }), UPGRADE_ORACLE_RANKS[3]);
  assert.equal(getUpgradeOracleRank({ level: 4, evolutionsCount: 0, activeUpgradeCount: 2 }), UPGRADE_ORACLE_RANKS[2]);
  assert.equal(getUpgradeOracleRank({ level: 9, evolutionsCount: 1, activeUpgradeCount: 4 }), UPGRADE_ORACLE_RANKS[1]);
  assert.equal(getUpgradeOracleRank({ level: 15, evolutionsCount: 2, activeUpgradeCount: 6 }), UPGRADE_ORACLE_RANKS[0]);
});

test('v109.0.0 upgrades Ashi travel-boots/hair-clips & Nine-Mew space helmet, Book/Stone platforms & Barred-Galaxy/Kerr-Black-Hole wonders, Waystone/Spirit-Tether animations & all 3 Hero shot bells, and Waystone Pilgrim & Star-Mew Bond ranks', async () => {
  const { WAYSTONE_PILGRIM_RANKS, getWaystonePilgrimRank } = await import('../dist/dream-story.js');
  const { STAR_MEW_BOND_RANKS, getStarMewBondRank } = await import('../dist/content.js');

  // 1. Ashi Travel-Boot Gaiter Wings/Bells & Temple Star-Postage Hair-Clips + Nine-Mew Astronaut Helmet Commlink Bells/Crest
  const rAshi = createMockRenderer();
  draw3DAshi(rAshi, {
    body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.35, phase: 0.6, rise: 0, fall: 0, landing: 0, satchelAngle: -0.1 },
    dress: { coat: '#3d6f9d' },
    outfit: 'everyday',
    time: 1.5,
    reducedMotion: false,
  });
  assert.equal(rAshi.stack.depth, 0);
  assert.ok(
    rAshi.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 4 &&
    rAshi.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 5 &&
    rAshi.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 6,
    'Ashi should mount laced-boot gaiter winglets/bells and twin chestnut temple star-postage hair-clips'
  );

  const rPet = createMockRenderer();
  draw3DStarMewPet(rPet, { royal: false, celebrating: false, time: 1.6, reducedMotion: false });
  assert.equal(rPet.stack.depth, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'head').length, 0);
  assert.ok(
    rPet.calls.some(c => c.meshName === 'thinTorus' && c.color === '#9eeeff') &&
    rPet.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
    rPet.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Nine-Mew astronaut helmet should mount a visor rim collar, twin commlink chime bells, dorsal lunar crest, and stabilizer wings'
  );

  // 2. Book & Stone Ledge Platforms + Central Barred Quasar Spiral Galaxy & Kerr Black Hole Wonders
  const rBook = createMockRenderer();
  draw3DPlatform(rBook, { x: 140, y: 420, w: 96, h: 18, kind: 'book' }, { camera: 0, viewWidth: 960, chapterIndex: 2, level: DREAM_LEVELS[2], options: {} }, 1.6);
  assert.equal(rBook.stack.depth, 0);
  assert.ok(
    rBook.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rBook.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rBook.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4'),
    'Book platforms should mount a gilded ribbon bookmark bell plus hovering open-page lectern bell and lunar cradle'
  );

  const rStone = createMockRenderer();
  draw3DPlatform(rStone, { x: 160, y: 440, w: 92, h: 20, kind: 'stone' }, { camera: 0, viewWidth: 960, level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rStone.stack.depth, 0);
  assert.ok(
    rStone.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f4cf7e').length >= 2 &&
    rStone.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Carved stone ledge platforms should mount corbel lantern-hook bells, lunar stone reliefs, and stone wings'
  );

  const rSpace109 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace109, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace109.stack.depth, 0);
  assert.equal(rSpace109.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace109.shadows.length, 0);
  assert.ok(
    rSpace109.calls.some(c => c.meshName === 'wing' && c.color === '#ffe8a8') &&
    rSpace109.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffb8dc'),
    'Central Barred Quasar Spiral Galaxy should render galactic-bar corotation wings and spiral-arm H-II lunar cradles'
  );
  assert.ok(
    rSpace109.calls.some(c => c.meshName === 'wing' && c.color === '#ffd898') &&
    rSpace109.calls.some(c => c.meshName === 'bellDome' && c.color === '#8ceeff'),
    'Relativistic Kerr Black Hole should render photon-sphere lensing wings and bipolar jet shock-bells'
  );

  // 3. Birdhouse Checkpoint Dormant/Active Wings & Spirit-Tether Endpoint Bells + All 3/3 Hero Primary Shot Bells
  const rCpDormant = createMockRenderer();
  draw3DCheckpoint(rCpDormant, { x: 320, y: 500 }, { checkpoint: { x: 100 }, level: DREAM_LEVELS[0], options: {} }, 1.4);
  assert.equal(rCpDormant.stack.depth, 0);
  assert.ok(
    rCpDormant.calls.some(c => c.meshName === 'crescent3d' && c.color === '#cfdcd8') &&
    rCpDormant.calls.some(c => c.meshName === 'bellDome' && c.color === '#c9b68a'),
    'Dormant Birdhouse Waystone should mount a slumbering lunar roof-crest and brass eave-bell'
  );
  const rCpActive = createMockRenderer();
  draw3DCheckpoint(rCpActive, { x: 320, y: 500 }, { checkpoint: { x: 320 }, level: DREAM_LEVELS[0], options: {} }, 1.4);
  assert.equal(rCpActive.stack.depth, 0);
  assert.ok(
    rCpActive.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Active Birdhouse Waystone should mount flapping gable blessing wings'
  );

  const rTether = createMockRenderer();
  draw3DSpiritTether(rTether, { rig: { openingWorld: { x: 220, y: 480 } } }, { x: 310, y: 420, alpha: 1, layer: 'world' }, '#9ef5e2', 1.8, false);
  assert.equal(rTether.stack.depth, 0);
  assert.ok(
    rTether.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rTether.calls.filter(c => c.meshName === 'wing' && c.color === '#dffef2').length >= 4,
    'Soul-projection spirit tether should mount harmonic resonance bells and spirit-knot wings at both endpoints'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  for (const [characterId, expectedBellColor] of [['witch', '#9ef5e2'], ['bone', '#ffd86b']]) {
    const rShots = createMockRenderer();
    const shotsArena = {
      canvas: createMockEventCanvas(),
      state: 'playing',
      mode: 'daily',
      destroyed: false,
      reducedMotion: false,
      width: 1280,
      height: 720,
      dpr: 1,
      zoom: 1,
      time: 2.0,
      level: 5,
      fireTimer: 0.2,
      shake: 0,
      frenzyTimer: 0,
      combo: 0,
      characterId,
      camera: { x: 0, y: 0 },
      input: { x: 1, y: 0 },
      player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
      stats: { maxHp: 100 },
      upgrades: {},
      shieldCooldown: 0,
      evolutions: new Set(),
      shrines: [], pods: [], petShots: [],
      enemies: [], gems: [], hearts: [],
      shots: [{ x: 40, y: -15, r: 7, angle: 0.2, vx: 220, vy: -40, crit: false }],
      enemyShots: [], arcs: [], rings: [],
      particles: [], labels: [],
      ctx: mock2d,
      drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
    };
    attachArena3DStage(shotsArena, { renderer: rShots });
    shotsArena.render();
    assert.equal(rShots.stack.depth, 0);
    assert.equal(rShots.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rShots.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(
      rShots.calls.some(c => c.meshName === 'bellDome' && c.color === expectedBellColor),
      `Hero (${characterId}) primary shot should mount a harmonic chime bell`
    );
    shotsArena.destroy();
  }

  // 4. 4-Tier Waystone Pilgrim Ranks & 4-Tier Star-Mew Bond Ranks
  assert.equal(WAYSTONE_PILGRIM_RANKS.length, 4);
  for (const wp of WAYSTONE_PILGRIM_RANKS) {
    assert.ok(wp.rank.length >= 4 && wp.motto.startsWith('巡礼勋阶：'));
  }
  assert.equal(getWaystonePilgrimRank({ completedChapters: 0, solvedRiddles: 0, collectedStars: 0, discoveredEndings: 0 }), WAYSTONE_PILGRIM_RANKS[3]);
  assert.equal(getWaystonePilgrimRank({ completedChapters: 1, solvedRiddles: 0, collectedStars: 1, discoveredEndings: 0 }), WAYSTONE_PILGRIM_RANKS[2]);
  assert.equal(getWaystonePilgrimRank({ completedChapters: 3, solvedRiddles: 5, collectedStars: 8, discoveredEndings: 0 }), WAYSTONE_PILGRIM_RANKS[1]);
  assert.equal(getWaystonePilgrimRank({ completedChapters: 6, solvedRiddles: 11, collectedStars: 16, discoveredEndings: 1 }), WAYSTONE_PILGRIM_RANKS[0]);

  assert.equal(STAR_MEW_BOND_RANKS.length, 4);
  for (const sm of STAR_MEW_BOND_RANKS) {
    assert.ok(sm.rank.length >= 4 && sm.motto.startsWith('星宠勋阶：'));
  }
  assert.equal(getStarMewBondRank({ runs: 0, bestTime: 0, hasStarPass: false, won: false }), STAR_MEW_BOND_RANKS[3]);
  assert.equal(getStarMewBondRank({ runs: 2, bestTime: 60, hasStarPass: false, won: false }), STAR_MEW_BOND_RANKS[2]);
  assert.equal(getStarMewBondRank({ runs: 5, bestTime: 220, hasStarPass: false, won: false }), STAR_MEW_BOND_RANKS[1]);
  assert.equal(getStarMewBondRank({ runs: 9, bestTime: 380, hasStarPass: true, won: true }), STAR_MEW_BOND_RANKS[0]);
});

test('v110.0.0 Decennial Edition upgrades Shiguang/Moss-Cat & Hero boots/ribbons, Awakening/M51/Pillars scenes, Lost-Chest/Moon-Targets/XP-Shield props, Poem-Lantern/Lightning-Node animations, and Keepsake Origins & Postbox Chronicles', async () => {
  const {
    KEEPSAKE_ORIGIN_VIGNETTES,
    getKeepsakeOriginVignette,
    RELIC_LOREKEEPER_RANKS,
    getRelicLorekeeperRank,
    validateDreamSave,
  } = await import('../dist/dream-story.js');
  const {
    CHRONICLE_POSTBOX_LETTERS,
    getUnlockedChronicles,
    TACTICAL_RELIC_ORIGIN_TALES,
    getTacticalRelicOriginTale,
    RELIC_ALCHEMIST_RANKS,
    getRelicAlchemistRank,
    validateSave,
  } = await import('../dist/content.js');

  // 1. Characters: Shiguang Mary-Jane shoe clasps/bells & hair-tip lunar dew + Moss-Cat courier pouch bell/star + All 3 Hero boots & cape-ribbon bells
  const rShiguang = createMockRenderer();
  draw3DShiguang(rShiguang, {
    soul: { x: 250, y: 410, vx: 22, vy: -6, scale: 1, alpha: 1, pose: 'follow', layer: 'world' },
    game: { energy: 90, player: { x: 210, y: 450 }, lanterns: [], options: {} },
    time: 1.7,
    reducedMotion: false,
    joyful: true,
  });
  assert.equal(rShiguang.stack.depth, 0);
  assert.ok(
    rShiguang.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffeab8') &&
    rShiguang.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 4 &&
    rShiguang.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 5,
    'Shiguang should mount a central hair-tip crescent dew-charm plus Mary-Jane shoe lunar clasps and ankle chime bells'
  );

  const rCat = createMockRenderer();
  draw3DCompanionCat(rCat, { x: 220, y: 500, time: 1.5, happy: true, attention: 0.8 }, 1, 0);
  assert.equal(rCat.stack.depth, 0);
  assert.ok(
    rCat.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rCat.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4be'),
    'Moss-Ball Companion Cat courier pouch should mount a swaying brass chime bell and golden star-postmark stud'
  );

  for (const variant of ['bone', 'witch', 'rogue']) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, {
      variant,
      boneColor: '#fff7eb',
      time: 1.5,
      walking: true,
      facing: 1,
      dashing: false,
      opacity: 1,
      headingYaw: 0,
      attackPulse: 0.2,
      hurtPulse: 0,
      celebrate: 0,
      reducedMotion: false,
    });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.ok(
      rHero.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 2 &&
      rHero.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 4 &&
      rHero.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4,
      `Hero (${variant}) should mount space-plush boot lunar clasps, ankle/ribbon bells, and boot gale winglets`
    );
  }

  // 2 & 3. Scenes & Interactive Props: Lost-Case Chest, Moon-Mirror Lit Targets, Story Awakening Vignettes + M51 Whirlpool & M16 Pillars + XP/Shield/Arcs
  const rDreamProps = createMockRenderer();
  draw3DStoryTableauxAccents(
    rDreamProps,
    {
      level: DREAM_LEVELS[2],
      lostCase: {
        getView: () => ({
          visible: true,
          available: true,
          phase: 'open',
          opened: true,
          box: { x: 340, y: 520 },
          solvedVariants: ['a'],
        }),
      },
      moonPlay: {
        getView: () => ({
          illuminated: true,
          active: true,
          anchor: { x: 520, y: 540 },
          mirror: { x: 520, y: 380, angle: 0.6 },
          beam: [{ x: 520, y: 220 }, { x: 520, y: 380 }, { x: 640, y: 480 }],
          targets: [{ x: 640, y: 480, lit: true, charge: 1 }],
        }),
      },
      getStoryAwakeningViews: () => [
        { kind: 'crossing', progress: 0.9, anchor: { x: 700, y: 500 }, accent: '#9ee8d6' },
        { kind: 'library', progress: 0.9, anchor: { x: 780, y: 500 }, accent: '#ffe4a6' },
      ],
    },
    1.8,
    false
  );
  assert.equal(rDreamProps.stack.depth, 0);
  assert.ok(
    rDreamProps.calls.some(c => c.meshName === 'wing' && c.color === '#f5dca2') &&
    rDreamProps.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a6') &&
    rDreamProps.calls.some(c => c.meshName === 'wing' && c.color === '#dffef2') &&
    rDreamProps.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284'),
    'Lost-and-Found chest, Ch.3 illuminated moon target, and Story Awakening vignettes should render upgraded 3D bells, clasps, and wings'
  );

  const rSpace110 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace110, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace110.stack.depth, 0);
  assert.equal(rSpace110.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace110.shadows.length, 0);
  assert.ok(
    rSpace110.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd898') &&
    rSpace110.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffb894'),
    'M51 Whirlpool companion galaxy and M16 Pillars of Creation should render tidal shock bell-coronas and ionization-front dome shrouds'
  );

  // 4. Procedural Animation: Lit Poem-Lantern Orbiting Song-Motes & Arena Common XP Collar + Shield/Lightning Relay Bells
  const rLamp = createMockRenderer();
  draw3DLantern(rLamp, { x: 360, y: 360, lit: true }, 1, { level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rLamp.stack.depth, 0);
  assert.ok(
    rLamp.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#b8fae6') &&
    rLamp.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 3 &&
    rLamp.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 3,
    'Lit Poem-Lantern should animate an upper celestial crown disc and 3 winged lunar song-motes'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArenaProps = createMockRenderer();
  const propsArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.1,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: { shield: 1 },
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [],
    gems: [{ x: 24, y: -12, rare: false }],
    hearts: [], shots: [], enemyShots: [],
    arcs: [{ ax: -40, ay: -20, bx: 45, by: 25, life: 0.25, offset: 6 }],
    rings: [], particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(propsArena, { renderer: rArenaProps });
  propsArena.render();
  assert.equal(rArenaProps.stack.depth, 0);
  assert.equal(rArenaProps.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArenaProps.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rArenaProps.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe898').length >= 3 &&
    rArenaProps.calls.filter(c => c.meshName === 'bellDome' && c.color === '#9ef6ff').length >= 5,
    'Common XP stars, passive Starlight Shield nodes, and Chain-Lightning relay nodes should mount lunar collars and chime bells'
  );
  propsArena.destroy();

  // 5. Rich Story Lore: 6 Keepsake Origin Vignettes, 4-Tier Relic Lorekeeper Ranks, 6 Postbox Letters, 4 Tactical Origin Tales & 4-Tier Relic Alchemist Ranks
  assert.equal(KEEPSAKE_ORIGIN_VIGNETTES.length, 6);
  for (let i = 0; i < 6; i++) {
    assert.ok(KEEPSAKE_ORIGIN_VIGNETTES[i].startsWith('信物来历：'));
  }
  const fullDreamSave = validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 42, bestDeaths: 0, runs: 1 })),
  });
  assert.match(getKeepsakeOriginVignette(0, fullDreamSave), /三片书信残页已齐聚/);

  assert.equal(RELIC_LOREKEEPER_RANKS.length, 4);
  for (const rl of RELIC_LOREKEEPER_RANKS) {
    assert.ok(rl.rank.length >= 4 && rl.motto.startsWith('司珍勋阶：'));
  }
  assert.equal(getRelicLorekeeperRank({ keepsakesOwned: 0, festivalItems: 0, solvedLost: 0 }), RELIC_LOREKEEPER_RANKS[3]);
  assert.equal(getRelicLorekeeperRank({ keepsakesOwned: 1, festivalItems: 0, solvedLost: 0 }), RELIC_LOREKEEPER_RANKS[2]);
  assert.equal(getRelicLorekeeperRank({ keepsakesOwned: 3, festivalItems: 2, solvedLost: 1 }), RELIC_LOREKEEPER_RANKS[1]);
  assert.equal(getRelicLorekeeperRank({ keepsakesOwned: 6, festivalItems: 7, solvedLost: 5 }), RELIC_LOREKEEPER_RANKS[0]);

  assert.equal(Object.keys(CHRONICLE_POSTBOX_LETTERS).length, 6);
  const vetSave = validateSave({
    version: 1,
    unlockedCharacters: ['bone', 'witch', 'rogue'],
    stats: { runs: 6, kills: 360, bosses: 2, wins: 1, bestTime: 320, maxLevel: 12, bestScore: 11000 },
  });
  const chrons = getUnlockedChronicles(vetSave);
  assert.equal(chrons.length, 6);
  for (const ch of chrons) {
    assert.ok(ch.postscript.startsWith('邮局附信 · '), `Chronicle ${ch.id} should include a Dawn Post Office margin letter`);
  }

  for (const tacId of ['revive_ankh', 'star_magnet', 'cosmic_nova', 'aegis_tonic']) {
    assert.ok(TACTICAL_RELIC_ORIGIN_TALES[tacId]?.startsWith('来历秘闻：'));
    assert.equal(getTacticalRelicOriginTale(tacId), TACTICAL_RELIC_ORIGIN_TALES[tacId]);
  }

  assert.equal(RELIC_ALCHEMIST_RANKS.length, 4);
  for (const ra of RELIC_ALCHEMIST_RANKS) {
    assert.ok(ra.rank.length >= 4 && ra.motto.startsWith('炼宝勋阶：'));
  }
  assert.equal(getRelicAlchemistRank({ metaTotalLevels: 0, achievementsCount: 0, bestScore: 0 }), RELIC_ALCHEMIST_RANKS[3]);
  assert.equal(getRelicAlchemistRank({ metaTotalLevels: 3, achievementsCount: 1, bestScore: 1500 }), RELIC_ALCHEMIST_RANKS[2]);
  assert.equal(getRelicAlchemistRank({ metaTotalLevels: 9, achievementsCount: 4, bestScore: 7200 }), RELIC_ALCHEMIST_RANKS[1]);
  assert.equal(getRelicAlchemistRank({ metaTotalLevels: 18, achievementsCount: 7, bestScore: 18000 }), RELIC_ALCHEMIST_RANKS[0]);
});

test('v111.0.0 800-Test Milestone upgrades Ashi festive capes/Blue-Page flukes & Witch/Rogue regalia, Exit-Portal/M45/Hourglass wonders, Boot-Seed/Orbit-Guardian props, Veil/LevelUp animations, and Companion Personal Letters & Enemy Origin Tales', async () => {
  const {
    COMPANION_PERSONAL_LETTERS,
    getCompanionBonds,
    EPISTOLARY_CHRONICLER_RANKS,
    getEpistolaryChroniclerRank,
    validateDreamSave,
  } = await import('../dist/dream-story.js');
  const {
    ENEMY_DAWN_ORIGIN_STORIES,
    getEnemyDawnOriginStory,
    STAR_LORE_CHRONICLER_RANKS,
    getStarLoreChroniclerRank,
  } = await import('../dist/content.js');

  // 1. Characters: Ashi Festive Cape Hem Bells/Shoulder Wings & Blue-Page Tail-Fluke Bookmark Bells + Witch/Rogue Shoulder & Hip Regalia
  const rFestiveAshi = createMockRenderer();
  draw3DAshi(rFestiveAshi, {
    body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.3, phase: 0.5, rise: 0, fall: 0, landing: 0, satchelAngle: -0.1 },
    dress: { coat: '#4a395c', trim: '#f5dca2' },
    outfit: 'halloween',
    time: 1.5,
    reducedMotion: false,
  });
  assert.equal(rFestiveAshi.stack.depth, 0);
  assert.ok(
    rFestiveAshi.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 5 &&
    rFestiveAshi.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 6 &&
    rFestiveAshi.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4,
    'Festive Ashi cape should mount a hem lunar clasp, twin hem chime bells, and cape-shoulder wings'
  );

  const rWhale = createMockRenderer();
  draw3DStoryNPC(rWhale, { motif: 'whale', x: 320, y: 460, near: true, look: { x: 380, y: 460 } }, 1.6, false, 0);
  assert.equal(rWhale.stack.depth, 0);
  assert.ok(
    rWhale.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rWhale.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 3,
    'Blue-Page whale archivist should mount twin tail-fluke bookmark chime bells and lunar clasps'
  );

  for (const variant of ['witch', 'rogue']) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, {
      variant,
      boneColor: '#fff7eb',
      time: 1.5,
      walking: true,
      facing: 1,
      dashing: false,
      opacity: 1,
      headingYaw: 0,
      attackPulse: 0.2,
      hurtPulse: 0,
      celebrate: 0,
      reducedMotion: false,
    });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    if (variant === 'witch') {
      assert.ok(
        rHero.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#9ef8e2').length >= 2 &&
        rHero.calls.filter(c => c.meshName === 'wing' && c.color === '#dffef2').length >= 2,
        'Witch should mount arcane shoulder epaulets and potion-vial alchemist wings'
      );
    } else {
      assert.ok(
        rHero.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 11 &&
        rHero.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 3,
        'Rogue should mount kunai-sheath pommel bells and a shadow-pouch lunar clasp with stealth wings'
      );
    }
  }

  // 2. Scene Wonders: Chapter Exit Portal Capital Wings/Crown Bell + M45 Pleiades & MyCn 18 Hourglass Nebula
  const rExit = createMockRenderer();
  draw3DExitPortal(rExit, { level: DREAM_LEVELS[0], exitReady: () => true, options: {} }, 1.6);
  assert.equal(rExit.stack.depth, 0);
  assert.ok(
    rExit.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 4 &&
    rExit.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'),
    'Open Chapter Sanctuary Exit Gate should mount fluted pilaster capital wings and a Dawn Postbox keystone crown bell'
  );

  const rSpace111 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace111, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace111.stack.depth, 0);
  assert.equal(rSpace111.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace111.shadows.length, 0);
  assert.ok(
    rSpace111.calls.some(c => c.meshName === 'bellDome' && c.color === '#8ad8ff') &&
    rSpace111.calls.some(c => c.meshName === 'wing' && c.color === '#aef8ec'),
    'M45 Pleiades and MyCn 18 Hourglass Nebula should render Merope reflection bell-shrouds and equatorial flare wings'
  );

  // 3 & 4. Interactive Props & Procedural Animation: Boot-Seed Sprout Bell/Cradle, Velvet Veil Tassels/Stars, Orbit Guardians & Level-Up Fountain
  const rSeed = createMockRenderer();
  draw3DMemory(rSeed, { x: 260, y: 480 }, 0, { isFirstTicket: () => false, isGreenhouseSeed: () => true, level: DREAM_LEVELS[1], options: {} }, 1.5);
  assert.equal(rSeed.stack.depth, 0);
  assert.ok(
    rSeed.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#a8f4c8') &&
    rSeed.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rSeed.calls.some(c => c.meshName === 'crescent3d' && c.color === '#dffef2'),
    'Ch.2 Traveler Boot golden-seed prop should mount an emerald sprout aura disc, sprout-tip dew bell, and lunar bud-cradle'
  );

  const rVeilClosed = createMockRenderer();
  draw3DVeil(rVeilClosed, { x: 400, y: 200, w: 32, h: 240 }, { barrierOpen: () => false, level: DREAM_LEVELS[2] }, 1.6, false);
  assert.equal(rVeilClosed.stack.depth, 0);
  assert.ok(
    rVeilClosed.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rVeilClosed.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4'),
    'Closed velvet stage veil should animate swaying star-tassel chime bells and lunar clasps'
  );

  const rVeilOpen = createMockRenderer();
  draw3DVeil(rVeilOpen, { x: 400, y: 200, w: 32, h: 240 }, { barrierOpen: () => true, level: DREAM_LEVELS[2] }, 1.6, false);
  assert.equal(rVeilOpen.stack.depth, 0);
  assert.ok(
    rVeilOpen.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4c4').length >= 2,
    'Parted velvet stage veil should animate ascending curtain-call star-motes'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rOrbit = createMockRenderer();
  const orbitArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: { orbit: 2 },
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() { this.level += 1; },
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(orbitArena, { renderer: rOrbit });
  orbitArena.update(0.016);
  orbitArena.render();
  assert.equal(rOrbit.stack.depth, 0);
  assert.equal(rOrbit.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rOrbit.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rOrbit.calls.filter(c => c.meshName === 'ringedDisc' && c.color === '#8cecff').length >= 2 &&
    rOrbit.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#9ef6ff').length >= 2 &&
    rOrbit.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 4,
    'Winged Star-Guardians and Level-Up Celebration Fountain should render astrolabe discs, dorsal seraph crescents, and jubilee bells/wings'
  );
  orbitArena.destroy();

  // 5. Rich Story Lore: 6 Companion Personal Letters, 4-Tier Epistolary Chronicler Ranks, 6 Enemy Origin Stories & 4-Tier Star Lore Chronicler Ranks
  assert.equal(Object.keys(COMPANION_PERSONAL_LETTERS).length, 6);
  const bonds = getCompanionBonds(validateDreamSave({
    version: 1,
    chapters: Array.from({ length: 6 }, () => ({ completed: true, bestStars: 3, bestMemories: 3, bestTime: 40, bestDeaths: 0, runs: 1 })),
  }));
  assert.equal(bonds.length, 6);
  for (const b of bonds) {
    assert.ok(b.letter.startsWith('同行私信 · '), `Companion ${b.id} should include a personal letter`);
  }

  assert.equal(EPISTOLARY_CHRONICLER_RANKS.length, 4);
  for (const ec of EPISTOLARY_CHRONICLER_RANKS) {
    assert.ok(ec.rank.length >= 4 && ec.motto.startsWith('修史勋阶：'));
  }
  assert.equal(getEpistolaryChroniclerRank({ memories: 0, repliedChoices: 0, discoveredEndings: 0, unlockedBonds: 3 }), EPISTOLARY_CHRONICLER_RANKS[3]);
  assert.equal(getEpistolaryChroniclerRank({ memories: 3, repliedChoices: 0, discoveredEndings: 0, unlockedBonds: 4 }), EPISTOLARY_CHRONICLER_RANKS[2]);
  assert.equal(getEpistolaryChroniclerRank({ memories: 10, repliedChoices: 1, discoveredEndings: 0, unlockedBonds: 5 }), EPISTOLARY_CHRONICLER_RANKS[1]);
  assert.equal(getEpistolaryChroniclerRank({ memories: 18, repliedChoices: 2, discoveredEndings: 2, unlockedBonds: 6 }), EPISTOLARY_CHRONICLER_RANKS[0]);

  for (const enemyId of ['ghost', 'bat', 'slime', 'mage', 'charger', 'boss']) {
    assert.ok(ENEMY_DAWN_ORIGIN_STORIES[enemyId]?.startsWith('睡前身世：'));
    assert.equal(getEnemyDawnOriginStory(enemyId), ENEMY_DAWN_ORIGIN_STORIES[enemyId]);
  }

  assert.equal(STAR_LORE_CHRONICLER_RANKS.length, 4);
  for (const sl of STAR_LORE_CHRONICLER_RANKS) {
    assert.ok(sl.rank.length >= 4 && sl.motto.startsWith('星史勋阶：'));
  }
  assert.equal(getStarLoreChroniclerRank({ unlockedChronicles: 1, achievementsCount: 0, unlockedHeroes: 1, wins: 0 }), STAR_LORE_CHRONICLER_RANKS[3]);
  assert.equal(getStarLoreChroniclerRank({ unlockedChronicles: 2, achievementsCount: 1, unlockedHeroes: 1, wins: 0 }), STAR_LORE_CHRONICLER_RANKS[2]);
  assert.equal(getStarLoreChroniclerRank({ unlockedChronicles: 4, achievementsCount: 4, unlockedHeroes: 2, wins: 0 }), STAR_LORE_CHRONICLER_RANKS[1]);
  assert.equal(getStarLoreChroniclerRank({ unlockedChronicles: 6, achievementsCount: 6, unlockedHeroes: 3, wins: 1 }), STAR_LORE_CHRONICLER_RANKS[0]);
});

test('v112.0.0 edition upgrades Rongrong/Gui NPC heirlooms, frost/Boss-1 bells, pit-warnings & M13 cluster, mushrooms & enemy-shots, traveler hover-cushions & charge-telegraph alarm bells, and ending morning letters + hero night-watch diaries', async () => {
  // 1. Characters: Rongrong (moth) & Mr. Gui (keeper) completing 3/3 Story NPCs + Chilled Frost-Bells & Stage-1 Boss Key-Ring Bell
  const rMoth1 = createMockRenderer();
  draw3DStoryNPC(rMoth1, { motif: 'moth', chapterIndex: 0, prop: 'station-lantern', x: 320, y: 460, near: true, look: { x: 380, y: 460 } }, 1.6, false, 0);
  assert.equal(rMoth1.stack.depth, 0);
  assert.ok(
    rMoth1.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2 &&
    rMoth1.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rMoth1.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rMoth1.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8a2'),
    'Rongrong (Ch.1 moth) should mount feathery antennae lunar clasps/bells and a station-lantern pendant bell & star charm'
  );

  const rMoth3 = createMockRenderer();
  draw3DStoryNPC(rMoth3, { motif: 'moth', chapterIndex: 2, prop: 'theatre-ticket', x: 320, y: 460, near: true, look: { x: 380, y: 460 } }, 1.6, false, 0);
  assert.equal(rMoth3.stack.depth, 0);
  assert.ok(
    rMoth3.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3,
    'Rongrong (Ch.3 theatre moth) should mount antennae bells plus a theatre ticket-fan center chime bell'
  );

  const rKeeper = createMockRenderer();
  draw3DStoryNPC(rKeeper, { motif: 'keeper', chapterIndex: 1, prop: 'greenhouse-can', x: 320, y: 460, near: true, look: { x: 380, y: 460 } }, 1.6, false, 0);
  assert.equal(rKeeper.stack.depth, 0);
  assert.ok(
    rKeeper.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rKeeper.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rKeeper.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#a8f4c8'),
    'Mr. Gui (keeper) should mount a lapel watchmaker chime bell, greenhouse watering-can spout dew-bell, and sprout aura disc'
  );

  const rChilled = createMockRenderer();
  draw3DArenaEnemy(rChilled, { id: 10, type: 'ghost', x: 40, y: 0, r: 14, slow: 0.5, hitFlash: 0, telegraph: 0 }, 1.5, false, 0);
  assert.equal(rChilled.stack.depth, 0);
  assert.equal(rChilled.calls.filter(c => c.meshName === 'head').length, 1);
  assert.equal(rChilled.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rChilled.calls.filter(c => c.meshName === 'bellDome' && c.color === '#9ef6ff').length >= 2,
    'Chilled enemy snowball puffs should mount frosty ice-crystal chime bells'
  );

  const rBoss1 = createMockRenderer();
  draw3DArenaEnemy(rBoss1, { id: 99, type: 'boss', boss: true, stage: 1, x: 0, y: 0, r: 28, slow: 0, hitFlash: 0, telegraph: 0 }, 1.5, false, 0);
  assert.equal(rBoss1.stack.depth, 0);
  assert.equal(rBoss1.calls.filter(c => c.meshName === 'head').length, 1);
  assert.equal(rBoss1.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rBoss1.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b'),
    'Stage 1 Boss crypt key-ring should mount a warder chime bell while keeping head === 1'
  );

  // 2. Scene Wonders: Pit-Warning Signpost Eave Bells/Ridge Wings + M13 Hercules Globular Star Cluster Corona
  const rPit = createMockRenderer();
  draw3DPitWarnings(rPit, {
    camera: 0,
    viewWidth: 960,
    level: {
      platforms: [
        { kind: 'ground', x: 0, y: 520, w: 220, h: 60 },
        { kind: 'ground', x: 340, y: 520, w: 220, h: 60 },
      ],
    },
  }, 1.6, false);
  assert.equal(rPit.stack.depth, 0);
  assert.ok(
    rPit.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rPit.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Abyss pit-warning lantern signposts should mount twin gable-eave chime bells and roof-ridge angel wings'
  );

  const rSpace112 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace112, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace112.stack.depth, 0);
  assert.equal(rSpace112.calls.filter(c => c.meshName === 'box' || c.meshName === 'softBox').length, 0);
  assert.equal(rSpace112.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.equal(rSpace112.shadows.length, 0);
  assert.ok(
    rSpace112.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe8b8') &&
    rSpace112.calls.some(c => c.meshName === 'bellDome' && c.color === '#bfe2ff'),
    'M13 Hercules Globular Star Cluster should render an outer ancient-halo star-stream ring and blue-straggler core chime corona'
  );

  // 3. Interactive Props & Projectiles: Bouncy Forest Mushroom Fairy-Ring/Gill Wings + Enemy Skull-Bomb Crown & Ember Clasp
  const rMush = createMockRenderer();
  draw3DMushroom(rMush, { x: 200, y: 480, w: 68, h: 24, boing: 0.2 }, { level: DREAM_LEVELS[1] }, 1.5);
  assert.equal(rMush.stack.depth, 0);
  assert.ok(
    rMush.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffd2e4') &&
    rMush.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2,
    'Bouncy forest mushrooms should render a glowing fairy-ring base disc and twin pleated-gill breeze winglets'
  );

  const rBossShot = createMockRenderer();
  draw3DArenaEnemyShot(rBossShot, { x: 10, y: 10, vx: 80, vy: 20, r: 9, boss: true }, 1.4, false);
  assert.equal(rBossShot.stack.depth, 0);
  assert.equal(rBossShot.calls.filter(c => c.meshName === 'head').length, 1);
  assert.equal(rBossShot.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rBossShot.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffd468'),
    'Boss horned skull-bomb shots should mount a golden crown halo ring while preserving head === 1'
  );

  const rNormShot = createMockRenderer();
  draw3DArenaEnemyShot(rNormShot, { x: 10, y: 10, vx: 90, vy: 15, r: 6, boss: false }, 1.4, false);
  assert.equal(rNormShot.stack.depth, 0);
  assert.equal(rNormShot.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rNormShot.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rNormShot.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe278'),
    'Moving enemy bomb shots should trail an ember lunar spark-clasp with zero head/gem primitives'
  );

  // 4. Procedural Animation: Borrowed-Scene Traveler Starlight Hover-Cushion & Charge Telegraph Alarm Bells/Crescents
  const rTrav = createMockRenderer();
  draw3DStoryTableauxAccents(rTrav, {
    capActivity: {
      getView: () => ({
        phase: 'active',
        active: true,
        anchor: { x: 400, y: 500, r: 24, inRange: true },
        routes: [],
        destinations: [],
        switches: [],
        traveler: { visible: true, x: 440, y: 490, angle: 0.2 },
      }),
    },
  }, 1.6, false);
  assert.equal(rTrav.stack.depth, 0);
  assert.ok(
    rTrav.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a6') &&
    rTrav.calls.filter(c => c.meshName === 'star3d' && c.color === '#b8fae6').length >= 2,
    'Borrowed-scene miniature traveler should glide on a spinning starlight hover-cushion trailing twin star-motes'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rTele = createMockRenderer();
  const teleArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 2,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [{ id: 1, type: 'charger', x: 55, y: 0, r: 16, hp: 60, maxHp: 60, telegraph: 0.5, dead: false }],
    gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(teleArena, { renderer: rTele });
  teleArena.render();
  assert.equal(rTele.stack.depth, 0);
  assert.equal(rTele.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rTele.calls.filter(c => c.meshName === 'head').length, 2);
  assert.ok(
    rTele.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 3 &&
    rTele.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ff8da2').length >= 3,
    'Enemy charge telegraph warning ring should orbit crimson-gold alarm chime bells and warning lunar arcs'
  );
  teleArena.destroy();

  // 5. Rich Story Lore: 3 Ending Morning Letters + 4-Tier Dawn Horizon Herald Ranks & 3 Hero Night-Watch Diaries + 4-Tier Sentinel Ranks
  const {
    ENDING_MORNING_LETTERS,
    getEndingConstellationView,
    DAWN_HORIZON_HERALD_RANKS,
    getDawnHorizonHeraldRank,
  } = await import('../dist/dream-story.js');
  for (const eid of ['dawn', 'tender', 'lanterns']) {
    assert.ok(ENDING_MORNING_LETTERS[eid].startsWith('破晓晨信：'));
  }
  const endingViewLocked = getEndingConstellationView({ discoveredEndings: [] });
  assert.equal(endingViewLocked.length, 3);
  assert.ok(endingViewLocked.every(e => e.morningLetter === ''));
  const endingViewSeen = getEndingConstellationView({ discoveredEndings: ['dawn', 'tender', 'lanterns'] });
  assert.ok(endingViewSeen.every(e => e.morningLetter.startsWith('破晓晨信：')));
  assert.equal(DAWN_HORIZON_HERALD_RANKS.length, 4);
  assert.equal(getDawnHorizonHeraldRank({ discoveredEndings: 0, completedChapters: 1, festivalCompleted: 0 }), DAWN_HORIZON_HERALD_RANKS[3]);
  assert.equal(getDawnHorizonHeraldRank({ discoveredEndings: 1, completedChapters: 4, festivalCompleted: 0 }), DAWN_HORIZON_HERALD_RANKS[2]);
  assert.equal(getDawnHorizonHeraldRank({ discoveredEndings: 2, completedChapters: 6, festivalCompleted: 2 }), DAWN_HORIZON_HERALD_RANKS[1]);
  assert.equal(getDawnHorizonHeraldRank({ discoveredEndings: 3, completedChapters: 6, festivalCompleted: 10 }), DAWN_HORIZON_HERALD_RANKS[0]);

  const {
    HERO_NIGHT_WATCH_DIARIES,
    getHeroNightWatchDiary,
    NIGHT_WATCH_SENTINEL_RANKS,
    getNightWatchSentinelRank,
  } = await import('../dist/content.js');
  for (const hid of ['bone', 'witch', 'rogue']) {
    const vigil = getHeroNightWatchDiary(hid, { stats: { wins: 0 }, achievements: [] });
    const dawn = getHeroNightWatchDiary(hid, { stats: { wins: 1 }, achievements: ['win'] });
    assert.ok(vigil.startsWith('守夜手记 · ') && dawn.startsWith('守夜手记 · '));
    assert.notEqual(vigil, dawn);
    assert.equal(vigil, HERO_NIGHT_WATCH_DIARIES[hid].vigil);
    assert.equal(dawn, HERO_NIGHT_WATCH_DIARIES[hid].dawn);
  }
  assert.equal(NIGHT_WATCH_SENTINEL_RANKS.length, 4);
  assert.equal(getNightWatchSentinelRank({ unlockedHeroes: 1, runs: 0, wins: 0, bosses: 0 }), NIGHT_WATCH_SENTINEL_RANKS[3]);
  assert.equal(getNightWatchSentinelRank({ unlockedHeroes: 1, runs: 2, wins: 0, bosses: 0 }), NIGHT_WATCH_SENTINEL_RANKS[2]);
  assert.equal(getNightWatchSentinelRank({ unlockedHeroes: 2, runs: 3, wins: 0, bosses: 1 }), NIGHT_WATCH_SENTINEL_RANKS[1]);
  assert.equal(getNightWatchSentinelRank({ unlockedHeroes: 3, runs: 6, wins: 1, bosses: 2 }), NIGHT_WATCH_SENTINEL_RANKS[0]);
});

test('v113.0.0 edition upgrades Ashi/Shiguang/Nine-Mew regalia, trail-signposts & Alpha-Centauri/Pulsar wonders, semaphore/shrine bells, wind-vortex & frenzy triumph crown, and chapter reunion tea notes + astral wonder field notes', async () => {
  // 1. Characters: Ashi everyday lapel/notebook regalia + Shiguang collar ribbon brooch & pocket bell + Nine-Mew thruster bells & tail wings
  const rAshi113 = createMockRenderer();
  draw3DAshi(rAshi113, {
    body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.35, phase: 0.6, rise: 0, fall: 0, landing: 0, satchelAngle: -0.1 },
    dress: { coat: '#3d6f9d' },
    outfit: 'everyday',
    hat: 'none',
    opacity: 1,
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rAshi113.stack.depth, 0);
  assert.ok(
    rAshi113.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2 &&
    rAshi113.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rAshi113.calls.filter(c => c.meshName === 'star3d' && c.color === '#ffe8a2').length >= 2,
    'Everyday Ashi should mount a lapel postal chime bell/lunar clasp and pocket-notebook pen finial wings/bookmark star'
  );

  const rShi113 = createMockRenderer();
  draw3DShiguang(rShi113, {
    soul: { x: 250, y: 410, vx: 22, vy: -6, scale: 1, alpha: 1, pose: 'follow', layer: 'world' },
    game: { energy: 90, player: { x: 210, y: 450 }, lanterns: [], options: {} },
    time: 1.7,
    reducedMotion: false,
    joyful: true,
  });
  assert.equal(rShi113.stack.depth, 0);
  assert.ok(
    rShi113.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rShi113.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6d8') &&
    rShi113.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3,
    'Shiguang should mount a collar ribbon chime brooch and a dangling Dawn-Stamp side-pocket bell'
  );

  const rPet113 = createMockRenderer();
  draw3DStarMewPet(rPet113, { royal: false, celebrating: false, time: 1.6, reducedMotion: false });
  assert.equal(rPet113.stack.depth, 0);
  assert.equal(rPet113.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rPet113.calls.filter(c => c.meshName === 'head').length, 0);
  assert.ok(
    rPet113.calls.filter(c => c.meshName === 'bellDome' && c.color === '#9ef6ff').length >= 2 &&
    rPet113.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2 &&
    rPet113.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2 &&
    rPet113.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4be'),
    'Nine-Mew Astronaut Cat Pet should mount twin jetpack nozzle chime bells/lunar collars and tail-tip seraph winglets/star charm'
  );

  // 2. Scene Wonders: Trail-Signpost Eave Bells/Lantern Star-Drop + Alpha Centauri & Millisecond Pulsar Coronas
  const rSign113 = createMockRenderer();
  draw3DTrailSignposts(rSign113, {
    camera: 0,
    viewWidth: 960,
    body: { x: 240 },
    level: {
      theme: { light: '#ffe49e' },
      platforms: [{ kind: 'ground', x: 0, y: 560, w: 600, h: 60 }],
      signs: [{ x: 240, text: '雾港站台' }],
    },
  }, 1.6, false);
  assert.equal(rSign113.stack.depth, 0);
  assert.ok(
    rSign113.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rSign113.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4c4'),
    'Chapter wooden trail signposts should mount twin gable-eave chime bells and a lantern bottom star-drop'
  );

  const rSpace113 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace113, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace113.stack.depth, 0);
  assert.equal(rSpace113.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace113.shadows.length, 0);
  assert.ok(
    rSpace113.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffe8b8') &&
    rSpace113.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffb894') &&
    rSpace113.calls.some(c => c.meshName === 'bellDome' && c.color === '#9ef6ff') &&
    rSpace113.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffd898'),
    'Alpha Centauri and Binary Millisecond Pulsar should render Lagrange/magnetosphere chime coronas and K-giant tidal rings'
  );

  // 3. Interactive Props: Pressure-Plate Corner Lunar Clasps & Semaphore Mast Wings/Star + Astral Shrine Base Guardian Bells
  const rPlate113 = createMockRenderer();
  draw3DPlateAndSemaphore(
    rPlate113,
    { id: 'p0', x: 180, y: 520, w: 72 },
    {
      mode: 'story',
      chapterIndex: 0,
      plateState: new Map([['p0', true]]),
      lanterns: [{ lit: true }],
      stationSignal: { amount: 1 },
      level: { barriers: [{ plateId: 'p0', x: 320, y: 420, w: 24, h: 100 }] },
      options: {},
    }
  );
  assert.equal(rPlate113.stack.depth, 0);
  assert.ok(
    rPlate113.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 4 &&
    rPlate113.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 6 &&
    rPlate113.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8a2'),
    'Pressure plates and Ch.1 railway semaphore should render 4 corner lunar rivet clasps, mast crossarm wings, and finial crown star'
  );

  const rShrine113 = createMockRenderer();
  draw3DAstralShrine(rShrine113, { id: 1, x: 40, y: -30, r: 44, kind: 'radiance', charge: 0.5 }, 1.5, false);
  assert.equal(rShrine113.stack.depth, 0);
  assert.equal(rShrine113.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(
    rShrine113.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 5 &&
    rShrine113.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 5,
    'Astral Shrine pedestal base should mount 4 cardinal guardian bells and lunar seals with zero gem/head primitives'
  );

  // 4. Procedural Animation: Updraft Wind-Current Zephyr Bells/Star-Motes & Frenzy Overhead Solar Triumph Crown
  const rWind113 = createMockRenderer();
  draw3DWindCurrents(rWind113, {
    camera: 0,
    viewWidth: 960,
    level: {
      theme: { spirit: '#a2ead9', light: '#ffe5a2' },
      winds: [{ x: 180, y: 260, w: 160, h: 260, dx: 0, dy: -220 }],
    },
  }, 1.8, false);
  assert.equal(rWind113.stack.depth, 0);
  assert.ok(
    rWind113.calls.filter(c => c.meshName === 'bellDome' && c.color === '#dffef2').length >= 4 &&
    rWind113.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff6d8').length >= 4,
    'Ascending wind vortex rings should carry twin orbiting zephyr chime bells and trailing breeze star-motes'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rFrenzy = createMockRenderer();
  const frenzyArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 1.0,
    combo: 14,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(frenzyArena, { renderer: rFrenzy });
  frenzyArena.render();
  assert.equal(rFrenzy.stack.depth, 0);
  assert.equal(rFrenzy.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rFrenzy.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rFrenzy.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe278') &&
    rFrenzy.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd452') &&
    rFrenzy.calls.filter(c => c.meshName === 'wing' && c.color === '#fff8e6').length >= 2,
    'Frenzy/High-Combo overdrive should render an overhead Solar Triumph Crown with astrolabe disc, crown bell, and seraph wings'
  );
  frenzyArena.destroy();

  // 5. Rich Story Lore: 6 Chapter Reunion Tea Notes + 4-Tier Tea Host Ranks & 4 Astral Wonder Field Notes + 4-Tier Cosmic Cartographer Ranks
  const {
    CHAPTER_REUNION_TEA_NOTES,
    getChapterReunionTeaNote,
    REUNION_TEA_HOST_RANKS,
    getReunionTeaHostRank,
  } = await import('../dist/dream-story.js');
  assert.equal(CHAPTER_REUNION_TEA_NOTES.length, 6);
  for (let idx = 0; idx < 6; idx++) {
    assert.equal(getChapterReunionTeaNote(idx, { chapters: Array.from({ length: 6 }, () => ({ completed: false })) }), '');
    const unlockedTea = getChapterReunionTeaNote(idx, { chapters: Array.from({ length: 6 }, () => ({ completed: true })) });
    assert.ok(unlockedTea.startsWith('重逢茶话：'));
  }
  assert.equal(REUNION_TEA_HOST_RANKS.length, 4);
  assert.equal(getReunionTeaHostRank({ completedChapters: 0, unlockedBonds: 1, festivalCompleted: 0 }), REUNION_TEA_HOST_RANKS[3]);
  assert.equal(getReunionTeaHostRank({ completedChapters: 2, unlockedBonds: 3, festivalCompleted: 0 }), REUNION_TEA_HOST_RANKS[2]);
  assert.equal(getReunionTeaHostRank({ completedChapters: 4, unlockedBonds: 4, festivalCompleted: 2 }), REUNION_TEA_HOST_RANKS[1]);
  assert.equal(getReunionTeaHostRank({ completedChapters: 6, unlockedBonds: 6, festivalCompleted: 10 }), REUNION_TEA_HOST_RANKS[0]);

  const {
    ASTRAL_WONDER_FIELD_NOTES,
    getAstralWonderFieldNote,
    COSMIC_CARTOGRAPHER_RANKS,
    getCosmicCartographerRank,
  } = await import('../dist/content.js');
  for (const wid of ['frenzy', 'radiance', 'wealth', 'meteor_pod']) {
    const note = getAstralWonderFieldNote(wid);
    assert.ok(note.startsWith('勘星手记：'));
    assert.equal(note, ASTRAL_WONDER_FIELD_NOTES[wid]);
  }
  assert.equal(COSMIC_CARTOGRAPHER_RANKS.length, 4);
  assert.equal(getCosmicCartographerRank({ runs: 0, bestTime: 0, unlockedChronicles: 0, wins: 0 }), COSMIC_CARTOGRAPHER_RANKS[3]);
  assert.equal(getCosmicCartographerRank({ runs: 1, bestTime: 65, unlockedChronicles: 1, wins: 0 }), COSMIC_CARTOGRAPHER_RANKS[2]);
  assert.equal(getCosmicCartographerRank({ runs: 5, bestTime: 190, unlockedChronicles: 3, wins: 0 }), COSMIC_CARTOGRAPHER_RANKS[1]);
  assert.equal(getCosmicCartographerRank({ runs: 8, bestTime: 300, unlockedChronicles: 5, wins: 1 }), COSMIC_CARTOGRAPHER_RANKS[0]);
});

test('v114.0.0 edition upgrades 10 festival hosts & Boss stages 2-3, Ch.1 Night Express & Antennae galaxies, memory/meteor-pod satellite bells, spirit-tether & lightning-pillar sparks, and 12 lantern postscripts + 3 boss redemption epilogues', async () => {
  // 1. Characters: 10 Festival Hosts Coat-Hem Bells & Welcome Seal + Stage 2 & Stage 3 Bosses (completing 3/3 Boss Stages)
  const rFestHost = createMockRenderer();
  draw3DFestivalNPC(rFestHost, {
    festivalId: 'midautumn',
    x: 280,
    y: 520,
    lookX: 0.4,
    near: true,
    dress: { coat: '#4c5c88', trim: '#f5dca2', scarf: '#e69f5c' },
    theme: { light: '#ffe6a2' },
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rFestHost.stack.depth, 0);
  assert.ok(
    rFestHost.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rFestHost.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2 &&
    rFestHost.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd874') &&
    rFestHost.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe6a2'),
    'Festival Host NPCs should mount twin coat-hem chime bells/lunar clasps and a near-greeting pedestal disc & welcome bell'
  );

  const rBoss2 = createMockRenderer();
  draw3DArenaEnemy(rBoss2, { id: 98, type: 'boss', boss: true, stage: 2, x: 0, y: 0, r: 30, slow: 0, hitFlash: 0, telegraph: 0 }, 1.5, false, 0);
  assert.equal(rBoss2.stack.depth, 0);
  assert.equal(rBoss2.calls.filter(c => c.meshName === 'head').length, 1);
  assert.equal(rBoss2.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rBoss2.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
    rBoss2.calls.filter(c => c.meshName === 'wing' && c.color === '#ffeab8').length >= 2,
    'Stage 2 Corrupt Knight Boss should mount pauldron war-standard chime bells and epaulet wings while keeping head === 1'
  );

  const rBoss3 = createMockRenderer();
  draw3DArenaEnemy(rBoss3, { id: 99, type: 'boss', boss: true, stage: 3, x: 0, y: 0, r: 34, slow: 0, hitFlash: 0, telegraph: 0 }, 1.5, false, 0);
  assert.equal(rBoss3.stack.depth, 0);
  assert.equal(rBoss3.calls.filter(c => c.meshName === 'head').length, 1);
  assert.equal(rBoss3.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rBoss3.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 5 &&
    rBoss3.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a2').length >= 5,
    'Stage 3 Eternal Bone King Boss should mount 5 royal crown-spire chime bells and lunar crown seals while keeping head === 1'
  );

  // 2. Scene Wonders: Ch.1 Night Express Locomotive Whistle Bell/Caboose Star + NGC 4038/4039 Antennae Galaxies Chime Coronas
  const rArch0 = createMockRenderer();
  draw3DChapterArchitecture(
    rArch0,
    { mode: 'story', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rArch0.stack.depth, 0);
  assert.ok(
    rArch0.calls.some(c => c.meshName === 'lowSphere' && c.color === '#fff4c4') &&
    rArch0.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4') &&
    rArch0.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rArch0.calls.some(c => c.meshName === 'star3d' && c.color === '#ffb894'),
    'Ch.1 Night Express train should render a brass locomotive headlight, chimney lunar crown, whistle bell, and caboose tail-star'
  );

  const rSpace114 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace114, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace114.stack.depth, 0);
  assert.equal(rSpace114.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace114.shadows.length, 0);
  assert.ok(
    rSpace114.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffb8e2').length >= 2 &&
    rSpace114.calls.some(c => c.meshName === 'thinTorus' && c.color === '#9ed8ff'),
    'Antennae Starburst Galaxies (NGC 4038/4039) should render twin galactic-core starburst chime coronas and a merger shock ring'
  );

  // 3. Interactive Props: Memory Envelope Orbiting Courier Bells + Meteor Pod 4 Satellite Gift-Ribbon Bells
  const rMem114 = createMockRenderer();
  draw3DMemory(rMem114, { x: 260, y: 480 }, 1, { isFirstTicket: () => false, isGreenhouseSeed: () => false, level: DREAM_LEVELS[0], options: {} }, 1.5);
  assert.equal(rMem114.stack.depth, 0);
  assert.ok(
    rMem114.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2,
    'Floating parchment memory envelopes should carry miniature courier chime bells on both orbiting star-motes'
  );

  const rPod114 = createMockRenderer();
  draw3DMeteorPod(rPod114, { id: 2, x: -90, y: 50, flash: 0.2 }, 1.8, false);
  assert.equal(rPod114.stack.depth, 0);
  assert.equal(rPod114.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rPod114.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rPod114.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 5,
    'Ribboned Meteor Gift Pods should mount miniature chime bells on all 4 orbiting star-satellites with zero gem/head primitives'
  );

  // 4. Procedural Animation: Spirit-Tether Star-Knot Bells/Winglets + Skyward Lightning Pillar Thunder-Runes & Spiraling Sparks
  const rTether114 = createMockRenderer();
  draw3DSpiritTether(rTether114, { rig: { openingWorld: { x: 220, y: 480 } } }, { x: 310, y: 420, alpha: 1, layer: 'world' }, '#9ef5e2', 1.8, false);
  assert.equal(rTether114.stack.depth, 0);
  assert.ok(
    rTether114.calls.filter(c => c.meshName === 'bellDome' && c.color === '#dffef2').length >= 3 &&
    rTether114.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 6,
    'Spirit-tether star-knots should glide with soul-pulse chime bells and twin breeze winglets'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rArc114 = createMockRenderer();
  const arcArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [],
    arcs: [{ ax: 0, ay: 0, bx: 45, by: 20, offset: 4, life: 0.25 }],
    rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arcArena, { renderer: rArc114 });
  arcArena.render();
  assert.equal(rArc114.stack.depth, 0);
  assert.equal(rArc114.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArc114.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rArc114.calls.some(c => c.meshName === 'thinTorus' && c.color === '#7ee8ff') &&
    rArc114.calls.filter(c => c.meshName === 'star3d' && c.color === '#e8fbff').length >= 4,
    'Skyward lightning pillars should render counter-rotating ground thunder-runes and 4 spiraling spark satellites'
  );
  arcArena.destroy();

  // 5. Rich Story Lore: 12 Puzzle Lantern Postscripts + 4-Tier Poet Ranks & 3 Boss Stage Redemption Epilogues + 4-Tier Redeemer Ranks
  const {
    PUZZLE_LANTERN_POSTSCRIPTS,
    getSolvedRiddleArchive,
    LANTERN_KEEPER_POET_RANKS,
    getLanternKeeperPoetRank,
  } = await import('../dist/dream-story.js');
  assert.equal(Object.keys(PUZZLE_LANTERN_POSTSCRIPTS).length, 12);
  const unsolvedRiddles = getSolvedRiddleArchive({ riddles: {} });
  assert.equal(unsolvedRiddles.length, 12);
  assert.ok(unsolvedRiddles.every(r => r.postscript === ''));
  const allSolvedMap = Object.fromEntries(Object.keys(PUZZLE_LANTERN_POSTSCRIPTS).map(k => [k, { solved: true }]));
  const solvedRiddles = getSolvedRiddleArchive({ riddles: allSolvedMap });
  assert.ok(solvedRiddles.every(r => r.postscript.startsWith('灯笺回音：')));
  assert.equal(LANTERN_KEEPER_POET_RANKS.length, 4);
  assert.equal(getLanternKeeperPoetRank({ solvedRiddles: 0, completedChapters: 0, memories: 0 }), LANTERN_KEEPER_POET_RANKS[3]);
  assert.equal(getLanternKeeperPoetRank({ solvedRiddles: 4, completedChapters: 2, memories: 6 }), LANTERN_KEEPER_POET_RANKS[2]);
  assert.equal(getLanternKeeperPoetRank({ solvedRiddles: 8, completedChapters: 5, memories: 12 }), LANTERN_KEEPER_POET_RANKS[1]);
  assert.equal(getLanternKeeperPoetRank({ solvedRiddles: 12, completedChapters: 6, memories: 18 }), LANTERN_KEEPER_POET_RANKS[0]);

  const {
    BOSS_STAGE_REDEMPTION_EPILOGUES,
    getBossStageRedemptionEpilogue,
    DAWN_REDEEMER_RANKS,
    getDawnRedeemerRank,
  } = await import('../dist/content.js');
  for (const st of [1, 2, 3]) {
    assert.equal(getBossStageRedemptionEpilogue(st, { stats: { bosses: 0, wins: 0 } }), '');
    const ep = getBossStageRedemptionEpilogue(st, { stats: { bosses: 1, wins: 0 } });
    assert.ok(ep.startsWith('赎星终章 · '));
    assert.equal(ep, BOSS_STAGE_REDEMPTION_EPILOGUES[st]);
  }
  assert.equal(DAWN_REDEEMER_RANKS.length, 4);
  assert.equal(getDawnRedeemerRank({ bosses: 0, wins: 0, kills: 20 }), DAWN_REDEEMER_RANKS[3]);
  assert.equal(getDawnRedeemerRank({ bosses: 1, wins: 0, kills: 160 }), DAWN_REDEEMER_RANKS[2]);
  assert.equal(getDawnRedeemerRank({ bosses: 2, wins: 0, kills: 400 }), DAWN_REDEEMER_RANKS[1]);
  assert.equal(getDawnRedeemerRank({ bosses: 3, wins: 1, kills: 900 }), DAWN_REDEEMER_RANKS[0]);
});

test('v115.0.0 edition upgrades Ashi lantern/scarf & 5 regular enemies, Ch.6 Dawn Post-Office trolley & Wolf-Rayet wind bubble, festival-gift & meteor-pod lid bells, checkpoint twin fireflies & shockwave rune halos, and 6 stamp origin vignettes + 4 synergy awakening chronicles', async () => {
  // 1. Characters: Ashi Rucksack Lantern Guard Wings/Bell + Festive Scarf-Tip Bell & All 5 Regular Enemy Archetypes
  const rAshiEveryday = createMockRenderer();
  draw3DAshi(rAshiEveryday, {
    body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.35, phase: 0.6, rise: 0, fall: 0, landing: 0, satchelAngle: -0.1 },
    dress: { coat: '#3d6f9d' },
    outfit: 'everyday',
    hat: 'none',
    opacity: 1,
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rAshiEveryday.stack.depth, 0);
  assert.ok(
    rAshiEveryday.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rAshiEveryday.calls.filter(c => c.meshName === 'star3d' && c.color === '#ffe8a2').length >= 3,
    'Everyday Ashi should mount rucksack brass travel-lantern guard winglets, pendant bell, and dangling star-drop'
  );

  const rAshiFestive = createMockRenderer();
  draw3DAshi(rAshiFestive, {
    body: { x: 240, y: 496, w: 28, h: 64, facing: 1 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.35, phase: 0.6, rise: 0, fall: 0, landing: 0, scarfLift: 2, scarfWave: 1.5 },
    dress: { coat: '#4c5c88', trim: '#f5dca2', scarf: '#e69f5c' },
    outfit: 'midautumn',
    hat: 'none',
    opacity: 1,
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rAshiFestive.stack.depth, 0);
  assert.ok(
    rAshiFestive.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4') &&
    rAshiFestive.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2,
    'Festive Ashi flowing scarf tip should mount a tassel chime bell and lunar clasp'
  );

  const expectedHeads = { ghost: 1, bat: 0, slime: 1, mage: 2, charger: 1 };
  for (const kind of ['ghost', 'bat', 'slime', 'mage', 'charger']) {
    const rEnemy = createMockRenderer();
    draw3DArenaEnemy(rEnemy, { id: 12, kind, type: kind, x: 20, y: 0, r: 15, slow: 0, hitFlash: 0, telegraph: 0 }, 1.5, false, 0);
    assert.equal(rEnemy.stack.depth, 0);
    assert.equal(rEnemy.calls.filter(c => c.meshName === 'head').length, expectedHeads[kind]);
    assert.equal(rEnemy.calls.filter(c => c.meshName === 'gem').length, 0);
    if (kind === 'ghost') {
      assert.ok(rEnemy.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8a2'));
    } else {
      assert.ok(rEnemy.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b'));
    }
  }

  // 2. Scene Wonders: Ch.6 Dawn Post-Office Bicycle/Trolley Regalia + Wolf-Rayet Wind Bubble Bow-Shock & Polar Ribbons
  const rArch5 = createMockRenderer();
  draw3DChapterArchitecture(
    rArch5,
    { mode: 'story', chapterIndex: 5, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[5], lanterns: [{ lit: true }], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rArch5.stack.depth, 0);
  assert.ok(
    rArch5.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4c4') &&
    rArch5.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rArch5.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe898') &&
    rArch5.calls.some(c => c.meshName === 'twistedRibbon' && c.color === '#ffd89a'),
    'Ch.6 Dawn Post-Office should render bicycle headlamp star/rear basket bell and overhead trolley Dawn-Sun star/silk ribbon'
  );

  const rSpace115 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace115, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace115.stack.depth, 0);
  assert.equal(rSpace115.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace115.shadows.length, 0);
  assert.ok(
    rSpace115.calls.some(c => c.meshName === 'thinTorus' && c.color === '#aef8ff') &&
    rSpace115.calls.filter(c => c.meshName === 'twistedRibbon' && c.color === '#d8c2ff').length >= 2,
    'Wolf-Rayet Stellar Wind Bubble should render an equatorial bow-shock ring and twin polar ionization streamers'
  );

  // 3. Interactive Props: 10 Festival Gifts Satellite Bells/Lunar Seals + Meteor Pod 4 Lid-Corner Bells & Star-Studs
  const rGift115 = createMockRenderer();
  draw3DFestivalGift(rGift115, { x: 260, y: 480 }, 0, { festivalId: 'christmas', level: DREAM_LEVELS[0], options: {} }, 1.5);
  assert.equal(rGift115.stack.depth, 0);
  assert.ok(
    rGift115.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rGift115.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2,
    'Seasonal Festival collectible gifts should mount miniature chime bells and lunar seals on both orbiting star-motes'
  );

  const rPod115 = createMockRenderer();
  draw3DMeteorPod(rPod115, { id: 3, x: -60, y: 40, flash: 0 }, 1.8, false);
  assert.equal(rPod115.stack.depth, 0);
  assert.equal(rPod115.calls.filter(c => c.meshName === 'head').length, 0);
  assert.equal(rPod115.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.ok(
    rPod115.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd452').length >= 4 &&
    rPod115.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 4,
    'Meteor Gift Pods should mount 4 golden lid-corner chime bells and corner star-studs with zero gem/head primitives'
  );

  // 4. Procedural Animation: Active Birdhouse Twin Blessing Fireflies + Shockwave Inner Rune Halo & Crown-Peak Stars
  const rCp115 = createMockRenderer();
  draw3DCheckpoint(rCp115, { x: 320, y: 500 }, { checkpoint: { x: 320 }, level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rCp115.stack.depth, 0);
  assert.ok(
    rCp115.calls.some(c => c.meshName === 'star3d' && c.color === '#b8fae2') &&
    rCp115.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8a2') &&
    rCp115.calls.filter(c => c.meshName === 'bellDome' && c.color === '#dffef2').length >= 2,
    'Active Birdhouse Waystones should orbit twin counter-rotating blessing fireflies with chime bells and lunar trails'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rRing115 = createMockRenderer();
  const ringArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 3,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [], shots: [], enemyShots: [], arcs: [],
    rings: [{ x: 10, y: 0, r: 42, life: 0.5, color: '#ffe680' }],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(ringArena, { renderer: rRing115 });
  ringArena.render();
  assert.equal(rRing115.stack.depth, 0);
  assert.equal(rRing115.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rRing115.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rRing115.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#fff4c8') &&
    rRing115.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 4,
    'Expanding shockwave rings should render an inner counter-spinning rune halo and crown-peak starburst motes'
  );
  ringArena.destroy();

  // 5. Rich Story Lore: 6 Stamp Origin Vignettes + 4-Tier Postmark Historian Ranks & 4 Synergy Awakening Chronicles + 4-Tier Maestro Ranks
  const {
    STAMP_ORIGIN_VIGNETTES,
    getStampOriginVignette,
    POSTMARK_HISTORIAN_RANKS,
    getPostmarkHistorianRank,
  } = await import('../dist/dream-story.js');
  for (const sid of ['first', 'gentle', 'pages', 'constellation', 'letters', 'tomorrow']) {
    const vig = getStampOriginVignette(sid);
    assert.ok(vig.startsWith('盖戳往事：'));
    assert.equal(vig, STAMP_ORIGIN_VIGNETTES[sid]);
  }
  assert.equal(POSTMARK_HISTORIAN_RANKS.length, 4);
  assert.equal(getPostmarkHistorianRank({ earnedStamps: 0, completedChapters: 0, festivalCompleted: 0 }), POSTMARK_HISTORIAN_RANKS[3]);
  assert.equal(getPostmarkHistorianRank({ earnedStamps: 2, completedChapters: 2, festivalCompleted: 0 }), POSTMARK_HISTORIAN_RANKS[2]);
  assert.equal(getPostmarkHistorianRank({ earnedStamps: 4, completedChapters: 4, festivalCompleted: 2 }), POSTMARK_HISTORIAN_RANKS[1]);
  assert.equal(getPostmarkHistorianRank({ earnedStamps: 6, completedChapters: 6, festivalCompleted: 10 }), POSTMARK_HISTORIAN_RANKS[0]);

  const {
    SYNERGY_AWAKENING_CHRONICLES,
    getSynergyAwakeningChronicle,
    SUPERWEAPON_MAESTRO_RANKS,
    getSuperweaponMaestroRank,
  } = await import('../dist/content.js');
  for (const synId of ['soul-ring', 'thunder', 'bone-storm', 'frost-nova']) {
    const ch = getSynergyAwakeningChronicle(synId);
    assert.ok(ch.startsWith('觉醒纪事：'));
    assert.equal(ch, SYNERGY_AWAKENING_CHRONICLES[synId]);
  }
  assert.equal(SUPERWEAPON_MAESTRO_RANKS.length, 4);
  assert.equal(getSuperweaponMaestroRank({ maxLevel: 1, wins: 0, bosses: 0, metaTotalLevels: 0 }), SUPERWEAPON_MAESTRO_RANKS[3]);
  assert.equal(getSuperweaponMaestroRank({ maxLevel: 6, wins: 0, bosses: 0, metaTotalLevels: 2 }), SUPERWEAPON_MAESTRO_RANKS[2]);
  assert.equal(getSuperweaponMaestroRank({ maxLevel: 10, wins: 0, bosses: 2, metaTotalLevels: 5 }), SUPERWEAPON_MAESTRO_RANKS[1]);
  assert.equal(getSuperweaponMaestroRank({ maxLevel: 14, wins: 1, bosses: 3, metaTotalLevels: 10 }), SUPERWEAPON_MAESTRO_RANKS[0]);
});

test('v116.0.0 edition upgrades Moss-Cat/3-Hero brooches & hem bells, Ch.2/4/5 architectures & Einstein-ring quasar, lost-case chest & strawberry hearts, cap-diorama note bells & evolved frost aurora crown, and 4 choice aftermaths + 8 achievement coronation toasts', async () => {
  // 1. Characters: Moss-Cat Clover-Collar Clasp & Ankle Bells + All 3/3 Chibi Heroes Brooch Cradle/Bell & Hem Bells
  const rCat116 = createMockRenderer();
  draw3DCompanionCat(rCat116, { x: 220, y: 500, time: 1.5, happy: true, attention: 0.8 }, 1, 0);
  assert.equal(rCat116.stack.depth, 0);
  assert.ok(
    rCat116.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4') &&
    rCat116.calls.filter(c => c.meshName === 'bellDome' && c.color === '#aef5d8').length >= 2 &&
    rCat116.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 3,
    'Moss-Cat should mount a clover-collar lunar clasp and twin front-ankle clover chime bells with star-studs'
  );

  for (const variant of ['bone', 'witch', 'rogue']) {
    const rHero116 = createMockRenderer();
    draw3DSurvivorHero(rHero116, {
      variant,
      boneColor: '#fff7eb',
      time: 1.5,
      walking: true,
      facing: 1,
      dashing: false,
      opacity: 1,
      headingYaw: 0,
      attackPulse: 0.2,
      hurtPulse: 0,
      celebrate: 0,
      reducedMotion: false,
    });
    assert.equal(rHero116.stack.depth, 0);
    assert.equal(rHero116.calls.filter(c => c.meshName === 'head').length, 1);
    assert.equal(rHero116.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.ok(
      rHero116.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4') &&
      rHero116.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd452').length >= 2,
      `Hero ${variant} should mount a chest-brooch lunar cradle/bell and twin pleated-hem chime bells`
    );
  }

  // 2. Scene Wonders: Ch.2/4/5 Foreground Landmarks (completing 6/6 Chapters) + Gravitational Einstein-Ring Lensing Quasar
  for (const [chIdx, bellCol] of [[1, '#f6d588'], [3, '#f5d284'], [4, '#f6d588']]) {
    const rArch = createMockRenderer();
    draw3DChapterArchitecture(
      rArch,
      { mode: 'story', chapterIndex: chIdx, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[chIdx], lanterns: [{ lit: true }], hazards: [], options: {} },
      1.8,
      { left: 0, width: 1600, camDist: 760 }
    );
    assert.equal(rArch.stack.depth, 0);
    assert.ok(rArch.calls.some(c => c.meshName === 'bellDome' && c.color === bellCol));
  }

  const rSpace116 = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace116, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace116.stack.depth, 0);
  assert.equal(rSpace116.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.equal(rSpace116.shadows.length, 0);
  assert.ok(
    rSpace116.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe8a8') &&
    rSpace116.calls.filter(c => c.meshName === 'bellDome' && c.color === '#aef8ff').length >= 2,
    'Gravitational Einstein-Ring Lensing Quasar should render an outer photon-ring halo and twin lensed chime coronas'
  );

  // 3. Interactive Props: Lost-and-Found Relic Chest Keyhole/Clue Bells + Strawberry Heart Rose-Gold Sanctuary Halo & Cherub Bells
  const rLost116 = createMockRenderer();
  draw3DStoryTableauxAccents(rLost116, {
    lostCase: {
      getView: () => ({
        visible: true,
        available: true,
        phase: 'open',
        opened: true,
        solvedVariants: [0, 1],
        box: { x: 340, y: 520 },
      }),
    },
  }, 1.6, false);
  assert.equal(rLost116.stack.depth, 0);
  assert.ok(
    rLost116.calls.some(c => c.meshName === 'bellDome' && c.color === '#f5d284') &&
    rLost116.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rLost116.calls.filter(c => c.meshName === 'star3d' && c.color === '#ffe898').length >= 2,
    'Open Lost-and-Found chest should mount a brass keyhole bell and floating clue-card chime bells with corner stars'
  );

  // 4. Procedural Animation: Cap-Diorama Ascending Note Bells/Clasps + Strawberry Hearts & Evolved Frost Boreal Aurora Crown
  const rCap116 = createMockRenderer();
  draw3DCapDiorama(rCap116, { motif: 'station', color: '#a2ead9', accent: '#ffe6a2' }, 1.0, 1.6, false);
  assert.equal(rCap116.stack.depth, 0);
  assert.ok(
    rCap116.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 4 &&
    rCap116.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 3,
    'Open 3D Cap-Theatre music-box dioramas should spiral 3 ascending note chime bells and lunar clasps'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rFrostHeart = createMockRenderer();
  const fhArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 8,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['frost']),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [],
    hearts: [{ x: 30, y: -15 }],
    shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(fhArena, { renderer: rFrostHeart });
  fhArena.render();
  assert.equal(rFrostHeart.stack.depth, 0);
  assert.equal(rFrostHeart.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rFrostHeart.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rFrostHeart.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ff9ec4') &&
    rFrostHeart.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffb8d2').length >= 2 &&
    rFrostHeart.calls.some(c => c.meshName === 'bellDome' && c.color === '#bff8ff') &&
    rFrostHeart.calls.filter(c => c.meshName === 'ringedDisc' && c.color === '#bff8ff').length >= 6,
    'Strawberry hearts and Evolved Frost superweapon should render rose-gold halos/cherub bells and boreal aurora crown/snowflake discs'
  );
  fhArena.destroy();

  // 5. Rich Story Lore: 4 Choice Morning Aftermaths + 4-Tier Correspondent Ranks & 8 Achievement Coronation Toasts + 4-Tier Laureate Ranks
  const {
    CHOICE_MORNING_AFTERMATH_NOTES,
    getStoryChoiceAftermath,
    HEART_CORRESPONDENT_RANKS,
    getHeartCorrespondentRank,
  } = await import('../dist/dream-story.js');
  for (const [k, opt] of [['letter', 'send'], ['letter', 'keep'], ['clock', 'release'], ['clock', 'hold']]) {
    const note = getStoryChoiceAftermath(k, opt);
    assert.ok(note.startsWith('回信余响：'));
    assert.equal(note, CHOICE_MORNING_AFTERMATH_NOTES[`${k}:${opt}`]);
  }
  assert.equal(HEART_CORRESPONDENT_RANKS.length, 4);
  assert.equal(getHeartCorrespondentRank({ repliedChoices: 0, discoveredEndings: 0, memories: 0 }), HEART_CORRESPONDENT_RANKS[3]);
  assert.equal(getHeartCorrespondentRank({ repliedChoices: 1, discoveredEndings: 0, memories: 4 }), HEART_CORRESPONDENT_RANKS[2]);
  assert.equal(getHeartCorrespondentRank({ repliedChoices: 2, discoveredEndings: 1, memories: 12 }), HEART_CORRESPONDENT_RANKS[1]);
  assert.equal(getHeartCorrespondentRank({ repliedChoices: 2, discoveredEndings: 3, memories: 18 }), HEART_CORRESPONDENT_RANKS[0]);

  const {
    ACHIEVEMENT_CORONATION_TOASTS,
    getAchievementCoronationToast,
    STAR_LAUREATE_HALL_RANKS,
    getStarLaureateHallRank,
  } = await import('../dist/content.js');
  for (const aid of ['first_run', 'kill100', 'kill1000', 'boss1', 'level10', 'survive180', 'win', 'allheroes']) {
    const toastNote = getAchievementCoronationToast(aid);
    assert.ok(toastNote.startsWith('授勋贺词：'));
    assert.equal(toastNote, ACHIEVEMENT_CORONATION_TOASTS[aid]);
  }
  assert.equal(STAR_LAUREATE_HALL_RANKS.length, 4);
  assert.equal(getStarLaureateHallRank({ achievementsCount: 0, wins: 0, bestScore: 0 }), STAR_LAUREATE_HALL_RANKS[3]);
  assert.equal(getStarLaureateHallRank({ achievementsCount: 2, wins: 0, bestScore: 1600 }), STAR_LAUREATE_HALL_RANKS[2]);
  assert.equal(getStarLaureateHallRank({ achievementsCount: 5, wins: 1, bestScore: 5000 }), STAR_LAUREATE_HALL_RANKS[1]);
  assert.equal(getStarLaureateHallRank({ achievementsCount: 8, wins: 2, bestScore: 12000 }), STAR_LAUREATE_HALL_RANKS[0]);
});

test('v117.0.0 characters, props, scenes, animations & lore: Shiguang cuffs/ticket aura, Hero cuff bells/weapon halos, Festival sky-lanterns, Protoplanetary/SNR space wonders, Poem-lantern tassels, Pendulum stasis bells, Nine-Mew star-paw & Bone-Storm crown, and Return-Visit / Starforge lore', async () => {
  // 1. Characters: Shiguang wrist-cuff bells/clasps & ticket aura + All 3 Heroes cuff bells & signature weapon halos
  const rShiguang = createMockRenderer();
  draw3DShiguang(rShiguang, {
    soul: { x: 220, y: 360, vx: 24, vy: -8, scale: 1, alpha: 1, layer: 'world' },
    game: { energy: 85, firstTicket: { phase: 'held' }, level: DREAM_LEVELS[0] },
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rShiguang.stack.depth, 0);
  assert.ok(
    rShiguang.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rShiguang.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2 &&
    rShiguang.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a2') &&
    rShiguang.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe69c'),
    'Shiguang should wear twin wrist-cuff bells/clasps and project a rotating golden aura disc + lunar seal around the held train ticket'
  );

  for (const [cid, haloMesh, haloColor] of [
    ['bone', 'ringedDisc', '#ffe484'],
    ['witch', 'ringedDisc', '#9ef8e2'],
    ['rogue', 'thinTorus', '#9ef6ff'],
  ]) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, {
      variant: cid,
      walking: true,
      facing: 1,
      attackPulse: 0.4,
      time: 1.8,
      reducedMotion: false,
    });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(
      rHero.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
      rHero.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 2 &&
      rHero.calls.some(c => c.meshName === haloMesh && c.color === haloColor),
      `Hero ${cid} should feature twin puffy-cuff bells/star-studs and signature weapon halo (${haloMesh} ${haloColor})`
    );
  }

  // 2. Scenes: Festival Sky-Lantern crown clasp/star & wish-bell + Protoplanetary Hill-sphere corona & SNR shock-front ring
  const rFest = createMockRenderer();
  draw3DChapterArchitecture(
    rFest,
    { mode: 'festival', chapterIndex: 0, camera: 0, viewWidth: 1600, level: DREAM_LEVELS[0], lanterns: [], hazards: [], options: {} },
    1.8,
    { left: 0, width: 1600, camDist: 760 }
  );
  assert.equal(rFest.stack.depth, 0);
  assert.ok(
    rFest.calls.some(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4') &&
    rFest.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4c4') &&
    rFest.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588'),
    'Festival corridor ascending sky-lanterns should feature crown lunar clasps, crown stars, and wish-bell pendants'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#9ef6ff') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#e8fbff') &&
    rSpace.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ff9ec4'),
    'Protoplanetary disc and SNR pulsar-wind shell should render Hill-sphere chime coronas and outer synchrotron shock-front rings'
  );

  // 3. Props & Procedural Animation: Poem-Lantern tassel wings/star, Pendulum stasis bells/crystals, Nine-Mew star-paw & Bone-Storm crown
  const rLantern = createMockRenderer();
  draw3DLantern(rLantern, { x: 280, y: 420, lit: true }, 0, { level: DREAM_LEVELS[0], options: {} }, 1.6);
  assert.equal(rLantern.stack.depth, 0);
  assert.ok(
    rLantern.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2 &&
    rLantern.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe898'),
    'Lit 3D chapter poem-lanterns should display twin silk-tassel guard wings and a bottom tassel star-drop'
  );

  const rPend = createMockRenderer();
  draw3DHazard(rPend, { kind: 'pendulum', x: 300, y: 260, px: 320, py: 380, r: 22, angle: 0.2, frozen: 0.8 }, 1.5, false);
  assert.equal(rPend.stack.depth, 0);
  assert.ok(
    rPend.calls.filter(c => c.meshName === 'bellDome' && c.color === '#bff8ff').length >= 2 &&
    rPend.calls.filter(c => c.meshName === 'star3d' && c.color === '#e6fcff').length >= 2,
    'Frozen skull pendulums should orbit twin stasis chime bells and counter-spinning ice-crystal stars'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rBonePaw = createMockRenderer();
  const bpArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.2,
    level: 9,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(['bone']),
    shrines: [], pods: [],
    petShots: [{ x: 24, y: -12, vx: 140, vy: 25 }],
    enemies: [], gems: [], hearts: [],
    shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(bpArena, { renderer: rBonePaw });
  bpArena.render();
  assert.equal(rBonePaw.stack.depth, 0);
  assert.equal(rBonePaw.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rBonePaw.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rBonePaw.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffd86b') &&
    rBonePaw.calls.filter(c => c.meshName === 'lowSphere' && c.color === '#ffb8d2').length >= 3 &&
    rBonePaw.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd452') &&
    rBonePaw.calls.filter(c => c.meshName === 'ringedDisc' && c.color === '#ffe898').length >= 6,
    'Nine-Mew star-paw shots and Evolved Bone Storm should render paw halos/toe-bean motes and a golden crown-bell + 6 vortex discs'
  );
  bpArena.destroy();

  // 4. Rich Story Lore: 6 Chapter Return-Visit Notes + 4-Tier Homecoming Ranks & 5 Workshop Craft Chronicles + 4-Tier Starforge Ranks
  const {
    CHAPTER_RETURN_VISIT_NOTES,
    getChapterReturnVisitNote,
    HOMECOMING_WANDERER_RANKS,
    getHomecomingWandererRank,
  } = await import('../dist/dream-story.js');
  assert.equal(CHAPTER_RETURN_VISIT_NOTES.length, 6);
  assert.equal(getChapterReturnVisitNote(0, { chapters: [{ completed: false }] }), '');
  for (let i = 0; i < 6; i++) {
    const chapters = Array.from({ length: 6 }, (_, idx) => ({ completed: idx === i }));
    const rvNote = getChapterReturnVisitNote(i, { chapters });
    assert.ok(rvNote.startsWith('重访小记：'));
    assert.equal(rvNote, CHAPTER_RETURN_VISIT_NOTES[i]);
  }
  assert.equal(HOMECOMING_WANDERER_RANKS.length, 4);
  assert.equal(getHomecomingWandererRank({ completedChapters: 0, stars: 0, solvedLost: 0 }), HOMECOMING_WANDERER_RANKS[3]);
  assert.equal(getHomecomingWandererRank({ completedChapters: 2, stars: 4, solvedLost: 1 }), HOMECOMING_WANDERER_RANKS[2]);
  assert.equal(getHomecomingWandererRank({ completedChapters: 4, stars: 10, solvedLost: 4 }), HOMECOMING_WANDERER_RANKS[1]);
  assert.equal(getHomecomingWandererRank({ completedChapters: 6, stars: 18, solvedLost: 6 }), HOMECOMING_WANDERER_RANKS[0]);

  const {
    WORKSHOP_CRAFT_CHRONICLES,
    getWorkshopCraftChronicle,
    STARFORGE_GRANDMASTER_RANKS,
    getStarforgeGrandmasterRank,
  } = await import('../dist/content.js');
  for (const mid of ['damage', 'vitality', 'haste', 'magnet', 'luck']) {
    const craftNote = getWorkshopCraftChronicle(mid);
    assert.ok(craftNote.startsWith('匠造轶事：'));
    assert.equal(craftNote, WORKSHOP_CRAFT_CHRONICLES[mid]);
  }
  assert.equal(STARFORGE_GRANDMASTER_RANKS.length, 4);
  assert.equal(getStarforgeGrandmasterRank({ metaTotalLevels: 0, bones: 0, wins: 0 }), STARFORGE_GRANDMASTER_RANKS[3]);
  assert.equal(getStarforgeGrandmasterRank({ metaTotalLevels: 2, bones: 90, wins: 0 }), STARFORGE_GRANDMASTER_RANKS[2]);
  assert.equal(getStarforgeGrandmasterRank({ metaTotalLevels: 10, bones: 220, wins: 0 }), STARFORGE_GRANDMASTER_RANKS[1]);
  assert.equal(getStarforgeGrandmasterRank({ metaTotalLevels: 20, bones: 500, wins: 2 }), STARFORGE_GRANDMASTER_RANKS[0]);
});

test('v118.0.0 characters, props, scenes, animations & lore: Ashi cuff bells/boot stars, Nine-Mew ear clasps/collar bells, Sanctuary gate bells/ring, Helix/Blazar space wonders, Bomb fuse/stasis bells, 3-Hero shot halos, Velvet veil motes, Evolved Orbit/Lightning crowns, and Lost-Owner / Scriptorium lore', async () => {
  const { draw3DStarMewPet } = await import('../dist/arena-3d-stage.js');

  // 1. Characters: Ashi wrist-cuff bells/clasps & boot star-studs + Nine-Mew ear-tip clasps & collar fish-charm bells
  const rAshi = createMockRenderer();
  draw3DAshi(rAshi, {
    body: { x: 240, y: 420, face: 1 },
    presentation: { scaleY: 1, hop: 0, tilt: 0, grip: 0, clasp: 0 },
    motion: {
      speed: 0.5,
      phase: 0.8,
      rise: 0,
      fall: 0,
      landing: 0,
      hem: 0.2,
      satchelAngle: -0.1,
      scarfLift: 1,
      scarfWave: 0.4,
      legs: [{ foot: { x: -7, y: 0, angle: 0 } }, { foot: { x: 7, y: 0, angle: 0 } }],
    },
    faceView: { kind: 'neutral', blink: 1, lookX: 0, lookY: 0 },
    outfit: null,
    capScene: null,
    capOpen: 0,
    time: 1.4,
    reducedMotion: false,
  });
  assert.equal(rAshi.stack.depth, 0);
  assert.ok(
    rAshi.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 4 &&
    rAshi.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 4 &&
    rAshi.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 2,
    'Ashi should wear twin wrist-cuff bells/clasps and twin travel-boot tongue star-studs'
  );

  const rPet = createMockRenderer();
  draw3DStarMewPet(rPet, { royal: false, celebrating: false, time: 1.5, reducedMotion: false });
  assert.equal(rPet.stack.depth, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(
    rPet.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 4 &&
    rPet.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffb8d2').length >= 2 &&
    rPet.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 3,
    'Nine-Mew should feature twin ear-tip lunar clasps and twin spacesuit collar fish-charm bells/star-studs'
  );

  // 2. Scenes: Sanctuary Exit Gate sconce bells & threshold star-ring + Helix Nebula & Blazar Jet space wonders
  const rExit = createMockRenderer();
  draw3DExitPortal(rExit, {
    level: DREAM_LEVELS[0],
    exitReady: () => true,
    options: {},
  }, 1.8);
  assert.equal(rExit.stack.depth, 0);
  assert.ok(
    rExit.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3 &&
    rExit.calls.some(c => c.meshName === 'thinTorus' && c.color === '#b8fae6') &&
    rExit.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2,
    'Open Sanctuary Exit Gate should render brass pillar sconce bells, a coplanar threshold star-ring, and twin greeting bells'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffd6a2') &&
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#aefaff') &&
    rSpace.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe498') &&
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#7ce8ff'),
    'Helix Planetary Nebula and Blazar Jet should render cometary-knot chime coronas, photon-sphere Einstein rings, and counter-jet bells'
  );

  // 3. Props & Procedural Animation: Bomb fuse/stasis bells, Velvet Veil curtain-call motes, 3-Hero Shot Halos & Evolved Orbit/Lightning Crowns
  const rBombLive = createMockRenderer();
  draw3DHazard(rBombLive, { kind: 'bomb', px: 280, py: 320, r: 20, frozen: 0 }, 1.2, false);
  assert.equal(rBombLive.stack.depth, 0);
  assert.ok(
    rBombLive.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe878') &&
    rBombLive.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b'),
    'Live winged cartoon bombs should display a fuse-tip warning bell and spinning spark halo'
  );

  const rBombFrozen = createMockRenderer();
  draw3DHazard(rBombFrozen, { kind: 'bomb', px: 280, py: 320, r: 20, frozen: 0.9 }, 1.2, false);
  assert.equal(rBombFrozen.stack.depth, 0);
  assert.ok(
    rBombFrozen.calls.filter(c => c.meshName === 'bellDome' && c.color === '#bff8ff').length >= 4 &&
    rBombFrozen.calls.filter(c => c.meshName === 'star3d' && c.color === '#e6fcff').length >= 4,
    'Frozen winged cartoon bombs should orbit 4 stasis frost chime bells and ice-crystal stars'
  );

  const rVeil = createMockRenderer();
  draw3DVeil(rVeil, { x: 420, y: 200, w: 36, h: 160 }, { barrierOpen: () => true, level: DREAM_LEVELS[2] }, 1.6, false);
  assert.equal(rVeil.stack.depth, 0);
  assert.ok(
    rVeil.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rVeil.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 2,
    'Parted 3D velvet stage curtains should lift ascending curtain-call chime bells and lunar clasps'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  for (const [cid, shotMesh, shotCol] of [
    ['witch', 'ringedDisc', '#7ef5dc'],
    ['rogue', 'thinTorus', '#9ef6ff'],
    ['bone', 'ringedDisc', '#ffe484'],
  ]) {
    const rArena = createMockRenderer();
    const gameStub = {
      canvas: createMockEventCanvas(),
      state: 'playing',
      mode: 'daily',
      destroyed: false,
      reducedMotion: false,
      width: 1280,
      height: 720,
      dpr: 1,
      zoom: 1,
      time: 2.1,
      level: 9,
      fireTimer: 0.2,
      shake: 0,
      frenzyTimer: 0,
      combo: 0,
      characterId: cid,
      camera: { x: 0, y: 0 },
      input: { x: 1, y: 0 },
      player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
      stats: { maxHp: 100, pickup: 105 },
      upgrades: {},
      shieldCooldown: 0,
      evolutions: new Set(['orbit', 'lightning']),
      shrines: [], pods: [], petShots: [],
      enemies: [], gems: [], hearts: [],
      shots: [{ x: 35, y: -10, vx: 220, vy: 0, r: 6, angle: 0, crit: false }],
      enemyShots: [], arcs: [], rings: [],
      particles: [], labels: [],
      ctx: mock2d,
      drawFloor() {},
      update() {},
      render() {},
      destroy() { this.destroyed = true; },
    };
    attachArena3DStage(gameStub, { renderer: rArena });
    gameStub.render();
    assert.equal(rArena.stack.depth, 0);
    assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(
      rArena.calls.some(c => c.meshName === shotMesh && c.color === shotCol) &&
      rArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#9ef6ff') &&
      rArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffe880') &&
      rArena.calls.filter(c => c.meshName === 'ringedDisc' && c.color === '#9ef6ff').length >= 8,
      `Hero ${cid} shot halo (${shotMesh} ${shotCol}) and Evolved Orbit + Lightning crowns/discs should render cleanly`
    );
    gameStub.destroy();
  }

  // 4. Rich Story Lore: 6 Lost-Owner Thank-You Letters + 4-Tier Gratitude Ranks & 6 Chronicle Marginalia + 4-Tier Scriptorium Ranks
  const {
    LOST_OWNER_THANKYOU_LETTERS,
    getLostOwnerThankYouLetter,
    LOST_OWNER_GRATITUDE_RANKS,
    getLostOwnerGratitudeRank,
  } = await import('../dist/dream-story.js');
  for (const cid of [
    'lost-station-01',
    'lost-halloween-01',
    'lost-valentine-01',
    'lost-greenhouse-01',
    'lost-library-01',
    'lost-thanksgiving-01',
  ]) {
    assert.equal(getLostOwnerThankYouLetter(cid, 0), '');
    const ty = getLostOwnerThankYouLetter(cid, 1);
    assert.ok(ty.startsWith('失主回信：'));
    assert.equal(ty, LOST_OWNER_THANKYOU_LETTERS[cid]);
  }
  assert.equal(LOST_OWNER_GRATITUDE_RANKS.length, 4);
  assert.equal(getLostOwnerGratitudeRank({ solvedCases: 0, variants: 0, completedChapters: 0 }), LOST_OWNER_GRATITUDE_RANKS[3]);
  assert.equal(getLostOwnerGratitudeRank({ solvedCases: 1, variants: 2, completedChapters: 2 }), LOST_OWNER_GRATITUDE_RANKS[2]);
  assert.equal(getLostOwnerGratitudeRank({ solvedCases: 4, variants: 7, completedChapters: 4 }), LOST_OWNER_GRATITUDE_RANKS[1]);
  assert.equal(getLostOwnerGratitudeRank({ solvedCases: 6, variants: 12, completedChapters: 6 }), LOST_OWNER_GRATITUDE_RANKS[0]);

  const {
    CHRONICLE_KEEPER_MARGINALIA,
    getChronicleKeeperMarginalia,
    STAR_SCRIPTORIUM_RANKS,
    getStarScriptoriumRank,
  } = await import('../dist/content.js');
  for (const chId of [
    'first_awakening',
    'meteor_whisper',
    'shrine_resonance',
    'overlord_crown',
    'trinity_pact',
    'dawn_post_horizon',
  ]) {
    const mNote = getChronicleKeeperMarginalia(chId);
    assert.ok(mNote.startsWith('司书眉批：'));
    assert.equal(mNote, CHRONICLE_KEEPER_MARGINALIA[chId]);
  }
  assert.equal(STAR_SCRIPTORIUM_RANKS.length, 4);
  assert.equal(getStarScriptoriumRank({ unlockedChronicles: 1, runs: 0, wins: 0, bosses: 0 }), STAR_SCRIPTORIUM_RANKS[3]);
  assert.equal(getStarScriptoriumRank({ unlockedChronicles: 2, runs: 1, wins: 0, bosses: 0 }), STAR_SCRIPTORIUM_RANKS[2]);
  assert.equal(getStarScriptoriumRank({ unlockedChronicles: 4, runs: 3, wins: 0, bosses: 1 }), STAR_SCRIPTORIUM_RANKS[1]);
  assert.equal(getStarScriptoriumRank({ unlockedChronicles: 6, runs: 6, wins: 1, bosses: 2 }), STAR_SCRIPTORIUM_RANKS[0]);
});

test('v119.0.0 characters, props, scenes, animations & lore: Whale/Shiguang/3-Hero footwear & monocle, Borrowed-scene ring bells, Comet/Asteroid space wonders, Greenhouse pot bells/seed halo, Sanctuary Shield & Orbit Guardians, Cap-open portal bells, and Audience-Cheers / Peace-Epilogue lore', async () => {
  // 1. Characters: Blue-Page Whale pectoral bells & monocle aura + Shiguang shoe stars + 3 Heroes boot stars & cape-hem clasps
  const rWhale = createMockRenderer();
  draw3DStoryNPC(rWhale, { motif: 'whale', x: 320, y: 400, near: true, look: { x: 260 } }, 1.6, false);
  assert.equal(rWhale.stack.depth, 0);
  assert.ok(
    rWhale.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 5 &&
    rWhale.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 5 &&
    rWhale.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a8'),
    'Blue-Page Whale should wear twin pectoral-fin bells/clasps and a brass reading monocle aura disc'
  );

  const rShiguangShoe = createMockRenderer();
  draw3DShiguang(rShiguangShoe, {
    soul: { x: 220, y: 360, vx: 12, vy: 0, scale: 1, alpha: 1, layer: 'world' },
    game: { energy: 90, level: DREAM_LEVELS[0] },
    time: 1.4,
    reducedMotion: false,
  });
  assert.equal(rShiguangShoe.stack.depth, 0);
  assert.ok(
    rShiguangShoe.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 2,
    'Shiguang Mary-Jane shoes should feature twin strap star-studs'
  );

  for (const cid of ['bone', 'witch', 'rogue']) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, { variant: cid, walking: true, facing: 1, attackPulse: 0.2, time: 1.5, reducedMotion: false });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(
      rHero.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 4 &&
      rHero.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 3,
      `Hero ${cid} should feature boot-buckle star-studs and twin pleated cape-hem lunar clasps`
    );
  }

  // 2. Scenes & Props: Greenhouse pot bells/seed halo & Borrowed-Scene Supply Ring bells + Asteroid Moonlet & Twin-Tail Comet bells
  const rTab = createMockRenderer();
  draw3DStoryTableauxAccents(rTab, {
    level: DREAM_LEVELS[1],
    greenhousePlant: { stage: 0, phase: 'planted', pot: 'ticket' },
    capActivity: {
      getView: () => ({
        anchor: { x: 300, y: 460, r: 26, inRange: true },
        phase: 'active',
        active: true,
        routes: [],
        destinations: [],
        switches: [],
      }),
    },
  }, 1.8, false);
  assert.equal(rTab.stack.depth, 0);
  assert.ok(
    rTab.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 6 &&
    rTab.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a2') &&
    rTab.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#b8fae6'),
    'Greenhouse potting stand and active Borrowed-Scene supply ring should render pot/cardinal bells and golden/mint halo discs'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#bfe8ff') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#f0f8ff') &&
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#7ee8ff') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#e8fbff'),
    'Asteroid Dactyl mini-moonlets and Twin-Tail Ice Comets should render Hill-sphere and magnetic-reconnection chime bells & stars'
  );

  // 3. Procedural Animation: Ashi Open-Cap Portal dream bells/clasps + Sanctuary Shield disc/stars & Winged Star-Guardian waist halos/wingtip motes
  const rCapPortal = createMockRenderer();
  draw3DAshi(rCapPortal, {
    body: { x: 240, y: 420, face: 1 },
    presentation: { scaleY: 1, hop: 0, tilt: 0, grip: 0.8, clasp: 0.2 },
    motion: {
      speed: 0,
      phase: 0,
      rise: 0,
      fall: 0,
      landing: 0,
      hem: 0.2,
      satchelAngle: -0.1,
      scarfLift: 1,
      scarfWave: 0.2,
      legs: [{ foot: { x: -7, y: 0, angle: 0 } }, { foot: { x: 7, y: 0, angle: 0 } }],
    },
    faceView: { kind: 'joy', blink: 1, lookX: 0, lookY: -1 },
    outfit: null,
    capScene: null,
    capOpen: 1,
    time: 1.7,
    reducedMotion: false,
  });
  assert.equal(rCapPortal.stack.depth, 0);
  assert.ok(
    rCapPortal.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 7 &&
    rCapPortal.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 6,
    'Ashi open-cap imagination portal should spiral twin dream chime bells and lunar clasps alongside rising stars'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rShieldOrbit = createMockRenderer();
  const soArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.3,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: { shield: 1, orbit: 2 },
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [],
    shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(soArena, { renderer: rShieldOrbit });
  soArena.render();
  assert.equal(rShieldOrbit.stack.depth, 0);
  assert.equal(rShieldOrbit.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rShieldOrbit.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rShieldOrbit.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#8ce8ff') &&
    rShieldOrbit.calls.filter(c => c.meshName === 'star3d' && c.color === '#e8fbff').length >= 2 &&
    rShieldOrbit.calls.filter(c => c.meshName === 'thinTorus' && c.color === '#9ef6ff').length >= 2 &&
    rShieldOrbit.calls.filter(c => c.meshName === 'lowSphere' && c.color === '#fff4be').length >= 4,
    'Sanctuary Shield and Winged Star-Guardians should render astral discs, guardian stars, waist halos, and wingtip star-motes'
  );
  soArena.destroy();

  // 4. Rich Story Lore: 16 Borrowed-Scene Audience Cheers + 4-Tier Stage Laureate Ranks & 6 Enemy Peace Epilogues + 4-Tier Peacekeeper Ranks
  const {
    BORROWED_SCENE_AUDIENCE_CHEERS,
    getBorrowedSceneAudienceCheer,
    BORROWED_STAGE_LAUREATE_RANKS,
    getBorrowedStageLaureateRank,
  } = await import('../dist/dream-story.js');
  const all16Ids = [
    'story-0', 'story-1', 'story-2', 'story-3', 'story-4', 'story-5',
    'halloween', 'thanksgiving', 'christmas', 'newyear', 'spring',
    'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn',
  ];
  assert.equal(Object.keys(BORROWED_SCENE_AUDIENCE_CHEERS).length, 16);
  for (const sid of all16Ids) {
    assert.equal(getBorrowedSceneAudienceCheer(sid, false), '');
    const cheer = getBorrowedSceneAudienceCheer(sid, true);
    assert.ok(cheer.startsWith('台下喝彩：'));
    assert.equal(cheer, BORROWED_SCENE_AUDIENCE_CHEERS[sid]);
  }
  assert.equal(BORROWED_STAGE_LAUREATE_RANKS.length, 4);
  assert.equal(getBorrowedStageLaureateRank({ completedActivities: 0, activityVariants: 0, openedCaps: 0 }), BORROWED_STAGE_LAUREATE_RANKS[3]);
  assert.equal(getBorrowedStageLaureateRank({ completedActivities: 2, activityVariants: 4, openedCaps: 4 }), BORROWED_STAGE_LAUREATE_RANKS[2]);
  assert.equal(getBorrowedStageLaureateRank({ completedActivities: 8, activityVariants: 16, openedCaps: 10 }), BORROWED_STAGE_LAUREATE_RANKS[1]);
  assert.equal(getBorrowedStageLaureateRank({ completedActivities: 16, activityVariants: 32, openedCaps: 16 }), BORROWED_STAGE_LAUREATE_RANKS[0]);

  const {
    ENEMY_PEACE_EPILOGUES,
    getEnemyPeaceEpilogue,
    DAWN_PEACEKEEPER_RANKS,
    getDawnPeacekeeperRank,
  } = await import('../dist/content.js');
  for (const eid of ['ghost', 'bat', 'slime', 'mage', 'charger', 'boss']) {
    assert.equal(getEnemyPeaceEpilogue(eid, { stats: { wins: 0, kills: 10 } }), '');
    const peace = getEnemyPeaceEpilogue(eid, { stats: { wins: 1, kills: 120 } });
    assert.ok(peace.startsWith('破晓归宿：'));
    assert.equal(peace, ENEMY_PEACE_EPILOGUES[eid]);
  }
  assert.equal(DAWN_PEACEKEEPER_RANKS.length, 4);
  assert.equal(getDawnPeacekeeperRank({ kills: 0, wins: 0, bosses: 0 }), DAWN_PEACEKEEPER_RANKS[3]);
  assert.equal(getDawnPeacekeeperRank({ kills: 60, wins: 0, bosses: 0 }), DAWN_PEACEKEEPER_RANKS[2]);
  assert.equal(getDawnPeacekeeperRank({ kills: 260, wins: 0, bosses: 2 }), DAWN_PEACEKEEPER_RANKS[1]);
  assert.equal(getDawnPeacekeeperRank({ kills: 600, wins: 2, bosses: 4 }), DAWN_PEACEKEEPER_RANKS[0]);
});

test('v120.0.0 Jubilee Edition characters, props, scenes, animations & lore: Shiguang seed-crown/ribbon stars, 3-Hero back-regalia rings/bells, Moon-Mirror yoke bells, Butterfly/Pillars space wonders, Memory wax-seal aura/stars, Astral Shrine pylon stars, Ashi landing dew bells, Sonic Dash bells, and Festival-Tea / Jubilee Admiral lore', async () => {
  const { draw3DAstralShrine } = await import('../dist/arena-3d-stage.js');

  // 1. Characters: Shiguang held-seed crown star & hair-ribbon stars + All 3 Heroes back-regalia clasps/rings/bells
  const rSeedGirl = createMockRenderer();
  draw3DShiguang(rSeedGirl, {
    soul: { x: 220, y: 360, vx: 16, vy: -6, scale: 1, alpha: 1, layer: 'world' },
    game: { energy: 90, greenhousePlant: { phase: 'held' }, level: DREAM_LEVELS[1] },
    time: 1.6,
    reducedMotion: false,
  });
  assert.equal(rSeedGirl.stack.depth, 0);
  assert.ok(
    rSeedGirl.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 5 &&
    rSeedGirl.calls.some(c => c.meshName === 'crescent3d' && c.color === '#b8fae6'),
    'Shiguang holding the greenhouse seed should project a sprout-crown star, moss lunar seal, and twin hair-ribbon tail stars'
  );

  for (const [cid, backMesh, backCol] of [
    ['bone', 'thinTorus', '#ffe484'],
    ['witch', 'thinTorus', '#9ef8e2'],
    ['rogue', 'bellDome', '#ffd86b'],
  ]) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, { variant: cid, walking: true, facing: 1, attackPulse: 0.3, time: 1.5, reducedMotion: false });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.ok(
      rHero.calls.filter(c => c.meshName === 'crescent3d' && c.color === '#ffe8a4').length >= 5 &&
      rHero.calls.some(c => c.meshName === backMesh && c.color === backCol),
      `Hero ${cid} should feature twin back-ribbon lunar clasps and bespoke dorsal regalia (${backMesh} ${backCol})`
    );
  }

  // 2. Scenes & Props: Ch.3 Moon-Mirror yoke bells/ring & Memory Envelope wax-seal aura/corner stars + Butterfly Nebula, Pillars & Astral Shrine
  const rMoon = createMockRenderer();
  draw3DStoryTableauxAccents(rMoon, {
    level: DREAM_LEVELS[2],
    moonPlay: {
      getView: () => ({
        mirror: { x: 420, y: 340, angle: 0.5 },
        anchor: { y: 520 },
        illuminated: true,
        beam: [{ x: 420, y: 120 }, { x: 420, y: 340 }, { x: 580, y: 300 }],
        targets: [],
      }),
    },
  }, 1.5, false);
  assert.equal(rMoon.stack.depth, 0);
  assert.ok(
    rMoon.calls.some(c => c.meshName === 'thinTorus' && c.color === '#dcd0f8') &&
    rMoon.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2,
    'Ch.3 Borrowed-Moon floor mirror should display a pedestal starlight ring and twin crescent-harp yoke bells'
  );

  const rMem = createMockRenderer();
  draw3DMemory(rMem, { x: 320, y: 380 }, 1, { level: DREAM_LEVELS[3], options: {} }, 1.4);
  assert.equal(rMem.stack.depth, 0);
  assert.ok(
    rMem.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a8') &&
    rMem.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 4,
    'Standard 3D Memory Envelopes should render a rose-gold wax-seal aura disc and 4 gilded corner star-studs'
  );

  const rShrine = createMockRenderer();
  draw3DAstralShrine(rShrine, { id: 1, kind: 'frenzy', x: 0, y: 0, r: 44, charge: 0.5 }, 1.6, false);
  assert.equal(rShrine.stack.depth, 0);
  assert.equal(rShrine.calls.filter(c => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(
    rShrine.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a8') &&
    rShrine.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 4,
    'Astral Shrines should render a fluted-pillar crown halo disc and 4 obelisk apex star finials'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffb8e6') &&
    rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffd699') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4c8'),
    'Butterfly Bipolar Nebula and Pillars of Creation should render polar jet bells and protostar ionization halos/stars'
  );

  // 3. Procedural Animation: Ashi Landing Dew-Chime Bells + Hero Sonic Dash Slipstream Bells & Star-Burst
  const rLand = createMockRenderer();
  draw3DAshi(rLand, {
    body: { x: 240, y: 420, face: 1 },
    presentation: { scaleY: 0.94, hop: 0, tilt: 0, grip: 0, clasp: 0 },
    motion: {
      speed: 0.2,
      phase: 0.4,
      rise: 0,
      fall: 0,
      landing: 0.65,
      hem: 0.4,
      satchelAngle: -0.1,
      scarfLift: 1,
      scarfWave: 0.2,
      legs: [{ foot: { x: -7, y: 0, angle: 0 } }, { foot: { x: 7, y: 0, angle: 0 } }],
    },
    faceView: { kind: 'neutral', blink: 1, lookX: 0, lookY: 0 },
    outfit: null,
    capScene: null,
    capOpen: 0,
    time: 1.5,
    reducedMotion: false,
  });
  assert.equal(rLand.stack.depth, 0);
  assert.ok(
    rLand.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 10,
    'Ashi radial landing bloom should scatter 4 miniature dew-chime bells alongside clover puffs and stars'
  );

  const mock2d = {
    setTransform() {}, save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, drawImage() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 90 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const rDash = createMockRenderer();
  const dashArena = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    level: 5,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 1, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0.2, dashTime: 0.14, dashX: 1, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [],
    shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(dashArena, { renderer: rDash });
  dashArena.render();
  assert.equal(rDash.stack.depth, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rDash.calls.filter(c => c.meshName === 'head').length, 3);
  assert.ok(
    rDash.calls.filter(c => c.meshName === 'bellDome' && c.color === '#9ef6ff').length >= 2 &&
    rDash.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 13,
    'Hero sonic dash slipstream should emit twin cyan slipstream bells and a central golden star-burst while keeping exact 3 afterimage heads'
  );
  dashArena.destroy();

  // 4. Rich Story Lore: 10 Festival Host Tea Invitations + 4-Tier Jubilee Voyager Ranks & Mode/Shrine Lore + 4-Tier Jubilee Admiral Ranks
  const {
    FESTIVAL_HOST_TEA_INVITATIONS,
    getFestivalHostTeaInvitation,
    JUBILEE_DAWN_VOYAGER_RANKS,
    getJubileeDawnVoyagerRank,
  } = await import('../dist/dream-story.js');
  const festIds = ['halloween', 'thanksgiving', 'christmas', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn'];
  assert.equal(Object.keys(FESTIVAL_HOST_TEA_INVITATIONS).length, 10);
  for (const fid of festIds) {
    assert.equal(getFestivalHostTeaInvitation(fid, false), '');
    const inv = getFestivalHostTeaInvitation(fid, true);
    assert.ok(inv.startsWith('岁友邀约：'));
    assert.equal(inv, FESTIVAL_HOST_TEA_INVITATIONS[fid]);
  }
  assert.equal(JUBILEE_DAWN_VOYAGER_RANKS.length, 4);
  assert.equal(getJubileeDawnVoyagerRank({ completedChapters: 0, festivalCompleted: 0, solvedLost: 0, completedActivities: 0 }), JUBILEE_DAWN_VOYAGER_RANKS[3]);
  assert.equal(getJubileeDawnVoyagerRank({ completedChapters: 2, festivalCompleted: 1, solvedLost: 1, completedActivities: 2 }), JUBILEE_DAWN_VOYAGER_RANKS[2]);
  assert.equal(getJubileeDawnVoyagerRank({ completedChapters: 5, festivalCompleted: 6, solvedLost: 3, completedActivities: 9 }), JUBILEE_DAWN_VOYAGER_RANKS[1]);
  assert.equal(getJubileeDawnVoyagerRank({ completedChapters: 6, festivalCompleted: 10, solvedLost: 6, completedActivities: 16 }), JUBILEE_DAWN_VOYAGER_RANKS[0]);

  const {
    MODE_JUBILEE_EPIGRAPHS,
    getModeJubileeEpigraph,
    SHRINE_BLESSING_INSCRIPTIONS,
    getShrineBlessingInscription,
    JUBILEE_STAR_ADMIRAL_RANKS,
    getJubileeStarAdmiralRank,
  } = await import('../dist/content.js');
  for (const mId of ['standard', 'endless', 'daily']) {
    const ep = getModeJubileeEpigraph(mId);
    assert.ok(ep.startsWith('百廿航志：'));
    assert.equal(ep, MODE_JUBILEE_EPIGRAPHS[mId]);
  }
  for (const sKind of ['frenzy', 'radiance', 'wealth']) {
    const ins = getShrineBlessingInscription(sKind);
    assert.ok(ins.startsWith('圣坛铭文：'));
    assert.equal(ins, SHRINE_BLESSING_INSCRIPTIONS[sKind]);
  }
  assert.equal(JUBILEE_STAR_ADMIRAL_RANKS.length, 4);
  assert.equal(getJubileeStarAdmiralRank({ achievementsCount: 0, unlockedHeroes: 1, metaTotalLevels: 0, wins: 0 }), JUBILEE_STAR_ADMIRAL_RANKS[3]);
  assert.equal(getJubileeStarAdmiralRank({ achievementsCount: 2, unlockedHeroes: 2, metaTotalLevels: 2, wins: 0 }), JUBILEE_STAR_ADMIRAL_RANKS[2]);
  assert.equal(getJubileeStarAdmiralRank({ achievementsCount: 5, unlockedHeroes: 2, metaTotalLevels: 11, wins: 1 }), JUBILEE_STAR_ADMIRAL_RANKS[1]);
  assert.equal(getJubileeStarAdmiralRank({ achievementsCount: 8, unlockedHeroes: 3, metaTotalLevels: 20, wins: 2 }), JUBILEE_STAR_ADMIRAL_RANKS[0]);
});

test('v121.0.0 upgrades Ashi Starlight crown & hair-clips, 3-Hero bespoke headgear, stage & Pleiades/Hourglass wonders, checkpoint & XP crystals, traveler & buff animations, and Wardrobe Seamstress & 18-Upgrade Constellation lore', async () => {
  const { draw3DPlatform, draw3DCheckpoint, draw3DStoryTableauxAccents } = await import('../dist/dream-3d-stage.js');

  // 1. Characters: Ashi Starlight crown ring/side bells, hair-clip winglets & ahoge star + 3-Hero bespoke headgear regalia
  const rAshi = createMockRenderer();
  draw3DAshi(rAshi, {
    body: { x: 160, y: 340 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.2, phase: 0.5, rise: 0, fall: 0, landing: 0 },
    outfit: 'starlight',
    interaction: { soulBond: true, nearFriend: true },
    time: 2.1,
    reducedMotion: false,
  });
  assert.equal(rAshi.stack.depth, 0);
  assert.ok(
    rAshi.calls.some(c => c.meshName === 'thinTorus' && c.color === '#9ef6ff') &&
    rAshi.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
    rAshi.calls.filter(c => c.meshName === 'wing' && c.color === '#fff6de').length >= 2 &&
    rAshi.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe8a2'),
    'Ashi Starlight crown should emit cyan crown ring & twin side bells plus temple hair-clip winglets and ahoge tip star'
  );

  for (const [variant, meshName, color] of [
    ['witch', 'ringedDisc', '#9ef8e2'],
    ['rogue', 'crescent3d', '#ffe8a4'],
    ['bone', 'ringedDisc', '#ffe89c'],
  ]) {
    const rHero = createMockRenderer();
    draw3DSurvivorHero(rHero, { x: 0, y: 0, variant, time: 1.6, moving: true, dashing: false });
    assert.equal(rHero.stack.depth, 0);
    assert.equal(rHero.calls.filter(c => c.meshName === 'head').length, 1);
    assert.equal(rHero.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.ok(
      rHero.calls.some(c => c.meshName === meshName && c.color === color),
      `Hero ${variant} headgear should emit ${meshName} (${color})`
    );
  }

  // 2. Scenes: Velvet Moving Stage apron disc & corner bells/stars + Pleiades (pick 20) & Hourglass Nebula (pick 21) wonders
  const rStage = createMockRenderer();
  draw3DPlatform(rStage, { x: 100, y: 380, w: 140, h: 18, kind: 'stage' }, { camera: 0, viewWidth: 960, options: { reducedMotion: false }, level: { theme: {} } }, 1.8);
  assert.equal(rStage.stack.depth, 0);
  assert.ok(
    rStage.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a8') &&
    rStage.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 2 &&
    rStage.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 2,
    'Velvet stage platform should emit apron footlight disc and twin corner tassel bells/stars'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'thinTorus' && c.color === '#9edfff') &&
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#cfefff') &&
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffe8b8') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#b8fff2'),
    'Cosmic space props should emit Pleiades sapphire outer ring & companion bell plus Hourglass Nebula polar-eye bells & stars'
  );

  // 3. Props & Procedural Animations: Birdhouse Checkpoint perch bell/star & sanctuary ring + Borrowed-Scene Traveler wake ring/bells + XP Crystals & Tactical Buffs
  const rCp = createMockRenderer();
  draw3DCheckpoint(rCp, { x: 240, y: 360 }, { checkpoint: { x: 240 }, options: { reducedMotion: false }, level: { theme: { light: '#f2cf8d' } } }, 1.5);
  assert.equal(rCp.stack.depth, 0);
  assert.ok(
    rCp.calls.some(c => c.meshName === 'bellDome' && c.color === '#f6d588') &&
    rCp.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4be') &&
    rCp.calls.some(c => c.meshName === 'thinTorus' && c.color === '#b8fae6'),
    'Active Birdhouse Checkpoint should emit perch-tip welcome chime bell/star and base sanctuary star-ring'
  );

  const rTab = createMockRenderer();
  draw3DStoryTableauxAccents(rTab, {
    capActivity: {
      getView() {
        return {
          phase: 'active',
          active: true,
          anchor: { x: 300, y: 360, r: 24, inRange: true },
          traveler: { visible: true, x: 340, y: 330, angle: 0.18 },
          switches: [],
          destinations: [],
        };
      },
    },
  }, 2.2, false);
  assert.equal(rTab.stack.depth, 0);
  assert.ok(
    rTab.calls.some(c => c.meshName === 'thinTorus' && c.color === '#b8fae6') &&
    rTab.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2,
    'Borrowed-Scene Traveler should emit wake star-ring and twin bow-wake chime bells'
  );

  const rArena = createMockRenderer();
  const mock2d = {
    save() {}, restore() {}, clearRect() {}, fillRect() {}, strokeRect() {}, roundRect() {}, drawImage() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, fill() {}, stroke() {}, clip() {},
    translate() {}, rotate() {}, scale() {}, setTransform() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 20 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const arenaGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'daily',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.3,
    level: 6,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    aegisCharges: 2,
    xpBoostTimer: 1.2,
    characterId: 'witch',
    camera: { x: 0, y: 0 },
    input: { x: 0, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 0, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [],
    gems: [
      { x: 24, y: 12, rare: false },
      { x: -28, y: 16, rare: true },
    ],
    hearts: [],
    shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {},
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arenaGame, { renderer: rArena });
  arenaGame.render();
  assert.equal(rArena.stack.depth, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6d8') &&
    rArena.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe898') &&
    rArena.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffd86b') &&
    rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#b8ffdf') &&
    rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#ffe898'),
    'XP Star-Crystals and Tactical Aegis/Magnet buffs should emit crown stars, coplanar rings, and chime bells with zero square/gem meshes'
  );
  arenaGame.destroy();

  // 4. Rich Story Lore: 12 Wardrobe Seamstress Notes + 4-Tier Atelier Ranks & 18 Upgrade Constellation Notes + 4-Tier Weaver Ranks
  const {
    WARDROBE_SEAMSTRESS_NOTES,
    getWardrobeSeamstressNote,
    STARLIGHT_ATELIER_RANKS,
    getStarlightAtelierRank,
  } = await import('../dist/dream-story.js');
  const outfitIds = ['auto', 'halloween', 'thanksgiving', 'christmas', 'newyear', 'spring', 'lantern', 'valentine', 'dragonboat', 'qixi', 'midautumn', 'starlight'];
  assert.equal(Object.keys(WARDROBE_SEAMSTRESS_NOTES).length, 12);
  for (const oid of outfitIds) {
    const note = getWardrobeSeamstressNote(oid);
    assert.ok(note.startsWith('裁衣手记：'));
    assert.equal(note, WARDROBE_SEAMSTRESS_NOTES[oid]);
  }
  assert.equal(STARLIGHT_ATELIER_RANKS.length, 4);
  assert.equal(getStarlightAtelierRank({ outfitCount: 0, hasStarlight: false, completedChapters: 0 }), STARLIGHT_ATELIER_RANKS[3]);
  assert.equal(getStarlightAtelierRank({ outfitCount: 1, hasStarlight: false, completedChapters: 1 }), STARLIGHT_ATELIER_RANKS[2]);
  assert.equal(getStarlightAtelierRank({ outfitCount: 6, hasStarlight: false, completedChapters: 3 }), STARLIGHT_ATELIER_RANKS[1]);
  assert.equal(getStarlightAtelierRank({ outfitCount: 10, hasStarlight: true, completedChapters: 6 }), STARLIGHT_ATELIER_RANKS[0]);

  const {
    UPGRADES,
    UPGRADE_CONSTELLATION_NOTES,
    getUpgradeConstellationNote,
    CONSTELLATION_WEAVER_RANKS,
    getConstellationWeaverRank,
  } = await import('../dist/content.js');
  assert.equal(Object.keys(UPGRADE_CONSTELLATION_NOTES).length, 18);
  assert.equal(UPGRADES.length, 18);
  for (const up of UPGRADES) {
    const uNote = getUpgradeConstellationNote(up.id);
    assert.ok(uNote.startsWith('星辰秘注：'), `Missing constellation note for ${up.id}`);
    assert.equal(uNote, UPGRADE_CONSTELLATION_NOTES[up.id]);
  }
  assert.equal(CONSTELLATION_WEAVER_RANKS.length, 4);
  assert.equal(getConstellationWeaverRank({ maxLevel: 1, wins: 0, runs: 0, achievementsCount: 0 }), CONSTELLATION_WEAVER_RANKS[3]);
  assert.equal(getConstellationWeaverRank({ maxLevel: 4, wins: 0, runs: 1, achievementsCount: 1 }), CONSTELLATION_WEAVER_RANKS[2]);
  assert.equal(getConstellationWeaverRank({ maxLevel: 9, wins: 0, runs: 3, achievementsCount: 3 }), CONSTELLATION_WEAVER_RANKS[1]);
  assert.equal(getConstellationWeaverRank({ maxLevel: 14, wins: 2, runs: 8, achievementsCount: 7 }), CONSTELLATION_WEAVER_RANKS[0]);
});

test('v123.0.0 wires official Tougaigu emblem logo suite across HTML/shell/manifest and upgrades NPCs, Star-Mew, book-bridges, M104/M13, lanterns, pods, animations & Lantern/Weekday lore', async () => {
  // 1. Official Project Logo Suite & Multi-Surface Wiring
  const faviconSvg = fs.readFileSync(new URL('../dist/favicon.svg', import.meta.url), 'utf8');
  const logoSvg = fs.readFileSync(new URL('../dist/assets/tougaigu-logo.svg', import.meta.url), 'utf8');
  const ogSvg = fs.readFileSync(new URL('../dist/assets/tougaigu-og-card.svg', import.meta.url), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(new URL('../dist/manifest.webmanifest', import.meta.url), 'utf8'));
  const shellJs = fs.readFileSync(new URL('../dist/game-shell.js', import.meta.url), 'utf8');
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const dreamHtml = fs.readFileSync(new URL('../dist/dream.html', import.meta.url), 'utf8');

  assert.match(faviconSvg, /aria-label="头盖骨 TOUGAIGU"/);
  assert.match(logoSvg, /头盖骨/);
  assert.match(logoSvg, /TOUGAIGU/);
  assert.match(ogSvg, /TOUGAIGU UNIVERSE/);
  assert.equal(manifest.start_url, './index.html');
  assert.ok(manifest.icons.some(i => i.src === './assets/tougaigu-logo.svg'));
  assert.match(shellJs, /class="shell-brand"[\s\S]*tougaigu-logo\.svg/);
  assert.equal(indexHtml, survivorHtml);
  for (const html of [indexHtml, dreamHtml]) {
    assert.match(html, /href="\.\/favicon\.svg"/);
    assert.match(html, /rel="apple-touch-icon"\s+href="\.\/assets\/tougaigu-logo\.svg"/);
    assert.match(html, /rel="manifest"\s+href="\.\/manifest\.webmanifest"/);
    assert.match(html, /property="og:image"\s+content="\.\/assets\/tougaigu-og-card\.svg"/);
    assert.match(html, /src="\.\/assets\/tougaigu-logo\.svg"/);
  }

  // 2. Characters & Procedural Animations: Moth/Keeper NPCs, Ashi Feather-Talisman, Spirit Tether, Star-Mew Pet, Pod, M104/M13 & Ankh/Frenzy
  const { draw3DStoryNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DPlatform, draw3DLantern, draw3DSpiritTether } = await import('../dist/dream-3d-stage.js');
  const { draw3DMeteorPod, draw3DStarMewPet } = await import('../dist/arena-3d-stage.js');

  const rMoth = createMockRenderer();
  draw3DStoryNPC(rMoth, { motif: 'moth', x: 200, y: 360, near: true, capOpen: true, chapterIndex: 2, prop: 'theatre-ticket' }, 1.8, false);
  assert.equal(rMoth.stack.depth, 0);
  assert.ok(
    rMoth.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2 &&
    rMoth.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4be'),
    'Moth Usher NPC should emit twin wingtip bells and cap crown star'
  );

  const rKeeper = createMockRenderer();
  draw3DStoryNPC(rKeeper, { motif: 'keeper', x: 260, y: 360, near: true, talking: true, prop: 'greenhouse-can' }, 1.8, false);
  assert.equal(rKeeper.stack.depth, 0);
  assert.ok(
    rKeeper.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe8a4') &&
    rKeeper.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6dc') &&
    rKeeper.calls.filter(c => c.meshName === 'star3d' && c.color === '#ffe8a2').length >= 2,
    'Mr. Gui NPC should emit pocket-watch chime-ring/star and twin shoulder cape-clasp stars'
  );

  const rAshi = createMockRenderer();
  draw3DAshi(rAshi, {
    body: { x: 180, y: 340 },
    presentation: { scaleY: 1, hop: 0 },
    motion: { speed: 0.1, phase: 0.3, rise: 0, fall: 0, landing: 0 },
    featherCharges: 2,
    time: 1.9,
    reducedMotion: false,
  });
  assert.equal(rAshi.stack.depth, 0);
  assert.ok(
    rAshi.calls.filter(c => c.meshName === 'bellDome' && c.color === '#b8fae6').length >= 2 &&
    rAshi.calls.filter(c => c.meshName === 'star3d' && c.color === '#e8fff8').length >= 2,
    'Ashi Feather-Talisman aura should emit twin emerald wind-chime bells & stars'
  );

  const rBook = createMockRenderer();
  draw3DPlatform(rBook, { x: 120, y: 360, w: 96, h: 16, kind: 'book' }, { camera: 0, viewWidth: 960, chapterIndex: 3, options: { reducedMotion: false }, level: { theme: {} } }, 1.6);
  assert.equal(rBook.stack.depth, 0);
  assert.ok(
    rBook.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe8a8') &&
    rBook.calls.filter(c => c.meshName === 'bellDome' && c.color === '#f6d588').length >= 3,
    'Gilded book-bridge platform should emit spine star-ring and twin corner bells'
  );

  const rLamp = createMockRenderer();
  draw3DLantern(rLamp, { x: 300, y: 280, lit: true }, 0, { options: { reducedMotion: false }, level: { theme: { light: '#f7d794', spirit: '#a2ead9' } } }, 1.5);
  assert.equal(rLamp.stack.depth, 0);
  assert.ok(
    rLamp.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffe8a4') &&
    rLamp.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2,
    'Poem-lantern should emit cornice halo-ring and twin eaves chime bells'
  );

  const rTether = createMockRenderer();
  draw3DSpiritTether(rTether, { rig: { openingWorld: { x: 200, y: 320 } } }, { x: 290, y: 260, alpha: 1, layer: 'outside' }, '#9ef6e4', 2.0, false);
  assert.equal(rTether.stack.depth, 0);
  assert.ok(
    rTether.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffd0e2') &&
    rTether.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6dc'),
    'Spirit Tether should emit central rose-mint resonance star-ring and crown star'
  );

  const rPet = createMockRenderer();
  draw3DStarMewPet(rPet, { royal: true, celebrating: true, time: 1.7, reducedMotion: false });
  assert.equal(rPet.stack.depth, 0);
  assert.equal(rPet.calls.filter(c => c.meshName === 'head' || c.meshName === 'gem').length, 0);
  assert.ok(
    rPet.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe89c') &&
    rPet.calls.filter(c => c.meshName === 'star3d' && c.color === '#fff4be').length >= 4,
    'Nine-Mew Pet should emit visor collar halo-disc and paw-pad star charms with zero head/gem meshes'
  );

  const rPod = createMockRenderer();
  draw3DMeteorPod(rPod, { id: 2, x: 20, y: -15, flash: 0 }, 1.8, false);
  assert.equal(rPod.stack.depth, 0);
  assert.equal(rPod.calls.filter(c => c.meshName === 'head' || c.meshName === 'gem').length, 0);
  assert.ok(
    rPod.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#9ef6ff') &&
    rPod.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffe8a4').length >= 2,
    'Meteor Gift Pod should emit cyan crown halo-disc and twin bow chime bells'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffe8c2') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#9ef6ff'),
    'Cosmic props should emit Sombrero M104 polar halo bells and M13 blue-straggler companion stars'
  );

  const rArena = createMockRenderer();
  const mock2d = {
    save() {}, restore() {}, clearRect() {}, fillRect() {}, strokeRect() {}, roundRect() {}, drawImage() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, fill() {}, stroke() {}, clip() {},
    translate() {}, rotate() {}, scale() {}, setTransform() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 20 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const arenaGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.5,
    level: 7,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 1.0,
    hasReviveAnkh: true,
    combo: 12,
    characterId: 'bone',
    camera: { x: 0, y: 0 },
    input: { x: 0, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 0, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [],
    shots: [], enemyShots: [], arcs: [], rings: [],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() {}, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arenaGame, { renderer: rArena });
  arenaGame.render();
  assert.equal(rArena.stack.depth, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rArena.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffe8a2').length >= 2 &&
    rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6c4'),
    'Immortal Star-Ankh & Frenzy Crown should emit twin resurrection bells and solar apex star'
  );
  arenaGame.destroy();

  // 3. Rich Story Lore: 12 Puzzle Lantern Echoes + 4-Tier Riddle Sage Ranks & 7 Weekday Constellations + 4-Tier Arbiter Ranks
  const {
    PUZZLES,
    PUZZLE_LANTERN_ECHOES,
    getPuzzleLanternEcho,
    LANTERN_RIDDLE_SAGE_RANKS,
    getLanternRiddleSageRank,
  } = await import('../dist/dream-story.js');
  assert.equal(PUZZLES.length, 12);
  assert.equal(Object.keys(PUZZLE_LANTERN_ECHOES).length, 12);
  for (const pz of PUZZLES) {
    const echo = getPuzzleLanternEcho(pz.id);
    assert.ok(echo.startsWith('守灯回音：'));
    assert.equal(echo, PUZZLE_LANTERN_ECHOES[pz.id]);
  }
  assert.equal(LANTERN_RIDDLE_SAGE_RANKS.length, 4);
  assert.equal(getLanternRiddleSageRank({ solvedRiddles: 0, unassistedRiddles: 0, completedChapters: 0 }), LANTERN_RIDDLE_SAGE_RANKS[3]);
  assert.equal(getLanternRiddleSageRank({ solvedRiddles: 3, unassistedRiddles: 2, completedChapters: 1 }), LANTERN_RIDDLE_SAGE_RANKS[2]);
  assert.equal(getLanternRiddleSageRank({ solvedRiddles: 8, unassistedRiddles: 5, completedChapters: 4 }), LANTERN_RIDDLE_SAGE_RANKS[1]);
  assert.equal(getLanternRiddleSageRank({ solvedRiddles: 12, unassistedRiddles: 10, completedChapters: 6 }), LANTERN_RIDDLE_SAGE_RANKS[0]);

  const {
    DAILY_WEEKDAY_CONSTELLATIONS,
    getDailyWeekdayConstellation,
    CELESTIAL_ARBITER_RANKS,
    getCelestialArbiterRank,
  } = await import('../dist/content.js');
  assert.equal(Object.keys(DAILY_WEEKDAY_CONSTELLATIONS).length, 7);
  for (let d = 1; d <= 7; d++) {
    const wk = getDailyWeekdayConstellation(`2026-12-0${d}`);
    assert.ok(wk.startsWith('七曜星宿：'));
  }
  assert.equal(CELESTIAL_ARBITER_RANKS.length, 4);
  assert.equal(getCelestialArbiterRank({ dailyCount: 0, bestDailyScore: 0, runs: 0, wins: 0 }), CELESTIAL_ARBITER_RANKS[3]);
  assert.equal(getCelestialArbiterRank({ dailyCount: 1, bestDailyScore: 400, runs: 1, wins: 0 }), CELESTIAL_ARBITER_RANKS[2]);
  assert.equal(getCelestialArbiterRank({ dailyCount: 2, bestDailyScore: 950, runs: 3, wins: 0 }), CELESTIAL_ARBITER_RANKS[1]);
  assert.equal(getCelestialArbiterRank({ dailyCount: 5, bestDailyScore: 2200, runs: 8, wins: 2 }), CELESTIAL_ARBITER_RANKS[0]);
});

test('v124.0.0 upgrades 10 Festival Envoys & 3-Stage Boss regalia, fairy mushrooms & WR/NGC6543 cosmos, festival gifts & shockwaves, signposts & celebration animations, and 16 Cap Curtain Postscripts & 10 Wave Dispatches', async () => {
  const { draw3DFestivalNPC } = await import('../dist/dream-3d-characters.js');
  const { draw3DMushroom, draw3DFestivalGift, draw3DTrailSignposts } = await import('../dist/dream-3d-stage.js');
  const { draw3DArenaEnemy } = await import('../dist/arena-3d-stage.js');
  const { CAP_SCENES } = await import('../dist/dream-cap-story.js');

  // 1. Characters: 10 Festival Envoys welcome ring/star & sash brooch + 3-Stage Bomb Skull King Boss regalia
  const rFest = createMockRenderer();
  draw3DFestivalNPC(rFest, { festivalId: 'lantern', x: 220, y: 360, lookX: 1, near: true, time: 1.9, reducedMotion: false });
  assert.equal(rFest.stack.depth, 0);
  assert.ok(
    rFest.calls.some(c => c.meshName === 'thinTorus' && c.color === '#b8fae6') &&
    rFest.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4be') &&
    rFest.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a8') &&
    rFest.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6dc'),
    'Festival Envoy NPC should emit welcome sanctuary ring/star and glowing sash-brooch disc/star'
  );

  for (const [stage, meshName, color] of [
    [1, 'ringedDisc', '#ffe488'],
    [2, 'thinTorus', '#ffd468'],
    [3, 'ringedDisc', '#ffe89c'],
  ]) {
    const rBoss = createMockRenderer();
    draw3DArenaEnemy(rBoss, { kind: 'boss', boss: true, stage, r: 32, age: 1.8, windup: 0.2 }, 1.8, false);
    assert.equal(rBoss.stack.depth, 0);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'head').length, 1, `Boss stage ${stage} must keep exact head === 1`);
    assert.equal(rBoss.calls.filter(c => c.meshName === 'gem').length, 0);
    assert.ok(rBoss.calls.some(c => c.meshName === meshName && c.color === color), `Boss stage ${stage} missing ${meshName} ${color}`);
  }

  // 2. Scenes & Props: Fairy Mushroom ring/dew bells, Festival Gift crown ring/bells, Trail Signposts & Wolf-Rayet / Cat's Eye NGC 6543
  const rMush = createMockRenderer();
  draw3DMushroom(rMush, { x: 200, y: 380, w: 68, boing: 0.4 }, { chapterIndex: 1, options: { reducedMotion: false } }, 1.6);
  assert.equal(rMush.stack.depth, 0);
  assert.ok(
    rMush.calls.some(c => c.meshName === 'thinTorus' && c.color === '#b8fae6') &&
    rMush.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2,
    'Fairy Mushroom pad should emit base fairy-ring torus and twin cap-rim dew chime bells'
  );

  const rGift = createMockRenderer();
  draw3DFestivalGift(rGift, { x: 260, y: 310 }, 0, { festivalId: 'spring', options: { reducedMotion: false }, level: { theme: {} } }, 1.7);
  assert.equal(rGift.stack.depth, 0);
  assert.ok(
    rGift.calls.some(c => c.meshName === 'thinTorus' && c.color === '#ffd0e4') &&
    rGift.calls.filter(c => c.meshName === 'bellDome' && c.color === '#ffd86b').length >= 2,
    'Seasonal Festival Gift should emit overhead crown star-ring and twin floating gift bells'
  );

  const rSign = createMockRenderer();
  draw3DTrailSignposts(rSign, {
    camera: 0,
    viewWidth: 960,
    body: { x: 210 },
    level: {
      signs: [{ x: 220 }],
      platforms: [{ x: 0, y: 380, w: 600, kind: 'ground' }],
      theme: { light: '#ffe49e' },
    },
  }, 1.5, false);
  assert.equal(rSign.stack.depth, 0);
  assert.ok(
    rSign.calls.some(c => c.meshName === 'thinTorus' && c.color === '#b8fae6') &&
    rSign.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6dc'),
    'Nearby Trail Signpost should emit mossy base star-ring and rotating roof-finial star'
  );

  const rSpace = createMockRenderer();
  draw3DCosmicSpaceProps(rSpace, { x: 0, y: 0 }, 5200, 5200, 0.5, 2.4, false);
  assert.equal(rSpace.stack.depth, 0);
  assert.equal(rSpace.shadows.length, 0);
  assert.equal(rSpace.calls.filter(c => ['box', 'softBox', 'gem', 'head'].includes(c.meshName)).length, 0);
  assert.ok(
    rSpace.calls.some(c => c.meshName === 'bellDome' && c.color === '#ffe8b8') &&
    rSpace.calls.some(c => c.meshName === 'ringedDisc' && c.color === '#ffe8a8') &&
    rSpace.calls.some(c => c.meshName === 'star3d' && c.color === '#fff4d2'),
    'Cosmic props should emit Wolf-Rayet polar bells and Cat-Eye NGC 6543 central halo disc & polar micro-jet stars'
  );

  // 3. Arena Celebration & Shockwave Ring Animations
  const rArena = createMockRenderer();
  const mock2d = {
    save() {}, restore() {}, clearRect() {}, fillRect() {}, strokeRect() {}, roundRect() {}, drawImage() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, fill() {}, stroke() {}, clip() {},
    translate() {}, rotate() {}, scale() {}, setTransform() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 20 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const arenaGame = {
    canvas: createMockEventCanvas(),
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.2,
    level: 4,
    fireTimer: 0.2,
    shake: 0,
    frenzyTimer: 0,
    combo: 0,
    characterId: 'rogue',
    camera: { x: 0, y: 0 },
    input: { x: 0, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1, invincible: 0, dashTime: 0, dashX: 0, dashY: 0 },
    stats: { maxHp: 100, pickup: 105 },
    upgrades: {},
    shieldCooldown: 0,
    evolutions: new Set(),
    shrines: [], pods: [], petShots: [],
    enemies: [], gems: [], hearts: [],
    shots: [], enemyShots: [], arcs: [],
    rings: [{ x: 18, y: -12, r: 42, life: 0.5, color: '#ffe680' }],
    particles: [], labels: [],
    ctx: mock2d,
    drawFloor() {}, update() { this.level = 5; }, render() {}, destroy() { this.destroyed = true; },
  };
  attachArena3DStage(arenaGame, { renderer: rArena });
  arenaGame.update(0.016); // triggers levelCelebrateTimer = 1.15!
  arenaGame.render();
  assert.equal(rArena.stack.depth, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'gem').length, 0);
  assert.equal(rArena.calls.filter(c => c.meshName === 'head').length, 1);
  assert.ok(
    rArena.calls.some(c => c.meshName === 'thinTorus' && c.color === '#9ef6ff') &&
    rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6dc') &&
    rArena.calls.some(c => c.meshName === 'star3d' && c.color === '#fff6d8'),
    'Hero celebration burst and shockwave ring should emit cyan jubilee ring, crown star, and shockwave apex star'
  );
  arenaGame.destroy();

  // 4. Rich Story Lore: 16 Cap Curtain Postscripts + 4-Tier Dramaturge Ranks & 10 Wave Milestone Dispatches + 4-Tier Commander Ranks
  const {
    CAP_SCENE_CURTAIN_POSTSCRIPTS,
    getCapSceneCurtainPostscript,
    CAP_DRAMATURGE_RANKS,
    getCapDramaturgeRank,
  } = await import('../dist/dream-story.js');
  assert.equal(CAP_SCENES.length, 16);
  assert.equal(Object.keys(CAP_SCENE_CURTAIN_POSTSCRIPTS).length, 16);
  for (const sc of CAP_SCENES) {
    assert.equal(getCapSceneCurtainPostscript(sc.id, 0), '');
    const ps = getCapSceneCurtainPostscript(sc.id, 1);
    assert.ok(ps.startsWith('谢幕手记：'), `Missing curtain postscript for ${sc.id}`);
    assert.equal(ps, CAP_SCENE_CURTAIN_POSTSCRIPTS[sc.id]);
  }
  assert.equal(CAP_DRAMATURGE_RANKS.length, 4);
  assert.equal(getCapDramaturgeRank({ openedCaps: 0, capMemories: 0, completedActivities: 0 }), CAP_DRAMATURGE_RANKS[3]);
  assert.equal(getCapDramaturgeRank({ openedCaps: 3, capMemories: 4, completedActivities: 1 }), CAP_DRAMATURGE_RANKS[2]);
  assert.equal(getCapDramaturgeRank({ openedCaps: 9, capMemories: 20, completedActivities: 4 }), CAP_DRAMATURGE_RANKS[1]);
  assert.equal(getCapDramaturgeRank({ openedCaps: 15, capMemories: 36, completedActivities: 12 }), CAP_DRAMATURGE_RANKS[0]);

  const {
    WAVE_MILESTONE_DISPATCHES,
    getWaveMilestoneDispatch,
    STAR_WAVE_COMMANDER_RANKS,
    getStarWaveCommanderRank,
  } = await import('../dist/content.js');
  assert.equal(Object.keys(WAVE_MILESTONE_DISPATCHES).length, 10);
  for (let w = 1; w <= 10; w++) {
    const dp = getWaveMilestoneDispatch(w);
    assert.ok(dp.startsWith('星潮战报：'));
    assert.equal(dp, WAVE_MILESTONE_DISPATCHES[w]);
  }
  assert.equal(STAR_WAVE_COMMANDER_RANKS.length, 4);
  assert.equal(getStarWaveCommanderRank({ bestTime: 20, bosses: 0, wins: 0, runs: 1 }), STAR_WAVE_COMMANDER_RANKS[3]);
  assert.equal(getStarWaveCommanderRank({ bestTime: 75, bosses: 0, wins: 0, runs: 2 }), STAR_WAVE_COMMANDER_RANKS[2]);
  assert.equal(getStarWaveCommanderRank({ bestTime: 195, bosses: 1, wins: 0, runs: 4 }), STAR_WAVE_COMMANDER_RANKS[1]);
  assert.equal(getStarWaveCommanderRank({ bestTime: 310, bosses: 3, wins: 1, runs: 6 }), STAR_WAVE_COMMANDER_RANKS[0]);
});


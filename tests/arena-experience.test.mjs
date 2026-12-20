import test from 'node:test';
import assert from 'node:assert/strict';
import { MatrixStack } from '../dist/webgl-3d-core.js';
import {
  attachArena3DStage,
  draw3DBossHazard,
  draw3DArenaEnemy,
  draw3DArenaEnemyShot,
  draw3DAstralSanctuaryFloor,
} from '../dist/arena-3d-stage.js';

function rendererFixture() {
  const stack = new MatrixStack(48);
  const calls = [];
  return {
    stack,
    calls,
    canvas: { width: 800, height: 480 },
    viewProj: new Float32Array(16),
    eyePos: new Float32Array(3),
    isLost: () => false,
    resize() {},
    clearLights() {},
    addPointLight() {},
    beginFrame() { calls.length = 0; stack.reset(); return true; },
    draw(mesh, color, material) {
      calls.push({ mesh, color, material, matrix: [...stack.current] });
    },
  };
}

function captureCanvas(offset = 0) {
  const listeners = new Map();
  const captures = new Set();
  return {
    width: 800,
    height: 480,
    style: {},
    getBoundingClientRect: () => ({ left: offset, width: 800 }),
    addEventListener(type, callback) { listeners.set(type, callback); },
    removeEventListener(type) { listeners.delete(type); },
    hasPointerCapture: id => captures.has(id),
    setPointerCapture(id) { captures.add(id); },
    releasePointerCapture(id) { captures.delete(id); },
    emit(type, options) { listeners.get(type)?.({ type, ...options }); },
  };
}

function arenaFixture(canvas, renderer) {
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop() {} });
      return () => {};
    },
  });
  const game = {
    canvas, ctx, width: 800, height: 480, dpr: 1, zoom: 1,
    time: 2, level: 1, wave: 1, state: 'playing', mode: 'daily', characterId: 'bone',
    camera: { x: 0, y: 0 }, input: { x: 0, y: 0 },
    player: { x: 0, y: 0, hp: 100, facing: 1 }, stats: { maxHp: 100 },
    fireCount: 0, skillCooldown: 0, shieldCooldown: 0, upgrades: {},
    enemies: [], shots: [], enemyShots: [], gems: [], hearts: [], arcs: [], rings: [], particles: [], labels: [],
    setInput(input) { this.input = input; },
    update(dt) {
      this.time += dt;
      this.player.x += this.input.x * 110 * dt;
      this.player.y += this.input.y * 110 * dt;
    },
    render() {},
    destroy() { this.destroyed = true; },
  };
  const controller = attachArena3DStage(game, { renderer });
  return { game, controller };
}

test('orbit drag owns only its own pointer, including taps released before the drag threshold', () => {
  const canvas = captureCanvas(90);
  const { game, controller } = arenaFixture(canvas, rendererFixture());
  const down = (id, x) => canvas.emit('pointerdown', { pointerType: 'touch', pointerId: id, clientX: x });
  const move = (id, x) => canvas.emit('pointermove', { pointerId: id, clientX: x });

  down(11, 510);
  assert.equal(canvas.hasPointerCapture(11), false, 'touches inside the canvas-local joystick zone stay free');
  down(22, 660);
  assert.equal(canvas.hasPointerCapture(22), true, 'camera pointer is captured before movement');
  canvas.emit('pointerup', { pointerId: 11 });
  canvas.emit('lostpointercapture', { pointerId: 11 });
  move(22, 715);
  assert.ok(controller.getViewAngles().targetAzimuth > 0.2);
  canvas.emit('pointerup', { pointerId: 22 });
  assert.equal(canvas.hasPointerCapture(22), false);
  assert.equal(canvas.style.cursor, '');

  down(23, 700);
  move(23, 704);
  canvas.emit('pointerup', { pointerId: 23 });
  down(24, 700);
  assert.equal(canvas.hasPointerCapture(24), true, 'releasing a tap must allow the next drag');
  controller.setEnabled(false);
  assert.equal(canvas.hasPointerCapture(24), false);
  game.destroy();
});

test('reduced motion keeps directional facing and a visible stationary player footprint', () => {
  const renderer = rendererFixture();
  const { game } = arenaFixture(captureCanvas(), renderer);
  game.reducedMotion = true;
  game.setInput({ x: -1, y: 0 });
  game.update(0.04);
  game.render();
  const head = renderer.calls.find(({ mesh }) => mesh === 'head');
  const footing = renderer.calls.find(({ color }) => color === '#a5f5e9');
  assert.ok(head.matrix[8] < -1, 'westward input turns the model to the left even when animations are reduced');
  assert.equal(footing.mesh, 'thinTorus');
  assert.ok(footing.material.alpha > 0.5);
  assert.equal(renderer.stack.depth, 0);
  game.destroy();
});

test('the fire counter drives attack feedback when no projectile survives the simulation step', () => {
  const renderer = rendererFixture();
  const { game } = arenaFixture(captureCanvas(), renderer);
  const castDisc = () => renderer.calls.find(({ mesh, color }) => mesh === 'ringedDisc' && color === '#ffe680');
  game.update(0.04);
  game.render();
  assert.equal(castDisc(), undefined);
  game.fireCount += 1;
  game.update(0.04);
  game.render();
  assert.equal(game.shots.length, 0);
  assert.ok(castDisc().material.alpha >= 0.2);
  for (let step = 0; step < 8; step++) game.update(0.04);
  game.render();
  assert.equal(castDisc(), undefined, 'the cast feedback dissipates');
  game.destroy();
});

test('world surface, opening creatures and enemy projectiles have bounded render costs', () => {
  const renderer = rendererFixture();
  draw3DAstralSanctuaryFloor(renderer, { x: -1700, y: 1800 }, 1200, 800, 2, true);
  const floors = renderer.calls.filter(({ mesh }) => mesh === 'arenaSurface');
  assert.equal(floors.length, 1);
  assert.equal(floors[0].material.depthWrite, false);
  assert.ok(floors[0].material.alpha >= 0.7, 'battlefield surface keeps enough contrast under the hero');
  assert.equal(renderer.stack.depth, 0);

  const openingKinds = ['strawpirate', 'ggbondpig', 'totorospirit', 'pikamouse', 'snowking', 'tmallcat'];
  const models = new Set();
  for (const kind of openingKinds) {
    renderer.calls.length = 0;
    draw3DArenaEnemy(renderer, { kind, x: 10, y: -8, r: 16, age: 2 }, 2, true);
    assert.equal(renderer.calls.filter(({ mesh }) => mesh === 'head').length, 1);
    assert.ok(renderer.calls.length <= 14, kind);
    assert.equal(renderer.stack.depth, 0);
    models.add(JSON.stringify(renderer.calls.map(({ mesh, color }) => [mesh, color])));
  }
  assert.equal(models.size, openingKinds.length, 'each opening enemy has a distinct silhouette or material');

  renderer.calls.length = 0;
  draw3DArenaEnemyShot(renderer, { x: 14, y: 10, vx: 110, vy: -70, r: 7, snowball: true }, 2, true);
  assert.equal(renderer.calls.length, 3);
  assert.ok(renderer.calls.some(({ mesh, color }) => mesh === 'thinTorus' && color === '#ff7890'));
  assert.ok(renderer.calls.every(({ matrix }) => matrix.every(Number.isFinite)));
  assert.equal(renderer.stack.depth, 0);
});

test('hero focus anchor separates the model from the starfield without changing its world position', () => {
  const renderer = rendererFixture();
  const { game } = arenaFixture(captureCanvas(), renderer);
  game.render();
  const anchor = renderer.calls.find(({ mesh, color }) => mesh === 'lowSphere' && color === '#07142b');
  const outerRing = renderer.calls.find(({ mesh, color }) => mesh === 'thinTorus' && color === '#31597b');
  assert.ok(anchor, 'hero receives a restrained dark contact pad');
  assert.ok(outerRing, 'hero receives a cool outer focus ring');
  assert.ok(anchor.matrix.every(Number.isFinite));
  assert.equal(renderer.stack.depth, 0);
  game.destroy();
});

test('arbiter cross hazard visibly covers the same outer 22..length danger band as collision', () => {
  const renderer = rendererFixture();
  draw3DBossHazard(renderer, { kind: 'arbiter_cross', x: 0, y: 0, angle: 0, length: 340, warmup: 0, erupted: true }, 2, false);
  const beams = renderer.calls.filter(({ mesh }) => mesh === 'cylinder');
  assert.equal(beams.length, 2, 'two orthogonal damage beams, without duplicate opposite copies');
  assert.ok(beams.every(({ matrix }) => matrix.every(Number.isFinite)));
  assert.equal(renderer.stack.depth, 0);
});

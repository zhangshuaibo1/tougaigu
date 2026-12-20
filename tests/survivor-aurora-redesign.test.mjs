import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  attachArena3DStage,
  CAMERA_VIEW_PRESETS,
  draw3DArenaEnemy,
  draw3DAstralSanctuaryFloor,
  draw3DRunicObelisk,
  draw3DAstralShrine,
  draw3DMeteorPod,
  draw3DStarMewPet,
  draw3DSurvivorHero,
  drawArenaCelestialSkyDome,
} from '../dist/arena-3d-stage.js';
import { ENEMIES, UPGRADES } from '../dist/content.js';

/** 创建记录全部 draw / addPointLight / drawHalo 调用与矩阵栈深度的轻量 3D 仿真渲染器。 */
function makeMock3DRenderer() {
  const calls = [];
  const halos = [];
  const lights = [];
  const stack = {
    depth: 0,
    /** 压栈并递增深度。 */
    push() { this.depth++; return this; },
    /** 出栈并校验深度平衡。 */
    pop() { this.depth--; assert.ok(this.depth >= 0, 'matrix stack underflow'); return this; },
    /** 平移变换桩。 */
    translate() { return this; },
    /** 缩放变换桩。 */
    scale() { return this; },
    /** 绕 X 轴旋转桩。 */
    rotateX() { return this; },
    /** 绕 Y 轴旋转桩。 */
    rotateY() { return this; },
    /** 绕 Z 轴旋转桩。 */
    rotateZ() { return this; },
  };
  return {
    calls,
    halos,
    lights,
    stack,
    viewProj: new Float32Array(16),
    eyePos: new Float32Array(3),
    canvas: { width: 1280, height: 720 },
    /** 调整渲染器缓冲尺寸桩。 */
    resize(w, h) { this.canvas.width = w; this.canvas.height = h; },
    /** 清空动态点光源列表。 */
    clearLights() { lights.length = 0; },
    /** 记录场景点光源参数。 */
    addPointLight(x, y, z, radius, color, intensity) { lights.push({ x, y, z, radius, color, intensity }); },
    /** 启动单帧渲染桩。 */
    beginFrame() { return true; },
    /** 记录 3D 网格绘制调用。 */
    draw(meshName, color, opts = {}) { calls.push({ meshName, color, opts }); },
    /** 记录柔光光晕调用。 */
    drawHalo(x, y, z, size, color, alpha) { halos.push({ x, y, z, size, color, alpha }); },
    /** 记录地面投影桩。 */
    drawGroundShadow() {},
    /** 结束单帧渲染桩。 */
    endFrame() {},
  };
}

test('Celestial sky dome & 3D Multi-Biome Landmark Floor eliminate following planet and flat floor circles', () => {
  let lineToCalls = 0;
  let arcCalls = 0;
  let strokeCalls = 0;
  const mockCtx = {
    globalAlpha: 1,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    /** 保存画布状态桩。 */
    save() {},
    /** 恢复画布状态桩。 */
    restore() {},
    /** 平移画布桩。 */
    translate() {},
    /** 旋转画布桩。 */
    rotate() {},
    /** 缩放画布桩。 */
    scale() {},
    /** 开始路径桩。 */
    beginPath() {},
    /** 闭合路径桩。 */
    closePath() {},
    /** 移动画笔桩。 */
    moveTo() {},
    /** 记录直线绘制次数以验证零网格线不变量。 */
    lineTo() { lineToCalls++; },
    /** 记录圆弧绘制次数。 */
    arc() { arcCalls++; },
    /** 记录椭圆绘制次数。 */
    ellipse() {},
    /** 填充路径桩。 */
    fill() {},
    /** 记录描边调用次数以验证无行星环描边。 */
    stroke() { strokeCalls++; },
    /** 填充矩形桩。 */
    fillRect() {},
    /** 创建径向渐变桩。 */
    createRadialGradient: () => ({ addColorStop() {} }),
    /** 创建线性渐变桩。 */
    createLinearGradient: () => ({ addColorStop() {} }),
  };

  drawArenaCelestialSkyDome(mockCtx, 1280, 720, {
    viewCam: { x: 640, y: -520 },
    orbitYaw: 0,
    orbitPitch: Math.PI * 0.25,
    wave: 3,
    activeBoss: { name: '提灯守墓人' },
    time: 12.5,
    reducedMotion: false,
  });
  assert.equal(lineToCalls, 0, 'Celestial sky dome must emit zero lineTo grid strokes');
  assert.equal(strokeCalls, 0, 'Celestial sky dome must NOT draw a screen-following ringed planet');
  assert.ok(arcCalls >= 10, 'Celestial sky dome must paint parallax starlight & biome motes');

  const r = makeMock3DRenderer();
  draw3DAstralSanctuaryFloor(r, { x: 0, y: 0 }, 960, 540, 4.2, false);
  assert.equal(r.stack.depth, 0, '3D Deep-Space Floor must keep matrix stack balanced');
  assert.ok(!r.calls.some((c) => c.meshName === 'gem' || c.meshName === 'head'), 'Floor must never emit gem or head meshes');
  assert.ok(!r.calls.some((c) => c.meshName === 'box' || c.meshName === 'softBox'), 'Floor must emit ZERO square or grid tile meshes');
  assert.ok(!r.calls.some((c) => c.meshName === 'thinTorus' || c.meshName === 'ringedDisc' || c.meshName === 'cylinder'), 'Floor must emit ZERO flat concentric circles or discs');
  assert.ok(!r.calls.some((c) => c.meshName === 'crystalSpire'), 'Floor must emit ZERO grass-tuft crystalSpire meshes');

  // Verify all outer deep-space sectors stay 100% free of squares, grids, circles, and repeating tile blocks
  for (const cam of [
    { x: 0, y: -680 },
    { x: 680, y: 0 },
    { x: 0, y: 680 },
    { x: 1420, y: -1180 },
    { x: -1620, y: -1280 },
    { x: 1820, y: 1480 },
    { x: -1920, y: 1580 },
  ]) {
    const rb = makeMock3DRenderer();
    draw3DAstralSanctuaryFloor(rb, cam, 960, 540, 3.5, false);
    assert.equal(rb.stack.depth, 0);
    assert.ok(!rb.calls.some((c) => c.meshName === 'box' || c.meshName === 'softBox'), 'Deep-space sector must emit zero square floor tiles');
    assert.ok(!rb.calls.some((c) => c.meshName === 'thinTorus' || c.meshName === 'ringedDisc' || c.meshName === 'cylinder'), 'Deep-space sector must emit zero flat floor circles');
    assert.ok(!rb.calls.some((c) => c.meshName === 'crystalSpire'), 'Deep-space sector must emit zero spiky grass-tuft meshes');
  }

  const ro = makeMock3DRenderer();
  draw3DRunicObelisk(ro, { id: 1, x: 180, y: -120, r: 76, progress: 0.65, active: true, color: '#64f0b8' }, 2.1, false);
  assert.equal(ro.stack.depth, 0);
  assert.ok(!ro.calls.some((c) => c.meshName === 'gem' || c.meshName === 'head'));
});

test('Arena 3D stage supports 4-preset camera cycling, reset state & touch orbit alongside self-explanatory UI contract', () => {
  assert.equal(CAMERA_VIEW_PRESETS.length, 4);
  const listeners = new Map();
  const canvas = {
    style: {},
    /** 注册事件监听桩。 */
    addEventListener(type, fn) { listeners.set(type, fn); },
    /** 移除事件监听桩。 */
    removeEventListener(type) { listeners.delete(type); },
    /** 捕获指针桩。 */
    setPointerCapture() {},
    /** 释放指针桩。 */
    releasePointerCapture() {},
  };
  const game = {
    canvas,
    state: 'playing',
    mode: 'standard',
    destroyed: false,
    reducedMotion: false,
    width: 1280,
    height: 720,
    dpr: 1,
    zoom: 1,
    time: 2.0,
    wave: 1,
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
    enemies: [],
    shots: [],
    enemyShots: [],
    gems: [],
    hearts: [],
    shrines: [],
    pods: [],
    petShots: [],
    particles: [],
    labels: [],
    arcs: [],
    rings: [],
    evolutions: new Set(),
    /** 2D 渲染桩。 */
    render() {},
    /** 销毁桩。 */
    destroy() { this.destroyed = true; },
  };
  const r = makeMock3DRenderer();
  const stage = attachArena3DStage(game, { enabled: true, renderer: r });
  assert.equal(stage.getPresetState().id, 'standard');
  assert.equal(stage.getPresetState().isDefault, true);

  const next = stage.cyclePresetView();
  assert.equal(next.id, 'horizon');
  assert.equal(stage.getPresetState().isDefault, false);

  // Touch drag on open arena canvas orbits camera smoothly
  listeners.get('pointerdown')?.({ pointerType: 'touch', button: 0, pointerId: 7, clientX: 400, clientY: 300 });
  listeners.get('pointermove')?.({ pointerId: 7, clientX: 480, clientY: 260 });
  listeners.get('pointerup')?.({ pointerId: 7 });
  assert.equal(stage.getPresetState().isDefault, false);

  stage.resetView();
  assert.equal(stage.getPresetState().id, 'standard');
  assert.equal(stage.getPresetState().isDefault, true);

  // Verify self-explanatory UI contract in dist/index.html & dist/app.js
  const indexHtml = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const appJs = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="camera-preset-btn"/);
  assert.match(indexHtml, /id="camera-reset-btn"/);
  assert.match(indexHtml, /id="milestone-hud"/);
  assert.doesNotMatch(appJs, /workshop-lore|enemy-lore-note|result-run-chronicle/, 'Self-explanatory UI must not render stacked lore manual paragraphs');
  game.destroy();
});

test('Art upgrade harmonizes hero/pet palettes, turn-banking & cast VFX, 6 distinct enemy archetypes, clockwork props & Oklab UI tokens', () => {
  for (const variant of ['bone', 'witch', 'rogue']) {
    const rh = makeMock3DRenderer();
    draw3DSurvivorHero(rh, {
      variant,
      time: 1.35,
      walking: true,
      turnBank: 0.18,
      attackPulse: 0.72,
      headingYaw: 0.4,
    });
    assert.equal(rh.stack.depth, 0, `${variant} matrix stack must stay balanced with turnBank & attackPulse`);
    assert.equal(rh.calls.filter((c) => c.meshName === 'head').length, 1);
    assert.equal(rh.calls.filter((c) => c.meshName === 'gem').length, 0);
    if (variant === 'rogue') {
      assert.ok(!rh.calls.some((c) => c.color === '#9ef5d8' || c.color === '#ff9ec4'), 'Rogue palette must eliminate clashing mint/pink accents');
      assert.ok(rh.calls.filter((c) => c.meshName === 'crescent3d' && (c.color === '#dffcff' || c.color === '#96f0ff')).length >= 2, 'Rogue attack must emit twin X-slash glacial crescents');
    } else {
      assert.ok(rh.calls.filter((c) => c.meshName === 'gear3d').length >= 2, `${variant} must render clockwork emblem & cast seal`);
    }
  }

  const rPet = makeMock3DRenderer();
  draw3DStarMewPet(rPet, { royal: true, celebrating: true, time: 1.8 });
  assert.equal(rPet.stack.depth, 0);
  assert.ok(rPet.calls.some((c) => c.meshName === 'gear3d'), 'Nine-Mew jetpack must mount a spinning clockwork astrolabe gear');

  const expectedEnemyChecks = [
    ['ghost', (calls) => calls.some((c) => c.meshName === 'coat' && c.color === '#dc3050') && calls.some((c) => c.meshName === 'head' && c.color === '#fffaf2')],
    ['bat', (calls) => calls.some((c) => c.meshName === 'wing' && c.color === '#ff7b38') && calls.some((c) => c.meshName === 'sphere' && c.color === '#c9284c')],
    ['slime', (calls) => calls.some((c) => c.meshName === 'sphere' && c.color === '#ea582c') && calls.some((c) => c.meshName === 'gear3d' && c.color === '#f6c85f')],
    ['mage', (calls) => calls.some((c) => c.meshName === 'coat' && c.color === '#b23ad8') && calls.some((c) => c.meshName === 'gear3d' && c.color === '#f5a8ff')],
    ['charger', (calls) => calls.some((c) => c.meshName === 'cylinder' && c.color === '#ef3b39') && calls.filter((c) => c.meshName === 'gear3d' && c.color === '#f5c85c').length === 4],
  ];
  for (const [kind, predicate] of expectedEnemyChecks) {
    const re = makeMock3DRenderer();
    draw3DArenaEnemy(re, { kind, r: 16, age: 1.4, telegraph: 0.35, flash: 0, slow: 0 }, 1.4, false, 0.2);
    assert.equal(re.stack.depth, 0, `${kind} matrix stack must stay balanced`);
    assert.ok(predicate(re.calls), `${kind} must render its distinct harmonized archetype palette & 3D mechanical detail`);
  }
  for (const stage of [1, 2, 3]) {
    const rb = makeMock3DRenderer();
    draw3DArenaEnemy(rb, { kind: 'boss', boss: true, stage, r: 34, age: 1.6, telegraph: 0.3 }, 1.6, false, 0);
    assert.equal(rb.stack.depth, 0);
    assert.ok(rb.calls.some((c) => c.meshName === 'gear3d'), `Boss stage ${stage} must render 3D clockwork seal/eclipse gear`);
  }

  const rShrine = makeMock3DRenderer();
  draw3DAstralShrine(rShrine, { id: 1, kind: 'wealth', x: 60, y: -40, r: 44, charge: 0.5 }, 1.5, false);
  assert.equal(rShrine.stack.depth, 0);
  assert.ok(rShrine.calls.some((c) => c.meshName === 'gear3d') && rShrine.calls.filter((c) => c.meshName === 'gothicArch').length === 3);

  const rPod = makeMock3DRenderer();
  draw3DMeteorPod(rPod, { id: 2, x: -50, y: 30, flash: 0 }, 1.5, false);
  assert.equal(rPod.stack.depth, 0);
  assert.ok(rPod.calls.some((c) => c.meshName === 'softBox' && c.color === '#f25c9c') && rPod.calls.some((c) => c.meshName === 'gear3d'));

  // Verify unified CSS design tokens, Oklab perceptual gradients, Forced Colors support & semantic upgrade palettes
  const css = readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');
  assert.match(css, /body\.survivor-play\{--bg:#071230;/);
  assert.match(css, /linear-gradient\(90deg in oklab,/);
  assert.match(css, /@media \(forced-colors:active\)/);
  assert.equal(new Set(ENEMIES.map((e) => e.color)).size, ENEMIES.length, 'All 9 enemy entries must have distinct Bestiary accent colors');
  assert.ok(UPGRADES.every((u) => ['#ffc452', '#64f0c8', '#7ed8ff'].includes(u.color)), 'Upgrades must use clean 3-pillar Aurora semantic palette');
});

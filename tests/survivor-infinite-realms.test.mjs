import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ASTRAL_COVENANT_TRIALS,
  ASTRAL_FIELD_RELICS,
  ASTRAL_PANTHEON_APEX,
  ASTRAL_RELIC_RESONANCES,
  BIOME_MONSTER_PROFILES,
  BIOME_SCENIC_WONDERS,
  CHAPTER_CELESTIAL_PHENOMENA,
  CHARACTERS,
  ELEMENT_DAMAGE_PROFILES,
  ENEMIES,
  ENEMY_LORE,
  EVOLUTION_EPIGRAPHS,
  HERO_ARSENAL_PROFILES,
  HERO_SKILL_AWAKENINGS,
  INFINITE_BOSS_LINEAGES,
  SYNERGIES,
  createDefaultSave,
  evaluateRelicResonanceTree,
  getBiomeMonsterProfile,
  getBiomeScenicWonder,
  getBestiaryPedestalNote,
  getCelestialPhenomenon,
  getEnemyCounterTactic,
  getEnemyDawnOriginStory,
  getEnemyElementProfile,
  getEnemyPeaceEpilogue,
  getEnemyStarTrophyNote,
  getHeroArsenalProfile,
  getHeroElementProfile,
  getHeroSkillAwakening,
  getInfiniteBossNarrative,
  getInfiniteBossProfile,
  getInfiniteStageNarrative,
  getUpgradeSynergyHint,
  getWaveAnnouncement,
  pickAutoUpgradeChoice,
  recordRun,
} from '../dist/content.js';
import { ArenaGame, drawSkull, getWorldBiome, renderEnemyPortrait2D } from '../dist/engine.js';
import {
  draw3DArenaEnemy,
  draw3DArenaEnemyShot,
  draw3DAstralCovenantGate,
  draw3DAstralRelic,
  draw3DBiomeScenicWonder,
  draw3DBossHazard,
  draw3DCelestialPhenomenon,
  draw3DGravityWell,
  draw3DHeroWeaponShot,
  draw3DRelicResonanceCrown,
  draw3DSkillBurst,
  draw3DStageBreakthroughWarp,
  draw3DSuperweaponAuras,
  draw3DSurvivorHero,
} from '../dist/arena-3d-stage.js';

/** 创建记录全部 3D 网格绘制、光晕与矩阵栈深度的验证渲染器桩。 */
function createMock3DRenderer() {
  const calls = [];
  const halos = [];
  const lights = [];
  const stack = {
    depth: 0,
    /** 矩阵压栈并递增深度。 */
    push() { this.depth++; return this; },
    /** 矩阵出栈并断言零下溢。 */
    pop() { this.depth--; assert.ok(this.depth >= 0, '3D matrix stack underflow'); return this; },
    /** 平移变换桩。 */
    translate() { return this; },
    /** 缩放变换桩。 */
    scale() { return this; },
    /** X 轴旋转桩。 */
    rotateX() { return this; },
    /** Y 轴旋转桩。 */
    rotateY() { return this; },
    /** Z 轴旋转桩。 */
    rotateZ() { return this; },
  };
  return {
    calls,
    halos,
    lights,
    stack,
    /** 记录网格名称、配色与材质选项。 */
    draw(meshName, color, opts = {}) { calls.push({ meshName, color, opts }); },
    /** 记录光晕绘制参数。 */
    drawHalo(x, y, z, size, color, alpha) { halos.push({ x, y, z, size, color, alpha }); },
    /** 记录动态点光源参数。 */
    addPointLight(x, y, z, radius, color, intensity) { lights.push({ x, y, z, radius, color, intensity }); },
  };
}

/** 在无头 Node 环境下包裹浏览器全局桩并创建可运行 ArenaGame 实例。 */
function withHeadlessArena(runFn) {
  const noop = () => {};
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCaf = globalThis.cancelAnimationFrame;
  globalThis.window = { devicePixelRatio: 1, addEventListener: noop, removeEventListener: noop };
  globalThis.document = { hidden: false, addEventListener: noop, removeEventListener: noop };
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = noop;
  const ctx = new Proxy(
    {
      /** 创建径向渐变桩。 */
      createRadialGradient: () => ({ addColorStop: noop }),
      /** 创建线性渐变桩。 */
      createLinearGradient: () => ({ addColorStop: noop }),
      /** 文本宽度测量桩。 */
      measureText: () => ({ width: 28 }),
    },
    {
      /** 兜底任意 Canvas 2D 绘图调用。 */
      get(target, key) { return key in target ? target[key] : noop; },
    }
  );
  const canvas = {
    width: 960,
    height: 600,
    /** 返回视口尺寸桩。 */
    getBoundingClientRect: () => ({ width: 960, height: 600 }),
    /** 返回 2D 上下文桩。 */
    getContext: () => ctx,
  };
  try {
    return runFn(canvas, ctx);
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
    globalThis.requestAnimationFrame = prevRaf;
    globalThis.cancelAnimationFrame = prevCaf;
  }
}

test('星港精怪沿用存档 ID，图鉴、2D 蓄力和命中反馈使用原创设定', () => {
  const species = [
    ['pikamouse', '雷灯萤'],
    ['snowking', '霜铃水母'],
    ['tmallcat', '墨彩飞蛾'],
    ['jddog', '驿星梭'],
    ['strawpirate', '弹簧寄居蟹'],
    ['ggbondpig', '糖晶蜗牛'],
    ['totorospirit', '风帆鳐'],
    ['sootsprite', '砂糖海星'],
    ['squirturtle', '泡泡壶鱼'],
    ['foxspirit', '夜纱蝶'],
    ['reindeerdoc', '潮汐花螺'],
    ['monkeyking', '引雷铜蜂'],
    ['leafninja', '旋光纸鸢'],
    ['superqiang', '陨铁拳蟹'],
    ['charwyvern', '熔灯蝠'],
    ['nofaceghost', '暮纱水母'],
    ['gengarghost', '幽光海葵'],
    ['calciferflame', '炉心蜗牛'],
    ['saiyangoku', '曜金日晷'],
    ['ultrahero', '双棱灯塔'],
    ['bullking', '鼓风鲸'],
    ['baltanclaw', '冰钳蟹'],
    ['psychicmew', '镜蝶'],
    ['dragonkoron', '星轨鳗'],
  ];
  const paintings = new Set();
  withHeadlessArena((canvas, ctx) => {
    const game = new ArenaGame(canvas, {});
    try {
      game.start({ mode: 'standard', characterId: 'bone', seed: 'starport-creatures', sound: false });
      game.reducedMotion = true;
      game.spawnTimer = 1000;
      game.fireTimer = 1000;
      const commandTrace = [];
      ctx.fill = () => commandTrace.push(['fill', ctx.fillStyle]);
      ctx.stroke = () => commandTrace.push(['stroke', ctx.strokeStyle]);
      for (const method of ['arc', 'ellipse', 'lineTo', 'quadraticCurveTo', 'rotate']) {
        ctx[method] = (...args) => commandTrace.push([method, ...args]);
      }
      for (const [id, name] of species) {
        const spec = ENEMIES.find((enemy) => enemy.id === id);
        assert.equal(spec?.name, name);
        assert.equal(getEnemyElementProfile(id).attackSkill, spec.attackSkill);
        assert.ok(ENEMY_LORE[id] && getEnemyCounterTactic(id) && getEnemyDawnOriginStory(id), name);
        assert.ok(getEnemyStarTrophyNote(id, { kills: 25 }) && getEnemyPeaceEpilogue(id), name);
        assert.ok(getBestiaryPedestalNote(id).includes(name));

        game.enemies.length = 0;
        game.enemyShots.length = 0;
        game.labels.length = 0;
        const player = game.player;
        player.hp = game.stats.maxHp;
        player.invincible = 0;
        player.dashTime = 0;
        game.aegisCharges = 0;
        const enemy = game.spawnEnemy(id);
        enemy.telegraph = .2;
        enemy.slow = .3;
        enemy.aimX = -1;
        enemy.aimY = 0;
        enemy.x = player.x;
        enemy.y = player.y;
        commandTrace.length = 0;
        game.drawEnemy(ctx, enemy);
        const drawing = commandTrace.slice();
        assert.ok(drawing.some((entry) => (entry[0] === 'fill' || entry[0] === 'stroke') && entry[1] === '#fff4d8'), name);
        paintings.add(JSON.stringify(drawing.filter((entry) => entry[0] !== 'fill' && entry[0] !== 'stroke')));
        enemy.age += .5;
        game.time += .05;
        commandTrace.length = 0;
        game.drawEnemy(ctx, enemy);
        assert.deepEqual(commandTrace, drawing, `${name} 的减少动态效果`);

        const rush = ['jddog', 'monkeyking', 'superqiang'].includes(id);
        enemy.y = player.y;
        enemy.slow = 0;
        enemy.x = player.x + (rush ? enemy.r : 200);
        enemy.attack = rush ? -.04 : .001;
        game.update(.016);
        if (!rush) {
          const shot = game.enemyShots.find((value) => value.ownerKind === id);
          assert.ok(shot, `${name} 应由敌人实际出招`);
          game.enemyShots.splice(0, game.enemyShots.length, shot);
          game.enemies.length = 0;
          shot.x = player.x;
          shot.y = player.y;
          game.update(.016);
        }
        assert.ok(player.hp < game.stats.maxHp, name);
        assert.ok(game.labels.some((entry) => entry.text.includes(spec.attackSkill)), name);
      }
    } finally {
      game.destroy();
    }
  });
  assert.equal(paintings.size, species.length);
});

test('2D 深空重用云层，照顾移动和减少动态，12 位英雄共享一致的朝向入口', () => {
  withHeadlessArena((canvas, ctx) => {
    let rasterizations = 0;
    const raster = {
      getContext: () => ctx,
    };
    canvas.ownerDocument = {
      createElement(tag) {
        assert.equal(tag, 'canvas');
        rasterizations++;
        return raster;
      },
    };
    const images = [];
    const stars = [];
    ctx.drawImage = (...args) => images.push(args);
    ctx.ellipse = (...args) => stars.push(args);
    const game = new ArenaGame(canvas, {});
    try {
      game.start({ mode: 'standard', seed: 'deep-space-2d', sound: false });
      const drawSky = () => {
        images.length = 0;
        stars.length = 0;
        game.drawDeepSky(ctx);
        assert.equal(images.length, 1);
        assert.equal(images[0][0], raster);
        return { image: images[0].slice(1), stars: stars.slice() };
      };
      const first = drawSky();
      assert.ok(first.stars.length > 60 && first.stars.length < 220);
      game.camera.x += 140;
      game.camera.y -= 180;
      const drifting = drawSky();
      assert.notDeepEqual(drifting.image, first.image);
      assert.notDeepEqual(drifting.stars, first.stars);
      game.reducedMotion = true;
      const reduced = drawSky();
      game.camera.x += 3400;
      game.camera.y -= 1900;
      assert.deepEqual(drawSky(), reduced);
      game.width = 340;
      game.height = 720;
      const mobile = drawSky();
      assert.ok(mobile.stars.length > 25 && mobile.stars.length < first.stars.length);
      assert.ok(mobile.image[2] > game.width && mobile.image[3] > game.height);
      assert.equal(rasterizations, 1);
    } finally {
      game.destroy();
    }

    const shapes = new Set();
    const transforms = [];
    ctx.scale = (...args) => transforms.push(args);
    for (const hero of CHARACTERS) {
      stars.length = 0;
      transforms.length = 0;
      drawSkull(ctx, 45, 45, 48, hero.color, hero.id, 0, 1, { facing: -1, walking: true });
      assert.ok(transforms.some(([xScale]) => xScale < 0), hero.name);
      const resting = JSON.stringify(stars);
      shapes.add(resting);
      stars.length = 0;
      drawSkull(ctx, 45, 45, 48, hero.color, hero.id, .2, 1, { facing: -1, walking: true });
      assert.notEqual(JSON.stringify(stars), resting, hero.name);
    }
    assert.equal(shapes.size, CHARACTERS.length);
  });
});

test('2D 图鉴肖像覆盖 36 种形象及首领阶段，无法绘制时保留图示回退', () => {
  withHeadlessArena((canvas, ctx) => {
    canvas.width = 84;
    canvas.height = 70;
    const transformations = [];
    let colors = [];
    let stackDepth = 0;
    let clears = 0;
    ctx.save = () => { stackDepth++; };
    ctx.restore = () => { stackDepth--; assert.ok(stackDepth >= 0); };
    ctx.clearRect = (...args) => { assert.deepEqual(args, [0, 0, 84, 70]); clears++; };
    ctx.fill = () => colors.push(ctx.fillStyle);
    ctx.stroke = () => colors.push(ctx.strokeStyle);
    ctx.translate = (...args) => transformations.push(args);
    for (const enemy of ENEMIES) {
      colors = [];
      assert.equal(renderEnemyPortrait2D(canvas, enemy.id, 0, 1), true, enemy.name);
      assert.ok(colors.length >= 5, enemy.name);
      assert.equal(stackDepth, 0, enemy.name);
    }
    assert.equal(clears, 36);

    colors = [];
    assert.equal(renderEnemyPortrait2D(canvas, 'boss', 0, 1), true);
    const first = [...colors];
    colors = [];
    assert.equal(renderEnemyPortrait2D(canvas, 'boss', 0, 4), true);
    assert.notDeepEqual(colors, first);

    transformations.length = 0;
    assert.equal(renderEnemyPortrait2D(canvas, 'pikamouse', 0), true);
    const still = transformations.slice();
    transformations.length = 0;
    assert.equal(renderEnemyPortrait2D(canvas, 'pikamouse', .2), true);
    assert.notDeepEqual(transformations, still);
    assert.equal(stackDepth, 0);

    assert.equal(renderEnemyPortrait2D(canvas, '__proto__'), false);
    assert.equal(renderEnemyPortrait2D({ width: 84, height: 0, getContext: canvas.getContext }, 'ghost'), false);
    assert.equal(renderEnemyPortrait2D({ width: 84, height: 70, getContext: () => null }, 'ghost'), false);
    assert.equal(clears, 40);
  });
});

test('v362.0.0 Infinite Stages: runs never terminate by time or 3rd boss across standard, endless & daily while player lives', () => {
  withHeadlessArena((canvas) => {
    for (const mode of ['standard', 'endless', 'daily']) {
      const endEvents = [];
      const storyEvents = [];
      const g = new ArenaGame(canvas, {
        /** 收集结束回调结果。 */
        onEnd: (res) => endEvents.push(res),
        /** 收集无限星章剧情、天象与首领播报事件。 */
        onEvent: (ev) => {
          if (ev.type === 'story' || ev.type === 'celestial' || ev.type === 'bossDefeated' || ev.type === 'wave') storyEvents.push(ev);
        },
      });
      g.start({ mode, characterId: 'sovereign', seed: `inf-${mode}`, sound: false });
      g.player.hp = 99999;
      g.stats.maxHp = 99999;

      g.time = 298;
      for (let step = 0; step < 120; step++) {
        g.player.hp = 99999;
        g.enemies.length = 0;
        g.enemyShots.length = 0;
        g.update(0.04);
        if (g.state === 'upgrade') g.chooseUpgrade(g.pendingChoices[0]);
      }
      assert.equal(g.state, 'playing', `${mode} mode must NEVER auto-end when crossing 300s (05:00)`);
      assert.equal(endEvents.length, 0);

      while (g.bosses < 4) {
        const activeBoss = g.enemies.find((e) => e.boss && !e.dead) || g.spawnBoss();
        g.hit(activeBoss, 999999, true);
        if (g.state === 'upgrade') g.chooseUpgrade(g.pendingChoices[0]);
      }
      assert.equal(g.state, 'playing', `${mode} mode must keep running past Stage 3 & Stage 4 bosses`);
      assert.equal(g.dawnCleared, true, `${mode} mode must mark Dawn milestone cleared after Stage 3 boss`);
      assert.ok(g.chapter >= 5, `${mode} mode must advance into Chapter 5+`);
      assert.ok(g.stageWarpTimer > 0, 'Stage breakthrough warp animation timer must trigger');
      assert.ok(storyEvents.some((e) => e.type === 'story' || e.type === 'bossDefeated'), 'Infinite narrative events must fire');
      if (mode !== 'daily') {
        assert.ok(g.celestialEvent && g.celestialTimer > 0, 'Advancing infinite chapters must awaken a celestial phenomenon in non-daily modes');
      } else {
        assert.equal(g.celestialEvent, null, 'Daily mode must remain strictly deterministic with zero random celestial phenomena');
      }

      g.render();
      g.finish(false);
      assert.equal(g.state, 'ended');
      assert.equal(endEvents.length, 1);
      assert.equal(endEvents[0].won, true);
      assert.ok(endEvents[0].chapter >= 5);

      const save = createDefaultSave();
      const recorded = recordRun(save, endEvents[0]);
      assert.equal(recorded.qualified, true);
      assert.equal(save.stats.wins, mode === 'endless' ? 0 : 1);
      g.destroy();
    }
  });
});

test('v362.0.0 Biome & Level Differentiated Monsters: 8 stepped-difficulty biomes, 36 species & bespoke high-tier combat mechanics', () => {
  assert.equal(ENEMIES.length, 36);
  assert.equal(new Set(ENEMIES.map((e) => e.color)).size, 36);
  assert.deepEqual(
    ENEMIES.map((e) => e.id),
    ['ghost', 'bat', 'pikamouse', 'snowking', 'tmallcat', 'jddog', 'strawpirate', 'ggbondpig', 'totorospirit', 'sootsprite', 'slime', 'squirturtle', 'foxspirit', 'reindeerdoc', 'mage', 'charger', 'monkeyking', 'leafninja', 'sentinel', 'superqiang', 'charwyvern', 'nofaceghost', 'gengarghost', 'calciferflame', 'wraith', 'saiyangoku', 'ultrahero', 'bullking', 'prism', 'baltanclaw', 'valkyrie', 'psychicmew', 'dragonkoron', 'colossus', 'leviathan', 'boss']
  );

  const sanctuary = getBiomeMonsterProfile('sanctuary');
  const emerald = getBiomeMonsterProfile('emerald');
  const frost = getBiomeMonsterProfile('frost');
  const necropolis = getBiomeMonsterProfile('necropolis');
  assert.equal(sanctuary.tier, 1);
  assert.equal(emerald.tier, 2);
  assert.equal(frost.tier, 3);
  assert.equal(necropolis.tier, 4);
  assert.ok(sanctuary.hpMul < emerald.hpMul && emerald.hpMul < frost.hpMul && frost.hpMul < necropolis.hpMul);
  assert.ok(sanctuary.xpMul < emerald.xpMul && emerald.xpMul < frost.xpMul && frost.xpMul < necropolis.xpMul);
  assert.equal(Object.keys(BIOME_MONSTER_PROFILES).length, 8);
  assert.equal(Object.keys(BIOME_SCENIC_WONDERS).length, 8);

  withHeadlessArena((canvas) => {
    const g = new ArenaGame(canvas, {});
    g.start({ mode: 'standard', characterId: 'archon', seed: 'biome-diff-seed', sound: false });

    g.player.x = 0;
    g.player.y = 0;
    g.level = 1;
    g.chapter = 1;
    const lowGhost = g.spawnEnemy('ghost');
    assert.equal(getWorldBiome(0, 0).id, 'sanctuary');

    g.player.x = -1200;
    g.player.y = 1200;
    g.level = 18;
    g.chapter = 7;
    const highGhost = g.spawnEnemy('ghost');
    assert.equal(highGhost.biomeId, 'necropolis');
    assert.equal(highGhost.hazardTier, 4);
    assert.ok(highGhost.maxHp > lowGhost.maxHp * 2.4);
    assert.ok(highGhost.damage > lowGhost.damage * 2.0);
    assert.ok(highGhost.xp > lowGhost.xp);

    // Sentinel frontal tower shield
    const sentinel = g.spawnEnemy('sentinel');
    sentinel.x = g.player.x + 60;
    sentinel.y = g.player.y;
    sentinel.shieldX = -1;
    sentinel.shieldY = 0;
    const hpBefore = sentinel.hp;
    g.shots.push({
      x: sentinel.x - 4,
      y: sentinel.y,
      vx: 500,
      vy: 0,
      r: 8,
      damage: 40,
      crit: false,
      life: 1,
      pierce: 0,
      hits: new Set(),
      angle: 0,
      heroId: 'archon',
    });
    g.update(0.016);
    const dealtFrontal = hpBefore - sentinel.hp;
    assert.ok(dealtFrontal > 20 && dealtFrontal < 35);

    // Prism 3-way tri-beam volley
    const prism = g.spawnEnemy('prism');
    prism.x = g.player.x + 240;
    prism.y = g.player.y;
    prism.attack = 0.01;
    const shotsBefore = g.enemyShots.length;
    g.update(0.02);
    assert.equal(g.enemyShots.length, shotsBefore + 3);
    assert.ok(g.enemyShots.slice(-3).every((b) => b.prism === true));

    // Valkyrie twin curved fiery feather blades
    const valkyrie = g.spawnEnemy('valkyrie');
    valkyrie.x = g.player.x + 210;
    valkyrie.y = g.player.y;
    valkyrie.attack = 0.01;
    const beforeValk = g.enemyShots.length;
    g.update(0.02);
    const valkShots = g.enemyShots.slice(beforeValk);
    assert.equal(valkShots.length, 2);
    assert.ok(valkShots.every((b) => b.feather === true && Math.abs(b.curve) > 1.0));

    // Colossus 3 destructible orbiting rock shields absorbing 32% damage per plate
    const colossus = g.spawnEnemy('colossus');
    assert.equal(colossus.rockShields, 3);
    colossus.frostPlates = 0;
    const colHp0 = colossus.hp;
    g.hit(colossus, 100, false, false);
    assert.equal(colossus.rockShields, 2);
    assert.ok(Math.abs((colHp0 - colossus.hp) - 68) < 1e-6);

    // Leviathan 3 gently homing dark-tide vortex star-bubbles
    const leviathan = g.spawnEnemy('leviathan');
    leviathan.x = g.player.x + 250;
    leviathan.y = g.player.y + 40;
    leviathan.attack = 0.01;
    const beforeLev = g.enemyShots.length;
    g.update(0.02);
    const levShots = g.enemyShots.slice(beforeLev);
    assert.equal(levShots.length, 3);
    assert.ok(levShots.every((b) => b.vortex === true));

    g.render();
    g.destroy();
  });
});

test('v362.0.0 6 Astral Field Relics, 4 Dynamic Celestial Phenomena & 8 Scenic Wonders work across infinite chapters', () => {
  assert.equal(ASTRAL_FIELD_RELICS.length, 6);
  assert.equal(CHAPTER_CELESTIAL_PHENOMENA.length, 4);
  assert.equal(INFINITE_BOSS_LINEAGES.length, 4);

  for (const biomeId of Object.keys(BIOME_MONSTER_PROFILES)) {
    const wonder = getBiomeScenicWonder(biomeId);
    assert.equal(wonder.id, biomeId);
    assert.ok(wonder.name.length >= 4 && wonder.storyHook.length >= 8);
  }

  for (let ch = 1; ch <= 24; ch++) {
    const ph = getCelestialPhenomenon(ch);
    const story = getInfiniteStageNarrative(ch, ch % 2 === 0 ? 'necropolis' : 'frost', 'seraph', ph.id);
    assert.equal(story.chapter, ch);
    assert.ok(story.title.includes(`第 ${ch} 星章`));
    assert.ok(story.wonderName.length >= 4);
    assert.ok(story.line.length >= 16);
  }
  for (let w = 1; w <= 36; w++) {
    assert.ok(getWaveAnnouncement(w).includes(`第 ${w} 波`));
  }

  withHeadlessArena((canvas) => {
    const g = new ArenaGame(canvas, {});
    g.start({ mode: 'standard', characterId: 'bone', seed: 'relic-celestial-seed', sound: false });

    assert.equal(g.collectRelic(g.spawnRelic('star_blade')), true);
    assert.ok(g.relicBladeTimer >= 12);
    g.skillCooldown = 8;
    g.dashCooldown = 3;
    const foe = g.spawnEnemy('charger');
    assert.equal(g.collectRelic(g.spawnRelic('chrono_hourglass')), true);
    assert.equal(g.skillCooldown, 0);
    assert.equal(g.dashCooldown, 0);
    assert.ok(foe.slow >= 4.0);
    assert.equal(g.collectRelic(g.spawnRelic('aurora_plume')), true);
    assert.ok(g.relicPlumeTimer >= 12);
    g.player.hp = 40;
    assert.equal(g.collectRelic(g.spawnRelic('nova_chalice')), true);
    assert.ok(g.player.hp > 40);

    const drumTarget = g.spawnEnemy('sentinel');
    drumTarget.x = g.player.x + 80;
    drumTarget.y = g.player.y;
    const drumHpBefore = drumTarget.hp;
    assert.equal(g.collectRelic(g.spawnRelic('thunder_drum')), true);
    assert.ok(g.relicDrumTimer >= 12);
    g.update(0.04);
    assert.ok(drumTarget.hp < drumHpBefore);

    g.petShots.length = 0;
    assert.equal(g.collectRelic(g.spawnRelic('dragon_seal')), true);
    assert.ok(g.relicDragonTimer >= 12);
    g.update(0.04);
    assert.ok(g.petShots.some((ps) => ps.dragon === true));
    g.aegisCharges = 0;
    g.upgrades.shield = 0;
    g.player.invincible = 0;
    g.player.hp = 100;
    g.hurt(25);
    assert.equal(g.player.hp, 80);
    assert.equal(g.relicsCollected, 6);

    const evMeteor = g.triggerCelestialPhenomenon('meteor_shower');
    assert.equal(evMeteor.id, 'meteor_shower');
    const gemsBefore = g.gems.length;
    for (let i = 0; i < 24; i++) g.update(0.04);
    assert.ok(g.gems.length > gemsBefore || g.meteors.length > 0);

    g.triggerCelestialPhenomenon('supernova_crest');
    g.relicBladeTimer = 0;
    g.frenzyTimer = 0;
    g.fire();
    assert.ok(g.fireTimer < g.stats.interval * 0.9);

    g.render();
    g.destroy();
  });
});

test('v362.0.0 8-Point Superweapon Synergies & 4 High-Tier Boss Signature Mechanics work end-to-end', () => {
  assert.equal(SYNERGIES.length, 8);
  assert.equal(Object.keys(EVOLUTION_EPIGRAPHS).length, 8);

  const lanceHint = getUpgradeSynergyHint('pierce', { pierce: 2, crit: 4 });
  assert.ok(lanceHint?.ready === true && lanceHint.text.includes('破晓贯星枪'));
  const picked = pickAutoUpgradeChoice(['magnet', 'pierce', 'luck'], { pierce: 2, crit: 4 }, { enabled: true, synergyFirst: true });
  assert.equal(picked, 'pierce', 'Auto-upgrade must prioritize completing ready Star-Lance superweapon');

  withHeadlessArena((canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, {
      /** 捕获最新 HUD 状态负载。 */
      onHud: (h) => { latestHud = h; },
    });
    g.start({ mode: 'standard', characterId: 'bone', seed: 'superweapons-bosses-362', sound: false });

    // 1. Star-Lance (`pierce >= 3 && crit >= 4`)
    g.upgrades.pierce = 3;
    g.upgrades.crit = 4;
    g.checkEvolutions();
    assert.equal(g.evolutions.has('lance'), true);
    const target = g.spawnEnemy('colossus');
    target.x = g.player.x + 120;
    target.y = g.player.y;
    g.shots.length = 0;
    g.fireCount = 0;
    g.fire();
    g.fire();
    g.fire();
    const lanceShot = g.shots.find((s) => s.starLance === true);
    assert.ok(lanceShot && lanceShot.pierce >= 12 && lanceShot.crit === true, '3rd volley must unleash a 12-pierce Star-Lance bolt');

    // 2. Solar-Aegis (`shield >= 4 && vitality >= 4`)
    g.player.hp = 45;
    g.upgrades.shield = 4;
    g.upgrades.vitality = 4;
    g.stats.maxHp = 220;
    g.checkEvolutions();
    assert.equal(g.evolutions.has('aegis'), true);
    assert.ok(g.player.hp >= 80);
    g.enemyShots.push({ x: g.player.x + 40, y: g.player.y, vx: 0, vy: 0, r: 6, life: 3, damage: 12, boss: false });
    g.triggerSolarAegisPulse();
    assert.equal(g.enemyShots.length, 0, 'Solar-Aegis pulse must clear nearby non-boss enemy projectiles');

    // 3. Crimson-Lotus (`vampirism >= 4 && regen >= 4`)
    g.upgrades.vampirism = 4;
    g.upgrades.regen = 4;
    g.checkEvolutions();
    assert.equal(g.evolutions.has('crimson'), true);
    g.player.hp = 90;
    target.x = g.player.x + 70;
    target.y = g.player.y;
    const tgtHpBefore = target.hp;
    g.lotusPulseTimer = 0.01;
    g.update(0.02);
    assert.ok(target.hp < tgtHpBefore && g.player.hp > 90, 'Crimson-Lotus pulse must damage nearby enemies and restore HP');

    // 4. Galaxy-Vortex (`range >= 4 && size >= 4`)
    g.upgrades.range = 4;
    g.upgrades.size = 4;
    g.checkEvolutions();
    assert.equal(g.evolutions.has('galaxy'), true);
    const pullFoe = g.spawnEnemy('ghost');
    pullFoe.x = g.player.x + 150;
    pullFoe.y = g.player.y;
    pullFoe.speed = 0;
    g.galaxyVortexTimer = 0.01;
    g.update(0.02);
    assert.equal(g.gravityWells.length, 1, 'Galaxy-Vortex must spawn a gravity well on enemy cluster');
    const well = g.gravityWells[0];
    well.x = pullFoe.x + 50;
    well.y = pullFoe.y;
    const distBefore = Math.hypot(pullFoe.x - well.x, pullFoe.y - well.y);
    g.update(0.04);
    const distAfter = Math.hypot(pullFoe.x - well.x, pullFoe.y - well.y);
    assert.ok(distAfter < distBefore, 'Gravity well must pull non-boss enemies toward singularity');
    const farGem = { x: well.x + 90, y: well.y, value: 10, attracted: false };
    g.gems.push(farGem);
    well.life = 0.01;
    g.update(0.03);
    assert.equal(farGem.attracted, true, 'Collapsing gravity well must magnetize nearby XP stars');

    // 5. High-Tier Boss Signature Mechanics across Stages 4, 5, 6 & 7
    g.bossesSpawned = 3;
    const boss4 = g.spawnBoss(); // Stage 4: dragon_emperor -> dragon_pillars
    assert.equal(boss4.mechanicId, 'dragon_pillars');
    assert.ok(getInfiniteBossNarrative(4, 'spawn').includes(boss4.mechanicName));
    const pillars = g.castBossSignatureSkill(boss4, 1, 0);
    assert.equal(pillars.length, 3);
    for (const pHz of pillars) pHz.warmup = 0.01;
    g.update(0.03);
    assert.ok(pillars.every((pHz) => pHz.erupted === true));
    boss4.dead = true;

    const boss5 = g.spawnBoss(); // Stage 5: nova_arbiter -> arbiter_cross
    assert.equal(boss5.mechanicId, 'arbiter_cross');
    const cross = g.castBossSignatureSkill(boss5, 1, 0);
    assert.equal(cross.kind, 'arbiter_cross');
    cross.warmup = 0;
    const ang0 = cross.angle;
    g.update(0.04);
    assert.ok(cross.angle > ang0);
    boss5.dead = true;

    const boss6 = g.spawnBoss(); // Stage 6: void_sovereign -> void_rift
    assert.equal(boss6.mechanicId, 'void_rift');
    const rift = g.castBossSignatureSkill(boss6, 1, 0);
    assert.equal(rift.kind, 'void_rift');
    rift.warmup = 0.01;
    const shotsBeforeRift = g.enemyShots.length;
    g.update(0.03);
    assert.equal(rift.erupted, true);
    assert.ok(g.enemyShots.length >= shotsBeforeRift + 8);
    boss6.dead = true;

    const boss7 = g.spawnBoss(); // Stage 7: dawn_celestial -> celestial_orbs
    assert.equal(boss7.mechanicId, 'celestial_orbs');
    const orbs = g.castBossSignatureSkill(boss7, 1, 0);
    assert.equal(orbs.length, 3);
    assert.equal(boss7.orbShieldActive, true);
    g.emitHud();
    assert.equal(latestHud.boss.orbShieldActive, true);
    assert.equal(latestHud.boss.orbCount, 3);

    const hpShield0 = boss7.hp;
    g.hit(boss7, 200, false, false);
    assert.equal(hpShield0 - boss7.hp, 110, 'Active celestial orbs must grant 45% damage mitigation to Dawn Celestial');

    for (const orb of orbs) g.hit(orb, 99999, true, false);
    assert.equal(boss7.orbShieldActive, false);
    assert.ok(boss7.vulnerableTimer > 3.0);
    const hpVuln0 = boss7.hp;
    g.hit(boss7, 200, false, false);
    assert.equal(hpVuln0 - boss7.hp, 270, 'Vulnerable boss must take +35% amplified damage');

    g.render();
    g.destroy();
  });
});

test('v362.0.0 3D & 2D Sculpted Art: Lv.20+ Seraph Regalia, 8 Superweapons, 4 Boss Signature Hazards, 24 Monsters & 6 Relics keep strict mesh invariants', () => {
  assert.equal(Object.keys(HERO_ARSENAL_PROFILES).length, 12);

  for (const hero of CHARACTERS) {
    const arsenal = getHeroArsenalProfile(hero.id);
    const rLv1 = createMock3DRenderer();
    draw3DSurvivorHero(rLv1, { variant: hero.id, boneColor: hero.color, time: 1.5, walking: true, attackPulse: 0.4, heroLevel: 1 });
    const rLv22 = createMock3DRenderer();
    draw3DSurvivorHero(rLv22, { variant: hero.id, boneColor: hero.color, time: 1.5, walking: true, attackPulse: 0.4, heroLevel: 22 });

    for (const mr of [rLv1, rLv22]) {
      assert.equal(mr.stack.depth, 0);
      assert.equal(mr.calls.filter((c) => c.meshName === 'head').length, 1);
      assert.equal(mr.calls.filter((c) => c.meshName === 'gem').length, 0);
    }
    assert.ok(rLv22.calls.length > rLv1.calls.length + 9);

    const rShot = createMock3DRenderer();
    draw3DHeroWeaponShot(rShot, { x: 20, y: -15, r: 6, crit: true, boneStorm: true, angle: 0.5 }, hero.id, 1.4, false, true);
    assert.equal(rShot.stack.depth, 0);
    assert.equal(rShot.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);

    const rLance = createMock3DRenderer();
    draw3DHeroWeaponShot(rLance, { x: 20, y: -15, r: 9, crit: true, starLance: true, angle: 0.5 }, hero.id, 1.4, false, false);
    assert.equal(rLance.stack.depth, 0);
    assert.equal(rLance.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rLance.calls.length >= 5);

    const rBurst = createMock3DRenderer();
    draw3DSkillBurst(rBurst, { kind: hero.id, x: 0, y: 0, age: 0.3, duration: 0.95, color: arsenal.accentColor }, 1.4);
    assert.equal(rBurst.stack.depth, 0);
    assert.equal(rBurst.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  const rAuras = createMock3DRenderer();
  draw3DSuperweaponAuras(rAuras, 0, 0, new Set(['aegis', 'crimson']), 2.0, false);
  assert.equal(rAuras.stack.depth, 0);
  assert.equal(rAuras.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rAuras.calls.length >= 12);

  const rWell = createMock3DRenderer();
  draw3DGravityWell(rWell, { x: 40, y: -30, r: 145 }, 1.8, false);
  assert.equal(rWell.stack.depth, 0);
  assert.equal(rWell.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);

  for (const hz of [
    { kind: 'dragon_pillar', x: 30, y: 20, r: 50, warmup: 0 },
    { kind: 'arbiter_cross', x: 0, y: 0, angle: 0.4, length: 340, warmup: 0 },
    { kind: 'void_rift', x: -40, y: 50, r: 135, warmup: 0 },
  ]) {
    const rhz = createMock3DRenderer();
    draw3DBossHazard(rhz, hz, 1.9, false);
    assert.equal(rhz.stack.depth, 0);
    assert.equal(rhz.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rhz.calls.length >= 4);
  }

  for (let stage = 4; stage <= 7; stage++) {
    const bp = getInfiniteBossProfile(stage);
    const rb = createMock3DRenderer();
    draw3DArenaEnemy(
      rb,
      {
        kind: 'boss',
        boss: true,
        stage,
        name: bp.name,
        crestColor: bp.color,
        r: 45,
        age: 2.1,
        telegraph: 0.35,
        orbShieldActive: stage === 7,
        vulnerableTimer: stage === 6 ? 2.0 : 0,
      },
      2.1,
      false,
      0.1
    );
    assert.equal(rb.stack.depth, 0);
    assert.equal(rb.calls.filter((c) => c.meshName === 'head').length, 1);
    assert.equal(rb.calls.filter((c) => c.meshName === 'gem').length, 0);
  }

  const expectedHeads = { sentinel: 1, wraith: 1, prism: 0, valkyrie: 1, colossus: 1, leviathan: 0, boss_orb: 0 };
  for (const [kind, headCount] of Object.entries(expectedHeads)) {
    const re = createMock3DRenderer();
    draw3DArenaEnemy(
      re,
      { kind, bossOrb: kind === 'boss_orb', r: 20, age: 1.4, telegraph: 0.3, elite: kind !== 'boss_orb', hazardTier: 4, crestColor: '#e854b8', rockShields: 3 },
      1.4,
      false,
      0.2
    );
    assert.equal(re.stack.depth, 0);
    assert.equal(re.calls.filter((c) => c.meshName === 'head').length, headCount);
    assert.equal(re.calls.filter((c) => c.meshName === 'gem').length, 0);
  }

  for (const flags of [{ prism: true }, { feather: true }, { vortex: true }]) {
    const rs = createMock3DRenderer();
    draw3DArenaEnemyShot(rs, { x: 40, y: 20, vx: 120, vy: 60, r: 7, ...flags }, 1.2, false);
    assert.equal(rs.stack.depth, 0);
    assert.equal(rs.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  for (const wonder of Object.values(BIOME_SCENIC_WONDERS)) {
    const rw = createMock3DRenderer();
    draw3DBiomeScenicWonder(rw, wonder, 2.0, false);
    assert.equal(rw.stack.depth, 0);
    assert.equal(rw.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  for (const phenom of CHAPTER_CELESTIAL_PHENOMENA) {
    const rp = createMock3DRenderer();
    draw3DCelestialPhenomenon(
      rp,
      { player: { x: 0, y: 0 }, celestialEvent: phenom, celestialTimer: 10, meteors: [{ x: 45, y: -30, progress: 0.4, r: 88 }] },
      { x: 0, y: 0 },
      2.2,
      false
    );
    assert.equal(rp.stack.depth, 0);
    assert.equal(rp.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  for (const relic of ASTRAL_FIELD_RELICS) {
    const rr = createMock3DRenderer();
    draw3DAstralRelic(rr, { id: 1, kind: relic.id, color: relic.color, x: 50, y: -30, r: 20 }, 1.8, false);
    assert.equal(rr.stack.depth, 0);
    assert.equal(rr.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  const rWarp = createMock3DRenderer();
  draw3DStageBreakthroughWarp(rWarp, 0, 0, 2.4, true, 2.0, false);
  assert.equal(rWarp.stack.depth, 0);
  assert.equal(rWarp.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);

  withHeadlessArena((_canvas, ctx) => {
    for (const hero of CHARACTERS) {
      drawSkull(ctx, 64, 64, 48, hero.color, hero.id, 1.2, 22);
    }
  });

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  assert.equal(indexHtml, survivorHtml);
  assert.match(indexHtml, /id="infinite-boss-grid"/);
  assert.match(indexHtml, /id="boss-mechanic"/);
});

test('v363.0.0: 12 hero awakened divine ultimates & boss 50% HP phase-2 overdrive work with 3D/2D parity', () => {
  assert.equal(Object.keys(HERO_SKILL_AWAKENINGS).length, 12);

  withHeadlessArena((canvas) => {
    for (const hero of CHARACTERS) {
      let lastHud = null;
      const g = new ArenaGame(canvas, {
        onHud(h) {
          lastHud = h;
        },
      });
      g.start({
        mode: 'standard',
        characterId: hero.id,
        meta: createDefaultSave().meta,
        reducedMotion: false,
        sound: false,
      });

      assert.equal(g.isHeroSkillAwakened(), false);
      if (hero.id === 'bone' || hero.id === 'witch' || hero.id === 'rogue' || hero.id === 'paladin') {
        g.evolutions.add('lance');
      } else {
        g.level = 12;
      }
      assert.equal(g.isHeroSkillAwakened(), true);

      g.player.hp = Math.max(10, Math.round(g.stats.maxHp * 0.45));
      g.enemies.push({
        id: 700,
        kind: 'ghost',
        x: g.player.x + 120,
        y: g.player.y,
        r: 18,
        hp: 9999,
        maxHp: 9999,
        speed: 30,
        damage: 10,
        xp: 10,
        age: 1,
        flash: 0,
        slow: 0,
        orbitHit: 0,
        attack: 5,
        telegraph: 0,
      });

      g.skillCooldown = 0;
      assert.equal(g.castHeroSkill(), true);
      const awk = getHeroSkillAwakening(hero.id);
      assert.equal(lastHud.skillAwakened, true);
      assert.equal(lastHud.skillName, awk.awakenedName);
      const burst = g.skillBursts.at(-1);
      assert.equal(burst.awakened, true);

      if (hero.id === 'bone') {
        assert.equal(g.shots.filter((s) => s.boneStorm).length, 14);
      } else if (hero.id === 'witch') {
        assert.equal(g.gravityWells.length >= 1, true);
      } else if (hero.id === 'rogue') {
        assert.equal(g.shots.filter((s) => s.starLance && s.pierce === 12).length, 2);
      } else if (hero.id === 'paladin') {
        assert.equal(g.aegisCharges >= 2, true);
      } else if (hero.id === 'corsair') {
        assert.equal(g.gems.filter((gm) => gm.rare).length >= 3, true);
      } else if (hero.id === 'archon') {
        assert.equal(g.relicDrumTimer >= 5.0, true);
      } else if (hero.id === 'seraph') {
        assert.equal(g.shots.length >= 20, true);
      } else if (hero.id === 'sovereign') {
        assert.equal(g.relicDragonTimer >= 6.0, true);
      }

      const rb = createMock3DRenderer();
      draw3DSkillBurst(rb, burst, 0.35, false);
      assert.equal(rb.stack.depth, 0);
      assert.equal(rb.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);

      g.render();
      g.destroy();
    }

    // 验证第 4..7 阶四脉首领在半血触发二阶蚀日狂暴及绝技全面强化
    const events = [];
    let bossHud = null;
    const gb = new ArenaGame(canvas, {
      onEvent(ev) {
        events.push(ev);
      },
      onHud(h) {
        bossHud = h;
      },
    });
    gb.start({
      mode: 'standard',
      characterId: 'bone',
      meta: createDefaultSave().meta,
      reducedMotion: false,
      sound: false,
    });

    for (const stage of [4, 5, 6, 7]) {
      gb.enemies.length = 0;
      gb.bossHazards.length = 0;
      gb.enemyShots.length = 0;
      gb.bossesSpawned = stage - 1;
      const boss = gb.spawnBoss();
      assert.equal(boss.stage, stage);
      const baseSpeed = boss.speed;
      assert.equal(boss.enraged, false);

      gb.hit(boss, boss.maxHp * 0.55, true, false);
      assert.equal(boss.enraged, true);
      assert.ok(boss.speed > baseSpeed * 1.12);
      assert.equal(bossHud.boss.enraged, true);

      const res = gb.castBossSignatureSkill(boss, 1, 0);
      if (stage === 4) {
        assert.equal(Array.isArray(res) && res.length, 4);
      } else if (stage === 5) {
        assert.ok(res.rotSpeed >= 1.04);
      } else if (stage === 6) {
        assert.equal(res.r, 155);
        res.warmup = 0.01;
        gb.update(0.02);
        assert.ok(gb.enemyShots.filter((s) => s.feather && s.curve).length >= 12);
      } else if (stage === 7) {
        assert.equal(Array.isArray(res) && res.length, 4);
      }

      const rBoss = createMock3DRenderer();
      draw3DArenaEnemy(rBoss, boss, 1.5, false);
      assert.equal(rBoss.stack.depth, 0);
      assert.equal(rBoss.calls.filter((c) => c.meshName === 'head').length, 1);
      assert.equal(rBoss.calls.filter((c) => c.meshName === 'gem').length, 0);
    }
    assert.ok(events.some((ev) => ev.type === 'boss-enrage'));
    gb.render();
    gb.destroy();
  });
});

test('v364.0.0: high-tier star-chapter Astral God Relic Resonance Tree, ascended boss relics & Pantheon Crown work end-to-end', () => {
  assert.equal(ASTRAL_RELIC_RESONANCES.length, 3);
  assert.equal(ASTRAL_PANTHEON_APEX.id, 'genesis_pantheon');

  const preDawnTree = evaluateRelicResonanceTree({ star_blade: 1, dragon_seal: 1 }, 3);
  assert.equal(preDawnTree.branches.imperial_armory, 0);

  const ch4Tree = evaluateRelicResonanceTree({ star_blade: 1, dragon_seal: 1 }, 4);
  assert.equal(ch4Tree.branches.imperial_armory, 1);
  assert.equal(ch4Tree.pantheon, false);

  const tier2Tree = evaluateRelicResonanceTree({ star_blade: 2, dragon_seal: 1 }, 5);
  assert.equal(tier2Tree.branches.imperial_armory, 2);

  withHeadlessArena((canvas) => {
    const events = [];
    let lastHud = null;
    let endReport = null;
    const g = new ArenaGame(canvas, {
      onEvent(ev) {
        events.push(ev);
      },
      onHud(h) {
        lastHud = h;
      },
      onEnd(res) {
        endReport = res;
      },
    });
    g.start({
      mode: 'standard',
      characterId: 'bone',
      meta: createDefaultSave().meta,
      reducedMotion: false,
      sound: false,
    });

    // 第 3 章先收集天剑龙皇脉双圣记入账本，跃迁至第 4 高阶星章后立即觉醒Ⅰ阶（16s 延长时间）
    g.chapter = 3;
    assert.equal(g.collectRelic(g.spawnRelic('star_blade', g.player.x + 12, g.player.y)), true);
    assert.equal(g.relicResonance.branches.imperial_armory, 0);
    g.advanceInfiniteChapter(4, 'sanctuary');
    const relDragon = g.spawnRelic('dragon_seal', g.player.x + 14, g.player.y);
    assert.equal(g.collectRelic(relDragon), true);
    assert.equal(g.relicResonance.branches.imperial_armory, 1);
    assert.equal(g.relicDragonTimer, 16);

    // 击败第 4 阶飞升首领必掉真·星神遗物（ascended = true，单枚直充 +2 共鸣点）
    g.bossesSpawned = 3;
    const boss4 = g.spawnBoss();
    assert.equal(boss4.stage, 4);
    g.hit(boss4, boss4.maxHp + 500, true, false);
    const ascendedDrop = g.relics.find((r) => !r.collected && r.ascended);
    assert.ok(ascendedDrop);
    assert.match(ascendedDrop.name, /^真·/);

    // 点亮全部三脉并推进至第 6 星章 -> 激活三大Ⅱ阶主动神迹 + 诸天星神万象冕
    const r1 = g.spawnRelic('star_blade', g.player.x, g.player.y, { ascended: true });
    const r2 = g.spawnRelic('chrono_hourglass', g.player.x, g.player.y, { ascended: true });
    const r3 = g.spawnRelic('thunder_drum', g.player.x, g.player.y);
    const r4 = g.spawnRelic('aurora_plume', g.player.x, g.player.y, { ascended: true });
    const r5 = g.spawnRelic('nova_chalice', g.player.x, g.player.y);
    for (const rel of [r1, r2, r3, r4, r5]) g.collectRelic(rel);
    g.advanceInfiniteChapter(6, 'forge');

    assert.equal(g.relicResonance.branches.imperial_armory, 2);
    assert.equal(g.relicResonance.branches.chrono_tempest, 2);
    assert.equal(g.relicResonance.branches.aurora_sanctuary, 2);
    assert.equal(g.relicResonance.pantheon, true);
    assert.equal(g.relicResonance.totalTier, 8);
    assert.equal(lastHud.relicResonance.pantheon, true);

    // 验证三大Ⅱ阶主动神迹（赤金帝龙剑气、太虚神雷钟、创世甘露回血清弹与凝盾）
    g.enemies.push({
      id: 910,
      kind: 'sentinel',
      x: g.player.x + 110,
      y: g.player.y,
      r: 20,
      hp: 9999,
      maxHp: 9999,
      speed: 25,
      damage: 12,
      xp: 12,
      age: 1,
      flash: 0,
      slow: 0,
      orbitHit: 0,
      attack: 5,
      telegraph: 0,
    });
    g.player.hp = Math.round(g.stats.maxHp * 0.5);
    const hpBefore = g.player.hp;
    g.enemyShots.push({ x: g.player.x + 60, y: g.player.y, vx: 0, vy: 0, r: 6, life: 3, damage: 10, boss: false });
    g.aegisCharges = 0;
    g.auroraAegisCounter = 1;
    g.imperialSwordTimer = 0.01;
    g.chronoTempestTimer = 0.01;
    g.auroraSanctuaryTimer = 0.01;
    g.update(0.02);

    assert.ok(g.petShots.filter((ps) => ps.imperial && ps.dragon).length >= 2);
    assert.ok(g.enemies.find((e) => e.id === 910).slow >= 1.9);
    assert.ok(g.player.hp > hpBefore);
    assert.equal(g.enemyShots.length, 0);
    assert.ok(g.aegisCharges >= 1);

    // 验证 3D 星神遗物共鸣圣冕与真·星神遗物严格 0 gem / 0 head 与栈平衡
    const rCrown = createMock3DRenderer();
    draw3DRelicResonanceCrown(rCrown, g.player.x, g.player.y, g.relicResonance, 1.6, false);
    assert.equal(rCrown.stack.depth, 0);
    assert.equal(rCrown.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rCrown.calls.length >= 16);

    const rAsc = createMock3DRenderer();
    draw3DAstralRelic(rAsc, { id: 9, kind: 'dragon_seal', color: '#ff9f43', ascended: true, x: 20, y: -15, r: 22 }, 1.2, false);
    assert.equal(rAsc.stack.depth, 0);
    assert.equal(rAsc.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);

    g.render();
    g.finish(false);
    assert.equal(endReport.relicResonanceTier, 8);
    g.destroy();
  });

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="relic-resonance-grid"/);
});

test('v365.0.0: high-tier Astral Covenant Gates, 14s risk-reward trials, permanent stacks & 3D gate geometry work end-to-end', () => {
  assert.equal(ASTRAL_COVENANT_TRIALS.length, 3);

  withHeadlessArena((canvas) => {
    let lastHud = null;
    let endReport = null;
    const g = new ArenaGame(canvas, {
      onHud(h) {
        lastHud = h;
      },
      onEnd(res) {
        endReport = res;
      },
    });
    g.start({
      mode: 'standard',
      characterId: 'bone',
      meta: createDefaultSave().meta,
      reducedMotion: false,
      sound: false,
    });

    // 前 3 章不生成深空星门契约，进入第 4 章后可生成并踏入缔约
    assert.equal(g.spawnCovenantGate('crimson_hunt'), null);
    g.advanceInfiniteChapter(4, 'sanctuary');
    g.covenantGates.length = 0;

    for (const cov of ASTRAL_COVENANT_TRIALS) {
      const gate = g.spawnCovenantGate(cov.id, g.player.x + 8, g.player.y);
      assert.ok(gate);

      const rg = createMock3DRenderer();
      draw3DAstralCovenantGate(rg, gate, 1.4, false);
      assert.equal(rg.stack.depth, 0);
      assert.equal(rg.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
      assert.ok(rg.calls.length >= 7);

      g.render();
      const maxHpBefore = g.stats.maxHp;
      const bonesBefore = g.bonusBones;
      g.update(0.02);
      assert.equal(g.activeCovenant?.id, cov.id);
      assert.equal(lastHud.activeCovenant?.id, cov.id);

      g.activeCovenant.remaining = 0.01;
      g.update(0.02);
      assert.equal(g.activeCovenant, null);
      assert.equal(g.covenantStacks[cov.id], 1);

      if (cov.id === 'crimson_hunt') {
        assert.equal(g.bonusBones, bonesBefore + 18);
      } else if (cov.id === 'eclipse_aegis') {
        assert.equal(g.stats.maxHp, maxHpBefore + 26);
        assert.ok(g.relicVault.star_blade >= 1 && g.relicVault.chrono_hourglass >= 1 && g.relicVault.aurora_plume >= 1);
      }
    }

    assert.equal(g.covenantsCompleted, 3);
    g.finish(false);
    assert.equal(endReport.covenantsCompleted, 3);
    g.destroy();
  });

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="covenant-trial-grid"/);
});

test('v366.0.0: 4 supreme heroes (native 3D + 2D + free trial) & 12 original starport creatures work end-to-end', () => {
  const supremeHeroes = CHARACTERS.filter((c) => c.supreme);
  assert.deepEqual(supremeHeroes.map((c) => c.id), ['xiyin', 'linxue', 'miaoxing', 'yaohua']);
  assert.deepEqual(supremeHeroes.map((c) => c.tier), ['神姬', '仙姬', '星神', '神帝']);
  for (const h of supremeHeroes) {
    const rHero = createMock3DRenderer();
    draw3DSurvivorHero(rHero, {
      variant: h.id,
      time: 1.4,
      walking: true,
      moveBlend: 0.9,
      gaitPhase: 3.1,
      attackPulse: 0.65,
      swingSign: -1,
      skillBurst: 0.5,
      heroLevel: 12,
    });
    assert.equal(rHero.stack.depth, 0, `${h.id} 3D matrix stack balanced`);
    assert.equal(rHero.calls.filter((c) => c.meshName === 'head').length, 1, `${h.id} emits exact 1 head`);
    assert.equal(rHero.calls.filter((c) => c.meshName === 'gem').length, 0, `${h.id} emits 0 gem`);
    assert.ok(rHero.calls.some((c) => c.meshName === 'skirtDome'), `${h.id} uses sculpted 3D pleated skirtDome`);
    assert.ok(rHero.calls.some((c) => c.meshName === 'bootMesh'), `${h.id} uses sculpted 3D articulated bootMesh`);
  }

  const animeMonsters = [
    'pikamouse', 'snowking', 'tmallcat', 'jddog', 'squirturtle', 'foxspirit',
    'monkeyking', 'leafninja', 'charwyvern', 'gengarghost', 'bullking', 'psychicmew',
  ];
  for (const kind of animeMonsters) {
    const rEnemy = createMock3DRenderer();
    draw3DArenaEnemy(rEnemy, { kind, r: 16, age: 1.3, telegraph: 0.25, elite: true, hazardTier: 3, crestColor: '#ffd166' }, 1.3, false, 0.15, { gaitPhase: 2.4, moveBlend: 0.85 });
    assert.equal(rEnemy.stack.depth, 0, `${kind} 3D matrix stack balanced`);
    assert.equal(rEnemy.calls.filter((c) => c.meshName === 'head').length, 1, `${kind} emits exact 1 head`);
    assert.equal(rEnemy.calls.filter((c) => c.meshName === 'gem').length, 0, `${kind} emits 0 gem`);
  }

  for (const shotFlag of [
    { spark: true }, { snowball: true }, { parcel: true }, { bubble: true },
    { rasengan: true }, { fireball: true }, { shadowOrb: true },
    { vortex: true, redThread: true }, { feather: true, windFan: true }, { prism: true, psychic: true },
  ]) {
    const rShot = createMock3DRenderer();
    draw3DArenaEnemyShot(rShot, { x: 10, y: -12, vx: 120, vy: 40, r: 7, ...shotFlag }, 1.2, false);
    assert.equal(rShot.stack.depth, 0);
    assert.equal(rShot.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  withHeadlessArena((canvas) => {
    const g = new ArenaGame(canvas, {});
    g.start({ mode: 'standard', characterId: 'yaohua', seed: 'v366-anime-roster', sound: false });
    const openingKinds = g.enemies.map((e) => e.kind);
    assert.deepEqual(openingKinds, ['strawpirate', 'ggbondpig', 'totorospirit', 'pikamouse', 'snowking', 'tmallcat']);
    for (const kind of animeMonsters) {
      const spawned = g.spawnEnemy(kind);
      assert.equal(spawned.kind, kind);
      spawned.attack = 0.01;
    }
    g.update(0.03);
    assert.ok(g.enemyShots.some((b) => b.spark || b.snowball || b.parcel || b.bubble || b.rasengan || b.fireball || b.shadowOrb));
    g.render();
    g.destroy();
  });

  const appJs = fs.readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
  assert.match(appJs, /resolveActiveHeroId/);
  assert.match(appJs, /data-portrait=/);
  assert.match(appJs, /observeShowcaseCanvases/);
  assert.match(appJs, /免费试玩/);
  const select = appJs.slice(appJs.indexOf('if (heroButton) {'), appJs.indexOf("const buyButton = event.target.closest('[data-buy]')"));
  assert.match(select, /trialHeroId = id/);
  assert.doesNotMatch(select, /unlockCharacter|spendBones/);
  assert.match(appJs, /#unlock-hero[\s\S]+window\.confirm[\s\S]+unlockCharacter\(latest, chosen\)/);
});

test('v367.0.0: 12 additional starport creatures (36 species total, 3D + 2D + bespoke projectiles) work end-to-end', () => {
  const v367Monsters = [
    'strawpirate', 'reindeerdoc',
    'ggbondpig', 'superqiang',
    'totorospirit', 'sootsprite', 'nofaceghost', 'calciferflame',
    'saiyangoku', 'dragonkoron',
    'ultrahero', 'baltanclaw',
  ];
  for (const kind of v367Monsters) {
    assert.ok(ENEMIES.some((e) => e.id === kind), `ENEMIES must register ${kind}`);
    const rEnemy = createMock3DRenderer();
    draw3DArenaEnemy(rEnemy, { kind, r: 17, age: 1.5, telegraph: 0.3, elite: true, hazardTier: 4, crestColor: '#facc15' }, 1.5, false, 0.2);
    assert.equal(rEnemy.stack.depth, 0, `${kind} 3D matrix stack balanced`);
    assert.equal(rEnemy.calls.filter((c) => c.meshName === 'head').length, 1, `${kind} emits exact 1 head`);
    assert.equal(rEnemy.calls.filter((c) => c.meshName === 'gem').length, 0, `${kind} emits 0 gem`);
  }

  const v367ShotFlags = [
    { gumPunch: true }, { lollipop: true }, { acorn: true }, { konpeito: true },
    { sakuraPuff: true }, { goldNugget: true }, { calciferEmber: true },
    { kameWave: true }, { spaciumRay: true }, { clawBeam: true }, { dragonBall: true },
  ];
  for (const shotFlag of v367ShotFlags) {
    const rShot = createMock3DRenderer();
    draw3DArenaEnemyShot(rShot, { x: 16, y: -18, vx: 150, vy: 55, r: 7.4, ...shotFlag }, 1.4, false);
    assert.equal(rShot.stack.depth, 0);
    assert.equal(rShot.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }

  withHeadlessArena((canvas) => {
    const g = new ArenaGame(canvas, {});
    g.start({ mode: 'standard', characterId: 'xiyin', seed: 'v367-five-universes', sound: false });
    for (const kind of v367Monsters) {
      const spawned = g.spawnEnemy(kind);
      assert.equal(spawned.kind, kind);
      spawned.attack = 0.01;
    }
    g.update(0.03);
    assert.ok(g.enemyShots.some((b) => b.gumPunch));
    assert.ok(g.enemyShots.some((b) => b.lollipop));
    assert.ok(g.enemyShots.some((b) => b.acorn));
    assert.ok(g.enemyShots.some((b) => b.konpeito));
    assert.ok(g.enemyShots.some((b) => b.sakuraPuff));
    assert.ok(g.enemyShots.some((b) => b.goldNugget));
    assert.ok(g.enemyShots.some((b) => b.calciferEmber));
    assert.ok(g.enemyShots.some((b) => b.kameWave));
    assert.ok(g.enemyShots.some((b) => b.spaciumRay));
    assert.ok(g.enemyShots.some((b) => b.clawBeam));
    assert.ok(g.enemyShots.some((b) => b.dragonBall));
    g.render();
    g.destroy();
  });

  const css = fs.readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');
  assert.match(css, /content-visibility:auto/);
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(indexHtml, /36 种 · 九系元素/);
});

test('v370.0.0: pure native 3D volumetric articulated heroes (12) & monsters (36 + 6 boss stages), cosmic +Z upDir lighting, 9-element mechanics & zero flat-sticker bypass', async () => {
  assert.equal(Object.keys(ELEMENT_DAMAGE_PROFILES).length, 9);
  assert.equal(fs.existsSync(new URL('../dist/sprite-atlas.js', import.meta.url)), false, 'dead flat sprite-atlas.js must be removed');
  assert.equal(fs.existsSync(new URL('../dist/assets/heroes', import.meta.url)), false, 'dead flat hero WebP stickers must be removed');
  assert.equal(fs.existsSync(new URL('../dist/assets/enemies', import.meta.url)), false, 'dead flat enemy WebP stickers must be removed');

  // Verify all 12 heroes render cleanly with articulated bootMesh, 3D elemental status overlays & exact mesh invariants
  for (const h of CHARACTERS) {
    assert.equal('portraitUrl' in h, false, `${h.id} must not reference deleted flat portraitUrl`);
    const rHero = createMock3DRenderer();
    draw3DSurvivorHero(rHero, {
      variant: h.id,
      time: 1.75,
      walking: true,
      moveBlend: 0.88,
      gaitPhase: 4.2,
      attackPulse: 0.72,
      swingSign: 1,
      skillBurst: 0.45,
      shocked: true,
      drenched: true,
      chilled: true,
      burning: true,
      heroLevel: 20,
    });
    assert.equal(rHero.stack.depth, 0, `${h.id} 3D matrix stack balanced`);
    assert.equal(rHero.calls.filter((c) => c.meshName === 'head').length, 1, `${h.id} emits exact 1 head`);
    assert.equal(rHero.calls.filter((c) => c.meshName === 'gem').length, 0, `${h.id} emits 0 gem`);
    assert.ok(rHero.calls.some((c) => c.meshName === 'bootMesh'), `${h.id} uses articulated 3D bootMesh`);
  }

  // Verify all 36 monster species + 6 boss tiers render cleanly with hit-stagger, motion rig & 3D elemental status overlays
  const expectedHeads = { bat: 0, prism: 0, leviathan: 0, mage: 2 };
  for (const e of ENEMIES) {
    assert.equal('spriteUrl' in e, false, `${e.id} must not reference deleted flat spriteUrl`);
    const stages = e.id === 'boss' ? [1, 2, 3, 4, 5, 6] : [1];
    for (const stage of stages) {
      const rEnemy = createMock3DRenderer();
      draw3DArenaEnemy(rEnemy, {
        kind: e.id,
        boss: e.id === 'boss',
        stage,
        r: e.id === 'boss' ? 34 : 17,
        age: 1.6,
        flash: 0.14,
        telegraph: 0.35,
        shockTimer: 0.6,
        drenchedTimer: 0.6,
        chillTimer: 0.6,
        burnTimer: 0.6,
        elite: e.id !== 'boss',
        hazardTier: 3,
      }, 1.6, false, 0.25, { gaitPhase: 3.4, moveBlend: 0.9 });
      assert.equal(rEnemy.stack.depth, 0, `${e.id} stage ${stage} 3D stack balanced`);
      assert.equal(rEnemy.calls.filter((c) => c.meshName === 'gem').length, 0, `${e.id} stage ${stage} emits 0 gem`);
      const targetHeads = e.id in expectedHeads ? expectedHeads[e.id] : 1;
      assert.equal(rEnemy.calls.filter((c) => c.meshName === 'head').length, targetHeads, `${e.id} stage ${stage} emits exact ${targetHeads} head(s)`);
    }
  }

  // Verify canonical anime elemental mappings
  assert.equal(getEnemyElementProfile('pikamouse').id, 'thunder');
  assert.equal(getEnemyElementProfile('squirturtle').id, 'water');
  assert.equal(getEnemyElementProfile('charwyvern').id, 'flame');
  assert.equal(getEnemyElementProfile('calciferflame').id, 'flame');
  assert.equal(getEnemyElementProfile('snowking').id, 'frost');
  assert.equal(getEnemyElementProfile('baltanclaw').id, 'frost');
  assert.equal(getEnemyElementProfile('saiyangoku').id, 'ki_beam');
  assert.equal(getEnemyElementProfile('ultrahero').id, 'ki_beam');
  assert.equal(getEnemyElementProfile('leafninja').id, 'ki_beam');
  assert.equal(getEnemyElementProfile('bullking').id, 'wind_nature');
  assert.equal(getEnemyElementProfile('totorospirit').id, 'wind_nature');
  assert.equal(getEnemyElementProfile('psychicmew').id, 'psychic_shadow');
  assert.equal(getEnemyElementProfile('gengarghost').id, 'psychic_shadow');
  assert.equal(getEnemyElementProfile('strawpirate').id, 'impact');
  assert.equal(getHeroElementProfile('xiyin').id, 'water');
  assert.equal(getHeroElementProfile('linxue').id, 'frost');
  assert.equal(getHeroElementProfile('miaoxing').id, 'thunder');
  assert.equal(getHeroElementProfile('yaohua').id, 'flame');

  // Verify live 9-element combat reactions and native +Z-up 3D stage rendering
  const { MatrixStack } = await import('../dist/webgl-3d-core.js');
  const { attachArena3DStage } = await import('../dist/arena-3d-stage.js');
  withHeadlessArena((canvas) => {
    const g = new ArenaGame(canvas, {});
    g.start({ mode: 'standard', characterId: 'miaoxing', seed: 'v370-elemental-combat', sound: false });
    g.enemies.length = 0;

    const foeA = g.spawnEnemy('ghost');
    const foeB = g.spawnEnemy('ghost');
    foeA.x = g.player.x + 60; foeA.y = g.player.y; foeA.hp = 500; foeA.maxHp = 500;
    foeB.x = g.player.x + 110; foeB.y = g.player.y; foeB.hp = 500; foeB.maxHp = 500;
    g.shots.push({
      x: foeA.x - 2, y: foeA.y, vx: 400, vy: 0, r: 8, damage: 50, crit: false,
      life: 1, pierce: 0, hits: new Set(), angle: 0, heroId: 'miaoxing',
    });
    g.update(0.016);
    assert.ok(foeA.shockTimer > 0, 'Miaoxing thunder shot must apply shockTimer');
    assert.ok(foeB.hp < 500, 'Miaoxing thunder shot must chain lightning damage to neighboring foe');

    g.shots.push({
      x: foeA.x - 2, y: foeA.y, vx: 400, vy: 0, r: 8, damage: 60, crit: false,
      life: 1, pierce: 0, hits: new Set(), angle: 0, heroId: 'yaohua',
    });
    g.update(0.016);
    assert.ok(foeA.burnTimer > 0 && foeA.burnDps > 10, 'Yaohua solar flame shot must ignite burn DoT');

    const pika = g.spawnEnemy('pikamouse');
    g.aegisCharges = 0;
    g.player.invincible = 0;
    g.enemyBullet(pika, 1, 0, 200, { spark: true });
    const pikaShot = g.enemyShots.at(-1);
    assert.equal(pikaShot.element, 'thunder');
    pikaShot.x = g.player.x; pikaShot.y = g.player.y;
    g.update(0.016);
    assert.ok(g.player.shockTimer > 0, 'Pikachu thunderbolt must shock player');

    const squirtle = g.spawnEnemy('squirturtle');
    g.player.invincible = 0;
    g.enemyBullet(squirtle, 1, 0, 180, { bubble: true });
    const waterShot = g.enemyShots.at(-1);
    assert.equal(waterShot.element, 'water');
    waterShot.x = g.player.x; waterShot.y = g.player.y;
    g.update(0.016);
    assert.ok(g.player.drenchedTimer > 0, 'Squirtle water cannon must drench & push player');
    g.destroy();

    const stack = new MatrixStack(48);
    let lastBeginOpts = null;
    const drawCounts = new Map();
    const mockRenderer = {
      stack,
      viewProj: new Float32Array(16),
      eyePos: new Float32Array([0, 0, 760]),
      canvas: { width: 1280, height: 720 },
      isLost: () => false,
      resize(w, h) { this.canvas.width = w; this.canvas.height = h; },
      clearLights() {},
      addPointLight() {},
      beginFrame(opts) { lastBeginOpts = opts; stack.reset(); return true; },
      endFrame() {},
      draw(meshName) { drawCounts.set(meshName, (drawCounts.get(meshName) || 0) + 1); },
      drawShadow() {},
      drawHalo() {},
    };
    const g3d = new ArenaGame(canvas, {});
    attachArena3DStage(g3d, { renderer: mockRenderer });
    g3d.start({ mode: 'standard', characterId: 'xiyin', seed: 'v370-native-3d-stage', sound: false });
    g3d.setInput({ x: 0.85, y: 0.45 });
    g3d.dash();
    for (const foe of g3d.enemies) {
      foe.flash = 0.16;
      foe.shockTimer = 0.8;
      foe.chillTimer = 0.8;
      foe.burnTimer = 0.8;
    }
    g3d.update(0.032);
    g3d.render();
    assert.deepEqual(lastBeginOpts?.upDir, [0, 0, 1], 'Arena 3D frame must supply +Z upDir for vertical hemisphere lighting');
    assert.ok((drawCounts.get('skirtDome') || 0) >= 1, 'Live battlefield must draw sculpted 3D skirtDome for supreme heroines');
    assert.ok((drawCounts.get('bootMesh') || 0) >= 6, 'Live battlefield must draw articulated 3D bootMesh limbs for hero & enemies');
    assert.ok((drawCounts.get('head') || 0) >= 7, 'Live battlefield must draw native 3D heads for hero (with dash ghosts) & all starter enemies');
    assert.equal(stack.depth, 0, 'Full live 3D arena frame must leave matrix stack balanced');
    g3d.destroy();
  });

  const webglCore = fs.readFileSync(new URL('../dist/webgl-3d-core.js', import.meta.url), 'utf8');
  assert.match(webglCore, /uniform vec3 uUpDir/);
  assert.match(webglCore, /buildSkirtDomeMesh/);
  assert.match(webglCore, /buildBootMesh/);
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  assert.match(survivorHtml, /36 种 · 九系元素/);
  assert.doesNotMatch(survivorHtml, /sprite-atlas\.js/);
});

test('v371.0.0: 6 cross-elemental symphony reactions, 4 dual-hyper-weapon duets, 3D WebGL reaction/duet meshes & zero decorative color emojis', async () => {
  const contentMod = await import('../dist/content.js');
  const stage3dMod = await import('../dist/arena-3d-stage.js');
  const {
    ELEMENTAL_SYMPHONY_REACTIONS,
    HYPER_WEAPON_DUETS,
    resolveElementalReaction,
    evaluateHyperWeaponDuets,
  } = contentMod;
  const { draw3DElementalReactionBurst, draw3DHyperWeaponDuets } = stage3dMod;

  assert.equal(ELEMENTAL_SYMPHONY_REACTIONS.length, 6);
  assert.equal(HYPER_WEAPON_DUETS.length, 4);

  // 1. Deterministic resolution of all 6 cross-elemental compound reactions
  assert.equal(resolveElementalReaction({ drenchedTimer: 1.0 }, 'thunder')?.id, 'electro_surge');
  assert.equal(resolveElementalReaction({ burnTimer: 1.2 }, 'frost')?.id, 'melt_vapor');
  assert.equal(resolveElementalReaction({ chillTimer: 1.2 }, 'impact')?.id, 'shatter_prism');
  assert.equal(resolveElementalReaction({ burnTimer: 1.2 }, 'wind_nature')?.id, 'firestorm_cyclone');
  assert.equal(resolveElementalReaction({ burnTimer: 1.2 }, 'thunder')?.id, 'overload_plasma');
  assert.equal(resolveElementalReaction({ shockTimer: 1.0 }, 'psychic_shadow')?.id, 'astral_collapse');

  // 2. Dual-hyper-weapon duet activation check
  const allEvos = new Set(['lightning', 'lance', 'frost', 'crimson', 'orbit', 'aegis', 'bone', 'galaxy']);
  const duets = evaluateHyperWeaponDuets(allEvos);
  assert.equal(duets.count, 4);

  // 3. Live ArenaGame combat simulation: cross-element detonations & dual-hyper-weapon duets
  await withHeadlessArena(async (canvas) => {
    const events = [];
    const g = new ArenaGame(canvas, { onEvent: (ev) => events.push(ev) });
    g.start({ mode: 'standard', characterId: 'xiyin', seed: 'v371-symphony-duets', sound: false });

    // Awaken paired hyper-weapons and verify all 4 duets unlock cleanly
    Object.assign(g.upgrades, {
      lightning: 4, haste: 3,
      pierce: 3, crit: 4,
      freeze: 4, blast: 4,
      vampirism: 4, regen: 4,
      orbit: 4, speed: 3,
      shield: 4, vitality: 4,
      damage: 5, multishot: 3,
      range: 4, size: 4,
    });
    g.checkEvolutions();
    assert.equal(g.hyperDuets.size, 4, 'All 4 dual-hyper-weapon duets must awaken when their paired evolutions are met');
    assert.ok(events.some((ev) => String(ev.title || '').includes('双超武合璧')));

    // Trigger electro_surge (water drenched + lightning thunder) & shatter_prism (frost chilled + impact)
    const foeA = g.enemies[0];
    const foeB = g.enemies[1];
    foeA.x = g.player.x + 56; foeA.y = g.player.y;
    foeB.x = g.player.x + 88; foeB.y = g.player.y + 18;
    foeA.hp = 900; foeA.maxHp = 900;
    foeB.hp = 900; foeB.maxHp = 900;
    foeA.drenchedTimer = 1.4;
    const rx1 = g.triggerElementalSymphonyReaction(foeA, 'thunder', 60);
    assert.equal(rx1?.id, 'electro_surge');
    assert.ok(foeB.shockTimer > 0, 'electro_surge must chain shock to nearby foes');

    foeB.reactionCd = 0;
    foeB.chillTimer = 1.5;
    const shotsBefore = g.shots.length;
    const rx2 = g.triggerElementalSymphonyReaction(foeB, 'impact', 70);
    assert.equal(rx2?.id, 'shatter_prism');
    assert.equal(g.shots.length - shotsBefore, 6, 'shatter_prism must fire 6 radial piercing frost shards');

    foeA.reactionCd = 0;
    foeA.shockTimer = 1.2;
    const rx3 = g.triggerElementalSymphonyReaction(foeA, 'psychic_shadow', 65);
    assert.equal(rx3?.id, 'astral_collapse');
    assert.ok(foeA.elemVulnTimer > 2.5, 'astral_collapse must apply +22% elemental vulnerability');

    // Step tempest_judgment & frostfire_eclipse & abyssal_maelstrom autonomous duet timers
    g.tempestDuetTimer = 0.01;
    g.lotusPulseTimer = 0.01;
    g.galaxyVortexTimer = 0.01;
    g.update(0.05);
    assert.ok(g.reactionCount >= 3);
    assert.ok(g.gravityWells.some((gw) => gw.maelstrom && gw.r >= 180));
    g.destroy();
  });

  // 4. 3D WebGL reaction burst & duet orbital crest mesh invariants (0 gem, 0 head, balanced stack)
  for (const rx of ELEMENTAL_SYMPHONY_REACTIONS) {
    const r3d = createMock3DRenderer();
    draw3DElementalReactionBurst(r3d, { id: rx.id, x: 40, y: -20, r: rx.radius, color: rx.color, accent: rx.accent, age: 0.18, duration: 0.62 }, 1.2, false);
    assert.equal(r3d.stack.depth, 0, `${rx.id} 3D burst stack balanced`);
    assert.equal(r3d.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(r3d.calls.length >= 8);
  }
  const rDuet = createMock3DRenderer();
  draw3DHyperWeaponDuets(rDuet, 0, 0, allEvos, 1.5, false);
  // Passing hyperDuets set directly:
  draw3DHyperWeaponDuets(rDuet, 0, 0, new Set(['tempest_judgment', 'frostfire_eclipse', 'celestial_bastion', 'abyssal_maelstrom']), 1.5, false);
  assert.equal(rDuet.stack.depth, 0);
  assert.equal(rDuet.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rDuet.calls.length >= 12);

  // 5. Workshop grids & zero decorative pictorial emojis in UI HTML/JS
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="hyper-duet-grid"/);
  assert.match(indexHtml, /id="elemental-reaction-grid"/);
  const emojiRegex = /[\u{1F300}-\u{1FAFF}]/u;
  for (const rel of ['index.html', 'survivor.html', 'app.js', 'content.js', 'engine.js', 'commerce.js', 'commerce-ui.js']) {
    const src = fs.readFileSync(new URL(`../dist/${rel}`, import.meta.url), 'utf8');
    assert.equal(emojiRegex.test(src), false, `dist/${rel} must be free of decorative color emojis`);
  }
});

test('v372.0.0: stage 5+ boss elemental aegis wards, 4 battlefield 3D elemental resonance nexuses, quad-hyper apotheosis & native progress HUD', async () => {
  const contentMod = await import('../dist/content.js');
  const stage3dMod = await import('../dist/arena-3d-stage.js');
  const {
    BOSS_ELEMENTAL_WARDS,
    ELEMENTAL_RESONANCE_NEXUSES,
    QUAD_HYPER_APOTHEOSIS,
    getBossElementalWard,
    evaluateQuadHyperApotheosis,
  } = contentMod;
  const { draw3DElementalNexus, draw3DArenaEnemy, draw3DHyperWeaponDuets } = stage3dMod;

  assert.equal(Object.keys(BOSS_ELEMENTAL_WARDS).length, 4);
  assert.equal(ELEMENTAL_RESONANCE_NEXUSES.length, 4);
  assert.equal(getBossElementalWard('dragon_pillars', 7), null, 'Stage 1..7 bosses do not deploy Stage 8+ elemental wards');
  assert.equal(getBossElementalWard('dragon_pillars', 8)?.id, 'flame_ward');
  assert.equal(evaluateQuadHyperApotheosis(new Set(['orbit', 'aegis', 'frost', 'crimson']), new Set()), true);

  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, { onHud: (h) => { latestHud = h; } });
    g.start({ mode: 'standard', characterId: 'xiyin', seed: 'v372-wards-nexus-apotheosis', sound: false });

    // 1. Spawn & step onto an Elemental Resonance Nexus -> grants 12s dual-element weapon infusion
    const nx = g.spawnElementalNexus('thunder');
    assert.equal(nx.element, 'thunder');
    g.player.x = nx.x;
    g.player.y = nx.y;
    g.update(0.032);
    assert.equal(g.nexusInfusion?.element, 'thunder', 'Stepping on thunder nexus must grant 12s thunder weapon infusion');
    g.fire();
    assert.ok(g.shots.some((s) => s.infusionElem === 'thunder'), 'Primary shots must carry nexus infusionElem');

    // 2. Stage 8 Ascended Boss spawns with Elemental Aegis Ward and shatters into 4.0s vulnerability under counter/reaction fire
    g.bossesSpawned = 7;
    const boss5 = g.spawnBoss();
    assert.equal(boss5.stage, 8);
    assert.ok(boss5.wardHp > 0 && boss5.wardHp === boss5.wardMaxHp, 'Stage 8+ boss must deploy Elemental Aegis Ward');
    assert.ok((latestHud?.boss?.wardHp || 0) > 0, 'HUD payload must report active boss wardHp');

    const weakElem = boss5.wardWeakElements[0];
    const broke = g.damageBossElementalWard(boss5, boss5.wardMaxHp * 0.65, weakElem, true);
    assert.equal(broke, true, 'Counter-element reaction hit must shatter boss Elemental Aegis Ward');
    assert.equal(boss5.wardHp, 0);
    assert.ok(boss5.vulnerableTimer >= 3.9, 'Shattering ward must inflict 4.0s +35% vulnerability');

    // 3. Awaken 4 hyper-weapons -> ascend to Quad-Hyper Apotheosis and fire 12 prismatic blades
    Object.assign(g.upgrades, {
      orbit: 4, speed: 3,
      shield: 4, vitality: 4,
      freeze: 4, blast: 4,
      vampirism: 4, regen: 4,
    });
    g.checkEvolutions();
    assert.equal(g.apotheosisActive, true, '4 awakened hyper-weapons / 2 duets must activate Quad-Hyper Apotheosis');
    const preShots = g.shots.length;
    g.apotheosisTimer = 0.01;
    g.update(0.03);
    assert.ok(g.shots.length - preShots >= 12, 'Quad-Hyper Apotheosis must unleash 12 piercing 4-element blades');
    g.destroy();
  });

  // 4. 3D WebGL mesh invariants for Elemental Nexus, Ward-shielded Stage 5 Boss & Apotheosis Crown (0 gem, 0 head, balanced stack)
  for (const nxSpec of ELEMENTAL_RESONANCE_NEXUSES) {
    const rNx = createMock3DRenderer();
    draw3DElementalNexus(rNx, { id: 1, kind: nxSpec.id, x: 30, y: -40, r: 26, color: nxSpec.color, accent: nxSpec.accent, used: false }, 1.4, false);
    assert.equal(rNx.stack.depth, 0);
    assert.equal(rNx.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  }
  const rBoss5 = createMock3DRenderer();
  draw3DArenaEnemy(rBoss5, {
    kind: 'boss',
    boss: true,
    stage: 5,
    r: 45,
    age: 2.1,
    wardHp: 600,
    wardMaxHp: 800,
    wardColor: '#ff7849',
    wardAccent: '#ffd86b',
  }, 2.1, false, 0, { gaitPhase: 1.2, moveBlend: 0.8 });
  assert.equal(rBoss5.stack.depth, 0);
  assert.equal(rBoss5.calls.filter((c) => c.meshName === 'gem').length, 0);
  assert.equal(rBoss5.calls.filter((c) => c.meshName === 'head').length, 1);

  const rAp = createMock3DRenderer();
  draw3DHyperWeaponDuets(rAp, 0, 0, new Set(['celestial_bastion', 'frostfire_eclipse']), 1.8, false, true, { color: '#ffd93b', remaining: 9 });
  assert.equal(rAp.stack.depth, 0);
  assert.equal(rAp.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(QUAD_HYPER_APOTHEOSIS.damageMul > 1.2);

  // 5. Native <progress id="boss-ward-progress"> & #elemental-nexus-grid present with separate WebKit/Moz rules
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="boss-ward-progress"/);
  assert.match(indexHtml, /id="elemental-nexus-grid"/);
  assert.match(css, /\.boss-ward-progress::-webkit-progress-value/);
  assert.match(css, /\.boss-ward-progress::-moz-progress-bar/);
});

test('v373.0.0: 12-hero bound 3D Astral Familiar Spirits, Duet-aware silent Auto-Upgrade AI & zero decorative emojis', async () => {
  const {
    ASTRAL_FAMILIAR_SPIRITS,
    HERO_FAMILIAR_BINDINGS,
    getHeroFamiliarSpirit,
  } = await import('../dist/content.js');
  const { draw3DFamiliarSpirit } = await import('../dist/arena-3d-stage.js');

  assert.equal(ASTRAL_FAMILIAR_SPIRITS.length, 4);
  assert.equal(Object.keys(HERO_FAMILIAR_BINDINGS).length, 12);
  for (const hero of CHARACTERS) {
    const fam = getHeroFamiliarSpirit(hero.id);
    assert.ok(fam && fam.id && fam.assistElement, `Hero ${hero.id} must bind an Astral Familiar Spirit`);
    const heroElem = getHeroElementProfile(hero.id).id;
    assert.notEqual(fam.assistElement, heroElem, `Familiar assistElement for ${hero.id} must complement hero primary element`);
  }

  // 1. Duet-aware pickAutoUpgradeChoice prioritizes completing partner hyper-weapon for Dual-Hyper-Weapon Duet
  const picked = pickAutoUpgradeChoice(['pierce', 'freeze', 'shield'], { orbit: 4, speed: 3 }, { synergyFirst: true });
  assert.equal(picked, 'shield', 'When orbit hyper-weapon is complete, AI must prioritize shield to build celestial_bastion duet');

  // 2. Supreme 9mew heroine awakens Familiar at Lv.1, fires complementary homing bolts & ascends to Twin-Shot on Duet/Lv.14
  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, { onHud: (h) => { latestHud = h; } });
    g.start({ mode: 'standard', characterId: 'xiyin', seed: 'v373-familiar-spirits', sound: false });
    assert.equal(g.familiarActive, true, 'Supreme heroine xiyin must awaken whale_spirit at Lv.1');
    assert.equal(g.familiarAscended, false);
    assert.equal(latestHud?.familiar?.id, 'whale_spirit');

    const foe = g.spawnEnemy('ghost');
    foe.x = g.player.x + 85;
    foe.y = g.player.y;
    foe.hp = 900;
    foe.maxHp = 900;
    foe.drenchedTimer = 1.6;
    g.familiarFireTimer = 0.01;
    g.update(0.03);
    const famBolts1 = g.petShots.filter((s) => s.familiar);
    assert.equal(famBolts1.length, 1, 'Tier-1 familiar must fire 1 homing complementary-element bolt');
    assert.equal(famBolts1[0].element, 'thunder');

    // Step bolts to hit drenched enemy -> triggers electro_surge reaction
    for (let step = 0; step < 12; step++) g.update(0.03);
    assert.ok(g.reactionCount >= 1, 'Familiar complementary bolt hitting primed enemy must detonate Cross-Elemental Symphony Reaction');

    // Ascend via Dual-Hyper-Weapon Duet -> Tier-2 Twin-Bolt volley
    Object.assign(g.upgrades, { orbit: 4, speed: 3, shield: 4, vitality: 4 });
    g.checkEvolutions();
    assert.equal(g.familiarAscended, true, 'Awakening a Dual-Hyper-Weapon Duet must ascend Familiar Spirit to Tier-2');
    g.petShots.length = 0;
    g.familiarFireTimer = 0.01;
    g.update(0.03);
    assert.equal(g.petShots.filter((s) => s.familiar).length, 2, 'Ascended Tier-2 familiar must fire twin homing bolts');
    g.destroy();

    // Classic hero bone stays unawakened at Lv.1 (preserving StarPass Lv.1 petShots baseline) and disabled in daily mode
    const gClassic = new ArenaGame(canvas, {});
    gClassic.start({ mode: 'standard', characterId: 'bone', seed: 'v373-bone-lv1', sound: false });
    assert.equal(gClassic.familiarActive, false);
    gClassic.level = 6;
    gClassic.syncFamiliarSpirit(false);
    assert.equal(gClassic.familiarActive, true);
    gClassic.destroy();

    const gDaily = new ArenaGame(canvas, {});
    gDaily.start({ mode: 'daily', characterId: 'xiyin', seed: 'v373-daily-clean', sound: false });
    assert.equal(gDaily.familiarActive, false, 'Daily trial mode must strictly disable Familiar Spirits');
    gDaily.destroy();
  });

  // 3. 3D WebGL mesh invariants across all 4 Familiar motifs in both base and ascended states (0 gem, 0 head, balanced stack)
  for (const sp of ASTRAL_FAMILIAR_SPIRITS) {
    for (const ascended of [false, true]) {
      const rFam = createMock3DRenderer();
      draw3DFamiliarSpirit(rFam, { motif: sp.motif, color: sp.color, accent: sp.accent, ascended, time: 1.7, reducedMotion: false });
      assert.equal(rFam.stack.depth, 0, `Familiar ${sp.id} (ascended=${ascended}) must leave 3D matrix stack balanced`);
      assert.equal(rFam.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
      assert.ok(rFam.calls.length >= 4);
    }
  }

  // 4. Workshop #familiar-spirit-grid & zero decorative pictorial emojis across UI & README
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="familiar-spirit-grid"/);
  assert.match(survivorHtml, /id="familiar-spirit-grid"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false, 'README.md must remain free of decorative pictorial emojis');
});

test('v374.0.0: Hero-Familiar [F] Unison Overdrive Ultimates, Reaction cooldown feedback & Chapter 3+ Elemental Sovereign Champions', async () => {
  const {
    ELEMENTAL_CHAMPION_AFFIXES,
    FAMILIAR_UNISON_ULTIMATES,
    getElementalChampionAffix,
    getFamiliarUnisonUltimate,
    getHeroFamiliarSpirit,
  } = await import('../dist/content.js');
  const {
    draw3DElementalChampionCrown,
    draw3DFamiliarUnisonBurst,
  } = await import('../dist/arena-3d-stage.js');

  assert.equal(FAMILIAR_UNISON_ULTIMATES.length, 4);
  assert.equal(ELEMENTAL_CHAMPION_AFFIXES.length, 4);
  for (const hero of CHARACTERS) {
    const fam = getHeroFamiliarSpirit(hero.id);
    assert.ok(fam.unisonId && fam.unisonName, `Hero ${hero.id} familiar must bind a [F] Unison Overdrive Ultimate`);
    assert.equal(getFamiliarUnisonUltimate(fam.id).id, fam.unisonId);
  }
  assert.equal(getElementalChampionAffix('water').id, 'tidal_sovereign');

  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, { onHud: (h) => { latestHud = h; } });
    g.start({ mode: 'standard', characterId: 'xiyin', seed: 'v374-unison-champions', sound: false });

    // 1. Spawn Chapter 3+ Elemental Sovereign Champion with prism ward
    g.chapter = 3;
    const champ = g.spawnElementalChampion('solar_sovereign', 'charwyvern');
    assert.ok(champ && champ.champion, 'spawnElementalChampion must create a champion entity');
    assert.ok(champ.championWardHp > 0 && champ.championWardHp === champ.championWardMaxHp);
    champ.x = g.player.x + 95;
    champ.y = g.player.y;
    g.emitHud();
    assert.equal(latestHud?.activeChampion?.shortTag, '炽阳冠冕');

    // 2. Pressing [F] (castHeroSkill) triggers Hero Skill + Bound Familiar Unison Overdrive Ultimate simultaneously
    g.skillCooldown = 0;
    const preUnison = g.unisonCasts;
    const casted = g.castHeroSkill();
    assert.equal(casted, true);
    assert.equal(g.unisonCasts, preUnison + 1, 'castHeroSkill must trigger Familiar Unison Overdrive when familiarActive');
    assert.equal(g.unisonBursts.length, 1);
    assert.equal(g.unisonBursts[0].id, 'whale_maelstrom');

    // 3. Cross-Elemental Symphony Reaction shaves [F] skillCooldown & shatters Champion Ward
    const cdBefore = g.skillCooldown;
    assert.ok(cdBefore > 2.0);
    champ.drenchedTimer = 2.0;
    champ.reactionCd = 0;
    const rx = g.triggerElementalSymphonyReaction(champ, 'thunder', champ.championWardMaxHp);
    assert.ok(rx, 'Drenched champion hit by thunder must trigger electro_surge reaction');
    assert.ok(g.skillCooldown < cdBefore - 0.3, 'Elemental reaction must refund [F] skillCooldown');
    assert.equal(champ.championWardHp, 0, 'High-damage reaction must shatter Champion prism ward');
    assert.ok((champ.elemVulnTimer || 0) >= 3.5, 'Shattering Champion ward must inflict 3.6s vulnerability');

    // 4. Slaying Champion awards +8 bonus bones & -3.0s [F] cooldown refund
    const bonesBefore = g.bonusBones;
    const cdPreKill = g.skillCooldown;
    g.hit(champ, champ.hp + 9999, true);
    assert.equal(champ.dead, true);
    assert.equal(g.championsSlain, 1);
    assert.ok(g.bonusBones >= bonesBefore + 8, 'Champion kill must grant +8 bonus bones');
    assert.ok(g.skillCooldown <= Math.max(0, cdPreKill - 2.9), 'Champion kill must refund 3.0s [F] skillCooldown');
    g.destroy();
  });

  // 5. 3D WebGL mesh invariants for all 4 Unison Bursts & 4 Champion Crowns (0 gem, 0 head, balanced stack)
  for (const u of FAMILIAR_UNISON_ULTIMATES) {
    for (const ascended of [false, true]) {
      const rUb = createMock3DRenderer();
      draw3DFamiliarUnisonBurst(rUb, { id: u.id, motif: u.motif, x: 10, y: -15, r: u.radius, color: u.color, accent: u.accent, ascended, age: 0.25, duration: 0.88 }, 1.5, false);
      assert.equal(rUb.stack.depth, 0);
      assert.equal(rUb.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
      assert.ok(rUb.calls.length >= 6);
    }
  }
  for (const ch of ELEMENTAL_CHAMPION_AFFIXES) {
    for (const wardHp of [120, 0]) {
      const rCh = createMock3DRenderer();
      draw3DElementalChampionCrown(rCh, { id: 7, champion: true, x: -20, y: 25, r: 22, championColor: ch.color, championAccent: ch.accent, championWardHp: wardHp }, 2.2, false);
      assert.equal(rCh.stack.depth, 0);
      assert.equal(rCh.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    }
  }

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="elemental-champion-grid"/);
  assert.match(survivorHtml, /id="elemental-champion-grid"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

test('v375.0.0: 9-element Astral Phase-Wake Dash, Perfect Grazing Reflex & Tri-Symphony Grand Convergence', async () => {
  const {
    ASTRAL_DASH_WAKES,
    ELEMENTAL_GRAND_CONVERGENCE,
    evaluateGrandConvergence,
    getHeroDashWake,
  } = await import('../dist/content.js');
  const {
    draw3DDashWake,
    draw3DGrandConvergenceBurst,
  } = await import('../dist/arena-3d-stage.js');

  assert.equal(ASTRAL_DASH_WAKES.length, 9);
  for (const hero of CHARACTERS) {
    const dw = getHeroDashWake(hero.id);
    assert.equal(dw.element, getHeroElementProfile(hero.id).id);
  }
  assert.equal(evaluateGrandConvergence({ electro_surge: 1, melt_vapor: 1 }).ready, false);
  assert.equal(evaluateGrandConvergence({ electro_surge: 1, melt_vapor: 1, shatter_prism: 1 }).ready, true);

  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, { onHud: (h) => { latestHud = h; } });
    g.start({ mode: 'standard', characterId: 'xiyin', seed: 'v375-dash-wake-convergence', sound: false });

    // 1. Pressing [SPACE] (dash) leaves a 9-element Astral Phase-Wake & grazing an incoming projectile triggers Perfect Dodge Counter
    g.skillCooldown = 6.0;
    const dashed = g.dash();
    assert.equal(dashed, true);
    assert.equal(g.dashWakes.length, 1);
    assert.equal(g.dashWakes[0].element, 'water');

    const fullDashCd = g.dashCooldown;
    g.enemyShots.push({ x: g.player.x + 8, y: g.player.y, vx: -120, vy: 0, r: 6, damage: 14, life: 2.0 });
    g.update(0.02);
    assert.equal(g.perfectDodges, 1, 'Grazing enemy projectile during dashTime must trigger Perfect Astral Dodge');
    assert.ok(g.astralReflexTimer >= 2.3, 'Perfect Dodge must activate 2.5s Astral Reflex crit/haste buff');
    assert.ok(g.dashCooldown < fullDashCd * 0.65, 'Perfect Dodge must refund 45% dashCooldown');
    assert.ok(g.skillCooldown <= 4.6, 'Perfect Dodge must refund 1.5s [F] skillCooldown');
    assert.equal(g.petShots.filter((s) => s.counterLance).length, 3, 'Perfect Dodge must launch 3 homing counterLance bolts');

    // 2. Unlocking 3 distinct Cross-Elemental Symphony Reactions triggers Tri-Symphony Grand Convergence supernova
    const target = g.spawnEnemy('colossus');
    target.x = g.player.x + 90;
    target.y = g.player.y;
    target.hp = 8000;
    target.maxHp = 8000;

    target.drenchedTimer = 2.0; target.reactionCd = 0;
    assert.equal(g.triggerElementalSymphonyReaction(target, 'thunder', 40)?.id, 'electro_surge');
    target.burnTimer = 2.0; target.reactionCd = 0;
    assert.equal(g.triggerElementalSymphonyReaction(target, 'frost', 40)?.id, 'melt_vapor');
    assert.equal(g.grandConvergenceActive, false);

    target.chillTimer = 2.0; target.reactionCd = 0;
    assert.equal(g.triggerElementalSymphonyReaction(target, 'impact', 40)?.id, 'shatter_prism');
    assert.equal(g.grandConvergenceActive, true, '3 distinct elemental reactions must awaken Tri-Symphony Grand Convergence');
    assert.equal(g.convergenceCount, 1);
    assert.equal(g.convergenceBursts.length, 1);
    g.emitHud();
    assert.equal(latestHud?.grandConvergenceActive, true);
    g.destroy();
  });

  // 3. 3D WebGL mesh invariants for all 9 Dash Wakes & Grand Convergence Burst (0 gem, 0 head, balanced stack)
  for (const dw of ASTRAL_DASH_WAKES) {
    const rDw = createMock3DRenderer();
    draw3DDashWake(rDw, { ...dw, x0: 0, y0: 0, x1: 72, y1: 18, life: 1.8, maxLife: 2.2 }, 1.6, false);
    assert.equal(rDw.stack.depth, 0);
    assert.equal(rDw.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rDw.calls.length >= 6);
  }
  const rGc = createMock3DRenderer();
  draw3DGrandConvergenceBurst(rGc, { id: ELEMENTAL_GRAND_CONVERGENCE.id, x: 0, y: 0, r: 280, color: ELEMENTAL_GRAND_CONVERGENCE.color, accent: ELEMENTAL_GRAND_CONVERGENCE.accent, age: 0.3, duration: 0.96 }, 2.0, false);
  assert.equal(rGc.stack.depth, 0);
  assert.equal(rGc.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rGc.calls.length >= 10);

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="astral-dash-grid"/);
  assert.match(survivorHtml, /id="astral-dash-grid"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

test('v376.0.0: 8-Biome 3D Astral Guardian Sentinel Turrets on Obelisk capture & 9-Element Aegis Shatter-Parry Counter', async () => {
  const {
    BIOME_GUARDIAN_TURRETS,
    getBiomeGuardianTurret,
  } = await import('../dist/content.js');
  const { draw3DGuardianTurret } = await import('../dist/arena-3d-stage.js');

  assert.equal(BIOME_GUARDIAN_TURRETS.length, 8);
  for (const biomeId of Object.keys(BIOME_MONSTER_PROFILES)) {
    const tr = getBiomeGuardianTurret(biomeId);
    assert.equal(tr.biomeId, biomeId, `Biome ${biomeId} must map to its dedicated Guardian Sentinel Turret`);
  }

  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, { onHud: (h) => { latestHud = h; } });
    g.start({ mode: 'standard', characterId: 'linxue', seed: 'v376-guardian-turret-parry', sound: false });

    // 1. Capturing an Obelisk awakens a 20s Biome Guardian Sentinel Turret that prioritizes warded Champions/Bosses
    const ob = g.spawnObelisk();
    ob.biomeId = 'forge';
    g.completeObelisk(ob);
    assert.equal(g.turretsDeployed, 1);
    assert.equal(g.turrets.length, 1);
    assert.equal(g.turrets[0].kind, 'forge_turret');
    assert.equal(latestHud?.activeTurrets?.[0]?.shortTag, '炽阳炎炮塔');

    const champ = g.spawnElementalChampion('glacial_sovereign', 'snowking');
    champ.x = ob.x + 85;
    champ.y = ob.y;
    const preWard = champ.championWardHp;
    g.turrets[0].fireTimer = 0.01;
    for (let step = 0; step < 8; step++) g.update(0.03);
    assert.ok(g.turrets[0].shotsFired >= 1, 'Guardian Sentinel Turret must fire elemental artillery bolts');
    assert.ok(champ.championWardHp < preWard, 'Guardian Sentinel Turret artillery must shred Champion Prism Ward');

    // 2. Aegis Charge absorbs hit & triggers 9-Element Aegis Shatter-Parry Counter (clearing shots, damaging & refunding CDs)
    g.aegisCharges = 2;
    g.skillCooldown = 6.0;
    g.dashCooldown = 2.0;
    g.enemyShots.push({ x: g.player.x + 30, y: g.player.y, vx: -90, vy: 0, r: 6, damage: 15, life: 2.0 });
    const nearFoe = g.spawnEnemy('ghost');
    nearFoe.x = g.player.x + 48;
    nearFoe.y = g.player.y;
    nearFoe.hp = 400;
    nearFoe.maxHp = 400;

    g.hurt(35);
    assert.equal(g.aegisCharges, 1);
    assert.equal(g.aegisParries, 1, 'Aegis block must trigger 9-element Aegis Shatter-Parry');
    assert.equal(g.enemyShots.length, 0, 'Aegis Shatter-Parry must clear nearby non-boss enemy projectiles');
    assert.ok(nearFoe.hp < 400 && nearFoe.chillTimer > 0, 'Linxue frost Aegis Shatter-Parry must damage and chill nearby foes');
    assert.ok(g.skillCooldown <= 4.85 && g.dashCooldown <= 1.45, 'Aegis Shatter-Parry must refund skill and dash cooldowns');
    g.destroy();
  });

  // 3. 3D WebGL mesh invariants across all 8 Biome Guardian Sentinel Turrets (0 gem, 0 head, balanced stack)
  for (const spec of BIOME_GUARDIAN_TURRETS) {
    const rTr = createMock3DRenderer();
    draw3DGuardianTurret(rTr, { id: 3, kind: spec.id, x: 40, y: -30, color: spec.color, accent: spec.accent, aimAngle: 0.7, life: 16, expired: false }, 2.1, false);
    assert.equal(rTr.stack.depth, 0);
    assert.equal(rTr.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rTr.calls.length >= 6);
  }

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="guardian-turret-grid"/);
  assert.match(survivorHtml, /id="guardian-turret-grid"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

test('v377.0.0: 4-Tier Astral Kill-Combo Tempo Overdrive, 8-Biome Expedition Discovery & 3D Meteor Pod Wingman Drones', async () => {
  const {
    ASTRAL_COMBO_TIERS,
    ASTRAL_EXPEDITION_MILESTONES,
    evaluateComboTempoTier,
    evaluateExpeditionMilestone,
  } = await import('../dist/content.js');
  const {
    draw3DComboTempoHalo,
    draw3DPodWingmanDrone,
  } = await import('../dist/arena-3d-stage.js');

  assert.equal(ASTRAL_COMBO_TIERS.length, 4);
  assert.equal(ASTRAL_EXPEDITION_MILESTONES.length, 3);
  assert.equal(evaluateComboTempoTier(14), null);
  assert.equal(evaluateComboTempoTier(15)?.tier, 1);
  assert.equal(evaluateComboTempoTier(65)?.tier, 3);
  assert.equal(evaluateComboTempoTier(110)?.tier, 4);
  assert.equal(evaluateExpeditionMilestone(2), null);
  assert.equal(evaluateExpeditionMilestone(3)?.tier, 1);
  assert.equal(evaluateExpeditionMilestone(8)?.tier, 3);

  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    const g = new ArenaGame(canvas, { onHud: (h) => { latestHud = h; } });
    g.start({ mode: 'standard', characterId: 'miaoxing', seed: 'v377-combo-expedition-drone', sound: false });

    // 1. Opening a Meteor Gift Pod deploys a 16s 3D Wingman Drone that fires alternating dual-element bolts
    const pod = g.spawnMeteorPod();
    g.openMeteorPod(pod);
    assert.equal(g.dronesDeployed, 1);
    assert.equal(g.podDrones.length, 1);
    assert.equal(latestHud?.activeDrones, 1);

    const foe = g.spawnEnemy('colossus');
    foe.x = g.player.x + 95;
    foe.y = g.player.y;
    foe.hp = 5000;
    foe.maxHp = 5000;
    g.podDrones[0].fireTimer = 0.01;
    g.update(0.03);
    assert.ok(g.petShots.some((s) => s.podDrone), 'Wingman Drone must fire homing elemental micro-lasers');

    // 2. First-visit Biome Discovery awards +8 bonus bones, +10% Max HP heal, -2.0s skillCooldown & unlocks 3-Biome Expedition Milestone
    g.skillCooldown = 5.0;
    g.player.hp = Math.max(10, g.stats.maxHp - 30);
    const hpBefore = g.player.hp;
    const bones0 = g.bonusBones;
    g.visitedBiomes.add('frost');
    g.handleBiomeFirstDiscovery({ id: 'frost', name: '凛冬星域', color: '#7ef9ff' });
    assert.equal(g.bonusBones, bones0 + 8);
    assert.ok(g.player.hp > hpBefore, 'First-visit biome discovery must restore HP');
    assert.ok(g.skillCooldown <= 3.05);
    g.visitedBiomes.add('forge');
    const ms = g.handleBiomeFirstDiscovery({ id: 'forge', name: '星铁熔炉', color: '#fb923c' });
    assert.equal(ms?.tier, 1);
    assert.equal(g.expeditionTier, 1);

    // 3. Tier-3+ Kill-Combo triggers automatic 15-kill complementary-element Combo Nova
    g.combo = 74;
    const fodder = g.spawnEnemy('ghost');
    fodder.x = g.player.x + 40;
    fodder.y = g.player.y;
    fodder.hp = 5;
    const preFoeHp = foe.hp;
    g.hit(fodder, 50, true, false);
    assert.equal(g.combo, 75);
    assert.equal(g.comboNovas, 1, '75th combo hit must trigger Tier-3 Combo Nova');
    assert.ok(foe.hp < preFoeHp, 'Combo Nova must damage surrounding enemies');
    g.destroy();
  });

  // 4. 3D WebGL mesh invariants across all 4 Combo Tempo Tiers & Wingman Drone (0 gem, 0 head, balanced stack)
  for (const ct of ASTRAL_COMBO_TIERS) {
    const rCt = createMock3DRenderer();
    draw3DComboTempoHalo(rCt, 10, -10, ct, 1.8, false);
    assert.equal(rCt.stack.depth, 0);
    assert.equal(rCt.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rCt.calls.length >= 4);
  }
  const rDr = createMock3DRenderer();
  draw3DPodWingmanDrone(rDr, { id: 1, x: 44, y: 0, color: '#ff9ebb', accent: '#38bdf8', life: 14 }, 2.2, false);
  assert.equal(rDr.stack.depth, 0);
  assert.equal(rDr.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
  assert.ok(rDr.calls.length >= 5);

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="combo-expedition-grid"/);
  assert.match(survivorHtml, /id="combo-expedition-grid"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

test('v378.0.0: Three-Shrine Sovereign Trinity Satellites, Four-Affix Champion Trophy Soul-Sigils & 3D Mesh Invariants', async () => {
  const {
    ASTRAL_SHRINE_BLESSINGS,
    ASTRAL_SHRINE_TRINITY,
    CHAMPION_GRAND_REGALIA,
    CHAMPION_TROPHY_SIGILS,
    getChampionTrophySigil,
    getShrineElementalBlessing,
  } = await import('../dist/content.js');
  const {
    draw3DChampionTrophySigils,
    draw3DShrineTrinityCrown,
  } = await import('../dist/arena-3d-stage.js');

  assert.equal(ASTRAL_SHRINE_BLESSINGS.length, 3);
  assert.equal(CHAMPION_TROPHY_SIGILS.length, 4);
  assert.equal(getShrineElementalBlessing('wealth').id, 'wealth');
  assert.equal(getChampionTrophySigil('thunder_sovereign').element, 'thunder');

  await withHeadlessArena(async (canvas) => {
    let latestHud = null;
    let endSummary = null;
    const g = new ArenaGame(canvas, {
      onHud: (h) => { latestHud = h; },
      onEnd: (res) => { endSummary = res; },
    });
    g.start({ mode: 'standard', characterId: 'linxue', seed: 'v378-shrine-trinity-sigils', sound: false });
    g.enemies.length = 0;

    // 1. Activating all 3 Shrine kinds imprints permanent buffs & awakens Sovereign Trinity Crown + 3D Satellites
    const hpCap0 = g.stats.maxHp;
    const s1 = g.spawnShrine('frenzy');
    const s2 = g.spawnShrine('radiance');
    const s3 = g.spawnShrine('wealth');
    g.skillCooldown = 6.5;
    assert.equal(g.activateShrine(s1), true);
    assert.equal(g.visitedShrineKinds.size, 1);
    assert.equal(g.activateShrine(s2), true);
    assert.equal(g.stats.maxHp, hpCap0 + 22, 'Radiance shrine imprint must permanently boost Max HP by +22');
    assert.equal(g.shrineTrinityAwakened, false);

    const bonesBeforeTrinity = g.bonusBones;
    assert.equal(g.activateShrine(s3), true);
    assert.equal(g.shrineTrinityAwakened, true, 'Activating all 3 Shrine kinds must awaken Sovereign Trinity Crown');
    assert.equal(g.bonusBones, bonesBeforeTrinity + ASTRAL_SHRINE_TRINITY.bonusBones);
    assert.equal(g.skillCooldown, 0, 'Trinity awakening must refresh [F] skillCooldown');
    assert.equal(latestHud?.shrineTrinityAwakened, true);

    const target = g.spawnEnemy('colossus');
    target.x = g.player.x + 110;
    target.y = g.player.y;
    target.hp = 6000;
    target.maxHp = 6000;
    g.trinityPulseTimer = 0.01;
    g.update(0.03);
    assert.ok(g.petShots.some((ps) => ps.trinityLance), 'Trinity Satellites must fire homing Tri-Star Sovereign Lances');

    // 2. Slaying all 4 Elemental Sovereign Champions awards 4 Trophy Soul-Sigils & awakens Four-Crown Grand Regalia
    g.chapter = 3;
    const affixes = ['tidal_sovereign', 'glacial_sovereign', 'thunder_sovereign', 'solar_sovereign'];
    for (let i = 0; i < affixes.length; i++) {
      const ch = g.spawnElementalChampion(affixes[i], 'valkyrie');
      ch.championWardHp = 0;
      g.hit(ch, ch.hp + 99999, true, false);
      assert.equal(g.championSigils.has(affixes[i]), true);
      if (i < 3) assert.equal(g.championRegaliaAwakened, false);
    }
    assert.equal(g.championSigils.size, 4);
    assert.equal(g.championRegaliaAwakened, true, 'Collecting all 4 Champion Soul-Sigils must awaken Four-Crown Grand Regalia');
    g.emitHud();
    assert.equal(latestHud?.championRegaliaAwakened, true);
    assert.equal(latestHud?.championSigilCount, 4);

    g.finish(true);
    assert.equal(endSummary?.shrineTrinityAwakened, true);
    assert.equal(endSummary?.championRegaliaAwakened, true);
    assert.equal(endSummary?.championSigilCount, 4);
    g.destroy();
  });

  // 3. 3D WebGL mesh invariants for draw3DShrineTrinityCrown & draw3DChampionTrophySigils (0 gem, 0 head, balanced stack)
  for (const awakened of [false, true]) {
    const rTr = createMock3DRenderer();
    draw3DShrineTrinityCrown(rTr, 12, -8, new Set(['frenzy', 'radiance']), awakened, 1.4, false);
    assert.equal(rTr.stack.depth, 0);
    assert.equal(rTr.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rTr.calls.length >= 8);

    const rSg = createMock3DRenderer();
    draw3DChampionTrophySigils(rSg, -6, 14, new Set(['tidal_sovereign', 'solar_sovereign']), awakened, 2.1, false);
    assert.equal(rSg.stack.depth, 0);
    assert.equal(rSg.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head').length, 0);
    assert.ok(rSg.calls.length >= 6);
  }

  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="shrine-sigil-grid"/);
  assert.match(survivorHtml, /id="shrine-sigil-grid"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

test('v380.0.0: 8-Biome 3D Atmosphere Motes, Co-Star Familiar Showcase Turntable, Workshop Filter Toolbar & Dream Dynamic 3D Split', async () => {
  const {
    draw3DBiomeAtmosphereMotes,
    render3DSurvivorPortrait,
  } = await import('../dist/arena-3d-stage.js');

  // 1. All 8 Biomes render 3D ambient motes with strictly 0 gem, 0 head, 0 box & balanced stack, and skip under reducedMotion
  const biomeIds = ['sanctuary', 'observatory', 'emerald', 'harbor', 'frost', 'market', 'forge', 'necropolis'];
  for (const bid of biomeIds) {
    const rMote = createMock3DRenderer();
    draw3DBiomeAtmosphereMotes(rMote, { x: 120, y: -80 }, 640, 420, bid, 2.4, false);
    assert.equal(rMote.stack.depth, 0);
    assert.equal(rMote.calls.filter((c) => c.meshName === 'gem' || c.meshName === 'head' || c.meshName === 'box').length, 0);
    assert.ok(rMote.calls.length >= 2, `Biome ${bid} must render 3D floating ambient motes`);

    const rReduced = createMock3DRenderer();
    draw3DBiomeAtmosphereMotes(rReduced, { x: 120, y: -80 }, 640, 420, bid, 2.4, true);
    assert.equal(rReduced.calls.length, 0, 'reducedMotion must suppress drifting biome motes');
  }

  // 2. Detail 304x412 Hero Turntable co-renders Bound 3D Familiar Spirit alongside the articulated Hero (strictly 1 head, 0 gem)
  const makePortraitCanvas = (w, h) => ({
    width: w,
    height: h,
    getContext: () => ({ clearRect() {}, drawImage() {} }),
  });
  const prepPortraitRenderer = (mock) => Object.assign(mock, {
    viewProj: new Float32Array(16),
    eyePos: new Float32Array(3),
    resize() {},
    clearLights() {},
    addPointLight() {},
    drawShadow() {},
    beginFrame: () => true,
    canvas: {},
  });
  const rSmall = prepPortraitRenderer(createMock3DRenderer());
  assert.equal(render3DSurvivorPortrait(makePortraitCanvas(124, 168), 'xiyin', '#fff7ea', 1.2, 0.3, rSmall), true);
  assert.equal(rSmall.stack.depth, 0);
  assert.equal(rSmall.calls.filter((c) => c.meshName === 'head').length, 1);
  assert.equal(rSmall.calls.filter((c) => c.meshName === 'gem').length, 0);

  const rLarge = prepPortraitRenderer(createMock3DRenderer());
  assert.equal(render3DSurvivorPortrait(makePortraitCanvas(304, 412), 'xiyin', '#fff7ea', 1.2, 0.3, rLarge), true);
  assert.equal(rLarge.stack.depth, 0);
  assert.equal(rLarge.calls.filter((c) => c.meshName === 'head').length, 1, 'Co-starring 3D Familiar Spirit must add 0 extra head meshes');
  assert.equal(rLarge.calls.filter((c) => c.meshName === 'gem').length, 0);
  assert.ok(rLarge.calls.length > rSmall.calls.length + 4, '304x412 detail showcase must co-render Bound 3D Familiar Spirit');

  // 3. Verify Workshop filter toolbar, Pause loadout strip, Dream async 3D code-split & zero decorative emojis
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const dreamApp = fs.readFileSync(new URL('../dist/dream-app.js', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="workshop-guide-toolbar"/);
  assert.match(indexHtml, /id="pause-loadout-strip"/);
  assert.match(survivorHtml, /id="workshop-guide-toolbar"/);
  assert.match(survivorHtml, /id="pause-loadout-strip"/);
  assert.doesNotMatch(dreamApp, /^import\s+\{[^}]*\}\s+from\s+['"]\.\/dream-3d-stage\.js['"]/m);
  assert.match(dreamApp, /import\(['"]\.\/dream-3d-stage\.js['"]\)/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

test('v381.0.0: Main-Site Arena 3D Dynamic Split, Nine-Element Bestiary 3D Turntable Orbit & 6-Stage Boss Preview', async () => {
  const { render3DEnemyPortrait } = await import('../dist/arena-3d-stage.js');
  const { getEnemyElementProfile } = await import('../dist/content.js');

  const makePortraitCanvas = (w = 84, h = 84) => ({
    width: w,
    height: h,
    getContext: () => ({ clearRect() {}, drawImage() {} }),
  });
  const prepRenderer = (mock) => Object.assign(mock, {
    viewProj: new Float32Array(16),
    eyePos: new Float32Array(3),
    resize() {},
    clearLights() {},
    addPointLight() {},
    drawShadow() {},
    beginFrame: () => true,
    canvas: {},
  });

  // 1. Bestiary 3D Turntable tints pedestal ring by monster's 9-Element signature color & accepts yawOffset
  const snowElem = getEnemyElementProfile('snowking');
  const rSnow = prepRenderer(createMock3DRenderer());
  assert.equal(render3DEnemyPortrait(makePortraitCanvas(), 'snowking', 1.1, 1, rSnow, 0.45), true);
  assert.equal(rSnow.stack.depth, 0);
  assert.equal(rSnow.calls.filter((c) => c.meshName === 'gem').length, 0);
  assert.ok(rSnow.calls.some((c) => c.meshName === 'ringedDisc' && c.color === snowElem.color), 'Bestiary pedestal must reflect monster 9-element color');

  // 2. All 6 Boss Ascension Stages render cleanly on the Bestiary 3D Turntable
  for (let stage = 1; stage <= 6; stage++) {
    const rBoss = prepRenderer(createMock3DRenderer());
    assert.equal(render3DEnemyPortrait(makePortraitCanvas(), 'boss', 1.5, stage, rBoss, -0.3), true);
    assert.equal(rBoss.stack.depth, 0);
    assert.equal(rBoss.calls.filter((c) => c.meshName === 'gem').length, 0);
  }

  // 3. Main app.js dynamically imports arena-3d-stage.js & HTML includes Bestiary filter bar + Result combat telemetry
  const mainApp = fs.readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.doesNotMatch(mainApp, /^import\s+\{[^}]*\}\s+from\s+['"]\.\/arena-3d-stage\.js['"]/m);
  assert.match(mainApp, /import\(['"]\.\/arena-3d-stage\.js['"]\)/);
  assert.match(indexHtml, /id="bestiary-filter-bar"/);
  assert.match(indexHtml, /id="result-combat-telemetry"/);
  assert.match(survivorHtml, /id="bestiary-filter-bar"/);
  assert.match(survivorHtml, /id="result-combat-telemetry"/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(readme), false);
});

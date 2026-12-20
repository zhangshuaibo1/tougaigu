import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CHARACTERS,
  UPGRADES,
  AUTO_UPGRADE_PRESETS,
  createDefaultSave,
  createDefaultAutoUpgrade,
  sanitizeAutoUpgrade,
  pickAutoUpgradeChoice,
  mergeSaves,
  validateSave,
  recordRun,
} from '../dist/content.js';
import { ArenaGame, getPlayerStats, getWorldBiome } from '../dist/engine.js';
import { attachArena3DStage, draw3DArenaEnemy, draw3DSurvivorHero } from '../dist/arena-3d-stage.js';

test('auto-upgrade engine prioritizes ready super-weapon evolutions, custom priority order, and exclusion fallbacks', () => {
  const def = createDefaultAutoUpgrade();
  assert.equal(def.enabled, false);
  assert.equal(def.synergyFirst, true);
  assert.equal(def.priority.length, UPGRADES.length);

  // 1. Synergy completion: orbit Lv.3 + speed Lv.3 -> picking orbit reaches Lv.4 and awakens 月蚀星轮
  const synergyChoice = pickAutoUpgradeChoice(
    ['vitality', 'orbit', 'luck'],
    { orbit: 3, speed: 3 },
    { enabled: true, synergyFirst: true, priority: ['luck', 'vitality', 'orbit'], excluded: [] }
  );
  assert.equal(synergyChoice, 'orbit', 'Ready super-weapon evolution must win when synergyFirst is true');

  // 2. Pure custom priority order when synergyFirst is disabled
  const customCfg = sanitizeAutoUpgrade({
    enabled: true,
    preset: 'custom',
    synergyFirst: false,
    priority: ['shield', 'vampirism', 'damage'],
    excluded: [],
  });
  assert.equal(customCfg.priority[0], 'shield');
  assert.equal(customCfg.priority.length, UPGRADES.length);
  assert.equal(
    pickAutoUpgradeChoice(['damage', 'vampirism', 'luck'], {}, customCfg),
    'vampirism',
    'Highest-ranked non-excluded upgrade must be picked silently'
  );

  // 3. Excluded items are skipped, with safe fallback if all 3 candidates are excluded
  const banCfg = sanitizeAutoUpgrade({
    enabled: true,
    synergyFirst: false,
    priority: ['damage', 'haste', 'luck', 'magnet'],
    excluded: ['damage', 'haste'],
  });
  assert.equal(pickAutoUpgradeChoice(['damage', 'haste', 'luck'], {}, banCfg), 'luck');
  const allBannedCfg = sanitizeAutoUpgrade({
    enabled: true,
    synergyFirst: false,
    priority: ['haste', 'damage', 'luck'],
    excluded: ['damage', 'haste', 'luck'],
  });
  assert.equal(
    pickAutoUpgradeChoice(['damage', 'haste', 'luck'], {}, allBannedCfg),
    'haste',
    'When all 3 candidates are excluded, fallback must still pick deterministically without freezing combat'
  );

  // 4. All 3 presets cover every upgrade deterministically
  for (const preset of Object.values(AUTO_UPGRADE_PRESETS)) {
    assert.equal(new Set(preset.priority).size, UPGRADES.length);
  }
});

test('mergeSaves non-destructively merges guest progress with PostgreSQL cloud profile', () => {
  const cloud = createDefaultSave();
  cloud.bones = 240;
  cloud.unlockedCharacters = ['bone', 'witch'];
  cloud.meta.damage = 3;
  cloud.meta.vitality = 1;
  cloud.stats.runs = 5;
  cloud.stats.kills = 420;
  cloud.stats.bestScore = 6800;
  cloud.achievements = ['first_run', 'kill100'];
  cloud.dailyBests['2026-12-13'] = { score: 5100, time: 185, kills: 140, level: 9, seed: 12345 };

  const guest = createDefaultSave();
  guest.bones = 380;
  guest.unlockedCharacters = ['bone', 'rogue'];
  guest.selectedCharacter = 'rogue';
  guest.meta.damage = 1;
  guest.meta.haste = 2;
  guest.stats.runs = 2;
  guest.stats.kills = 190;
  guest.stats.bestScore = 9200;
  guest.achievements = ['first_run', 'survive180'];
  guest.dailyBests['2026-12-13'] = { score: 7400, time: 215, kills: 180, level: 11, seed: 12345 };
  guest.settings.autoUpgrade = sanitizeAutoUpgrade({ enabled: true, preset: 'offense', priority: AUTO_UPGRADE_PRESETS.offense.priority });

  const merged = validateSave(mergeSaves(cloud, guest));
  assert.equal(merged.bones, 380);
  assert.deepEqual(new Set(merged.unlockedCharacters), new Set(['bone', 'witch', 'rogue']));
  assert.equal(merged.selectedCharacter, 'rogue');
  assert.equal(merged.meta.damage, 3);
  assert.equal(merged.meta.haste, 2);
  assert.equal(merged.stats.runs, 5);
  assert.equal(merged.stats.bestScore, 9200);
  assert.deepEqual(new Set(merged.achievements), new Set(['first_run', 'kill100', 'survive180']));
  assert.equal(merged.dailyBests['2026-12-13'].score, 7400);
  assert.equal(merged.settings.autoUpgrade.enabled, true);
  assert.equal(merged.settings.autoUpgrade.preset, 'offense');
});

test('mobile landscape, collapsible micro-HUD, left-half floating touch zone, and cloud account UI contracts hold', () => {
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const survivorHtml = fs.readFileSync(new URL('../dist/survivor.html', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');
  const appJs = fs.readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
  const commerceUiJs = fs.readFileSync(new URL('../dist/commerce-ui.js', import.meta.url), 'utf8');

  assert.equal(indexHtml, survivorHtml, 'dist/index.html and dist/survivor.html must remain byte-identical');
  assert.ok(
    indexHtml.indexOf('type="importmap"') > 0 && indexHtml.indexOf('type="importmap"') < indexHtml.indexOf('rel="modulepreload"'),
    'WHATWG HTML spec requires <script type="importmap"> to precede all <link rel="modulepreload"> tags'
  );
  assert.match(indexHtml, /id="hud-fold-drawer"\s+class="hud-fold-drawer"\s+hidden/);
  assert.match(indexHtml, /id="shrine-detail-list"[^>]*hidden/);
  assert.match(indexHtml, /id="shrine-combo-hud"[^>]*aria-live="off"/);
  assert.match(appJs, /const compactHtml = pills\.slice\(0, 4\)\.join\(''\)/);
  assert.match(appJs, /detailHud\.hidden = !hudDrawerExpanded/);
  assert.match(appJs, /const skillReady = skillCd <= 0/);
  assert.match(appJs, /const dashReady = hud\.dashCooldown <= 0/);
  assert.match(indexHtml, /id="battle-tutorial"\s+hidden/);
  assert.match(indexHtml, /id="auto-upgrade-dialog"/);
  assert.match(indexHtml, /id="account-dialog"/);
  assert.match(indexHtml, /id="account-auth-prompt"[^>]*hidden/);
  assert.match(indexHtml, /游客本地存档/);
  assert.match(appJs, /function requireAuthForRecharge\(/);
  assert.match(commerceUiJs, /ACCOUNT_AUTH_REQUIRED/);
  assert.match(indexHtml, /autocomplete="username"/);
  assert.match(indexHtml, /autocomplete="current-password"/);
  assert.match(indexHtml, /autocomplete="new-password"/);

  // Mobile portrait & landscape full-screen non-overlapping layout rules
  assert.match(css, /@media\(max-width:960px\),\(max-height:540px\)/);
  assert.match(appJs, /bar\.innerHTML = ownedItems\.map/);
  assert.match(appJs, /bar\.hidden = ownedItems\.length === 0/);
  assert.match(css, /body\.survivor-play:not\(\.shell-expanded\) \.game-shell/);

  // Verify 3D stage never hijacks left-56% touch pointerdown (reserved for dynamic floating joystick)
  const listeners = new Map();
  const canvas = {
    width: 844,
    height: 390,
    clientWidth: 844,
    clientHeight: 390,
    style: {},
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); },
    setPointerCapture() {},
    releasePointerCapture() {},
    getContext() { return null; },
  };
  const game = {
    canvas,
    state: 'playing',
    destroyed: false,
    reducedMotion: true,
    width: 844,
    height: 390,
    dpr: 1,
    zoom: 1,
    time: 1,
    player: { x: 0, y: 0, hp: 100, facing: 1 },
    stats: { maxHp: 100 },
    camera: { x: 0, y: 0 },
    enemies: [],
    shots: [],
    enemyShots: [],
    drops: [],
    orbs: [],
    rings: [],
    particles: [],
    arcs: [],
    texts: [],
    input: { x: 0, y: 0 },
    setInput(v) { this.input = v; },
    update() {},
    render() {},
    destroy() { this.destroyed = true; },
  };
  const mockRenderer = {
    canvas: { width: 844, height: 390 },
    viewProj: new Float32Array(16),
    eyePos: new Float32Array(3),
    stack: {
      push() { return this; },
      pop() { return this; },
      translate() { return this; },
      rotateX() { return this; },
      rotateY() { return this; },
      rotateZ() { return this; },
      scale() { return this; },
      orbitXY() { return this; },
    },
    isLost: () => false,
    resize() {},
    clearLights() {},
    addPointLight() {},
    beginFrame() {},
    endFrame() {},
    draw() {},
  };
  const stage = attachArena3DStage(game, { enabled: true, renderer: mockRenderer });
  assert.ok(stage, '3D stage controller must attach cleanly with mock renderer');
  // Touch on left 56% (clientX = 220 on 844px wide landscape screen) must NOT rotate camera
  listeners.get('pointerdown')?.({ pointerType: 'touch', pointerId: 7, clientX: 220, clientY: 240 });
  listeners.get('pointermove')?.({ pointerType: 'touch', pointerId: 7, clientX: 340, clientY: 240 });
  listeners.get('pointerup')?.({ pointerType: 'touch', pointerId: 7, clientX: 340, clientY: 240 });
  assert.equal(stage.getViewAngles().targetAzimuth, 0, 'Left-half touch drag must never rotate 3D camera');

  // Touch on right 44% empty canvas (clientX = 620 on 844px wide landscape screen) CAN rotate camera
  listeners.get('pointerdown')?.({ pointerType: 'touch', pointerId: 8, clientX: 620, clientY: 180 });
  listeners.get('pointermove')?.({ pointerType: 'touch', pointerId: 8, clientX: 700, clientY: 180 });
  listeners.get('pointerup')?.({ pointerType: 'touch', pointerId: 8, clientX: 700, clientY: 180 });
  assert.ok(stage.getViewAngles().targetAzimuth > 0.1, 'Right-half touch drag on empty canvas rotates 3D camera');
  game.destroy();
});

test('12 escalating luxury & supreme 9mew heroes, active ultimate skills, 8 regional biomes, obelisks, treasure goblins & top-right shrunk HUD hold', () => {
  assert.equal(CHARACTERS.length, 12);
  // Bone unlock cost strictly increases from 0 up to 4280, matched with escalating power, speed & signature skills
  for (let i = 1; i < CHARACTERS.length; i++) {
    assert.ok(CHARACTERS[i].unlockCost > CHARACTERS[i - 1].unlockCost, 'Hero unlockCost must strictly escalate');
    assert.ok(CHARACTERS[i].skillName && CHARACTERS[i].skillDesc, `Hero ${CHARACTERS[i].id} must define an active ultimate skill`);
  }
  const paladinStats = getPlayerStats('paladin');
  const sovereignStats = getPlayerStats('sovereign');
  assert.ok(sovereignStats.maxHp > paladinStats.maxHp && sovereignStats.damage > paladinStats.damage && sovereignStats.speed > paladinStats.speed);

  // 5 distinct regional biomes across world coordinates
  // Verify 8 World Scene Districts & Regional Tactical Buffs
  assert.equal(getWorldBiome(0, 0).id, 'sanctuary');
  assert.equal(getWorldBiome(0, -620).id, 'observatory');
  assert.equal(getWorldBiome(620, 0).id, 'market');
  assert.equal(getWorldBiome(0, 620).id, 'harbor');
  assert.equal(getWorldBiome(700, -700).id, 'emerald');
  assert.equal(getWorldBiome(-700, -700).id, 'frost');
  assert.equal(getWorldBiome(700, 700).id, 'forge');
  assert.equal(getWorldBiome(-700, 700).id, 'necropolis');

  // Verify 3D models of all 8 heroes + Treasure Goblin keep balanced stack, exact 1 head, 0 gem
  const makeStack = () => ({
    depth: 0,
    push() { this.depth++; return this; },
    pop() { this.depth--; assert.ok(this.depth >= 0); return this; },
    translate() { return this; },
    scale() { return this; },
    rotateX() { return this; },
    rotateY() { return this; },
    rotateZ() { return this; },
  });
  for (const hero of CHARACTERS) {
    const calls = [];
    const r = { stack: makeStack(), calls, draw(meshName, color, opts = {}) { calls.push({ meshName, color, opts }); } };
    draw3DSurvivorHero(r, { variant: hero.id, boneColor: hero.color, time: 1.2, walking: true, attackPulse: 0.5 });
    assert.equal(r.stack.depth, 0, `${hero.id} 3D matrix stack must stay balanced`);
    assert.equal(calls.filter((c) => c.meshName === 'head').length, 1);
    assert.equal(calls.filter((c) => c.meshName === 'gem').length, 0);
  }
  const gobCalls = [];
  const rGob = { stack: makeStack(), calls: gobCalls, draw(meshName, color, opts = {}) { gobCalls.push({ meshName, color, opts }); } };
  draw3DArenaEnemy(rGob, { kind: 'goblin', goblin: true, r: 16, age: 1.1 }, 1.1, false, 0);
  assert.equal(rGob.stack.depth, 0);
  assert.equal(gobCalls.filter((c) => c.meshName === 'head').length, 1);
  assert.equal(gobCalls.filter((c) => c.meshName === 'gem').length, 0);

  // Verify active ultimate skills, Runic Obelisk capture (+bonusBones), and Treasure Goblin hunt (+bonusBones & skill reset)
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCaf = globalThis.cancelAnimationFrame;
  globalThis.window = { devicePixelRatio: 1, addEventListener() {}, removeEventListener() {} };
  globalThis.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  try {
    const mockCtx = new Proxy({}, {
      get: (_t, prop) => (prop === 'measureText' ? () => ({ width: 20 }) : () => ({ addColorStop() {} })),
    });
    const mockCanvas = {
      width: 960,
      height: 600,
      getBoundingClientRect: () => ({ width: 960, height: 600 }),
      getContext: () => mockCtx,
    };
    for (const hero of CHARACTERS) {
      const g = new ArenaGame(mockCanvas, {});
      g.start({ mode: 'standard', characterId: hero.id, seed: 'skill-test-' + hero.id, sound: false });
      assert.equal(g.skillCooldown, 0);
      assert.equal(g.castHeroSkill(), true, `${hero.id} active skill must cast when ready`);
      assert.ok(g.skillCooldown > 8, `${hero.id} active skill must enter cooldown`);
      assert.equal(g.castHeroSkill(), false, `${hero.id} active skill must reject while cooling down`);
      g.destroy();
    }

    const gEvent = new ArenaGame(mockCanvas, {});
    gEvent.start({ mode: 'standard', characterId: 'sovereign', seed: 'event-test', sound: false });
    const ob = gEvent.spawnObelisk();
    gEvent.player.x = ob.x;
    gEvent.player.y = ob.y;
    for (let step = 0; step < 90; step++) {
      gEvent.update(0.04);
      while (gEvent.state === 'upgrade' && gEvent.pendingChoices.length) {
        gEvent.chooseUpgrade(gEvent.pendingChoices[0]);
      }
    }
    assert.ok(gEvent.bonusBones >= 15, 'Capturing a Runic Obelisk must award >= 15 real bonusBones');

    assert.equal(gEvent.castHeroSkill(), true);
    assert.ok(gEvent.skillCooldown > 5);
    const gob = gEvent.spawnTreasureGoblin();
    gEvent.hit(gob, 9999, true);
    assert.ok(gEvent.bonusBones >= 35, 'Defeating Treasure Goblin must add +20 bonusBones');
    assert.equal(gEvent.skillCooldown, 0, 'Defeating Treasure Goblin must immediately reset Ultimate Skill cooldown');
    gEvent.destroy();

    const save = createDefaultSave();
    save.achievements.push('first_run');
    const out = recordRun(save, { mode: 'standard', characterId: 'sovereign', time: 40, kills: 30, level: 5, score: 1200, bosses: 0, bonusBones: 35, won: false, seed: 7 });
    assert.equal(out.qualified, true);
    assert.equal(out.earned, Math.floor(40 / 4) + Math.floor(30 / 6) + 35);
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
    globalThis.requestAnimationFrame = prevRaf;
    globalThis.cancelAnimationFrame = prevCaf;
  }

  // Verify Top-Left HP & prompts HUD + Top-Right Login/Account shell + ultra-shrunk HP bar CSS + #skill-button HTML contract
  const indexHtml = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../dist/survivor-play.css', import.meta.url), 'utf8');
  assert.match(indexHtml, /id="skill-button"/);
  assert.match(css, /body\.survivor-play \.game-shell\{top:max\(6px,env\(safe-area-inset-top,0px\)\);right:max\(10px,env\(safe-area-inset-right,0px\)\);left:auto;bottom:auto/);
  assert.match(css, /body\.survivor-play #hud-corner-left\{top:max\(6px,env\(safe-area-inset-top,0px\)\);left:max\(10px,env\(safe-area-inset-left,0px\)\);right:auto;bottom:auto/);
  assert.match(css, /\.health-track,\.survivor-play \.xp-hud>div\{height:6px/);
  assert.match(css, /\.hud-micro-bar\{display:grid/);

  // Verify official game rename to 快乐biubiubiu across HTML, PWA manifest, shell & brand assets
  const manifest = JSON.parse(fs.readFileSync(new URL('../dist/manifest.webmanifest', import.meta.url), 'utf8'));
  const shellJs = fs.readFileSync(new URL('../dist/game-shell.js', import.meta.url), 'utf8');
  assert.match(indexHtml, /<title>快乐biubiubiu<\/title>/);
  assert.match(indexHtml, /property="og:title" content="快乐biubiubiu"/);
  assert.match(indexHtml, /class="prep-eyebrow">快乐biubiubiu<\/p>/);
  assert.equal(manifest.name, '快乐biubiubiu');
  assert.equal(manifest.short_name, '快乐biubiubiu');
  assert.match(shellJs, /快乐biubiubiu/);
});

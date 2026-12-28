import test from 'node:test';
import assert from 'node:assert/strict';
import { ArenaGame, ASTRAL_SHRINES, createRng, drawCombatLabels, getPlayerOrbitState, getPlayerStats, makeUpgradeChoices, UPGRADE_CAPS } from '../dist/engine.js';

// A canvas sink tests the actual simulation without adding controls to the shipped game.
const noop = () => {};
globalThis.window = { devicePixelRatio: 1, addEventListener: noop, removeEventListener: noop };
globalThis.document = { hidden: false, addEventListener: noop, removeEventListener: noop };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = noop;
const context = new Proxy({ createRadialGradient: () => ({ addColorStop: noop }) }, {
  get(target, key) { return key in target ? target[key] : noop; },
});
function makeGame(options = {}, callbacks = {}) {
  const game = new ArenaGame({ getContext: () => context, getBoundingClientRect: () => ({ width: 960, height: 600 }) }, callbacks);
  game.start({ seed: 'test-seed', sound: false, ...options });
  return game;
}
function simulate(game, seconds) {
  for (let tick = 0; tick < seconds * 60 && game.state !== 'ended'; tick++) {
    if (game.state === 'upgrade') game.chooseUpgrade(game.pendingChoices[0]);
    game.setInput({ x: Math.sin(tick / 160) * .4, y: Math.cos(tick / 160) * .4 });
    game.update(1 / 60);
  }
  return { time: game.time, kills: game.kills, xp: game.xp, level: game.level, hp: game.player.hp, upgrades: game.upgrades, enemies: game.enemies.map(e => [e.kind, e.x, e.y, e.hp]) };
}

test('本局永久生命跨升级累加，重复圣印不重发，重开清零', () => {
  let hud;
  const g = makeGame({ characterId: 'bone' }, { onHud: value => { hud = value; } });
  const choose = (id) => {
    g.state = 'upgrade';
    g.pendingChoices = [id];
    assert.equal(g.chooseUpgrade(id), true);
    assert.equal(g.stats.maxHp, hud.maxHp);
    assert.ok(hud.hp <= hud.maxHp);
  };
  for (let i = 0; i < 2; i++) {
    g.activateShrine(g.spawnShrine('radiance'));
    g.grantChampionTrophySigil('glacial_sovereign');
    assert.equal(g.stats.maxHp, 152);
  }
  for (let i = 1; i <= 4; i++) {
    g.activeCovenant = { id: 'eclipse_aegis', color: '#ffe990' };
    assert.equal(g.completeActiveCovenant(), true);
    choose('vampirism');
    assert.equal(g.stats.maxHp, 152 + 26 * i);
    assert.equal(g.player.hp, g.stats.maxHp);
  }
  g.player.hp -= 7;
  choose('vitality');
  assert.equal(g.stats.maxHp, 278);
  assert.equal(g.player.hp, 271);
  g.start({ mode: 'daily', characterId: 'bone', sound: false, seed: 'reset' });
  assert.equal(g.stats.maxHp, 110);
  assert.equal(g.runHealthBonus, 0);
  g.destroy();
});

test('无尽星潮只加快普通怪潮，首领降临与标准模式共用时刻', () => {
  for (const [mode, rate] of [['standard', 1], ['daily', 1], ['endless', 1.2]]) {
    const g = makeGame({ mode });
    g.spawnTimer = 1;
    g.time = 89.98;
    g.update(.04);
    assert.ok(Math.abs(g.spawnTimer - (1 - .04 * rate)) < 1e-8);
    assert.equal(g.bossesSpawned, 1);
    g.destroy();
  }
});

test('库存写入失败、状态已满或每日试炼均不施放或重复消费', () => {
  const g = makeGame();
  let writes = 0;
  const commit = () => { writes++; return true; };
  const initial = g.xpBoostTimer;
  assert.equal(g.useTacticalItem('star_magnet', () => false), false);
  assert.equal(g.xpBoostTimer, initial);
  g.aegisCharges = 5;
  assert.equal(g.useTacticalItem('aegis_tonic', commit), false);
  assert.equal(g.useTacticalItem('revive_ankh', commit), false);
  assert.equal(writes, 0);
  g.hyperDuets.add('celestial_bastion');
  assert.equal(g.useTacticalItem('aegis_tonic', commit), true);
  assert.equal(g.aegisCharges, 6);
  g.mode = 'daily';
  assert.equal(g.useTacticalItem('star_magnet', commit), false);
  assert.equal(writes, 1);
  g.destroy();
});

test('同位置战技与合击提示在四行内替换，减动时不漂移', () => {
  const g = makeGame({ reducedMotion: true });
  g.labels.length = 0;
  for (let i = 0; i < 5; i++) g.float(0, -42, String(i), '#fff', true);
  assert.deepEqual(g.labels.map(q => q.text), ['1','2','3','4']);
  assert.equal(new Set(g.labels.map(q => q.row)).size, 4);
  g.update(.02);
  assert.equal(g.labels[0].y, -42);
  g.destroy();
});

test('战技投影到同一位置时不会重叠或飞出屏幕，普通伤害与战技分别绘制', () => {
  for (const [width, height] of [[320,568],[568,320],[667,375],[1280,800]]) {
    const drawn = [], boxes = [], projected = [];
    const labels = Array.from({ length: 5 }, (_, i) => ({
      x: i * 150, y: 0, big: true, text: '星灵合击' + i, life: .5, color: '#ff0',
    }));
    labels.push({ x: 40, y: 0, big: false, text: '98', life: .6, color: '#fff' });
    const c = { save:noop, restore:noop, beginPath:noop, stroke:noop, fill:noop, strokeText:noop,
      fillText: text => drawn.push(text), measureText: () => ({width:400}),
      roundRect: (x,y,w,h) => boxes.push({x,y,w,h}) };
    drawCombatLabels(c, {labels, width, height, reducedMotion:true}, (x,y,z) => {
      projected.push(z);
      if (x === 0) return null;
      return [width - 2, height / 2];
    });
    assert.ok(projected.every(z => z === 34));
    assert.equal(drawn[0], '98');
    assert.equal(drawn[1], '星灵合击4');
    assert.ok(!drawn.includes('星灵合击0'));
    assert.equal(boxes.length, 4);
    for (const [i, rect] of boxes.entries()) {
      assert.ok(rect.x > 0 && rect.y > 0 && rect.x + rect.w <= width && rect.y + rect.h <= height);
      if (i) assert.ok(rect.y + rect.h < boxes[i - 1].y);
    }
  }
});

test('击败首领与换章共享一条战报，画面中央不再重复播报星章标题', () => {
  const events = [];
  const g = makeGame({}, { onEvent: event => events.push(event) });
  const boss = g.spawnBoss();
  g.hit(boss, boss.maxHp * 100);
  const defeated = events.find(e => e.type === 'bossDefeated');
  const next = events.find(e => e.type === 'story' && e.chapter === 2);
  assert.ok(defeated?.title.includes(boss.name));
  assert.equal(next?.victory, defeated.title);
  assert.ok(!g.labels.some(q => q.text === next.title));
  g.destroy();
});

test('横屏冲刺后立即查战局，左右追镜都能看清战技与合击，怪物受击点不变', () => {
  const lane = {left:266, right:399, top:72};
  const g = makeGame({characterId:'xiyin'}, {getCastSpace:()=>lane});
  g.width = 667;
  g.height = 375;
  g.labels.length = 0;
  g.castLabel('雪鲸沧海潮汐!', '#8cf');
  g.castLabel('◆ 合击 · 雪鲸潮汐', '#8cf', '合击·雪鲸潮汐', 52);
  g.float(120, 200, '65', '#fff');
  for (const x of [235, 431]) {
    const boxes = [], lines = [];
    const c = { save:noop, restore:noop, beginPath:noop, stroke:noop, fill:noop, strokeText:noop,
      fillText: (text,x) => lines.push([text,x]), measureText: t => ({width:t.length*14}),
      roundRect: (left,top,w,h) => boxes.push([left,top,w,h]) };
    drawCombatLabels(c,g,(px,py)=>px===120?[px,py]:[x,py+160]);
    assert.deepEqual(lines[0], ['65',120]);
    assert.deepEqual(lines.slice(1).map(([text])=>text),['合击·雪鲸潮汐','雪鲸沧海潮汐!']);
    assert.equal(boxes.length,2);
    for(const [left,top,w,h] of boxes) assert.ok(left>=lane.left && left+w<=lane.right && top+h/2>=lane.top);
    assert.ok(boxes[0][1]+boxes[0][3] < boxes[1][1]);
  }
  g.destroy();
});

test('自动升级恢复持续输入，手动升级仍保持停步，轨道几何统一合璧转速', () => {
  let automatic;
  automatic = makeGame({}, {
    onUpgrade(ids) {
      automatic.chooseUpgrade(ids[0]);
      return true;
    },
  });
  automatic.setInput({ x: 1, y: 0 });
  automatic.levelUp();
  assert.equal(automatic.state, 'playing');
  assert.equal(automatic.input.x, 1);
  automatic.destroy();

  const manual = makeGame({}, { onUpgrade() {} });
  manual.setInput({ x: 0, y: -1 });
  manual.levelUp();
  assert.equal(manual.state, 'upgrade');
  assert.deepEqual(manual.input, { x: 0, y: 0 });
  manual.destroy();

  const orbit = getPlayerOrbitState(2, 3, true, true);
  assert.equal(orbit.count, 3);
  assert.equal(orbit.radius, 96);
  assert.equal(orbit.speed, 3.1 * 1.45);
  assert.ok(Math.abs(orbit.angle - 2 * 3.1 * 1.45) < 1e-9);
});

test('seeded runs reproduce; different seeds produce different sequences', () => {
  const a = createRng('today'), b = createRng('today'), c = createRng('tomorrow');
  const values = Array.from({ length: 50 }, a);
  assert.deepEqual(values, Array.from({ length: 50 }, b));
  assert.notDeepEqual(values, Array.from({ length: 50 }, c));
  assert.ok(values.every(x => x >= 0 && x < 1));
});

test('upgrade offers never repeat an option or offer a capped upgrade', () => {
  const ranks = { ...UPGRADE_CAPS, damage: 4, orbit: 3 };
  assert.deepEqual(makeUpgradeChoices(ranks, createRng('upgrade')).sort(), ['damage', 'orbit']);
  assert.deepEqual(makeUpgradeChoices(UPGRADE_CAPS, createRng('complete')), []);
});

test('daily mode excludes permanent advantages while preserving hero identity', () => {
  const meta = { damage: 5, vitality: 5, haste: 5, magnet: 5, luck: 5 };
  const daily = makeGame({ mode: 'daily', characterId: 'witch', meta });
  const normal = makeGame({ mode: 'standard', characterId: 'witch', meta });
  assert.equal(daily.stats.maxHp, 85);
  assert.equal(daily.upgrades.orbit, 1);
  assert.equal(normal.stats.maxHp, 125);
  assert.equal(normal.stats.damage, 17 * 1.2);
  assert.equal(normal.stats.interval, .72 / 1.15);
  assert.equal(normal.stats.pickup, 116);
  assert.equal(normal.stats.xpMultiplier, 1.1);
  daily.destroy(); normal.destroy();
});

test('reduced motion changes only visuals, not the deterministic daily simulation', () => {
  const a = makeGame({ mode: 'daily', reducedMotion: false });
  const b = makeGame({ mode: 'daily', reducedMotion: true });
  assert.deepEqual(simulate(a, 35), simulate(b, 35));
  a.destroy(); b.destroy();
});

test('pause freezes time; long resumed frames cannot teleport the player', () => {
  const g = makeGame();
  g.setInput({ x: 1, y: 0 }); g.pause(); const x = g.player.x;
  g.update(1); assert.equal(g.time, 0); assert.equal(g.player.x, x);
  g.resume(); g.setInput({ x: 1, y: 0 }); g.update(5);
  assert.equal(g.time, .04); assert.ok(g.player.x < 10);
  assert.equal(g.dash(), true); assert.equal(g.dash(), false);
  g.destroy();
});

test('a level-up grants exactly one valid choice and vitality heals correctly', () => {
  const g = makeGame(); g.player.hp = 40; g.levelUp();
  const before = { ...g.upgrades };
  assert.equal(g.chooseUpgrade('not-a-card'), false); assert.deepEqual(g.upgrades, before);
  const id = g.pendingChoices[0]; assert.equal(g.chooseUpgrade(id), true);
  assert.equal(g.upgrades[id], before[id] + 1); assert.equal(g.chooseUpgrade(id), false);
  const stats = getPlayerStats('bone', {}, { vitality: 2 }); assert.equal(stats.maxHp, 154);
  g.destroy();
});

test('damage invulnerability prevents a crowd applying damage in the same frame', () => {
  const g = makeGame(); const hp = g.player.hp;
  g.hurt(10); g.hurt(10); assert.equal(g.player.hp, hp - 10);
  g.destroy();
});

test('third boss completion unlocks Dawn milestone while keeping all modes infinitely playable until death or settlement', () => {
  const results = []; const g = makeGame({}, { onEnd: result => results.push(result) });
  for (let n = 0; n < 3; n++) { g.spawnBoss(); g.hit(g.enemies.find(e => e.boss && !e.dead), 10000); }
  assert.equal(g.state, 'playing', 'Standard mode must NEVER auto-end after 3rd boss while player.hp > 0');
  assert.equal(g.dawnCleared, true, 'Defeating 3rd boss marks Dawn milestone cleared');
  assert.ok(g.chapter >= 4, 'Defeating 3rd boss advances into Chapter 4+ infinite stages');
  assert.equal(results.length, 0);
  const boss4 = g.spawnBoss();
  assert.equal(boss4.stage, 4);
  g.hit(boss4, 20000);
  assert.equal(g.state, 'playing');
  g.finish(false);
  assert.equal(g.state, 'ended'); assert.equal(results.length, 1); assert.equal(results[0].won, true); assert.equal(results[0].bosses, 4);
  g.finish(false); assert.equal(results.length, 1);
  const endless = makeGame({ mode: 'endless' });
  for (let n = 0; n < 3; n++) { endless.spawnBoss(); endless.hit(endless.enemies.find(e => e.boss && !e.dead), 10000); }
  assert.equal(endless.state, 'playing');
  g.destroy(); endless.destroy();
});

test('drop compaction bounds entity counts and conserves accumulated XP', () => {
  const g = makeGame(); g.gems = Array.from({ length: 305 }, (_, i) => ({ x: 1000 + i, y: 1000, value: i % 3 + 1 }));
  const total = g.gems.reduce((n, gem) => n + gem.value, 0); g.update(.01);
  assert.ok(g.gems.length <= 300); assert.equal(g.gems.reduce((n, gem) => n + gem.value, 0), total);
  g.destroy();
});

test('v46 Astral Shrines (frenzy/radiance/wealth) & Starlight Combo streaks work in standard mode and stay excluded from daily mode', () => {
  assert.equal(ASTRAL_SHRINES.length, 3);
  const g = makeGame({ mode: 'standard' });

  // Frenzy shrine grants 10s overdrive and halves fire interval
  const sFrenzy = g.spawnShrine('frenzy');
  assert.ok(sFrenzy && sFrenzy.kind === 'frenzy');
  assert.equal(g.activateShrine(sFrenzy), true);
  assert.ok(g.frenzyTimer >= 10);
  g.enemies.push({ id: 999, kind: 'ghost', x: 40, y: 0, r: 14, hp: 50, maxHp: 50, speed: 0, damage: 5, xp: 4, age: 0, flash: 0, slow: 0 });
  g.fire();
  assert.ok(g.fireTimer < g.stats.interval * 0.6, 'Frenzy overdrive must accelerate attack interval');

  // Radiance shrine heals HP + grants 1 Aegis crystal charge
  g.player.hp = 35;
  const sRad = g.spawnShrine('radiance');
  assert.equal(g.activateShrine(sRad), true);
  assert.ok(g.player.hp > 35);
  assert.equal(g.aegisCharges, 1);

  // Wealth shrine attracts all gems + spawns 6 rare golden stars
  g.gems.push({ x: 500, y: 500, value: 5, attracted: false });
  const beforeGems = g.gems.length;
  const sWealth = g.spawnShrine('wealth');
  assert.equal(g.activateShrine(sWealth), true);
  assert.equal(g.gems.length, beforeGems + 6);
  assert.ok(g.gems.every(gem => gem.attracted));
  assert.ok(g.xpBoostTimer >= 12);

  // Rapid kills build combo streak & maxCombo, and decay after 3.4s without kills
  for (let i = 0; i < 6; i++) {
    const foe = { id: 2000 + i, kind: 'ghost', x: 30, y: 30, r: 12, hp: 10, maxHp: 10, xp: 4 };
    g.enemies.push(foe);
    g.hit(foe, 999);
  }
  assert.ok(g.combo >= 6 && g.maxCombo >= 6);
  g.enemies.length = 0;
  g.shots.length = 0;
  g.spawnTimer = 999;
  for (let i = 0; i < 95; i++) {
    if (g.state === 'upgrade') g.chooseUpgrade(g.pendingChoices[0]);
    g.update(0.04);
  }
  assert.equal(g.combo, 0, 'Combo must reset cleanly after comboTimer expires');
  assert.ok(g.maxCombo >= 6, 'maxCombo must preserve peak streak for run summary');
  g.destroy();

  // Daily mode strictly blocks shrines for leaderboard fairness
  const daily = makeGame({ mode: 'daily' });
  assert.equal(daily.spawnShrine('frenzy'), null);
  for (let i = 0; i < 500; i++) daily.update(0.04);
  assert.equal(daily.shrines.length, 0);
  daily.destroy();
});

test('v47 Frost-Nova 4th synergy evolution, Meteor Gift Pods & Royal Star-Mew Pet work in standard mode and stay excluded from daily mode', () => {
  const g = makeGame({ mode: 'standard' });

  // 1. Frost-Nova (`freeze >= 4 && blast >= 4`) unlocks 'frost' evolution & triggers guaranteed wide frost blast on chilled enemy death
  g.upgrades.freeze = 4;
  g.upgrades.blast = 4;
  g.checkEvolutions();
  assert.equal(g.evolutions.has('frost'), true, 'freeze Lv.4 + blast Lv.4 must unlock frost evolution');

  const primary = { id: 3001, kind: 'ghost', x: 100, y: 0, r: 12, hp: 10, maxHp: 10, slow: 1.5, slowFactor: 0.5, xp: 4 };
  const bystander = { id: 3002, kind: 'slime', x: 195, y: 0, r: 18, hp: 120, maxHp: 120, slow: 0, slowFactor: 1, xp: 8 };
  g.enemies = [primary, bystander];
  g.hit(primary, 50);
  assert.equal(primary.dead, true);
  assert.ok(bystander.hp < 120, 'Frost-Nova must blast nearby enemy within expanded 1.45x radius');
  assert.ok(bystander.slow >= 2.0 && bystander.slowFactor <= 0.4, 'Frost-Nova blast must deep-chill surviving enemies');

  // 2. Meteor Gift Pod spawns, takes shot damage without consuming pierce, and bursts 5 rare golden stars + 1 heart + 250 score
  const pod = g.spawnMeteorPod();
  assert.ok(pod && pod.hp > 0);
  const scoreBefore = g.score;
  const gemsBefore = g.gems.length;
  const heartsBefore = g.hearts.length;
  g.shots.push({ x: pod.x, y: pod.y, vx: 0, vy: 0, r: 8, damage: pod.hp + 10, crit: true, life: 1, pierce: 0, hits: new Set(), angle: 0 });
  g.update(0.016);
  assert.equal(pod.opened, true);
  assert.equal(g.gems.length, gemsBefore + 5);
  assert.equal(g.hearts.length, heartsBefore + 1);
  assert.ok(g.score >= scoreBefore + 250);

  // 3. Royal Star-Mew Companion (`hasStarPass = true`) fires homing golden star-paw shots at nearby enemies
  g.hasStarPass = true;
  g.petFireTimer = 0.01;
  g.enemies = [{ id: 4001, kind: 'ghost', x: 90, y: 10, r: 14, hp: 30, maxHp: 30, speed: 0, damage: 5, xp: 4, age: 0, flash: 0, slow: 0 }];
  g.update(0.02);
  assert.equal(g.petShots.length, 1, 'Active Star-Pass must fire Royal Star-Mew pet assist shot');
  g.destroy();

  // 4. Daily mode strictly excludes Meteor Pods & Star-Mew Pet shots
  const daily = makeGame({ mode: 'daily' });
  daily.hasStarPass = true;
  assert.equal(daily.spawnMeteorPod(), null);
  for (let i = 0; i < 600; i++) daily.update(0.04);
  assert.equal(daily.pods.length, 0);
  assert.equal(daily.petShots.length, 0);
  daily.destroy();
});

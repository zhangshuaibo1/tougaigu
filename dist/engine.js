/* Tougaigu — a deterministic, dependency-free arena simulation and renderer. */
const TAU = Math.PI * 2;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (a, b, t) => a + (b - a) * t;
const COLORS = { ink: '#171321', bone: '#f4ddb2', orange: '#ff905c', mint: '#8ee1c1', lilac: '#b29aee', rose: '#f47c98' };

export const UPGRADE_CAPS = Object.freeze({ damage: 5, haste: 5, speed: 5, vitality: 5, regen: 5, magnet: 5, multishot: 3, pierce: 3, crit: 5, orbit: 4, lightning: 4, blast: 4, freeze: 4, vampirism: 5, shield: 4, luck: 5, range: 5, size: 5 });
export const ASTRAL_SHRINES = Object.freeze([
  { kind: 'frenzy', name: '星怒圣坛', color: '#ffb84d', desc: '10秒星怒狂飙：攻速翻倍 · 暴击提升' },
  { kind: 'radiance', name: '星泉圣坛', color: '#6ef2c5', desc: '回复 45% 生命并赐予 1 层星辉圣盾' },
  { kind: 'wealth', name: '聚星圣坛', color: '#7ad8ff', desc: '全屏吸星 + 喷涌高阶金星与经验加成' },
]);
const WAVE_TITLES = Object.freeze([
  '星盘初醒', '碎石星带躁动', '猎户旋臂起风', '脉冲灯塔低鸣', '彗尾流火漫天',
  '星渊暗潮涌动', '超新星余烬翻涌', '双星引力交叠', '永夜风暴合围', '破晓前最深黑夜',
]);
export function getWaveAnnouncement(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  return `第 ${w} 波 · ${WAVE_TITLES[Math.min(w - 1, WAVE_TITLES.length - 1)] || '无尽深空回响'}`;
}
const HEROES = { bone: { hp: 110, damage: 20, speed: 185, interval: .68, dash: 4.2, crit: .08 }, witch: { hp: 85, damage: 17, speed: 180, interval: .72, dash: 4.2, crit: .08 }, rogue: { hp: 90, damage: 17, speed: 215, interval: .61, dash: 3.2, crit: .16 } };

export function createRng(seed) {
  let state = 2166136261;
  for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return function () {
    state |= 0; state = state + 0x6D2B79F5 | 0;
    let n = Math.imul(state ^ state >>> 15, 1 | state);
    n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n;
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}

export function makeUpgradeChoices(upgrades, rng) {
  const pool = Object.keys(UPGRADE_CAPS).filter(id => (upgrades[id] || 0) < UPGRADE_CAPS[id]);
  const result = [];
  while (pool.length && result.length < 3) result.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return result;
}

export function getPlayerStats(characterId, meta = {}, upgrades = {}) {
  const h = HEROES[characterId] || HEROES.bone;
  const u = id => clamp(Number(upgrades[id]) || 0, 0, UPGRADE_CAPS[id]);
  const m = id => clamp(Number(meta[id]) || 0, 0, 5);
  return {
    maxHp: h.hp + m('vitality') * 8 + u('vitality') * 22,
    damage: h.damage * (1 + m('damage') * .04 + u('damage') * .20),
    speed: h.speed * (1 + u('speed') * .08),
    interval: h.interval / (1 + m('haste') * .03 + u('haste') * .15),
    pickup: 66 + m('magnet') * 10 + u('magnet') * 30,
    range: 475 * (1 + u('range') * .12),
    shotSize: 5 * (1 + u('size') * .15),
    crit: Math.min(.8, h.crit + u('crit') * .08),
    xpMultiplier: 1 + m('luck') * .02 + u('luck') * .08,
    regen: u('regen') * .18,
    dashMax: h.dash,
  };
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); ctx.fill();
}
function line(ctx, ax, ay, bx, by, color, width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
}
function rounded(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function star2D(ctx, x, y, points, outerR, innerR, fill, stroke = '', lineW = 1.2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI * .5;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.stroke(); }
}

/** Adorable 2-Head-Tall Marshmallow Chibi Mascot Hero shared by the arena and character cards. */
export function drawSkull(ctx, x, y, size, color = COLORS.bone, variant = 'bone', time = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 64, size / 64);
  const breathe = Math.sin(time * 3.2);
  const bob = breathe * 1.9;
  const blink = time > 0 && Math.sin(time * 1.85 + .7) > .965;
  const faceCol = '#fff7eb';
  const cloakCol = variant === 'witch' ? '#6c92f4' : variant === 'rogue' ? '#ff7a6b' : '#967cf2';
  const bootCol = variant === 'witch' ? '#5674cc' : variant === 'rogue' ? '#e05a52' : '#7b63d4';
  const irisCol = variant === 'witch' ? '#3cd6b8' : variant === 'rogue' ? '#ff8b5e' : '#56b4ff';
  ellipse(ctx, 0, 29, 23, 6.5, '#09113040');
  ctx.translate(0, bob);
  ctx.scale(1 - breathe * .022, 1 + breathe * .028);
  // Fluttering twin starlight cape ribbons behind shoulders
  const ribSway = Math.sin(time * 4.8) * 3.2;
  line(ctx, -12, 12, -23 + ribSway * .5, 25, '#fff5e4', 4.2);
  line(ctx, 12, 12, 23 + ribSway * .5, 25, '#fff5e4', 4.2);
  // Stubby two-tone boots + layered plush bell cape + fluffy cream collar
  ellipse(ctx, -9.5, 28.5, 6.2, 4.5, bootCol); ellipse(ctx, 9.5, 28.5, 6.2, 4.5, bootCol);
  ctx.fillStyle = cloakCol;
  ctx.beginPath(); ctx.moveTo(-18, 6); ctx.quadraticCurveTo(-25, 18, -22, 28); ctx.quadraticCurveTo(0, 32.5, 22, 28); ctx.quadraticCurveTo(25, 18, 18, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff5e4cc'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-21, 27); ctx.quadraticCurveTo(0, 31, 21, 27); ctx.stroke();
  ellipse(ctx, 0, 10, 15.5, 5.0, '#fff5e4');
  star2D(ctx, 0, 13.5, 5, 4.8, 2.3, variant === 'witch' ? '#ffe066' : '#ff7aa2');
  ellipse(ctx, -19.5, 17, 4.3, 4.3, faceCol); ellipse(ctx, 19.5, 17, 4.3, 4.3, faceCol);
  if (variant === 'rogue') {
    line(ctx, 20, 17, 28, 9, '#fff4df', 3.0); star2D(ctx, 21, 16, 4, 3.4, 1.4, '#ffd470');
    line(ctx, -20, 17, -28, 9, '#fff4df', 3.0);
  } else {
    line(ctx, 20, 18, 27, 4, variant === 'witch' ? '#ffd6eb' : '#fff4dc', 2.8);
    star2D(ctx, 27.5, 3, 5, 5.2, 2.3, '#ffe268', '#d98a26', .9);
  }

  if (variant === 'bone') {
    const earShift = Math.sin(time * 4.2) * 1.1;
    ellipse(ctx, -17, -22 + earShift, 7.4, 7.4, faceCol); ellipse(ctx, -17, -22 + earShift, 4.1, 4.1, '#ffadc2');
    ellipse(ctx, 17, -22 - earShift, 7.4, 7.4, faceCol); ellipse(ctx, 17, -22 - earShift, 4.1, 4.1, '#ffadc2');
  } else if (variant === 'rogue') {
    const earTip = Math.sin(time * 4.5) * 2.0;
    line(ctx, -16, 10, -29, 22 + ribSway * .4, '#fff0d8', 5.5);
    ctx.fillStyle = '#ff7a6b'; ctx.beginPath();
    ctx.moveTo(-16, -20); ctx.lineTo(-11 + earTip, -43); ctx.lineTo(-3, -23);
    ctx.moveTo(16, -20); ctx.lineTo(11 + earTip, -43); ctx.lineTo(3, -23); ctx.fill();
    ctx.fillStyle = '#ffd0d8'; ctx.beginPath();
    ctx.moveTo(-13.5, -22); ctx.lineTo(-11 + earTip, -37); ctx.lineTo(-6.5, -24);
    ctx.moveTo(13.5, -22); ctx.lineTo(11 + earTip, -37); ctx.lineTo(6.5, -24); ctx.fill();
    ellipse(ctx, 0, -8, 25.5, 22.5, '#ff7a6b');
  } else if (variant === 'witch') {
    ellipse(ctx, -19.5, -2, 4.8, 8.8, '#d8c2ff'); ellipse(ctx, 19.5, -2, 4.8, 8.8, '#d8c2ff');
  }

  // Smooth marshmallow-round cream face
  ctx.strokeStyle = '#5e4254'; ctx.lineWidth = 2.6;
  ellipse(ctx, 0, -6.5, 22.5, 19.8, faceCol);
  ctx.beginPath(); ctx.ellipse(0, -6.5, 22.5, 19.8, 0, 0, TAU); ctx.stroke();

  // Big sparkling anime eyes (with natural periodic blink) + rosy blush + cute ω smile
  for (const sx of [-8.8, 8.8]) {
    ellipse(ctx, sx * 1.65, 0.5, 5.0, 2.9, '#ff85a2b0');
    if (blink) {
      ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(sx, -5.0, 4.8, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      ellipse(ctx, sx, -5.5, 5.9, 6.7, '#2b2038');
      ellipse(ctx, sx + .3, -4.5, 4.3, 4.7, irisCol);
      ellipse(ctx, sx - 1.5, -8.2, 2.1, 2.1, '#ffffff');
      ellipse(ctx, sx + 1.8, -2.5, 1.05, 1.05, '#ffffff');
    }
  }
  ctx.strokeStyle = '#b85c6e'; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-2.2, 1.5, 2.2, 0.15, Math.PI - 0.15); ctx.arc(2.2, 1.5, 2.2, 0.15, Math.PI - 0.15); ctx.stroke();

  if (variant === 'witch') {
    ellipse(ctx, 0, -21, 31.5, 6.8, '#7a68cc');
    ctx.fillStyle = '#6654b8'; ctx.beginPath(); ctx.moveTo(-20, -21); ctx.lineTo(-2, -48); ctx.lineTo(12, -40); ctx.lineTo(19, -21); ctx.closePath(); ctx.fill();
    line(ctx, -16, -23, 16, -23, '#ffadd2', 4.4);
    ellipse(ctx, -12, -23, 3.6, 2.4, '#ff8ab8');
    star2D(ctx, 1, -25, 5, 5.2, 2.4, '#ffe268');
    star2D(ctx, 12.5, -38.5, 5, 4.0, 1.8, '#ffe878');
  } else if (variant === 'bone') {
    ctx.fillStyle = '#ffc258'; ctx.strokeStyle = '#b87628'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-11, -24); ctx.lineTo(-13, -35); ctx.lineTo(-5, -29); ctx.lineTo(0, -39); ctx.lineTo(5, -29); ctx.lineTo(13, -35); ctx.lineTo(11, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ellipse(ctx, 0, -40, 1.9, 1.9, '#fff5d6'); ellipse(ctx, -13, -36, 1.7, 1.7, '#7ee4ff'); ellipse(ctx, 13, -36, 1.7, 1.7, '#7ee4ff');
    ellipse(ctx, 0, -28, 3.0, 2.6, '#ff6e9c');
  }
  ctx.restore();
}

export class ArenaGame {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d', { alpha: false });
    if (!this.ctx) throw new Error('Canvas 2D is unavailable.');
    this.cb = callbacks; this.state = 'idle'; this.input = { x: 0, y: 0 }; this.camera = { x: 0, y: 0 };
    this.width = 960; this.height = 600; this.lastFrame = 0; this.raf = 0; this.destroyed = false;
    this.audio = null; this.sound = true; this.lastAudio = 0;
    this._resize = () => this.resize();
    this._visibility = () => { if (document.hidden && this.state === 'playing') { this.pause(); this.cb.onPause?.(); } };
    window.addEventListener('resize', this._resize); document.addEventListener('visibilitychange', this._visibility);
    this.resize();
  }

  start(options = {}) {
    cancelAnimationFrame(this.raf); this.destroyed = false;
    this.mode = ['standard', 'daily', 'endless'].includes(options.mode) ? options.mode : 'standard';
    this.characterId = HEROES[options.characterId] ? options.characterId : 'bone';
    this.meta = this.mode === 'daily' ? {} : { ...(options.meta || {}) };
    this.seed = String(options.seed ?? Date.now()); this.rng = createRng(this.seed);
    this.spawnRng = createRng(this.seed + ':spawns'); this.upgradeRng = createRng(this.seed + ':upgrades'); this.fxRng = createRng(this.seed + ':visuals'); this.shrineRng = createRng(this.seed + ':shrines'); this.podRng = createRng(this.seed + ':pods');
    this.sound = options.sound !== false; this.reducedMotion = Boolean(options.reducedMotion);
    this.upgrades = Object.fromEntries(Object.keys(UPGRADE_CAPS).map(id => [id, 0]));
    if (this.characterId === 'witch') this.upgrades.orbit = 1;
    this.stats = getPlayerStats(this.characterId, this.meta, this.upgrades);
    this.player = { x: 0, y: 0, r: 16, hp: this.stats.maxHp, invincible: 0, dashTime: 0, dashX: 1, dashY: 0, facing: 1 };
    this.camera = { x: 0, y: 0 }; this.input = { x: 0, y: 0 }; this.lastDirection = { x: 1, y: 0 };
    this.time = 0; this.level = 1; this.xp = 0; this.xpNext = 10; this.kills = 0; this.score = 0;
    this.bosses = 0; this.bossesSpawned = 0; this.wave = 1; this.enemyId = 0;
    this.enemies = []; this.shots = []; this.enemyShots = []; this.gems = []; this.hearts = []; this.shrines = []; this.shrineId = 0; this.pods = []; this.podId = 0; this.petShots = [];
    this.particles = []; this.labels = []; this.arcs = []; this.rings = []; this.evolutions = new Set();
    this.spawnTimer = 1; this.fireTimer = .4; this.lightningTimer = 2; this.dashCooldown = 0; this.shieldCooldown = 0;
    this.aegisCharges = 0; this.xpBoostTimer = 0; this.shrineTimer = 16; this.podTimer = 21; this.petFireTimer = 1.6; this.frenzyTimer = 0; this.combo = 0; this.maxCombo = 0; this.comboTimer = 0;
    this.shake = 0; this.hudTimer = 0; this.pendingChoices = []; this.state = 'playing';
    for (let n = 0; n < 5; n++) this.spawnEnemy('ghost');
    this.lastFrame = performance.now(); this.resize(); this.emitHud();
    this.cb.onEvent?.({ type: 'start', text: '移动躲避，自动攻击。骨头硬一点，活得久一点。' });
    this.raf = requestAnimationFrame(t => this.frame(t));
  }

  setInput({ x = 0, y = 0 } = {}) {
    const length = Math.hypot(x, y);
    this.input = { x: length > 1 ? x / length : x, y: length > 1 ? y / length : y };
  }
  setSound(on) { this.sound = Boolean(on); }
  pause() { if (this.state === 'playing') { this.state = 'paused'; this.setInput(); this.emitHud(); } }
  resume() { if (this.state === 'paused') { this.state = 'playing'; this.lastFrame = performance.now(); } }

  dash() {
    if (this.state !== 'playing' || this.dashCooldown > 0) return false;
    const p = this.player, move = Math.hypot(this.input.x, this.input.y) > .1 ? this.input : this.lastDirection;
    p.dashX = move.x; p.dashY = move.y; p.dashTime = .19; p.invincible = Math.max(.32, p.invincible);
    this.dashCooldown = this.stats.dashMax; this.tone(220, .12, 'sawtooth', .03, 700);
    this.puff(p.x, p.y, COLORS.lilac, 13, 110); this.emitHud(); return true;
  }

  useTacticalItem(itemId) {
    if (this.state !== 'playing' || this.mode === 'daily' || !this.player) return false;
    const p = this.player;
    if (itemId === 'star_magnet') {
      for (const gem of this.gems) gem.attracted = true;
      for (const heart of this.hearts) { heart.x = mix(heart.x, p.x, .82); heart.y = mix(heart.y, p.y, .82); }
      this.xpBoostTimer = Math.max(this.xpBoostTimer || 0, 15);
      this.rings.push({ x: p.x, y: p.y, r: 16, max: 260, life: .75, color: '#7ee0ff' });
      this.float(p.x, p.y - 34, '全屏聚星!', '#7ee0ff', true);
      this.tone(520, .16, 'sine', .04, 1120);
      this.cb.onEvent?.({ type: 'evolution', text: '∩ 超维星吸仪 · 全屏聚星 + 经验提升！' });
      this.emitHud();
      return true;
    }
    if (itemId === 'cosmic_nova') {
      this.enemyShots.length = 0;
      const novaDmg = 95 + this.level * 18;
      for (const e of this.enemies) {
        if (!e.dead && distance(e, p) < 480) this.hit(e, novaDmg, true, false);
      }
      this.rings.push({ x: p.x, y: p.y, r: 24, max: 360, life: .85, color: COLORS.rose });
      this.rings.push({ x: p.x, y: p.y, r: 12, max: 240, life: .65, color: '#ffd86b' });
      this.shake = this.reducedMotion ? 0 : 5;
      this.float(p.x, p.y - 34, '星云清屏!', '#ffd86b', true);
      this.tone(180, .28, 'sawtooth', .045, 760);
      this.cb.onEvent?.({ type: 'evolution', text: '✹ 星云清屏弹 · 弹幕清空！' });
      this.emitHud();
      return true;
    }
    if (itemId === 'aegis_tonic') {
      if (p.hp >= this.stats.maxHp && (this.aegisCharges || 0) >= 4) return false;
      const heal = Math.round(this.stats.maxHp * .6);
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      this.aegisCharges = Math.min(4, (this.aegisCharges || 0) + 2);
      p.invincible = Math.max(p.invincible, 1.0);
      this.rings.push({ x: p.x, y: p.y, r: 18, max: 140, life: .6, color: COLORS.mint });
      this.float(p.x, p.y - 34, `+${heal} 圣盾×${this.aegisCharges}`, COLORS.mint, true);
      this.tone(620, .2, 'triangle', .04, 980);
      this.cb.onEvent?.({ type: 'evolution', text: '⬡ 星辉圣盾饮 · 生命恢复 + 星辉护盾！' });
      this.emitHud();
      return true;
    }
    return false;
  }

  chooseUpgrade(id) {
    if (this.state !== 'upgrade' || !this.pendingChoices.includes(id) || this.upgrades[id] >= UPGRADE_CAPS[id]) return false;
    this.upgrades[id]++; this.stats = getPlayerStats(this.characterId, this.meta, this.upgrades);
    if (id === 'vitality') this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 22);
    this.player.invincible = Math.max(this.player.invincible, .8);
    this.pendingChoices = []; this.state = 'playing'; this.lastFrame = performance.now();
    this.tone(550, .18, 'sine', .05, 1000); this.checkEvolutions(); this.emitHud(); return true;
  }

  checkEvolutions() {
    const u = this.upgrades;
    const recipes = [ ['orbit', u.orbit >= 4 && u.speed >= 3, '灵魂星环'], ['lightning', u.lightning >= 4 && u.haste >= 3, '雷霆共鸣'], ['bone', u.damage >= 5 && u.multishot >= 3, '白骨风暴'], ['frost', u.freeze >= 4 && u.blast >= 4, '极寒星爆'] ];
    for (const [id, ready, name] of recipes) if (ready && !this.evolutions.has(id)) {
      this.evolutions.add(id); this.cb.onEvent?.({ type: 'evolution', text: '武器进化 · ' + name });
      this.chord([523.25, 659.25, 783.99, 1046.5], .32, 'triangle', .032);
      this.rings.push({ x: this.player.x, y: this.player.y, r: 20, max: 220, life: .8, color: id === 'frost' ? '#7ee4ff' : COLORS.orange });
    }
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.width = Math.max(280, r.width || this.canvas.clientWidth || 960);
    this.height = Math.max(240, r.height || this.canvas.clientHeight || 600);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.width * dpr); this.canvas.height = Math.round(this.height * dpr);
    this.dpr = dpr;
    // World scale leaves enough reaction space even on narrow portrait screens.
    this.zoom = clamp(Math.min(this.width / 740, this.height / 480), .62, 1.1);
    if (this.player) this.render();
  }

  frame(now) {
    if (this.destroyed) return;
    const dt = Math.max(0, Math.min(.04, (now - this.lastFrame) / 1000)); this.lastFrame = now;
    if (this.state === 'playing') this.update(dt);
    this.render(); this.raf = requestAnimationFrame(t => this.frame(t));
  }

  update(dt) {
    if (this.state !== 'playing' || !(dt > 0)) return;
    dt = Math.min(dt, .04);
    this.time += dt; this.dashCooldown = Math.max(0, this.dashCooldown - dt); this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
    if (this.xpBoostTimer > 0) this.xpBoostTimer = Math.max(0, this.xpBoostTimer - dt);
    if (this.frenzyTimer > 0) this.frenzyTimer = Math.max(0, this.frenzyTimer - dt);
    if (this.comboTimer > 0) { this.comboTimer = Math.max(0, this.comboTimer - dt); if (this.comboTimer <= 0) this.combo = 0; }
    const p = this.player, u = this.upgrades;
    p.invincible = Math.max(0, p.invincible - dt); p.dashTime = Math.max(0, p.dashTime - dt);
    if (Math.hypot(this.input.x, this.input.y) > .05) { this.lastDirection = { ...this.input }; if (this.input.x) p.facing = Math.sign(this.input.x); }
    const move = p.dashTime > 0 ? { x: p.dashX, y: p.dashY } : this.input;
    const speed = this.stats.speed * (p.dashTime > 0 ? 4.4 : 1);
    p.x += move.x * speed * dt; p.y += move.y * speed * dt;
    p.hp = Math.min(this.stats.maxHp, p.hp + this.stats.regen * dt);
    this.camera.x = mix(this.camera.x, p.x, Math.min(1, dt * 7)); this.camera.y = mix(this.camera.y, p.y, Math.min(1, dt * 7));
    if (p.dashTime > 0 && !this.reducedMotion && this.fxRng() < .6) this.puff(p.x, p.y, COLORS.lilac, 1, 20);
    const wave = 1 + Math.floor(this.time / 30);
    if (wave !== this.wave) { this.wave = wave; this.cb.onEvent?.({ type: 'wave', text: getWaveAnnouncement(wave) }); }
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const group = 1 + Math.floor(this.time / 100);
      for (let n = 0; n < Math.min(group, 5); n++) if (this.enemies.length < 150) this.spawnEnemy();
      this.spawnTimer = Math.max(.48, 1.65 - this.time / 290);
    }
    const bossAt = this.bossesSpawned < 3 ? [90, 180, 300][this.bossesSpawned] : 300 + (this.bossesSpawned - 2) * 120;
    if (this.time >= bossAt && !this.enemies.some(e => e.boss) && (this.mode === 'endless' || this.bossesSpawned < 3)) this.spawnBoss();
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) this.fire();
    this.lightningTimer -= dt;
    if (u.lightning && this.lightningTimer <= 0) { this.lightning(); this.lightningTimer = Math.max(1.1, 3.7 - u.lightning * .45) * (this.evolutions.has('lightning') ? .65 : 1); }

    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt); e.slow = Math.max(0, e.slow - dt); e.orbitHit = Math.max(0, (e.orbitHit || 0) - dt);
      e.age += dt; const d = distance(e, p) || 1, nx = (p.x - e.x) / d, ny = (p.y - e.y) / d;
      let vx = nx, vy = ny, speed = e.speed * (e.slow > 0 ? e.slowFactor : 1);
      if (e.kind === 'bat') { vx += Math.sin(e.age * 4 + e.id) * .3; vy += Math.cos(e.age * 4 + e.id) * .3; }
      if (e.kind === 'mage') {
        if (d < 245) { vx = -nx * .5; vy = -ny * .5; } else if (d < 340) { vx = -ny * .5; vy = nx * .5; }
        e.attack -= dt;
        if (e.attack < .5 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) { this.enemyBullet(e, nx, ny, 175); e.attack = 3.4; e.telegraph = 0; }
      }
      if (e.kind === 'charger') {
        e.attack -= dt;
        if (e.attack <= .65 && e.attack > 0) { speed = 0; e.telegraph = .65; e.aimX = nx; e.aimY = ny; }
        if (e.attack <= 0 && e.attack > -.38) { vx = e.aimX; vy = e.aimY; speed = 380; e.telegraph = 0; }
        if (e.attack <= -.38) e.attack = 3.3;
      }
      if (e.boss) {
        e.attack -= dt;
        if (e.attack <= .8 && e.attack > 0) e.telegraph = e.attack;
        if (e.attack <= 0) {
          const count = 8 + Math.min(e.stage, 3) * 2;
          for (let n = 0; n < count; n++) { const a = n / count * TAU + e.age * .15; this.enemyBullet(e, Math.cos(a), Math.sin(a), 115 + e.stage * 8); }
          e.attack = 4.6 - Math.min(e.stage, 3) * .3; e.telegraph = 0;
        }
      }
      e.x += vx * speed * dt; e.y += vy * speed * dt;
      // Push apart only nearby bodies. This avoids a single opaque stack at the hero.
      if (d < e.r + p.r && p.dashTime <= 0) { this.hurt(e.damage); e.x -= nx * 5; e.y -= ny * 5; }
      if (d > Math.max(this.width, this.height) / this.zoom + 500 && !e.boss) { const a = this.spawnRng() * TAU, r = this.spawnRadius(a); e.x = p.x + Math.cos(a) * r; e.y = p.y + Math.sin(a) * r; }
      if (u.orbit && e.orbitHit <= 0) {
        for (let n = 0; n < u.orbit; n++) {
          const a = this.time * (this.evolutions.has('orbit') ? 3.1 : 2.2) + n / u.orbit * TAU, rad = this.evolutions.has('orbit') ? 96 : 77;
          if (Math.hypot(e.x - p.x - Math.cos(a) * rad, e.y - p.y - Math.sin(a) * rad) < e.r + 12) {
            e.orbitHit = .38; this.hit(e, (9 + u.orbit * 5) * (this.evolutions.has('orbit') ? 1.4 : 1)); break;
          }
        }
      }
    }
    // Inexpensive deterministic separation for the most dangerous local crowd.
    for (let i = 0; i < this.enemies.length; i++) for (let j = i + 1; j < this.enemies.length; j++) {
      const a = this.enemies[i], b = this.enemies[j]; if (a.dead || b.dead) continue;
      const dx = a.x - b.x, dy = a.y - b.y, min = (a.r + b.r) * .7;
      if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
      const d = Math.hypot(dx, dy) || .1;
      if (d < min) { const push = Math.min(30 * dt, (min - d) * .2); a.x += dx / d * push; a.y += dy / d * push; b.x -= dx / d * push; b.y -= dy / d * push; }
    }

    for (const b of this.shots) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      for (const e of this.enemies) {
        if (e.dead || b.life <= 0 || b.hits.has(e.id) || Math.abs(e.x - b.x) > e.r + b.r) continue;
        if (distance(e, b) < e.r + b.r) {
          b.hits.add(e.id); this.hit(e, b.damage, b.crit);
          if (u.freeze) { e.slow = .9 + u.freeze * .35; e.slowFactor = Math.max(.4, .82 - u.freeze * .09); }
          if (--b.pierce < 0) b.life = 0;
        }
      }
    }
    for (const b of this.enemyShots) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (distance(b, p) < b.r + p.r) { this.hurt(b.damage); b.life = 0; } }
    for (const gem of this.gems) {
      const d = distance(gem, p);
      if (d < this.stats.pickup) gem.attracted = true;
      if (gem.attracted) { const speed = 300 + (this.stats.pickup - Math.min(this.stats.pickup, d)) * 3; gem.x += (p.x - gem.x) / (d || 1) * Math.min(speed * dt, d); gem.y += (p.y - gem.y) / (d || 1) * Math.min(speed * dt, d); }
      if (distance(gem, p) < 19) { const boost = this.xpBoostTimer > 0 ? 1.35 : 1; this.xp += gem.value * this.stats.xpMultiplier * boost; this.score += Math.round(gem.value * 5); gem.dead = true; }
    }
    for (const heart of this.hearts) { heart.life -= dt; if (distance(heart, p) < 30) { p.hp = Math.min(this.stats.maxHp, p.hp + 18); heart.life = 0; this.float(p.x, p.y - 25, '+18', COLORS.mint); this.tone(600, .08, 'sine', .025, 800); } }
    if (this.mode !== 'daily') {
      this.shrineTimer -= dt;
      if (this.shrineTimer <= 0) {
        if (this.shrines.filter(s => !s.used).length < 2) this.spawnShrine();
        this.shrineTimer = 26 + this.shrineRng() * 8;
      }
      for (const s of this.shrines) {
        if (s.used) continue;
        s.age += dt; s.life -= dt;
        if (s.life <= 0) { s.used = true; continue; }
        if (distance(s, p) < s.r + p.r + 6) this.activateShrine(s);
      }
      this.shrines = this.shrines.filter(s => !s.used);
      this.podTimer -= dt;
      if (this.podTimer <= 0) {
        if (this.pods.filter(pod => !pod.opened).length < 2) this.spawnMeteorPod();
        this.podTimer = 28 + this.podRng() * 9;
      }
      for (const pod of this.pods) {
        if (pod.opened) continue;
        pod.age += dt; pod.life -= dt; pod.flash = Math.max(0, (pod.flash || 0) - dt);
        if (pod.life <= 0) { pod.opened = true; continue; }
        if (distance(pod, p) < pod.r + p.r + 8) { this.openMeteorPod(pod); continue; }
        for (const b of this.shots) {
          if (b.life <= 0) continue;
          if (!b.podHits) b.podHits = new Set();
          if (b.podHits.has(pod.id) || distance(pod, b) >= pod.r + b.r) continue;
          b.podHits.add(pod.id);
          pod.hp -= b.damage; pod.flash = .12;
          if (pod.hp <= 0) { this.openMeteorPod(pod); break; }
        }
      }
      this.pods = this.pods.filter(pod => !pod.opened);
      if (this.hasStarPass) {
        this.petFireTimer -= dt;
        if (this.petFireTimer <= 0) {
          const petX = p.x - (p.facing || 1) * 28, petY = p.y - 22;
          const target = this.enemies.filter(e => !e.dead && distance(e, p) < 420).sort((a, b) => distance(a, p) - distance(b, p))[0];
          if (target) {
            const d = Math.hypot(target.x - petX, target.y - petY) || 1;
            this.petShots.push({ x: petX, y: petY, vx: (target.x - petX) / d * 460, vy: (target.y - petY) / d * 460, r: 6, damage: 16 + this.level * 4.5, life: 1.25, targetId: target.id });
            this.petFireTimer = 2.4;
          } else {
            this.petFireTimer = .35;
          }
        }
      }
      for (const ps of this.petShots) {
        ps.life -= dt;
        const tgt = this.enemies.find(e => !e.dead && e.id === ps.targetId);
        if (tgt) {
          const d = distance(tgt, ps) || 1;
          ps.vx = mix(ps.vx, (tgt.x - ps.x) / d * 460, Math.min(1, dt * 8));
          ps.vy = mix(ps.vy, (tgt.y - ps.y) / d * 460, Math.min(1, dt * 8));
        }
        ps.x += ps.vx * dt; ps.y += ps.vy * dt;
        for (const e of this.enemies) {
          if (!e.dead && distance(e, ps) < e.r + ps.r) {
            this.hit(e, ps.damage, true);
            if (u.freeze) { e.slow = Math.max(e.slow || 0, 1.1); e.slowFactor = Math.min(e.slowFactor || 1, .62); }
            ps.life = 0;
            break;
          }
        }
      }
      this.petShots = this.petShots.filter(ps => ps.life > 0);
    }
    this.enemies = this.enemies.filter(e => !e.dead); this.shots = this.shots.filter(b => b.life > 0); this.enemyShots = this.enemyShots.filter(b => b.life > 0);
    this.gems = this.gems.filter(g => !g.dead); this.hearts = this.hearts.filter(h => h.life > 0);
    if (this.gems.length > 300) { // Merge stale drops instead of silently losing their XP.
      const older = this.gems.splice(0, this.gems.length - 260); const total = older.reduce((n, g) => n + g.value, 0);
      this.gems.push({ x: p.x + 100, y: p.y + 40, value: total, attracted: false, rare: true });
    }
    for (const q of this.particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .96; q.vy *= .96; }
    for (const q of this.labels) { q.life -= dt; q.y -= dt * 26; }
    for (const q of this.arcs) q.life -= dt;
    for (const q of this.rings) { q.life -= dt; q.r = mix(q.r, q.max, Math.min(1, dt * 6)); }
    this.particles = this.particles.filter(q => q.life > 0); this.labels = this.labels.filter(q => q.life > 0);
    this.arcs = this.arcs.filter(q => q.life > 0); this.rings = this.rings.filter(q => q.life > 0); this.shake = Math.max(0, this.shake - dt * 20);
    if (this.state === 'playing' && this.xp >= this.xpNext) this.levelUp();
    this.hudTimer -= dt; if (this.hudTimer <= 0) { this.emitHud(); this.hudTimer = .08; }
  }

  spawnRadius(angle) {
    const hw = this.width / this.zoom / 2 + 80, hh = this.height / this.zoom / 2 + 80;
    return Math.min(hw / Math.max(.001, Math.abs(Math.cos(angle))), hh / Math.max(.001, Math.abs(Math.sin(angle))));
  }
  spawnEnemy(forced) {
    const roll = this.spawnRng(), t = this.time;
    const kind = forced || (t > 135 && roll > .78 ? 'charger' : t > 65 && roll > .72 ? 'mage' : t > 35 && roll > .52 ? 'slime' : t > 15 && roll > .28 ? 'bat' : 'ghost');
    const base = { ghost: [18, 48, 13, 9, 4], bat: [15, 90, 12, 7, 4], slime: [55, 39, 20, 13, 8], mage: [42, 48, 17, 10, 8], charger: [65, 58, 18, 16, 10] }[kind];
    const a = this.spawnRng() * TAU, radius = this.spawnRadius(a), scale = 1 + t / 260;
    const hp = base[0] * scale;
    this.enemies.push({ id: ++this.enemyId, kind, x: this.player.x + Math.cos(a) * radius, y: this.player.y + Math.sin(a) * radius, r: base[2], hp, maxHp: hp, speed: base[1] * (1 + Math.min(.45, t / 1100)), damage: base[3] * (1 + t / 550), xp: base[4], age: this.spawnRng() * 10, flash: 0, slow: 0, attack: 2 + this.spawnRng(), telegraph: 0, orbitHit: 0 });
  }
  spawnBoss() {
    const stage = ++this.bossesSpawned; const a = this.spawnRng() * TAU, radius = this.spawnRadius(a);
    const hp = [0, 650, 1600, 3400][stage] || 3400 * Math.pow(1.5, stage - 3);
    const name = stage === 1 ? '提灯守墓人' : stage === 2 ? '腐败骑士' : stage === 3 ? '永夜骨王' : `永夜骨王 · ${stage - 2}`;
    this.enemies.push({ id: ++this.enemyId, kind: 'boss', boss: true, stage, name, x: this.player.x + Math.cos(a) * radius, y: this.player.y + Math.sin(a) * radius, hp, maxHp: hp, r: stage === 3 ? 43 : 36, speed: 38 + stage * 5, damage: 22 + stage * 5, xp: 65 + stage * 30, age: 0, flash: 0, slow: 0, orbitHit: 0, attack: 3, telegraph: 0 });
    this.cb.onEvent?.({ type: 'boss', text: '首领出现 · ' + name }); this.tone(100, .45, 'triangle', .05, 55);
    this.emitHud();
  }

  spawnShrine(forcedKind) {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.shrineRng || this.fxRng;
    const spec = ASTRAL_SHRINES.find(s => s.kind === forcedKind) || ASTRAL_SHRINES[Math.floor(rng() * ASTRAL_SHRINES.length)];
    const a = rng() * TAU, dist = 190 + rng() * 115;
    const shrine = { id: ++this.shrineId, kind: spec.kind, name: spec.name, color: spec.color, x: this.player.x + Math.cos(a) * dist, y: this.player.y + Math.sin(a) * dist, r: 22, age: 0, life: 28, used: false };
    this.shrines.push(shrine);
    this.cb.onEvent?.({ type: 'shrine', text: `✧ 星界奇遇 · ${spec.name}已降临！` });
    this.emitHud();
    return shrine;
  }
  activateShrine(shrine) {
    if (!shrine || shrine.used || !this.player) return false;
    shrine.used = true;
    const p = this.player;
    this.rings.push({ x: shrine.x, y: shrine.y, r: 16, max: 210, life: .82, color: shrine.color || '#ffe27a' });
    this.puff(shrine.x, shrine.y, shrine.color || '#ffe27a', 18, 120);
    if (shrine.kind === 'frenzy') {
      this.frenzyTimer = Math.max(this.frenzyTimer || 0, 10);
      this.float(p.x, p.y - 36, '⚡ 星怒狂飙 10s!', '#ffb84d', true);
      this.chord([440, 554.37, 659.25, 880], .26, 'sawtooth', .026);
      this.cb.onEvent?.({ type: 'evolution', text: '⚡ 星怒圣坛共鸣 · 10秒攻速翻倍与暴击提升！' });
    } else if (shrine.kind === 'radiance') {
      const heal = Math.max(18, Math.round(this.stats.maxHp * .45));
      p.hp = Math.min(this.stats.maxHp, p.hp + heal);
      this.aegisCharges = Math.min(4, (this.aegisCharges || 0) + 1);
      p.invincible = Math.max(p.invincible, .9);
      this.float(p.x, p.y - 36, `+${heal} 星泉圣盾!`, '#6ef2c5', true);
      this.chord([523.25, 659.25, 783.99, 987.77], .28, 'triangle', .028);
      this.cb.onEvent?.({ type: 'evolution', text: '❖ 星泉圣坛赐福 · 回复生命并凝结星辉圣盾！' });
    } else {
      for (const gem of this.gems) gem.attracted = true;
      this.xpBoostTimer = Math.max(this.xpBoostTimer || 0, 12);
      for (let i = 0; i < 6; i++) {
        const ga = (i / 6) * TAU;
        this.gems.push({ x: shrine.x + Math.cos(ga) * 28, y: shrine.y + Math.sin(ga) * 28, value: 9 + Math.floor(this.level * 1.5), rare: true, attracted: true });
      }
      this.float(p.x, p.y - 36, '✦ 聚星喷涌!', '#7ad8ff', true);
      this.chord([587.33, 739.99, 880, 1174.66], .28, 'sine', .030);
      this.cb.onEvent?.({ type: 'evolution', text: '✦ 聚星圣坛绽放 · 全屏吸星与高阶金星喷涌！' });
    }
    this.emitHud();
    return true;
  }
  spawnMeteorPod() {
    if (this.mode === 'daily' || !this.player) return null;
    const rng = this.podRng || this.fxRng;
    const a = rng() * TAU, dist = 165 + rng() * 110;
    const maxHp = 45 + this.level * 12;
    const pod = { id: ++this.podId, x: this.player.x + Math.cos(a) * dist, y: this.player.y + Math.sin(a) * dist, r: 20, hp: maxHp, maxHp, age: 0, life: 32, flash: 0, opened: false };
    this.pods.push(pod);
    this.rings.push({ x: pod.x, y: pod.y, r: 8, max: 72, life: .45, color: '#ff94c8' });
    this.cb.onEvent?.({ type: 'pod', text: '🎁 流星礼匣坠落 · 靠近或攻击即可拆开彩星大奖！' });
    this.emitHud();
    return pod;
  }
  openMeteorPod(pod) {
    if (!pod || pod.opened || !this.player) return false;
    pod.opened = true; pod.hp = 0;
    this.score += 250;
    this.rings.push({ x: pod.x, y: pod.y, r: 12, max: 175, life: .72, color: '#ffd86b' });
    this.puff(pod.x, pod.y, '#ff94c8', 16, 125);
    for (let i = 0; i < 5; i++) {
      const ga = (i / 5) * TAU;
      this.gems.push({ x: pod.x + Math.cos(ga) * 24, y: pod.y + Math.sin(ga) * 24, value: 10 + this.level * 2, rare: true, attracted: true });
    }
    if (this.hearts.length < 35) this.hearts.push({ x: pod.x, y: pod.y - 6, life: 40 });
    this.float(pod.x, pod.y - 26, '🎁 星匣大满贯 +250!', '#ffe27a', true);
    this.chord([659.25, 830.61, 987.77, 1318.51], .28, 'triangle', .030);
    this.cb.onEvent?.({ type: 'evolution', text: '🎁 流星礼匣开启 · 爆出 5 颗高阶金星与回血甜心！' });
    this.emitHud();
    return true;
  }
  fire() {
    const targets = this.enemies.filter(e => !e.dead && distance(e, this.player) < this.stats.range).sort((a, b) => distance(a, this.player) - distance(b, this.player));
    if (!targets.length) { this.fireTimer = .12; return; }
    const frenzy = this.frenzyTimer > 0;
    const count = 1 + this.upgrades.multishot + (this.evolutions.has('bone') ? 2 : 0);
    const critChance = Math.min(.92, this.stats.crit + (frenzy ? .28 : 0));
    for (let n = 0; n < count; n++) {
      const target = targets[n % targets.length], d = distance(target, this.player) || 1;
      const crit = this.rng() < critChance;
      this.shots.push({ x: this.player.x, y: this.player.y - 7, vx: (target.x - this.player.x) / d * 540, vy: (target.y - this.player.y) / d * 540, damage: this.stats.damage * (crit ? 2.2 : 1), crit, r: this.stats.shotSize, life: this.stats.range / 540 + .15, pierce: this.upgrades.pierce, hits: new Set(), angle: Math.atan2(target.y - this.player.y, target.x - this.player.x) });
    }
    this.fireTimer = this.stats.interval * (frenzy ? .465 : 1); this.tone(330 + this.fxRng() * 90, .035, 'triangle', .018, 160);
  }
  enemyBullet(e, nx, ny, speed) {
    if (this.enemyShots.length >= 100) return;
    this.enemyShots.push({ x: e.x, y: e.y, vx: nx * speed, vy: ny * speed, r: e.boss ? 7 : 6, life: 5, damage: e.damage * .8, boss: Boolean(e.boss) });
  }
  lightning() {
    let origin = this.player;
    const struck = new Set(), rank = this.upgrades.lightning;
    for (let n = 0; n < rank + 1; n++) {
      const target = this.enemies.filter(e => !e.dead && !struck.has(e.id) && distance(e, origin) < (n === 0 ? 410 : 200)).sort((a, b) => distance(a, origin) - distance(b, origin))[0];
      if (!target) break;
      struck.add(target.id); this.arcs.push({ ax: origin.x, ay: origin.y, bx: target.x, by: target.y, life: .22, offset: (this.fxRng() - .5) * 32 });
      this.hit(target, (18 + rank * 10) * (this.evolutions.has('lightning') ? 1.35 : 1)); origin = target;
    }
    if (struck.size) this.tone(1000, .07, 'sawtooth', .025, 150);
  }
  hit(e, damage, crit = false, allowBlast = true) {
    if (e.dead) return;
    e.hp -= damage; e.flash = .12;
    this.float(e.x, e.y - e.r, String(Math.round(damage)), crit ? '#ffe29a' : '#eadbc6', crit);
    this.puff(e.x, e.y, e.kind === 'ghost' ? COLORS.mint : COLORS.orange, crit ? 4 : 2, 65);
    if (e.hp > 0) return;
    e.dead = true; this.kills++;
    this.combo = (this.combo || 0) + 1; this.maxCombo = Math.max(this.maxCombo || 0, this.combo); this.comboTimer = 3.4;
    const comboBonus = this.mode !== 'daily' && this.combo >= 5 ? Math.min(25, Math.floor(this.combo / 5) * 3) : 0;
    this.score += (e.boss ? 600 * e.stage : 12) + comboBonus;
    if (this.combo === 10 || this.combo === 25 || (this.combo >= 50 && this.combo % 25 === 0)) this.float(this.player.x, this.player.y - 40, `连斩 ×${this.combo}!`, '#ffd86b', true);
    this.gems.push({ x: e.x, y: e.y, value: e.xp, rare: e.boss, attracted: false });
    this.player.hp = Math.min(this.stats.maxHp, this.player.hp + this.upgrades.vampirism * .15);
    if (this.rng() < .025 + this.upgrades.luck * .012 || e.boss) if (this.hearts.length < 35) this.hearts.push({ x: e.x + 15, y: e.y, life: 40 });
    this.puff(e.x, e.y, e.boss ? COLORS.orange : COLORS.mint, e.boss ? 24 : 6, 95);
    const frostNova = allowBlast && this.evolutions.has('frost') && e.slow > 0;
    if (allowBlast && (frostNova || (this.upgrades.blast && this.rng() < .4 + this.upgrades.blast * .1))) {
      const radius = Math.round((38 + this.upgrades.blast * 13) * (frostNova ? 1.45 : 1));
      this.rings.push({ x: e.x, y: e.y, r: 6, max: radius, life: frostNova ? .48 : .32, color: frostNova ? '#7ee4ff' : COLORS.orange });
      if (frostNova) this.puff(e.x, e.y, '#9eeeff', 12, 115);
      const blastDmg = frostNova ? (18 + this.upgrades.blast * 11) : (12 + this.upgrades.blast * 8);
      for (const other of this.enemies) if (!other.dead && distance(other, e) < radius) {
        if (frostNova) { other.slow = Math.max(other.slow || 0, 2.2); other.slowFactor = Math.min(other.slowFactor || 1, .36); }
        this.hit(other, blastDmg, frostNova, false);
      }
    }
    if (e.boss) {
      this.bosses++; this.player.hp = Math.min(this.stats.maxHp, this.player.hp + this.stats.maxHp * .25);
      this.chord([392, 493.88, 587.33, 783.99], .36, 'triangle', .034);
      this.enemyShots.length = 0; this.cb.onEvent?.({ type: 'bossDefeated', text: `${e.name} 已击败 · 回复 25% 生命` });
      this.rings.push({ x: e.x, y: e.y, r: 20, max: 260, life: 1, color: COLORS.orange });
      if (this.mode !== 'endless' && e.stage === 3) this.finish(true);
    }
  }
  hurt(damage) {
    const p = this.player;
    if (p.invincible > 0 || this.state !== 'playing') return;
    if (this.aegisCharges > 0) {
      this.aegisCharges--; p.invincible = .65;
      this.rings.push({ x: p.x, y: p.y, r: 22, max: 92, life: .42, color: COLORS.mint });
      this.float(p.x, p.y - 32, '圣盾抵御', COLORS.mint);
      this.emitHud();
      return;
    }
    if (this.upgrades.shield && this.shieldCooldown <= 0) {
      this.shieldCooldown = 16 - this.upgrades.shield * 2; p.invincible = .55;
      this.rings.push({ x: p.x, y: p.y, r: 20, max: 75, life: .35, color: COLORS.lilac }); this.float(p.x, p.y - 32, '格挡', COLORS.lilac); return;
    }
    p.hp = Math.max(0, p.hp - damage); p.invincible = .8; this.shake = this.reducedMotion ? 0 : 4;
    this.puff(p.x, p.y, COLORS.rose, 8, 100); this.tone(140, .12, 'sawtooth', .04, 70);
    if (p.hp <= 0 && this.mode !== 'daily' && this.cb.onConsumeRevive?.() === true) {
      p.hp = this.stats.maxHp; p.invincible = 2.5; this.enemyShots.length = 0;
      for (const e of this.enemies) {
        if (!e.dead && distance(e, p) < 220) {
          const d = distance(e, p) || 1;
          e.x += (e.x - p.x) / d * 95; e.y += (e.y - p.y) / d * 95;
        }
      }
      this.rings.push({ x: p.x, y: p.y, r: 18, max: 280, life: .95, color: '#ffd86b' });
      this.float(p.x, p.y - 36, '不灭星魂复活!', '#ffd86b', true);
      this.chord([440, 659.25, 880, 1318.51], .38, 'triangle', .035);
      this.cb.onEvent?.({ type: 'evolution', text: '♛ 不灭星魂章触发 · 满血复活！' });
      this.emitHud();
      return;
    }
    this.emitHud(); if (p.hp <= 0) this.finish(false);
  }
  levelUp() {
    this.xp -= this.xpNext; this.level++; this.xpNext = 9 + this.level * 6;
    this.pendingChoices = makeUpgradeChoices(this.upgrades, this.upgradeRng);
    this.chord([523.25, 783.99, 1046.5], .24, 'sine', .030);
    this.rings.push({ x: this.player.x, y: this.player.y, r: 5, max: 150, life: .6, color: COLORS.mint });
    if (this.pendingChoices.length) { this.state = 'upgrade'; this.setInput(); this.emitHud(); this.cb.onUpgrade?.([...this.pendingChoices]); }
    else { this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 30); this.cb.onEvent?.({ type: 'level', text: '骨骼已臻完美 · 回复 30 生命' }); }
  }
  finish(won) {
    if (this.state === 'ended') return;
    this.state = 'ended'; this.setInput(); this.emitHud();
    this.cb.onEnd?.({ mode: this.mode, characterId: this.characterId, time: this.time, kills: this.kills, maxCombo: this.maxCombo || 0, level: this.level, score: Math.round(this.score + this.time * 3 + (won ? 2000 : 0)), bosses: this.bosses, won, seed: this.seed });
  }
  emitHud() {
    if (!this.player) return;
    const e = this.enemies.find(e => e.boss && !e.dead);
    const activeShrines = (this.shrines || []).filter(s => !s.used).map(s => ({ id: s.id, kind: s.kind, name: s.name, color: s.color }));
    const activePods = (this.pods || []).filter(pod => !pod.opened && pod.life > 0).map(pod => ({ id: pod.id, hp: pod.hp, maxHp: pod.maxHp }));
    this.cb.onHud?.({ hp: Math.max(0, this.player.hp), maxHp: this.stats.maxHp, xp: this.xp, xpNext: this.xpNext, level: this.level, kills: this.kills, combo: this.combo || 0, maxCombo: this.maxCombo || 0, frenzyTimer: this.frenzyTimer || 0, activeShrines, activePods, time: this.time, wave: this.wave, dashCooldown: this.dashCooldown, dashMax: this.stats.dashMax, score: Math.round(this.score + this.time * 3), boss: e ? { name: e.name, hp: Math.max(0, e.hp), maxHp: e.maxHp } : null, upgrades: { ...this.upgrades } });
  }
  float(x, y, text, color, big = false) {
    if (this.labels.length >= 65) this.labels.shift();
    this.labels.push({ x, y, text, color, big, life: .65 });
  }
  puff(x, y, color, count, speed) {
    if (this.reducedMotion) count = Math.min(2, count);
    count = Math.min(count, 260 - this.particles.length);
    for (let n = 0; n < count; n++) { const a = this.fxRng() * TAU, v = speed * (.2 + this.fxRng()); this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, life: .25 + this.fxRng() * .3, size: 1.5 + this.fxRng() * 2 }); }
  }
  tone(freq, duration, type = 'sine', volume = .03, end = freq) {
    if (!this.sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!this.audio) this.audio = new Audio();
      if (this.audio.state === 'suspended') this.audio.resume().catch(() => {});
      const now = this.audio.currentTime;
      if (now - this.lastAudio < .025) return;
      this.lastAudio = now; const osc = this.audio.createOscillator(), gain = this.audio.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, now); osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
      gain.gain.setValueAtTime(.0002, now); gain.gain.linearRampToValueAtTime(volume, now + Math.min(.012, duration * .25)); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      osc.connect(gain); gain.connect(this.audio.destination); osc.start(now); osc.stop(now + duration + .01);
    } catch { /* Audio is an optional enhancement, never a gameplay dependency. */ }
  }
  chord(notes = [523.25, 659.25, 783.99], duration = .24, type = 'triangle', volume = .028) {
    if (!this.sound || !Array.isArray(notes) || !notes.length) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!this.audio) this.audio = new Audio();
      if (this.audio.state === 'suspended') this.audio.resume().catch(() => {});
      const now = this.audio.currentTime;
      this.lastAudio = now;
      notes.forEach((freq, idx) => {
        const t0 = now + idx * .028;
        const osc = this.audio.createOscillator(), gain = this.audio.createGain();
        osc.type = idx === notes.length - 1 ? 'sine' : type;
        osc.frequency.setValueAtTime(Math.max(20, freq), t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * 1.012), t0 + duration);
        const v = volume / Math.sqrt(notes.length);
        gain.gain.setValueAtTime(.0002, t0);
        gain.gain.linearRampToValueAtTime(v, t0 + .014);
        gain.gain.exponentialRampToValueAtTime(.0001, t0 + duration);
        osc.connect(gain); gain.connect(this.audio.destination);
        osc.start(t0); osc.stop(t0 + duration + .015);
      });
    } catch { /* Audio is an optional enhancement, never a gameplay dependency. */ }
  }

  render() {
    if (!this.player || !this.ctx) return;
    const c = this.ctx, w = this.width, h = this.height;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const sky = c.createRadialGradient(w * .5, h * .38, 20, w * .5, h * .5, Math.max(w, h) * .88);
    sky.addColorStop(0, '#0c132d'); sky.addColorStop(.52, '#060a1b'); sky.addColorStop(1, '#02040c');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.save();
    const shakeX = this.shake ? Math.sin(this.time * 79) * this.shake : 0, shakeY = this.shake ? Math.cos(this.time * 61) * this.shake : 0;
    c.translate(w / 2 + shakeX, h / 2 + shakeY); c.scale(this.zoom, this.zoom); c.translate(-this.camera.x, -this.camera.y);
    this.drawFloor(c);
    for (const g of this.gems) {
      // Sunny 5-pointed Golden Candy Stars for XP (zero rotated blue diamonds!).
      const rad = (g.rare ? 9.5 : 6.8) / this.zoom;
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.4 + g.x) * 1.8;
      c.save(); c.translate(g.x, g.y + bob);
      ellipse(c, 0, 0, rad * 1.5, rad * 1.5, g.rare ? '#ffae422e' : '#ffe04d24');
      c.rotate(this.reducedMotion ? 0 : Math.sin(this.time * 2.2 + g.y) * .22);
      star2D(c, 0, 0, 5, rad, rad * .48, g.rare ? '#ff9838' : '#ffe04d', '#d97a1e', 1.4 / this.zoom);
      ellipse(c, -rad * .2, -rad * .2, rad * .24, rad * .24, '#fffbe6');
      c.restore();
    }
    for (const heart of this.hearts) {
      c.save(); c.translate(heart.x, heart.y);
      ellipse(c, 0, 1, 13, 13, '#ff5e8e26');
      c.fillStyle = '#ff5e8e'; c.strokeStyle = '#c93864'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, 8.5); c.bezierCurveTo(-18, -3, -5, -13.5, 0, -5); c.bezierCurveTo(5, -13.5, 18, -3, 0, 8.5); c.fill(); c.stroke();
      ellipse(c, -4, -4, 2.2, 1.5, '#fff5f8');
      ellipse(c, 2.5, -8.5, 3.2, 1.8, '#7ce8a6');
      c.restore();
    }
    for (const s of (this.shrines || [])) {
      if (s.used) continue;
      const col = s.color || '#ffe27a';
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3 + s.id) * 2.5;
      c.save(); c.translate(s.x, s.y);
      ellipse(c, 0, 6, 24, 11, col + '28');
      c.strokeStyle = col + 'aa'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 5, 22, 10, 0, 0, TAU); c.stroke();
      rounded(c, -11, -6, 22, 12, 4, '#243062');
      star2D(c, 0, -16 + bob, 5, 11, 5, col, '#fff8dc', 1.4);
      c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff6dc';
      c.fillText(s.name || '星界圣坛', 0, 24);
      c.restore();
    }
    for (const pod of (this.pods || [])) {
      if (pod.opened) continue;
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3.8 + pod.id) * 2.8;
      c.save(); c.translate(pod.x, pod.y + bob);
      ellipse(c, 0, 12, 18, 8, '#ff8ac42e');
      rounded(c, -13, -10, 26, 20, 6, pod.flash > 0 ? '#fff5dc' : '#ff7eb6');
      rounded(c, -14.5, -12, 29, 6.5, 3.2, '#ffb6d9');
      line(c, 0, -12, 0, 10, '#ffe278', 3.4);
      line(c, -13, 0, 13, 0, '#ffe278', 3.0);
      star2D(c, 0, -17, 5, 6.8, 3.0, '#ffe278', '#d9822b', 1);
      c.restore();
    }
    const drawables = [...this.enemies.filter(e => !e.dead), { ...this.player, hero: true }].sort((a, b) => a.y - b.y);
    for (const e of drawables) {
      if (e.hero) this.drawPlayer(c); else if (Math.abs(e.x - this.camera.x) < w / this.zoom / 2 + 100 && Math.abs(e.y - this.camera.y) < h / this.zoom / 2 + 100) this.drawEnemy(c, e);
    }
    for (const b of this.shots) {
      c.save(); c.translate(b.x, b.y); c.rotate(b.angle); c.strokeStyle = b.crit ? '#ffd859' : '#fff8eb'; c.lineCap = 'round'; c.lineWidth = b.r * .92;
      c.beginPath(); c.moveTo(-8, 0); c.lineTo(7, 0); c.stroke();
      ellipse(c, -8, -2.5, b.r * .65, b.r * .65, b.crit ? '#ffd859' : '#fff8eb'); ellipse(c, -8, 2.5, b.r * .65, b.r * .65, b.crit ? '#ffd859' : '#fff8eb');
      ellipse(c, 7, -2.5, b.r * .65, b.r * .65, b.crit ? '#ffd859' : '#fff8eb'); ellipse(c, 7, 2.5, b.r * .65, b.r * .65, b.crit ? '#ffd859' : '#fff8eb'); c.restore();
    }
    for (const ps of (this.petShots || [])) {
      c.save(); c.translate(ps.x, ps.y); c.rotate(this.time * 8);
      ellipse(c, 0, 0, 9.5, 9.5, '#ffe27a38');
      star2D(c, 0, 0, 5, 7.2, 3.2, '#ffe268', '#ff9a42', 1.1);
      c.restore();
    }
    for (const b of this.enemyShots) {
      const br = Math.max(6.4, b.r * 1.18);
      ellipse(c, b.x, b.y, br + 5, br + 5, '#ff334b38');
      c.strokeStyle = '#ff334bcc'; c.lineWidth = 1.6; c.beginPath(); c.arc(b.x, b.y, br + 2.5, 0, TAU); c.stroke();
      if (b.boss) {
        ellipse(c, b.x, b.y, br * 1.15, br * 1.1, '#fff6e8');
        c.fillStyle = '#ff3b4e'; c.beginPath(); c.moveTo(b.x - br * .7, b.y - br * .5); c.lineTo(b.x - br * 1.2, b.y - br * 1.25); c.lineTo(b.x - br * .2, b.y - br * .9); c.moveTo(b.x + br * .7, b.y - br * .5); c.lineTo(b.x + br * 1.2, b.y - br * 1.25); c.lineTo(b.x + br * .2, b.y - br * .9); c.fill();
        ellipse(c, b.x - 2.4, b.y - 0.5, 2.0, 2.2, '#ff1f3d');
        ellipse(c, b.x + 2.4, b.y - 0.5, 2.0, 2.2, '#ff1f3d');
        star2D(c, b.x, b.y - br - 3.2, 5, 4.2, 1.9, '#ffe855');
      } else {
        ellipse(c, b.x, b.y, br * 1.12, br * 1.12, '#231c30');
        line(c, b.x - br, b.y, b.x + br, b.y, '#ff4757', 2.2);
        line(c, b.x, b.y - br, b.x + 3.2, b.y - br - 4.5, '#f0c46c', 2.0);
        star2D(c, b.x + 3.8, b.y - br - 5.2, 5, 4.0, 1.8, '#ffe855');
      }
    }
    if (this.upgrades.orbit) for (let n = 0; n < this.upgrades.orbit; n++) {
      const evolved = this.evolutions.has('orbit');
      const a = this.time * (evolved ? 3.1 : 2.2) + n / this.upgrades.orbit * TAU, rad = evolved ? 96 : 77, x = this.player.x + Math.cos(a) * rad, y = this.player.y + Math.sin(a) * rad;
      ellipse(c, x, y, 14, 14, evolved ? '#ffe06636' : '#a8dcff36');
      star2D(c, x, y, 5, evolved ? 10.5 : 8.8, evolved ? 5.0 : 4.2, evolved ? '#ffe066' : '#a8dcff', '#ffffffcc', 1.4);
    }
    for (const a of this.arcs) {
      c.globalAlpha = Math.min(1, a.life * 7); c.strokeStyle = '#a8e8ff'; c.lineWidth = 2.8; c.beginPath(); c.moveTo(a.ax, a.ay);
      c.lineTo(mix(a.ax, a.bx, .33) + a.offset, mix(a.ay, a.by, .33) - a.offset); c.lineTo(mix(a.ax, a.bx, .66) - a.offset, mix(a.ay, a.by, .66) + a.offset); c.lineTo(a.bx, a.by); c.stroke();
    }
    c.globalAlpha = 1;
    for (const r of this.rings) { c.globalAlpha = Math.min(.65, r.life * 1.4); c.strokeStyle = r.color; c.lineWidth = 3; c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.stroke(); }
    for (const q of this.particles) { c.globalAlpha = Math.min(1, q.life * 3); ellipse(c, q.x, q.y, q.size, q.size, q.color); }
    for (const q of this.labels) {
      c.globalAlpha = Math.min(1, q.life * 4); c.font = `${q.big ? '800 19px' : '700 12px'} system-ui,sans-serif`; c.textAlign = 'center'; c.fillStyle = q.color; c.strokeStyle = '#0c122e'; c.lineWidth = 3.2; c.strokeText(q.text, q.x, q.y); c.fillText(q.text, q.x, q.y);
    }
    c.globalAlpha = 1; c.restore();
    const cosmicEdge = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .34, w / 2, h / 2, Math.max(w, h) * .78);
    cosmicEdge.addColorStop(0, '#00000000'); cosmicEdge.addColorStop(1, '#02041066'); c.fillStyle = cosmicEdge; c.fillRect(0, 0, w, h);
    if (this.player.hp / this.stats.maxHp < .25) { c.strokeStyle = '#ff4d6d66'; c.lineWidth = 12; c.strokeRect(0, 0, w, h); }
    // Boss direction remains visible when the enemy is outside the camera.
    const boss = this.enemies.find(e => e.boss && !e.dead);
    if (boss) {
      const sx = (boss.x - this.camera.x) * this.zoom + w / 2, sy = (boss.y - this.camera.y) * this.zoom + h / 2;
      if (sx < 30 || sx > w - 30 || sy < 30 || sy > h - 30) {
        const x = clamp(sx, 25, w - 25), y = clamp(sy, 60, h - 35), a = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ff3b4e'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -6); c.lineTo(-6, 6); c.closePath(); c.fill(); c.restore();
      }
    }
    for (const s of (this.shrines || [])) {
      if (s.used) continue;
      const sx = (s.x - this.camera.x) * this.zoom + w / 2, sy = (s.y - this.camera.y) * this.zoom + h / 2;
      if (sx < 34 || sx > w - 34 || sy < 50 || sy > h - 42) {
        const x = clamp(sx, 30, w - 30), y = clamp(sy, 66, h - 42), a = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = s.color || '#ffe27a';
        c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, -5); c.lineTo(-5, 5); c.closePath(); c.fill(); c.restore();
      }
    }
    for (const pod of (this.pods || [])) {
      if (pod.opened) continue;
      const sx = (pod.x - this.camera.x) * this.zoom + w / 2, sy = (pod.y - this.camera.y) * this.zoom + h / 2;
      if (sx < 34 || sx > w - 34 || sy < 50 || sy > h - 42) {
        const x = clamp(sx, 30, w - 30), y = clamp(sy, 66, h - 42), a = Math.atan2(sy - h / 2, sx - w / 2);
        c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ff8ac4';
        c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, -5); c.lineTo(-5, 5); c.closePath(); c.fill(); c.restore();
      }
    }
  }

  drawFloor(c) {
    const halfW = this.width / this.zoom / 2, halfH = this.height / this.zoom / 2;
    const left = this.camera.x - halfW - 180, top = this.camera.y - halfH - 180;
    const right = this.camera.x + halfW + 180, bottom = this.camera.y + halfH + 180;
    // Authentic O/B/A/F/G/K/M stellar spectral colors
    const spectralCols = ['#bcd8ff', '#e8f1ff', '#fff9ee', '#ffe4b5', '#ffc692', '#cfe6ff', '#f5f7ff', '#ffd89c'];
    const nebulaTints = ['#9e346816', '#216fa818', '#3452b81a', '#c4863c14'];

    // 1. Deep Interstellar Nebula Clouds & Distant Tilted Spiral Galaxies (0.20x camera parallax, ZERO squares/grids!)
    const nShiftX = this.camera.x * .80, nShiftY = this.camera.y * .80;
    const nCell = 420;
    const nLeft = Math.floor((left - nShiftX) / nCell), nRight = Math.ceil((right - nShiftX) / nCell);
    const nTop = Math.floor((top - nShiftY) / nCell), nBottom = Math.ceil((bottom - nShiftY) / nCell);
    for (let nx = nLeft; nx <= nRight; nx++) {
      for (let ny = nTop; ny <= nBottom; ny++) {
        const nh = ((Math.imul(nx, 2246822519) ^ Math.imul(ny, 3266489917)) >>> 0);
        const cx = nShiftX + nx * nCell + (nh % 300) + 60;
        const cy = nShiftY + ny * nCell + ((nh >>> 8) % 300) + 60;
        if ((nh % 3) !== 0) {
          const rx = 130 + (nh % 95), ry = 78 + ((nh >>> 5) % 64);
          c.save();
          c.translate(cx, cy);
          c.rotate(((nh % 18) - 9) * .16);
          ellipse(c, 0, 0, rx, ry, nebulaTints[nh & 3]);
          ellipse(c, rx * .18, -ry * .12, rx * .58, ry * .52, nebulaTints[(nh >>> 2) & 3]);
          c.restore();
        }
        // Distant Andromeda-like tilted spiral galaxy or Cassini-ringed exoplanet in select deep-field sectors
        if ((nh % 7) === 0) {
          const gx = nShiftX + nx * nCell + ((nh >>> 11) % 320) + 50;
          const gy = nShiftY + ny * nCell + ((nh >>> 17) % 320) + 50;
          c.save();
          c.translate(gx, gy);
          c.rotate(((nh % 11) - 5) * .26);
          ellipse(c, 0, 0, 44, 15, '#7ca8ff18');
          ellipse(c, 0, 0, 26, 8.5, '#ffdca826');
          ellipse(c, 0, 0, 8.5, 4.2, '#fff4dc66');
          c.restore();
        } else if ((nh % 9) === 0) {
          const px0 = nShiftX + nx * nCell + ((nh >>> 13) % 300) + 60;
          const py0 = nShiftY + ny * nCell + ((nh >>> 19) % 300) + 60;
          c.save();
          c.translate(px0, py0);
          c.rotate(((nh % 7) - 3) * .22);
          c.strokeStyle = '#d8e8ff28'; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 0, 28, 7.5, 0, Math.PI, TAU); c.stroke();
          ellipse(c, 0, 0, 12.5, 11.8, (nh & 1) ? '#cfa87654' : '#3d7cd054');
          c.strokeStyle = '#ffe5ba3c'; c.lineWidth = 2.8;
          c.beginPath(); c.ellipse(0, 0, 28, 7.5, 0, 0, Math.PI); c.stroke();
          c.restore();
        }
      }
    }

    // 2. Deep-Field Stellar Layer (0.30x camera speed -> dense Milky Way starlight & diffraction stars)
    const pShiftX = this.camera.x * .70, pShiftY = this.camera.y * .70;
    const sCell = 165;
    const sLeft = Math.floor((left - pShiftX) / sCell), sRight = Math.ceil((right - pShiftX) / sCell);
    const sTop = Math.floor((top - pShiftY) / sCell), sBottom = Math.ceil((bottom - pShiftY) / sCell);
    for (let sx = sLeft; sx <= sRight; sx++) {
      for (let sy = sTop; sy <= sBottom; sy++) {
        const h1 = ((Math.imul(sx, 374761393) ^ Math.imul(sy, 668265263)) >>> 0);
        const px = pShiftX + sx * sCell + (h1 % 142) + 11;
        const py = pShiftY + sy * sCell + ((h1 >>> 8) % 142) + 11;
        const col = spectralCols[h1 & 7];
        const pulse = this.reducedMotion ? 1 : (.74 + Math.sin(this.time * 2.1 + (h1 % 23)) * .26);
        const sr = (.85 + (h1 % 3) * .48) * pulse;
        if ((h1 % 6) === 0) ellipse(c, px, py, sr * 3.2, sr * 3.2, '#9ec8ff1c');
        ellipse(c, px, py, sr, sr, col);
        const px2 = pShiftX + sx * sCell + ((h1 >>> 14) % 146) + 9;
        const py2 = pShiftY + sy * sCell + ((h1 >>> 21) % 146) + 9;
        ellipse(c, px2, py2, .85, .85, '#b8d0f878');
        const px3 = pShiftX + sx * sCell + ((h1 >>> 5) % 148) + 8;
        const py3 = pShiftY + sy * sCell + ((h1 >>> 18) % 148) + 8;
        ellipse(c, px3, py3, .65, .65, '#ffe8c860');
        // Crisp astronomical 4-ray optical diffraction spike on bright magnitude stars
        if ((h1 % 11) === 0) {
          const ray = 5.4 * pulse;
          line(c, px - ray, py, px + ray, py, '#dcebff66', .9);
          line(c, px, py - ray, px, py + ray, '#dcebff66', .9);
        }
        // Occasional natural meteor streak across deep space
        if (!this.reducedMotion && (h1 % 29) === 0) {
          const mPhase = (this.time * .22 + (h1 % 13) * .07) % 1;
          if (mPhase < .42) {
            const u = mPhase / .42;
            const mx = px + 48 - u * 78, my = py - 24 + u * 44;
            line(c, mx, my, mx + 26, my - 15, '#cfe8ff52', 1.4);
            ellipse(c, mx, my, 1.5, 1.5, '#f5fbff');
          }
        }
      }
    }

    // 3. Near-Space Interstellar Stardust Layer (0.85x world parallax for natural motion sensation with ZERO grid lines!)
    const fShiftX = this.camera.x * .15, fShiftY = this.camera.y * .15;
    const fCell = 230;
    const fLeft = Math.floor((left - fShiftX) / fCell), fRight = Math.ceil((right - fShiftX) / fCell);
    const fTop = Math.floor((top - fShiftY) / fCell), fBottom = Math.ceil((bottom - fShiftY) / fCell);
    for (let fx = fLeft; fx <= fRight; fx++) {
      for (let fy = fTop; fy <= fBottom; fy++) {
        const fh = ((Math.imul(fx, 1597334677) ^ Math.imul(fy, 3812015801)) >>> 0);
        const mx = fShiftX + fx * fCell + (fh % 196) + 16;
        const my = fShiftY + fy * fCell + ((fh >>> 9) % 196) + 16;
        ellipse(c, mx, my, 1.15 + (fh % 2) * .45, 1.15 + (fh % 2) * .45, (fh & 1) ? '#d6ebff54' : '#ffe8c24a');
      }
    }

    // 4. Luminous Deep-Space Spiral Galaxy Core beneath Origin (0, 0)
    if (Math.hypot(this.camera.x, this.camera.y) < Math.max(halfW, halfH) + 340) {
      const spin = this.reducedMotion ? .35 : this.time * .045;
      c.save();
      c.rotate(-.28);
      ellipse(c, 0, 0, 215, 118, '#2b4fa81c');
      ellipse(c, 0, 0, 145, 78, '#6a4cc21c');
      ellipse(c, 0, 0, 82, 46, '#f4b66824');
      ellipse(c, 0, 0, 34, 20, '#fff2d248');
      for (let arm = 0; arm < 2; arm++) {
        const baseA = arm * Math.PI + spin;
        for (let i = 1; i <= 14; i++) {
          const u = i / 14;
          const r = 22 + u * 168;
          const a = baseA + u * 2.65;
          const sx = Math.cos(a) * r, sy = Math.sin(a) * r * .56;
          ellipse(c, sx, sy, 5.5 - u * 2.4, 3.6 - u * 1.5, i % 3 === 0 ? '#ff98be28' : '#8ec8ff26');
          ellipse(c, sx, sy, 1.6, 1.6, i < 5 ? '#ffe8bd99' : '#cfe8ff88');
        }
      }
      c.restore();
    }
  }
  drawPlayer(c) {
    const p = this.player;
    c.save();
    if (p.dashTime > 0 && !this.reducedMotion) {
      c.save(); c.globalAlpha = .34;
      drawSkull(c, p.x - (p.dashX || p.facing) * 14, p.y - (p.dashY || 0) * 14 - 11, 44, '#cbb8f5', this.characterId, this.time * 3.4);
      c.restore();
    }
    if (p.invincible > 0 && Math.floor(p.invincible * 18) % 2 === 0) c.globalAlpha = .55;
    const walking = Math.hypot(this.input.x, this.input.y) > .1 && this.state === 'playing';
    ellipse(c, p.x, p.y + 14, 19, 8.5, '#7ed8ff44');
    if (this.xpBoostTimer > 0) {
      c.strokeStyle = '#7ee4ff99'; c.lineWidth = 1.8;
      c.beginPath(); c.arc(p.x, p.y - 4, 34 + (this.reducedMotion ? 0 : Math.sin(this.time * 6) * 2), 0, TAU); c.stroke();
    }
    if (this.frenzyTimer > 0 || (this.combo || 0) >= 10) {
      c.strokeStyle = this.frenzyTimer > 0 ? '#ffb84dcc' : '#ffe27a99'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(p.x, p.y - 4, 38 + (this.reducedMotion ? 0 : Math.sin(this.time * 8) * 2.5), 0, TAU); c.stroke();
    }
    if (this.evolutions?.has('frost')) {
      c.strokeStyle = '#7ee4ffb8'; c.lineWidth = 2.0;
      c.beginPath(); c.arc(p.x, p.y - 4, 44, 0, TAU); c.stroke();
    }
    drawSkull(c, p.x, p.y - 11, 46, COLORS.bone, this.characterId, this.reducedMotion ? 0 : this.time * (walking ? 3.4 : 1));
    if (this.mode && this.mode !== 'daily') {
      const petX = p.x - (p.facing || 1) * 28;
      const petY = p.y - 23 + (this.reducedMotion ? 0 : Math.sin(this.time * 4.2) * 2.8);
      ellipse(c, petX, petY, 9.5, 9.0, '#9be8ff40');
      c.fillStyle = '#fff6ea'; c.beginPath();
      c.moveTo(petX - 6, petY - 4); c.lineTo(petX - 8, petY - 11); c.lineTo(petX - 2, petY - 7);
      c.moveTo(petX + 6, petY - 4); c.lineTo(petX + 8, petY - 11); c.lineTo(petX + 2, petY - 7); c.fill();
      ellipse(c, petX, petY, 7.2, 6.6, '#fff6ea');
      ellipse(c, petX - 2.4, petY - .5, 1.3, 1.5, '#2b2038'); ellipse(c, petX + 2.4, petY - .5, 1.3, 1.5, '#2b2038');
      if (this.hasStarPass) star2D(c, petX, petY - 10.5, 5, 4.2, 1.8, '#ffe066', '#b8761e', .8);
    }
    if (this.upgrades.shield && this.shieldCooldown <= 0) { c.strokeStyle = '#8ce8ffd8'; c.lineWidth = 2.2; c.beginPath(); c.arc(p.x, p.y - 5, 27, 0, TAU); c.stroke(); }
    if (this.aegisCharges > 0) {
      c.strokeStyle = '#7ef2c8d8'; c.lineWidth = 2.2; c.beginPath(); c.arc(p.x, p.y - 5, 31, 0, TAU); c.stroke();
      const cnt = Math.min(4, this.aegisCharges | 0);
      for (let ai = 0; ai < cnt; ai++) {
        const aa = (this.reducedMotion ? 0 : this.time * 2.6) + (ai / cnt) * TAU;
        star2D(c, p.x + Math.cos(aa) * 31, p.y - 5 + Math.sin(aa) * 22, 4, 4.2, 1.8, '#8ef7d4');
      }
    }
    if (this.hasReviveAnkh && this.mode !== 'daily') {
      star2D(c, p.x, p.y - 44 + (this.reducedMotion ? 0 : Math.sin(this.time * 2.8) * 1.5), 4, 4.6, 1.8, '#ffe27a', '#b8781e', .9);
    }
    c.restore();
    if (p.hp < this.stats.maxHp) { rounded(c, p.x - 20, p.y + 25, 40, 4.5, 2.2, '#0d1536d9'); rounded(c, p.x - 20, p.y + 25, Math.max(.1, 40 * p.hp / this.stats.maxHp), 4.5, 2.2, p.hp / this.stats.maxHp < .3 ? '#ff5978' : '#6ce8b8'); }
    if (this.dashCooldown <= 0 && this.state === 'playing') { ellipse(c, p.x - 4, p.y + 34, 1.8, 1.8, '#8ce8ff'); ellipse(c, p.x + 4, p.y + 34, 1.8, 1.8, '#8ce8ff'); }
  }
  drawEnemy(c, e) {
    c.save(); c.translate(e.x, e.y);
    const bob = this.reducedMotion ? 0 : Math.sin(e.age * 4.5) * 2.2;
    const jaw = this.reducedMotion ? 0 : Math.abs(Math.sin(e.age * 9)) * 1.6;
    ellipse(c, 0, e.r * .68, e.r * .92, e.r * .34, '#05081866');
    c.strokeStyle = e.telegraph > 0 ? '#ff243be6' : '#ff334b88';
    c.lineWidth = e.telegraph > 0 ? 2.6 : 1.5;
    c.beginPath(); c.arc(0, 0, e.r + (e.telegraph > 0 ? 8 + Math.sin(this.time * 16) * 3 : 3), 0, TAU); c.stroke();
    if (e.slow > 0) {
      for (let i = 0; i < 3; i++) {
        const sa = this.time * 3 + i / 3 * TAU;
        ellipse(c, Math.cos(sa) * e.r * .9, Math.sin(sa) * e.r * .5, 3.2, 3.2, '#e6f9ff');
      }
    }
    c.translate(0, bob);
    if (e.flash > 0 && !this.reducedMotion) c.scale(1.08, .92);
    if (e.boss) {
      c.scale(e.r / 24, e.r / 24);
      c.fillStyle = e.flash > 0 ? '#fff0d2' : e.stage === 3 ? '#c93b4b' : '#592642';
      c.beginPath(); c.moveTo(-19, -6); c.lineTo(-27, 29); c.lineTo(-9, 24); c.lineTo(0, 31); c.lineTo(13, 25); c.lineTo(28, 28); c.lineTo(20, -7); c.closePath(); c.fill();
      ellipse(c, 0, -8, 19, 18, e.flash > 0 ? '#fff6e4' : '#fff4e2');
      rounded(c, -10, 4 + jaw, 20, 9, 3, '#fff4e2');
      [-5, 0, 5].forEach(x => line(c, x, 5 + jaw, x, 12 + jaw, '#5c3844', 1.4));
      ellipse(c, -7.5, -8, 5.2, 5.8, '#361d2e'); ellipse(c, 7.5, -8, 5.2, 5.8, '#361d2e');
      ellipse(c, -7.5, -7.5, 2.8, 2.8, '#ff2442'); ellipse(c, 7.5, -7.5, 2.8, 2.8, '#ff2442');
      c.fillStyle = '#ffbe4d'; c.beginPath(); c.moveTo(-18, -22); c.lineTo(-21, -38); c.lineTo(-8, -29); c.lineTo(0, -42); c.lineTo(8, -29); c.lineTo(21, -38); c.lineTo(18, -22); c.closePath(); c.fill();
      line(c, 27, -14, 27, 26, '#7a5244', 3.2);
      ellipse(c, 27, -17 - (e.telegraph > 0 ? 4 : 0), 8.5, 8.5, '#231c30');
      star2D(c, 30, -27 - (e.telegraph > 0 ? 4 : 0), 5, 5.4, 2.4, '#ffe855');
    } else if (e.kind === 'ghost') {
      // 1. Chibi Red-Eyed Ivory Skull Imp with Chattering Jaw & Crossbones Cape
      rounded(c, -10, 2, 20, 12, 5, e.flash > 0 ? '#ffe8d2' : '#452338');
      line(c, -5, 5, 5, 12, '#fff6e8', 2.0); line(c, 5, 5, -5, 12, '#fff6e8', 2.0);
      ellipse(c, 0, -6, 13.5, 12.5, e.flash > 0 ? '#fffaf0' : '#fff6e8');
      rounded(c, -7.5, 2 + jaw, 15, 6.5, 2.5, '#fff6e8');
      [-3.5, 0, 3.5].forEach(x => line(c, x, 3.5 + jaw, x, 8 + jaw, '#5c3844', 1.2));
      ellipse(c, -4.8, -6, 3.4, 3.8, '#ff2442'); ellipse(c, 4.8, -6, 3.4, 3.8, '#ff2442');
      line(c, -8.5, -10.5, -2, -8.5, '#3d1c2e', 1.8); line(c, 8.5, -10.5, 2, -8.5, '#3d1c2e', 1.8);
    } else if (e.kind === 'bat') {
      // 2. Winged Lit Cartoon Fuse-Bomb
      const flap = this.reducedMotion ? 0 : Math.sin(e.age * 14) * 6.5;
      c.fillStyle = '#ff596e'; c.beginPath();
      c.moveTo(-8, 0); c.quadraticCurveTo(-22, -14 - flap, -24, 2); c.lineTo(-14, 6); c.lineTo(-8, 3);
      c.moveTo(8, 0); c.quadraticCurveTo(22, -14 - flap, 24, 2); c.lineTo(14, 6); c.lineTo(8, 3); c.fill();
      ellipse(c, 0, 1, 11.8, 11.8, e.flash > 0 ? '#ffe8d2' : '#241d32');
      line(c, -11.5, 2, 11.5, 2, '#ff4757', 2.4);
      ellipse(c, -4, -1, 2.4, 2.8, '#ffe855'); ellipse(c, 4, -1, 2.4, 2.8, '#ffe855');
      rounded(c, -3.5, -13.5, 7, 3.5, 1.2, '#f2c46d');
      line(c, 0, -13.5, 4, -18.5, '#e5cfa4', 2.0);
      star2D(c, 4.8, -19.5, 5, 5.4, 2.4, '#ffe855', '#ff3b30', 1);
    } else if (e.kind === 'slime') {
      // 3. Spiked Sea-Urchin Mine Bomb with Spinning Spikes & Jelly Squash
      const sq = this.reducedMotion ? 0 : Math.sin(e.age * 6.5) * .08;
      c.scale(1 + sq, 1 - sq);
      for (let k = 0; k < 8; k++) {
        const ka = k / 8 * TAU + (this.reducedMotion ? 0 : e.age * 1.2);
        c.save(); c.rotate(ka); c.fillStyle = k % 2 === 0 ? '#ff4757' : '#ffd452';
        c.beginPath(); c.moveTo(-3.4, -14); c.lineTo(0, -22.5); c.lineTo(3.4, -14); c.closePath(); c.fill(); c.restore();
      }
      ellipse(c, 0, 0, 15.5, 14.8, e.flash > 0 ? '#ffe8d2' : '#36203d');
      star2D(c, 0, -18.5, 5, 4.8, 2.1, '#ffe855');
      ellipse(c, 0, 0, 7.2, 6.6, '#fff6e8');
      ellipse(c, -2.5, -0.5, 1.8, 2.0, '#ff2442'); ellipse(c, 2.5, -0.5, 1.8, 2.0, '#ff2442');
    } else if (e.kind === 'mage') {
      // 4. Crimson-Hat Skull Bomb-Tosser with Overhead Bomb-Heave Windup
      const heave = e.telegraph > 0 ? 5.5 : 0;
      const bRad = e.telegraph > 0 ? 8.2 : 6.8;
      c.fillStyle = e.flash > 0 ? '#ffe8d2' : '#6e2c52';
      c.beginPath(); c.moveTo(-14, 14); c.lineTo(-10, -2); c.lineTo(10, -2); c.lineTo(14, 14); c.closePath(); c.fill();
      ellipse(c, 0, -6, 10.5, 10, '#fff5e4');
      ellipse(c, -3.5, -6, 2.5, 2.8, '#ff2e63'); ellipse(c, 3.5, -6, 2.5, 2.8, '#ff2e63');
      c.fillStyle = '#4a1f3a'; c.beginPath(); c.moveTo(-16, -13); c.lineTo(0, -30); c.lineTo(16, -13); c.closePath(); c.fill();
      ellipse(c, -14, -4 - heave, bRad, bRad, '#231c30'); star2D(c, -12, -12.5 - heave, 5, 4.6, 2.0, '#ffe855');
      line(c, 15, -12, 14, 14, '#7d5c52', 2.2); ellipse(c, 15, -14, 4.5, 4.5, '#fff6e8');
    } else {
      // 5. Red TNT Powder-Keg Horned Skull Charger with Windup Shudder
      if (e.telegraph > 0 && !this.reducedMotion) c.translate(Math.sin(this.time * 42) * 1.6, 0);
      rounded(c, -15, -15, 30, 30, 9, e.flash > 0 ? '#ffe8d2' : '#e0384c');
      line(c, -14, -6, 14, -6, '#ffd452', 3.0); line(c, -14, 7, 14, 7, '#ffd452', 3.0);
      star2D(c, 2, -20, 5, e.telegraph > 0 ? 6.4 : 5.2, 2.5, '#ffe855', '#ff3b30', 1);
      c.fillStyle = '#ffd996'; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-21, -15); c.lineTo(-14, 4); c.moveTo(10, -4); c.lineTo(21, -15); c.lineTo(14, 4); c.fill();
      ellipse(c, 0, 1, 9.8, 9.2, '#fff6e8');
      ellipse(c, -3.5, 1, 2.4, 2.6, '#ff1f3d'); ellipse(c, 3.5, 1, 2.4, 2.6, '#ff1f3d');
    }
    c.restore();
    if (!e.boss && e.hp < e.maxHp) { rounded(c, e.x - 13, e.y - e.r - 12, 26, 3.4, 1.7, '#2b1c28cc'); rounded(c, e.x - 13, e.y - e.r - 12, Math.max(.1, 26 * e.hp / e.maxHp), 3.4, 1.7, '#ff596e'); }
  }

  destroy() {
    this.destroyed = true; this.state = 'destroyed'; cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._resize); document.removeEventListener('visibilitychange', this._visibility);
    if (this.audio) this.audio.close().catch(() => {}); this.audio = null;
  }
}
